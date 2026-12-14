import { useRef, useState } from 'react';
import {
  Calculator,
  Download,
  FileSpreadsheet,
  Globe,
  Image as ImageIcon,
  MoreHorizontal,
  Palette,
  Plus,
  RotateCcw,
  Upload,
} from 'lucide-react';
import type { AppSettings, CostBasis, ThemeMode } from '../types';
import { getThemeLabel, TEXT } from '../lib/i18n';

interface HeaderProps {
  settings: AppSettings;
  onChangeCostBasis: (basis: CostBasis) => void;
  onCycleTheme: () => void;
  onSelectTheme: (theme: ThemeMode) => void;
  onToggleLocale: () => void;
  onOpenNewModal: () => void;
  onOpenBuyCheck: () => void;
  onOpenPoster: () => void;
  onExportJson: () => void;
  onExportCsv: () => void;
  onImportJson: (file: File) => void;
  onRestoreDemo: () => void;
  isDemoData: boolean;
}

export function Header({
  settings,
  onChangeCostBasis,
  onSelectTheme,
  onToggleLocale,
  onOpenNewModal,
  onOpenBuyCheck,
  onOpenPoster,
  onExportJson,
  onExportCsv,
  onImportJson,
  onRestoreDemo,
  isDemoData,
}: HeaderProps) {
  const t = TEXT[settings.locale];
  const [menuOpen, setMenuOpen] = useState(false);
  const [themeOpen, setThemeOpen] = useState(false);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const themes: Array<{ id: ThemeMode; swatch: string; ring: string }> = [
    { id: 'paper', swatch: '#F6F4EF', ring: '#C9BFA9' },
    { id: 'silver', swatch: '#F4F5F7', ring: '#B5BEC9' },
    { id: 'obsidian', swatch: '#171715', ring: '#4D4A44' },
  ];

  return (
    <header
      className="sticky top-0 z-30 border-b backdrop-blur-md"
      style={{
        backgroundColor: 'color-mix(in srgb, var(--bg-page) 86%, transparent)',
        borderColor: 'var(--border-hairline)',
      }}
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex h-16 items-center justify-between gap-2 sm:gap-4">
          {/* Brand */}
          <div className="flex min-w-0 items-center gap-2.5">
            <div
              className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border text-sm font-semibold shadow-xs"
              style={{
                backgroundColor: 'var(--accent-primary)',
                color: 'var(--accent-primary-text)',
                borderColor: 'var(--border-strong)',
              }}
              aria-hidden="true"
            >
              <span className="font-serif-editorial text-base leading-none">息</span>
            </div>
            <div className="min-w-0 leading-tight">
              <div className="flex items-baseline gap-1.5">
                <h1 className="font-serif-editorial truncate text-lg font-bold tracking-tight sm:text-xl">
                  {t.brandName}
                </h1>
                <span
                  className="hidden text-xs font-medium tracking-wide sm:inline"
                  style={{ color: 'var(--ink-muted)' }}
                >
                  {t.brandSub}
                </span>
              </div>
              <p
                className="hidden truncate text-[11px] lg:block"
                style={{ color: 'var(--ink-muted)' }}
              >
                {t.brandTagline}
              </p>
            </div>
          </div>

          {/* Center Cost Basis Pill (Desktop) */}
          <div
            className="hidden items-center rounded-full border p-0.5 md:flex"
            style={{
              backgroundColor: 'var(--bg-subtle)',
              borderColor: 'var(--border-hairline)',
            }}
            role="group"
            aria-label="Cost calculation basis"
          >
            <button
              type="button"
              onClick={() => onChangeCostBasis('gross')}
              className="cursor-pointer rounded-full px-3 py-1 text-xs font-medium transition-all"
              style={
                settings.costBasis === 'gross'
                  ? {
                      backgroundColor: 'var(--bg-surface)',
                      color: 'var(--ink-primary)',
                      boxShadow: '0 1px 2px rgba(0,0,0,0.08)',
                    }
                  : { color: 'var(--ink-secondary)' }
              }
              title={t.costBasisHintGross}
            >
              {t.costBasisGross}
            </button>
            <button
              type="button"
              onClick={() => onChangeCostBasis('net')}
              className="cursor-pointer rounded-full px-3 py-1 text-xs font-medium transition-all"
              style={
                settings.costBasis === 'net'
                  ? {
                      backgroundColor: 'var(--status-payback)',
                      color: '#FFFFFF',
                      boxShadow: '0 1px 2px rgba(0,0,0,0.1)',
                    }
                  : { color: 'var(--ink-secondary)' }
              }
              title={t.costBasisHintNet}
            >
              {t.costBasisNet}
            </button>
          </div>

          {/* Right Actions */}
          <div className="flex items-center gap-1.5 sm:gap-2">
            {/* Buy Check */}
            <button
              type="button"
              onClick={onOpenBuyCheck}
              className="hidden cursor-pointer items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-medium transition-colors hover:opacity-90 sm:inline-flex"
              style={{
                backgroundColor: 'var(--bg-surface)',
                borderColor: 'var(--border-hairline)',
                color: 'var(--ink-primary)',
              }}
            >
              <Calculator className="h-3.5 w-3.5" />
              <span>{t.buyCheckBtn}</span>
            </button>

            {/* Poster Studio */}
            <button
              type="button"
              onClick={onOpenPoster}
              className="hidden cursor-pointer items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-medium transition-colors hover:opacity-90 sm:inline-flex"
              style={{
                backgroundColor: 'var(--bg-surface)',
                borderColor: 'var(--border-hairline)',
                color: 'var(--ink-primary)',
              }}
            >
              <ImageIcon className="h-3.5 w-3.5" />
              <span>{t.posterBtn}</span>
            </button>

            {/* Theme Picker */}
            <div className="relative">
              <button
                type="button"
                onClick={() => {
                  setThemeOpen((v) => !v);
                  setMenuOpen(false);
                }}
                aria-label="Switch theme"
                className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-full border transition-colors"
                style={{
                  backgroundColor: 'var(--bg-surface)',
                  borderColor: 'var(--border-hairline)',
                  color: 'var(--ink-secondary)',
                }}
                title={getThemeLabel(settings.theme, settings.locale)}
              >
                <Palette className="h-4 w-4" />
              </button>
              {themeOpen && (
                <>
                  <div
                    className="fixed inset-0 z-40"
                    onClick={() => setThemeOpen(false)}
                  />
                  <div
                    className="wl-card animate-modal-enter absolute right-0 z-50 mt-2 w-40 rounded-2xl p-1.5"
                    style={{ backgroundColor: 'var(--bg-surface)' }}
                  >
                    {themes.map((th) => {
                      const active = settings.theme === th.id;
                      return (
                        <button
                          key={th.id}
                          type="button"
                          onClick={() => {
                            onSelectTheme(th.id);
                            setThemeOpen(false);
                          }}
                          className="flex w-full cursor-pointer items-center gap-2.5 rounded-xl px-2.5 py-2 text-left text-xs font-medium transition-colors"
                          style={{
                            backgroundColor: active ? 'var(--bg-subtle)' : 'transparent',
                            color: 'var(--ink-primary)',
                          }}
                        >
                          <span
                            className="h-4 w-4 rounded-full border"
                            style={{
                              backgroundColor: th.swatch,
                              borderColor: th.ring,
                            }}
                          />
                          <span>{getThemeLabel(th.id, settings.locale)}</span>
                        </button>
                      );
                    })}
                  </div>
                </>
              )}
            </div>

            {/* Locale Toggle */}
            <button
              type="button"
              onClick={onToggleLocale}
              aria-label="Toggle language"
              className="flex h-8 cursor-pointer items-center gap-1 rounded-full border px-2.5 text-xs font-medium transition-colors"
              style={{
                backgroundColor: 'var(--bg-surface)',
                borderColor: 'var(--border-hairline)',
                color: 'var(--ink-secondary)',
              }}
            >
              <Globe className="h-3.5 w-3.5" />
              <span>{settings.locale === 'zh' ? 'EN' : '中'}</span>
            </button>

            {/* More / Data Menu */}
            <div className="relative">
              <button
                type="button"
                onClick={() => {
                  setMenuOpen((v) => !v);
                  setThemeOpen(false);
                }}
                aria-label="Data backup and tools"
                className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-full border transition-colors"
                style={{
                  backgroundColor: 'var(--bg-surface)',
                  borderColor: 'var(--border-hairline)',
                  color: 'var(--ink-secondary)',
                }}
              >
                <MoreHorizontal className="h-4 w-4" />
              </button>
              {menuOpen && (
                <>
                  <div
                    className="fixed inset-0 z-40"
                    onClick={() => setMenuOpen(false)}
                  />
                  <div
                    className="wl-card animate-modal-enter absolute right-0 z-50 mt-2 w-48 rounded-2xl p-1.5"
                    style={{ backgroundColor: 'var(--bg-surface)' }}
                  >
                    <button
                      type="button"
                      onClick={() => {
                        onExportJson();
                        setMenuOpen(false);
                      }}
                      className="flex w-full cursor-pointer items-center gap-2.5 rounded-xl px-3 py-2 text-left text-xs font-medium hover:opacity-80"
                      style={{ color: 'var(--ink-primary)' }}
                    >
                      <Download className="h-3.5 w-3.5" style={{ color: 'var(--ink-muted)' }} />
                      <span>{t.exportData}</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        onExportCsv();
                        setMenuOpen(false);
                      }}
                      className="flex w-full cursor-pointer items-center gap-2.5 rounded-xl px-3 py-2 text-left text-xs font-medium hover:opacity-80"
                      style={{ color: 'var(--ink-primary)' }}
                    >
                      <FileSpreadsheet className="h-3.5 w-3.5" style={{ color: 'var(--ink-muted)' }} />
                      <span>{t.exportCsv}</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        fileInputRef.current?.click();
                        setMenuOpen(false);
                      }}
                      className="flex w-full cursor-pointer items-center gap-2.5 rounded-xl px-3 py-2 text-left text-xs font-medium hover:opacity-80"
                      style={{ color: 'var(--ink-primary)' }}
                    >
                      <Upload className="h-3.5 w-3.5" style={{ color: 'var(--ink-muted)' }} />
                      <span>{t.importData}</span>
                    </button>
                    {!isDemoData && (
                      <>
                        <div
                          className="my-1 border-t"
                          style={{ borderColor: 'var(--border-hairline)' }}
                        />
                        <button
                          type="button"
                          onClick={() => {
                            onRestoreDemo();
                            setMenuOpen(false);
                          }}
                          className="flex w-full cursor-pointer items-center gap-2.5 rounded-xl px-3 py-2 text-left text-xs font-medium hover:opacity-80"
                          style={{ color: 'var(--ink-secondary)' }}
                        >
                          <RotateCcw className="h-3.5 w-3.5" />
                          <span>{t.restoreDemo}</span>
                        </button>
                      </>
                    )}
                  </div>
                </>
              )}
              <input
                ref={fileInputRef}
                type="file"
                accept="application/json,.json"
                className="hidden"
                onChange={(e) => {
                  const file = e.target.files?.[0];
                  if (file) onImportJson(file);
                  e.target.value = '';
                }}
              />
            </div>

            {/* Primary Add Button */}
            <button
              type="button"
              onClick={onOpenNewModal}
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-semibold shadow-xs transition-transform active:scale-95 sm:px-4 sm:py-2"
              style={{
                backgroundColor: 'var(--accent-primary)',
                color: 'var(--accent-primary-text)',
              }}
            >
              <Plus className="h-3.5 w-3.5 stroke-[2.5]" />
              <span>{t.addItem}</span>
            </button>
          </div>
        </div>

        {/* Mobile Secondary Quick Bar (Cost Basis + Buy Check + Poster) */}
        <div
          className="no-scrollbar flex items-center justify-between gap-2 overflow-x-auto border-t py-2 md:hidden"
          style={{ borderColor: 'var(--border-hairline)' }}
        >
          <div
            className="flex shrink-0 items-center rounded-full border p-0.5"
            style={{
              backgroundColor: 'var(--bg-subtle)',
              borderColor: 'var(--border-hairline)',
            }}
          >
            <button
              type="button"
              onClick={() => onChangeCostBasis('gross')}
              className="shrink-0 cursor-pointer whitespace-nowrap rounded-full px-2.5 py-1 text-[11px] font-medium"
              style={
                settings.costBasis === 'gross'
                  ? { backgroundColor: 'var(--bg-surface)', color: 'var(--ink-primary)' }
                  : { color: 'var(--ink-secondary)' }
              }
            >
              {settings.locale === 'zh' ? '原价' : 'Gross'}
            </button>
            <button
              type="button"
              onClick={() => onChangeCostBasis('net')}
              className="shrink-0 cursor-pointer whitespace-nowrap rounded-full px-2.5 py-1 text-[11px] font-medium"
              style={
                settings.costBasis === 'net'
                  ? { backgroundColor: 'var(--status-payback)', color: '#FFFFFF' }
                  : { color: 'var(--ink-secondary)' }
              }
            >
              {settings.locale === 'zh' ? '扣残值' : 'Net'}
            </button>
          </div>

          <div className="flex shrink-0 items-center gap-1.5">
            <button
              type="button"
              onClick={onOpenBuyCheck}
              className="inline-flex shrink-0 cursor-pointer items-center gap-1 whitespace-nowrap rounded-full border px-2.5 py-1 text-[11px] font-medium"
              style={{
                backgroundColor: 'var(--bg-surface)',
                borderColor: 'var(--border-hairline)',
                color: 'var(--ink-primary)',
              }}
            >
              <Calculator className="h-3 w-3 shrink-0" />
              <span>{t.buyCheckBtn}</span>
            </button>
            <button
              type="button"
              onClick={onOpenPoster}
              className="inline-flex shrink-0 cursor-pointer items-center gap-1 whitespace-nowrap rounded-full border px-2.5 py-1 text-[11px] font-medium"
              style={{
                backgroundColor: 'var(--bg-surface)',
                borderColor: 'var(--border-hairline)',
                color: 'var(--ink-primary)',
              }}
            >
              <ImageIcon className="h-3 w-3 shrink-0" />
              <span>{t.posterBtn}</span>
            </button>
          </div>
        </div>
      </div>
    </header>
  );
}
