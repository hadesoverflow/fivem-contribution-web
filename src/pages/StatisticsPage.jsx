import React, { useMemo, useState } from 'react';
import { ArrowDownToLine } from 'lucide-react';
import { RESOURCE_ITEMS, CASH_ITEM } from '../data/items';
import { initialReports } from '../data/initialReports';
import { exportResourceSummaryCsv } from '../services/exportService';
import { money } from '../utils/formatters';
import { filterReportsByPeriod, getPeriodRange } from '../utils/dateUtils';
import { ContributionChart } from '../components/ui/ContributionChart';
import { ResourceTile } from '../components/ui/ResourceTile';
import { PeriodFilterBar } from '../components/ui/PeriodFilterBar';
import { useApp } from '../hooks/useApp';

export function StatisticsPage() {
  const { reports } = useApp();
  const [period, setPeriod] = useState('all');
  const [periodOffset, setPeriodOffset] = useState(0);

  const periodReports = useMemo(
    () => filterReportsByPeriod(reports, period, periodOffset),
    [reports, period, periodOffset]
  );
  const periodRange = getPeriodRange(period, periodOffset);

  const periodTotals = useMemo(
    () =>
      RESOURCE_ITEMS.map(item => ({
        ...item,
        amount: periodReports.reduce((s, r) => s + (Number(r.items?.[item.key]) || 0), 0)
      })),
    [periodReports]
  );

  const periodCash = useMemo(
    () => periodReports.reduce((s, r) => s + (Number(r.cash) || 0), 0),
    [periodReports]
  );

  const tiles = useMemo(
    () => [...periodTotals, { ...CASH_ITEM, amount: periodCash, isCash: true }],
    [periodTotals, periodCash]
  );

  return (
    <>
      <div className="dashboard-period-header">
        <PeriodFilterBar
          period={period}
          offset={periodOffset}
          onPeriodChange={setPeriod}
          onOffsetChange={setPeriodOffset}
        />
      </div>

      <div style={{ marginBottom: 14 }}>
        <ContributionChart
          reports={reports}
          baselineReports={initialReports}
          isPersonal={false}
          period={period}
          periodOffset={periodOffset}
        />
      </div>

      <section className="panel table-panel">
        <div className="panel-head">
          <div>
            <h2>Thống Kê Tài Nguyên</h2>
            <p>
              {period === 'all'
                ? 'Tổng hợp số lượng từng loại tài nguyên được đóng góp.'
                : `Tổng hợp tài nguyên theo kỳ: ${periodRange.label}`}
            </p>
          </div>
          <button
            className="btn btn-excel"
            onClick={() => exportResourceSummaryCsv(periodTotals, periodCash)}
          >
            <ArrowDownToLine size={15} /> Xuất Excel
          </button>
        </div>

        <div className="resource-grid large">
          {tiles.map(it => (
            <ResourceTile
              key={it.key}
              name={it.name}
              asset={it.asset}
              value={it.isCash ? '$ ' + money(periodCash) : money(it.amount)}
              subtitle={period === 'all' ? 'Tất cả thời gian' : periodRange.shortLabel}
            />
          ))}
        </div>
      </section>
    </>
  );
}
