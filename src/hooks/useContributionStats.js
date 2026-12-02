import { useMemo } from 'react';
import { RESOURCE_ITEMS, CASH_ITEM } from '../data/items';
import { sumItems } from '../utils/formatters';
import { extractDateInfo } from '../utils/dateUtils';

export function useContributionStats(reports, currentUser) {
  return useMemo(() => {
    const isAdmin = currentUser?.role === 'Admin';
    const isManager = currentUser?.role === 'Manager';
    const isStaff = isAdmin || isManager;

    const myReports = currentUser ? reports.filter(r => r.userId === currentUser.id) : [];
    const visibleReports = isStaff ? reports : myReports;

    const totals = RESOURCE_ITEMS.map(item => ({
      ...item,
      amount: reports.reduce((s, r) => s + (Number(r.items?.[item.key]) || 0), 0)
    }));

    const totalCash = reports.reduce((s, r) => s + (Number(r.cash) || 0), 0);
    const myTotalCash = myReports.reduce((s, r) => s + (Number(r.cash) || 0), 0);
    const totalResourceUnits = reports.reduce((s, r) => s + sumItems(r.items), 0);
    const myTotalResourceUnits = myReports.reduce((s, r) => s + sumItems(r.items), 0);

    const now = new Date();
    const pad = v => String(v).padStart(2, '0');
    const todayIso = `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`;
    const todayReportCount = reports.filter(r => extractDateInfo(r.date)?.iso === todayIso).length;

    const resourceTiles = [...totals, { ...CASH_ITEM, amount: totalCash, isCash: true }];

    return {
      isAdmin,
      isManager,
      isStaff,
      myReports,
      visibleReports,
      totals,
      totalCash,
      myTotalCash,
      totalResourceUnits,
      myTotalResourceUnits,
      todayReportCount,
      resourceTiles
    };
  }, [reports, currentUser]);
}
