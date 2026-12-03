import React, { useEffect, useState } from 'react';
import {
  CalendarDays,
  Check,
  Crown,
  Eye,
  EyeOff,
  KeyRound,
  LockKeyhole,
  Plus,
  Save,
  Shield,
  Sparkles,
  Trash2,
  UserRound
} from 'lucide-react';
import { PlayerAvatar } from '../components/ui/PlayerAvatar';
import { WeaponIcon } from '../components/ui/WeaponIcon';
import { formatRoleLabel } from '../data/navigation';
import { USER_WEAPON_OPTIONS, normalizeUserWeapons } from '../data/weapons';
import { money } from '../utils/formatters';
import { useApp } from '../hooks/useApp';

export function ProfilePage() {
  const {
    currentUser,
    myReports,
    myTotalCash,
    myTotalResourceUnits,
    updateSelfIgName,
    updateSelfPassword,
    toggleSelfWeapon,
    notify
  } = useApp();

  const [igNameInput, setIgNameInput] = useState(currentUser.igName || '');
  const [curPass, setCurPass] = useState('');
  const [newPass, setNewPass] = useState('');
  const [confirmPass, setConfirmPass] = useState('');
  const [showCurPass, setShowCurPass] = useState(false);
  const [showNewPass, setShowNewPass] = useState(false);

  useEffect(() => {
    setIgNameInput(currentUser.igName || '');
  }, [currentUser.igName]);

  const userWeapons = normalizeUserWeapons(currentUser);
  const weaponMap = new Map(userWeapons.map(w => [w.key, w]));

  const handleSaveName = e => {
    e.preventDefault();
    updateSelfIgName(igNameInput);
  };

  const handleChangePassword = e => {
    e.preventDefault();
    if (!curPass || !newPass) {
      notify('Vui lòng nhập đầy đủ mật khẩu hiện tại và mật khẩu mới.');
      return;
    }
    if (newPass !== confirmPass) {
      notify('Mật khẩu xác nhận không khớp với mật khẩu mới.');
      return;
    }
    const ok = updateSelfPassword(curPass, newPass);
    if (ok) {
      setCurPass('');
      setNewPass('');
      setConfirmPass('');
    }
  };

  const RoleIcon =
    currentUser.role === 'Admin'
      ? Crown
      : currentUser.role === 'Manager'
        ? Shield
        : UserRound;

  return (
    <div className="profile-v2-wrap">
      {/* HERO IDENTITY BANNER */}
      <section className="panel profile-v2-hero">
        <div className="profile-v2-identity">
          <div className="profile-avatar-ring">
            <PlayerAvatar name={currentUser.igName} seed={currentUser.igId} size={74} />
            <span className="profile-online-dot" title="Đang hoạt động" />
          </div>

          <div className="profile-v2-title">
            <span className="eyebrow">PERSONAL DOSSIER · HỒ SƠ THÀNH VIÊN</span>
            <h2>{currentUser.igName}</h2>
            <div className="profile-v2-badges">
              <span className={'role-pill ' + currentUser.role.toLowerCase()}>
                <RoleIcon size={12} /> {formatRoleLabel(currentUser.role)}
              </span>
              <span className="status approved">Đang hoạt động</span>
              <span className="profile-joined-pill">
                <CalendarDays size={12} /> Tham gia: {currentUser.created}
              </span>
            </div>
          </div>
        </div>

        <div className="profile-hero-stats">
          <div className="profile-mini-stat gold">
            <small>MÃ MOMO</small>
            <strong>#{currentUser.igId}</strong>
            <span><LockKeyhole size={10} /> Đã khóa cố định</span>
          </div>
          <div className="profile-mini-stat">
            <small>TÀI NGUYÊN ĐÃ NỘP</small>
            <strong>{money(myTotalResourceUnits)}</strong>
            <span>{myReports.length} lần báo cáo</span>
          </div>
          <div className="profile-mini-stat">
            <small>TIỀN IG ĐÓNG GÓP</small>
            <strong className="gold-text">$ {money(myTotalCash)}</strong>
            <span>Tích lũy cá nhân</span>
          </div>
        </div>
      </section>

      {/* PERSONAL WEAPONS ARMORY SHOWCASE */}
      <section className="panel profile-weapons-panel">
        <div className="contrib-header profile-section-head">
          <div className="contrib-title">
            <span className="title-accent-bar" />
            <div>
              <h2>Vũ Khí Cá Nhân</h2>
              <p className="weapon-sub-desc">
                Bấm thêm vũ khí bạn đã có sẵn hoặc xóa vũ khí tự cấp. Riêng vũ khí được Gang cấp phát sẽ khóa bảo vệ, không thể tự xóa.
              </p>
            </div>
          </div>
          <span className="profile-armed-count">
            <Sparkles size={13} /> Đang sở hữu: <b>{userWeapons.length}/3</b>
          </span>
        </div>

        <div className="profile-weapon-grid">
          {USER_WEAPON_OPTIONS.map(opt => {
            const owned = weaponMap.get(opt.key);
            const isIssued = owned?.source === 'issued';
            const isOwned = Boolean(owned);

            return (
              <div
                key={opt.key}
                className={
                  'profile-weapon-card ' +
                  (isIssued
                    ? 'is-issued'
                    : isOwned
                      ? 'is-owned ' + opt.key
                      : 'is-empty')
                }
              >
                <div className="pw-card-top">
                  {isIssued ? (
                    <span className="pw-status-badge issued">
                      <LockKeyhole size={11} />
                      {owned.issuer ? `${owned.issuer} cấp` : 'Được Gang cấp'}
                    </span>
                  ) : isOwned ? (
                    <span className="pw-status-badge owned">
                      <Check size={11} />
                      {opt.key === 'unarmed' ? 'Đang kích hoạt' : 'Đang có · Tự cấp'}
                    </span>
                  ) : (
                    <span className="pw-status-badge empty">Chưa sở hữu</span>
                  )}
                </div>

                <div className="pw-stage" title={opt.name}>
                  <WeaponIcon type={opt.key} variant="card" />
                </div>

                <div className="pw-card-foot">
                  {isIssued ? (
                    <button
                      type="button"
                      disabled
                      className="pw-btn locked"
                      title="Vũ khí được Gang cấp phát không thể tự xóa"
                    >
                      <LockKeyhole size={13} /> Vũ khí được cấp · Đã khóa
                    </button>
                  ) : isOwned ? (
                    <button
                      type="button"
                      className="pw-btn remove"
                      onClick={() => toggleSelfWeapon(opt.key)}
                    >
                      <Trash2 size={13} /> Xóa khỏi hồ sơ
                    </button>
                  ) : (
                    <button
                      type="button"
                      className="pw-btn add"
                      onClick={() => toggleSelfWeapon(opt.key)}
                    >
                      <Plus size={14} /> Thêm vũ khí đã có
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* PROFILE EDIT & PASSWORD CHANGE FORMS */}
      <div className="profile-forms-grid">
        <form className="panel profile-form-card" onSubmit={handleSaveName}>
          <div className="contrib-title" style={{ marginBottom: 14 }}>
            <span className="title-accent-bar" />
            <div>
              <h2>Thông Tin Tài Khoản</h2>
              <p className="weapon-sub-desc">Chỉnh sửa Tên IG nhân vật. Mã Momo đăng nhập được khóa cố định.</p>
            </div>
          </div>

          <label className="field-label">Mã Momo (Tài khoản đăng nhập)</label>
          <div className="locked-input-box">
            <LockKeyhole size={15} />
            <input value={currentUser.igId} readOnly disabled />
            <span className="locked-pill">Đã khóa</span>
          </div>

          <label className="field-label">Tên IG (Tên nhân vật trong game)</label>
          <div className="profile-input-box">
            <UserRound size={15} />
            <input
              required
              value={igNameInput}
              onChange={e => setIgNameInput(e.target.value)}
              placeholder="Nhập Tên IG mới..."
            />
          </div>

          <div className="profile-form-actions">
            <button type="submit" className="btn btn-primary">
              <Save size={15} /> Lưu Tên IG
            </button>
          </div>
        </form>

        <form className="panel profile-form-card" onSubmit={handleChangePassword}>
          <div className="contrib-title" style={{ marginBottom: 14 }}>
            <span className="title-accent-bar" />
            <div>
              <h2>Đổi Mật Khẩu</h2>
              <p className="weapon-sub-desc">Cập nhật mật khẩu bảo mật cho tài khoản của bạn.</p>
            </div>
          </div>

          <label className="field-label">Mật khẩu hiện tại</label>
          <div className="profile-input-box">
            <KeyRound size={15} />
            <input
              type={showCurPass ? 'text' : 'password'}
              required
              value={curPass}
              onChange={e => setCurPass(e.target.value)}
              placeholder="Nhập mật khẩu đang sử dụng..."
            />
            <button
              type="button"
              className="pass-eye-btn"
              onClick={() => setShowCurPass(v => !v)}
            >
              {showCurPass ? <EyeOff size={15} /> : <Eye size={15} />}
            </button>
          </div>

          <div className="profile-pass-two-cols">
            <div>
              <label className="field-label">Mật khẩu mới</label>
              <div className="profile-input-box">
                <KeyRound size={15} />
                <input
                  type={showNewPass ? 'text' : 'password'}
                  required
                  value={newPass}
                  onChange={e => setNewPass(e.target.value)}
                  placeholder="Mật khẩu mới..."
                />
                <button
                  type="button"
                  className="pass-eye-btn"
                  onClick={() => setShowNewPass(v => !v)}
                >
                  {showNewPass ? <EyeOff size={15} /> : <Eye size={15} />}
                </button>
              </div>
            </div>

            <div>
              <label className="field-label">Xác nhận mật khẩu mới</label>
              <div className="profile-input-box">
                <KeyRound size={15} />
                <input
                  type={showNewPass ? 'text' : 'password'}
                  required
                  value={confirmPass}
                  onChange={e => setConfirmPass(e.target.value)}
                  placeholder="Nhập lại mật khẩu mới..."
                />
              </div>
            </div>
          </div>

          <div className="profile-form-actions">
            <button type="submit" className="btn btn-primary">
              <Check size={15} /> Cập nhật mật khẩu
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
