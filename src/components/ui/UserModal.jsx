import React, { useMemo, useState } from 'react';
import {
  Check,
  Crown,
  Eye,
  EyeOff,
  Hand,
  PackageCheck,
  Shield,
  UserCheck,
  UserRound,
  X
} from 'lucide-react';
import {
  ADMIN_ISSUERS,
  USER_WEAPON_OPTIONS,
  normalizeUserWeapon
} from '../../data/weapons';
import { WeaponIcon } from './WeaponIcon';

  export function UserModal({
    initial,
    users = [],
    currentUser = null,
    isAdmin = false,
    onClose,
    onSave,
    onWarn
  }) {
    const managerOptions = useMemo(
      () => users.filter(u => u.role === 'Manager'),
      [users]
    );

    const initialWeapon = normalizeUserWeapon(initial?.weapon);
    const initialSource =
      initialWeapon === 'unarmed' ? 'self' : initial?.weaponSource || 'self';
    const initialIssuer = String(initial?.weaponIssuer || '').trim();
    const initialIsManagerIssuer =
      initialIssuer && !ADMIN_ISSUERS.includes(initialIssuer);

    const [form, setForm] = useState(() => ({
      igId: initial?.igId || '',
      igName: initial?.igName || '',
      password: '',
      role: initial?.role || 'User',
      weapon: initialWeapon,
      weaponSource: initialSource,
      status: initial?.status || 'Active'
    }));

    const [issuerType, setIssuerType] = useState(() =>
      initialIsManagerIssuer ? 'manager' : isAdmin ? 'admin' : 'manager'
    );
    const [adminIssuer, setAdminIssuer] = useState(() =>
      ADMIN_ISSUERS.includes(initialIssuer) ? initialIssuer : ADMIN_ISSUERS[0]
    );
    const [managerIssuer, setManagerIssuer] = useState(() => {
      if (initialIsManagerIssuer) return initialIssuer;
      if (!isAdmin && currentUser?.igName) return currentUser.igName;
      return managerOptions[0]?.igName || '';
    });
    const [showPass, setShowPass] = useState(false);

    const set = (k, v) => setForm(f => ({ ...f, [k]: v }));

    const isEditingAdmin = initial?.role === 'Admin';
    const hasArmedWeapon = form.weapon === 'wrench' || form.weapon === 'machete';

    const handleSubmit = e => {
      e.preventDefault();
      const cleanMomo = String(form.igId || '').trim();
      const cleanName = String(form.igName || '').trim();
      const safeRole = isAdmin
        ? isEditingAdmin
          ? 'Admin'
          : form.role === 'Manager'
            ? 'Manager'
            : 'User'
        : initial
          ? initial.role
          : 'User';

      const safeWeapon = normalizeUserWeapon(form.weapon);
      let safeSource = '';
      let safeIssuer = '';

      if (safeWeapon !== 'unarmed') {
        safeSource = form.weaponSource === 'issued' ? 'issued' : 'self';
        if (safeSource === 'issued') {
          safeIssuer =
            issuerType === 'admin'
              ? adminIssuer
              : String(managerIssuer || (!isAdmin ? currentUser?.igName : '') || '').trim();

          if (!safeIssuer) {
            onWarn?.('Vui lòng chọn người cấp vũ khí (Admin hoặc Quản Lý).');
            return;
          }
        }
      }

      onSave({
        ...form,
        role: safeRole,
        weapon: safeWeapon,
        weaponSource: safeSource,
        weaponIssuer: safeIssuer,
        igName: cleanName,
        igId: cleanMomo,
        username: cleanMomo
      });
    };

    return (
      <div className="modal-backdrop" onMouseDown={e => e.target === e.currentTarget && onClose()}>
        <form className="modal compact" onSubmit={handleSubmit}>
          <div className="modal-head">
            <div>
              <span className="eyebrow">ACCOUNT MANAGEMENT</span>
              <h2>{initial ? 'Cập Nhật Tài Khoản' : 'Đăng Ký Người Dùng'}</h2>
            </div>
            <button type="button" className="icon-btn" onClick={onClose}>
              <X size={18} />
            </button>
          </div>

          <p className="modal-desc">
            {initial
              ? isAdmin
                ? 'Cập nhật Mã Momo, Tên IG, vai trò, vũ khí hoặc đặt lại mật khẩu.'
                : 'Cập nhật Mã Momo, Tên IG, vũ khí hoặc đặt lại mật khẩu thành viên.'
              : isAdmin
                ? 'Nhập Mã Momo, Tên IG, mật khẩu, chọn vai trò và vũ khí cho thành viên.'
                : 'Nhập Mã Momo, Tên IG, mật khẩu và chọn vũ khí cho Member (User).'}
          </p>

          <label className="field-label">Mã Momo (dùng để đăng nhập)</label>
          <input
            className="text-input"
            required
            value={form.igId}
            onChange={e => set('igId', e.target.value)}
            placeholder="Nhập Mã Momo..."
          />

          <label className="field-label">Tên IG</label>
          <input
            className="text-input"
            required
            value={form.igName}
            onChange={e => set('igName', e.target.value)}
            placeholder="Nhập tên nhân vật trong game..."
          />

          <label className="field-label">
            {initial ? 'Mật khẩu mới (để trống nếu giữ nguyên)' : 'Mật khẩu'}
          </label>
          <div className="input-wrap">
            <input
              type={showPass ? 'text' : 'password'}
              required={!initial}
              value={form.password}
              onChange={e => set('password', e.target.value)}
              placeholder={initial ? 'Nhập mật khẩu mới nếu muốn đổi...' : 'Nhập mật khẩu...'}
              style={{ padding: '10px 0' }}
            />
            <button type="button" onClick={() => setShowPass(v => !v)}>
              {showPass ? <EyeOff size={16} /> : <Eye size={16} />}
            </button>
          </div>

          {isAdmin && !isEditingAdmin && (
            <>
              <label className="field-label">Vai trò</label>
              <div className="role-choice-grid">
                <button
                  type="button"
                  className={'role-choice-card ' + (form.role === 'Manager' ? 'selected manager' : '')}
                  onClick={() => set('role', 'Manager')}
                >
                  <Shield size={17} />
                  <div>
                    <b>Quản Lý</b>
                    <small>Quản lý user & vũ khí (không xóa user)</small>
                  </div>
                  {form.role === 'Manager' && <span className="role-check"><Check size={11} /></span>}
                </button>

                <button
                  type="button"
                  className={'role-choice-card ' + (form.role === 'User' ? 'selected user' : '')}
                  onClick={() => set('role', 'User')}
                >
                  <UserRound size={17} />
                  <div>
                    <b>Member (User)</b>
                    <small>Thành viên báo cáo cống hiến</small>
                  </div>
                  {form.role === 'User' && <span className="role-check"><Check size={11} /></span>}
                </button>
              </div>
            </>
          )}

          {!isAdmin && (!initial || initial.role === 'User') && (
            <>
              <label className="field-label">Vai trò</label>
              <div className="role-choice-grid" style={{ gridTemplateColumns: '1fr' }}>
                <div className="role-choice-card selected user" style={{ cursor: 'default' }}>
                  <UserRound size={17} />
                  <div>
                    <b>Member (User)</b>
                    <small>Tài khoản thành viên báo cáo cống hiến</small>
                  </div>
                  <span className="role-check"><Check size={11} /></span>
                </div>
              </div>
            </>
          )}

          <label className="field-label">Vũ khí</label>
          <div className="user-weapon-choice-grid">
            {USER_WEAPON_OPTIONS.map(opt => {
              const isSelected = form.weapon === opt.key;
              return (
                <button
                  key={opt.key}
                  type="button"
                  className={`user-weapon-choice-card ${isSelected ? 'selected ' + opt.key : ''}`}
                  onClick={() => set('weapon', opt.key)}
                >
                  {isSelected && (
                    <span className="role-check">
                      <Check size={11} />
                    </span>
                  )}
                  <div className="user-weapon-choice-icon">
                    {opt.key === 'unarmed' ? (
                      <Hand size={20} />
                    ) : (
                      <WeaponIcon type={opt.key} variant="inline" />
                    )}
                  </div>
                  <b>{opt.name}</b>
                </button>
              );
            })}
          </div>

          {hasArmedWeapon && (
            <div className="weapon-origin-box">
              <label className="field-label" style={{ marginTop: 0 }}>
                Nguồn vũ khí ({form.weapon === 'machete' ? 'Machete' : 'Cờ Lê'})
              </label>
              <div className="role-choice-grid" style={{ marginBottom: form.weaponSource === 'issued' ? 10 : 0 }}>
                <button
                  type="button"
                  className={'role-choice-card ' + (form.weaponSource === 'self' ? 'selected user' : '')}
                  onClick={() => set('weaponSource', 'self')}
                >
                  <UserCheck size={17} />
                  <div>
                    <b>Tự cấp</b>
                    <small>Thành viên tự trang bị</small>
                  </div>
                  {form.weaponSource === 'self' && (
                    <span className="role-check"><Check size={11} /></span>
                  )}
                </button>

                <button
                  type="button"
                  className={'role-choice-card ' + (form.weaponSource === 'issued' ? 'selected manager' : '')}
                  onClick={() => set('weaponSource', 'issued')}
                >
                  <PackageCheck size={17} />
                  <div>
                    <b>Được cấp</b>
                    <small>Được Gang cấp phát</small>
                  </div>
                  {form.weaponSource === 'issued' && (
                    <span className="role-check"><Check size={11} /></span>
                  )}
                </button>
              </div>

              {form.weaponSource === 'issued' && (
                <>
                  <div className="issuer-head-row" style={{ marginTop: 8 }}>
                    <label className="field-label" style={{ margin: 0 }}>Ai cấp</label>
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
                    <div className="admin-issuer-grid" style={{ marginBottom: 0 }}>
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
                    <div className="empty-manager-note" style={{ marginBottom: 0 }}>
                      Chưa có tài khoản vai trò Quản Lý nào trong hệ thống.
                    </div>
                  ) : managerOptions.length <= 4 ? (
                    <div className="role-choice-grid" style={{ marginBottom: 0 }}>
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
                </>
              )}
            </div>
          )}

          {initial && (
            <>
              <label className="field-label">Trạng thái</label>
              <select className="text-input" value={form.status} onChange={e => set('status', e.target.value)}>
                <option value="Active">Đang hoạt động</option>
                <option value="Locked">Khóa tài khoản</option>
              </select>
            </>
          )}

          <div className="modal-actions">
            <button type="button" className="btn btn-outline" onClick={onClose}>
              Hủy
            </button>
            <button className="btn btn-primary">
              <Check size={16} /> {initial ? 'Lưu thay đổi' : 'Tạo tài khoản'}
            </button>
          </div>
        </form>
      </div>
    );
  }
