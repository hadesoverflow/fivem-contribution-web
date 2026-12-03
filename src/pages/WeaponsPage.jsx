import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  Check,
  ChevronDown,
  Crown,
  Minus,
  Package,
  Plus,
  RotateCcw,
  Search,
  Shield,
  Trash2,
  X
} from 'lucide-react';
import { ADMIN_ISSUERS, WEAPONS } from '../data/weapons';
import { formatRoleLabel } from '../data/navigation';
import { money } from '../utils/formatters';
import { formatNowVN } from '../utils/dateUtils';
import { PlayerAvatar } from '../components/ui/PlayerAvatar';
import { WeaponIcon } from '../components/ui/WeaponIcon';
import { PaginationFooter } from '../components/ui/PaginationFooter';
import { usePagination } from '../hooks/usePagination';
import { useApp } from '../hooks/useApp';

export function WeaponsPage() {
  const {
    users,
    currentUser,
    isAdmin,
    isStaff,
    weaponStock,
    weaponLogs,
    updateWeaponStock,
    issueWeapon,
    changeWeaponStatus,
    removeWeaponLog,
    notify
  } = useApp();

  const [weaponFilter, setWeaponFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState('all');
  const [query, setQuery] = useState('');
  const [issueModalWeapon, setIssueModalWeapon] = useState('');
  const [showStockModal, setShowStockModal] = useState(false);

  const visibleLogs = useMemo(
    () => (isStaff ? weaponLogs : weaponLogs.filter(w => w.userId === currentUser.id)),
    [isStaff, weaponLogs, currentUser.id]
  );

  const filteredLogs = useMemo(() => {
    const q = query.trim().toLowerCase();
    return visibleLogs.filter(w => {
      if (weaponFilter !== 'all' && w.weaponKey !== weaponFilter) return false;
      if (statusFilter !== 'all' && w.status !== statusFilter) return false;
      if (
        q &&
        !(w.igId + ' ' + w.igName + ' ' + (w.issuedBy || '') + ' ' + (w.note || ''))
          .toLowerCase()
          .includes(q)
      ) {
        return false;
      }
      return true;
    });
  }, [visibleLogs, weaponFilter, statusFilter, query]);

  const {
    currentPage,
    setCurrentPage,
    totalPages,
    totalItems,
    startIdx,
    pageItems: pageRows
  } = usePagination(filteredLogs, 10, [weaponFilter, statusFilter, query, visibleLogs.length]);

  const summaryByWeapon = useMemo(() => {
    const map = {};
    for (const w of WEAPONS) {
      const inStock = Number(weaponStock?.[w.key]) || 0;
      const holdingAll = weaponLogs
        .filter(l => l.weaponKey === w.key && l.status === 'Holding')
        .reduce((s, l) => s + (Number(l.qty) || 0), 0);
      const holdingMine = weaponLogs
        .filter(l => l.weaponKey === w.key && l.status === 'Holding' && l.userId === currentUser.id)
        .reduce((s, l) => s + (Number(l.qty) || 0), 0);
      map[w.key] = {
        inStock,
        holdingAll,
        holdingMine,
        total: inStock + holdingAll
      };
    }
    return map;
  }, [weaponStock, weaponLogs, currentUser.id]);

  const totalAllStock = (summaryByWeapon.wrench?.inStock || 0) + (summaryByWeapon.machete?.inStock || 0);
  const totalAllHolding = (summaryByWeapon.wrench?.holdingAll || 0) + (summaryByWeapon.machete?.holdingAll || 0);

  return (
    <div className="weapons-page-wrap">
      <section className="panel weapon-unified-panel">
        <div className="contrib-header weapon-unified-head">
          <div className="contrib-title">
            <span className="title-accent-bar" />
            <div>
              <h2>{isStaff ? 'Kho Vũ Khí Gang' : 'Vũ Khí Của Tôi'}</h2>
              <p className="weapon-sub-desc">
                {isStaff
                  ? `Tổng tồn kho: ${money(totalAllStock)} · Đang cấp phát: ${money(totalAllHolding)}`
                  : 'Số lượng vũ khí bạn đang được cấp phát trên hệ thống'}
              </p>
            </div>
          </div>

          {isStaff && (
            <div className="weapon-card-btns">
              <button
                type="button"
                className="btn btn-outline btn-add-report"
                onClick={() => setShowStockModal(true)}
              >
                <Package size={15} /> Chỉnh Kho
              </button>
              <button
                type="button"
                className="btn btn-primary btn-add-report"
                onClick={() => setIssueModalWeapon('wrench')}
              >
                <Plus size={16} /> Cấp Phát Vũ Khí
              </button>
            </div>
          )}
        </div>

        <div className="weapon-unified-grid">
          {WEAPONS.map(w => {
            const st = summaryByWeapon[w.key];
            return (
              <div key={w.key} className="weapon-slot-item">
                <div className="weapon-slot-left">
                  <div className="weapon-icon-box">
                    <WeaponIcon type={w.key} variant="card" />
                  </div>
                  <div>
                    <span className="eyebrow">{w.enName.toUpperCase()}</span>
                    <h3>{w.name}</h3>
                  </div>
                </div>

                {isStaff ? (
                  <div className="weapon-slot-stats">
                    <div className="weapon-metric-box">
                      <small>Tồn Kho</small>
                      <strong>{money(st.inStock)}</strong>
                    </div>
                    <div className="weapon-metric-box">
                      <small>Đang Cấp</small>
                      <strong className="gold-text">{money(st.holdingAll)}</strong>
                    </div>
                    <div className="weapon-metric-box">
                      <small>Tổng Cộng</small>
                      <strong className="green-text">{money(st.total)}</strong>
                    </div>
                  </div>
                ) : (
                  <div className="weapon-slot-stats single">
                    <div className="weapon-metric-box">
                      <small>Đang Giữ</small>
                      <strong className="gold-text">{money(st.holdingMine)} cây</strong>
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </section>

      <section className="panel contrib-panel">
        <div className="contrib-header">
          <div className="contrib-title">
            <span className="title-accent-bar" />
            <h2>{isStaff ? 'Danh Sách Cấp Phát Vũ Khí' : 'Lịch Sử Vũ Khí Của Tôi'}</h2>
          </div>

          <div className="contrib-controls">
            <div className="rank-metric-tabs">
              {[
                ['all', 'Tất cả'],
                ['wrench', 'Cờ Lê'],
                ['machete', 'Machete']
              ].map(([k, label]) => (
                <button
                  key={k}
                  type="button"
                  className={'metric-tab ' + (weaponFilter === k ? 'active' : '')}
                  onClick={() => setWeaponFilter(k)}
                >
                  {label}
                </button>
              ))}
            </div>

            <div className="ctrl-select-wrap">
              <select value={statusFilter} onChange={e => setStatusFilter(e.target.value)}>
                <option value="all">Tất cả trạng thái</option>
                <option value="Holding">Đang giữ</option>
                <option value="Returned">Đã thu hồi</option>
                <option value="Lost">Bị mất / Rớt</option>
              </select>
              <ChevronDown size={15} />
            </div>

            <div className="ctrl-search">
              <Search size={15} />
              <input
                placeholder={isStaff ? 'Tìm Mã Momo, Tên IG, Người cấp...' : 'Tìm trong lịch sử...'}
                value={query}
                onChange={e => setQuery(e.target.value)}
              />
            </div>
          </div>
        </div>

        <div className="table-scroll">
          <table className="contrib-table">
            <thead>
              <tr>
                <th className="col-idx">#</th>
                <th>Mã Momo</th>
                <th>Thành Viên</th>
                <th>Loại Vũ Khí</th>
                <th className="col-center">Số Lượng</th>
                <th className="col-center">Trạng Thái</th>
                <th>Người Cấp</th>
                <th>Thời Gian</th>
                <th>Ghi Chú</th>
                {isStaff && <th className="col-center">Thao Tác</th>}
              </tr>
            </thead>
            <tbody>
              {pageRows.length === 0 ? (
                <tr>
                  <td colSpan={isStaff ? 10 : 9} className="empty">
                    Chưa có bản ghi cấp phát vũ khí nào.
                  </td>
                </tr>
              ) : (
                pageRows.map((log, idx) => {
                  const weaponObj = WEAPONS.find(w => w.key === log.weaponKey) || WEAPONS[0];
                  const isAdminIssuer = ADMIN_ISSUERS.includes(log.issuedBy);
                  return (
                    <tr key={log.id}>
                      <td className="col-idx">{startIdx + idx + 1}</td>
                      <td><b className="ig-code">{log.igId}</b></td>
                      <td>
                        <div className="ig-cell">
                          <PlayerAvatar name={log.igName} seed={log.igId} />
                          <b>{log.igName}</b>
                        </div>
                      </td>
                      <td>
                        <span className={'user-weapon-pill icon-only ' + weaponObj.key} title={weaponObj.name}>
                          <WeaponIcon type={weaponObj.key} variant="inline" />
                        </span>
                      </td>
                      <td className="col-center"><b className="total-qty">{money(log.qty)}</b></td>
                      <td className="col-center">
                        <span
                          className={
                            'status ' +
                            (log.status === 'Holding'
                              ? 'approved'
                              : log.status === 'Lost'
                                ? 'rejected'
                                : 'pending')
                          }
                        >
                          {log.status === 'Holding'
                            ? 'Đang giữ'
                            : log.status === 'Lost'
                              ? 'Bị mất'
                              : 'Đã thu hồi'}
                        </span>
                      </td>
                      <td>
                        <span className={'issuer-badge ' + (isAdminIssuer ? 'admin' : 'manager')}>
                          {isAdminIssuer ? <Crown size={12} /> : <Shield size={12} />}
                          <b>{log.issuedBy || 'Quản Lý'}</b>
                        </span>
                      </td>
                      <td className="time-cell">{log.date}</td>
                      <td className="time-cell">{log.note || '—'}</td>
                      {isStaff && (
                        <td className="col-center">
                          <div className="row-actions centered">
                            {log.status === 'Holding' && (
                              <>
                                <button
                                  type="button"
                                  className="action-btn edit-gold"
                                  title="Thu hồi về kho"
                                  onClick={() => changeWeaponStatus(log.id, 'Returned')}
                                >
                                  <RotateCcw size={14} />
                                </button>
                                <button
                                  type="button"
                                  className="action-btn danger-red"
                                  title="Đánh dấu bị mất / rớt"
                                  onClick={() => changeWeaponStatus(log.id, 'Lost')}
                                >
                                  <AlertTriangle size={14} />
                                </button>
                              </>
                            )}
                            {isAdmin && (
                              <button
                                type="button"
                                className="action-btn danger-red"
                                title="Xóa bản ghi (Chỉ Admin)"
                                onClick={() => removeWeaponLog(log.id)}
                              >
                                <Trash2 size={14} />
                              </button>
                            )}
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
          label="bản ghi"
        />
      </section>

      {issueModalWeapon && (
        <IssueWeaponModal
          defaultWeapon={issueModalWeapon}
          users={users}
          currentUser={currentUser}
          isAdmin={isAdmin}
          weaponStock={weaponStock}
          onClose={() => setIssueModalWeapon('')}
          onSave={payload => {
            issueWeapon(payload);
            setIssueModalWeapon('');
          }}
          onWarn={notify}
        />
      )}

      {showStockModal && (
        <StockModal
          stock={weaponStock}
          onClose={() => setShowStockModal(false)}
          onSave={nextStock => {
            updateWeaponStock(nextStock);
            setShowStockModal(false);
          }}
        />
      )}
    </div>
  );
}

function IssueWeaponModal({
  defaultWeapon,
  users,
  currentUser,
  isAdmin,
  weaponStock,
  onClose,
  onSave,
  onWarn
}) {
  const recipientOptions = useMemo(() => {
    const nonAdmins = users.filter(u => u.role !== 'Admin');
    return nonAdmins.length > 0 ? nonAdmins : users;
  }, [users]);

  const managerOptions = useMemo(
    () => users.filter(u => u.role === 'Manager'),
    [users]
  );

  const [weaponKey, setWeaponKey] = useState(defaultWeapon || 'wrench');
  const [issuerType, setIssuerType] = useState(() => (isAdmin ? 'admin' : 'manager'));
  const [adminIssuer, setAdminIssuer] = useState(ADMIN_ISSUERS[0]);
  const [managerIssuer, setManagerIssuer] = useState(() => {
    if (!isAdmin && currentUser?.igName) return currentUser.igName;
    return managerOptions[0]?.igName || '';
  });
  const [selectedUserId, setSelectedUserId] = useState(() => String(recipientOptions[0]?.id || ''));
  const [qty, setQty] = useState(1);
  const [note, setNote] = useState('');

  const chosenMember = users.find(u => String(u.id) === String(selectedUserId));

  const handleSubmit = e => {
    e.preventDefault();
    if (!chosenMember) {
      onWarn?.('Vui lòng chọn người nhận vũ khí.');
      return;
    }
    const issuedByName =
      issuerType === 'admin'
        ? adminIssuer
        : (managerIssuer || (!isAdmin ? currentUser?.igName : '') || '').trim();

    if (!issuedByName) {
      onWarn?.('Chưa có tài khoản Quản Lý nào để chọn người cấp.');
      return;
    }

    const numQty = Math.max(1, Number(qty) || 1);

    onSave({
      id: Date.now(),
      userId: chosenMember.id,
      igName: chosenMember.igName,
      igId: chosenMember.igId,
      weaponKey,
      qty: numQty,
      status: 'Holding',
      issuedBy: issuedByName,
      date: formatNowVN(),
      note: note.trim()
    });
  };

  return (
    <div className="modal-backdrop" onMouseDown={e => e.target === e.currentTarget && onClose()}>
      <form className="modal compact" onSubmit={handleSubmit}>
        <div className="modal-head">
          <div>
            <span className="eyebrow">ARMORY MANAGEMENT</span>
            <h2>Cấp Phát Vũ Khí</h2>
          </div>
          <button type="button" className="icon-btn" onClick={onClose}>
            <X size={18} />
          </button>
        </div>

        <p className="modal-desc">
          Chọn loại vũ khí, người cấp (Admin hoặc Quản Lý) và người nhận từ kho của Gang.
        </p>

        <label className="field-label">Chọn vũ khí</label>
        <div className="role-choice-grid">
          {WEAPONS.map(w => (
            <button
              key={w.key}
              type="button"
              className={'role-choice-card ' + (weaponKey === w.key ? 'selected manager' : '')}
              onClick={() => setWeaponKey(w.key)}
            >
              <span className="weapon-picker-thumb">
                <WeaponIcon type={w.key} variant="picker" />
              </span>
              <div>
                <b>{w.name}</b>
                <small>Tồn kho: {money(weaponStock?.[w.key] || 0)}</small>
              </div>
              {weaponKey === w.key && <span className="role-check"><Check size={11} /></span>}
            </button>
          ))}
        </div>

        <div className="issuer-head-row">
          <label className="field-label" style={{ margin: 0 }}>Người cấp</label>
          <div className="rank-metric-tabs issuer-type-tabs">
            <button
              type="button"
              className={'metric-tab ' + (issuerType === 'admin' ? 'active' : '')}
              onClick={() => setIssuerType('admin')}
            >
              👑 Admin cấp
            </button>
            <button
              type="button"
              className={'metric-tab ' + (issuerType === 'manager' ? 'active' : '')}
              onClick={() => {
                setIssuerType('manager');
                if (!managerIssuer && managerOptions[0]?.igName) {
                  setManagerIssuer(managerOptions[0].igName);
                }
              }}
            >
              🛡️ Quản Lý cấp
            </button>
          </div>
        </div>

        {issuerType === 'admin' ? (
          <div className="admin-issuer-grid">
            {ADMIN_ISSUERS.map(name => {
              const active = adminIssuer === name;
              return (
                <button
                  key={name}
                  type="button"
                  className={'admin-issuer-card ' + (active ? 'selected' : '')}
                  onClick={() => setAdminIssuer(name)}
                >
                  {active && (
                    <span className="role-check">
                      <Check size={11} />
                    </span>
                  )}
                  <Crown size={15} />
                  <b>{name}</b>
                </button>
              );
            })}
          </div>
        ) : managerOptions.length === 0 ? (
          <div className="empty-manager-note">
            Chưa có tài khoản vai trò Quản Lý nào trong hệ thống.
          </div>
        ) : managerOptions.length <= 4 ? (
          <div className="role-choice-grid" style={{ marginBottom: 14 }}>
            {managerOptions.map(mgr => {
              const active = managerIssuer === mgr.igName;
              return (
                <button
                  key={mgr.id}
                  type="button"
                  className={'role-choice-card ' + (active ? 'selected manager' : '')}
                  onClick={() => setManagerIssuer(mgr.igName)}
                >
                  <Shield size={16} />
                  <div>
                    <b>{mgr.igName}</b>
                    <small>Quản Lý · Momo: {mgr.igId}</small>
                  </div>
                  {active && (
                    <span className="role-check">
                      <Check size={11} />
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        ) : (
          <select
            className="text-input"
            style={{ marginBottom: 14 }}
            value={managerIssuer}
            onChange={e => setManagerIssuer(e.target.value)}
          >
            {managerOptions.map(mgr => (
              <option key={mgr.id} value={mgr.igName}>
                Momo: {mgr.igId} — {mgr.igName} (Quản Lý)
              </option>
            ))}
          </select>
        )}

        <label className="field-label">Người nhận</label>
        <select
          className="text-input"
          value={selectedUserId}
          onChange={e => setSelectedUserId(e.target.value)}
        >
          {recipientOptions.map(u => (
            <option key={u.id} value={u.id}>
              Momo: {u.igId} — {u.igName} ({formatRoleLabel(u.role)})
            </option>
          ))}
        </select>

        <label className="field-label">Số lượng cấp</label>
        <div className="stepper-control large" style={{ maxWidth: '100%' }}>
          <button type="button" onClick={() => setQty(q => Math.max(1, (Number(q) || 1) - 1))}>
            <Minus size={15} />
          </button>
          <input
            type="number"
            min="1"
            value={qty}
            onChange={e => setQty(e.target.value)}
          />
          <button type="button" onClick={() => setQty(q => (Number(q) || 0) + 1)}>
            <Plus size={15} />
          </button>
        </div>

        <label className="field-label">Ghi chú (không bắt buộc)</label>
        <input
          className="text-input"
          value={note}
          onChange={e => setNote(e.target.value)}
          placeholder="Ví dụ: Cấp đi chiếm đóng / tuần tra..."
        />

        <div className="modal-actions">
          <button type="button" className="btn btn-outline" onClick={onClose}>
            Hủy
          </button>
          <button className="btn btn-primary">
            <Check size={16} /> Xác nhận cấp phát
          </button>
        </div>
      </form>
    </div>
  );
}

function StockModal({ stock, onClose, onSave }) {
  const [wrench, setWrench] = useState(stock?.wrench ?? 0);
  const [machete, setMachete] = useState(stock?.machete ?? 0);

  const handleSubmit = e => {
    e.preventDefault();
    onSave({
      wrench: Math.max(0, Number(wrench) || 0),
      machete: Math.max(0, Number(machete) || 0)
    });
  };

  return (
    <div className="modal-backdrop" onMouseDown={e => e.target === e.currentTarget && onClose()}>
      <form className="modal compact" onSubmit={handleSubmit}>
        <div className="modal-head">
          <div>
            <span className="eyebrow">WEAPON STOCK</span>
            <h2>Cập Nhật Tồn Kho Vũ Khí</h2>
          </div>
          <button type="button" className="icon-btn" onClick={onClose}>
            <X size={18} />
          </button>
        </div>

        <p className="modal-desc">Nhập số lượng vũ khí hiện đang có sẵn trong kho Gang.</p>

        <label className="field-label">Số lượng Cờ Lê trong kho</label>
        <input
          className="text-input"
          type="number"
          min="0"
          value={wrench}
          onChange={e => setWrench(e.target.value)}
        />

        <label className="field-label">Số lượng Machete trong kho</label>
        <input
          className="text-input"
          type="number"
          min="0"
          value={machete}
          onChange={e => setMachete(e.target.value)}
        />

        <div className="modal-actions">
          <button type="button" className="btn btn-outline" onClick={onClose}>
            Hủy
          </button>
          <button className="btn btn-primary">
            <Check size={16} /> Lưu tồn kho
          </button>
        </div>
      </form>
    </div>
  );
}
