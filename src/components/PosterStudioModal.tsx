import { useEffect, useRef, useState } from 'react';
import { Check, Download, X } from 'lucide-react';
import type { AssetItem, CostBasis, Locale, PosterStyle } from '../types';
import { getPosterStyleLabel, TEXT } from '../lib/i18n';
import { renderPosterToCanvas } from '../lib/posterCanvas';

interface PosterStudioModalProps {
  items: AssetItem[];
  defaultCostBasis: CostBasis;
  locale: Locale;
  currencySymbol: string;
  ownerName: string;
  onOwnerNameChange: (name: string) => void;
  onClose: () => void;
}

const STYLES: PosterStyle[] = ['editorial', 'receipt', 'gallery'];

export function PosterStudioModal({
  items,
  defaultCostBasis,
  locale,
  currencySymbol,
  ownerName,
  onOwnerNameChange,
  onClose,
}: PosterStudioModalProps) {
  const t = TEXT[locale];
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [style, setStyle] = useState<PosterStyle>('editorial');
  const [headline, setHeadline] = useState(
    locale === 'zh' ? '2026 年度好物回本榜' : '2026 Annual Worth Ledger',
  );
  const [includeDustAlert, setIncludeDustAlert] = useState(true);
  const [useNetBasis, setUseNetBasis] = useState(defaultCostBasis === 'net');
  const [downloaded, setDownloaded] = useState(false);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    renderPosterToCanvas(canvas, {
      items,
      style,
      costBasis: useNetBasis ? 'net' : 'gross',
      locale,
      currencySymbol,
      headline,
      ownerName,
      includeDustAlert,
    });
  }, [items, style, useNetBasis, locale, currencySymbol, headline, ownerName, includeDustAlert]);

  const handleDownload = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const url = canvas.toDataURL('image/png');
    const a = document.createElement('a');
    a.href = url;
    a.download = `worthledger-${style}-3x4.png`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    setDownloaded(true);
    setTimeout(() => setDownloaded(false), 2200);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-black/55 p-0 backdrop-blur-[2px] sm:items-center sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-label={t.posterTitle}
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        className="wl-card animate-modal-enter flex max-h-[94vh] w-full max-w-4xl flex-col overflow-hidden rounded-t-3xl sm:rounded-3xl"
        style={{ backgroundColor: 'var(--bg-surface)' }}
      >
        {/* Header */}
        <div
          className="flex items-start justify-between border-b px-5 py-4"
          style={{ borderColor: 'var(--border-hairline)' }}
        >
          <div>
            <h2 className="font-serif-editorial text-lg font-bold">{t.posterTitle}</h2>
            <p className="mt-0.5 text-xs" style={{ color: 'var(--ink-muted)' }}>
              {t.posterSubtitle}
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

        {/* Content Split: Preview + Controls */}
        <div className="grid flex-1 grid-cols-1 gap-5 overflow-y-auto p-5 md:grid-cols-12">
          {/* Live 3:4 Canvas Preview */}
          <div
            className="flex items-center justify-center rounded-2xl border p-4 md:col-span-7"
            style={{
              backgroundColor: 'var(--bg-page)',
              borderColor: 'var(--border-hairline)',
            }}
          >
            <canvas
              ref={canvasRef}
              className="aspect-[3/4] max-h-[62vh] w-auto max-w-full rounded-xl shadow-lg"
              aria-label="3:4 Poster live preview"
            />
          </div>

          {/* Right Controls */}
          <div className="flex flex-col justify-between space-y-5 md:col-span-5">
            <div className="space-y-4">
              {/* Style Picker */}
              <div>
                <label className="mb-2 block text-xs font-semibold">{t.posterStyleLabel}</label>
                <div className="grid grid-cols-3 gap-2">
                  {STYLES.map((st) => {
                    const active = style === st;
                    return (
                      <button
                        key={st}
                        type="button"
                        onClick={() => setStyle(st)}
                        className="cursor-pointer rounded-xl border px-2.5 py-2.5 text-center text-xs font-semibold transition-colors duration-100"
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
                        {getPosterStyleLabel(st, locale)}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Headline */}
              <div>
                <label className="mb-1.5 block text-xs font-medium" htmlFor="poster-headline">
                  {t.posterHeadlineLabel}
                </label>
                <input
                  id="poster-headline"
                  type="text"
                  value={headline}
                  onChange={(e) => setHeadline(e.target.value)}
                  maxLength={24}
                  className="w-full rounded-xl border px-3.5 py-2 text-sm outline-none"
                  style={{
                    backgroundColor: 'var(--bg-page)',
                    borderColor: 'var(--border-hairline)',
                    color: 'var(--ink-primary)',
                  }}
                />
              </div>

              {/* Owner Signature */}
              <div>
                <label className="mb-1.5 block text-xs font-medium" htmlFor="poster-owner">
                  {t.posterOwnerLabel}
                </label>
                <input
                  id="poster-owner"
                  type="text"
                  value={ownerName}
                  onChange={(e) => onOwnerNameChange(e.target.value)}
                  maxLength={24}
                  className="w-full rounded-xl border px-3.5 py-2 text-sm outline-none"
                  style={{
                    backgroundColor: 'var(--bg-page)',
                    borderColor: 'var(--border-hairline)',
                    color: 'var(--ink-primary)',
                  }}
                />
              </div>

              {/* Checkboxes */}
              <div className="space-y-2.5 pt-1">
                {style !== 'receipt' && (
                  <label className="flex cursor-pointer items-start gap-2.5 text-xs">
                    <input
                      type="checkbox"
                      checked={includeDustAlert}
                      onChange={(e) => setIncludeDustAlert(e.target.checked)}
                      className="mt-0.5 accent-[var(--accent-primary)]"
                    />
                    <span style={{ color: 'var(--ink-secondary)' }}>{t.posterIncludeDust}</span>
                  </label>
                )}

                <label className="flex cursor-pointer items-start gap-2.5 text-xs">
                  <input
                    type="checkbox"
                    checked={useNetBasis}
                    onChange={(e) => setUseNetBasis(e.target.checked)}
                    className="mt-0.5 accent-[var(--accent-primary)]"
                  />
                  <span style={{ color: 'var(--ink-secondary)' }}>{t.posterUseNetBasis}</span>
                </label>
              </div>
            </div>

            <button
              type="button"
              onClick={handleDownload}
              className="flex w-full cursor-pointer items-center justify-center gap-2 rounded-full px-5 py-3 text-sm font-semibold shadow-sm transition-transform active:scale-[0.98]"
              style={{
                backgroundColor: downloaded ? 'var(--status-payback)' : 'var(--accent-primary)',
                color: downloaded ? '#FFFFFF' : 'var(--accent-primary-text)',
              }}
            >
              {downloaded ? (
                <>
                  <Check className="h-4 w-4" />
                  <span>{t.posterDownloaded}</span>
                </>
              ) : (
                <>
                  <Download className="h-4 w-4" />
                  <span>{t.posterDownload}</span>
                </>
              )}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
