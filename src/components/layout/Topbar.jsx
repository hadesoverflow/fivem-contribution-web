import React from 'react';
import { Bell, ChevronDown, RefreshCw, Settings } from 'lucide-react';
import { getPageTitle, formatRoleLabel } from '../../data/navigation';
import { useApp } from '../../hooks/useApp';

export function Topbar() {
  const {
    currentUser,
    isAdmin,
    isStaff,
    page,
    setPage,
    sheetStatus,
    openSheetModal,
    syncFromSheet
  } = useApp();

  const statusText =
    sheetStatus === 'syncing'
      ? 'Đang đồng bộ...'
      : sheetStatus === 'error'
        ? 'Lỗi đồng bộ'
        : 'Đồng bộ';

  return (
    <header className="topbar">
      <div className="topbar-title-wrap">
        <div className="eyebrow">{getPageTitle(page, isStaff, isAdmin).toUpperCase()} · GTA V ROLEPLAY SERVER</div>
        <h1>Hệ Thống Báo Cáo Cống Hiến Tài Nguyên</h1>
        {isAdmin || (isStaff && page !== 'dashboard') ? (
          <p>GTA V FiveM Roleplay Server</p>
        ) : (
          <div className="personal-overview-badge">
            <span className="personal-badge-dot" />
            <span className="personal-badge-label">Tổng quan cá nhân</span>
            <span className="personal-badge-sep">·</span>
            <strong className="personal-badge-name">{currentUser.igName}</strong>
            <span className="personal-badge-momo">Momo: {currentUser.igId}</span>
          </div>
        )}
      </div>

      <div className="top-actions">
        {(isAdmin || sheetStatus !== 'local') && (
          <div className="sheet-pill-group">
            <button
              type="button"
              className={`sheet-pill ${sheetStatus}`}
              onClick={() => (sheetStatus !== 'local' ? syncFromSheet(false) : openSheetModal())}
              title="Đồng bộ dữ liệu mới nhất"
            >
              <span className={'sheet-dot ' + sheetStatus} />
              <RefreshCw size={14} className={sheetStatus === 'syncing' ? 'spin-anim' : ''} />
              <span>{statusText}</span>
            </button>
            {isAdmin && (
              <button
                type="button"
                className="sheet-refresh-btn"
                onClick={openSheetModal}
                title="Cấu hình đồng bộ & Nhập Excel"
              >
                <Settings size={13} />
              </button>
            )}
          </div>
        )}

        <button className="icon-btn"><Bell size={18} /><i /></button>

        <button
          type="button"
          className="profile-chip"
          onClick={() => setPage('profile')}
          title="Xem & chỉnh sửa Thông Tin Cá Nhân"
          style={{ cursor: 'pointer' }}
        >
          <div className="avatar">{currentUser.igName.slice(0, 1)}</div>
          <div style={{ textAlign: 'left' }}>
            <b>{currentUser.igName}</b>
            <small>{formatRoleLabel(currentUser.role)}</small>
          </div>
          <ChevronDown size={15} />
        </button>
      </div>
    </header>
  );
}
