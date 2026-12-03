const SHEET_REPORTS = 'Reports';
const SHEET_USERS = 'Users';
const SHEET_WEAPONS = 'Weapons';
const SHEET_WEAPON_STOCK = 'WeaponStock';

const REPORT_HEADERS = [
  'ID', 'UserID', 'Mã IG', 'Tên IG',
  'Hoa Mỹ Nhân', 'Lá Hoa Mỹ Nhân', 'Trái Đu Đủ', 'Lá Đu Đủ',
  'Mảnh Tinh Thạch', 'Trái Bom', 'Thẻ Cần Thủ', 'Thẻ Đá', 'Băng Gạc Trắng',
  'Tổng Số Lượng', 'Tiền IG', 'Thời Gian', 'Ghi Chú'
];

const USER_HEADERS = [
  'ID', 'Username', 'Password', 'Mã IG', 'Tên IG', 'Vai Trò', 'Trạng Thái', 'Ngày Tạo'
];

const WEAPON_LOG_HEADERS = [
  'ID', 'UserID', 'Mã Momo', 'Tên IG', 'Loại Vũ Khí', 'Số Lượng', 'Trạng Thái', 'Người Cấp', 'Thời Gian', 'Ghi Chú'
];

const WEAPON_STOCK_HEADERS = ['Cờ Lê', 'Machete'];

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
  }
  return sheet;
}

function readAllUsers(sheet) {
  const lastRow = sheet.getLastRow();
  if (lastRow <= 1) return [];
  const display = sheet.getRange(2, 1, lastRow - 1, USER_HEADERS.length).getDisplayValues();
  const users = [];
  for (let i = 0; i < display.length; i++) {
    const r = display[i];
    const rawUsername = String(r[1] || '').trim();
    const prefixMatch = rawUsername.match(/^(adm|mgr|usr)(?:\+(wrench|machete|unarmed))?:(.*)$/i);
    const prefixRole = prefixMatch ? prefixMatch[1].toLowerCase() : '';
    const prefixWeapon = prefixMatch && prefixMatch[2] ? prefixMatch[2].toLowerCase() : 'unarmed';
    const cleanUsername = prefixMatch ? prefixMatch[3].trim() : rawUsername;
    const igName = String(r[4] || '').trim();
    if (!cleanUsername && !igName) continue;
    const roleCell = String(r[5] || '').trim();
    const roleLower = roleCell.toLowerCase();
    const resolvedRole =
      roleCell === 'Admin' || roleLower === 'admin' || prefixRole === 'adm'
        ? 'Admin'
        : roleCell === 'Manager' || roleLower === 'manager' || roleLower === 'quản lý' || prefixRole === 'mgr'
          ? 'Manager'
          : 'User';

    users.push({
      id: Number(r[0]) || i + 1,
      username: rawUsername || igName.toLowerCase().replace(/\s+/g, ''),
      password: String(r[2] || 'user123'),
      igId: String(r[3] || String(1000 + i + 1)).trim(),
      igName: igName || cleanUsername,
      role: resolvedRole,
      weapon: prefixWeapon,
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

function readWeaponStock(sheet) {
  if (sheet.getLastRow() <= 1) return { wrench: 0, machete: 0 };
  const row = sheet.getRange(2, 1, 1, 2).getValues()[0];
  return {
    wrench: Math.max(0, Number(row[0]) || 0),
    machete: Math.max(0, Number(row[1]) || 0)
  };
}

function readWeaponLogs(sheet) {
  const lastRow = sheet.getLastRow();
  if (lastRow <= 1) return [];
  const display = sheet.getRange(2, 1, lastRow - 1, WEAPON_LOG_HEADERS.length).getDisplayValues();
  const logs = [];
  for (let i = 0; i < display.length; i++) {
    const r = display[i];
    if (!r[0] && !r[2] && !r[3]) continue;
    logs.push({
      id: Number(r[0]) || Date.now() + i,
      userId: Number(r[1]) || 0,
      igId: String(r[2] || '').trim(),
      igName: String(r[3] || '').trim(),
      weaponKey: String(r[4] || '').trim() === 'machete' ? 'machete' : 'wrench',
      qty: Math.max(1, Number(r[5]) || 1),
      status: String(r[6] || 'Holding').trim(),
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
    u.id, String(u.username || ''), String(u.password || ''),
    "'" + String(u.igId || ''), String(u.igName || ''),
    String(u.role || 'User'), String(u.status || 'Active'), "'" + String(u.created || '')
  ];
}

function weaponLogToRow(w) {
  return [
    w.id, w.userId || '', "'" + String(w.igId || ''), String(w.igName || ''),
    String(w.weaponKey || 'wrench'), Number(w.qty) || 1,
    String(w.status || 'Holding'), String(w.issuedBy || ''),
    "'" + String(w.date || ''), String(w.note || '')
  ];
}

function findRowById(sheet, id) {
  const lastRow = sheet.getLastRow();
  if (lastRow <= 1) return -1;
  const ids = sheet.getRange(2, 1, lastRow - 1, 1).getDisplayValues();
  const target = String(id).trim();
  for (let i = 0; i < ids.length; i++) {
    if (String(ids[i][0]).trim() === target) return i + 2;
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
    const weaponSheet = ensureSheet(ss, SHEET_WEAPONS, WEAPON_LOG_HEADERS);
    const stockSheet = ensureSheet(ss, SHEET_WEAPON_STOCK, WEAPON_STOCK_HEADERS);
    const users = readAllUsers(userSheet);
    const reports = readAllReports(reportSheet, users);
    const weaponLogs = readWeaponLogs(weaponSheet);
    const weaponStock = readWeaponStock(stockSheet);
    return jsonResponse({
      ok: true,
      sheetName: ss.getName(),
      sheetFileUrl: ss.getUrl(),
      isEmpty: users.length === 0 && reports.length === 0,
      users: users,
      reports: reports,
      weaponStock: weaponStock,
      weaponLogs: weaponLogs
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
    const weaponSheet = ensureSheet(ss, SHEET_WEAPONS, WEAPON_LOG_HEADERS);
    const stockSheet = ensureSheet(ss, SHEET_WEAPON_STOCK, WEAPON_STOCK_HEADERS);

    if (action === 'addReport') {
      reportSheet.insertRowBefore(2);
      reportSheet.getRange(2, 1, 1, REPORT_HEADERS.length).setValues([reportToRow(payload.report)]);
      reportSheet.getRange(2, 1, 1, REPORT_HEADERS.length).setBackground(null).setFontWeight('normal').setFontColor(null);
      return jsonResponse({ ok: true });
    }
    if (action === 'bulkAddReports') {
      const list = payload.reports || [];
      if (list.length > 0) {
        reportSheet.insertRowsBefore(2, list.length);
        const rows = list.map(reportToRow);
        reportSheet.getRange(2, 1, rows.length, REPORT_HEADERS.length).setValues(rows);
        reportSheet.getRange(2, 1, rows.length, REPORT_HEADERS.length).setBackground(null).setFontWeight('normal').setFontColor(null);
      }
      return jsonResponse({ ok: true, count: list.length });
    }
    if (action === 'updateReport') {
      const r = payload.report;
      const rowIdx = findRowById(reportSheet, r.id);
      if (rowIdx > 0) reportSheet.getRange(rowIdx, 1, 1, REPORT_HEADERS.length).setValues([reportToRow(r)]);
      else {
        reportSheet.insertRowBefore(2);
        reportSheet.getRange(2, 1, 1, REPORT_HEADERS.length).setValues([reportToRow(r)]);
      }
      return jsonResponse({ ok: true });
    }
    if (action === 'deleteReport') {
      const rowIdx = findRowById(reportSheet, payload.id);
      if (rowIdx > 0) reportSheet.deleteRow(rowIdx);
      return jsonResponse({ ok: true });
    }
    if (action === 'saveUser') {
      const u = payload.user;
      const rowIdx = findRowById(userSheet, u.id);
      if (rowIdx > 0) userSheet.getRange(rowIdx, 1, 1, USER_HEADERS.length).setValues([userToRow(u)]);
      else userSheet.appendRow(userToRow(u));
      return jsonResponse({ ok: true });
    }
    if (action === 'deleteUser') {
      const rowIdx = findRowById(userSheet, payload.id);
      if (rowIdx > 0) userSheet.deleteRow(rowIdx);
      return jsonResponse({ ok: true });
    }
    if (action === 'saveWeaponStock') {
      const st = payload.weaponStock || {};
      stockSheet.getRange(2, 1, 1, 2).setValues([[Number(st.wrench) || 0, Number(st.machete) || 0]]);
      return jsonResponse({ ok: true });
    }
    if (action === 'addWeaponLog') {
      const log = payload.log;
      weaponSheet.insertRowBefore(2);
      weaponSheet.getRange(2, 1, 1, WEAPON_LOG_HEADERS.length).setValues([weaponLogToRow(log)]);
      weaponSheet.getRange(2, 1, 1, WEAPON_LOG_HEADERS.length).setBackground(null).setFontWeight('normal').setFontColor(null);
      const curStock = readWeaponStock(stockSheet);
      const key = log.weaponKey === 'machete' ? 'machete' : 'wrench';
      curStock[key] = Math.max(0, (Number(curStock[key]) || 0) - (Number(log.qty) || 1));
      stockSheet.getRange(2, 1, 1, 2).setValues([[curStock.wrench, curStock.machete]]);
      return jsonResponse({ ok: true });
    }
    if (action === 'updateWeaponLogStatus') {
      const rowIdx = findRowById(weaponSheet, payload.id);
      if (rowIdx > 0) {
        const curRow = weaponSheet.getRange(rowIdx, 1, 1, WEAPON_LOG_HEADERS.length).getDisplayValues()[0];
        const prevStatus = String(curRow[6] || 'Holding').trim();
        const nextStatus = String(payload.status || 'Holding').trim();
        const wKey = String(curRow[4] || '').trim() === 'machete' ? 'machete' : 'wrench';
        const qty = Math.max(1, Number(curRow[5]) || 1);
        if (prevStatus !== nextStatus) {
          const curStock = readWeaponStock(stockSheet);
          if (prevStatus === 'Holding' && nextStatus === 'Returned') {
            curStock[wKey] = (Number(curStock[wKey]) || 0) + qty;
          } else if (prevStatus === 'Returned' && nextStatus === 'Holding') {
            curStock[wKey] = Math.max(0, (Number(curStock[wKey]) || 0) - qty);
          }
          stockSheet.getRange(2, 1, 1, 2).setValues([[curStock.wrench, curStock.machete]]);
          weaponSheet.getRange(rowIdx, 7).setValue(nextStatus);
        }
      }
      return jsonResponse({ ok: true });
    }
    if (action === 'deleteWeaponLog') {
      const rowIdx = findRowById(weaponSheet, payload.id);
      if (rowIdx > 0) weaponSheet.deleteRow(rowIdx);
      return jsonResponse({ ok: true });
    }
    if (action === 'seedAll') {
      const users = payload.users || [];
      const reports = payload.reports || [];
      if (userSheet.getLastRow() > 1) userSheet.getRange(2, 1, userSheet.getLastRow() - 1, USER_HEADERS.length).clearContent();
      if (users.length > 0) userSheet.getRange(2, 1, users.length, USER_HEADERS.length).setValues(users.map(userToRow));
      if (reportSheet.getLastRow() > 1) reportSheet.getRange(2, 1, reportSheet.getLastRow() - 1, REPORT_HEADERS.length).clearContent();
      if (reports.length > 0) reportSheet.getRange(2, 1, reports.length, REPORT_HEADERS.length).setValues(reports.map(reportToRow));
      return jsonResponse({ ok: true });
    }
    return jsonResponse({ ok: false, error: 'Unknown action: ' + action });
  } catch (err) {
    return jsonResponse({ ok: false, error: String(err.message || err) });
  } finally {
    lock.releaseLock();
  }
}
