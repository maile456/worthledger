import { useState } from 'react';
import { Calendar, Edit3, Minus, Plus, Tag } from 'lucide-react';
import type {
  AssetItem,
  ComputedAssetMetrics,
  CostBasis,
  Locale,
  ViewMode,
  WorthVerdict,
} from '../types';
import { formatCompactMoney, formatMoney } from '../lib/calculations';
import { CATEGORY_META, getVerdictLabel, TEXT } from '../lib/i18n';

interface AssetCardProps {
  item: AssetItem;
  metrics: ComputedAssetMetrics;
  costBasis: CostBasis;
  locale: Locale;
  currencySymbol: string;
  viewMode: ViewMode;
  onLogUse: (id: string) => void;
  onUndoUse: (id: string) => void;
  onEdit: (item: AssetItem) => void;
}

function getVerdictStyle(verdict: WorthVerdict): { color: string; bg: string } {
  switch (verdict) {
    case 'payback':
      return { color: 'var(--status-payback)', bg: 'var(--status-payback-bg)' };
    case 'dusty':
      return { color: 'var(--status-dusty)', bg: 'var(--status-dusty-bg)' };
    case 'sold':
      return { color: 'var(--status-sold)', bg: 'var(--status-sold-bg)' };
    default:
      return { color: 'var(--status-steady)', bg: 'var(--status-steady-bg)' };
  }
}

export function AssetCard({
  item,
  metrics,
  costBasis,
  locale,
  currencySymbol,
  viewMode,
  onLogUse,
  onUndoUse,
  onEdit,
}: AssetCardProps) {
  const t = TEXT[locale];
  const vStyle = getVerdictStyle(metrics.verdict);
  const catMeta = CATEGORY_META[item.category];
  const [deltaFeedback, setDeltaFeedback] = useState<{ key: number; label: string } | null>(null);

  const unitSuffix = item.trackingMode === 'per_day' ? t.perDay : t.perUse;

  const handleLogUse = () => {
    const drop = metrics.nextUseSaving;
    onLogUse(item.id);
    if (drop >= 0.01) {
      setDeltaFeedback({
        key: Date.now(),
        label: t.dropBadge(formatCompactMoney(drop, currencySymbol)),
      });
    }
  };

  const progressText =
    item.status === 'sold'
      ? t.soldClosed
      : metrics.unitsRemainingForTarget === 0
        ? t.achievedPayback
        : item.trackingMode === 'per_day'
          ? t.remainingDays(metrics.unitsRemainingForTarget)
          : t.remainingUses(metrics.unitsRemainingForTarget);

  if (viewMode === 'compact') {
    return (
      <article className="wl-card wl-card-interactive flex flex-wrap items-center justify-between gap-3 rounded-2xl px-4 py-3">
        <div className="flex min-w-0 flex-1 items-center gap-3">
          {item.photoDataUrl ? (
            <img
              src={item.photoDataUrl}
              alt={item.name}
              className="h-10 w-10 shrink-0 rounded-xl border object-cover"
              style={{ borderColor: 'var(--border-hairline)' }}
            />
          ) : (
            <div
              className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl text-lg"
              style={{ backgroundColor: 'var(--bg-subtle)' }}
            >
              {item.icon}
            </div>
          )}

          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-2">
              <h3 className="truncate text-sm font-semibold">{item.name}</h3>
              <span
                className="shrink-0 rounded-full px-2 py-0.5 text-[10px] font-semibold"
                style={{ backgroundColor: vStyle.bg, color: vStyle.color }}
              >
                {getVerdictLabel(metrics.verdict, locale)}
              </span>
            </div>
            <div className="mt-0.5 flex flex-wrap items-center gap-x-3 gap-y-0.5 text-xs" style={{ color: 'var(--ink-muted)' }}>
              <span>{formatMoney(item.price, currencySymbol, 0)}</span>
              <span>
                {item.trackingMode === 'per_day'
                  ? `${t.ownedDays} ${metrics.daysOwned} ${t.daysUnit}`
                  : `${t.usedTimes} ${item.usageCount} ${t.timesUnit}`}
              </span>
              <span className="hidden sm:inline">{progressText}</span>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2.5">
          <div className="text-right">
            <div className="font-num text-base font-bold" style={{ color: vStyle.color }}>
              {formatCompactMoney(metrics.activeUnitCost, currencySymbol)}
              <span className="ml-0.5 text-[11px] font-normal" style={{ color: 'var(--ink-muted)' }}>
                {unitSuffix}
              </span>
            </div>
          </div>

          {item.trackingMode === 'per_use' && item.status !== 'sold' && (
            <button
              type="button"
              onClick={handleLogUse}
              className="cursor-pointer rounded-full px-3 py-1.5 text-xs font-semibold transition-transform active:scale-95"
              style={{
                backgroundColor: 'var(--accent-primary)',
                color: 'var(--accent-primary-text)',
              }}
            >
              +1
            </button>
          )}

          <button
            type="button"
            onClick={() => onEdit(item)}
            aria-label={`${t.edit} ${item.name}`}
            className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-full border transition-colors"
            style={{
              backgroundColor: 'var(--bg-subtle)',
              borderColor: 'var(--border-hairline)',
              color: 'var(--ink-secondary)',
            }}
          >
            <Edit3 className="h-3.5 w-3.5" />
          </button>
        </div>
      </article>
    );
  }

  return (
    <article
      className="wl-card wl-card-interactive relative flex flex-col justify-between rounded-[22px] p-5"
      data-testid={`asset-card-${item.id}`}
    >
      {/* Top Plate Header */}
      <div>
        <div className="flex items-start justify-between gap-3">
          <div className="flex min-w-0 items-center gap-3">
            {item.photoDataUrl ? (
              <img
                src={item.photoDataUrl}
                alt={item.name}
                className="h-12 w-12 shrink-0 rounded-2xl border object-cover"
                style={{ borderColor: 'var(--border-hairline)' }}
              />
            ) : (
              <div
                className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl border text-2xl"
                style={{
                  backgroundColor: 'var(--bg-subtle)',
                  borderColor: 'var(--border-hairline)',
                }}
              >
                {item.icon}
              </div>
            )}
            <div className="min-w-0">
              <h3 className="truncate text-[15px] font-semibold tracking-tight">{item.name}</h3>
              <div className="mt-0.5 flex items-center gap-1.5 text-xs" style={{ color: 'var(--ink-muted)' }}>
                {item.brand && <span className="truncate">{item.brand}</span>}
                {item.brand && <span>·</span>}
                <span className="shrink-0">{catMeta[locale]}</span>
              </div>
            </div>
          </div>

          <span
            className="shrink-0 rounded-full px-2.5 py-1 text-[11px] font-semibold tracking-wide"
            style={{ backgroundColor: vStyle.bg, color: vStyle.color }}
          >
            {getVerdictLabel(metrics.verdict, locale)}
          </span>
        </div>

        {/* Hero Unit Cost Figure */}
        <div
          className="mt-5 flex items-end justify-between gap-2 border-b pb-4"
          style={{ borderColor: 'var(--border-hairline)' }}
        >
          <div className="relative">
            <div className="flex items-baseline gap-1">
              <span
                className="font-num text-[32px] leading-none font-bold tracking-tight"
                style={{
                  color:
                    metrics.verdict === 'payback'
                      ? 'var(--status-payback)'
                      : metrics.verdict === 'dusty'
                        ? 'var(--status-dusty)'
                        : 'var(--ink-primary)',
                }}
                data-testid={`unit-cost-${item.id}`}
              >
                {formatCompactMoney(metrics.activeUnitCost, currencySymbol)}
              </span>
              <span className="text-xs font-medium" style={{ color: 'var(--ink-muted)' }}>
                {unitSuffix}
              </span>
            </div>

            {/* Subtle Cross-Basis Secondary Hint */}
            <div className="mt-1.5 flex flex-wrap items-center gap-x-2 text-[11px]" style={{ color: 'var(--ink-muted)' }}>
              <span>
                {t.originalPrice}{' '}
                <strong className="font-num font-medium" style={{ color: 'var(--ink-secondary)' }}>
                  {formatMoney(item.price, currencySymbol, 0)}
                </strong>
              </span>
              {item.status === 'sold' && item.soldPrice !== undefined ? (
                <span>
                  · {t.soldRecovered}{' '}
                  <strong className="font-num font-medium" style={{ color: 'var(--status-payback)' }}>
                    {formatMoney(item.soldPrice, currencySymbol, 0)}
                  </strong>
                </span>
              ) : item.estimatedResale > 0 ? (
                <span>
                  · {costBasis === 'net' ? t.netSpendLabel : t.estResale}{' '}
                  <strong className="font-num font-medium" style={{ color: 'var(--ink-secondary)' }}>
                    {formatMoney(
                      costBasis === 'net' ? metrics.netSpend : item.estimatedResale,
                      currencySymbol,
                      0,
                    )}
                  </strong>
                </span>
              ) : null}
            </div>
          </div>

          <div className="text-right text-[11px]" style={{ color: 'var(--ink-muted)' }}>
            <div>{t.targetLabel}</div>
            <div className="font-num mt-0.5 font-semibold" style={{ color: 'var(--ink-secondary)' }}>
              {formatCompactMoney(item.targetUnitCost, currencySymbol)}
              {unitSuffix}
            </div>
          </div>
        </div>

        {/* Payback Progress Track */}
        <div className="mt-3.5">
          <div className="flex items-center justify-between text-[11px]">
            <span style={{ color: 'var(--ink-secondary)' }}>{progressText}</span>
            <span className="font-num font-semibold" style={{ color: vStyle.color }}>
              {metrics.paybackProgress}%
            </span>
          </div>
          <div
            className="mt-1.5 h-1.5 w-full overflow-hidden rounded-full"
            style={{ backgroundColor: 'var(--bg-subtle)' }}
          >
            <div
              className="h-full rounded-full transition-all duration-500 ease-out"
              style={{
                width: `${Math.min(100, metrics.paybackProgress)}%`,
                backgroundColor: vStyle.color,
              }}
            />
          </div>
        </div>

        {/* Optional Note */}
        {item.note && (
          <p
            className="mt-3 line-clamp-2 text-xs leading-relaxed"
            style={{ color: 'var(--ink-secondary)' }}
          >
            “{item.note}”
          </p>
        )}
      </div>

      {/* Bottom Interactive Footer */}
      <div className="mt-4 flex items-center justify-between gap-2 pt-1">
        {item.trackingMode === 'per_use' && item.status !== 'sold' ? (
          <div className="relative flex items-center gap-1.5">
            {deltaFeedback && (
              <span
                key={deltaFeedback.key}
                className="animate-drop-delta font-num pointer-events-none absolute -top-7 left-1 rounded-full px-2 py-0.5 text-[11px] font-bold shadow-xs"
                style={{
                  backgroundColor: 'var(--status-payback)',
                  color: '#FFFFFF',
                }}
              >
                {deltaFeedback.label}
              </span>
            )}
            <button
              type="button"
              onClick={handleLogUse}
              data-testid={`log-use-${item.id}`}
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-semibold transition-all hover:opacity-90 active:scale-95"
              style={{
                backgroundColor: 'var(--accent-primary)',
                color: 'var(--accent-primary-text)',
              }}
            >
              <Plus className="h-3.5 w-3.5 stroke-[2.5]" />
              <span>{t.logUseBtn}</span>
              <span className="font-num opacity-75">({item.usageCount})</span>
            </button>
            {item.usageCount > 0 && (
              <button
                type="button"
                onClick={() => onUndoUse(item.id)}
                title={t.undoUseTitle}
                aria-label={t.undoUseTitle}
                className="flex h-7 w-7 cursor-pointer items-center justify-center rounded-full border transition-colors hover:opacity-80"
                style={{
                  backgroundColor: 'var(--bg-subtle)',
                  borderColor: 'var(--border-hairline)',
                  color: 'var(--ink-secondary)',
                }}
              >
                <Minus className="h-3 w-3" />
              </button>
            )}
          </div>
        ) : (
          <div
            className="inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-medium"
            style={{
              backgroundColor: 'var(--bg-subtle)',
              color: 'var(--ink-secondary)',
            }}
          >
            {item.status === 'sold' ? (
              <>
                <Tag className="h-3.5 w-3.5" />
                <span className="font-num">
                  {t.netSpendLabel} {formatMoney(metrics.netSpend, currencySymbol, 0)}
                </span>
              </>
            ) : (
              <>
                <Calendar className="h-3.5 w-3.5" />
                <span className="font-num">
                  {t.ownedDays} {metrics.daysOwned} {t.daysUnit}
                </span>
              </>
            )}
          </div>
        )}

        <button
          type="button"
          onClick={() => onEdit(item)}
          className="inline-flex cursor-pointer items-center gap-1 rounded-full border px-3 py-1.5 text-xs font-medium transition-colors hover:opacity-80"
          style={{
            backgroundColor: 'var(--bg-surface)',
            borderColor: 'var(--border-hairline)',
            color: 'var(--ink-secondary)',
          }}
        >
          <Edit3 className="h-3 w-3" />
          <span>{t.edit}</span>
        </button>
      </div>
    </article>
  );
}
