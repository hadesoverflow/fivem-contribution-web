import React from 'react';
import { Boxes } from 'lucide-react';
import { initialReports } from '../data/initialReports';
import { money } from '../utils/formatters';
import { StatCard } from '../components/ui/StatCard';
import { ResourceTile } from '../components/ui/ResourceTile';
import { ContributionChart } from '../components/ui/ContributionChart';
import { ContributionListPanel } from '../components/ui/ContributionListPanel';
import { useApp } from '../hooks/useApp';

export function DashboardPage() {
  const {
    users,
    currentUser,
    isAdmin,
    myReports,
    visibleReports,
    totalCash,
    myTotalCash,
    totalResourceUnits,
    myTotalResourceUnits,
    todayReportCount,
    resourceTiles,
    openCreateReport,
    openEditReport,
    deleteReport
  } = useApp();

  const dashboardReports = isAdmin ? visibleReports : myReports;

  const statCards = isAdmin
    ? [
        { label: 'Tổng Người Cống Hiến', value: users.length, sub: 'Thành viên trên hệ thống', asset: 'user-group.png' },
        { label: 'Tổng Tài Nguyên', value: money(totalResourceUnits), sub: 'Đơn vị tài nguyên đã đóng góp', asset: 'resource-crate.png' },
        { label: 'Tổng Tiền IG', value: '$ ' + money(totalCash), sub: 'Tổng ngân quỹ đóng góp', asset: 'cash-stack.png' },
        { label: 'Lượt Cống Hiến Hôm Nay', value: todayReportCount, sub: 'Ghi nhận trong ngày', asset: 'clipboard-check.png' }
      ]
    : [
        { label: 'Tổng Cống Hiến Của Tôi', value: money(myTotalResourceUnits), sub: 'Đơn vị tài nguyên cá nhân', asset: 'resource-crate.png' },
        { label: 'Tổng Tiền IG Của Tôi', value: '$ ' + money(myTotalCash), sub: 'Tiền IG bạn đã đóng góp', asset: 'cash-stack.png' },
        { label: 'Số Lần Cống Hiến', value: myReports.length, sub: 'Báo cáo bạn đã gửi', asset: 'clipboard-check.png' }
      ];

  return (
    <>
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
          reports={dashboardReports}
          baselineReports={initialReports}
          isPersonal={!isAdmin}
        />

        <div className="panel resource-panel">
          <div className="panel-head">
            <div>
              <h2>{isAdmin ? 'Tổng Hợp Tài Nguyên' : 'Tổng Hợp Tài Nguyên Của Tôi'}</h2>
              <p>{isAdmin ? 'Toàn bộ tài nguyên đã được đóng góp' : 'Chỉ tính tài nguyên từ tài khoản của bạn'}</p>
            </div>
            <Boxes size={19} />
          </div>
          <div className="resource-grid">
            {resourceTiles.map(it => {
              const val = it.isCash
                ? '$ ' + money(isAdmin ? totalCash : myTotalCash)
                : money(
                    isAdmin
                      ? it.amount
                      : myReports.reduce((s, r) => s + (Number(r.items?.[it.key]) || 0), 0)
                  );
              return <ResourceTile key={it.key} name={it.name} asset={it.asset} value={val} />;
            })}
          </div>
        </div>
      </section>

      <ContributionListPanel
        title={isAdmin ? 'Danh Sách Cống Hiến' : 'Danh Sách Cống Hiến Của Tôi'}
        reports={dashboardReports}
        isAdmin={isAdmin}
        currentUserId={currentUser.id}
        onOpenCreate={openCreateReport}
        onEdit={openEditReport}
        onDelete={deleteReport}
        pageSize={10}
      />
    </>
  );
}
