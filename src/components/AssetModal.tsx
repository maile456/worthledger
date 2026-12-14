import { useMemo, useRef, useState } from 'react';
import { Camera, Trash2, X } from 'lucide-react';
import type {
  AssetCategory,
  AssetItem,
  AssetStatus,
  CostBasis,
  Locale,
  QuickTemplate,
  TrackingMode,
} from '../types';
import { computeAssetMetrics, formatCompactMoney, formatISODate } from '../lib/calculations';
import { QUICK_TEMPLATES } from '../lib/demoData';
import { CATEGORY_META, getVerdictLabel, ICON_CHOICES, TEXT } from '../lib/i18n';
import { compressImageFile } from '../lib/storage';

interface AssetModalProps {
  initialItem: AssetItem | null;
  prefill?: Partial<AssetItem>;
  locale: Locale;
  costBasis: CostBasis;
  currencySymbol: string;
  onSave: (item: AssetItem) => void;
  onDelete?: (id: string) => void;
  onClose: () => void;
}

const CATEGORIES: AssetCategory[] = [
  'tech',
  'coffee',
  'bag',
  'fashion',
  'photo',
  'home',
  'fitness',
  'hobby',
];

export function AssetModal({
  initialItem,
  prefill,
  locale,
  costBasis,
  currencySymbol,
  onSave,
  onDelete,
  onClose,
}: AssetModalProps) {
  const t = TEXT[locale];
  const isEditing = Boolean(initialItem);
  const photoInputRef = useRef<HTMLInputElement | null>(null);

  const [name, setName] = useState(initialItem?.name ?? prefill?.name ?? '');
  const [brand, setBrand] = useState(initialItem?.brand ?? prefill?.brand ?? '');
  const [category, setCategory] = useState<AssetCategory>(
    initialItem?.category ?? prefill?.category ?? 'tech',
  );
  const [icon, setIcon] = useState(initialItem?.icon ?? prefill?.icon ?? '💻');
  const [photoDataUrl, setPhotoDataUrl] = useState<string | undefined>(initialItem?.photoDataUrl);
  const [price, setPrice] = useState<string>(
    initialItem ? String(initialItem.price) : prefill?.price ? String(prefill.price) : '',
  );
  const [purchaseDate, setPurchaseDate] = useState(
    initialItem?.purchaseDate ?? prefill?.purchaseDate ?? formatISODate(),
  );
  const [trackingMode, setTrackingMode] = useState<TrackingMode>(
    initialItem?.trackingMode ?? prefill?.trackingMode ?? 'per_day',
  );
  const [usageCount, setUsageCount] = useState<string>(
    initialItem
      ? String(initialItem.usageCount)
      : prefill?.usageCount !== undefined
        ? String(prefill.usageCount)
        : '1',
  );
  const [targetUnitCost, setTargetUnitCost] = useState<string>(
    initialItem
      ? String(initialItem.targetUnitCost)
      : prefill?.targetUnitCost
        ? String(prefill.targetUnitCost)
        : '15',
  );
  const [estimatedResale, setEstimatedResale] = useState<string>(
    initialItem
      ? String(initialItem.estimatedResale)
      : prefill?.estimatedResale
        ? String(prefill.estimatedResale)
        : '0',
  );
  const [status, setStatus] = useState<AssetStatus>(initialItem?.status ?? 'active');
  const [soldPrice, setSoldPrice] = useState<string>(
    initialItem?.soldPrice !== undefined ? String(initialItem.soldPrice) : '',
  );
  const [soldDate, setSoldDate] = useState<string>(initialItem?.soldDate ?? formatISODate());
  const [note, setNote] = useState(initialItem?.note ?? prefill?.note ?? '');
  const [photoError, setPhotoError] = useState<string | null>(null);

  const draftItem: AssetItem = useMemo(
    () => ({
      id: initialItem?.id ?? 'preview',
      name: name.trim() || 'Preview',
      brand: brand.trim() || undefined,
      category,
      icon,
      price: Math.max(0, Number(price) || 0),
      purchaseDate: purchaseDate || formatISODate(),
      trackingMode,
      usageCount: Math.max(0, Math.floor(Number(usageCount) || 0)),
      targetUnitCost: Math.max(0.5, Number(targetUnitCost) || 10),
      estimatedResale: Math.max(0, Number(estimatedResale) || 0),
      status,
      soldPrice: status === 'sold' ? Math.max(0, Number(soldPrice) || 0) : undefined,
      soldDate: status === 'sold' ? soldDate || formatISODate() : undefined,
      note: note.trim() || undefined,
      photoDataUrl,
      createdAt: initialItem?.createdAt ?? new Date().toISOString(),
    }),
    [
      initialItem,
      name,
      brand,
      category,
      icon,
      price,
      purchaseDate,
      trackingMode,
      usageCount,
      targetUnitCost,
      estimatedResale,
      status,
      soldPrice,
      soldDate,
      note,
      photoDataUrl,
    ],
  );

  const previewMetrics = useMemo(
    () => computeAssetMetrics(draftItem, costBasis),
    [draftItem, costBasis],
  );

  const applyTemplate = (tpl: QuickTemplate) => {
    setName(locale === 'zh' ? tpl.nameZh : tpl.nameEn);
    setBrand(tpl.brand);
    setCategory(tpl.category);
    setIcon(tpl.icon);
    setPrice(String(tpl.price));
    setTrackingMode(tpl.trackingMode);
    setTargetUnitCost(String(tpl.targetUnitCost));
    setEstimatedResale(String(tpl.estimatedResale));
    setUsageCount(String(tpl.usageCount));
  };

  const handlePhotoUpload = async (file: File) => {
    setPhotoError(null);
    try {
      const compressed = await compressImageFile(file, 360);
      setPhotoDataUrl(compressed);
    } catch {
      setPhotoError(locale === 'zh' ? '图片读取失败，请换一张尝试' : 'Could not process image');
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    const numericPrice = Number(price);
    if (!Number.isFinite(numericPrice) || numericPrice < 0) return;

    onSave({
      ...draftItem,
      id: initialItem?.id ?? `wl-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      name: name.trim(),
    });
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-black/45 p-0 backdrop-blur-[2px] sm:items-center sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-label={isEditing ? t.modalEditTitle : t.modalNewTitle}
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        className="wl-card animate-modal-enter flex max-h-[92vh] w-full max-w-xl flex-col overflow-hidden rounded-t-3xl sm:rounded-3xl"
        style={{ backgroundColor: 'var(--bg-surface)' }}
      >
        {/* Header */}
        <div
          className="flex items-center justify-between border-b px-5 py-4"
          style={{ borderColor: 'var(--border-hairline)' }}
        >
          <h2 className="font-serif-editorial text-lg font-bold">
            {isEditing ? t.modalEditTitle : t.modalNewTitle}
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label={t.cancel}
            className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-full border"
            style={{
              backgroundColor: 'var(--bg-subtle)',
              borderColor: 'var(--border-hairline)',
              color: 'var(--ink-secondary)',
            }}
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Scrollable Body */}
        <form onSubmit={handleSubmit} className="flex-1 space-y-5 overflow-y-auto px-5 py-4">
          {/* Quick Templates for New Item */}
          {!isEditing && (
            <div>
              <label
                className="mb-2 block text-[11px] font-semibold uppercase tracking-wide"
                style={{ color: 'var(--ink-muted)' }}
              >
                {t.quickTemplatesTitle}
              </label>
              <div className="no-scrollbar flex gap-1.5 overflow-x-auto pb-1">
                {QUICK_TEMPLATES.map((tpl) => (
                  <button
                    key={tpl.key}
                    type="button"
                    onClick={() => applyTemplate(tpl)}
                    className="shrink-0 cursor-pointer rounded-full border px-3 py-1.5 text-xs font-medium transition-colors hover:opacity-80"
                    style={{
                      backgroundColor: 'var(--bg-subtle)',
                      borderColor: 'var(--border-hairline)',
                      color: 'var(--ink-primary)',
                    }}
                  >
                    {tpl.icon} {locale === 'zh' ? tpl.nameZh : tpl.nameEn}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Live Preview Banner */}
          <div
            className="flex items-center justify-between rounded-2xl border px-4 py-3"
            style={{
              backgroundColor: 'var(--bg-elevated)',
              borderColor: 'var(--border-hairline)',
            }}
          >
            <div>
              <div className="text-[11px] font-medium" style={{ color: 'var(--ink-muted)' }}>
                {t.livePreview} ({getVerdictLabel(previewMetrics.verdict, locale)})
              </div>
              <div className="font-num mt-0.5 text-xl font-bold" style={{ color: 'var(--status-payback)' }}>
                {formatCompactMoney(previewMetrics.activeUnitCost, currencySymbol)}
                <span className="ml-1 text-xs font-normal" style={{ color: 'var(--ink-muted)' }}>
                  {trackingMode === 'per_day' ? t.perDay : t.perUse}
                </span>
              </div>
            </div>
            <div className="text-right text-xs" style={{ color: 'var(--ink-secondary)' }}>
              <div className="font-num font-semibold">{previewMetrics.paybackProgress}%</div>
              <div className="text-[11px]" style={{ color: 'var(--ink-muted)' }}>
                {trackingMode === 'per_day'
                  ? `${t.ownedDays} ${previewMetrics.daysOwned} ${t.daysUnit}`
                  : `${t.usedTimes} ${draftItem.usageCount} ${t.timesUnit}`}
              </div>
            </div>
          </div>

          {/* Name & Brand */}
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <label className="mb-1.5 block text-xs font-medium" htmlFor="wl-name">
                {t.fieldName} *
              </label>
              <input
                id="wl-name"
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder={t.fieldNamePlaceholder}
                className="w-full rounded-xl border px-3.5 py-2 text-sm outline-none focus:border-[var(--border-strong)]"
                style={{
                  backgroundColor: 'var(--bg-page)',
                  borderColor: 'var(--border-hairline)',
                  color: 'var(--ink-primary)',
                }}
              />
            </div>
            <div>
              <label className="mb-1.5 block text-xs font-medium" htmlFor="wl-brand">
                {t.fieldBrand}
              </label>
              <input
                id="wl-brand"
                type="text"
                value={brand}
                onChange={(e) => setBrand(e.target.value)}
                placeholder={t.fieldBrandPlaceholder}
                className="w-full rounded-xl border px-3.5 py-2 text-sm outline-none focus:border-[var(--border-strong)]"
                style={{
                  backgroundColor: 'var(--bg-page)',
                  borderColor: 'var(--border-hairline)',
                  color: 'var(--ink-primary)',
                }}
              />
            </div>
          </div>

          {/* Category */}
          <div>
            <label className="mb-1.5 block text-xs font-medium">{t.fieldCategory}</label>
            <div className="grid grid-cols-4 gap-1.5">
              {CATEGORIES.map((cat) => {
                const active = category === cat;
                return (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => setCategory(cat)}
                    className="cursor-pointer rounded-xl border px-2 py-2 text-center text-xs font-medium transition-colors"
                    style={
                      active
                        ? {
                            backgroundColor: 'var(--accent-primary)',
                            color: 'var(--accent-primary-text)',
                            borderColor: 'var(--accent-primary)',
                          }
                        : {
                            backgroundColor: 'var(--bg-page)',
                            color: 'var(--ink-secondary)',
                            borderColor: 'var(--border-hairline)',
                          }
                    }
                  >
                    <span className="mr-1">{CATEGORY_META[cat].emoji}</span>
                    <span className="truncate">{CATEGORY_META[cat][locale]}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Icon or Local Photo Upload */}
          <div>
            <div className="mb-1.5 flex items-center justify-between">
              <label className="text-xs font-medium">{t.fieldIcon}</label>
              <div className="flex items-center gap-2">
                {photoDataUrl && (
                  <button
                    type="button"
                    onClick={() => setPhotoDataUrl(undefined)}
                    className="cursor-pointer text-[11px] font-medium underline"
                    style={{ color: 'var(--status-dusty)' }}
                  >
                    {t.removePhoto}
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => photoInputRef.current?.click()}
                  className="inline-flex cursor-pointer items-center gap-1 rounded-full border px-2.5 py-1 text-[11px] font-medium"
                  style={{
                    backgroundColor: 'var(--bg-subtle)',
                    borderColor: 'var(--border-hairline)',
                    color: 'var(--ink-primary)',
                  }}
                >
                  <Camera className="h-3 w-3" />
                  <span>{t.uploadPhoto}</span>
                </button>
                <input
                  ref={photoInputRef}
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={(e) => {
                    const f = e.target.files?.[0];
                    if (f) void handlePhotoUpload(f);
                    e.target.value = '';
                  }}
                />
              </div>
            </div>

            {photoDataUrl ? (
              <div className="flex items-center gap-3 rounded-xl border p-2.5" style={{ borderColor: 'var(--border-hairline)' }}>
                <img src={photoDataUrl} alt="Preview" className="h-14 w-14 rounded-xl object-cover" />
                <p className="text-xs" style={{ color: 'var(--ink-muted)' }}>
                  {t.photoHint}
                </p>
              </div>
            ) : (
              <div className="grid grid-cols-8 gap-1.5 sm:grid-cols-12">
                {ICON_CHOICES.map((ic) => (
                  <button
                    key={ic}
                    type="button"
                    onClick={() => setIcon(ic)}
                    className="flex h-9 cursor-pointer items-center justify-center rounded-xl border text-lg transition-transform active:scale-95"
                    style={
                      icon === ic
                        ? {
                            backgroundColor: 'var(--bg-subtle)',
                            borderColor: 'var(--accent-primary)',
                          }
                        : {
                            backgroundColor: 'var(--bg-page)',
                            borderColor: 'var(--border-hairline)',
                          }
                    }
                  >
                    {ic}
                  </button>
                ))}
              </div>
            )}
            {photoError && (
              <p className="mt-1 text-xs" style={{ color: 'var(--status-dusty)' }}>
                {photoError}
              </p>
            )}
          </div>

          {/* Price & Purchase Date */}
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="mb-1.5 block text-xs font-medium" htmlFor="wl-price">
                {t.fieldPrice} *
              </label>
              <input
                id="wl-price"
                type="number"
                min="0"
                step="0.01"
                required
                value={price}
                onChange={(e) => setPrice(e.target.value)}
                placeholder="1999"
                className="font-num w-full rounded-xl border px-3.5 py-2 text-sm outline-none focus:border-[var(--border-strong)]"
                style={{
                  backgroundColor: 'var(--bg-page)',
                  borderColor: 'var(--border-hairline)',
                  color: 'var(--ink-primary)',
                }}
              />
            </div>
            <div>
              <label className="mb-1.5 block text-xs font-medium" htmlFor="wl-date">
                {t.fieldPurchaseDate}
              </label>
              <input
                id="wl-date"
                type="date"
                value={purchaseDate}
                onChange={(e) => setPurchaseDate(e.target.value)}
                className="font-num w-full rounded-xl border px-3.5 py-2 text-sm outline-none focus:border-[var(--border-strong)]"
                style={{
                  backgroundColor: 'var(--bg-page)',
                  borderColor: 'var(--border-hairline)',
                  color: 'var(--ink-primary)',
                }}
              />
            </div>
          </div>

          {/* Tracking Mode */}
          <div>
            <label className="mb-1.5 block text-xs font-medium">{t.fieldMode}</label>
            <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
              {(['per_day', 'per_use'] as const).map((m) => {
                const active = trackingMode === m;
                return (
                  <button
                    key={m}
                    type="button"
                    onClick={() => setTrackingMode(m)}
                    className="cursor-pointer rounded-xl border px-3.5 py-2.5 text-left text-xs font-medium transition-colors"
                    style={
                      active
                        ? {
                            backgroundColor: 'var(--bg-subtle)',
                            borderColor: 'var(--accent-primary)',
                            color: 'var(--ink-primary)',
                          }
                        : {
                            backgroundColor: 'var(--bg-page)',
                            borderColor: 'var(--border-hairline)',
                            color: 'var(--ink-secondary)',
                          }
                    }
                  >
                    {m === 'per_day' ? t.modePerDay : t.modePerUse}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Usage Count (if per_use), Target Cost, Estimated Resale */}
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            {trackingMode === 'per_use' && (
              <div>
                <label className="mb-1.5 block text-xs font-medium" htmlFor="wl-uses">
                  {t.fieldUsageCount}
                </label>
                <input
                  id="wl-uses"
                  type="number"
                  min="0"
                  step="1"
                  value={usageCount}
                  onChange={(e) => setUsageCount(e.target.value)}
                  className="font-num w-full rounded-xl border px-3.5 py-2 text-sm outline-none"
                  style={{
                    backgroundColor: 'var(--bg-page)',
                    borderColor: 'var(--border-hairline)',
                    color: 'var(--ink-primary)',
                  }}
                />
              </div>
            )}

            <div className={trackingMode === 'per_day' ? 'sm:col-span-1' : ''}>
              <label className="mb-1.5 block text-xs font-medium" htmlFor="wl-target">
                {t.fieldTarget} ({trackingMode === 'per_day' ? t.perDay : t.perUse})
              </label>
              <input
                id="wl-target"
                type="number"
                min="0.5"
                step="0.5"
                value={targetUnitCost}
                onChange={(e) => setTargetUnitCost(e.target.value)}
                className="font-num w-full rounded-xl border px-3.5 py-2 text-sm outline-none"
                style={{
                  backgroundColor: 'var(--bg-page)',
                  borderColor: 'var(--border-hairline)',
                  color: 'var(--ink-primary)',
                }}
              />
            </div>

            <div className={trackingMode === 'per_day' ? 'sm:col-span-2' : ''}>
              <label className="mb-1.5 block text-xs font-medium" htmlFor="wl-resale">
                {t.fieldResale}
              </label>
              <input
                id="wl-resale"
                type="number"
                min="0"
                step="10"
                value={estimatedResale}
                onChange={(e) => setEstimatedResale(e.target.value)}
                className="font-num w-full rounded-xl border px-3.5 py-2 text-sm outline-none"
                style={{
                  backgroundColor: 'var(--bg-page)',
                  borderColor: 'var(--border-hairline)',
                  color: 'var(--ink-primary)',
                }}
              />
            </div>
          </div>

          {/* Status & Sold Recovery */}
          <div>
            <label className="mb-1.5 block text-xs font-medium">{t.fieldStatus}</label>
            <div className="grid grid-cols-3 gap-2">
              {(['active', 'idle', 'sold'] as const).map((st) => {
                const active = status === st;
                const label =
                  st === 'active'
                    ? t.statusActive
                    : st === 'idle'
                      ? t.statusIdle
                      : t.statusSold;
                return (
                  <button
                    key={st}
                    type="button"
                    onClick={() => setStatus(st)}
                    className="cursor-pointer rounded-xl border px-3 py-2 text-xs font-medium transition-colors"
                    style={
                      active
                        ? {
                            backgroundColor: 'var(--accent-primary)',
                            color: 'var(--accent-primary-text)',
                            borderColor: 'var(--accent-primary)',
                          }
                        : {
                            backgroundColor: 'var(--bg-page)',
                            color: 'var(--ink-secondary)',
                            borderColor: 'var(--border-hairline)',
                          }
                    }
                  >
                    {label}
                  </button>
                );
              })}
            </div>

            {status === 'sold' && (
              <div className="mt-3 grid grid-cols-2 gap-3">
                <div>
                  <label className="mb-1 block text-xs font-medium" htmlFor="wl-sold-price">
                    {t.fieldSoldPrice}
                  </label>
                  <input
                    id="wl-sold-price"
                    type="number"
                    min="0"
                    step="1"
                    value={soldPrice}
                    onChange={(e) => setSoldPrice(e.target.value)}
                    placeholder="1200"
                    className="font-num w-full rounded-xl border px-3.5 py-2 text-sm outline-none"
                    style={{
                      backgroundColor: 'var(--bg-page)',
                      borderColor: 'var(--border-hairline)',
                      color: 'var(--ink-primary)',
                    }}
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-medium" htmlFor="wl-sold-date">
                    {t.fieldSoldDate}
                  </label>
                  <input
                    id="wl-sold-date"
                    type="date"
                    value={soldDate}
                    onChange={(e) => setSoldDate(e.target.value)}
                    className="font-num w-full rounded-xl border px-3.5 py-2 text-sm outline-none"
                    style={{
                      backgroundColor: 'var(--bg-page)',
                      borderColor: 'var(--border-hairline)',
                      color: 'var(--ink-primary)',
                    }}
                  />
                </div>
              </div>
            )}
          </div>

          {/* Note */}
          <div>
            <label className="mb-1.5 block text-xs font-medium" htmlFor="wl-note">
              {t.fieldNote}
            </label>
            <textarea
              id="wl-note"
              rows={2}
              value={note}
              onChange={(e) => setNote(e.target.value)}
              placeholder={t.fieldNotePlaceholder}
              className="w-full resize-none rounded-xl border px-3.5 py-2 text-sm outline-none focus:border-[var(--border-strong)]"
              style={{
                backgroundColor: 'var(--bg-page)',
                borderColor: 'var(--border-hairline)',
                color: 'var(--ink-primary)',
              }}
            />
          </div>

          {/* Footer Buttons inside form */}
          <div
            className="flex items-center justify-between gap-2 border-t pt-4"
            style={{ borderColor: 'var(--border-hairline)' }}
          >
            {isEditing && onDelete && initialItem ? (
              <button
                type="button"
                onClick={() => onDelete(initialItem.id)}
                className="inline-flex cursor-pointer items-center gap-1.5 rounded-full px-3.5 py-2 text-xs font-medium transition-opacity hover:opacity-80"
                style={{
                  backgroundColor: 'var(--status-dusty-bg)',
                  color: 'var(--status-dusty)',
                }}
              >
                <Trash2 className="h-3.5 w-3.5" />
                <span>{t.deleteItem}</span>
              </button>
            ) : (
              <div />
            )}

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={onClose}
                className="cursor-pointer rounded-full border px-4 py-2 text-xs font-medium"
                style={{
                  backgroundColor: 'var(--bg-surface)',
                  borderColor: 'var(--border-hairline)',
                  color: 'var(--ink-secondary)',
                }}
              >
                {t.cancel}
              </button>
              <button
                type="submit"
                className="cursor-pointer rounded-full px-5 py-2 text-xs font-semibold shadow-xs transition-transform active:scale-95"
                style={{
                  backgroundColor: 'var(--accent-primary)',
                  color: 'var(--accent-primary-text)',
                }}
              >
                {t.saveItem}
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}
