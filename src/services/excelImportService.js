import { RESOURCE_ITEMS } from '../data/items';
import { formatNowVN } from '../utils/dateUtils';

function parseCsvLine(line) {
  const result = [];
  let cur = '';
  let inQuotes = false;
  for (let i = 0; i < line.length; i++) {
    const ch = line[i];
    if (ch === '"') {
      if (inQuotes && line[i + 1] === '"') {
        cur += '"';
        i++;
      } else {
        inQuotes = !inQuotes;
      }
    } else if ((ch === ',' || ch === ';' || ch === '\t') && !inQuotes) {
      result.push(cur.trim());
      cur = '';
    } else {
      cur += ch;
    }
  }
  result.push(cur.trim());
  return result;
}

function normalizeHeader(str) {
  return String(str || '')
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/đ/g, 'd')
    .replace(/[^a-z0-9]/g, '');
}

const ITEM_HEADER_ALIASES = {
  flower: ['hoamynhan', 'flower'],
  leafFlower: ['lahoamynhan', 'leafflower'],
  papaya: ['traidudu', 'papaya'],
  papayaLeaf: ['ladudu', 'papayaleaf'],
  crystal: ['manhtinhthach', 'crystal', 'tinhthach'],
  bomb: ['traibom', 'bomb', 'bom'],
  fishing: ['thecanthu', 'fishing', 'fishingcard'],
  stone: ['theda', 'stone'],
  bandage: ['banggactrang', 'bandage', 'banggac']
};

export function parseContributionsFromCsvText(csvText, users = [], fallbackUser = null) {
  const lines = String(csvText || '')
    .replace(/^\uFEFF/, '')
    .split(/\r?\n/)
    .map(l => l.trim())
    .filter(Boolean);

  if (lines.length < 2) {
    throw new Error('File cần có dòng tiêu đề và ít nhất 1 dòng dữ liệu.');
  }

  const headers = parseCsvLine(lines[0]).map(normalizeHeader);

  const findCol = aliases => headers.findIndex(h => aliases.some(a => h === a || h.includes(a)));

  const colIgId = findCol(['mamomo', 'momo', 'maig', 'igid']);
  const colIgName = findCol(['tenig', 'igname', 'thanhvien', 'tennhanvat']);
  const colCash = findCol(['tienig', 'cash', 'tien']);
  const colDate = findCol(['thoigian', 'ngay', 'date', 'time']);
  const colNote = findCol(['ghichu', 'note']);

  const itemCols = {};
  for (const item of RESOURCE_ITEMS) {
    const idx = findCol(ITEM_HEADER_ALIASES[item.key] || [item.key.toLowerCase()]);
    if (idx >= 0) itemCols[item.key] = idx;
  }

  const byIgId = new Map(users.map(u => [String(u.igId).trim(), u]));
  const byIgName = new Map(users.map(u => [String(u.igName).trim().toLowerCase(), u]));

  const imported = [];
  const nowBase = Date.now();

  for (let r = 1; r < lines.length; r++) {
    const cols = parseCsvLine(lines[r]);
    if (cols.every(c => !c)) continue;

    const rawIgId = colIgId >= 0 ? cols[colIgId] : '';
    const rawIgName = colIgName >= 0 ? cols[colIgName] : '';
    const matched =
      byIgId.get(String(rawIgId).trim()) ||
      byIgName.get(String(rawIgName).trim().toLowerCase()) ||
      fallbackUser;

    const items = {};
    for (const [key, idx] of Object.entries(itemCols)) {
      const val = Number(String(cols[idx] || '0').replace(/[^\d.-]/g, '')) || 0;
      if (val > 0) items[key] = val;
    }

    const cash = colCash >= 0 ? Number(String(cols[colCash] || '0').replace(/[^\d.-]/g, '')) || 0 : 0;
    const hasAnyValue = Object.keys(items).length > 0 || cash > 0;
    if (!hasAnyValue) continue;

    imported.push({
      id: nowBase + r,
      userId: matched ? matched.id : 0,
      igId: String(rawIgId || matched?.igId || '0000').trim(),
      igName: String(rawIgName || matched?.igName || 'Thành viên').trim(),
      items,
      cash,
      date: (colDate >= 0 && cols[colDate] ? String(cols[colDate]).trim() : '') || formatNowVN(),
      note: colNote >= 0 ? String(cols[colNote] || '').trim() : '',
      status: 'Approved'
    });
  }

  return imported;
}
