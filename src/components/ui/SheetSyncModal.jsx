import React, { useRef, useState } from 'react';
import { Check, Cloud, FileSpreadsheet, RefreshCw, Upload, Unplug, X } from 'lucide-react';
import { useApp } from '../../hooks/useApp';

export function SheetSyncModal({ onClose }) {
  const {
    sheetUrl,
    sheetStatus,
    sheetName,
    sheetFileUrl,
    sheetError,
    lastSyncTime,
    connectSheetUrl,
    disconnectSheet,
    syncFromSheet,
    pushAllToSheet,
    importCsvReports
  } = useApp();

  const [urlInput, setUrlInput] = useState(sheetUrl || '');
  const [busy, setBusy] = useState(false);
  const fileRef = useRef(null);

  const handleConnect = async e => {
    e.preventDefault();
    setBusy(true);
    await connectSheetUrl(urlInput);
    setBusy(false);
  };

  const handleFileChange = e => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = async ev => {
      setBusy(true);
      await importCsvReports(String(ev.target?.result || ''));
      setBusy(false);
      e.target.value = '';
    };
    reader.readAsText(file, 'UTF-8');
  };

  const isConnected = sheetStatus === 'connected' || sheetStatus === 'syncing';

  return (
    <div className="modal-backdrop" onMouseDown={e => e.target === e.currentTarget && onClose()}>
      <div className="modal sheet-sync-modal">
        <div className="modal-head">
          <div>
            <span className="eyebrow">GOOGLE SHEETS & EXCEL INTEGRATION</span>
            <h2>Kết Nối Google Sheet & Nhập Excel</h2>
          </div>
          <button type="button" className="icon-btn" onClick={onClose}>
            <X size={18} />
          </button>
        </div>

        <div className={'sheet-status-card ' + sheetStatus}>
          <div className="sheet-status-left">
            <FileSpreadsheet size={22} />
            <div>
              <b>
                {sheetStatus === 'connected' && `Đã kết nối: ${sheetName || 'Google Sheet'}`}
                {sheetStatus === 'syncing' && 'Đang đồng bộ dữ liệu với Google Sheet...'}
                {sheetStatus === 'error' && 'Chưa kết nối được Google Sheet'}
                {sheetStatus === 'local' && 'Đang chạy chế độ Offline (lưu trên trình duyệt)'}
              </b>
              <small>
                {sheetStatus === 'error' && sheetError
                  ? sheetError
                  : lastSyncTime
                    ? `Đồng bộ lần cuối lúc ${lastSyncTime} · Tự động đẩy về Sheet khi thành viên gửi báo cáo`
                    : 'Dán Web App URL từ Google Apps Script bên dưới để bật đồng bộ 2 chiều'}
              </small>
            </div>
          </div>

          {isConnected && (
            <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
              {sheetFileUrl && (
                <a
                  href={sheetFileUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="btn btn-primary btn-xs"
                  style={{ textDecoration: 'none' }}
                >
                  Mở Google Sheet ↗
                </a>
              )}
              <button
                type="button"
                className="btn btn-outline btn-xs"
                disabled={busy}
                onClick={() => syncFromSheet(false)}
              >
                <RefreshCw size={13} /> Tải mới
              </button>
            </div>
          )}
        </div>

        <form onSubmit={handleConnect} className="sheet-form-block">
          <label className="field-label">Đường dẫn Google Apps Script Web App URL (kết thúc bằng /exec)</label>
          <div className="sheet-url-row">
            <input
              className="text-input"
              value={urlInput}
              onChange={e => setUrlInput(e.target.value)}
              placeholder="https://script.google.com/macros/s/AKfycb.../exec"
            />
            <button type="submit" className="btn btn-primary" disabled={busy}>
              <Check size={15} /> {busy ? 'Đang xử lý...' : 'Lưu & Kết nối'}
            </button>
          </div>

          <div className="sheet-action-bar">
            <button
              type="button"
              className="btn btn-excel"
              disabled={busy || !urlInput.trim()}
              onClick={async () => {
                setBusy(true);
                await pushAllToSheet();
                setBusy(false);
              }}
            >
              <Cloud size={15} /> Đẩy dữ liệu hiện tại lên Sheet
            </button>

            {sheetUrl && (
              <button
                type="button"
                className="btn btn-outline"
                disabled={busy}
                onClick={() => {
                  disconnectSheet();
                  setUrlInput('');
                }}
              >
                <Unplug size={14} /> Ngắt kết nối
              </button>
            )}
          </div>
        </form>

        <div className="excel-import-box">
          <div>
            <b>📥 Nhập dữ liệu từ file Excel (.csv)</b>
            <p>Trong Excel chọn <code>Save As → CSV UTF-8 (*.csv)</code> rồi tải lên đây. Dữ liệu sẽ tự nạp lên Web và đẩy thẳng về Google Sheet.</p>
          </div>
          <input
            ref={fileRef}
            type="file"
            accept=".csv,.txt"
            style={{ display: 'none' }}
            onChange={handleFileChange}
          />
          <button
            type="button"
            className="btn btn-outline"
            disabled={busy}
            onClick={() => fileRef.current?.click()}
          >
            <Upload size={15} /> Chọn file CSV
          </button>
        </div>

        <div className="sheet-guide-box">
          <b>Hướng dẫn gắn Google Sheet (chỉ làm 1 lần):</b>
          <ol>
            <li>Mở file Google Sheet của bạn (hoặc tải file Excel <code>.xlsx</code> lên Google Drive rồi mở bằng Google Sheets).</li>
            <li>Trên thanh menu Google Sheet, chọn <b>Tiện ích mở rộng (Extensions) → Apps Script</b>.</li>
            <li>Copy toàn bộ mã trong file <code>google-apps-script/Code.gs</code> của dự án dán vào rồi bấm <b>Lưu</b>.</li>
            <li>Bấm <b>Triển khai (Deploy) → Tùy chọn triển khai mới → Ứng dụng web</b>, mục <i>Ai có quyền truy cập</i> chọn <b>Bất kỳ ai (Anyone)</b> → copy link <code>.../exec</code> dán vào ô trên (hoặc gắn vào biến <code>VITE_GOOGLE_SCRIPT_URL</code> trên Vercel để mọi thành viên tự động dùng chung).</li>
          </ol>
        </div>
      </div>
    </div>
  );
}
