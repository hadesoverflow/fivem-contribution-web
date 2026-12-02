import React from 'react';
import { ArrowDownToLine } from 'lucide-react';
import { initialReports } from '../data/initialReports';
import { exportResourceSummaryCsv } from '../services/exportService';
import { money } from '../utils/formatters';
import { ContributionChart } from '../components/ui/ContributionChart';
import { ResourceTile } from '../components/ui/ResourceTile';
import { useApp } from '../hooks/useApp';

export function StatisticsPage() {
  const { reports, totals, totalCash, resourceTiles } = useApp();

  return (
    <>
      <div style={{ marginBottom: 14 }}>
        <ContributionChart
          reports={reports}
          baselineReports={initialReports}
          isPersonal={false}
        />
      </div>

      <section className="panel table-panel">
        <div className="panel-head">
          <div>
            <h2>Thống Kê Tài Nguyên</h2>
            <p>Tổng hợp số lượng từng loại tài nguyên được đóng góp.</p>
          </div>
          <button
            className="btn btn-excel"
            onClick={() => exportResourceSummaryCsv(totals, totalCash)}
          >
            <ArrowDownToLine size={15} /> Xuất Excel
          </button>
        </div>

        <div className="resource-grid large">
          {resourceTiles.map(it => (
            <ResourceTile
              key={it.key}
              name={it.name}
              asset={it.asset}
              value={it.isCash ? '$ ' + money(totalCash) : money(it.amount)}
              subtitle="Đã ghi nhận"
            />
          ))}
        </div>
      </section>
    </>
  );
}
