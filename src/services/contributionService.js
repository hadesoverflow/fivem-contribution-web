import { RESOURCE_ITEMS } from '../data/items';
import { CHART_BASE_DAYS } from '../data/initialReports';
import { googleSheetApi } from '../api/googleSheetApi';
import { sumItems, niceAxisMax } from '../utils/formatters';
import { extractDateInfo, formatNowVN } from '../utils/dateUtils';

export function createReportRecord(data, currentUser) {
  return {
    ...data,
    id: Date.now(),
    userId: currentUser.id,
    igName: currentUser.igName,
    igId: currentUser.igId,
    date: formatNowVN(),
    status: 'Approved'
  };
}

function getLast7CalendarDays() {
  const days = [];
  const now = new Date();
  const pad = v => String(v).padStart(2, '0');
  for (let offset = 6; offset >= 0; offset--) {
    const d = new Date(now.getFullYear(), now.getMonth(), now.getDate() - offset);
    const dd = pad(d.getDate());
    const mm = pad(d.getMonth() + 1);
    const yyyy = d.getFullYear();
    days.push({
      ddmm: `${dd}/${mm}`,
      iso: `${yyyy}-${mm}-${dd}`
    });
  }
  return days;
}

export function computeChartSeries(reports, baselineReports, isPersonal = false) {
  const isLiveSheet = googleSheetApi.isConfigured();
  const usePureData = isPersonal || isLiveSheet;
  const cashDivisor = isPersonal ? 10000 : 100000;

  const sumByKey = (list, keyField) => {
    const map = {};
    for (const r of list) {
      const info = extractDateInfo(r.date);
      if (!info) continue;
      const k = info[keyField];
      if (!map[k]) map[k] = { items: 0, cash: 0 };
      map[k].items += sumItems(r.items);
      map[k].cash += Number(r.cash) || 0;
    }
    return map;
  };

  let series;
  if (usePureData) {
    const daySlots = isLiveSheet ? getLast7CalendarDays() : CHART_BASE_DAYS;
    const keyField = isLiveSheet ? 'iso' : 'ddmm';
    const currMap = sumByKey(reports, keyField);

    series = daySlots.map(d => {
      const curr = currMap[d[keyField]] || { items: 0, cash: 0 };
      return {
        ddmm: d.ddmm,
        items: curr.items,
        cashUnit: Math.round(curr.cash / cashDivisor),
        rawCash: curr.cash
      };
    });
  } else {
    const baseMap = sumByKey(baselineReports, 'ddmm');
    const currMap = sumByKey(reports, 'ddmm');
    series = CHART_BASE_DAYS.map(d => {
      const base = baseMap[d.ddmm] || { items: 0, cash: 0 };
      const curr = currMap[d.ddmm] || { items: 0, cash: 0 };
      const deltaItems = curr.items - base.items;
      const deltaCashUnit = Math.round((curr.cash - base.cash) / cashDivisor);
      const finalUnit = Math.max(0, d.cashUnit + deltaCashUnit);
      return {
        ddmm: d.ddmm,
        items: Math.max(0, d.items + deltaItems),
        cashUnit: finalUnit,
        rawCash: finalUnit * cashDivisor
      };
    });
  }

  const peak = Math.max(usePureData ? 100 : 2500, ...series.flatMap(d => [d.items, d.cashUnit]));
  const maxVal = usePureData ? niceAxisMax(peak * 1.15) : Math.ceil(peak / 500) * 500;
  const step = maxVal / 5;
  const ticks = [5, 4, 3, 2, 1, 0].map(i => Math.round(i * step));

  return {
    series,
    maxVal,
    ticks,
    cashLegendLabel: isPersonal ? 'Tiền IG (x10.000)' : 'Tiền IG (x100.000)'
  };
}

export function computeLeaderboard(users, reports, metric = 'score', period = 'all') {
  const now = new Date();
  const pad = v => String(v).padStart(2, '0');
  const todayIso = `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`;
  const sevenAgo = new Date(now.getFullYear(), now.getMonth(), now.getDate() - 6);
  const sevenAgoIso = `${sevenAgo.getFullYear()}-${pad(sevenAgo.getMonth() + 1)}-${pad(sevenAgo.getDate())}`;

  const periodFiltered = reports.filter(r => {
    if (period === 'all') return true;
    const info = extractDateInfo(r.date);
    if (!info) return true;
    if (period === 'today') return info.iso === todayIso;
    if (period === '7d') return info.iso >= sevenAgoIso && info.iso <= todayIso;
    return true;
  });

  const memberMap = new Map();
  for (const u of users) {
    memberMap.set(u.id, {
      userId: u.id,
      igName: u.igName,
      igId: u.igId,
      role: u.role,
      totalItems: 0,
      totalCash: 0,
      reportCount: 0,
      itemBreakdown: {}
    });
  }

  for (const r of periodFiltered) {
    if (!memberMap.has(r.userId)) {
      memberMap.set(r.userId, {
        userId: r.userId,
        igName: r.igName,
        igId: r.igId,
        role: 'User',
        totalItems: 0,
        totalCash: 0,
        reportCount: 0,
        itemBreakdown: {}
      });
    }
    const entry = memberMap.get(r.userId);
    entry.totalItems += sumItems(r.items);
    entry.totalCash += Number(r.cash) || 0;
    entry.reportCount += 1;
    for (const [k, v] of Object.entries(r.items || {})) {
      entry.itemBreakdown[k] = (entry.itemBreakdown[k] || 0) + (Number(v) || 0);
    }
  }

  const list = Array.from(memberMap.values())
    .filter(m => m.reportCount > 0 || m.totalItems > 0 || m.totalCash > 0)
    .map(m => ({
      ...m,
      score: Math.round(m.totalItems + m.totalCash / 10000),
      topItems: RESOURCE_ITEMS
        .filter(i => m.itemBreakdown[i.key] > 0)
        .sort((a, b) => (m.itemBreakdown[b.key] || 0) - (m.itemBreakdown[a.key] || 0))
    }));

  list.sort((a, b) => {
    if (metric === 'items') return b.totalItems - a.totalItems || b.totalCash - a.totalCash;
    if (metric === 'cash') return b.totalCash - a.totalCash || b.totalItems - a.totalItems;
    if (metric === 'count') return b.reportCount - a.reportCount || b.score - a.score;
    return b.score - a.score;
  });

  const totalScore = Math.max(1, list.reduce((s, x) => s + x.score, 0));
  return list.map((m, idx) => ({
    ...m,
    rank: idx + 1,
    share: list.reduce((s, x) => s + x.score, 0) === 0 ? 0 : Math.round((m.score / totalScore) * 1000) / 10
  }));
}
