import React from 'react';
import { Bell, ChevronDown, FileSpreadsheet, RefreshCw } from 'lucide-react';
import { getPageTitle, formatRoleLabel } from '../../data/navigation';
import { useApp } from '../../hooks/useApp';

export function Topbar() {
  const {
    currentUser,
    isAdmin,
    isStaff,
    page,
    sheetStatus,
    openSheetModal,
    syncFromSheet
  } = useApp();

  const statusText =
    sheetStatus === 'connected'
      ? 'Google Sheet'
      : sheetStatus === 'syncing'
        ? 'Đang đồng bộ...'
        : sheetStatus === 'error'
          ? 'Lỗi Sheet'
          : 'Kết nối Sheet';

  return (
    <header className="topbar">
      <div>
        <div className="eyebrow">{getPageTitle(page, isStaff).toUpperCase()} · GTA V ROLEPLAY SERVER</div>
        <h1>Hệ Thống Báo Cáo Cống Hiến Tài Nguyên</h1>
        <p>{isStaff ? 'GTA V FiveM Roleplay Server' : `Tổng quan cá nhân · ${currentUser.igName} (Momo: ${currentUser.igId})`}</p>
      </div>

      <div className="top-actions">
        {(isAdmin || sheetStatus !== 'local') && (
          <div className="sheet-pill-group">
            <button
              type="button"
              className={`sheet-pill ${sheetStatus}`}
              onClick={() => (isAdmin ? openSheetModal() : syncFromSheet(false))}
              title={isAdmin ? 'Cấu hình kết nối Google Sheet & Nhập Excel' : 'Đồng bộ dữ liệu từ Google Sheet'}
            >
              <span className={'sheet-dot ' + sheetStatus} />
              <FileSpreadsheet size={14} />
              <span>{statusText}</span>
            </button>
            {sheetStatus !== 'local' && (
              <button
                type="button"
                className="sheet-refresh-btn"
                onClick={() => syncFromSheet(false)}
                title="Làm mới dữ liệu từ Google Sheet"
              >
                <RefreshCw size={13} className={sheetStatus === 'syncing' ? 'spin-anim' : ''} />
              </button>
            )}
          </div>
        )}

        <div className="server-status">
          <span className="online-dot" />
          <b>Cửu Long Thành Trại RP</b>
          <small><i /> Online: 128/256</small>
        </div>

        <button className="icon-btn"><Bell size={18} /><i /></button>

        <div className="profile-chip">
          <div className="avatar">{currentUser.igName.slice(0, 1)}</div>
          <div>
            <b>{currentUser.igName}</b>
            <small>{formatRoleLabel(currentUser.role)}</small>
          </div>
          <ChevronDown size={15} />
        </div>
      </div>
    </header>
  );
}
