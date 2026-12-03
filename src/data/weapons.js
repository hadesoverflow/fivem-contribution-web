export const WEAPONS = [
  {
    key: 'wrench',
    name: 'Cờ Lê',
    enName: 'Pipe Wrench',
    asset: 'Wrench-GTAV.png',
    accent: 'amber'
  },
  {
    key: 'machete',
    name: 'Machete',
    enName: 'Heavy Machete',
    asset: 'Machete-GTAV.png',
    accent: 'crimson'
  }
];

export const USER_WEAPON_OPTIONS = [
  { key: 'wrench', name: 'Cờ Lê', desc: 'Vũ khí cận chiến Cờ Lê' },
  { key: 'machete', name: 'Machete', desc: 'Vũ khí cận chiến Machete' },
  { key: 'unarmed', name: 'Tay Không', desc: 'Chưa trang bị vũ khí' }
];

export const ADMIN_ISSUERS = ['Anh Năm Nổ', 'Mr.Jacky', '9H'];

export function normalizeUserWeapon(val) {
  const v = String(val || '').trim().toLowerCase();
  if (v.includes('machete') || v.includes('machate')) return 'machete';
  if (v.includes('wrench') || v.includes('cờ lê') || v.includes('co le')) return 'wrench';
  return 'unarmed';
}

export function formatUserWeaponLabel(val) {
  const key = normalizeUserWeapon(val);
  if (key === 'wrench') return 'Cờ Lê';
  if (key === 'machete') return 'Machete';
  return 'Tay Không';
}

export function formatUserWeaponDetail(user) {
  if (!user) return 'Tay Không';
  const key = normalizeUserWeapon(user.weapon);
  if (key === 'unarmed') return 'Tay Không';
  const base = formatUserWeaponLabel(key);
  if (user.weaponSource === 'issued') {
    const issuer = String(user.weaponIssuer || '').trim();
    return issuer ? `${base} · Được cấp (${issuer})` : `${base} · Được cấp`;
  }
  if (user.weaponSource === 'self') {
    return `${base} · Tự cấp`;
  }
  return base;
}

export function parseUserWeaponCell(rawVal, fallbackSource = '', fallbackIssuer = '') {
  const str = String(rawVal || '').trim();
  const weapon = normalizeUserWeapon(str);
  if (weapon === 'unarmed') {
    return { weapon: 'unarmed', weaponSource: '', weaponIssuer: '' };
  }

  let weaponSource = fallbackSource || '';
  let weaponIssuer = fallbackIssuer || '';

  const issuedMatch = str.match(/\(\s*được cấp(?:\s*[-:·]\s*([^)]+))?\s*\)/i);
  if (issuedMatch) {
    weaponSource = 'issued';
    weaponIssuer = String(issuedMatch[1] || fallbackIssuer || '').trim();
  } else if (/\(\s*tự cấp\s*\)/i.test(str)) {
    weaponSource = 'self';
    weaponIssuer = '';
  }

  return { weapon, weaponSource, weaponIssuer };
}

export const INITIAL_WEAPON_STOCK = {
  wrench: 0,
  machete: 0
};

export const INITIAL_WEAPON_LOGS = [];
