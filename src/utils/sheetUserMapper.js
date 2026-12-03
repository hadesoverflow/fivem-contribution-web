import { normalizeUserWeapon, parseUserWeaponCell } from '../data/weapons';

export const LEGACY_SYS_WEAPONS_ROW_ID = 999999999;
export const LEGACY_SYS_WEAPONS_USERNAME = '__sys_weapons__';

const PREFIX_REGEX = /^(adm|mgr|usr)(?:\+(wrench|machete|unarmed))?:(.*)$/i;

function stripMetaPrefix(rawUsername) {
  const str = String(rawUsername || '').trim();
  const m = str.match(PREFIX_REGEX);
  return m ? m[3].trim() : str;
}

export function isRootAdminAccount(user) {
  if (!user) return false;
  const cleanUser = stripMetaPrefix(user.username).toLowerCase();
  const cleanMomo = String(user.igId || '').trim();
  return Number(user.id) === 1 || cleanUser === 'admin' || cleanMomo === '1000';
}

export function toSheetUser(user) {
  if (!user) return user;
  const cleanMomo = String(user.igId || '').trim();
  const stripped = stripMetaPrefix(user.username);
  const resolvedRole = isRootAdminAccount(user) ? 'Admin' : user.role || 'User';
  const baseUsername =
    resolvedRole === 'Admin' && (stripped.toLowerCase() === 'admin' || cleanMomo === '1000')
      ? 'admin'
      : cleanMomo || stripped;

  const weapon = normalizeUserWeapon(user.weapon);
  const weaponSource = weapon === 'unarmed' ? '' : user.weaponSource || 'self';
  const weaponIssuer =
    weapon !== 'unarmed' && weaponSource === 'issued'
      ? String(user.weaponIssuer || '').trim()
      : '';

  return {
    ...user,
    role: resolvedRole,
    weapon,
    weaponSource,
    weaponIssuer,
    igId: cleanMomo,
    username: baseUsername
  };
}

export function fromSheetUser(rawUser) {
  if (!rawUser) return rawUser;
  const rawUsername = String(rawUser.username || '').trim();
  const match = rawUsername.match(PREFIX_REGEX);

  const prefixRole = match ? match[1].toLowerCase() : '';
  const prefixWeapon = match && match[2] ? match[2].toLowerCase() : '';
  const cleanUsername = match ? match[3].trim() : rawUsername;

  const rawRole = String(rawUser.role || '').trim();
  const normalizedRole = rawRole.toLowerCase();

  let role = 'User';
  if (
    isRootAdminAccount({ ...rawUser, username: cleanUsername }) ||
    rawRole === 'Admin' ||
    normalizedRole.includes('admin') ||
    prefixRole === 'adm'
  ) {
    role = 'Admin';
  } else if (
    rawRole === 'Manager' ||
    normalizedRole === 'manager' ||
    normalizedRole.includes('quản lý') ||
    normalizedRole.includes('quan ly') ||
    prefixRole === 'mgr'
  ) {
    role = 'Manager';
  }

  const parsedWeapon = parseUserWeaponCell(
    rawUser.weaponLabel || rawUser.weapon || prefixWeapon,
    rawUser.weaponSource || '',
    rawUser.weaponIssuer || ''
  );

  return {
    ...rawUser,
    username: cleanUsername || String(rawUser.igId || '').trim(),
    role,
    weapon: parsedWeapon.weapon,
    weaponSource: parsedWeapon.weaponSource,
    weaponIssuer: parsedWeapon.weaponIssuer
  };
}

export function filterOutLegacySysRows(rawUsers = []) {
  let hasLegacySysRow = false;
  const realRawUsers = [];

  for (const r of rawUsers) {
    if (
      String(r?.username || '').trim() === LEGACY_SYS_WEAPONS_USERNAME ||
      Number(r?.id) === LEGACY_SYS_WEAPONS_ROW_ID
    ) {
      hasLegacySysRow = true;
      continue;
    }
    realRawUsers.push(r);
  }

  return { realRawUsers, hasLegacySysRow };
}
