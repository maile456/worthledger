import { useEffect, useMemo, useState } from 'react';
import type {
  AssetCategory,
  AssetItem,
  CostBasis,
  PersistedState,
  SortOption,
  ThemeMode,
  ViewMode,
  WorthVerdict,
} from './types';
import {
  computeAssetMetrics,
  computePortfolioSummary,
  filterAndSortAssets,
  formatCompactMoney,
  formatISODate,
} from './lib/calculations';
import { createDemoAssets } from './lib/demoData';
import { TEXT } from './lib/i18n';
import {
  loadPersistedState,
  parseBackupJson,
  savePersistedState,
  serializeBackupJson,
  serializeItemsToCsv,
  triggerFileDownload,
} from './lib/storage';
import { Header } from './components/Header';
import { OverviewBento } from './components/OverviewBento';
import { FilterBar } from './components/FilterBar';
import { AssetCard } from './components/AssetCard';
import { AssetModal } from './components/AssetModal';
import { BuyCheckDrawer } from './components/BuyCheckDrawer';
import { PosterStudioModal } from './components/PosterStudioModal';
import { EmptyState } from './components/EmptyState';

export default function App() {
  const [state, setState] = useState<PersistedState>(() => loadPersistedState());
  const [category, setCategory] = useState<AssetCategory | 'all'>('all');
  const [verdictFilter, setVerdictFilter] = useState<WorthVerdict | 'all'>('all');
  const [search, setSearch] = useState('');
  const [sortBy, setSortBy] = useState<SortOption>('unit_cost_asc');

  const [editingItem, setEditingItem] = useState<AssetItem | null>(null);
  const [modalOpen, setModalOpen] = useState(false);
  const [modalPrefill, setModalPrefill] = useState<Partial<AssetItem> | undefined>(undefined);
  const [buyCheckOpen, setBuyCheckOpen] = useState(false);
  const [posterOpen, setPosterOpen] = useState(false);
  const [toast, setToast] = useState<string | null>(null);

  const { items, settings, isDemoData } = state;
  const t = TEXT[settings.locale];

  // Sync theme to document root & persist state
  useEffect(() => {
    document.documentElement.setAttribute('data-theme', settings.theme);
    const metaTheme = document.querySelector('meta[name="theme-color"]');
    if (metaTheme) {
      metaTheme.setAttribute(
        'content',
        settings.theme === 'obsidian'
          ? '#111110'
          : settings.theme === 'silver'
            ? '#F4F5F7'
            : '#F6F4EF',
      );
    }
    savePersistedState(state);
  }, [state, settings.theme]);

  // Escape key closes open modal
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setModalOpen(false);
        setBuyCheckOpen(false);
        setPosterOpen(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  const showToast = (msg: string) => {
    setToast(msg);
  };

  useEffect(() => {
    if (!toast) return;
    const timer = window.setTimeout(() => setToast(null), 2600);
    return () => window.clearTimeout(timer);
  }, [toast]);

  const summary = useMemo(
    () => computePortfolioSummary(items, settings.costBasis),
    [items, settings.costBasis],
  );

  const filteredList = useMemo(
    () =>
      filterAndSortAssets(items, {
        category,
        verdictFilter,
        search,
        sortBy,
        costBasis: settings.costBasis,
      }),
    [items, category, verdictFilter, search, sortBy, settings.costBasis],
  );

  const updateSettings = (patch: Partial<PersistedState['settings']>) => {
    setState((prev) => ({
      ...prev,
      settings: { ...prev.settings, ...patch },
    }));
  };

  const handleLogUse = (id: string) => {
    setState((prev) => {
      const target = prev.items.find((i) => i.id === id);
      if (target) {
        const before = computeAssetMetrics(target, prev.settings.costBasis);
        if (before.nextUseSaving >= 0.01) {
          showToast(
            TEXT[prev.settings.locale].toastUseLogged(
              target.name,
              formatCompactMoney(before.nextUseSaving, prev.settings.currencySymbol),
            ),
          );
        }
      }
      return {
        ...prev,
        items: prev.items.map((item) =>
          item.id === id
            ? {
                ...item,
                usageCount: item.usageCount + 1,
                status: item.status === 'idle' ? 'active' : item.status,
                lastUsedAt: new Date().toISOString(),
              }
            : item,
        ),
      };
    });
  };

  const handleUndoUse = (id: string) => {
    setState((prev) => ({
      ...prev,
      items: prev.items.map((item) =>
        item.id === id
          ? {
              ...item,
              usageCount: Math.max(0, item.usageCount - 1),
            }
          : item,
      ),
    }));
  };

  const handleSaveItem = (saved: AssetItem) => {
    setState((prev) => {
      const exists = prev.items.some((i) => i.id === saved.id);
      const nextItems = exists
        ? prev.items.map((i) => (i.id === saved.id ? saved : i))
        : [saved, ...prev.items];
      return {
        ...prev,
        items: nextItems,
        isDemoData: exists ? prev.isDemoData : false,
      };
    });
    setModalOpen(false);
    setEditingItem(null);
    setModalPrefill(undefined);
    showToast(t.toastSaved);
  };

  const handleDeleteItem = (id: string) => {
    setState((prev) => ({
      ...prev,
      items: prev.items.filter((i) => i.id !== id),
    }));
    setModalOpen(false);
    setEditingItem(null);
    showToast(t.toastDeleted);
  };

  const handleClearDemo = () => {
    setState((prev) => ({
      ...prev,
      items: [],
      isDemoData: false,
    }));
    setCategory('all');
    setVerdictFilter('all');
    setSearch('');
  };

  const handleRestoreDemo = () => {
    setState((prev) => ({
      ...prev,
      items: createDemoAssets(),
      isDemoData: true,
    }));
    setCategory('all');
    setVerdictFilter('all');
    setSearch('');
  };

  const handleExportJson = () => {
    const content = serializeBackupJson(state);
    triggerFileDownload(
      content,
      `worthledger-backup-${formatISODate()}.json`,
      'application/json',
    );
    showToast(t.toastCopiedExport);
  };

  const handleExportCsv = () => {
    const content = serializeItemsToCsv(items);
    triggerFileDownload(
      content,
      `worthledger-${formatISODate()}.csv`,
      'text/csv;charset=utf-8;',
    );
    showToast(t.toastCsvExport);
  };

  const handleImportJson = (file: File) => {
    const reader = new FileReader();
    reader.onload = () => {
      const parsed = parseBackupJson(String(reader.result ?? ''));
      if (!parsed) {
        showToast(t.toastImportError);
        return;
      }
      setState((prev) => ({
        ...prev,
        items: parsed.items,
        settings: {
          ...prev.settings,
          ...(parsed.settings ?? {}),
        },
        isDemoData: false,
      }));
      showToast(t.toastImported(parsed.items.length));
    };
    reader.readAsText(file);
  };

  const handleChangeCostBasis = (costBasis: CostBasis) => updateSettings({ costBasis });
  const handleSelectTheme = (theme: ThemeMode) => updateSettings({ theme });
  const handleViewModeChange = (viewMode: ViewMode) => updateSettings({ viewMode });
  const handleToggleLocale = () =>
    updateSettings({ locale: settings.locale === 'zh' ? 'en' : 'zh' });

  const cycleTheme = () => {
    const order: ThemeMode[] = ['paper', 'silver', 'obsidian'];
    const next = order[(order.indexOf(settings.theme) + 1) % order.length];
    handleSelectTheme(next);
  };

  return (
    <div className="flex min-h-screen flex-col">
      <Header
        settings={settings}
        onChangeCostBasis={handleChangeCostBasis}
        onCycleTheme={cycleTheme}
        onSelectTheme={handleSelectTheme}
        onToggleLocale={handleToggleLocale}
        onOpenNewModal={() => {
          setEditingItem(null);
          setModalPrefill(undefined);
          setModalOpen(true);
        }}
        onOpenBuyCheck={() => setBuyCheckOpen(true)}
        onOpenPoster={() => setPosterOpen(true)}
        onExportJson={handleExportJson}
        onExportCsv={handleExportCsv}
        onImportJson={handleImportJson}
        onRestoreDemo={handleRestoreDemo}
        isDemoData={isDemoData}
      />

      <main className="mx-auto w-full max-w-7xl flex-1 space-y-6 px-4 py-6 sm:px-6 lg:px-8">
        <OverviewBento
          summary={summary}
          costBasis={settings.costBasis}
          locale={settings.locale}
          currencySymbol={settings.currencySymbol}
          onSelectAsset={(item) => {
            setEditingItem(item);
            setModalPrefill(undefined);
            setModalOpen(true);
          }}
        />

        <FilterBar
          locale={settings.locale}
          category={category}
          onCategoryChange={setCategory}
          verdictFilter={verdictFilter}
          onVerdictFilterChange={setVerdictFilter}
          search={search}
          onSearchChange={setSearch}
          sortBy={sortBy}
          onSortChange={setSortBy}
          viewMode={settings.viewMode}
          onViewModeChange={handleViewModeChange}
          totalFilteredCount={filteredList.length}
          isDemoData={isDemoData}
          onClearDemo={handleClearDemo}
        />

        {filteredList.length === 0 ? (
          <EmptyState
            locale={settings.locale}
            hasAnyItems={items.length > 0}
            onAddNew={() => {
              setEditingItem(null);
              setModalPrefill(undefined);
              setModalOpen(true);
            }}
            onRestoreDemo={handleRestoreDemo}
            onResetFilters={() => {
              setCategory('all');
              setVerdictFilter('all');
              setSearch('');
            }}
          />
        ) : (
          <section
            aria-label="Object showcase"
            className={
              settings.viewMode === 'compact'
                ? 'space-y-2.5'
                : 'grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3'
            }
          >
            {filteredList.map(({ item, metrics }) => (
              <AssetCard
                key={item.id}
                item={item}
                metrics={metrics}
                costBasis={settings.costBasis}
                locale={settings.locale}
                currencySymbol={settings.currencySymbol}
                viewMode={settings.viewMode}
                onLogUse={handleLogUse}
                onUndoUse={handleUndoUse}
                onEdit={(it) => {
                  setEditingItem(it);
                  setModalPrefill(undefined);
                  setModalOpen(true);
                }}
              />
            ))}
          </section>
        )}
      </main>

      <footer
        className="mt-10 border-t py-6 text-center text-xs"
        style={{
          borderColor: 'var(--border-hairline)',
          color: 'var(--ink-muted)',
        }}
      >
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-2 px-4 sm:flex-row sm:px-6 lg:px-8">
          <span>
            <strong className="font-serif-editorial font-semibold" style={{ color: 'var(--ink-secondary)' }}>
              {t.brandName}
            </strong>{' '}
            · {t.privacyFooter}
          </span>
          <span className="font-num text-[11px]">WorthLedger v1.0</span>
        </div>
      </footer>

      {/* Modals */}
      {modalOpen && (
        <AssetModal
          initialItem={editingItem}
          prefill={modalPrefill}
          locale={settings.locale}
          costBasis={settings.costBasis}
          currencySymbol={settings.currencySymbol}
          onSave={handleSaveItem}
          onDelete={handleDeleteItem}
          onClose={() => {
            setModalOpen(false);
            setEditingItem(null);
            setModalPrefill(undefined);
          }}
        />
      )}

      {buyCheckOpen && (
        <BuyCheckDrawer
          locale={settings.locale}
          currencySymbol={settings.currencySymbol}
          onAddToLedger={(prefill) => {
            setBuyCheckOpen(false);
            setEditingItem(null);
            setModalPrefill(prefill);
            setModalOpen(true);
          }}
          onClose={() => setBuyCheckOpen(false)}
        />
      )}

      {posterOpen && (
        <PosterStudioModal
          items={items}
          defaultCostBasis={settings.costBasis}
          locale={settings.locale}
          currencySymbol={settings.currencySymbol}
          ownerName={settings.ownerName}
          onOwnerNameChange={(ownerName) => updateSettings({ ownerName })}
          onClose={() => setPosterOpen(false)}
        />
      )}

      {/* Subtle Toast */}
      {toast && (
        <div
          role="status"
          aria-live="polite"
          className="animate-modal-enter fixed bottom-5 left-1/2 z-50 -translate-x-1/2 rounded-full px-4 py-2 text-xs font-medium shadow-lg"
          style={{
            backgroundColor: 'var(--accent-primary)',
            color: 'var(--accent-primary-text)',
          }}
        >
          {toast}
        </div>
      )}
    </div>
  );
}
