import { LayoutGrid, List, Search, Sparkles, Trash2 } from 'lucide-react';
import type { AssetCategory, Locale, SortOption, ViewMode, WorthVerdict } from '../types';
import { CATEGORY_META, getSortLabel, getVerdictLabel, TEXT } from '../lib/i18n';

interface FilterBarProps {
  locale: Locale;
  category: AssetCategory | 'all';
  onCategoryChange: (cat: AssetCategory | 'all') => void;
  verdictFilter: WorthVerdict | 'all';
  onVerdictFilterChange: (verdict: WorthVerdict | 'all') => void;
  search: string;
  onSearchChange: (q: string) => void;
  sortBy: SortOption;
  onSortChange: (s: SortOption) => void;
  viewMode: ViewMode;
  onViewModeChange: (v: ViewMode) => void;
  totalFilteredCount: number;
  isDemoData: boolean;
  onClearDemo: () => void;
}

const CATEGORIES: Array<AssetCategory | 'all'> = [
  'all',
  'tech',
  'coffee',
  'bag',
  'fashion',
  'photo',
  'home',
  'fitness',
  'hobby',
];

const VERDICTS: Array<WorthVerdict | 'all'> = ['all', 'payback', 'steady', 'dusty', 'sold'];

const SORTS: SortOption[] = [
  'unit_cost_asc',
  'unit_cost_desc',
  'price_desc',
  'progress_desc',
  'newest',
];

export function FilterBar({
  locale,
  category,
  onCategoryChange,
  verdictFilter,
  onVerdictFilterChange,
  search,
  onSearchChange,
  sortBy,
  onSortChange,
  viewMode,
  onViewModeChange,
  totalFilteredCount,
  isDemoData,
  onClearDemo,
}: FilterBarProps) {
  const t = TEXT[locale];

  return (
    <div className="space-y-3">
      {/* Subtle Demo Notice Strip */}
      {isDemoData && (
        <div
          className="flex flex-col items-start justify-between gap-2 rounded-2xl border px-4 py-2.5 text-xs sm:flex-row sm:items-center"
          style={{
            backgroundColor: 'var(--bg-elevated)',
            borderColor: 'var(--border-hairline)',
          }}
        >
          <div className="flex items-center gap-2" style={{ color: 'var(--ink-secondary)' }}>
            <Sparkles className="h-3.5 w-3.5 shrink-0" style={{ color: 'var(--status-payback)' }} />
            <span>{t.demoBanner}</span>
          </div>
          <button
            type="button"
            onClick={onClearDemo}
            className="inline-flex shrink-0 cursor-pointer items-center gap-1 rounded-full border px-3 py-1 text-[11px] font-medium transition-colors hover:opacity-80"
            style={{
              backgroundColor: 'var(--bg-surface)',
              borderColor: 'var(--border-strong)',
              color: 'var(--ink-primary)',
            }}
          >
            <Trash2 className="h-3 w-3" />
            <span>{t.clearDemo}</span>
          </button>
        </div>
      )}

      {/* Category Pills Row */}
      <div className="no-scrollbar flex items-center gap-1.5 overflow-x-auto pb-1">
        {CATEGORIES.map((cat) => {
          const active = category === cat;
          const label =
            cat === 'all'
              ? t.allCategories
              : `${CATEGORY_META[cat].emoji} ${CATEGORY_META[cat][locale]}`;
          return (
            <button
              key={cat}
              type="button"
              onClick={() => onCategoryChange(cat)}
              className="shrink-0 cursor-pointer rounded-full border px-3.5 py-1.5 text-xs font-medium transition-all"
              style={
                active
                  ? {
                      backgroundColor: 'var(--accent-primary)',
                      color: 'var(--accent-primary-text)',
                      borderColor: 'var(--accent-primary)',
                    }
                  : {
                      backgroundColor: 'var(--bg-surface)',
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

      {/* Controls Row: Search + Verdict Filter + Sort + View Mode */}
      <div className="flex flex-col gap-2.5 sm:flex-row sm:items-center sm:justify-between">
        {/* Search & Status Pills */}
        <div className="flex flex-1 flex-wrap items-center gap-2">
          <div className="relative min-w-[200px] flex-1 sm:max-w-xs">
            <Search
              className="pointer-events-none absolute top-1/2 left-3 h-3.5 w-3.5 -translate-y-1/2"
              style={{ color: 'var(--ink-muted)' }}
            />
            <input
              type="text"
              value={search}
              onChange={(e) => onSearchChange(e.target.value)}
              placeholder={t.searchPlaceholder}
              aria-label={t.searchPlaceholder}
              className="w-full rounded-full border py-1.5 pr-3.5 pl-8.5 text-xs outline-none transition-colors focus:border-[var(--border-strong)]"
              style={{
                backgroundColor: 'var(--bg-surface)',
                borderColor: 'var(--border-hairline)',
                color: 'var(--ink-primary)',
              }}
            />
          </div>

          <div className="no-scrollbar flex items-center gap-1 overflow-x-auto">
            {VERDICTS.map((v) => {
              const active = verdictFilter === v;
              const label = v === 'all' ? t.allStatus : getVerdictLabel(v, locale);
              return (
                <button
                  key={v}
                  type="button"
                  onClick={() => onVerdictFilterChange(v)}
                  className="shrink-0 cursor-pointer rounded-full px-2.5 py-1 text-[11px] font-medium transition-colors"
                  style={
                    active
                      ? {
                          backgroundColor: 'var(--bg-subtle)',
                          color: 'var(--ink-primary)',
                          border: '1px solid var(--border-strong)',
                        }
                      : {
                          backgroundColor: 'transparent',
                          color: 'var(--ink-muted)',
                          border: '1px solid transparent',
                        }
                  }
                >
                  {label}
                </button>
              );
            })}
          </div>
        </div>

        {/* Right: Count + Sort + View Toggle */}
        <div className="flex items-center justify-between gap-2 sm:justify-end">
          <span className="font-num text-xs" style={{ color: 'var(--ink-muted)' }}>
            {totalFilteredCount} {t.itemCountSuffix}
          </span>

          <div className="flex items-center gap-1.5">
            <select
              value={sortBy}
              onChange={(e) => onSortChange(e.target.value as SortOption)}
              aria-label={t.sortLabel}
              className="cursor-pointer rounded-full border px-3 py-1.5 text-xs font-medium outline-none"
              style={{
                backgroundColor: 'var(--bg-surface)',
                borderColor: 'var(--border-hairline)',
                color: 'var(--ink-primary)',
              }}
            >
              {SORTS.map((s) => (
                <option key={s} value={s}>
                  {getSortLabel(s, locale)}
                </option>
              ))}
            </select>

            <div
              className="flex items-center rounded-full border p-0.5"
              style={{
                backgroundColor: 'var(--bg-surface)',
                borderColor: 'var(--border-hairline)',
              }}
            >
              <button
                type="button"
                onClick={() => onViewModeChange('grid')}
                aria-label="Grid view"
                className="flex h-7 w-7 cursor-pointer items-center justify-center rounded-full transition-colors"
                style={
                  viewMode === 'grid'
                    ? { backgroundColor: 'var(--bg-subtle)', color: 'var(--ink-primary)' }
                    : { color: 'var(--ink-muted)' }
                }
              >
                <LayoutGrid className="h-3.5 w-3.5" />
              </button>
              <button
                type="button"
                onClick={() => onViewModeChange('compact')}
                aria-label="Compact list view"
                className="flex h-7 w-7 cursor-pointer items-center justify-center rounded-full transition-colors"
                style={
                  viewMode === 'compact'
                    ? { backgroundColor: 'var(--bg-subtle)', color: 'var(--ink-primary)' }
                    : { color: 'var(--ink-muted)' }
                }
              >
                <List className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
