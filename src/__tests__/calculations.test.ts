import { describe, expect, it } from 'vitest';
import type { AssetItem } from '../types';
import {
  calculateDaysBetween,
  computeAssetMetrics,
  computePortfolioSummary,
  evaluateBuyCheck,
  filterAndSortAssets,
  formatCompactMoney,
  formatMoney,
} from '../lib/calculations';
import { createDemoAssets } from '../lib/demoData';

const baseItem: AssetItem = {
  id: 't1',
  name: 'Fujifilm X100VI',
  brand: 'Fujifilm',
  category: 'photo',
  icon: '📷',
  price: 11390,
  purchaseDate: '2026-01-01',
  trackingMode: 'per_use',
  usageCount: 20,
  targetUnitCost: 50,
  estimatedResale: 10000,
  status: 'active',
  createdAt: '2026-01-01T00:00:00Z',
};

describe('calculations engine', () => {
  it('computes inclusive days between dates safely', () => {
    expect(calculateDaysBetween('2026-01-01', '2026-01-01')).toBe(1);
    expect(calculateDaysBetween('2026-01-01', '2026-01-10')).toBe(10);
    // Future purchase date clamps to 1
    expect(calculateDaysBetween('2027-01-01', '2026-01-01')).toBe(1);
  });

  it('computes gross vs net-of-resale cost per use accurately', () => {
    const gross = computeAssetMetrics(baseItem, 'gross', '2026-06-01');
    const net = computeAssetMetrics(baseItem, 'net', '2026-06-01');

    expect(gross.grossUnitCost).toBeCloseTo(11390 / 20, 2);
    expect(gross.activeUnitCost).toBeCloseTo(569.5, 2);
    expect(net.netSpend).toBe(1390);
    expect(net.activeUnitCost).toBeCloseTo(1390 / 20, 2);
    expect(net.activeUnitCost).toBeLessThan(gross.activeUnitCost);
    expect(net.nextUseSaving).toBeCloseTo(1390 / 20 - 1390 / 21, 2);
  });

  it('recognizes payback verdict once unit cost drops below target', () => {
    const paidBackItem: AssetItem = {
      ...baseItem,
      price: 1000,
      trackingMode: 'per_day',
      purchaseDate: '2025-01-01',
      targetUnitCost: 5,
    };
    const m = computeAssetMetrics(paidBackItem, 'gross', '2026-01-01');
    expect(m.daysOwned).toBe(366);
    expect(m.verdict).toBe('payback');
    expect(m.paybackProgress).toBe(100);
    expect(m.unitsRemainingForTarget).toBe(0);
  });

  it('handles sold items with true realized net recovery', () => {
    const soldItem: AssetItem = {
      ...baseItem,
      price: 2099,
      usageCount: 85,
      status: 'sold',
      soldPrice: 1450,
      soldDate: '2026-05-01',
    };
    const m = computeAssetMetrics(soldItem, 'net', '2026-12-14');
    expect(m.verdict).toBe('sold');
    expect(m.netSpend).toBe(649);
    expect(m.activeUnitCost).toBeCloseTo(649 / 85, 2);
    expect(m.daysOwned).toBe(calculateDaysBetween('2026-01-01', '2026-05-01'));
  });

  it('flags dusty items with low usage and high cost ratio', () => {
    const dustyDress: AssetItem = {
      ...baseItem,
      name: 'Impulse Dress',
      price: 689,
      usageCount: 2,
      targetUnitCost: 50,
      estimatedResale: 0,
      purchaseDate: '2026-01-01',
    };
    const m = computeAssetMetrics(dustyDress, 'gross', '2026-06-01');
    expect(m.verdict).toBe('dusty');
    expect(m.unitsRemainingForTarget).toBe(12); // ceil(689/50)=14 -> 14-2=12
  });

  it('summarizes demo portfolio with best value, dustiest item, and clarity score', () => {
    const demo = createDemoAssets(new Date('2026-12-14T00:00:00Z'));
    const summary = computePortfolioSummary(demo, 'gross', '2026-12-14');

    expect(summary.totalCount).toBe(10);
    expect(summary.soldCount).toBe(1);
    expect(summary.activeCount).toBe(9);
    expect(summary.totalSoldRecovered).toBe(1450);
    expect(summary.bestValueItem).not.toBeNull();
    expect(summary.dustiestItem).not.toBeNull();
    expect(summary.clarityScore).toBeGreaterThanOrEqual(20);
    expect(summary.clarityScore).toBeLessThanOrEqual(99);
  });

  it('filters by category, verdict, search and sorts correctly', () => {
    const demo = createDemoAssets(new Date('2026-12-14T00:00:00Z'));
    const techOnly = filterAndSortAssets(demo, {
      category: 'tech',
      verdictFilter: 'all',
      search: '',
      sortBy: 'unit_cost_asc',
      costBasis: 'gross',
      todayStr: '2026-12-14',
    });
    expect(techOnly.length).toBe(2);
    expect(techOnly[0].metrics.activeUnitCost).toBeLessThanOrEqual(
      techOnly[1].metrics.activeUnitCost,
    );

    const searchCoffee = filterAndSortAssets(demo, {
      category: 'all',
      verdictFilter: 'all',
      search: '咖啡',
      sortBy: 'price_desc',
      costBasis: 'gross',
      todayStr: '2026-12-14',
    });
    expect(searchCoffee.length).toBe(1);
    expect(searchCoffee[0].item.id).toBe('demo-coffee');
  });

  it('evaluates Buy Check verdicts cleanly across buy/think/skip tiers', () => {
    const buy = evaluateBuyCheck({
      name: 'Espresso Machine',
      category: 'coffee',
      price: 3000,
      mode: 'per_use',
      expectedUsesOrDays: 300,
      estimatedResale: 1200,
      comfortUnitCost: 10,
    });
    expect(buy.verdict).toBe('buy');
    expect(buy.netUnitCost).toBe(6);

    const skip = evaluateBuyCheck({
      name: 'Impulse Gadget',
      category: 'fitness',
      price: 2000,
      mode: 'per_use',
      expectedUsesOrDays: 5,
      estimatedResale: 200,
      comfortUnitCost: 30,
    });
    expect(skip.verdict).toBe('skip');
    expect(skip.netUnitCost).toBe(360);
    expect(skip.minUnitsToBreakEven).toBe(60);
  });

  it('formats currency strings cleanly', () => {
    expect(formatMoney(8999, '¥', 0)).toBe('¥8,999');
    expect(formatCompactMoney(12.345, '¥')).toBe('¥12.35');
    expect(formatCompactMoney(344.5, '¥')).toBe('¥344.5');
    expect(formatCompactMoney(1250.4, '¥')).toBe('¥1,250');
  });
});
