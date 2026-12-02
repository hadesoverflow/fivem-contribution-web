import React from 'react';
import { ContributionListPanel } from '../components/ui/ContributionListPanel';
import { useApp } from '../hooks/useApp';

export function ContributionsPage() {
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
      title={isStaff ? 'Danh Sách Cống Hiến' : 'Báo Cáo Cống Hiến Của Tôi'}
      reports={visibleReports}
      isAdmin={isStaff}
      currentUserId={currentUser.id}
      onOpenCreate={openCreateReport}
      onEdit={openEditReport}
      onDelete={deleteReport}
      pageSize={10}
    />
  );
}
