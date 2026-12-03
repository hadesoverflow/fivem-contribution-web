import React, { useState } from 'react';
import { Check, Eye, EyeOff, Hand, Shield, UserRound, X } from 'lucide-react';
import { USER_WEAPON_OPTIONS, normalizeUserWeapon } from '../../data/weapons';
import { WeaponIcon } from './WeaponIcon';

export function UserModal({ initial, isAdmin = false, onClose, onSave }) {
  const [form, setForm] = useState(() => ({
    igId: initial?.igId || '',
    igName: initial?.igName || '',
    password: '',
    role: initial?.role || 'User',
    weapon: normalizeUserWeapon(initial?.weapon),
    status: initial?.status || 'Active'
  }));
  const [showPass, setShowPass] = useState(false);

  const set = (k, v) => setForm(f => ({ ...f, [k]: v }));

  const isEditingAdmin = initial?.role === 'Admin';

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

    onSave({
      ...form,
      role: safeRole,
      weapon: normalizeUserWeapon(form.weapon),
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
