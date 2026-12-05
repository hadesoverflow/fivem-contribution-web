const SHEET_USERS = 'Users';
const SHEET_REPORTS = 'Reports';
const SHEET_ARMORY = 'System Armory';
const SHEET_EVENTS = 'Event Sự Kiện';

const REPORT_HEADERS = [
  'ID', 'UserID', 'Mã Momo', 'Tên IG',
  'Hoa Mỹ Nhân', 'Lá Hoa Mỹ Nhân', 'Trái Đu Đủ', 'Lá Đu Đủ',
  'Mảnh Tinh Thạch', 'Trái Bom', 'Thẻ Cần Thủ', 'Thẻ Đá', 'Băng Gạc Trắng',
  'Tổng Số Lượng', 'Tiền IG', 'Thời Gian', 'Ghi Chú'
];

const USER_HEADERS = [
  'ID', 'Username', 'Password', 'Mã Momo', 'Tên IG', 'Vai Trò', 'Trạng Thái', 'Ngày Tạo', 'Vũ Khí'
];

const ARMORY_HEADERS = [
  'ID', 'UserID', 'Mã Momo', 'Tên IG', 'Loại Vũ Khí', 'Số Lượng', 'Trạng Thái', 'Người Cấp', 'Thời Gian', 'Ghi Chú'
];

const EVENT_HEADERS = [
  'ID', 'Mã Momo', 'Tên Nhân Vật', 'Điểm Trước Sự Kiện', 'Điểm Cống Hiến (Từ 05/12)', 'Điểm Đang Tham Gia Sự Kiện', 'Ghi Chú', 'Cập Nhật Lúc'
];

const EVENT_START_ISO = '2026-12-05';

const ITEM_BUNDLES = {
  flower: { size: 3, pts: 1 },
  leafFlower: { size: 1, pts: 1 },
  papaya: { size: 3, pts: 1 },
  papayaLeaf: { size: 1, pts: 1 },
  crystal: { size: 5, pts: 1 },
  bomb: { size: 1, pts: 0 },
  fishing: { size: 1, pts: 5 },
  stone: { size: 1, pts: 10 },
  bandage: { size: 1, pts: 1 }
};

const INITIAL_EVENT_SEED = [
  { id: 1, igId: '7802', igName: 'vinh chat', beforePoints: 3666, note: '', updatedAt: '05/12/2026' },
  { id: 2, igId: '1419', igName: 'LONG HAC', beforePoints: 2727, note: '', updatedAt: '05/12/2026' },
  { id: 3, igId: '12845', igName: 'Nguyễn Văn Huy', beforePoints: 4, note: '', updatedAt: '05/12/2026' },
  { id: 4, igId: '3900', igName: 'ANam Phố Cổ', beforePoints: 3379, note: '', updatedAt: '05/12/2026' },
  { id: 5, igId: '4900', igName: 'Choi Xong Zong', beforePoints: 2076, note: '', updatedAt: '05/12/2026' },
  { id: 6, igId: '10369', igName: 'Giàng A Lổi', beforePoints: 68, note: '', updatedAt: '05/12/2026' },
  { id: 7, igId: '7421', igName: 'Gim tgim', beforePoints: 911, note: '', updatedAt: '05/12/2026' },
  { id: 8, igId: '12424', igName: 'Trần Đức Long', beforePoints: 271, note: '', updatedAt: '05/12/2026' },
  { id: 9, igId: '10056', igName: 'Khang Thái', beforePoints: 968, note: '', updatedAt: '05/12/2026' },
  { id: 10, igId: '7692', igName: 'Anh Seven Media', beforePoints: 70, note: '', updatedAt: '05/12/2026' },
  { id: 11, igId: '6953', igName: 'Te Zet', beforePoints: 3963, note: '', updatedAt: '05/12/2026' },
  { id: 12, igId: '12230', igName: 'Ktv Hera', beforePoints: 582, note: '', updatedAt: '05/12/2026' },
  { id: 13, igId: '12223', igName: 'Bo chí ktv', beforePoints: 148, note: '', updatedAt: '05/12/2026' },
  { id: 14, igId: '9378', igName: 'Kayy Hh', beforePoints: 0, note: '', updatedAt: '05/12/2026' },
  { id: 15, igId: '5015', igName: 'Anh David', beforePoints: 681, note: '', updatedAt: '05/12/2026' },
  { id: 16, igId: '2183', igName: 'Mr Tanjr', beforePoints: 0, note: '', updatedAt: '05/12/2026' }
];

const ITEM_KEYS = [
  'flower', 'leafFlower', 'papaya', 'papayaLeaf',
  'crystal', 'bomb', 'fishing', 'stone', 'bandage'
];

function getSpreadsheet() {
  let ss = SpreadsheetApp.getActiveSpreadsheet();
  if (ss) return ss;
  const props = PropertiesService.getScriptProperties();
  const savedId = props.getProperty('SPREADSHEET_ID');
  if (savedId) {
    try {
      return SpreadsheetApp.openById(savedId);
    } catch (e) {}
  }
  ss = SpreadsheetApp.create('FiveM Contribution Database');
  props.setProperty('SPREADSHEET_ID', ss.getId());
  return ss;
}

function ensureSheet(ss, name, headers) {
  let sheet = ss.getSheetByName(name);
  if (!sheet) sheet = ss.insertSheet(name);
  if (sheet.getLastRow() === 0) {
    sheet.getRange(1, 1, 1, headers.length).setValues([headers]);
    const headerRange = sheet.getRange(1, 1, 1, headers.length);
    headerRange.setFontWeight('bold').setBackground('#1e293b').setFontColor('#ffd56b');
    sheet.setFrozenRows(1);
  } else if (name === SHEET_USERS) {
    const col9 = String(sheet.getRange(1, 9).getDisplayValue() || '').trim();
    if (!col9) {
      sheet
        .getRange(1, 9)
        .setValue('Vũ Khí')
        .setFontWeight('bold')
        .setBackground('#1e293b')
        .setFontColor('#ffd56b');
    }
  }
  return sheet;
}

function ensureArmorySheet(ss) {
  let sheet = ss.getSheetByName(SHEET_ARMORY);
  if (!sheet) sheet = ss.insertSheet(SHEET_ARMORY);
  if (sheet.getLastRow() < 2) {
    const stockRow = ['TỒN KHO CỜ LÊ', 0, 'TỒN KHO MACHETE', 0, '', '', '', '', '', ''];
    sheet.getRange(1, 1, 1, ARMORY_HEADERS.length).setValues([stockRow]);
    sheet.getRange(1, 1, 1, ARMORY_HEADERS.length).setBackground('#0f172a').setFontColor('#e2e8f0').setFontWeight('bold');
    sheet.getRange(1, 1).setFontColor('#ffd56b');
    sheet.getRange(1, 3).setFontColor('#ffd56b');
    sheet.getRange(1, 2).setFontColor('#4ade80').setHorizontalAlignment('center');
    sheet.getRange(1, 4).setFontColor('#4ade80').setHorizontalAlignment('center');

    sheet.getRange(2, 1, 1, ARMORY_HEADERS.length).setValues([ARMORY_HEADERS]);
    sheet.getRange(2, 1, 1, ARMORY_HEADERS.length).setFontWeight('bold').setBackground('#1e293b').setFontColor('#ffd56b');
    sheet.setFrozenRows(2);
  }
  return sheet;
}

function cleanupLegacySysRow(userSheet) {
  const lastRow = userSheet.getLastRow();
  if (lastRow <= 1) return;
  const rows = userSheet.getRange(2, 1, lastRow - 1, 2).getDisplayValues();
  for (let i = rows.length - 1; i >= 0; i--) {
    const idVal = String(rows[i][0] || '').trim();
    const uVal = String(rows[i][1] || '').trim();
    if (idVal === '999999999' || uVal === '__sys_weapons__') {
      userSheet.deleteRow(i + 2);
    }
  }
}

function parseWeaponKey(val) {
  const v = String(val || '').trim().toLowerCase();
  if (v.indexOf('machete') !== -1 || v.indexOf('machate') !== -1) return 'machete';
  if (v.indexOf('wrench') !== -1 || v.indexOf('cờ lê') !== -1 || v.indexOf('co le') !== -1) return 'wrench';
  return 'unarmed';
}

function formatUserWeaponVN(u) {
  if (u && u.weaponLabel && String(u.weaponLabel).trim()) {
    return String(u.weaponLabel).trim();
  }
  const k = parseWeaponKey(u && u.weapon);
  if (k === 'unarmed') return 'Tay Không';
  const base = k === 'machete' ? 'Machete' : 'Cờ Lê';
  if (u && u.weaponSource === 'issued') {
    const issuer = String(u.weaponIssuer || '').trim();
    return issuer ? base + ' (' + issuer + ' cấp)' : base + ' (Được cấp)';
  }
  return base + ' (Tự cấp)';
}

function parseArmoryStatus(val) {
  const v = String(val || '').trim().toLowerCase();
  if (v === 'returned' || v === 'đã thu hồi' || v === 'da thu hoi') return 'Returned';
  if (v === 'lost' || v === 'bị mất' || v === 'bi mat') return 'Lost';
  return 'Holding';
}

function formatArmoryStatusVN(status) {
  if (status === 'Returned') return 'Đã thu hồi';
  if (status === 'Lost') return 'Bị mất';
  return 'Đang giữ';
}

function readAllUsers(sheet) {
  cleanupLegacySysRow(sheet);
  const lastRow = sheet.getLastRow();
  if (lastRow <= 1) return [];
  const maxCols = Math.max(USER_HEADERS.length, sheet.getLastColumn());
  const display = sheet.getRange(2, 1, lastRow - 1, maxCols).getDisplayValues();
  const users = [];
  for (let i = 0; i < display.length; i++) {
    const r = display[i];
    const rawUsername = String(r[1] || '').trim();
    if (rawUsername === '__sys_weapons__' || String(r[0] || '').trim() === '999999999') continue;

    const prefixMatch = rawUsername.match(/^(adm|mgr|usr)(?:\+(wrench|machete|unarmed))?:(.*)$/i);
    const prefixRole = prefixMatch ? prefixMatch[1].toLowerCase() : '';
    const prefixWeapon = prefixMatch && prefixMatch[2] ? prefixMatch[2].toLowerCase() : '';
    const cleanUsername = prefixMatch ? prefixMatch[3].trim() : rawUsername;

    const igName = String(r[4] || '').trim();
    if (!cleanUsername && !igName) continue;

    const roleCell = String(r[5] || '').trim();
    const roleLower = roleCell.toLowerCase();
    const momoCell = String(r[3] || '').trim();
    const isRootAdmin =
      Number(r[0]) === 1 ||
      cleanUsername.toLowerCase() === 'admin' ||
      momoCell === '1000';
    const resolvedRole =
      isRootAdmin || roleCell === 'Admin' || roleLower.indexOf('admin') !== -1 || prefixRole === 'adm'
        ? 'Admin'
        : roleCell === 'Manager' || roleLower === 'manager' || roleLower.indexOf('quản lý') !== -1 || prefixRole === 'mgr'
          ? 'Manager'
          : 'User';

    const weaponCell = String(r[8] || '').trim();
    const resolvedWeapon = weaponCell
      ? parseWeaponKey(weaponCell)
      : prefixWeapon
        ? parseWeaponKey(prefixWeapon)
        : 'unarmed';

    let weaponSource = '';
    let weaponIssuer = '';
    if (resolvedWeapon !== 'unarmed') {
      if (/\(\s*tự cấp\s*\)/i.test(weaponCell)) {
        weaponSource = 'self';
      } else {
        const issuedDash = weaponCell.match(/\(\s*được cấp(?:\s*[-:·]\s*([^)]+?))?\s*\)/i);
        const namedCap = weaponCell.match(/\(\s*([^()]+?)\s+cấp\s*\)/i);
        if (issuedDash) {
          weaponSource = 'issued';
          weaponIssuer = String(issuedDash[1] || '').trim();
        } else if (namedCap) {
          const cand = String(namedCap[1] || '').trim();
          const low = cand.toLowerCase();
          if (low !== 'tự' && low !== 'tu' && low !== 'được' && low !== 'duoc') {
            weaponSource = 'issued';
            weaponIssuer = cand;
          } else {
            weaponSource = 'self';
          }
        } else {
          weaponSource = 'self';
        }
      }
    }

    users.push({
      id: Number(r[0]) || i + 1,
      username: cleanUsername || igName.toLowerCase().replace(/\s+/g, ''),
      password: String(r[2] || 'user123'),
      igId: String(r[3] || String(1000 + i + 1)).trim(),
      igName: igName || cleanUsername,
      role: resolvedRole,
      weapon: resolvedWeapon,
      weaponSource: weaponSource,
      weaponIssuer: weaponIssuer,
      weaponLabel: weaponCell,
      status: String(r[6] || 'Active').trim() === 'Locked' ? 'Locked' : 'Active',
      created: String(r[7] || '01/11/2026').trim()
    });
  }
  return users;
}

function readAllReports(sheet, users) {
  const lastRow = sheet.getLastRow();
  if (lastRow <= 1) return [];
  const raw = sheet.getRange(2, 1, lastRow - 1, REPORT_HEADERS.length).getValues();
  const display = sheet.getRange(2, 1, lastRow - 1, REPORT_HEADERS.length).getDisplayValues();

  const byIgId = {};
  const byIgName = {};
  for (let u = 0; u < users.length; u++) {
    byIgId[String(users[u].igId)] = users[u];
    byIgName[String(users[u].igName).toLowerCase()] = users[u];
  }

  const reports = [];
  for (let i = 0; i < raw.length; i++) {
    const row = raw[i];
    const disp = display[i];
    const igId = String(disp[2] || '').trim();
    const igName = String(disp[3] || '').trim();
    if (!igId && !igName) continue;

    const matchedUser = byIgId[igId] || byIgName[igName.toLowerCase()] || null;
    const items = {};
    for (let k = 0; k < ITEM_KEYS.length; k++) {
      const qty = Number(String(row[4 + k]).replace(/[^\d.-]/g, '')) || 0;
      if (qty > 0) items[ITEM_KEYS[k]] = qty;
    }
    const cash = Number(String(row[14]).replace(/[^\d.-]/g, '')) || 0;

    reports.push({
      id: Number(row[0]) || 100000 + i,
      userId: Number(row[1]) || (matchedUser ? matchedUser.id : 0),
      igId: igId || (matchedUser ? matchedUser.igId : ''),
      igName: igName || (matchedUser ? matchedUser.igName : 'Unknown'),
      items: items,
      cash: cash,
      date: String(disp[15] || '').trim(),
      note: String(disp[16] || '').trim(),
      status: 'Approved'
    });
  }
  return reports;
}

function readArmoryStock(armorySheet) {
  const row1 = armorySheet.getRange(1, 1, 1, 4).getValues()[0];
  return {
    wrench: Math.max(0, Number(row1[1]) || 0),
    machete: Math.max(0, Number(row1[3]) || 0)
  };
}

function writeArmoryStock(armorySheet, wrench, machete) {
  armorySheet.getRange(1, 2).setValue(Math.max(0, Number(wrench) || 0));
  armorySheet.getRange(1, 4).setValue(Math.max(0, Number(machete) || 0));
}

function readArmoryLogs(armorySheet) {
  const lastRow = armorySheet.getLastRow();
  if (lastRow <= 2) return [];
  const display = armorySheet.getRange(3, 1, lastRow - 2, ARMORY_HEADERS.length).getDisplayValues();
  const logs = [];
  for (let i = 0; i < display.length; i++) {
    const r = display[i];
    if (!r[0] && !r[2] && !r[3]) continue;
    logs.push({
      id: Number(r[0]) || Date.now() + i,
      userId: Number(r[1]) || 0,
      igId: String(r[2] || '').trim(),
      igName: String(r[3] || '').trim(),
      weaponKey: parseWeaponKey(r[4]) === 'machete' ? 'machete' : 'wrench',
      qty: Math.max(1, Number(r[5]) || 1),
      status: parseArmoryStatus(r[6]),
      issuedBy: String(r[7] || '').trim(),
      date: String(r[8] || '').trim(),
      note: String(r[9] || '').trim()
    });
  }
  return logs;
}

function reportToRow(r) {
  const items = r.items || {};
  const qtys = ITEM_KEYS.map(function (k) { return Number(items[k]) || 0; });
  const totalQty = qtys.reduce(function (a, b) { return a + b; }, 0);
  return [
    r.id, r.userId || '', "'" + String(r.igId || ''), String(r.igName || ''),
    qtys[0], qtys[1], qtys[2], qtys[3], qtys[4], qtys[5], qtys[6], qtys[7], qtys[8],
    totalQty, Number(r.cash) || 0, "'" + String(r.date || ''), String(r.note || '')
  ];
}

function userToRow(u) {
  return [
    u.id,
    String(u.username || ''),
    String(u.password || ''),
    "'" + String(u.igId || ''),
    String(u.igName || ''),
    String(u.role || 'User'),
    String(u.status || 'Active'),
    "'" + String(u.created || ''),
    formatUserWeaponVN(u)
  ];
}

function armoryLogToRow(w) {
  return [
    w.id,
    w.userId || '',
    "'" + String(w.igId || ''),
    String(w.igName || ''),
    w.weaponKey === 'machete' ? 'Machete' : 'Cờ Lê',
    Math.max(1, Number(w.qty) || 1),
    formatArmoryStatusVN(w.status),
    String(w.issuedBy || ''),
    "'" + String(w.date || ''),
    String(w.note || '')
  ];
}

function ensureEventsSheet(ss) {
  const oldEventsTab = ss.getSheetByName('Events');
  if (oldEventsTab && oldEventsTab.getLastRow() <= 1 && !ss.getSheetByName(SHEET_EVENTS)) {
    oldEventsTab.setName(SHEET_EVENTS);
  }
  let sheet = ss.getSheetByName(SHEET_EVENTS);
  if (!sheet) sheet = ss.insertSheet(SHEET_EVENTS);
  if (sheet.getLastRow() === 0) {
    sheet.getRange(1, 1, 1, EVENT_HEADERS.length).setValues([EVENT_HEADERS]);
    sheet.getRange(1, 1, 1, EVENT_HEADERS.length).setFontWeight('bold').setBackground('#1e293b').setFontColor('#ffd56b');
    sheet.setFrozenRows(1);
    const seedRows = INITIAL_EVENT_SEED.map(eventParticipantToRow);
    sheet.getRange(2, 1, seedRows.length, EVENT_HEADERS.length).setValues(seedRows);
  } else {
    sheet.getRange(1, 1, 1, EVENT_HEADERS.length).setValues([EVENT_HEADERS]);
    sheet.getRange(1, 1, 1, EVENT_HEADERS.length).setFontWeight('bold').setBackground('#1e293b').setFontColor('#ffd56b');
  }
  return sheet;
}

function extractReportIso(dateStr) {
  const m = String(dateStr || '').match(/(\d{1,2})\/(\d{1,2})\/(\d{4})/);
  if (!m) return '';
  return m[3] + '-' + ('0' + m[2]).slice(-2) + '-' + ('0' + m[1]).slice(-2);
}

function computeParticipantFromReports(igId, beforePoints, reports) {
  const targetMomo = String(igId || '').trim().toLowerCase();
  const itemTotals = {};
  for (let i = 0; i < reports.length; i++) {
    const r = reports[i];
    const iso = extractReportIso(r.date);
    if (!iso || iso < EVENT_START_ISO) continue;
    if (String(r.igId || '').trim().toLowerCase() !== targetMomo) continue;
    const items = r.items || {};
    for (let k = 0; k < ITEM_KEYS.length; k++) {
      const key = ITEM_KEYS[k];
      const qty = Number(items[key]) || 0;
      if (qty > 0) itemTotals[key] = (itemTotals[key] || 0) + qty;
    }
  }
  let addedPoints = 0;
  for (let k = 0; k < ITEM_KEYS.length; k++) {
    const key = ITEM_KEYS[k];
    const qty = Math.max(0, Math.floor(Number(itemTotals[key]) || 0));
    const bundle = ITEM_BUNDLES[key];
    if (bundle && bundle.pts > 0 && qty > 0) {
      addedPoints += Math.floor(qty / bundle.size) * bundle.pts;
    }
  }
  const currentPoints = (Number(beforePoints) || 0) + addedPoints;
  return { addedPoints: addedPoints, currentPoints: currentPoints };
}

function readAllEvents(eventSheet) {
  const lastRow = eventSheet.getLastRow();
  if (lastRow <= 1) return [];
  const raw = eventSheet.getRange(2, 1, lastRow - 1, EVENT_HEADERS.length).getValues();
  const display = eventSheet.getRange(2, 1, lastRow - 1, EVENT_HEADERS.length).getDisplayValues();
  const list = [];
  for (let i = 0; i < display.length; i++) {
    const r = display[i];
    const rv = raw[i];
    if (!r[1] && !r[2]) continue;
    const beforePts = Number(String(rv[3]).replace(/[^\d.-]/g, '')) || 0;
    list.push({
      id: Number(rv[0]) || i + 1,
      igId: String(r[1] || '').trim(),
      igName: String(r[2] || '').trim(),
      beforePoints: beforePts,
      note: String(r[6] || '').trim(),
      updatedAt: String(r[7] || '').trim()
    });
  }
  return list;
}

function eventParticipantToRow(p) {
  const beforePts = Number(p.beforePoints) || 0;
  const addedPts = p.addedPoints !== undefined && p.addedPoints !== null ? (Number(p.addedPoints) || 0) : 0;
  const curPts =
    p.currentPoints !== undefined && p.currentPoints !== null && String(p.currentPoints).trim() !== ''
      ? (Number(p.currentPoints) || 0)
      : Math.round((beforePts + addedPts) * 100) / 100;
  return [
    p.id,
    "'" + String(p.igId || ''),
    String(p.igName || ''),
    beforePts,
    addedPts,
    curPts,
    String(p.note || ''),
    "'" + String(p.updatedAt || '')
  ];
}

function syncEventsSheetWithReports(eventSheet, reports) {
  const existing = readAllEvents(eventSheet);
  if (existing.length === 0) return;
  const rows = existing.map(function (p) {
    const calc = computeParticipantFromReports(p.igId, p.beforePoints, reports);
    return eventParticipantToRow({
      id: p.id,
      igId: p.igId,
      igName: p.igName,
      beforePoints: p.beforePoints,
      addedPoints: calc.addedPoints,
      currentPoints: calc.currentPoints,
      note: p.note,
      updatedAt: p.updatedAt
    });
  });
  eventSheet.getRange(2, 1, rows.length, EVENT_HEADERS.length).setValues(rows);
}

function findRowById(sheet, id, startRow) {
  const firstDataRow = startRow || 2;
  const lastRow = sheet.getLastRow();
  if (lastRow < firstDataRow) return -1;
  const ids = sheet.getRange(firstDataRow, 1, lastRow - firstDataRow + 1, 1).getDisplayValues();
  const target = String(id).trim();
  for (let i = 0; i < ids.length; i++) {
    if (String(ids[i][0]).trim() === target) return i + firstDataRow;
  }
  return -1;
}

function jsonResponse(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(ContentService.MimeType.JSON);
}

function doGet() {
  try {
    const ss = getSpreadsheet();
    const userSheet = ensureSheet(ss, SHEET_USERS, USER_HEADERS);
    const reportSheet = ensureSheet(ss, SHEET_REPORTS, REPORT_HEADERS);
    const armorySheet = ensureArmorySheet(ss);
    const eventSheet = ensureEventsSheet(ss);

    const users = readAllUsers(userSheet);
    const reports = readAllReports(reportSheet, users);
    const weaponStock = readArmoryStock(armorySheet);
    const weaponLogs = readArmoryLogs(armorySheet);
    const events = readAllEvents(eventSheet);

    return jsonResponse({
      ok: true,
      sheetName: ss.getName(),
      sheetFileUrl: ss.getUrl(),
      isEmpty: users.length === 0 && reports.length === 0,
      users: users,
      reports: reports,
      weaponStock: weaponStock,
      weaponLogs: weaponLogs,
      events: events
    });
  } catch (err) {
    return jsonResponse({ ok: false, error: String(err.message || err) });
  }
}

function doPost(e) {
  const lock = LockService.getScriptLock();
  lock.waitLock(15000);
  try {
    const payload = JSON.parse((e && e.postData && e.postData.contents) || '{}');
    const action = payload.action;
    const ss = getSpreadsheet();
    const userSheet = ensureSheet(ss, SHEET_USERS, USER_HEADERS);
    const reportSheet = ensureSheet(ss, SHEET_REPORTS, REPORT_HEADERS);
    const armorySheet = ensureArmorySheet(ss);
    const eventSheet = ensureEventsSheet(ss);

    if (action === 'addReport') {
      reportSheet.insertRowAfter(1);
      reportSheet.getRange(2, 1, 1, REPORT_HEADERS.length).setValues([reportToRow(payload.report)]);
      reportSheet.getRange(2, 1, 1, REPORT_HEADERS.length).setBackground(null).setFontWeight('normal').setFontColor(null);
      syncEventsSheetWithReports(eventSheet, readAllReports(reportSheet, readAllUsers(userSheet)));
      return jsonResponse({ ok: true });
    }
    if (action === 'bulkAddReports') {
      const list = payload.reports || [];
      if (list.length > 0) {
        reportSheet.insertRowsAfter(1, list.length);
        const rows = list.map(reportToRow);
        reportSheet.getRange(2, 1, rows.length, REPORT_HEADERS.length).setValues(rows);
        reportSheet.getRange(2, 1, rows.length, REPORT_HEADERS.length).setBackground(null).setFontWeight('normal').setFontColor(null);
        syncEventsSheetWithReports(eventSheet, readAllReports(reportSheet, readAllUsers(userSheet)));
      }
      return jsonResponse({ ok: true, count: list.length });
    }
    if (action === 'updateReport') {
      const r = payload.report;
      const rowIdx = findRowById(reportSheet, r.id, 2);
      if (rowIdx > 0) reportSheet.getRange(rowIdx, 1, 1, REPORT_HEADERS.length).setValues([reportToRow(r)]);
      else {
        reportSheet.insertRowAfter(1);
        reportSheet.getRange(2, 1, 1, REPORT_HEADERS.length).setValues([reportToRow(r)]);
        reportSheet.getRange(2, 1, 1, REPORT_HEADERS.length).setBackground(null).setFontWeight('normal').setFontColor(null);
      }
      syncEventsSheetWithReports(eventSheet, readAllReports(reportSheet, readAllUsers(userSheet)));
      return jsonResponse({ ok: true });
    }
    if (action === 'deleteReport') {
      const rowIdx = findRowById(reportSheet, payload.id, 2);
      if (rowIdx > 0) {
        reportSheet.deleteRow(rowIdx);
        syncEventsSheetWithReports(eventSheet, readAllReports(reportSheet, readAllUsers(userSheet)));
      }
      return jsonResponse({ ok: true });
    }
    if (action === 'saveUser') {
      const u = payload.user;
      if (String(u.username || '') === '__sys_weapons__' || String(u.id) === '999999999') {
        cleanupLegacySysRow(userSheet);
        return jsonResponse({ ok: true });
      }
      const rowIdx = findRowById(userSheet, u.id, 2);
      if (rowIdx > 0) userSheet.getRange(rowIdx, 1, 1, USER_HEADERS.length).setValues([userToRow(u)]);
      else userSheet.appendRow(userToRow(u));
      return jsonResponse({ ok: true });
    }
    if (action === 'deleteUser') {
      const rowIdx = findRowById(userSheet, payload.id, 2);
      if (rowIdx > 0) userSheet.deleteRow(rowIdx);
      return jsonResponse({ ok: true });
    }
    if (action === 'saveWeaponStock') {
      const st = payload.weaponStock || {};
      writeArmoryStock(armorySheet, st.wrench, st.machete);
      return jsonResponse({ ok: true });
    }
    if (action === 'addWeaponLog') {
      const log = payload.log;
      armorySheet.insertRowAfter(2);
      armorySheet.getRange(3, 1, 1, ARMORY_HEADERS.length).setValues([armoryLogToRow(log)]);
      armorySheet.getRange(3, 1, 1, ARMORY_HEADERS.length).setBackground(null).setFontWeight('normal').setFontColor(null);

      const curStock = readArmoryStock(armorySheet);
      const key = log.weaponKey === 'machete' ? 'machete' : 'wrench';
      curStock[key] = Math.max(0, (Number(curStock[key]) || 0) - (Number(log.qty) || 1));
      writeArmoryStock(armorySheet, curStock.wrench, curStock.machete);

      const uRowIdx = findRowById(userSheet, log.userId, 2);
      if (uRowIdx > 0) {
        const wTitle = key === 'machete' ? 'Machete' : 'Cờ Lê';
        const issText = String(log.issuedBy || '').trim();
        const newSegment = issText ? wTitle + ' (' + issText + ' cấp)' : wTitle + ' (Được cấp)';
        const prevCell = String(userSheet.getRange(uRowIdx, 9).getDisplayValue() || '').trim();
        const parts = prevCell
          ? prevCell.split('|').map(function (s) { return s.trim(); }).filter(function (s) {
              return Boolean(s) && parseWeaponKey(s) !== key;
            })
          : [];
        parts.push(newSegment);
        userSheet.getRange(uRowIdx, 9).setValue(parts.join(' | '));
      }
      return jsonResponse({ ok: true });
    }
    if (action === 'updateWeaponLogStatus') {
      const rowIdx = findRowById(armorySheet, payload.id, 3);
      if (rowIdx > 0) {
        const curRow = armorySheet.getRange(rowIdx, 1, 1, ARMORY_HEADERS.length).getDisplayValues()[0];
        const prevStatus = parseArmoryStatus(curRow[6]);
        const nextStatus = parseArmoryStatus(payload.status);
        const wKey = parseWeaponKey(curRow[4]) === 'machete' ? 'machete' : 'wrench';
        const qty = Math.max(1, Number(curRow[5]) || 1);
        if (prevStatus !== nextStatus) {
          const curStock = readArmoryStock(armorySheet);
          if (prevStatus === 'Holding' && nextStatus === 'Returned') {
            curStock[wKey] = (Number(curStock[wKey]) || 0) + qty;
          } else if (prevStatus === 'Returned' && nextStatus === 'Holding') {
            curStock[wKey] = Math.max(0, (Number(curStock[wKey]) || 0) - qty);
          }
          writeArmoryStock(armorySheet, curStock.wrench, curStock.machete);
          armorySheet.getRange(rowIdx, 7).setValue(formatArmoryStatusVN(nextStatus));
        }
      }
      return jsonResponse({ ok: true });
    }
    if (action === 'deleteWeaponLog') {
      const rowIdx = findRowById(armorySheet, payload.id, 3);
      if (rowIdx > 0) armorySheet.deleteRow(rowIdx);
      return jsonResponse({ ok: true });
    }
    if (action === 'saveEventParticipant') {
      const p = payload.participant;
      const users = readAllUsers(userSheet);
      const reports = readAllReports(reportSheet, users);
      const calc = computeParticipantFromReports(p.igId, p.beforePoints, reports);
      const rowData = eventParticipantToRow({
        id: p.id,
        igId: p.igId,
        igName: p.igName,
        beforePoints: p.beforePoints,
        addedPoints: calc.addedPoints,
        currentPoints: calc.currentPoints,
        note: p.note,
        updatedAt: p.updatedAt
      });
      const rowIdx = findRowById(eventSheet, p.id, 2);
      if (rowIdx > 0) {
        eventSheet.getRange(rowIdx, 1, 1, EVENT_HEADERS.length).setValues([rowData]);
      } else {
        eventSheet.appendRow(rowData);
      }
      return jsonResponse({ ok: true });
    }
    if (action === 'deleteEventParticipant') {
      const rowIdx = findRowById(eventSheet, payload.id, 2);
      if (rowIdx > 0) eventSheet.deleteRow(rowIdx);
      return jsonResponse({ ok: true });
    }
    if (action === 'seedEvents') {
      const evList = payload.events || [];
      if (eventSheet.getLastRow() > 1) {
        eventSheet.getRange(2, 1, eventSheet.getLastRow() - 1, EVENT_HEADERS.length).clearContent();
      }
      if (evList.length > 0) {
        eventSheet.getRange(2, 1, evList.length, EVENT_HEADERS.length).setValues(evList.map(eventParticipantToRow));
      }
      return jsonResponse({ ok: true });
    }
    if (action === 'seedAll') {
      const users = (payload.users || []).filter(function (u) {
        return String(u.username || '') !== '__sys_weapons__' && String(u.id) !== '999999999';
      });
      const reports = payload.reports || [];
      const weaponStock = payload.weaponStock;
      const weaponLogs = payload.weaponLogs;
      const events = payload.events;

      cleanupLegacySysRow(userSheet);
      if (userSheet.getLastRow() > 1) {
        userSheet.getRange(2, 1, userSheet.getLastRow() - 1, Math.max(USER_HEADERS.length, userSheet.getLastColumn())).clearContent();
      }
      if (users.length > 0) {
        userSheet.getRange(2, 1, users.length, USER_HEADERS.length).setValues(users.map(userToRow));
      }

      if (reportSheet.getLastRow() > 1) {
        reportSheet.getRange(2, 1, reportSheet.getLastRow() - 1, REPORT_HEADERS.length).clearContent();
      }
      if (reports.length > 0) {
        reportSheet.getRange(2, 1, reports.length, REPORT_HEADERS.length).setValues(reports.map(reportToRow));
      }

      if (weaponStock) {
        writeArmoryStock(armorySheet, weaponStock.wrench, weaponStock.machete);
      }
      if (Array.isArray(weaponLogs)) {
        if (armorySheet.getLastRow() > 2) {
          armorySheet.getRange(3, 1, armorySheet.getLastRow() - 2, ARMORY_HEADERS.length).clearContent();
        }
        if (weaponLogs.length > 0) {
          armorySheet.getRange(3, 1, weaponLogs.length, ARMORY_HEADERS.length).setValues(weaponLogs.map(armoryLogToRow));
        }
      }
      if (Array.isArray(events)) {
        if (eventSheet.getLastRow() > 1) {
          eventSheet.getRange(2, 1, eventSheet.getLastRow() - 1, EVENT_HEADERS.length).clearContent();
        }
        if (events.length > 0) {
          eventSheet.getRange(2, 1, events.length, EVENT_HEADERS.length).setValues(events.map(eventParticipantToRow));
        }
      }
      return jsonResponse({ ok: true });
    }
    return jsonResponse({ ok: false, error: 'Unknown action: ' + action });
  } catch (err) {
    return jsonResponse({ ok: false, error: String(err.message || err) });
  } finally {
    lock.releaseLock();
  }
}
