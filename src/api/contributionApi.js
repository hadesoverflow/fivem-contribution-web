import { storageClient } from './client';
import { initialUsers } from '../data/initialUsers';
import { initialReports } from '../data/initialReports';
import { initialEventParticipants } from '../data/initialEvents';
import { INITIAL_WEAPON_STOCK, INITIAL_WEAPON_LOGS } from '../data/weapons';
import { fromSheetUser } from '../utils/sheetUserMapper';

export const STORAGE_KEYS = {
  USERS: 'fm_users_live_v1',
  REPORTS: 'fm_reports_live_v1',
  WEAPON_STOCK: 'fm_weapon_stock_v1',
  WEAPON_LOGS: 'fm_weapon_logs_v1',
  EVENTS: 'fm_event_participants_v1',
  SESSION: 'fm_session'
};

export const contributionApi = {
  getUsers() {
    const saved = storageClient.get(STORAGE_KEYS.USERS, null);
    const list = Array.isArray(saved) && saved.length > 0 ? saved : initialUsers;
    return list.map(fromSheetUser);
  },
  saveUsers(users) {
    storageClient.set(STORAGE_KEYS.USERS, users);
  },
  getReports() {
    return storageClient.get(STORAGE_KEYS.REPORTS, null) || initialReports;
  },
  saveReports(reports) {
    storageClient.set(STORAGE_KEYS.REPORTS, reports);
  },
  getWeaponStock() {
    return storageClient.get(STORAGE_KEYS.WEAPON_STOCK, null) || INITIAL_WEAPON_STOCK;
  },
  saveWeaponStock(stock) {
    storageClient.set(STORAGE_KEYS.WEAPON_STOCK, stock);
  },
  getWeaponLogs() {
    return storageClient.get(STORAGE_KEYS.WEAPON_LOGS, null) || INITIAL_WEAPON_LOGS;
  },
  saveWeaponLogs(logs) {
    storageClient.set(STORAGE_KEYS.WEAPON_LOGS, logs);
  },
  getEvents() {
    const saved = storageClient.get(STORAGE_KEYS.EVENTS, null);
    return Array.isArray(saved) && saved.length > 0 ? saved : initialEventParticipants;
  },
  saveEvents(events) {
    storageClient.set(STORAGE_KEYS.EVENTS, events);
  },
  getSession() {
    return storageClient.get(STORAGE_KEYS.SESSION, null);
  },
  saveSession(session) {
    if (session) storageClient.set(STORAGE_KEYS.SESSION, session);
    else storageClient.remove(STORAGE_KEYS.SESSION);
  }
};
