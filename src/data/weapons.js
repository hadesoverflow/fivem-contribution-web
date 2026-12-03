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

export function parseSingleWeaponSegment(rawVal, fallbackSource = '', fallbackIssuer = '') {
  const str = String(rawVal || '').trim();
  const weapon = normalizeUserWeapon(str);
  if (weapon === 'unarmed') return null;

  let source = fallbackSource || 'self';
  let issuer = fallbackIssuer || '';

  const issuedMatch = str.match(/\(\s*được cấp(?:\s*[-:·]\s*([^)]+))?\s*\)/i);
  if (issuedMatch) {
    source = 'issued';
    issuer = String(issuedMatch[1] || fallbackIssuer || '').trim();
  } else if (/\(\s*tự cấp\s*\)/i.test(str)) {
    source = 'self';
    issuer = '';
  }

  return {
    key: weapon,
    source: source === 'issued' ? 'issued' : 'self',
    issuer: source === 'issued' ? issuer : ''
  };
}

export function normalizeUserWeapons(userOrList) {
  if (!userOrList) return [];

  if (Array.isArray(userOrList)) {
    const byKey = new Map();
    for (const entry of userOrList) {
      if (!entry) continue;
      if (typeof entry === 'string') {
        const parsed = parseSingleWeaponSegment(entry);
        if (parsed) byKey.set(parsed.key, parsed);
      } else {
        const k = normalizeUserWeapon(entry.key || entry.weapon);
        if (k !== 'unarmed') {
          const src = entry.source === 'issued' || entry.weaponSource === 'issued' ? 'issued' : 'self';
          const iss = src === 'issued' ? String(entry.issuer || entry.weaponIssuer || '').trim() : '';
          byKey.set(k, { key: k, source: src, issuer: iss });
        }
      }
    }
    return ['wrench', 'machete'].filter(k => byKey.has(k)).map(k => byKey.get(k));
  }

  if (Array.isArray(userOrList.weapons) && userOrList.weapons.length > 0) {
    return normalizeUserWeapons(userOrList.weapons);
  }

  const rawText = String(userOrList.weaponLabel || userOrList.weapon || '').trim();
  if (!rawText) return [];

  if (rawText.includes('|') || rawText.includes(';')) {
    const parts = rawText.split(/[|;]/).map(s => s.trim()).filter(Boolean);
    return normalizeUserWeapons(parts);
  }

  const single = parseSingleWeaponSegment(
    rawText,
    userOrList.weaponSource || '',
    userOrList.weaponIssuer || ''
  );
  return single ? [single] : [];
}

export function formatWeaponsForSheet(weaponsOrUser) {
  const list = normalizeUserWeapons(weaponsOrUser);
  if (list.length === 0) return 'Tay Không';
  return list
    .map(item => {
      const base = formatUserWeaponLabel(item.key);
      if (item.source === 'issued') {
        return item.issuer ? `${base} (Được cấp - ${item.issuer})` : `${base} (Được cấp)`;
      }
      return `${base} (Tự cấp)`;
    })
    .join(' | ');
}

export function formatUserWeaponDetail(user) {
  const list = normalizeUserWeapons(user);
  if (list.length === 0) return 'Tay Không';
  return list
    .map(item => {
      const base = formatUserWeaponLabel(item.key);
      if (item.source === 'issued') {
        return item.issuer ? `${base} · Được cấp (${item.issuer})` : `${base} · Được cấp`;
      }
      return `${base} · Tự cấp`;
    })
    .join(', ');
}

export const INITIAL_WEAPON_STOCK = {
  wrench: 0,
  machete: 0
};

export const INITIAL_WEAPON_LOGS = [];
