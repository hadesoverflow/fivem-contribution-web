import React, { useMemo, useState } from 'react';
import { Boxes } from 'lucide-react';
import { initialReports } from '../data/initialReports';
import { money, sumItems } from '../utils/formatters';
import { filterReportsByPeriod, getPeriodRange } from '../utils/dateUtils';
import { StatCard } from '../components/ui/StatCard';
import { ResourceTile } from '../components/ui/ResourceTile';
import { ContributionChart } from '../components/ui/ContributionChart';
import { ContributionListPanel } from '../components/ui/ContributionListPanel';
import { PeriodFilterBar } from '../components/ui/PeriodFilterBar';
import { useApp } from '../hooks/useApp';

export function DashboardPage() {
  const {
    users,
    currentUser,
    isAdmin,
    myReports,
    visibleReports,
    todayReportCount,
    resourceTiles,
    openCreateReport,
    openEditReport,
    deleteReport
  } = useApp();

  const [period, setPeriod] = useState('all');
  const [periodOffset, setPeriodOffset] = useState(0);

  const baseReports = isAdmin ? visibleReports : myReports;

  const periodReports = useMemo(
    () => filterReportsByPeriod(baseReports, period, periodOffset),
    [baseReports, period, periodOffset]
  );

  const periodRange = getPeriodRange(period, periodOffset);
  const periodCash = useMemo(
    () => periodReports.reduce((s, r) => s + (Number(r.cash) || 0), 0),
    [periodReports]
  );
  const periodItems = useMemo(
    () => periodReports.reduce((s, r) => s + sumItems(r.items), 0),
    [periodReports]
  );
  const activeContributorCount = useMemo(
    () => new Set(periodReports.map(r => r.userId || r.igId)).size,
    [periodReports]
  );

  const statCards = isAdmin
    ? [
        {
          label: period === 'all' ? 'Tổng Người Cống Hiến' : 'Thành Viên Đóng Góp',
          value: period === 'all' ? users.length : activeContributorCount,
          sub: period === 'all' ? 'Thành viên trên hệ thống' : periodRange.label,
          asset: 'user-group.png'
        },
        {
          label: 'Tổng Tài Nguyên',
          value: money(periodItems),
          sub: period === 'all' ? 'Đơn vị tài nguyên đã đóng góp' : periodRange.label,
          asset: 'resource-crate.png'
        },
        {
          label: 'Tổng Tiền IG',
          value: '$ ' + money(periodCash),
          sub: period === 'all' ? 'Tổng ngân quỹ đóng góp' : periodRange.label,
          asset: 'cash-stack.png'
        },
        {
          label: period === 'all' ? 'Lượt Cống Hiến Hôm Nay' : 'Số Lượt Cống Hiến',
          value: period === 'all' ? todayReportCount : periodReports.length,
          sub: period === 'all' ? 'Ghi nhận trong ngày' : periodRange.label,
          asset: 'clipboard-check.png'
        }
      ]
    : [
        {
          label: 'Tổng Cống Hiến Của Tôi',
          value: money(periodItems),
          sub: period === 'all' ? 'Đơn vị tài nguyên cá nhân' : periodRange.label,
          asset: 'resource-crate.png'
        },
        {
          label: 'Tổng Tiền IG Của Tôi',
          value: '$ ' + money(periodCash),
          sub: period === 'all' ? 'Tiền IG bạn đã đóng góp' : periodRange.label,
          asset: 'cash-stack.png'
        },
        {
          label: 'Số Lần Cống Hiến',
          value: periodReports.length,
          sub: period === 'all' ? 'Báo cáo bạn đã gửi' : periodRange.label,
          asset: 'clipboard-check.png'
        }
      ];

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

      <section className={'stats-grid ' + (isAdmin ? 'cols-4' : 'cols-3')}>
        {statCards.map(card => (
          <StatCard
            key={card.label}
            label={card.label}
            value={card.value}
            sub={card.sub}
            asset={card.asset}
          />
        ))}
      </section>

      <section className="dashboard-grid">
        <ContributionChart
          reports={baseReports}
          baselineReports={initialReports}
          isPersonal={!isAdmin}
          period={period}
          periodOffset={periodOffset}
        />

        <div className="panel resource-panel">
          <div className="panel-head">
            <div>
              <h2>{isAdmin ? 'Tổng Hợp Tài Nguyên' : 'Tổng Hợp Tài Nguyên Của Tôi'}</h2>
              <p>
                {period === 'all'
                  ? isAdmin
                    ? 'Toàn bộ tài nguyên đã được đóng góp'
                    : 'Chỉ tính tài nguyên từ tài khoản của bạn'
                  : `Đang lọc theo: ${periodRange.label}`}
              </p>
            </div>
            <Boxes size={19} />
          </div>
          <div className="resource-grid">
            {resourceTiles.map(it => {
              const val = it.isCash
                ? '$ ' + money(periodCash)
                : money(
                    periodReports.reduce((s, r) => s + (Number(r.items?.[it.key]) || 0), 0)
                  );
              return <ResourceTile key={it.key} name={it.name} asset={it.asset} value={val} />;
            })}
          </div>
        </div>
      </section>

      <ContributionListPanel
        title={isAdmin ? 'Danh Sách Cống Hiến' : 'Danh Sách Cống Hiến Của Tôi'}
        reports={periodReports}
        isAdmin={isAdmin}
        currentUserId={currentUser.id}
        onOpenCreate={openCreateReport}
        onEdit={openEditReport}
        onDelete={deleteReport}
        pageSize={10}
        hidePeriodTabs
      />
    </>
  );
}
