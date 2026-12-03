import React, { useMemo, useState } from 'react';
import {
  Check,
  Crown,
  Eye,
  EyeOff,
  PackageCheck,
  Shield,
  UserCheck,
  UserRound,
  X
} from 'lucide-react';
import {
  ADMIN_ISSUERS,
  USER_WEAPON_OPTIONS,
  formatUserWeaponLabel,
  normalizeUserWeapons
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

  const defaultManagerName = !isAdmin && currentUser?.igName
    ? currentUser.igName
    : managerOptions[0]?.igName || '';

  const buildInitialWeaponMap = () => {
    const existing = normalizeUserWeapons(initial);
    const map = {};
    for (const item of existing) {
      if (item.key === 'unarmed') {
        map.unarmed = { active: true };
      } else {
        const iss = String(item.issuer || '').trim();
        const isMgr = Boolean(iss && !ADMIN_ISSUERS.includes(iss));
        map[item.key] = {
          source: item.source === 'issued' ? 'issued' : 'self',
          issuerType: isMgr ? 'manager' : isAdmin ? 'admin' : 'manager',
          adminIssuer: ADMIN_ISSUERS.includes(iss) ? iss : ADMIN_ISSUERS[0],
          managerIssuer: isMgr ? iss : defaultManagerName
        };
      }
    }
    if (Object.keys(map).length === 0) {
      map.unarmed = { active: true };
    }
    return map;
  };

  const [form, setForm] = useState(() => ({
    igId: initial?.igId || '',
    igName: initial?.igName || '',
    password: '',
    role: initial?.role || 'User',
    status: initial?.status || 'Active'
  }));

  const [weaponConfigs, setWeaponConfigs] = useState(buildInitialWeaponMap);
  const [showPass, setShowPass] = useState(false);

  const set = (k, v) => setForm(f => ({ ...f, [k]: v }));

  const armedSelectedKeys = ['wrench', 'machete'].filter(k => Boolean(weaponConfigs[k]));
  const isEditingAdmin = initial?.role === 'Admin';

  const toggleWeaponOption = key => {
    setWeaponConfigs(prev => {
      const next = { ...prev };
      if (next[key]) {
        delete next[key];
        if (Object.keys(next).length === 0) {
          next.unarmed = { active: true };
        }
      } else if (key === 'unarmed') {
        next.unarmed = { active: true };
      } else {
        next[key] = {
          source: 'self',
          issuerType: isAdmin ? 'admin' : 'manager',
          adminIssuer: ADMIN_ISSUERS[0],
          managerIssuer: defaultManagerName
        };
      }
      return next;
    });
  };

  const updateWeaponConfig = (key, patch) => {
    setWeaponConfigs(prev => ({
      ...prev,
      [key]: { ...prev[key], ...patch }
    }));
  };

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

    const finalWeapons = [];
    for (const wKey of ['wrench', 'machete', 'unarmed']) {
      const cfg = weaponConfigs[wKey];
      if (!cfg) continue;
      if (wKey === 'unarmed') {
        finalWeapons.push({ key: 'unarmed', source: '', issuer: '' });
        continue;
      }
      const src = cfg.source === 'issued' ? 'issued' : 'self';
      let iss = '';
      if (src === 'issued') {
        iss =
          cfg.issuerType === 'admin'
            ? cfg.adminIssuer
            : String(cfg.managerIssuer || defaultManagerName || '').trim();
        if (!iss) {
          onWarn?.(`Vui lòng chọn người cấp cho ${formatUserWeaponLabel(wKey)}.`);
          return;
        }
      }
      finalWeapons.push({ key: wKey, source: src, issuer: iss });
    }

    if (finalWeapons.length === 0) {
      finalWeapons.push({ key: 'unarmed', source: '', issuer: '' });
    }

    const primary =
      finalWeapons.find(w => w.key !== 'unarmed' && w.source === 'issued') ||
      finalWeapons.find(w => w.key !== 'unarmed') ||
      finalWeapons[0];

    onSave({
      ...form,
      role: safeRole,
      weapons: finalWeapons,
      weapon: primary ? primary.key : 'unarmed',
      weaponSource: primary && primary.key !== 'unarmed' ? primary.source : '',
      weaponIssuer: primary && primary.key !== 'unarmed' ? primary.issuer : '',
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
              ? 'Cập nhật Mã Momo, Tên IG, vai trò, vũ khí (có thể chọn cả 3 loại) hoặc mật khẩu.'
              : 'Cập nhật Mã Momo, Tên IG, vũ khí (có thể chọn cả 3 loại) hoặc mật khẩu thành viên.'
            : isAdmin
              ? 'Nhập Mã Momo, Tên IG, mật khẩu, chọn vai trò và vũ khí (có thể chọn cả 3 loại).'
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

        <label className="field-label">Vũ khí (có thể chọn cả 3 loại)</label>
        <div className="user-weapon-choice-grid">
          {USER_WEAPON_OPTIONS.map(opt => {
            const isSelected = Boolean(weaponConfigs[opt.key]);
            return (
              <button
                key={opt.key}
                type="button"
                title={opt.name}
                className={`user-weapon-choice-card icon-only ${isSelected ? 'selected ' + opt.key : ''}`}
                onClick={() => toggleWeaponOption(opt.key)}
              >
                {isSelected && (
                  <span className="role-check">
                    <Check size={11} />
                  </span>
                )}
                <div className="user-weapon-choice-icon">
                  <WeaponIcon type={opt.key} variant="picker" />
                </div>
              </button>
            );
          })}
        </div>

        {armedSelectedKeys.map(wKey => {
          const cfg = weaponConfigs[wKey];
          return (
            <div key={wKey} className="weapon-origin-box">
              <div className="weapon-origin-head">
                <WeaponIcon type={wKey} variant="inline" />
                <span>Nguồn vũ khí</span>
              </div>

              <div className="role-choice-grid" style={{ marginBottom: cfg.source === 'issued' ? 10 : 0 }}>
                <button
                  type="button"
                  className={'role-choice-card ' + (cfg.source === 'self' ? 'selected user' : '')}
                  onClick={() => updateWeaponConfig(wKey, { source: 'self' })}
                >
                  <UserCheck size={17} />
                  <div>
                    <b>Tự cấp</b>
                    <small>Thành viên tự trang bị</small>
                  </div>
                  {cfg.source === 'self' && (
                    <span className="role-check"><Check size={11} /></span>
                  )}
                </button>

                <button
                  type="button"
                  className={'role-choice-card ' + (cfg.source === 'issued' ? 'selected manager' : '')}
                  onClick={() => updateWeaponConfig(wKey, { source: 'issued' })}
                >
                  <PackageCheck size={17} />
                  <div>
                    <b>Được cấp</b>
                    <small>Được Gang cấp phát</small>
                  </div>
                  {cfg.source === 'issued' && (
                    <span className="role-check"><Check size={11} /></span>
                  )}
                </button>
              </div>

              {cfg.source === 'issued' && (
                <>
                  <div className="issuer-head-row" style={{ marginTop: 8 }}>
                    <label className="field-label" style={{ margin: 0 }}>Ai cấp</label>
                    <div className="rank-metric-tabs issuer-type-tabs">
                      <button
                        type="button"
                        className={'metric-tab ' + (cfg.issuerType === 'admin' ? 'active' : '')}
                        onClick={() => updateWeaponConfig(wKey, { issuerType: 'admin' })}
                      >
                        👑 Admin cấp
                      </button>
                      <button
                        type="button"
                        className={'metric-tab ' + (cfg.issuerType === 'manager' ? 'active' : '')}
                        onClick={() =>
                          updateWeaponConfig(wKey, {
                            issuerType: 'manager',
                            managerIssuer: cfg.managerIssuer || managerOptions[0]?.igName || ''
                          })
                        }
                      >
                        🛡️ Quản Lý cấp
                      </button>
                    </div>
                  </div>

                  {cfg.issuerType === 'admin' ? (
                    <div className="admin-issuer-grid" style={{ marginBottom: 0 }}>
                      {ADMIN_ISSUERS.map(name => {
                        const active = cfg.adminIssuer === name;
                        return (
                          <button
                            key={name}
                            type="button"
                            className={'admin-issuer-card ' + (active ? 'selected' : '')}
                            onClick={() => updateWeaponConfig(wKey, { adminIssuer: name })}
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
                        const active = cfg.managerIssuer === mgr.igName;
                        return (
                          <button
                            key={mgr.id}
                            type="button"
                            className={'role-choice-card ' + (active ? 'selected manager' : '')}
                            onClick={() => updateWeaponConfig(wKey, { managerIssuer: mgr.igName })}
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
                      value={cfg.managerIssuer}
                      onChange={e => updateWeaponConfig(wKey, { managerIssuer: e.target.value })}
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
          );
        })}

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
