import React, { useMemo, useState } from 'react';
import {
  ArrowDownToLine,
  CalendarClock,
  Check,
  Pencil,
  Plus,
  Search,
  Sparkles,
  Trash2,
  UserPlus,
  X
} from 'lucide-react';
import { RESOURCE_ITEMS } from '../data/items';
import {
  EVENT_START_DISPLAY,
  EVENT_START_ISO,
  computeParticipantEventStats
} from '../data/initialEvents';
import { getIconUrl } from '../assets/assetPaths';
import { exportEventParticipantsCsv } from '../services/exportService';
import { formatPoints, money } from '../utils/formatters';
import { StatCard } from '../components/ui/StatCard';
import { PlayerAvatar } from '../components/ui/PlayerAvatar';
import { PaginationFooter } from '../components/ui/PaginationFooter';
import { usePagination } from '../hooks/usePagination';
import { useApp } from '../hooks/useApp';

export function EventsPage() {
  const {
    events = [],
    reports = [],
    users = [],
    currentUser,
    isAdmin,
    saveEventParticipant,
    quickUpdateEventBeforePoints,
    deleteEventParticipant
  } = useApp();

  const [sortMode, setSortMode] = useState('current');
  const [query, setQuery] = useState('');
  const [editingEntry, setEditingEntry] = useState(null);
  const [showModal, setShowModal] = useState(false);

  const enriched = useMemo(() => {
    const withCalc = events.map((entry, idx) => {
      const calc = computeParticipantEventStats(entry, reports, EVENT_START_ISO);
      return {
        ...entry,
        originalRank: idx + 1,
        beforePoints: calc.beforePoints,
        addedPoints: calc.addedPoints,
        participatingPoints: calc.participatingPoints,
        eventReportCount: calc.eventReportCount,
        itemBreakdown: calc.itemBreakdown
      };
    });

    const rankedIds = [...withCalc]
      .sort(
        (a, b) =>
          (Number(b.participatingPoints) || 0) - (Number(a.participatingPoints) || 0) ||
          (Number(b.addedPoints) || 0) - (Number(a.addedPoints) || 0) ||
          (Number(b.beforePoints) || 0) - (Number(a.beforePoints) || 0)
      )
      .map((item, rankIdx) => [item.id, rankIdx + 1]);
    const rankById = new Map(rankedIds);

    return withCalc.map(item => ({
      ...item,
      eventRank: rankById.get(item.id) || item.originalRank
    }));
  }, [events, reports]);

  const filteredAndSorted = useMemo(() => {
    const q = query.trim().toLowerCase();
    const list = enriched.filter(e => {
      if (!q) return true;
      return (String(e.igId || '') + ' ' + String(e.igName || '') + ' ' + String(e.note || ''))
        .toLowerCase()
        .includes(q);
    });

    if (sortMode === 'current') {
      return [...list].sort(
        (a, b) =>
          (Number(b.participatingPoints) || 0) - (Number(a.participatingPoints) || 0) ||
          (Number(b.addedPoints) || 0) - (Number(a.addedPoints) || 0)
      );
    }

    if (sortMode === 'added') {
      return [...list].sort(
        (a, b) =>
          (Number(b.addedPoints) || 0) - (Number(a.addedPoints) || 0) ||
          (Number(b.participatingPoints) || 0) - (Number(a.participatingPoints) || 0)
      );
    }

    if (sortMode === 'before') {
      return [...list].sort(
        (a, b) => (Number(b.beforePoints) || 0) - (Number(a.beforePoints) || 0)
      );
    }

    return list;
  }, [enriched, query, sortMode]);

  const {
    currentPage,
    setCurrentPage,
    totalPages,
    totalItems,
    startIdx,
    pageItems: pageRows
  } = usePagination(filteredAndSorted, 10, [sortMode, query, events.length, reports.length]);

  const totalBeforePoints = useMemo(
    () => enriched.reduce((s, e) => s + (Number(e.beforePoints) || 0), 0),
    [enriched]
  );

  const totalAddedPoints = useMemo(
    () => enriched.reduce((s, e) => s + (Number(e.addedPoints) || 0), 0),
    [enriched]
  );

  const totalParticipatingPoints = useMemo(
    () => enriched.reduce((s, e) => s + (Number(e.participatingPoints) || 0), 0),
    [enriched]
  );

  const myEntry = useMemo(
    () =>
      enriched.find(
        e =>
          String(e.igId || '').trim().toLowerCase() ===
          String(currentUser?.igId || '').trim().toLowerCase()
      ),
    [enriched, currentUser?.igId]
  );

  return (
    <div className="events-page-wrap">
      <section className="stats-grid cols-4">
        <StatCard
          label="Người Tham Gia Sự Kiện"
          value={enriched.length}
          sub={`Tính điểm từ ${EVENT_START_DISPLAY}`}
          asset="user-group.png"
        />
        <StatCard
          label="Tổng Điểm Trước Sự Kiện"
          value={formatPoints(totalBeforePoints)}
          sub="Tổng điểm gốc ban đầu"
          asset="resource-crate.png"
        />
        <StatCard
          label="Tổng Điểm Đang Tham Gia"
          value={formatPoints(totalParticipatingPoints)}
          sub={`Đã cộng +${formatPoints(totalAddedPoints)}đ từ ${EVENT_START_DISPLAY}`}
          asset="cash-stack.png"
        />
        {myEntry && !isAdmin ? (
          <StatCard
            label="Điểm Tham Gia Của Tôi"
            value={formatPoints(myEntry.participatingPoints)}
            sub={`Trước SK: ${formatPoints(myEntry.beforePoints)} · Mới: +${formatPoints(myEntry.addedPoints)}đ`}
            asset="clipboard-check.png"
          />
        ) : (
          <StatCard
            label={`Điểm Cống Hiến Từ ${EVENT_START_DISPLAY}`}
            value={`+${formatPoints(totalAddedPoints)}`}
            sub="Tự động cộng theo báo cáo vật phẩm"
            asset="clipboard-check.png"
          />
        )}
      </section>

      <section className="panel contrib-panel">
        <div className="contrib-header">
          <div className="contrib-title">
            <span className="title-accent-bar" />
            <div>
              <h2 style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <Sparkles size={18} style={{ color: '#f5c458' }} />
                Bảng Điểm Event Sự Kiện — Dawa Gang
              </h2>
              <p className="weapon-sub-desc" style={{ display: 'flex', alignItems: 'center', gap: 6, flexWrap: 'wrap' }}>
                <CalendarClock size={13} style={{ color: '#f2c15a' }} />
                <span>
                  Tính từ <b>{EVENT_START_DISPLAY}</b>: <b>Điểm Đang Tham Gia Sự Kiện</b> = <b>Điểm Trước Sự Kiện</b> + điểm vật phẩm đang cống hiến.
                </span>
              </p>
            </div>
          </div>

          <div className="contrib-controls">
            <div className="rank-metric-tabs">
              {[
                ['current', 'Điểm đang tham gia'],
                ['added', 'Cống hiến từ 05/12'],
                ['before', 'Điểm trước sự kiện'],
                ['order', 'Danh sách gốc']
              ].map(([k, label]) => (
                <button
                  key={k}
                  type="button"
                  className={'metric-tab ' + (sortMode === k ? 'active' : '')}
                  onClick={() => setSortMode(k)}
                >
                  {label}
                </button>
              ))}
            </div>

            <div className="ctrl-search">
              <Search size={15} />
              <input
                placeholder="Tìm Mã Momo hoặc Tên nhân vật..."
                value={query}
                onChange={e => setQuery(e.target.value)}
              />
            </div>

            <button
              type="button"
              className="btn btn-excel"
              onClick={() => exportEventParticipantsCsv(filteredAndSorted)}
            >
              <ArrowDownToLine size={15} /> Xuất Excel
            </button>

            {isAdmin && (
              <button
                type="button"
                className="btn btn-primary btn-add-report"
                onClick={() => {
                  setEditingEntry(null);
                  setShowModal(true);
                }}
              >
                <Plus size={16} /> Thêm Người Tham Gia
              </button>
            )}
          </div>
        </div>

        <div className="table-scroll">
          <table className="contrib-table event-score-table">
            <thead>
              <tr>
                <th className="col-idx">#</th>
                <th>Mã Momo</th>
                <th>Tên Nhân Vật</th>
                <th className="col-center">Điểm Trước Sự Kiện</th>
                <th>Vật Phẩm Cống Hiến (Từ 05/12)</th>
                <th className="col-center">Điểm Đang Tham Gia Sự Kiện</th>
                <th>Ghi Chú</th>
                {isAdmin && <th className="col-center">Thao Tác</th>}
              </tr>
            </thead>
            <tbody>
              {pageRows.length === 0 ? (
                <tr>
                  <td colSpan={isAdmin ? 8 : 7} className="empty">
                    Không tìm thấy thành viên tham gia sự kiện phù hợp.
                  </td>
                </tr>
              ) : (
                pageRows.map((row, idx) => {
                  const displayRank =
                    sortMode === 'order'
                      ? row.originalRank
                      : sortMode === 'current'
                        ? row.eventRank
                        : startIdx + idx + 1;
                  const isMe =
                    String(row.igId || '').trim().toLowerCase() ===
                    String(currentUser?.igId || '').trim().toLowerCase();
                  const contributedItems = RESOURCE_ITEMS.filter(
                    it => (row.itemBreakdown?.[it.key] || 0) > 0
                  );

                  return (
                    <tr key={row.id} className={isMe ? 'me-row' : ''}>
                      <td className="col-idx">
                        <span
                          className={
                            'event-rank-tag ' +
                            ((sortMode === 'current' || sortMode === 'added') && displayRank <= 3
                              ? `top-${displayRank}`
                              : '')
                          }
                        >
                          {displayRank}
                        </span>
                      </td>

                      <td>
                        <b className="ig-code">{row.igId}</b>
                      </td>

                      <td>
                        <div className="ig-cell">
                          <PlayerAvatar name={row.igName} seed={row.igId} />
                          <b>{row.igName}</b>
                          {isMe && <span className="you-tag">Bạn</span>}
                        </div>
                      </td>

                      <td className="col-center">
                        {isAdmin ? (
                          <InlineScoreInput
                            value={row.beforePoints}
                            onCommit={val => quickUpdateEventBeforePoints(row.id, val)}
                          />
                        ) : (
                          <b className="event-before-pts">{formatPoints(row.beforePoints)}</b>
                        )}
                      </td>

                      <td>
                        {contributedItems.length === 0 && row.addedPoints === 0 ? (
                          <span className="muted-dash">Chưa cống hiến từ 05/12</span>
                        ) : (
                          <div className="event-contrib-cell">
                            <span
                              className={
                                'event-gain-pill ' +
                                (row.addedPoints > 0 ? 'positive' : 'neutral')
                              }
                              title="Hoa Mỹ Nhân / Trái Đu Đủ: 3 cái = 1đ (lẻ giữ lại cộng dồn); Thiên Thạch: 5 cái = 1đ"
                            >
                              {row.addedPoints > 0
                                ? `+${formatPoints(row.addedPoints)} đ`
                                : '0 đ (Tích lũy)'}
                            </span>
                            <div className="contrib-chips compact-chips">
                              {contributedItems.slice(0, 4).map(it => (
                                <span
                                  className="contrib-chip"
                                  key={it.key}
                                  title={`${it.name} (${it.rateLabel}): ${money(row.itemBreakdown[it.key])}`}
                                >
                                  <img src={getIconUrl(it.asset)} alt={it.name} />
                                  <b>{money(row.itemBreakdown[it.key])}</b>
                                </span>
                              ))}
                            </div>
                          </div>
                        )}
                      </td>

                      <td className="col-center">
                        <span className="event-current-total-pill">
                          {formatPoints(row.participatingPoints)}
                        </span>
                      </td>

                      <td className="time-cell">{row.note || '—'}</td>

                      {isAdmin && (
                        <td className="col-center">
                          <div className="row-actions centered">
                            <button
                              type="button"
                              className="action-btn edit-gold"
                              title="Chỉnh sửa thông tin & Điểm trước sự kiện"
                              onClick={() => {
                                setEditingEntry(row);
                                setShowModal(true);
                              }}
                            >
                              <Pencil size={14} />
                            </button>
                            <button
                              type="button"
                              className="action-btn danger-red"
                              title="Xóa khỏi sự kiện"
                              onClick={() => deleteEventParticipant(row.id)}
                            >
                              <Trash2 size={14} />
                            </button>
                          </div>
                        </td>
                      )}
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>

        <PaginationFooter
          currentPage={currentPage}
          totalPages={totalPages}
          totalItems={totalItems}
          startIdx={startIdx}
          pageSize={10}
          onPageChange={setCurrentPage}
          label="người tham gia"
        />
      </section>

      {showModal && (
        <EventParticipantModal
          initial={editingEntry}
          users={users}
          reports={reports}
          existingEvents={events}
          onClose={() => {
            setShowModal(false);
            setEditingEntry(null);
          }}
          onSave={payload => {
            const ok = saveEventParticipant(payload, editingEntry?.id || null);
            if (ok) {
              setShowModal(false);
              setEditingEntry(null);
            }
          }}
        />
      )}
    </div>
  );
}

function InlineScoreInput({ value, onCommit }) {
  const initialStr =
    value === null || value === undefined || value === '' ? '0' : String(value);
  const [draft, setDraft] = useState(initialStr);

  React.useEffect(() => {
    setDraft(value === null || value === undefined || value === '' ? '0' : String(value));
  }, [value]);

  const commit = () => {
    if (draft !== initialStr) {
      onCommit(draft);
    }
  };

  return (
    <input
      type="number"
      min="0"
      className="event-inline-score-input"
      value={draft}
      placeholder="0"
      title="Điểm trước sự kiện (Nhấn Enter để lưu)"
      onChange={e => setDraft(e.target.value)}
      onBlur={commit}
      onKeyDown={e => {
        if (e.key === 'Enter') {
          e.currentTarget.blur();
        }
      }}
    />
  );
}

function EventParticipantModal({ initial, users, reports, existingEvents, onClose, onSave }) {
  const existingMomos = useMemo(
    () =>
      new Set(
        existingEvents
          .filter(e => e.id !== initial?.id)
          .map(e => String(e.igId || '').trim().toLowerCase())
      ),
    [existingEvents, initial?.id]
  );

  const selectableUsers = useMemo(
    () =>
      users.filter(
        u =>
          u.role !== 'Admin' &&
          !existingMomos.has(String(u.igId || '').trim().toLowerCase())
      ),
    [users, existingMomos]
  );

  const [pickedUserId, setPickedUserId] = useState('');
  const [igId, setIgId] = useState(initial?.igId || '');
  const [igName, setIgName] = useState(initial?.igName || '');
  const [beforePoints, setBeforePoints] = useState(
    initial?.beforePoints !== undefined ? String(initial.beforePoints) : '0'
  );
  const [note, setNote] = useState(initial?.note || '');

  const handlePickMember = uid => {
    setPickedUserId(uid);
    if (!uid) return;
    const found = users.find(u => String(u.id) === String(uid));
    if (found) {
      setIgId(found.igId || '');
      setIgName(found.igName || '');
    }
  };

  const liveStats = useMemo(
    () =>
      computeParticipantEventStats(
        { igId, igName, beforePoints: Number(beforePoints) || 0 },
        reports,
        EVENT_START_ISO
      ),
    [igId, igName, beforePoints, reports]
  );

  const handleSubmit = e => {
    e.preventDefault();
    onSave({
      igId,
      igName,
      beforePoints,
      note
    });
  };

  return (
    <div className="modal-backdrop" onMouseDown={e => e.target === e.currentTarget && onClose()}>
      <form className="modal compact" onSubmit={handleSubmit}>
        <div className="modal-head">
          <div>
            <span className="eyebrow">EVENT MANAGEMENT · TỪ {EVENT_START_DISPLAY}</span>
            <h2>{initial ? 'Cập Nhật Người Tham Gia Sự Kiện' : 'Thêm Người Tham Gia Sự Kiện'}</h2>
          </div>
          <button type="button" className="icon-btn" onClick={onClose}>
            <X size={18} />
          </button>
        </div>

        <p className="modal-desc">
          {initial
            ? 'Chỉnh sửa thông tin thành viên và Điểm trước sự kiện. Hệ thống tự động cộng thêm điểm cống hiến từ 05/12/2026.'
            : 'Chọn nhanh thành viên có sẵn hoặc nhập trực tiếp Mã Momo & Tên nhân vật tham gia sự kiện.'}
        </p>

        {!initial && selectableUsers.length > 0 && (
          <>
            <label className="field-label">Chọn nhanh từ thành viên hệ thống (tùy chọn)</label>
            <select
              className="text-input"
              value={pickedUserId}
              onChange={e => handlePickMember(e.target.value)}
            >
              <option value="">-- Nhập thủ công bên dưới hoặc chọn thành viên --</option>
              {selectableUsers.map(u => (
                <option key={u.id} value={u.id}>
                  Momo: {u.igId} — {u.igName}
                </option>
              ))}
            </select>
          </>
        )}

        <div className="event-form-two-cols">
          <div>
            <label className="field-label">Mã Momo / Số ID</label>
            <input
              className="text-input"
              required
              value={igId}
              onChange={e => setIgId(e.target.value)}
              placeholder="Ví dụ: 7802"
            />
          </div>

          <div>
            <label className="field-label">Tên nhân vật</label>
            <input
              className="text-input"
              required
              value={igName}
              onChange={e => setIgName(e.target.value)}
              placeholder="Ví dụ: vinh chat"
            />
          </div>
        </div>

        <label className="field-label">Điểm trước sự kiện</label>
        <input
          className="text-input"
          type="number"
          min="0"
          step="any"
          required
          value={beforePoints}
          onChange={e => setBeforePoints(e.target.value)}
          placeholder="0"
        />

        <div className="report-summary-bar" style={{ marginTop: 12, justifyContent: 'space-between' }}>
          <div className="summary-label">
            Cống hiến từ {EVENT_START_DISPLAY}: <b style={{ color: '#6ee7b7' }}>+{formatPoints(liveStats.addedPoints)} đ</b>
          </div>
          <div className="summary-label">
            Điểm đang tham gia: <span className="event-current-total-pill">{formatPoints(liveStats.participatingPoints)}</span>
          </div>
        </div>

        <label className="field-label">Ghi chú (không bắt buộc)</label>
        <input
          className="text-input"
          value={note}
          onChange={e => setNote(e.target.value)}
          placeholder="Ghi chú thêm nếu có..."
        />

        <div className="modal-actions">
          <button type="button" className="btn btn-outline" onClick={onClose}>
            Hủy
          </button>
          <button type="submit" className="btn btn-primary">
            {initial ? <Check size={16} /> : <UserPlus size={16} />}
            {initial ? 'Lưu cập nhật' : 'Thêm vào sự kiện'}
          </button>
        </div>
      </form>
    </div>
  );
}
