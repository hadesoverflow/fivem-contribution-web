import React from 'react';
import { ContributionListPanel } from '../components/ui/ContributionListPanel';
import { useApp } from '../hooks/useApp';

export function HistoryPage() {
  const {
    currentUser,
    isStaff,
    visibleReports,
    openCreateReport,
    openEditReport,
    deleteReport
  } = useApp();

  return (
    <ContributionListPanel
      title={isStaff ? 'Lịch Sử Hoạt Động' : 'Lịch Sử Cống Hiến Của Tôi'}
      reports={visibleReports}
      isAdmin={isStaff}
      currentUserId={currentUser.id}
      onOpenCreate={openCreateReport}
      onEdit={openEditReport}
      onDelete={deleteReport}
      pageSize={10}
      showExport={false}
      showCreate={false}
    />
  );
}
