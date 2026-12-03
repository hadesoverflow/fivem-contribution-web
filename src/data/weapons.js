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
  { key: 'unarmed', name: 'Tay Không', desc: 'Tay Không cận chiến' }
];

export const ADMIN_ISSUERS = ['Anh Năm Nổ', 'Mr.Jacky', '9H'];

export function normalizeUserWeapon(val) {
  const v = String(val || '').trim().toLowerCase();
  if (v.includes('machete') || v.includes('machate')) return 'machete';
  if (v.includes('wrench') || v.includes('cờ lê') || v.includes('co le')) return 'wrench';
  if (v.includes('unarmed') || v.includes('tay không') || v.includes('tay khong')) return 'unarmed';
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
  if (!str) return null;
  const lower = str.toLowerCase();

  let weapon = '';
  if (lower.includes('machete') || lower.includes('machate')) weapon = 'machete';
  else if (lower.includes('wrench') || lower.includes('cờ lê') || lower.includes('co le')) weapon = 'wrench';
  else if (lower.includes('unarmed') || lower.includes('tay không') || lower.includes('tay khong')) weapon = 'unarmed';

  if (!weapon) return null;
  if (weapon === 'unarmed') {
    return { key: 'unarmed', source: '', issuer: '' };
  }

  let source = fallbackSource || 'self';
  let issuer = fallbackIssuer || '';

  if (/\(\s*tự cấp\s*\)/i.test(str)) {
    source = 'self';
    issuer = '';
  } else {
    const issuedDash = str.match(/\(\s*được cấp(?:\s*[-:·]\s*([^)]+?))?\s*\)/i);
    const namedCap = str.match(/\(\s*([^()]+?)\s+cấp\s*\)/i);
    if (issuedDash) {
      source = 'issued';
      issuer = String(issuedDash[1] || fallbackIssuer || '').trim();
    } else if (namedCap) {
      const candidate = String(namedCap[1] || '').trim();
      const lowerCand = candidate.toLowerCase();
      if (lowerCand !== 'tự' && lowerCand !== 'tu' && lowerCand !== 'được' && lowerCand !== 'duoc') {
        source = 'issued';
        issuer = candidate;
      }
    }
  }

  return {
    key: weapon,
    source: source === 'issued' ? 'issued' : 'self',
    issuer: source === 'issued' ? issuer : ''
  };
}

export function normalizeUserWeapons(userOrList) {
  const defaultUnarmed = [{ key: 'unarmed', source: '', issuer: '' }];
  if (!userOrList) return defaultUnarmed;

  if (Array.isArray(userOrList)) {
    const byKey = new Map();
    for (const entry of userOrList) {
      if (!entry) continue;
      if (typeof entry === 'string') {
        const parsed = parseSingleWeaponSegment(entry);
        if (parsed) byKey.set(parsed.key, parsed);
      } else {
        const k = normalizeUserWeapon(entry.key || entry.weapon);
        if (k === 'unarmed') {
          byKey.set('unarmed', { key: 'unarmed', source: '', issuer: '' });
        } else {
          const src = entry.source === 'issued' || entry.weaponSource === 'issued' ? 'issued' : 'self';
          const iss = src === 'issued' ? String(entry.issuer || entry.weaponIssuer || '').trim() : '';
          byKey.set(k, { key: k, source: src, issuer: iss });
        }
      }
    }
    const ordered = ['wrench', 'machete', 'unarmed']
      .filter(k => byKey.has(k))
      .map(k => byKey.get(k));
    return ordered.length > 0 ? ordered : defaultUnarmed;
  }

  if (Array.isArray(userOrList.weapons)) {
    return normalizeUserWeapons(userOrList.weapons);
  }

  const labelText = String(userOrList.weaponLabel || '').trim();
  if (labelText && (labelText.includes('|') || labelText.includes(';'))) {
    const parts = labelText.split(/[|;]/).map(s => s.trim()).filter(Boolean);
    return normalizeUserWeapons(parts);
  }

  const rawText = labelText || String(userOrList.weapon || '').trim();
  if (!rawText) return defaultUnarmed;

  const single = parseSingleWeaponSegment(
    rawText,
    userOrList.weaponSource || '',
    userOrList.weaponIssuer || ''
  );
  return single ? [single] : defaultUnarmed;
}

export function pickPrimaryWeapon(weapons = []) {
  if (!Array.isArray(weapons) || weapons.length === 0) return null;
  return (
    weapons.find(w => w.key !== 'unarmed' && w.source === 'issued') ||
    weapons.find(w => w.key !== 'unarmed') ||
    weapons[0]
  );
}

export function formatWeaponsForSheet(weaponsOrUser) {
  const list = normalizeUserWeapons(weaponsOrUser);
  if (list.length === 0) return 'Tay Không';
  return list
    .map(item => {
      if (item.key === 'unarmed') return 'Tay Không';
      const base = formatUserWeaponLabel(item.key);
      if (item.source === 'issued') {
        return item.issuer ? `${base} (${item.issuer} cấp)` : `${base} (Được cấp)`;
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
      if (item.key === 'unarmed') return 'Tay Không';
      const base = formatUserWeaponLabel(item.key);
      if (item.source === 'issued') {
        return item.issuer ? `${base} · ${item.issuer} cấp` : `${base} · Được cấp`;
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
