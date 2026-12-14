import { useMemo, useState } from 'react';
import { ArrowRight, Coffee, ShieldAlert, Sparkles, X } from 'lucide-react';
import type { AssetCategory, AssetItem, Locale, TrackingMode } from '../types';
import { evaluateBuyCheck, formatCompactMoney, formatISODate } from '../lib/calculations';
import { BUY_CHECK_PRESETS } from '../lib/demoData';
import { CATEGORY_META, TEXT } from '../lib/i18n';

interface BuyCheckDrawerProps {
  locale: Locale;
  currencySymbol: string;
  onAddToLedger: (prefill: Partial<AssetItem>) => void;
  onClose: () => void;
}

export function BuyCheckDrawer({
  locale,
  currencySymbol,
  onAddToLedger,
  onClose,
}: BuyCheckDrawerProps) {
  const t = TEXT[locale];
  const [name, setName] = useState(locale === 'zh' ? '设计师羊绒大衣' : 'Cashmere Coat');
  const [category, setCategory] = useState<AssetCategory>('fashion');
  const [price, setPrice] = useState(2680);
  const [estimatedResale, setEstimatedResale] = useState(500);
  const [mode, setMode] = useState<TrackingMode>('per_use');
  const [expectedUnits, setExpectedUnits] = useState(35);
  const [comfortUnitCost, setComfortUnitCost] = useState(45);

  const result = useMemo(
    () =>
      evaluateBuyCheck({
        name,
        category,
        price,
        mode,
        expectedUsesOrDays: expectedUnits,
        estimatedResale,
        comfortUnitCost,
      }),
    [name, category, price, mode, expectedUnits, estimatedResale, comfortUnitCost],
  );

  const verdictStyle =
    result.verdict === 'buy'
      ? {
          color: 'var(--status-payback)',
          bg: 'var(--status-payback-bg)',
          title: t.verdictBuyTitle,
          desc: t.verdictBuyDesc,
        }
      : result.verdict === 'think'
        ? {
            color: 'var(--status-steady)',
            bg: 'var(--status-steady-bg)',
            title: t.verdictThinkTitle,
            desc: t.verdictThinkDesc,
          }
        : {
            color: 'var(--status-dusty)',
            bg: 'var(--status-dusty-bg)',
            title: t.verdictSkipTitle,
            desc: t.verdictSkipDesc,
          };

  const unitLabel = mode === 'per_day' ? t.perDay : t.perUse;
  const countWord = mode === 'per_day' ? t.daysUnit : t.timesUnit;

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-black/45 p-0 backdrop-blur-[2px] sm:items-center sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-label={t.buyCheckTitle}
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        className="wl-card animate-modal-enter flex max-h-[92vh] w-full max-w-xl flex-col overflow-hidden rounded-t-3xl sm:rounded-3xl"
        style={{ backgroundColor: 'var(--bg-surface)' }}
      >
        <div
          className="flex items-start justify-between border-b px-5 py-4"
          style={{ borderColor: 'var(--border-hairline)' }}
        >
          <div>
            <h2 className="font-serif-editorial text-lg font-bold">{t.buyCheckTitle}</h2>
            <p className="mt-0.5 text-xs" style={{ color: 'var(--ink-muted)' }}>
              {t.buyCheckSubtitle}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label={t.cancel}
            className="flex h-8 w-8 shrink-0 cursor-pointer items-center justify-center rounded-full border"
            style={{
              backgroundColor: 'var(--bg-subtle)',
              borderColor: 'var(--border-hairline)',
              color: 'var(--ink-secondary)',
            }}
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="flex-1 space-y-5 overflow-y-auto px-5 py-4">
          {/* Presets */}
          <div>
            <div
              className="mb-2 text-[11px] font-semibold uppercase tracking-wide"
              style={{ color: 'var(--ink-muted)' }}
            >
              {t.buyCheckPresets}
            </div>
            <div className="flex flex-wrap gap-1.5">
              {BUY_CHECK_PRESETS.map((p, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => {
                    setName(locale === 'zh' ? p.nameZh : p.nameEn);
                    setCategory(p.category);
                    setPrice(p.price);
                    setMode(p.mode);
                    setExpectedUnits(p.expectedUsesOrDays);
                    setEstimatedResale(p.estimatedResale);
                    setComfortUnitCost(p.comfortUnitCost);
                  }}
                  className="cursor-pointer whitespace-nowrap rounded-full border px-3 py-1.5 text-xs font-medium"
                  style={{
                    backgroundColor: 'var(--bg-subtle)',
                    borderColor: 'var(--border-hairline)',
                    color: 'var(--ink-primary)',
                  }}
                >
                  {CATEGORY_META[p.category].emoji} {locale === 'zh' ? p.nameZh : p.nameEn}
                </button>
              ))}
            </div>
          </div>

          {/* Verdict Spotlight */}
          <div
            className="rounded-2xl border p-4 transition-colors"
            style={{
              backgroundColor: verdictStyle.bg,
              borderColor: 'transparent',
            }}
            data-testid="buy-check-verdict"
          >
            <div className="flex items-start justify-between gap-3">
              <div>
                <div
                  className="inline-flex items-center gap-1.5 text-sm font-bold"
                  style={{ color: verdictStyle.color }}
                >
                  {result.verdict === 'skip' ? (
                    <ShieldAlert className="h-4 w-4" />
                  ) : (
                    <Sparkles className="h-4 w-4" />
                  )}
                  <span>{verdictStyle.title}</span>
                </div>
                <p className="mt-1 text-xs leading-relaxed" style={{ color: 'var(--ink-secondary)' }}>
                  {verdictStyle.desc}
                </p>
              </div>
              <div className="shrink-0 text-right">
                <div className="text-[11px]" style={{ color: 'var(--ink-muted)' }}>
                  {t.buyCheckNetUnit}
                </div>
                <div className="font-num text-2xl font-bold" style={{ color: verdictStyle.color }}>
                  {formatCompactMoney(result.netUnitCost, currencySymbol)}
                  <span className="ml-0.5 text-xs font-normal">{unitLabel}</span>
                </div>
              </div>
            </div>

            <div
              className="mt-3 flex flex-wrap items-center gap-2 border-t pt-2.5 text-xs"
              style={{
                borderColor: 'color-mix(in srgb, var(--ink-primary) 10%, transparent)',
                color: 'var(--ink-secondary)',
              }}
            >
              <span
                className="inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[11px] font-medium"
                style={{ backgroundColor: 'color-mix(in srgb, var(--bg-surface) 70%, transparent)' }}
              >
                <Coffee className="h-3 w-3" />
                {t.buyCheckCoffee(result.coffeeEquivalent.toFixed(1))}
              </span>
              <span
                className="rounded-full px-2.5 py-0.5 text-[11px] font-medium"
                style={{ backgroundColor: 'color-mix(in srgb, var(--bg-surface) 70%, transparent)' }}
              >
                {t.buyCheckGrossUnit}:{' '}
                <strong className="font-num">
                  {formatCompactMoney(result.grossUnitCost, currencySymbol)}
                  {unitLabel}
                </strong>
              </span>
              <span
                className="rounded-full px-2.5 py-0.5 text-[11px] font-medium"
                style={{ backgroundColor: 'color-mix(in srgb, var(--bg-surface) 70%, transparent)' }}
              >
                {t.buyCheckBreakEven(result.minUnitsToBreakEven, countWord)}
              </span>
            </div>
          </div>

          {/* Interactive Controls */}
          <div className="space-y-4">
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div>
                <label className="mb-1 block text-xs font-medium" htmlFor="bc-name">
                  {t.buyCheckItemName}
                </label>
                <input
                  id="bc-name"
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full rounded-xl border px-3 py-2 text-sm outline-none"
                  style={{
                    backgroundColor: 'var(--bg-page)',
                    borderColor: 'var(--border-hairline)',
                    color: 'var(--ink-primary)',
                  }}
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-medium">{t.fieldMode}</label>
                <div className="grid grid-cols-2 gap-1.5">
                  {(['per_use', 'per_day'] as const).map((m) => (
                    <button
                      key={m}
                      type="button"
                      onClick={() => {
                        setMode(m);
                        if (m === 'per_day' && expectedUnits < 90) setExpectedUnits(365);
                        if (m === 'per_use' && expectedUnits > 365) setExpectedUnits(40);
                      }}
                      className="cursor-pointer rounded-xl border py-2 text-xs font-medium"
                      style={
                        mode === m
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
                      {m === 'per_use' ? (locale === 'zh' ? '按次使用' : 'Per Use') : (locale === 'zh' ? '按天陪伴' : 'Per Day')}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="mb-1 block text-xs font-medium" htmlFor="bc-price">
                  {t.buyCheckPrice}
                </label>
                <input
                  id="bc-price"
                  type="number"
                  min="1"
                  value={price}
                  onChange={(e) => setPrice(Math.max(0, Number(e.target.value) || 0))}
                  className="font-num w-full rounded-xl border px-3 py-2 text-sm outline-none"
                  style={{
                    backgroundColor: 'var(--bg-page)',
                    borderColor: 'var(--border-hairline)',
                    color: 'var(--ink-primary)',
                  }}
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-medium" htmlFor="bc-resale">
                  {t.buyCheckResale}
                </label>
                <input
                  id="bc-resale"
                  type="number"
                  min="0"
                  value={estimatedResale}
                  onChange={(e) => setEstimatedResale(Math.max(0, Number(e.target.value) || 0))}
                  className="font-num w-full rounded-xl border px-3 py-2 text-sm outline-none"
                  style={{
                    backgroundColor: 'var(--bg-page)',
                    borderColor: 'var(--border-hairline)',
                    color: 'var(--ink-primary)',
                  }}
                />
              </div>
            </div>

            {/* Sliders */}
            <div>
              <div className="mb-1 flex items-center justify-between text-xs">
                <label htmlFor="bc-units" className="font-medium">
                  {t.buyCheckExpectUse}
                </label>
                <span className="font-num font-bold">
                  {expectedUnits} {countWord}
                </span>
              </div>
              <input
                id="bc-units"
                type="range"
                min={mode === 'per_day' ? 30 : 1}
                max={mode === 'per_day' ? 1460 : 365}
                value={expectedUnits}
                onChange={(e) => setExpectedUnits(Number(e.target.value))}
                className="w-full accent-[var(--accent-primary)]"
              />
            </div>

            <div>
              <div className="mb-1 flex items-center justify-between text-xs">
                <label htmlFor="bc-comfort" className="font-medium">
                  {t.buyCheckComfort}
                </label>
                <span className="font-num font-bold">
                  {currencySymbol}
                  {comfortUnitCost} {unitLabel}
                </span>
              </div>
              <input
                id="bc-comfort"
                type="range"
                min="2"
                max="150"
                step="1"
                value={comfortUnitCost}
                onChange={(e) => setComfortUnitCost(Number(e.target.value))}
                className="w-full accent-[var(--accent-primary)]"
              />
            </div>
          </div>
        </div>

        <div
          className="flex items-center justify-between gap-2 border-t px-5 py-3.5"
          style={{ borderColor: 'var(--border-hairline)' }}
        >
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
            type="button"
            onClick={() =>
              onAddToLedger({
                name: name.trim() || (locale === 'zh' ? '新好物' : 'New Object'),
                category,
                icon: CATEGORY_META[category].emoji,
                price,
                purchaseDate: formatISODate(),
                trackingMode: mode,
                usageCount: mode === 'per_use' ? 1 : 0,
                targetUnitCost: comfortUnitCost,
                estimatedResale,
              })
            }
            className="inline-flex cursor-pointer items-center gap-1.5 rounded-full px-4 py-2 text-xs font-semibold shadow-xs transition-transform active:scale-95"
            style={{
              backgroundColor: 'var(--accent-primary)',
              color: 'var(--accent-primary-text)',
            }}
          >
            <span>{t.addToLedgerFromCheck}</span>
            <ArrowRight className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>
    </div>
  );
}
