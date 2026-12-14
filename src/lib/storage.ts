import type { AppSettings, AssetCategory, AssetItem, PersistedState } from '../types';
import { computeAssetMetrics, formatISODate } from './calculations';
import { createDemoAssets } from './demoData';

export const STORAGE_KEY = 'worthledger_state_v1';

export const DEFAULT_SETTINGS: AppSettings = {
  theme: 'paper',
  locale: 'zh',
  costBasis: 'gross',
  currencySymbol: '¥',
  viewMode: 'grid',
  ownerName: '物息生活馆',
};

const VALID_CATEGORIES = new Set<AssetCategory>([
  'tech',
  'fashion',
  'bag',
  'home',
  'coffee',
  'photo',
  'fitness',
  'hobby',
]);

export function sanitizeItem(raw: unknown): AssetItem | null {
  if (!raw || typeof raw !== 'object') return null;
  const obj = raw as Record<string, unknown>;
  const name = typeof obj.name === 'string' ? obj.name.trim() : '';
  if (!name) return null;

  const price = Number(obj.price);
  if (!Number.isFinite(price) || price < 0) return null;

  const category = VALID_CATEGORIES.has(obj.category as AssetCategory)
    ? (obj.category as AssetCategory)
    : 'tech';

  const trackingMode = obj.trackingMode === 'per_use' ? 'per_use' : 'per_day';
  const status =
    obj.status === 'idle' || obj.status === 'sold' ? obj.status : 'active';

  const purchaseDate =
    typeof obj.purchaseDate === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(obj.purchaseDate)
      ? obj.purchaseDate
      : formatISODate();

  return {
    id: typeof obj.id === 'string' && obj.id.trim() ? obj.id : `item-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    name: name.slice(0, 80),
    brand: typeof obj.brand === 'string' ? obj.brand.trim().slice(0, 40) : undefined,
    category,
    icon: typeof obj.icon === 'string' && obj.icon.trim() ? obj.icon.slice(0, 4) : '📦',
    price,
    purchaseDate,
    trackingMode,
    usageCount: Math.max(0, Math.floor(Number(obj.usageCount) || 0)),
    targetUnitCost: Math.max(0.5, Number(obj.targetUnitCost) || 15),
    estimatedResale: Math.max(0, Number(obj.estimatedResale) || 0),
    status,
    soldPrice: obj.soldPrice !== undefined ? Math.max(0, Number(obj.soldPrice) || 0) : undefined,
    soldDate:
      typeof obj.soldDate === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(obj.soldDate)
        ? obj.soldDate
        : undefined,
    note: typeof obj.note === 'string' ? obj.note.trim().slice(0, 140) : undefined,
    photoDataUrl:
      typeof obj.photoDataUrl === 'string' && obj.photoDataUrl.startsWith('data:image/')
        ? obj.photoDataUrl
        : undefined,
    lastUsedAt: typeof obj.lastUsedAt === 'string' ? obj.lastUsedAt : undefined,
    createdAt: typeof obj.createdAt === 'string' ? obj.createdAt : new Date().toISOString(),
  };
}

export function loadPersistedState(): PersistedState {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      return {
        version: 1,
        items: createDemoAssets(),
        settings: { ...DEFAULT_SETTINGS },
        isDemoData: true,
      };
    }
    const parsed = JSON.parse(raw) as Partial<PersistedState>;
    const items = Array.isArray(parsed.items)
      ? parsed.items.map(sanitizeItem).filter((x): x is AssetItem => x !== null)
      : createDemoAssets();

    const settings: AppSettings = {
      theme:
        parsed.settings?.theme === 'silver' || parsed.settings?.theme === 'obsidian'
          ? parsed.settings.theme
          : 'paper',
      locale: parsed.settings?.locale === 'en' ? 'en' : 'zh',
      costBasis: parsed.settings?.costBasis === 'net' ? 'net' : 'gross',
      currencySymbol:
        typeof parsed.settings?.currencySymbol === 'string' && parsed.settings.currencySymbol
          ? parsed.settings.currencySymbol.slice(0, 3)
          : '¥',
      viewMode: parsed.settings?.viewMode === 'compact' ? 'compact' : 'grid',
      ownerName:
        typeof parsed.settings?.ownerName === 'string' && parsed.settings.ownerName.trim()
          ? parsed.settings.ownerName.trim().slice(0, 32)
          : DEFAULT_SETTINGS.ownerName,
    };

    return {
      version: 1,
      items,
      settings,
      isDemoData: Boolean(parsed.isDemoData),
    };
  } catch {
    return {
      version: 1,
      items: createDemoAssets(),
      settings: { ...DEFAULT_SETTINGS },
      isDemoData: true,
    };
  }
}

export function savePersistedState(state: PersistedState): boolean {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    return true;
  } catch {
    return false;
  }
}

export function serializeBackupJson(state: PersistedState): string {
  return JSON.stringify(
    {
      app: 'WorthLedger',
      version: 1,
      exportedAt: new Date().toISOString(),
      settings: state.settings,
      items: state.items,
    },
    null,
    2,
  );
}

export function parseBackupJson(jsonText: string): { items: AssetItem[]; settings?: Partial<AppSettings> } | null {
  try {
    const parsed = JSON.parse(jsonText) as Record<string, unknown>;
    const rawList = Array.isArray(parsed)
      ? parsed
      : Array.isArray(parsed.items)
        ? parsed.items
        : null;
    if (!rawList) return null;
    const items = rawList.map(sanitizeItem).filter((x): x is AssetItem => x !== null);
    if (items.length === 0 && rawList.length > 0) return null;
    const settings =
      parsed.settings && typeof parsed.settings === 'object'
        ? (parsed.settings as Partial<AppSettings>)
        : undefined;
    return { items, settings };
  } catch {
    return null;
  }
}

export function serializeItemsToCsv(items: AssetItem[], todayStr: string = formatISODate()): string {
  const headers = [
    'Name',
    'Brand',
    'Category',
    'Price',
    'PurchaseDate',
    'Mode',
    'DaysOwned',
    'UsageCount',
    'EstimatedResale',
    'Status',
    'SoldPrice',
    'GrossUnitCost',
    'NetUnitCost',
    'TargetUnitCost',
    'Note',
  ];

  const escape = (val: string | number | undefined): string => {
    const str = String(val ?? '');
    if (str.includes(',') || str.includes('"') || str.includes('\n')) {
      return `"${str.replace(/"/g, '""')}"`;
    }
    return str;
  };

  const rows = items.map((item) => {
    const metrics = computeAssetMetrics(item, 'gross', todayStr);
    return [
      item.name,
      item.brand ?? '',
      item.category,
      item.price.toFixed(2),
      item.purchaseDate,
      item.trackingMode,
      metrics.daysOwned,
      item.usageCount,
      item.estimatedResale.toFixed(2),
      item.status,
      item.soldPrice !== undefined ? item.soldPrice.toFixed(2) : '',
      metrics.grossUnitCost.toFixed(2),
      metrics.netUnitCost.toFixed(2),
      item.targetUnitCost.toFixed(2),
      item.note ?? '',
    ]
      .map(escape)
      .join(',');
  });

  // UTF-8 BOM so Excel opens Chinese cleanly
  return `\uFEFF${headers.join(',')}\n${rows.join('\n')}`;
}

export function triggerFileDownload(content: string, filename: string, mimeType: string): void {
  const blob = new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export function compressImageFile(file: File, maxSize = 360): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Failed to read image'));
    reader.onload = () => {
      const img = new Image();
      img.onerror = () => reject(new Error('Invalid image'));
      img.onload = () => {
        const canvas = document.createElement('canvas');
        const size = Math.min(maxSize, Math.max(img.width, img.height));
        const ratio = size / Math.max(img.width, img.height);
        const w = Math.max(1, Math.round(img.width * ratio));
        const h = Math.max(1, Math.round(img.height * ratio));
        canvas.width = w;
        canvas.height = h;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          reject(new Error('Canvas unavailable'));
          return;
        }
        ctx.drawImage(img, 0, 0, w, h);
        resolve(canvas.toDataURL('image/jpeg', 0.8));
      };
      img.src = String(reader.result);
    };
    reader.readAsDataURL(file);
  });
}
