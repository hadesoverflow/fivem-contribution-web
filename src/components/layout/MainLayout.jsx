import React from 'react';
import { Sidebar } from './Sidebar';
import { Topbar } from './Topbar';
import { Footer } from './Footer';
import { ReportModal } from '../ui/ReportModal';
import { UserModal } from '../ui/UserModal';
import { SheetSyncModal } from '../ui/SheetSyncModal';
import { Toast } from '../ui/Toast';
import { useApp } from '../../hooks/useApp';

export function MainLayout({ children }) {
  const {
    users,
    reports,
    currentUser,
    isAdmin,
    sheetStatus,
    sheetError,
    openSheetModal,
    showModal,
    editing,
    closeModal,
    saveReport,
    saveUser,
    toast,
    notify
  } = useApp();

  return (
    <div className="app-shell">
      <Sidebar />
      <main className="main">
        <Topbar />
        {isAdmin && sheetStatus === 'error' && sheetError && (
          <div className="sheet-error-alert" onClick={openSheetModal}>
            <span>⚠️ <b>Google Sheet chưa thông kết nối:</b> {sheetError}</span>
            <button type="button" className="btn btn-outline btn-xs">Xem & Sửa</button>
          </div>
        )}
        {children}
        <Footer />
      </main>

      {showModal === 'report' && (
        <ReportModal
          initial={editing}
          existingReports={reports}
          currentUser={currentUser}
          onClose={closeModal}
          onSave={saveReport}
          onWarn={notify}
        />
      )}
      {showModal === 'user' && (
        <UserModal
          initial={editing?.type === 'user' ? editing : null}
          users={users}
          currentUser={currentUser}
          isAdmin={isAdmin}
          onClose={closeModal}
          onSave={saveUser}
          onWarn={notify}
        />
      )}
      {showModal === 'sheet' && <SheetSyncModal onClose={closeModal} />}
      <Toast message={toast} />
    </div>
  );
}
