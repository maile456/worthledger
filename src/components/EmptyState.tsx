import { Plus, RotateCcw } from 'lucide-react';
import type { Locale } from '../types';
import { TEXT } from '../lib/i18n';

interface EmptyStateProps {
  locale: Locale;
  hasAnyItems: boolean;
  onAddNew: () => void;
  onRestoreDemo: () => void;
  onResetFilters: () => void;
}

export function EmptyState({
  locale,
  hasAnyItems,
  onAddNew,
  onRestoreDemo,
  onResetFilters,
}: EmptyStateProps) {
  const t = TEXT[locale];

  return (
    <div
      className="wl-card flex flex-col items-center justify-center rounded-3xl px-6 py-16 text-center"
      style={{ backgroundColor: 'var(--bg-surface)' }}
    >
      <div
        className="flex h-14 w-14 items-center justify-center rounded-2xl text-2xl"
        style={{ backgroundColor: 'var(--bg-subtle)' }}
      >
        {hasAnyItems ? '🔍' : '🪵'}
      </div>
      <h3 className="font-serif-editorial mt-4 text-lg font-bold">
        {hasAnyItems
          ? locale === 'zh'
            ? '没有找到符合条件的好物'
            : 'No objects match your filter'
          : t.emptyTitle}
      </h3>
      <p className="mt-1.5 max-w-md text-xs leading-relaxed" style={{ color: 'var(--ink-secondary)' }}>
        {hasAnyItems
          ? locale === 'zh'
            ? '试试清除搜索关键词或切换回「全部品类」。'
            : 'Try clearing the search query or switching back to all categories.'
          : t.emptyDesc}
      </p>

      <div className="mt-5 flex flex-wrap items-center justify-center gap-2.5">
        {hasAnyItems ? (
          <button
            type="button"
            onClick={onResetFilters}
            className="cursor-pointer rounded-full px-4 py-2 text-xs font-semibold"
            style={{
              backgroundColor: 'var(--accent-primary)',
              color: 'var(--accent-primary-text)',
            }}
          >
            {locale === 'zh' ? '重置筛选条件' : 'Reset Filters'}
          </button>
        ) : (
          <>
            <button
              type="button"
              onClick={onAddNew}
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-full px-4 py-2 text-xs font-semibold"
              style={{
                backgroundColor: 'var(--accent-primary)',
                color: 'var(--accent-primary-text)',
              }}
            >
              <Plus className="h-3.5 w-3.5" />
              <span>{t.addItem}</span>
            </button>
            <button
              type="button"
              onClick={onRestoreDemo}
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border px-4 py-2 text-xs font-medium"
              style={{
                backgroundColor: 'var(--bg-surface)',
                borderColor: 'var(--border-hairline)',
                color: 'var(--ink-secondary)',
              }}
            >
              <RotateCcw className="h-3.5 w-3.5" />
              <span>{t.restoreDemo}</span>
            </button>
          </>
        )}
      </div>
    </div>
  );
}
