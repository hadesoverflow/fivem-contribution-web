import { normalizeUserWeapon } from '../data/weapons';

export const SYS_WEAPONS_ROW_ID = 999999999;
export const SYS_WEAPONS_USERNAME = '__sys_weapons__';

const PREFIX_REGEX = /^(adm|mgr|usr)(?:\+(wrench|machete|unarmed))?:(.*)$/i;

export function toSheetUser(user) {
  if (!user) return user;
  const cleanMomo = String(user.igId || '').trim();
  const stripped = stripMetaPrefix(user.username);
  const baseUsername =
    user.role === 'Admin' && stripped.toLowerCase() === 'admin'
      ? 'admin'
      : cleanMomo || stripped;

  const weapon = normalizeUserWeapon(user.weapon);
  let encodedUsername = baseUsername;

  if (user.role === 'Manager') {
    encodedUsername =
      weapon !== 'unarmed' ? `mgr+${weapon}:${baseUsername}` : `mgr:${baseUsername}`;
  } else if (user.role === 'Admin') {
    encodedUsername =
      weapon !== 'unarmed' ? `adm+${weapon}:${baseUsername}` : baseUsername;
  } else if (weapon !== 'unarmed') {
    encodedUsername = `usr+${weapon}:${baseUsername}`;
  }

  return {
    ...user,
    weapon,
    igId: cleanMomo,
    username: encodedUsername
  };
}

function stripMetaPrefix(rawUsername) {
  const str = String(rawUsername || '').trim();
  const m = str.match(PREFIX_REGEX);
  return m ? m[3].trim() : str;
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
  if (rawRole === 'Admin' || normalizedRole === 'admin' || prefixRole === 'adm') {
    role = 'Admin';
  } else if (
    rawRole === 'Manager' ||
    normalizedRole === 'manager' ||
    normalizedRole === 'quản lý' ||
    normalizedRole === 'quan ly' ||
    prefixRole === 'mgr'
  ) {
    role = 'Manager';
  }

  const weapon = prefixWeapon
    ? normalizeUserWeapon(prefixWeapon)
    : normalizeUserWeapon(rawUser.weapon);

  return {
    ...rawUser,
    username: cleanUsername || String(rawUser.igId || '').trim(),
    role,
    weapon,
    hasSheetManagerMarker:
      rawRole === 'Manager' ||
      normalizedRole === 'manager' ||
      normalizedRole === 'quản lý' ||
      prefixRole === 'mgr'
  };
}

export function buildSysWeaponsRow(weaponStock, weaponLogs) {
  const safeStock = {
    wrench: Math.max(0, Number(weaponStock?.wrench) || 0),
    machete: Math.max(0, Number(weaponStock?.machete) || 0)
  };
  const safeLogs = Array.isArray(weaponLogs) ? weaponLogs.slice(0, 200) : [];
  return {
    id: SYS_WEAPONS_ROW_ID,
    username: SYS_WEAPONS_USERNAME,
    password: JSON.stringify({ stock: safeStock, logs: safeLogs }),
    igId: 'SYS_WPN',
    igName: 'Kho Vũ Khí Hệ Thống',
    role: 'User',
    status: 'Locked',
    created: '01/12/2026'
  };
}

export function extractSheetUsersAndWeapons(rawUsers = []) {
  let embeddedWeapons = null;
  const realRawUsers = [];

  for (const r of rawUsers) {
    if (
      String(r?.username || '').trim() === SYS_WEAPONS_USERNAME ||
      Number(r?.id) === SYS_WEAPONS_ROW_ID
    ) {
      try {
        const parsed = JSON.parse(String(r.password || '{}'));
        if (parsed && typeof parsed === 'object') {
          embeddedWeapons = {
            weaponStock: parsed.stock || { wrench: 0, machete: 0 },
            weaponLogs: Array.isArray(parsed.logs) ? parsed.logs : []
          };
        }
      } catch {
        // Ignore malformed system row
      }
      continue;
    }
    realRawUsers.push(r);
  }

  return { realRawUsers, embeddedWeapons };
}
