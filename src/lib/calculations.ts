import type {
  AssetCategory,
  AssetItem,
  BuyCheckInput,
  BuyCheckResult,
  ComputedAssetMetrics,
  CostBasis,
  PortfolioSummary,
  SortOption,
  WorthVerdict,
} from '../types';

const MS_PER_DAY = 86_400_000;

export function parseDateUTC(dateStr: string): number {
  const parts = dateStr.split('-').map(Number);
  if (parts.length !== 3 || parts.some((n) => Number.isNaN(n))) {
    return Date.UTC(2026, 0, 1);
  }
  return Date.UTC(parts[0], parts[1] - 1, parts[2]);
}

export function formatISODate(date: Date = new Date()): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function calculateDaysBetween(startDateStr: string, endDateStr: string): number {
  const start = parseDateUTC(startDateStr);
  const end = parseDateUTC(endDateStr);
  const diff = Math.floor((end - start) / MS_PER_DAY) + 1;
  return Math.max(1, diff);
}

export function computeAssetMetrics(
  item: AssetItem,
  costBasis: CostBasis = 'gross',
  todayStr: string = formatISODate(),
): ComputedAssetMetrics {
  const endDate = item.status === 'sold' && item.soldDate ? item.soldDate : todayStr;
  const daysOwned = calculateDaysBetween(item.purchaseDate, endDate);

  const grossSpend = Math.max(0, Number.isFinite(item.price) ? item.price : 0);
  const resaleDeduction =
    item.status === 'sold'
      ? Math.max(0, item.soldPrice ?? 0)
      : Math.max(0, item.estimatedResale ?? 0);
  const netSpend = Math.max(0, grossSpend - resaleDeduction);

  // Sold items always show true realized net spend under 'net' and original under 'gross'
  const activeSpend = costBasis === 'net' ? netSpend : grossSpend;

  const effectiveUnits =
    item.trackingMode === 'per_day' ? daysOwned : Math.max(1, Math.floor(item.usageCount || 0));

  const grossUnitCost = grossSpend / effectiveUnits;
  const netUnitCost = netSpend / effectiveUnits;
  const activeUnitCost = activeSpend / effectiveUnits;

  const safeTarget = Math.max(0.01, item.targetUnitCost || 10);

  let paybackProgress = 0;
  if (activeSpend === 0) {
    paybackProgress = 100;
  } else if (activeUnitCost <= safeTarget) {
    paybackProgress = 100;
  } else {
    // Progress toward target unit cost: ratio of target / current, scaled cleanly
    paybackProgress = Math.min(99, Math.max(2, Math.round((safeTarget / activeUnitCost) * 100)));
  }

  const requiredUnits = Math.ceil(activeSpend / safeTarget);
  const currentUnits =
    item.trackingMode === 'per_day' ? daysOwned : Math.max(0, Math.floor(item.usageCount || 0));
  const unitsRemainingForTarget =
    activeUnitCost <= safeTarget || activeSpend === 0 ? 0 : Math.max(0, requiredUnits - currentUnits);

  const nextUseSaving =
    item.trackingMode === 'per_use'
      ? Math.max(
          0,
          activeSpend / Math.max(1, currentUnits) - activeSpend / Math.max(1, currentUnits + 1),
        )
      : 0;

  let verdict: WorthVerdict;
  let isDemoDustAlert = false;

  if (item.status === 'sold') {
    verdict = 'sold';
  } else if (item.status === 'idle') {
    verdict = 'dusty';
    isDemoDustAlert = true;
  } else if (activeUnitCost <= safeTarget) {
    verdict = 'payback';
  } else {
    const dustRatio = activeUnitCost / safeTarget;
    const isLowUsage =
      item.trackingMode === 'per_use' && item.usageCount <= 8 && daysOwned >= 45 && dustRatio >= 2.2;
    const isVeryHighRatio = dustRatio >= 3.0 && daysOwned >= 30;
    if (isLowUsage || isVeryHighRatio) {
      verdict = 'dusty';
      isDemoDustAlert = true;
    } else {
      verdict = 'steady';
    }
  }

  return {
    daysOwned,
    effectiveUnits,
    grossSpend,
    netSpend,
    activeSpend,
    grossUnitCost,
    netUnitCost,
    activeUnitCost,
    paybackProgress,
    unitsRemainingForTarget,
    nextUseSaving,
    verdict,
    isDemoDustAlert,
  };
}

export function computePortfolioSummary(
  items: AssetItem[],
  costBasis: CostBasis = 'gross',
  todayStr: string = formatISODate(),
): PortfolioSummary {
  const computed = items.map((item) => ({
    item,
    metrics: computeAssetMetrics(item, costBasis, todayStr),
  }));

  let totalGrossValue = 0;
  let totalNetExposure = 0;
  let totalSoldRecovered = 0;
  let totalEstimatedResale = 0;
  let dailyAmortizedBurn = 0;
  let activeCount = 0;
  let soldCount = 0;
  let paybackCount = 0;
  let dustyCount = 0;

  for (const { item, metrics } of computed) {
    totalGrossValue += metrics.grossSpend;
    totalNetExposure += metrics.netSpend;

    if (item.status === 'sold') {
      soldCount += 1;
      totalSoldRecovered += Math.max(0, item.soldPrice ?? 0);
    } else {
      activeCount += 1;
      totalEstimatedResale += Math.max(0, item.estimatedResale ?? 0);
      dailyAmortizedBurn += metrics.activeSpend / metrics.daysOwned;
    }

    if (metrics.verdict === 'payback') paybackCount += 1;
    if (metrics.verdict === 'dusty') dustyCount += 1;
  }

  const nonSold = computed.filter((x) => x.item.status !== 'sold');

  // Best value: prioritize payback items with highest progress / lowest ratio of unit cost to target
  let bestValueItem: { item: AssetItem; metrics: ComputedAssetMetrics } | null = null;
  if (nonSold.length > 0) {
    bestValueItem = [...nonSold].sort((a, b) => {
      const ratioA = a.metrics.activeUnitCost / Math.max(0.01, a.item.targetUnitCost);
      const ratioB = b.metrics.activeUnitCost / Math.max(0.01, b.item.targetUnitCost);
      return ratioA - ratioB;
    })[0];
  }

  // Dustiest item: highest ratio of activeUnitCost to targetUnitCost (especially dusty verdict)
  let dustiestItem: { item: AssetItem; metrics: ComputedAssetMetrics } | null = null;
  const dustyCandidates = nonSold.filter(
    (x) => x.metrics.verdict === 'dusty' || x.metrics.activeUnitCost > x.item.targetUnitCost,
  );
  if (dustyCandidates.length > 0) {
    dustiestItem = [...dustyCandidates].sort((a, b) => {
      const scoreA =
        (a.metrics.verdict === 'dusty' ? 1000 : 0) +
        a.metrics.activeUnitCost / Math.max(0.01, a.item.targetUnitCost);
      const scoreB =
        (b.metrics.verdict === 'dusty' ? 1000 : 0) +
        b.metrics.activeUnitCost / Math.max(0.01, b.item.targetUnitCost);
      return scoreB - scoreA;
    })[0];
  }

  // Clarity score (0-100): weighted average of payback progress across items, penalized for dusty items
  let clarityScore = 100;
  if (computed.length > 0) {
    const avgProgress =
      computed.reduce((acc, x) => {
        if (x.item.status === 'sold') return acc + 92; // circular economy bonus
        return acc + x.metrics.paybackProgress;
      }, 0) / computed.length;
    const dustPenalty = (dustyCount / computed.length) * 22;
    clarityScore = Math.round(Math.max(18, Math.min(99, avgProgress - dustPenalty)));
  }

  return {
    totalCount: items.length,
    activeCount,
    soldCount,
    paybackCount,
    dustyCount,
    totalGrossValue,
    totalNetExposure,
    totalSoldRecovered,
    totalEstimatedResale,
    dailyAmortizedBurn,
    clarityScore,
    bestValueItem,
    dustiestItem,
  };
}

export function filterAndSortAssets(
  items: AssetItem[],
  options: {
    category: AssetCategory | 'all';
    verdictFilter: WorthVerdict | 'all';
    search: string;
    sortBy: SortOption;
    costBasis: CostBasis;
    todayStr?: string;
  },
): Array<{ item: AssetItem; metrics: ComputedAssetMetrics }> {
  const { category, verdictFilter, search, sortBy, costBasis, todayStr = formatISODate() } = options;
  const q = search.trim().toLowerCase();

  const enriched = items
    .map((item) => ({
      item,
      metrics: computeAssetMetrics(item, costBasis, todayStr),
    }))
    .filter(({ item, metrics }) => {
      if (category !== 'all' && item.category !== category) return false;
      if (verdictFilter !== 'all' && metrics.verdict !== verdictFilter) return false;
      if (q) {
        const hay = `${item.name} ${item.brand ?? ''} ${item.note ?? ''}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });

  return enriched.sort((a, b) => {
    switch (sortBy) {
      case 'unit_cost_asc':
        return a.metrics.activeUnitCost - b.metrics.activeUnitCost;
      case 'unit_cost_desc':
        return b.metrics.activeUnitCost - a.metrics.activeUnitCost;
      case 'price_desc':
        return b.metrics.grossSpend - a.metrics.grossSpend;
      case 'progress_desc':
        return b.metrics.paybackProgress - a.metrics.paybackProgress;
      case 'newest':
        return parseDateUTC(b.item.purchaseDate) - parseDateUTC(a.item.purchaseDate);
      default:
        return 0;
    }
  });
}

export function evaluateBuyCheck(input: BuyCheckInput): BuyCheckResult {
  const price = Math.max(0, Number.isFinite(input.price) ? input.price : 0);
  const resale = Math.min(price, Math.max(0, Number.isFinite(input.estimatedResale) ? input.estimatedResale : 0));
  const units = Math.max(1, Math.floor(input.expectedUsesOrDays || 1));
  const comfort = Math.max(0.5, Number.isFinite(input.comfortUnitCost) ? input.comfortUnitCost : 15);

  const netSpend = Math.max(0, price - resale);
  const grossUnitCost = price / units;
  const netUnitCost = netSpend / units;
  const coffeeEquivalent = netUnitCost / 18;
  const minUnitsToBreakEven = netSpend === 0 ? 1 : Math.ceil(netSpend / comfort);

  let verdict: 'buy' | 'think' | 'skip';
  if (netUnitCost <= comfort) {
    verdict = 'buy';
  } else if (netUnitCost <= comfort * 2.1) {
    verdict = 'think';
  } else {
    verdict = 'skip';
  }

  return {
    grossUnitCost,
    netUnitCost,
    netSpend,
    coffeeEquivalent,
    verdict,
    minUnitsToBreakEven,
  };
}

export function formatMoney(amount: number, symbol: string = '¥', decimals: number = 2): string {
  const safe = Number.isFinite(amount) ? amount : 0;
  if (decimals === 0) {
    return `${symbol}${Math.round(safe).toLocaleString('en-US')}`;
  }
  return `${symbol}${safe.toLocaleString('en-US', {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  })}`;
}

export function formatCompactMoney(amount: number, symbol: string = '¥'): string {
  const safe = Number.isFinite(amount) ? amount : 0;
  if (safe >= 1000) {
    return `${symbol}${Math.round(safe).toLocaleString('en-US')}`;
  }
  if (safe >= 100) {
    return `${symbol}${safe.toFixed(1)}`;
  }
  return `${symbol}${safe.toFixed(2)}`;
}
