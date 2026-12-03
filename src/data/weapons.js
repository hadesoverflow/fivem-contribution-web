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
  if (v === 'wrench' || v === 'cờ lê' || v === 'co le') return 'wrench';
  if (v === 'machete' || v === 'machate') return 'machete';
  return 'unarmed';
}

export function formatUserWeaponLabel(val) {
  const key = normalizeUserWeapon(val);
  if (key === 'wrench') return 'Cờ Lê';
  if (key === 'machete') return 'Machete';
  return 'Tay Không';
}

export const INITIAL_WEAPON_STOCK = {
  wrench: 0,
  machete: 0
};

export const INITIAL_WEAPON_LOGS = [];
