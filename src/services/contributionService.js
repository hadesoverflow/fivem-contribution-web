import { RESOURCE_ITEMS, computeItemsPoints } from '../data/items';
import { CHART_BASE_DAYS } from '../data/initialReports';
import { googleSheetApi } from '../api/googleSheetApi';
import { sumItems, niceAxisMax } from '../utils/formatters';
import {
  extractDateInfo,
  filterReportsByPeriod,
  formatNowVN,
  getPeriodRange,
  toIsoDate
} from '../utils/dateUtils';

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
      iso: `${yyyy}-${mm}-${dd}`,
      tooltipTitle: `Ngày ${dd}/${mm}/${yyyy}`
    });
  }
  return days;
}

function getWeekDaySlots(offset = 0) {
  const { monday } = getPeriodRange('week', offset);
  const pad = v => String(v).padStart(2, '0');
  const dayNames = ['T2', 'T3', 'T4', 'T5', 'T6', 'T7', 'CN'];
  const slots = [];
  for (let i = 0; i < 7; i++) {
    const d = new Date(monday.getFullYear(), monday.getMonth(), monday.getDate() + i);
    const dd = pad(d.getDate());
    const mm = pad(d.getMonth() + 1);
    const yyyy = d.getFullYear();
    slots.push({
      ddmm: `${dayNames[i]} ${dd}/${mm}`,
      iso: toIsoDate(d),
      tooltipTitle: `${dayNames[i]} · ${dd}/${mm}/${yyyy}`
    });
  }
  return slots;
}

function getMonthWeekBuckets(offset = 0) {
  const { firstDay, lastDay } = getPeriodRange('month', offset);
  const pad = v => String(v).padStart(2, '0');
  const yyyy = firstDay.getFullYear();
  const mm = pad(firstDay.getMonth() + 1);
  const totalDays = lastDay.getDate();
  const ranges = [
    [1, 7],
    [8, 14],
    [15, 21],
    [22, 28]
  ];
  if (totalDays >= 29) ranges.push([29, totalDays]);

  return ranges.map(([startD, endD]) => ({
    ddmm: `${pad(startD)}–${pad(endD)}/${mm}`,
    fromIso: `${yyyy}-${mm}-${pad(startD)}`,
    toIso: `${yyyy}-${mm}-${pad(endD)}`,
    tooltipTitle: `Ngày ${pad(startD)}/${mm} – ${pad(endD)}/${mm}/${yyyy}`
  }));
}

function getRecent6MonthSlots() {
  const now = new Date();
  const pad = v => String(v).padStart(2, '0');
  const slots = [];
  for (let i = 5; i >= 0; i--) {
    const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
    const mm = pad(d.getMonth() + 1);
    const yyyy = d.getFullYear();
    slots.push({
      ddmm: `T${mm}/${String(yyyy).slice(-2)}`,
      yyyymm: `${yyyy}-${mm}`,
      tooltipTitle: `Tháng ${mm}/${yyyy}`
    });
  }
  return slots;
}

export function computeChartSeries(
  reports,
  baselineReports,
  isPersonal = false,
  period = 'all',
  offset = 0
) {
  const isLiveSheet = googleSheetApi.isConfigured();
  const usePureData = isPersonal || isLiveSheet || period !== 'all';
  const cashDivisor = isPersonal ? 10000 : 100000;

  let series;
  let subtitle = '(7 Ngày Gần Nhất)';

  if (period === 'week') {
    const range = getPeriodRange('week', offset);
    subtitle = `(${range.label})`;
    const slots = getWeekDaySlots(offset);
    const byIso = {};
    for (const r of reports) {
      const info = extractDateInfo(r.date);
      if (!info) continue;
      if (!byIso[info.iso]) byIso[info.iso] = { items: 0, cash: 0 };
      byIso[info.iso].items += sumItems(r.items);
      byIso[info.iso].cash += Number(r.cash) || 0;
    }
    series = slots.map(s => {
      const curr = byIso[s.iso] || { items: 0, cash: 0 };
      return {
        ddmm: s.ddmm,
        tooltipTitle: s.tooltipTitle,
        items: curr.items,
        cashUnit: Math.round(curr.cash / cashDivisor),
        rawCash: curr.cash
      };
    });
  } else if (period === 'month') {
    const range = getPeriodRange('month', offset);
    subtitle = `(${range.label})`;
    const buckets = getMonthWeekBuckets(offset);
    series = buckets.map(b => {
      let items = 0;
      let cash = 0;
      for (const r of reports) {
        const info = extractDateInfo(r.date);
        if (!info) continue;
        if (info.iso >= b.fromIso && info.iso <= b.toIso) {
          items += sumItems(r.items);
          cash += Number(r.cash) || 0;
        }
      }
      return {
        ddmm: b.ddmm,
        tooltipTitle: b.tooltipTitle,
        items,
        cashUnit: Math.round(cash / cashDivisor),
        rawCash: cash
      };
    });
  } else if (usePureData) {
    const monthSet = new Set();
    for (const r of reports) {
      const info = extractDateInfo(r.date);
      if (info?.yyyymm) monthSet.add(info.yyyymm);
    }

    if (monthSet.size > 1) {
      subtitle = '(Tất Cả Cống Hiến · 6 Tháng Gần Nhất)';
      const mSlots = getRecent6MonthSlots();
      const byMonth = {};
      for (const r of reports) {
        const info = extractDateInfo(r.date);
        if (!info) continue;
        if (!byMonth[info.yyyymm]) byMonth[info.yyyymm] = { items: 0, cash: 0 };
        byMonth[info.yyyymm].items += sumItems(r.items);
        byMonth[info.yyyymm].cash += Number(r.cash) || 0;
      }
      series = mSlots.map(s => {
        const curr = byMonth[s.yyyymm] || { items: 0, cash: 0 };
        return {
          ddmm: s.ddmm,
          tooltipTitle: s.tooltipTitle,
          items: curr.items,
          cashUnit: Math.round(curr.cash / cashDivisor),
          rawCash: curr.cash
        };
      });
    } else {
      subtitle = '(Tất Cả Cống Hiến · 7 Ngày Gần Nhất)';
      const daySlots = isLiveSheet ? getLast7CalendarDays() : CHART_BASE_DAYS;
      const keyField = isLiveSheet ? 'iso' : 'ddmm';
      const byDay = {};
      for (const r of reports) {
        const info = extractDateInfo(r.date);
        if (!info) continue;
        const k = info[keyField];
        if (!byDay[k]) byDay[k] = { items: 0, cash: 0 };
        byDay[k].items += sumItems(r.items);
        byDay[k].cash += Number(r.cash) || 0;
      }
      series = daySlots.map(d => {
        const curr = byDay[d[keyField]] || { items: 0, cash: 0 };
        return {
          ddmm: d.ddmm,
          tooltipTitle: d.tooltipTitle || `Ngày ${d.ddmm}/2026`,
          items: curr.items,
          cashUnit: Math.round(curr.cash / cashDivisor),
          rawCash: curr.cash
        };
      });
    }
  } else {
    const sumByDdmm = list => {
      const map = {};
      for (const r of list) {
        const info = extractDateInfo(r.date);
        if (!info) continue;
        if (!map[info.ddmm]) map[info.ddmm] = { items: 0, cash: 0 };
        map[info.ddmm].items += sumItems(r.items);
        map[info.ddmm].cash += Number(r.cash) || 0;
      }
      return map;
    };
    const baseMap = sumByDdmm(baselineReports);
    const currMap = sumByDdmm(reports);
    series = CHART_BASE_DAYS.map(d => {
      const base = baseMap[d.ddmm] || { items: 0, cash: 0 };
      const curr = currMap[d.ddmm] || { items: 0, cash: 0 };
      const deltaItems = curr.items - base.items;
      const deltaCashUnit = Math.round((curr.cash - base.cash) / cashDivisor);
      const finalUnit = Math.max(0, d.cashUnit + deltaCashUnit);
      return {
        ddmm: d.ddmm,
        tooltipTitle: `Ngày ${d.ddmm}/2026`,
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
    subtitle,
    cashLegendLabel: isPersonal ? 'Tiền IG (x10.000)' : 'Tiền IG (x100.000)'
  };
}

export function computeLeaderboard(users, reports, metric = 'score', period = 'all', offset = 0) {
  let periodFiltered = reports;
  if (period === 'week' || period === 'month') {
    periodFiltered = filterReportsByPeriod(reports, period, offset);
  } else if (period === 'today' || period === '7d') {
    const now = new Date();
    const todayIso = toIsoDate(now);
    const sevenAgo = new Date(now.getFullYear(), now.getMonth(), now.getDate() - 6);
    const sevenAgoIso = toIsoDate(sevenAgo);
    periodFiltered = reports.filter(r => {
      const info = extractDateInfo(r.date);
      if (!info) return false;
      return period === 'today'
        ? info.iso === todayIso
        : info.iso >= sevenAgoIso && info.iso <= todayIso;
    });
  }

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
      score: computeItemsPoints(m.itemBreakdown),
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

  const rawTotalScore = list.reduce((s, x) => s + x.score, 0);
  const totalScore = Math.max(1, rawTotalScore);
  return list.map((m, idx) => ({
    ...m,
    rank: idx + 1,
    share: rawTotalScore === 0 ? 0 : Math.round((m.score / totalScore) * 1000) / 10
  }));
}
