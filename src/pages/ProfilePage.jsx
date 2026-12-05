import React, { useEffect, useMemo, useState } from 'react';
import {
  CalendarDays,
  Check,
  Crown,
  Eye,
  EyeOff,
  KeyRound,
  Lock,
  Pencil,
  Plus,
  Shield,
  Swords,
  Trash2,
  Trophy,
  UserRound
} from 'lucide-react';
import { PlayerAvatar } from '../components/ui/PlayerAvatar';
import { WeaponIcon } from '../components/ui/WeaponIcon';
import { formatRoleLabel } from '../data/navigation';
import { USER_WEAPON_OPTIONS, normalizeUserWeapons } from '../data/weapons';
import { computeLeaderboard } from '../services/contributionService';
import { money } from '../utils/formatters';
import { useApp } from '../hooks/useApp';

export function ProfilePage() {
  const {
    users,
    reports,
    currentUser,
    myReports,
    myTotalCash,
    myTotalResourceUnits,
    updateOwnIgName,
    updateOwnPassword,
    toggleOwnWeapon,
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

  const ranked = useMemo(
    () => computeLeaderboard(users, reports, 'score', 'all', 0),
    [users, reports]
  );
  const myRankEntry = ranked.find(r => Number(r.userId) === Number(currentUser.id));

  const userWeapons = useMemo(
    () => normalizeUserWeapons(currentUser),
    [currentUser]
  );
  const weaponMap = useMemo(
    () => new Map(userWeapons.map(w => [w.key, w])),
    [userWeapons]
  );

  const handleSaveName = e => {
    e.preventDefault();
    updateOwnIgName(igNameInput);
  };

  const handleSavePassword = e => {
    e.preventDefault();
    if (!curPass) {
      notify('Vui lòng nhập mật khẩu hiện tại.');
      return;
    }
    if (newPass !== confirmPass) {
      notify('Mật khẩu xác nhận không trùng khớp.');
      return;
    }
    const ok = updateOwnPassword(curPass, newPass);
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
      <section className="panel profile-hero-card">
        <div className="profile-hero-left">
          <div className="profile-avatar-halo">
            <PlayerAvatar name={currentUser.igName} seed={currentUser.igId} size={74} />
            <span className="profile-online-badge" title="Đang hoạt động" />
          </div>

          <div className="profile-identity">
            <div className="eyebrow">HỒ SƠ THÀNH VIÊN · DAWA GANG</div>
            <h2>{currentUser.igName}</h2>
            <div className="profile-badges-row">
              <span className={'role-pill ' + currentUser.role.toLowerCase()}>
                <RoleIcon size={12} /> {formatRoleLabel(currentUser.role)}
              </span>
              <span className="profile-momo-badge">
                <Lock size={11} /> Mã Momo: <b>{currentUser.igId}</b>
              </span>
              <span className="profile-date-badge">
                <CalendarDays size={12} /> Gia nhập: {currentUser.created}
              </span>
            </div>
          </div>
        </div>

        <div className="profile-hero-stats">
          <div className="profile-kpi-box highlight">
            <small><Trophy size={11} /> Hạng KPI</small>
            <strong>{myRankEntry ? `#${myRankEntry.rank}` : '—'}</strong>
          </div>
          <div className="profile-kpi-box">
            <small>Tổng Tài Nguyên</small>
            <strong>{money(myTotalResourceUnits)}</strong>
          </div>
          <div className="profile-kpi-box">
            <small>Tổng Tiền IG</small>
            <strong className="gold-text">$ {money(myTotalCash)}</strong>
          </div>
          <div className="profile-kpi-box">
            <small>Lần Cống Hiến</small>
            <strong className="green-text">{myReports.length}</strong>
          </div>
        </div>
      </section>

      <section className="panel profile-armory-panel">
        <div className="contrib-header" style={{ marginBottom: 14 }}>
          <div className="contrib-title">
            <span className="title-accent-bar" />
            <div>
              <h2 style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <Swords size={18} style={{ color: '#f5c458' }} />
                Vũ Khí Cá Nhân
              </h2>
              <p className="weapon-sub-desc">
                Bạn có thể tự cập nhật thêm vũ khí đã có hoặc gỡ bỏ. Riêng vũ khí do Gang cấp phát được khóa bảo vệ không thể xóa.
              </p>
            </div>
          </div>
        </div>

        <div className="profile-weapon-grid">
          {USER_WEAPON_OPTIONS.map(opt => {
            const owned = weaponMap.get(opt.key);
            const isIssued = Boolean(owned && owned.source === 'issued');
            const isOwned = Boolean(owned);

            return (
              <div
                key={opt.key}
                className={`profile-weapon-card ${isOwned ? 'owned ' + opt.key : 'unowned'} ${isIssued ? 'is-issued' : ''}`}
              >
                <div className="pw-card-top">
                  <span className="pw-weapon-title">{opt.name}</span>
                  {isIssued ? (
                    <span className="pw-status-pill issued">
                      <Lock size={11} />
                      {owned.issuer ? `${owned.issuer} cấp` : 'Được cấp'}
                    </span>
                  ) : isOwned ? (
                    <span className="pw-status-pill self">
                      <Check size={11} />
                      {opt.key === 'unarmed' ? 'Đang trang bị' : 'Tự cấp'}
                    </span>
                  ) : (
                    <span className="pw-status-pill empty">Chưa sở hữu</span>
                  )}
                </div>

                <div className="pw-artwork-stage">
                  <WeaponIcon type={opt.key} variant="card" />
                </div>

                <p className="pw-desc">
                  {isIssued
                    ? `Vũ khí được cấp phát từ Kho Gang (${owned.issuer || 'Quản Lý'}). Không thể tự xóa.`
                    : isOwned
                      ? opt.key === 'unarmed'
                        ? 'Chế độ cận chiến tay không mặc định trong game.'
                        : 'Vũ khí tự trang bị cá nhân — bạn có thể gỡ bỏ bất cứ lúc nào.'
                      : 'Nhấn nút bên dưới nếu bạn đã tự trang bị vũ khí này trong game.'}
                </p>

                <div className="pw-card-foot">
                  {isIssued ? (
                    <button type="button" className="pw-btn locked" disabled>
                      <Lock size={13} /> Đã cấp phát (Không thể xóa)
                    </button>
                  ) : isOwned ? (
                    <button
                      type="button"
                      className="pw-btn remove"
                      onClick={() => toggleOwnWeapon(opt.key)}
                    >
                      <Trash2 size={13} /> Xóa khỏi hồ sơ
                    </button>
                  ) : (
                    <button
                      type="button"
                      className="pw-btn add"
                      onClick={() => toggleOwnWeapon(opt.key)}
                    >
                      <Plus size={14} /> {opt.key === 'unarmed' ? 'Thêm Tay Không' : 'Thêm vũ khí (Tự cấp)'}
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </section>

      <div className="profile-forms-grid">
        <form className="panel profile-form-card" onSubmit={handleSaveName}>
          <div className="contrib-title" style={{ marginBottom: 6 }}>
            <span className="title-accent-bar" />
            <div>
              <h2>Thông Tin Nhân Vật</h2>
              <p className="weapon-sub-desc">Chỉnh sửa Tên IG hiển thị. Mã Momo được khóa cố định.</p>
            </div>
          </div>

          <label className="field-label">
            Mã Momo (Tài khoản đăng nhập — Đã khóa)
          </label>
          <div className="locked-input-box" title="Mã Momo được khóa cố định, không thể chỉnh sửa">
            <Lock size={15} />
            <b>{currentUser.igId}</b>
            <span className="locked-tag">Khóa cố định</span>
          </div>

          <label className="field-label">Tên IG (Nhân vật trong game)</label>
          <div className="input-wrap">
            <Pencil size={15} style={{ color: '#f2c15a', flexShrink: 0 }} />
            <input
              type="text"
              required
              value={igNameInput}
              onChange={e => setIgNameInput(e.target.value)}
              placeholder="Nhập Tên IG mới..."
              style={{ padding: '10px 0' }}
            />
          </div>

          <div className="profile-meta-strip">
            <div>
              <small>VAI TRÒ</small>
              <b>{formatRoleLabel(currentUser.role)}</b>
            </div>
            <div>
              <small>TRẠNG THÁI</small>
              <b className="green-text">Đang hoạt động</b>
            </div>
            <div>
              <small>NGÀY TẠO</small>
              <b>{currentUser.created}</b>
            </div>
          </div>

          <div className="profile-form-actions">
            <button type="submit" className="btn btn-primary">
              <Check size={15} /> Lưu Tên IG
            </button>
          </div>
        </form>

        <form className="panel profile-form-card" onSubmit={handleSavePassword}>
          <div className="contrib-title" style={{ marginBottom: 6 }}>
            <span className="title-accent-bar" />
            <div>
              <h2 style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <KeyRound size={17} style={{ color: '#f5c458' }} />
                Đổi Mật Khẩu
              </h2>
              <p className="weapon-sub-desc">Thay đổi mật khẩu đăng nhập để bảo mật tài khoản.</p>
            </div>
          </div>

          <label className="field-label">Mật khẩu hiện tại</label>
          <div className="input-wrap">
            <input
              type={showCurPass ? 'text' : 'password'}
              required
              value={curPass}
              onChange={e => setCurPass(e.target.value)}
              placeholder="Nhập mật khẩu đang dùng..."
              style={{ padding: '10px 0' }}
            />
            <button type="button" onClick={() => setShowCurPass(v => !v)}>
              {showCurPass ? <EyeOff size={16} /> : <Eye size={16} />}
            </button>
          </div>

          <label className="field-label">Mật khẩu mới</label>
          <div className="input-wrap">
            <input
              type={showNewPass ? 'text' : 'password'}
              required
              value={newPass}
              onChange={e => setNewPass(e.target.value)}
              placeholder="Nhập mật khẩu mới (tối thiểu 4 ký tự)..."
              style={{ padding: '10px 0' }}
            />
            <button type="button" onClick={() => setShowNewPass(v => !v)}>
              {showNewPass ? <EyeOff size={16} /> : <Eye size={16} />}
            </button>
          </div>

          <label className="field-label">Xác nhận mật khẩu mới</label>
          <div className="input-wrap">
            <input
              type={showNewPass ? 'text' : 'password'}
              required
              value={confirmPass}
              onChange={e => setConfirmPass(e.target.value)}
              placeholder="Nhập lại mật khẩu mới..."
              style={{ padding: '10px 0' }}
            />
          </div>

          <div className="profile-form-actions">
            <button type="submit" className="btn btn-primary">
              <KeyRound size={15} /> Cập Nhật Mật Khẩu
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
