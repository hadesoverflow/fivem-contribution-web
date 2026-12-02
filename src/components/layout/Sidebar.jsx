import React from 'react';
import { LogOut } from 'lucide-react';
import { BRANDING_ASSETS } from '../../assets/assetPaths';
import { NAV_ADMIN, NAV_MANAGER, NAV_USER, formatRoleLabel } from '../../data/navigation';
import { useApp } from '../../hooks/useApp';

export function Sidebar() {
  const { currentUser, isAdmin, isManager, page, setPage, logout } = useApp();
  const nav = isAdmin ? NAV_ADMIN : isManager ? NAV_MANAGER : NAV_USER;

  return (
    <aside className="sidebar">
      <div className="brand">
        <img className="brand-logo" src={BRANDING_ASSETS.logo} alt="FiveM RP" />
      </div>
      <div className="server-mini">
        <span className="online-dot" /> Cửu Long Thành Trại RP <small>ONLINE · 128/256</small>
      </div>
      <div className="nav-label">MENU CHÍNH</div>
      {nav.map(([key, label, Icon]) => (
        <button
          key={key}
          className={'nav-link ' + (page === key ? 'active' : '')}
          onClick={() => setPage(key)}
        >
          <Icon size={18} />
          {label}
        </button>
      ))}
      <div className="sidebar-art" />
      <div className="sidebar-bottom">
        <div className="user-mini">
          <div className="avatar">{currentUser.igName.slice(0, 1)}</div>
          <div>
            <b>{currentUser.igName}</b>
            <small>{formatRoleLabel(currentUser.role)}</small>
          </div>
          <button title="Đăng xuất" onClick={logout}>
            <LogOut size={17} />
          </button>
        </div>
        <div className="side-foot">FIVEM CONTRIBUTION SYSTEM · v1.0</div>
      </div>
    </aside>
  );
}
