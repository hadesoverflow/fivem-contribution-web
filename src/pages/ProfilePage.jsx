import React from 'react';
import { PlayerAvatar } from '../components/ui/PlayerAvatar';
import { formatRoleLabel } from '../data/navigation';
import { formatUserWeaponLabel } from '../data/weapons';
import { useApp } from '../hooks/useApp';

export function ProfilePage() {
  const { currentUser } = useApp();

  return (
    <section className="panel profile-panel">
      <div className="profile-cover">
        <PlayerAvatar name={currentUser.igName} seed={currentUser.igId} size={58} />
        <div>
          <h2>{currentUser.igName}</h2>
          <span className={'role-pill ' + currentUser.role.toLowerCase()}>
            {formatRoleLabel(currentUser.role).toUpperCase()}
          </span>
        </div>
      </div>

      <div className="profile-details">
        <div><small>MÃ MOMO (ĐĂNG NHẬP)</small><b>{currentUser.igId}</b></div>
        <div><small>TÊN IG</small><b>{currentUser.igName}</b></div>
        <div><small>VAI TRÒ</small><b>{currentUser.role}</b></div>
        <div><small>VŨ KHÍ</small><b className="gold-text">{formatUserWeaponLabel(currentUser.weapon)}</b></div>
        <div><small>TRẠNG THÁI</small><b className="green-text">Đang hoạt động</b></div>
        <div><small>NGÀY TẠO</small><b>{currentUser.created}</b></div>
      </div>
    </section>
  );
}
