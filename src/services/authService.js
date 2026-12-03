export function authenticateUser(users, momoOrUsername, password) {
  const key = String(momoOrUsername || '').trim().toLowerCase();
  const user = users.find(
    u =>
      u.username !== '__sys_weapons__' &&
      (String(u.igId || '').trim().toLowerCase() === key ||
        String(u.username || '').trim().toLowerCase() === key) &&
      u.password === password
  );

  if (!user) {
    return { ok: false, error: 'Mã Momo hoặc mật khẩu không đúng' };
  }
  if (user.status !== 'Active') {
    return { ok: false, error: 'Tài khoản đã bị khóa. Vui lòng liên hệ Admin.' };
  }
  return {
    ok: true,
    session: { id: user.id, igId: user.igId, username: user.username, role: user.role }
  };
}
