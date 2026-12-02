import React from 'react';
import { Crown, LockKeyhole, Pencil, Plus, Search, Shield, Trash2, UserRound } from 'lucide-react';
import { PlayerAvatar } from '../components/ui/PlayerAvatar';
import { formatRoleLabel } from '../data/navigation';
import { useApp } from '../hooks/useApp';

export function UsersPage() {
  const {
    users,
    currentUser,
    isAdmin,
    search,
    setSearch,
    openCreateUser,
    openEditUser,
    toggleUserLock,
    deleteUser
  } = useApp();

  const filteredUsers = users.filter(u =>
    (u.igName + ' ' + u.igId + ' ' + u.username + ' ' + formatRoleLabel(u.role))
      .toLowerCase()
      .includes(search.toLowerCase())
  );

  return (
    <section className="panel table-panel">
      <div className="panel-head">
        <div>
          <h2>Quản Lý Người Dùng</h2>
          <p>
            {isAdmin
              ? 'Admin có toàn quyền tạo, phân quyền Quản Lý / Member, khóa và xóa tài khoản.'
              : 'Chế độ Quản Lý: Bạn có thể tạo tài khoản, chỉnh sửa và khóa/mở khóa thành viên (không có quyền xóa người dùng).'}
          </p>
        </div>
        <button className="btn btn-primary" onClick={openCreateUser}>
          <Plus size={16} /> Đăng Ký User
        </button>
      </div>

      <div className="toolbar">
        <div className="searchbox">
          <Search size={17} />
          <input
            placeholder="Tìm theo Tên IG, Mã Momo hoặc vai trò..."
            value={search}
            onChange={e => setSearch(e.target.value)}
          />
        </div>
        <span className="tag">{users.length} TÀI KHOẢN</span>
      </div>

      <div className="table-scroll">
        <table>
          <thead>
            <tr>
              <th>TÊN IG</th>
              <th>MÃ MOMO</th>
              <th>VAI TRÒ</th>
              <th>TRẠNG THÁI</th>
              <th>NGÀY TẠO</th>
              <th>THAO TÁC</th>
            </tr>
          </thead>
          <tbody>
            {filteredUsers.map(u => {
              const targetIsAdmin = u.role === 'Admin';
              const canModifyRow = isAdmin || !targetIsAdmin;
              const canDeleteRow = isAdmin && u.id !== currentUser?.id;

              return (
                <tr key={u.id}>
                  <td>
                    <div className="ig-cell">
                      <PlayerAvatar name={u.igName} seed={u.igId} />
                      <b>{u.igName}</b>
                    </div>
                  </td>
                  <td><b className="ig-code">{u.igId}</b></td>
                  <td>
                    <span className={'role-pill ' + u.role.toLowerCase()}>
                      {u.role === 'Admin' ? (
                        <Crown size={12} />
                      ) : u.role === 'Manager' ? (
                        <Shield size={12} />
                      ) : (
                        <UserRound size={12} />
                      )}{' '}
                      {formatRoleLabel(u.role)}
                    </span>
                  </td>
                  <td>
                    <span className={'status ' + (u.status === 'Active' ? 'approved' : 'rejected')}>
                      {u.status === 'Active' ? 'Đang hoạt động' : 'Đã khóa'}
                    </span>
                  </td>
                  <td>{u.created}</td>
                  <td>
                    <div className="row-actions">
                      {canModifyRow ? (
                        <>
                          <button
                            className="action-btn edit-gold"
                            title="Sửa thông tin"
                            onClick={() => openEditUser(u)}
                          >
                            <Pencil size={15} />
                          </button>
                          {u.id !== currentUser?.id && (
                            <button
                              className="action-btn edit-gold"
                              title={u.status === 'Active' ? 'Khóa tài khoản' : 'Mở khóa'}
                              onClick={() => toggleUserLock(u.id)}
                            >
                              <LockKeyhole size={15} />
                            </button>
                          )}
                          {canDeleteRow && (
                            <button
                              className="action-btn danger-red"
                              title="Xóa tài khoản (Chỉ Admin)"
                              onClick={() => deleteUser(u.id)}
                            >
                              <Trash2 size={15} />
                            </button>
                          )}
                        </>
                      ) : (
                        <span className="muted-dash">Chỉ Admin</span>
                      )}
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </section>
  );
}
