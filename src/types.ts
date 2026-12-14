export type AssetCategory =
  | 'tech'
  | 'fashion'
  | 'bag'
  | 'home'
  | 'coffee'
  | 'photo'
  | 'fitness'
  | 'hobby';

export type TrackingMode = 'per_day' | 'per_use';

export type AssetStatus = 'active' | 'idle' | 'sold';

export type ThemeMode = 'paper' | 'silver' | 'obsidian';

export type Locale = 'zh' | 'en';

export type CostBasis = 'gross' | 'net';

export type SortOption =
  | 'unit_cost_asc'
  | 'unit_cost_desc'
  | 'price_desc'
  | 'progress_desc'
  | 'newest';

export type ViewMode = 'grid' | 'compact';

export type PosterStyle = 'editorial' | 'receipt' | 'gallery';

export type WorthVerdict = 'payback' | 'steady' | 'dusty' | 'sold';

export interface AssetItem {
  id: string;
  name: string;
  brand?: string;
  category: AssetCategory;
  icon: string;
  price: number;
  purchaseDate: string; // YYYY-MM-DD
  trackingMode: TrackingMode;
  usageCount: number; // used in per_use mode (and optional log in per_day)
  targetUnitCost: number; // target cost per day or per use for "payback"
  estimatedResale: number; // expected secondhand value if still owned
  status: AssetStatus;
  soldPrice?: number;
  soldDate?: string; // YYYY-MM-DD
  note?: string;
  photoDataUrl?: string;
  lastUsedAt?: string; // ISO date string
  createdAt: string;
}

export interface ComputedAssetMetrics {
  daysOwned: number;
  effectiveUnits: number; // daysOwned for per_day, max(1, usageCount) for per_use
  grossSpend: number;
  netSpend: number; // price - soldPrice (if sold) or price - estimatedResale (if active/idle)
  activeSpend: number; // chosen by CostBasis
  grossUnitCost: number;
  netUnitCost: number;
  activeUnitCost: number;
  paybackProgress: number; // 0..100+
  unitsRemainingForTarget: number; // 0 if already achieved
  nextUseSaving: number; // how much unit cost drops on +1 use (for per_use)
  verdict: WorthVerdict;
  isDemoDustAlert: boolean;
}

export interface PortfolioSummary {
  totalCount: number;
  activeCount: number;
  soldCount: number;
  paybackCount: number;
  dustyCount: number;
  totalGrossValue: number;
  totalNetExposure: number;
  totalSoldRecovered: number;
  totalEstimatedResale: number;
  dailyAmortizedBurn: number; // sum of daily-mode daily costs + amortized per-use daily equivalent
  clarityScore: number; // 0-100 rational consumption score
  bestValueItem: { item: AssetItem; metrics: ComputedAssetMetrics } | null;
  dustiestItem: { item: AssetItem; metrics: ComputedAssetMetrics } | null;
}

export interface BuyCheckInput {
  name: string;
  category: AssetCategory;
  price: number;
  mode: TrackingMode;
  expectedUsesOrDays: number;
  estimatedResale: number;
  comfortUnitCost: number;
}

export interface BuyCheckResult {
  grossUnitCost: number;
  netUnitCost: number;
  netSpend: number;
  coffeeEquivalent: number; // vs ¥18 latte
  verdict: 'buy' | 'think' | 'skip';
  minUnitsToBreakEven: number;
}

export interface AppSettings {
  theme: ThemeMode;
  locale: Locale;
  costBasis: CostBasis;
  currencySymbol: string;
  viewMode: ViewMode;
  ownerName: string;
}

export interface PersistedState {
  version: number;
  items: AssetItem[];
  settings: AppSettings;
  isDemoData: boolean;
}

export interface QuickTemplate {
  key: string;
  nameZh: string;
  nameEn: string;
  brand: string;
  category: AssetCategory;
  icon: string;
  price: number;
  trackingMode: TrackingMode;
  targetUnitCost: number;
  estimatedResale: number;
  usageCount: number;
}
