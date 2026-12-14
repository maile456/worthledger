import type { AssetItem, CostBasis, Locale, PosterStyle } from '../types';
import {
  computeAssetMetrics,
  computePortfolioSummary,
  formatCompactMoney,
  formatISODate,
  formatMoney,
} from './calculations';

export interface PosterRenderOptions {
  items: AssetItem[];
  style: PosterStyle;
  costBasis: CostBasis;
  locale: Locale;
  currencySymbol: string;
  headline: string;
  ownerName: string;
  includeDustAlert: boolean;
  todayStr?: string;
}

const W = 1200;
const H = 1600;

const FONT_SANS =
  '"PingFang SC", "Hiragino Sans GB", "Noto Sans SC", "Microsoft YaHei", -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif';
const FONT_SERIF =
  '"Songti SC", "Noto Serif SC", "STSong", Georgia, "Times New Roman", serif';
const FONT_MONO =
  '"SF Mono", "JetBrains Mono", "Cascadia Mono", ui-monospace, Menlo, Consolas, monospace';

function drawRoundedRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number,
): void {
  const radius = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + radius, y);
  ctx.arcTo(x + w, y, x + w, y + h, radius);
  ctx.arcTo(x + w, y + h, x, y + h, radius);
  ctx.arcTo(x, y + h, x, y, radius);
  ctx.arcTo(x, y, x + w, y, radius);
  ctx.closePath();
}

function truncateText(ctx: CanvasRenderingContext2D, text: string, maxWidth: number): string {
  if (ctx.measureText(text).width <= maxWidth) return text;
  let result = text;
  while (result.length > 1 && ctx.measureText(`${result}…`).width > maxWidth) {
    result = result.slice(0, -1);
  }
  return `${result}…`;
}

function drawSubtleGrain(ctx: CanvasRenderingContext2D, opacity: number): void {
  ctx.save();
  ctx.fillStyle = `rgba(23, 22, 20, ${opacity})`;
  // Deterministic lightweight stipple texture (no random flicker on re-render)
  let seed = 42;
  for (let i = 0; i < 950; i += 1) {
    seed = (seed * 1664525 + 1013904223) % 4294967296;
    const x = (seed % W);
    seed = (seed * 1664525 + 1013904223) % 4294967296;
    const y = (seed % H);
    ctx.fillRect(x, y, 2, 2);
  }
  ctx.restore();
}

function renderEditorialOrGallery(
  ctx: CanvasRenderingContext2D,
  opts: PosterRenderOptions,
  isDark: boolean,
): void {
  const {
    items,
    costBasis,
    locale,
    currencySymbol,
    headline,
    ownerName,
    includeDustAlert,
    todayStr = formatISODate(),
  } = opts;

  const summary = computePortfolioSummary(items, costBasis, todayStr);
  const enriched = items
    .map((item) => ({ item, metrics: computeAssetMetrics(item, costBasis, todayStr) }))
    .filter((x) => x.item.status !== 'sold');

  const topItems = [...enriched]
    .sort((a, b) => {
      const ratioA = a.metrics.activeUnitCost / Math.max(0.01, a.item.targetUnitCost);
      const ratioB = b.metrics.activeUnitCost / Math.max(0.01, b.item.targetUnitCost);
      return ratioA - ratioB;
    })
    .slice(0, includeDustAlert && summary.dustiestItem ? 4 : 5);

  const bg = isDark ? '#121211' : '#F6F3EC';
  const surface = isDark ? '#1B1A18' : '#FFFFFF';
  const border = isDark ? 'rgba(246, 243, 236, 0.12)' : '#E4DDD0';
  const ink = isDark ? '#F5F2EA' : '#171614';
  const inkMuted = isDark ? '#9E998F' : '#6F6A61';
  const green = isDark ? '#4CD096' : '#1E7A56';
  const greenBg = isDark ? 'rgba(76, 208, 150, 0.14)' : '#E8F5EF';
  const amber = isDark ? '#E7A857' : '#B86E1D';
  const red = isDark ? '#F07A62' : '#C84B31';
  const redBg = isDark ? 'rgba(240, 122, 98, 0.13)' : '#FBECE8';

  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, W, H);
  drawSubtleGrain(ctx, isDark ? 0.025 : 0.018);

  // Outer editorial frame
  ctx.strokeStyle = border;
  ctx.lineWidth = 2;
  drawRoundedRect(ctx, 44, 44, W - 88, H - 88, 28);
  ctx.stroke();

  // Top Masthead
  ctx.fillStyle = inkMuted;
  ctx.font = `600 22px ${FONT_MONO}`;
  ctx.textAlign = 'left';
  ctx.fillText('WORTHLEDGER · ANNUAL OBJECT AUDIT', 92, 114);

  ctx.textAlign = 'right';
  const basisTag =
    costBasis === 'net'
      ? locale === 'zh'
        ? '扣残值净成本口径'
        : 'NET OF RESALE'
      : locale === 'zh'
        ? '购入原价口径'
        : 'ORIGINAL PRICE';
  ctx.fillText(`${todayStr}  /  ${basisTag}`, W - 92, 114);

  // Hairline rule
  ctx.strokeStyle = border;
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(92, 138);
  ctx.lineTo(W - 92, 138);
  ctx.stroke();

  // Main Headline
  ctx.textAlign = 'left';
  ctx.fillStyle = ink;
  ctx.font = `700 62px ${FONT_SERIF}`;
  const safeHeadline = truncateText(
    ctx,
    headline.trim() || (locale === 'zh' ? '年度好物回本清单' : 'Annual Worth Ledger'),
    W - 184,
  );
  ctx.fillText(safeHeadline, 92, 224);

  ctx.fillStyle = inkMuted;
  ctx.font = `400 26px ${FONT_SANS}`;
  const subline =
    locale === 'zh'
      ? `共盘点 ${summary.totalCount} 件生活器物 · ${summary.paybackCount} 件已达回本线 · 消费清醒度 ${summary.clarityScore} 分`
      : `${summary.totalCount} archived objects · ${summary.paybackCount} paid back · Clarity score ${summary.clarityScore}/100`;
  ctx.fillText(subline, 92, 272);

  // 3 KPI Bento Cards
  const kpiY = 316;
  const kpiH = 186;
  const gap = 22;
  const kpiW = (W - 184 - gap * 2) / 3;

  const kpis = [
    {
      label:
        costBasis === 'net'
          ? locale === 'zh'
            ? '扣除残值净投入'
            : 'NET HOLDING COST'
          : locale === 'zh'
            ? '展柜资产原值'
            : 'TOTAL GROSS VALUE',
      value: formatMoney(
        costBasis === 'net' ? summary.totalNetExposure : summary.totalGrossValue,
        currencySymbol,
        0,
      ),
      sub:
        locale === 'zh'
          ? `在役 ${summary.activeCount} 件 · 已出 ${summary.soldCount} 件`
          : `${summary.activeCount} active · ${summary.soldCount} resold`,
      accent: ink,
    },
    {
      label: locale === 'zh' ? '在役日均总摊销' : 'DAILY AMORTIZED',
      value: `${formatMoney(summary.dailyAmortizedBurn, currencySymbol, 1)}`,
      sub: locale === 'zh' ? '每天为品质生活支付' : 'per day across gear',
      accent: green,
    },
    {
      label: locale === 'zh' ? '理性消费清醒分' : 'CLARITY SCORE',
      value: `${summary.clarityScore}`,
      sub:
        locale === 'zh'
          ? `回本率 ${summary.totalCount ? Math.round((summary.paybackCount / summary.totalCount) * 100) : 0}%`
          : `${summary.paybackCount} of ${summary.totalCount} paid back`,
      accent: summary.clarityScore >= 75 ? green : amber,
    },
  ];

  kpis.forEach((k, idx) => {
    const x = 92 + idx * (kpiW + gap);
    ctx.fillStyle = surface;
    drawRoundedRect(ctx, x, kpiY, kpiW, kpiH, 22);
    ctx.fill();
    ctx.strokeStyle = border;
    ctx.lineWidth = 1.5;
    ctx.stroke();

    ctx.fillStyle = inkMuted;
    ctx.font = `500 22px ${FONT_SANS}`;
    ctx.textAlign = 'left';
    ctx.fillText(k.label, x + 28, kpiY + 48);

    ctx.fillStyle = k.accent;
    ctx.font = `700 46px ${FONT_MONO}`;
    ctx.fillText(truncateText(ctx, k.value, kpiW - 56), x + 28, kpiY + 114);

    ctx.fillStyle = inkMuted;
    ctx.font = `400 20px ${FONT_SANS}`;
    ctx.fillText(truncateText(ctx, k.sub, kpiW - 56), x + 28, kpiY + 156);
  });

  // Section Header: Top Payback MVPs
  let cursorY = 562;
  ctx.fillStyle = green;
  ctx.font = `600 24px ${FONT_SANS}`;
  ctx.textAlign = 'left';
  ctx.fillText(
    locale === 'zh' ? '✦ 最值回本好物 TOP 榜' : '✦ MOST WORTH-IT OBJECTS',
    92,
    cursorY,
  );
  cursorY += 28;

  const rowH = 136;
  const rowGap = 16;

  topItems.forEach(({ item, metrics }, idx) => {
    const y = cursorY + idx * (rowH + rowGap);
    ctx.fillStyle = surface;
    drawRoundedRect(ctx, 92, y, W - 184, rowH, 20);
    ctx.fill();
    ctx.strokeStyle = border;
    ctx.lineWidth = 1.5;
    ctx.stroke();

    // Rank pill + icon
    ctx.fillStyle = idx === 0 ? greenBg : isDark ? 'rgba(255,255,255,0.06)' : '#F2EFE8';
    drawRoundedRect(ctx, 118, y + 28, 80, 80, 18);
    ctx.fill();

    ctx.font = `42px ${FONT_SANS}`;
    ctx.textAlign = 'center';
    ctx.fillText(item.icon || '📦', 158, y + 83);

    // Name + Meta
    ctx.textAlign = 'left';
    ctx.fillStyle = ink;
    ctx.font = `600 30px ${FONT_SANS}`;
    ctx.fillText(truncateText(ctx, item.name, 480), 222, y + 58);

    ctx.fillStyle = inkMuted;
    ctx.font = `400 22px ${FONT_SANS}`;
    const usageText =
      item.trackingMode === 'per_day'
        ? locale === 'zh'
          ? `入手 ${formatMoney(item.price, currencySymbol, 0)} · 已陪伴 ${metrics.daysOwned} 天`
          : `${formatMoney(item.price, currencySymbol, 0)} · Owned ${metrics.daysOwned}d`
        : locale === 'zh'
          ? `入手 ${formatMoney(item.price, currencySymbol, 0)} · 已打卡 ${item.usageCount} 次`
          : `${formatMoney(item.price, currencySymbol, 0)} · Used ${item.usageCount}×`;
    ctx.fillText(truncateText(ctx, usageText, 480), 222, y + 98);

    // Right Unit Cost
    ctx.textAlign = 'right';
    ctx.fillStyle = metrics.verdict === 'payback' ? green : ink;
    ctx.font = `700 38px ${FONT_MONO}`;
    const unitLabel =
      item.trackingMode === 'per_day'
        ? locale === 'zh'
          ? '/天'
          : '/d'
        : locale === 'zh'
          ? '/次'
          : '/use';
    ctx.fillText(`${formatCompactMoney(metrics.activeUnitCost, currencySymbol)}${unitLabel}`, W - 122, y + 66);

    // Progress pill
    const badgeText =
      metrics.verdict === 'payback'
        ? locale === 'zh'
          ? '已回本 ✓'
          : 'PAID BACK ✓'
        : `${metrics.paybackProgress}%`;
    ctx.font = `600 20px ${FONT_SANS}`;
    const tw = ctx.measureText(badgeText).width + 26;
    ctx.fillStyle = metrics.verdict === 'payback' ? greenBg : isDark ? 'rgba(255,255,255,0.08)' : '#F2EFE8';
    drawRoundedRect(ctx, W - 122 - tw, y + 84, tw, 34, 17);
    ctx.fill();
    ctx.fillStyle = metrics.verdict === 'payback' ? green : inkMuted;
    ctx.fillText(badgeText, W - 122 - 13, y + 108);
  });

  cursorY += topItems.length * (rowH + rowGap) + 26;

  // Optional Dust Alert Contrast Card (Xiaohongshu contrast magnet!)
  if (includeDustAlert && summary.dustiestItem) {
    const { item: dItem, metrics: dMetrics } = summary.dustiestItem;
    const alertY = Math.min(cursorY, 1230);
    const alertH = 196;

    ctx.fillStyle = redBg;
    drawRoundedRect(ctx, 92, alertY, W - 184, alertH, 22);
    ctx.fill();
    ctx.strokeStyle = isDark ? 'rgba(240, 122, 98, 0.35)' : 'rgba(200, 75, 49, 0.25)';
    ctx.lineWidth = 1.5;
    ctx.stroke();

    ctx.textAlign = 'left';
    ctx.fillStyle = red;
    ctx.font = `700 23px ${FONT_SANS}`;
    ctx.fillText(
      locale === 'zh' ? '⚠ 年度吃灰反思 · 冷静警示' : '⚠ DUST ALERT · HONEST REFLECTION',
      126,
      alertY + 48,
    );

    ctx.fillStyle = ink;
    ctx.font = `700 34px ${FONT_SANS}`;
    ctx.fillText(truncateText(ctx, `${dItem.icon} ${dItem.name}`, 580), 126, alertY + 104);

    ctx.fillStyle = inkMuted;
    ctx.font = `400 23px ${FONT_SANS}`;
    const dustSub =
      dItem.trackingMode === 'per_use'
        ? locale === 'zh'
          ? `花 ${formatMoney(dItem.price, currencySymbol, 0)} 仅用 ${dItem.usageCount} 次 · 再用 ${dMetrics.unitsRemainingForTarget} 次才能达标`
          : `Paid ${formatMoney(dItem.price, currencySymbol, 0)}, used only ${dItem.usageCount}×`
        : locale === 'zh'
          ? `入手 ${formatMoney(dItem.price, currencySymbol, 0)} · 已拥有 ${dMetrics.daysOwned} 天，尚未回本`
          : `Paid ${formatMoney(dItem.price, currencySymbol, 0)} · Owned ${dMetrics.daysOwned}d`;
    ctx.fillText(truncateText(ctx, dustSub, 620), 126, alertY + 150);

    ctx.textAlign = 'right';
    ctx.fillStyle = red;
    ctx.font = `700 44px ${FONT_MONO}`;
    const dUnit =
      dItem.trackingMode === 'per_day'
        ? locale === 'zh'
          ? '/天'
          : '/d'
        : locale === 'zh'
          ? '/次'
          : '/use';
    ctx.fillText(
      `${formatCompactMoney(dMetrics.activeUnitCost, currencySymbol)}${dUnit}`,
      W - 126,
      alertY + 114,
    );
  }

  // Footer Colophon
  ctx.strokeStyle = border;
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(92, H - 134);
  ctx.lineTo(W - 92, H - 134);
  ctx.stroke();

  ctx.textAlign = 'left';
  ctx.fillStyle = ink;
  ctx.font = `600 24px ${FONT_SANS}`;
  ctx.fillText(`物息 WorthLedger  ·  ${ownerName || 'My Cabinet'}`, 92, H - 84);

  ctx.textAlign = 'right';
  ctx.fillStyle = inkMuted;
  ctx.font = `500 21px ${FONT_MONO}`;
  ctx.fillText('LOCAL-FIRST · OPEN SOURCE', W - 92, H - 84);
}

function renderThermalReceipt(ctx: CanvasRenderingContext2D, opts: PosterRenderOptions): void {
  const {
    items,
    costBasis,
    locale,
    currencySymbol,
    headline,
    ownerName,
    todayStr = formatISODate(),
  } = opts;

  const summary = computePortfolioSummary(items, costBasis, todayStr);
  const sorted = items
    .map((item) => ({ item, metrics: computeAssetMetrics(item, costBasis, todayStr) }))
    .sort((a, b) => a.metrics.activeUnitCost - b.metrics.activeUnitCost)
    .slice(0, 8);

  // Warm linen desk backdrop
  ctx.fillStyle = '#E6E1D6';
  ctx.fillRect(0, 0, W, H);
  drawSubtleGrain(ctx, 0.02);

  // Paper shadow & body
  const rx = 136;
  const ry = 88;
  const rw = W - rx * 2;
  const rh = H - ry * 2;
  const teeth = 26;
  const toothW = rw / teeth;
  const toothH = 18;

  ctx.save();
  ctx.shadowColor = 'rgba(23, 22, 20, 0.14)';
  ctx.shadowBlur = 44;
  ctx.shadowOffsetY = 20;

  ctx.fillStyle = '#FCFBF7';
  ctx.beginPath();
  ctx.moveTo(rx, ry + toothH);
  for (let i = 0; i < teeth; i += 1) {
    ctx.lineTo(rx + (i + 0.5) * toothW, ry);
    ctx.lineTo(rx + (i + 1) * toothW, ry + toothH);
  }
  ctx.lineTo(rx + rw, ry + rh - toothH);
  for (let i = teeth - 1; i >= 0; i -= 1) {
    ctx.lineTo(rx + (i + 0.5) * toothW, ry + rh);
    ctx.lineTo(rx + i * toothW, ry + rh - toothH);
  }
  ctx.closePath();
  ctx.fill();
  ctx.restore();

  const ink = '#1A1917';
  const muted = '#6E6A63';
  const green = '#1E7A56';
  const red = '#C84B31';

  // Header
  ctx.textAlign = 'center';
  ctx.fillStyle = ink;
  ctx.font = `700 44px ${FONT_SERIF}`;
  ctx.fillText(
    truncateText(
      ctx,
      headline.trim() || (locale === 'zh' ? '物息 · 年度消费回本小票' : 'WORTHLEDGER RECEIPT'),
      rw - 120,
    ),
    W / 2,
    ry + 114,
  );

  ctx.fillStyle = muted;
  ctx.font = `500 22px ${FONT_MONO}`;
  ctx.fillText(
    `STORE: ${ownerName || 'WORTHLEDGER'}   DATE: ${todayStr}`,
    W / 2,
    ry + 160,
  );

  const drawDashed = (y: number) => {
    ctx.save();
    ctx.strokeStyle = '#C9C2B6';
    ctx.lineWidth = 2;
    ctx.setLineDash([8, 8]);
    ctx.beginPath();
    ctx.moveTo(rx + 64, y);
    ctx.lineTo(rx + rw - 64, y);
    ctx.stroke();
    ctx.restore();
  };

  drawDashed(ry + 196);

  // Column headers
  ctx.textAlign = 'left';
  ctx.fillStyle = muted;
  ctx.font = `600 21px ${FONT_MONO}`;
  ctx.fillText(locale === 'zh' ? 'ITEM 器物明细' : 'ITEM', rx + 64, ry + 238);
  ctx.textAlign = 'center';
  ctx.fillText(locale === 'zh' ? '使用量' : 'USAGE', rx + rw * 0.62, ry + 238);
  ctx.textAlign = 'right';
  ctx.fillText(locale === 'zh' ? '日均/单次' : 'UNIT COST', rx + rw - 64, ry + 238);

  drawDashed(ry + 258);

  // Rows
  let y = ry + 312;
  sorted.forEach(({ item, metrics }) => {
    ctx.textAlign = 'left';
    ctx.fillStyle = ink;
    ctx.font = `600 26px ${FONT_SANS}`;
    ctx.fillText(truncateText(ctx, `${item.icon} ${item.name}`, 390), rx + 64, y);

    ctx.textAlign = 'center';
    ctx.fillStyle = muted;
    ctx.font = `500 22px ${FONT_MONO}`;
    const uStr =
      item.trackingMode === 'per_day'
        ? `${metrics.daysOwned}d`
        : `${item.usageCount}x`;
    ctx.fillText(uStr, rx + rw * 0.62, y);

    ctx.textAlign = 'right';
    ctx.fillStyle =
      metrics.verdict === 'payback'
        ? green
        : metrics.verdict === 'dusty'
          ? red
          : ink;
    ctx.font = `700 26px ${FONT_MONO}`;
    const suffix = item.trackingMode === 'per_day' ? '/d' : '/x';
    ctx.fillText(`${formatCompactMoney(metrics.activeUnitCost, currencySymbol)}${suffix}`, rx + rw - 64, y);

    // Sub detail line
    ctx.textAlign = 'left';
    ctx.fillStyle = muted;
    ctx.font = `400 18px ${FONT_MONO}`;
    ctx.fillText(
      `PAID ${formatMoney(item.price, currencySymbol, 0)}  ·  ${metrics.verdict.toUpperCase()}`,
      rx + 64,
      y + 30,
    );

    y += 86;
  });

  drawDashed(ry + 1018);

  // Totals block
  const totalsY = ry + 1072;
  const rows: Array<[string, string, string]> = [
    [
      locale === 'zh' ? 'TOTAL GROSS 资产原值' : 'TOTAL GROSS VALUE',
      formatMoney(summary.totalGrossValue, currencySymbol, 0),
      ink,
    ],
    [
      locale === 'zh' ? 'NET EXPOSURE 扣残值净花' : 'NET OF RESALE',
      formatMoney(summary.totalNetExposure, currencySymbol, 0),
      ink,
    ],
    [
      locale === 'zh' ? 'DAILY BURN 在役日均摊销' : 'DAILY AMORTIZED',
      `${formatMoney(summary.dailyAmortizedBurn, currencySymbol, 2)} /d`,
      green,
    ],
    [
      locale === 'zh' ? 'CLARITY SCORE 消费清醒分' : 'CLARITY SCORE',
      `${summary.clarityScore} / 100`,
      summary.clarityScore >= 75 ? green : red,
    ],
  ];

  rows.forEach(([label, value, color], idx) => {
    const rowY = totalsY + idx * 46;
    ctx.textAlign = 'left';
    ctx.fillStyle = muted;
    ctx.font = `600 22px ${FONT_MONO}`;
    ctx.fillText(label, rx + 64, rowY);

    ctx.textAlign = 'right';
    ctx.fillStyle = color;
    ctx.font = `700 28px ${FONT_MONO}`;
    ctx.fillText(value, rx + rw - 64, rowY);
  });

  drawDashed(ry + 1250);

  // Decorative Barcode
  const bcX = rx + 160;
  const bcW = rw - 320;
  const bcY = ry + 1278;
  const bcH = 66;
  ctx.fillStyle = ink;
  let pos = bcX;
  let seed = summary.totalCount * 137 + summary.clarityScore * 31;
  while (pos < bcX + bcW - 8) {
    seed = (seed * 1103515245 + 12345) % 2147483647;
    const barW = 2 + (seed % 5);
    const gapW = 3 + ((seed >> 4) % 5);
    ctx.fillRect(pos, bcY, barW, bcH);
    pos += barW + gapW;
  }

  ctx.textAlign = 'center';
  ctx.fillStyle = muted;
  ctx.font = `500 18px ${FONT_MONO}`;
  ctx.fillText('THANK YOU FOR BUYING LESS & USING MORE · WORTHLEDGER', W / 2, ry + 1376);
}

export function renderPosterToCanvas(
  canvas: HTMLCanvasElement,
  options: PosterRenderOptions,
): void {
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  ctx.clearRect(0, 0, W, H);
  if (options.style === 'receipt') {
    renderThermalReceipt(ctx, options);
  } else if (options.style === 'gallery') {
    renderEditorialOrGallery(ctx, options, true);
  } else {
    renderEditorialOrGallery(ctx, options, false);
  }
}
