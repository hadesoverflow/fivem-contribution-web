const MGR_PREFIX = 'mgr:';

export function toSheetUser(user) {
  if (!user) return user;
  const cleanMomo = String(user.igId || '').trim();
  const rawUser = String(user.username || '').replace(/^mgr:/i, '').trim();
  const baseUsername =
    user.role === 'Admin' && rawUser.toLowerCase() === 'admin'
      ? 'admin'
      : cleanMomo || rawUser;

  return {
    ...user,
    igId: cleanMomo,
    username: user.role === 'Manager' ? `${MGR_PREFIX}${baseUsername}` : baseUsername
  };
}

export function fromSheetUser(rawUser) {
  if (!rawUser) return rawUser;
  const rawUsername = String(rawUser.username || '').trim();
  const hasMgrPrefix = rawUsername.toLowerCase().startsWith(MGR_PREFIX);
  const cleanUsername = hasMgrPrefix ? rawUsername.slice(MGR_PREFIX.length).trim() : rawUsername;
  const rawRole = String(rawUser.role || '').trim();
  const normalizedRole = rawRole.toLowerCase();

  let role = 'User';
  if (rawRole === 'Admin' || normalizedRole === 'admin') {
    role = 'Admin';
  } else if (
    rawRole === 'Manager' ||
    normalizedRole === 'manager' ||
    normalizedRole === 'quản lý' ||
    normalizedRole === 'quan ly' ||
    hasMgrPrefix
  ) {
    role = 'Manager';
  }

  return {
    ...rawUser,
    username: cleanUsername || String(rawUser.igId || '').trim(),
    role,
    hasSheetManagerMarker:
      rawRole === 'Manager' ||
      normalizedRole === 'manager' ||
      normalizedRole === 'quản lý' ||
      hasMgrPrefix
  };
}
