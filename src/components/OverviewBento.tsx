import { AlertTriangle, Award, ShieldCheck, TrendingDown } from 'lucide-react';
import type { AssetItem, CostBasis, Locale, PortfolioSummary } from '../types';
import { formatCompactMoney, formatMoney } from '../lib/calculations';
import { TEXT } from '../lib/i18n';

interface OverviewBentoProps {
  summary: PortfolioSummary;
  costBasis: CostBasis;
  locale: Locale;
  currencySymbol: string;
  onSelectAsset: (item: AssetItem) => void;
}

export function OverviewBento({
  summary,
  costBasis,
  locale,
  currencySymbol,
  onSelectAsset,
}: OverviewBentoProps) {
  const t = TEXT[locale];
  const primaryTotal =
    costBasis === 'net' ? summary.totalNetExposure : summary.totalGrossValue;

  const secondaryTotal =
    costBasis === 'net' ? summary.totalGrossValue : summary.totalNetExposure;

  return (
    <section aria-label="Portfolio overview" className="grid grid-cols-2 gap-3 sm:gap-3.5 lg:grid-cols-4">
      {/* KPI 1: Total Gross / Net Exposure */}
      <div className="wl-card flex flex-col justify-between rounded-2xl p-4 sm:p-5">
        <div className="flex items-center justify-between gap-2">
          <span className="truncate text-xs font-medium" style={{ color: 'var(--ink-secondary)' }}>
            {costBasis === 'net' ? t.netExposure : t.totalAssets}
          </span>
          <span
            className="shrink-0 rounded-full px-2 py-0.5 text-[11px] font-medium"
            style={{
              backgroundColor: 'var(--bg-subtle)',
              color: 'var(--ink-secondary)',
            }}
          >
            {summary.activeCount}/{summary.totalCount}
          </span>
        </div>

        <div className="mt-3">
          <div className="font-num text-xl font-bold tracking-tight sm:text-[28px]">
            {formatMoney(primaryTotal, currencySymbol, 0)}
          </div>
          <p className="mt-1.5 truncate text-[11px] sm:text-xs" style={{ color: 'var(--ink-muted)' }}>
            {costBasis === 'net' ? t.totalAssets : t.netExposure}{' '}
            <span className="font-num font-medium" style={{ color: 'var(--ink-secondary)' }}>
              {formatMoney(secondaryTotal, currencySymbol, 0)}
            </span>
          </p>
        </div>
      </div>

      {/* KPI 2: Daily Amortized Burn */}
      <div className="wl-card flex flex-col justify-between rounded-2xl p-4 sm:p-5">
        <div className="flex items-center justify-between gap-2">
          <span className="truncate text-xs font-medium" style={{ color: 'var(--ink-secondary)' }}>
            {t.dailyBurn}
          </span>
          <TrendingDown className="h-4 w-4 shrink-0" style={{ color: 'var(--status-payback)' }} />
        </div>

        <div className="mt-3">
          <div className="flex items-baseline gap-1">
            <span
              className="font-num text-xl font-bold tracking-tight sm:text-[28px]"
              style={{ color: 'var(--status-payback)' }}
            >
              {formatMoney(summary.dailyAmortizedBurn, currencySymbol, 1)}
            </span>
            <span className="text-xs font-medium" style={{ color: 'var(--ink-muted)' }}>
              {t.perDay}
            </span>
          </div>
          <p className="mt-1.5 truncate text-[11px] sm:text-xs" style={{ color: 'var(--ink-muted)' }}>
            {summary.totalSoldRecovered > 0
              ? `${t.recoveredNote} ${formatMoney(summary.totalSoldRecovered, currencySymbol, 0)}`
              : t.dailyBurnSub}
          </p>
        </div>
      </div>

      {/* KPI 3: Clarity Score & Payback Progress */}
      <div className="wl-card col-span-2 flex flex-col justify-between rounded-2xl p-4 sm:col-span-1 sm:p-5">
        <div className="flex items-center justify-between gap-2">
          <span className="text-xs font-medium" style={{ color: 'var(--ink-secondary)' }}>
            {t.clarityScore}
          </span>
          <ShieldCheck className="h-4 w-4" style={{ color: 'var(--ink-muted)' }} />
        </div>

        <div className="mt-3">
          <div className="flex items-baseline justify-between">
            <div className="flex items-baseline gap-1">
              <span className="font-num text-2xl font-bold tracking-tight sm:text-[28px]">
                {summary.clarityScore}
              </span>
              <span className="font-num text-xs" style={{ color: 'var(--ink-muted)' }}>
                / 100
              </span>
            </div>
            <div className="flex items-center gap-1.5 text-[11px] font-medium">
              <span
                className="rounded-full px-2 py-0.5"
                style={{
                  backgroundColor: 'var(--status-payback-bg)',
                  color: 'var(--status-payback)',
                }}
              >
                {summary.paybackCount} {t.paybackRatio}
              </span>
            </div>
          </div>

          <div
            className="mt-2.5 h-1.5 w-full overflow-hidden rounded-full"
            style={{ backgroundColor: 'var(--bg-subtle)' }}
          >
            <div
              className="h-full rounded-full transition-all duration-500"
              style={{
                width: `${summary.clarityScore}%`,
                backgroundColor:
                  summary.clarityScore >= 75
                    ? 'var(--status-payback)'
                    : summary.clarityScore >= 55
                      ? 'var(--status-steady)'
                      : 'var(--status-dusty)',
              }}
            />
          </div>
        </div>
      </div>

      {/* KPI 4: Contrast Spotlight (Best Value MVP vs Dust Alert) */}
      <div className="wl-card col-span-2 flex flex-col justify-between gap-2 rounded-2xl p-3.5 sm:col-span-1 sm:p-4">
        {summary.bestValueItem && (
          <button
            type="button"
            onClick={() => onSelectAsset(summary.bestValueItem!.item)}
            className="flex w-full cursor-pointer items-center justify-between gap-2 rounded-xl px-2.5 py-2 text-left transition-colors hover:opacity-90"
            style={{ backgroundColor: 'var(--status-payback-bg)' }}
          >
            <div className="flex min-w-0 items-center gap-2">
              <Award className="h-4 w-4 shrink-0" style={{ color: 'var(--status-payback)' }} />
              <div className="min-w-0">
                <div
                  className="text-[10px] font-semibold uppercase tracking-wide"
                  style={{ color: 'var(--status-payback)' }}
                >
                  {t.bestValueTitle}
                </div>
                <div className="truncate text-xs font-semibold" style={{ color: 'var(--ink-primary)' }}>
                  {summary.bestValueItem.item.icon} {summary.bestValueItem.item.name}
                </div>
              </div>
            </div>
            <span
              className="font-num shrink-0 text-xs font-bold"
              style={{ color: 'var(--status-payback)' }}
            >
              {formatCompactMoney(summary.bestValueItem.metrics.activeUnitCost, currencySymbol)}
              {summary.bestValueItem.item.trackingMode === 'per_day' ? t.perDay : t.perUse}
            </span>
          </button>
        )}

        {summary.dustiestItem ? (
          <button
            type="button"
            onClick={() => onSelectAsset(summary.dustiestItem!.item)}
            className="flex w-full cursor-pointer items-center justify-between gap-2 rounded-xl px-2.5 py-2 text-left transition-colors hover:opacity-90"
            style={{ backgroundColor: 'var(--status-dusty-bg)' }}
          >
            <div className="flex min-w-0 items-center gap-2">
              <AlertTriangle className="h-4 w-4 shrink-0" style={{ color: 'var(--status-dusty)' }} />
              <div className="min-w-0">
                <div
                  className="text-[10px] font-semibold uppercase tracking-wide"
                  style={{ color: 'var(--status-dusty)' }}
                >
                  {t.dustiestTitle}
                </div>
                <div className="truncate text-xs font-semibold" style={{ color: 'var(--ink-primary)' }}>
                  {summary.dustiestItem.item.icon} {summary.dustiestItem.item.name}
                </div>
              </div>
            </div>
            <span
              className="font-num shrink-0 text-xs font-bold"
              style={{ color: 'var(--status-dusty)' }}
            >
              {formatCompactMoney(summary.dustiestItem.metrics.activeUnitCost, currencySymbol)}
              {summary.dustiestItem.item.trackingMode === 'per_day' ? t.perDay : t.perUse}
            </span>
          </button>
        ) : (
          <div
            className="flex items-center gap-2 rounded-xl px-2.5 py-2 text-xs"
            style={{
              backgroundColor: 'var(--bg-subtle)',
              color: 'var(--ink-secondary)',
            }}
          >
            <span>✨</span>
            <span className="truncate">{t.noDustyGood}</span>
          </div>
        )}
      </div>
    </section>
  );
}
