import React, { useMemo } from 'react';
import { Crown, LockKeyhole, Pencil, Plus, Search, Shield, Trash2, UserRound } from 'lucide-react';
import { PlayerAvatar } from '../components/ui/PlayerAvatar';
import { WeaponIcon } from '../components/ui/WeaponIcon';
import { PaginationFooter } from '../components/ui/PaginationFooter';
import { formatRoleLabel } from '../data/navigation';
import { formatUserWeaponDetail, normalizeUserWeapons } from '../data/weapons';
import { usePagination } from '../hooks/usePagination';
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

  const filteredUsers = useMemo(
    () =>
      users.filter(u =>
      (
        u.igId +
        ' ' +
        u.igName +
        ' ' +
        u.username +
        ' ' +
        formatRoleLabel(u.role) +
        ' ' +
          formatUserWeaponDetail(u)
      )
        .toLowerCase()
        .includes(search.toLowerCase())
  ),
    [users, search]
  );

  const {
    currentPage,
    setCurrentPage,
    totalPages,
    totalItems,
    startIdx,
    pageItems: pageRows
  } = usePagination(filteredUsers, 10, [search, users.length]);

  return (
    <section className="panel table-panel">
      <div className="panel-head">
        <div>
          <h2>Quản Lý Người Dùng</h2>
          <p>
            {isAdmin
              ? 'Admin có toàn quyền tạo, phân quyền Quản Lý / Member, chọn vũ khí, khóa và xóa tài khoản.'
              : 'Chế độ Quản Lý: Bạn có thể đăng ký thành viên, cập nhật vũ khí và khóa/mở khóa (không có quyền xóa người dùng).'}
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
            placeholder="Tìm theo Mã Momo, Tên IG, vai trò hoặc vũ khí..."
            value={search}
            onChange={e => setSearch(e.target.value)}
          />
        </div>
        <span className="tag">{users.length} TÀI KHOẢN</span>
      </div>

      <div className="table-scroll">
        <table className="contrib-table">
          <thead>
            <tr>
              <th className="col-idx">#</th>
              <th>Mã Momo</th>
              <th>Tên IG</th>
              <th>Vai Trò</th>
              <th>Vũ Khí</th>
              <th>Trạng Thái</th>
              <th>Ngày Tạo</th>
              <th>Thao Tác</th>
            </tr>
          </thead>
          <tbody>
            {pageRows.length === 0 ? (
              <tr>
                <td colSpan="8" className="empty">Không tìm thấy tài khoản phù hợp.</td>
              </tr>
            ) : (
              pageRows.map((u, idx) => {
                const targetIsAdmin = u.role === 'Admin';
                const targetIsOtherManager = u.role === 'Manager' && u.id !== currentUser?.id;
                const canModifyRow = isAdmin || (!targetIsAdmin && !targetIsOtherManager);
                const canDeleteRow = isAdmin && u.id !== currentUser?.id;
                const userWeapons = normalizeUserWeapons(u);

                return (
                  <tr key={u.id}>
                    <td className="col-idx">{startIdx + idx + 1}</td>
                    <td><b className="ig-code">{u.igId}</b></td>
                    <td>
                      <div className="ig-cell">
                        <PlayerAvatar name={u.igName} seed={u.igId} />
                        <b>{u.igName}</b>
                      </div>
                    </td>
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
                      <div className="user-weapon-multi-list horizontal" title={formatUserWeaponDetail(u)}>
                        {userWeapons.map(item =>
                          item.key === 'unarmed' ? (
                            <span
                              key="unarmed"
                              className="user-weapon-pill icon-only unarmed"
                              title="Tay Không"
                            >
                              <WeaponIcon type="unarmed" variant="inline" />
                            </span>
                          ) : (
                            <span key={item.key} className={'user-weapon-combo ' + item.key}>
                              <WeaponIcon type={item.key} variant="inline" />
                              <em
                                className={
                                  'weapon-origin-tag ' +
                                  (item.source === 'issued' ? 'issued' : 'self')
                                }
                              >
                                {item.source === 'issued'
                                  ? item.issuer
                                    ? `${item.issuer} cấp`
                                    : 'Được cấp'
                                  : 'Tự cấp'}
                              </em>
                            </span>
                          )
                        )}
                      </div>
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
                              title="Sửa thông tin & vũ khí"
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
        label="tài khoản"
      />
    </section>
  );
}
