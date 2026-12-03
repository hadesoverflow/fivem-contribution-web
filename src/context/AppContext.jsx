import React, { createContext, useCallback, useEffect, useReducer, useState } from 'react';
import { appReducer, getInitialAppState, appActions } from '../redux/store';
import { contributionApi } from '../api/contributionApi';
import { googleSheetApi } from '../api/googleSheetApi';
import { authenticateUser } from '../services/authService';
import { createReportRecord } from '../services/contributionService';
import { parseContributionsFromCsvText } from '../services/excelImportService';
import { initialUsers } from '../data/initialUsers';
import { normalizeUserWeapon } from '../data/weapons';
import {
  toSheetUser,
  fromSheetUser,
  buildSysWeaponsRow,
  extractSheetUsersAndWeapons
} from '../utils/sheetUserMapper';
import { useToast } from '../hooks/useToast';
import { useContributionStats } from '../hooks/useContributionStats';

export const AppContext = createContext(null);

export function AppProvider({ children }) {
  const [state, dispatch] = useReducer(appReducer, null, getInitialAppState);
  const [showModal, setShowModal] = useState('');
  const [editing, setEditing] = useState(null);
  const [sheetUrl, setSheetUrl] = useState(() => googleSheetApi.getScriptUrl());
  const [sheetStatus, setSheetStatus] = useState(() =>
    googleSheetApi.isConfigured() ? 'syncing' : 'local'
  );
  const [sheetName, setSheetName] = useState('');
  const [sheetFileUrl, setSheetFileUrl] = useState('');
  const [sheetError, setSheetError] = useState('');
  const [lastSyncTime, setLastSyncTime] = useState('');
  const { toast, notify } = useToast();

  useEffect(() => {
    if (!localStorage.getItem('fm_cleaned_demo_v3')) {
      localStorage.removeItem('fm_users');
      localStorage.removeItem('fm_users_v2');
      localStorage.removeItem('fm_users_live_v1');
      localStorage.removeItem('fm_reports');
      localStorage.removeItem('fm_reports_v2');
      localStorage.removeItem('fm_reports_v3');
      localStorage.removeItem('fm_reports_live_v1');
      localStorage.setItem('fm_cleaned_demo_v3', '1');
      dispatch(appActions.hydrateRemoteData({ users: initialUsers, reports: [] }));
    }
  }, []);

  useEffect(() => {
    contributionApi.saveUsers(state.users);
  }, [state.users]);

  useEffect(() => {
    contributionApi.saveReports(state.reports);
  }, [state.reports]);

  useEffect(() => {
    contributionApi.saveWeaponStock(state.weaponStock);
  }, [state.weaponStock]);

  useEffect(() => {
    contributionApi.saveWeaponLogs(state.weaponLogs);
  }, [state.weaponLogs]);

  useEffect(() => {
    contributionApi.saveSession(state.session);
  }, [state.session]);

  const syncFromSheet = useCallback(
    async (silent = false, overrideUrl) => {
      const targetUrl = (overrideUrl ?? sheetUrl).trim();
      if (!targetUrl || !targetUrl.startsWith('https://script.google.com/')) {
        setSheetStatus('local');
        return false;
      }
      if (!silent) setSheetStatus('syncing');
      try {
        const data = await googleSheetApi.fetchAll(targetUrl);
        setSheetName(data.sheetName || 'Google Sheet');
        if (data.sheetFileUrl) setSheetFileUrl(data.sheetFileUrl);
        setLastSyncTime(new Date().toLocaleTimeString('vi-VN'));

        const hasOnlyOldDemoUsers =
          Array.isArray(data.reports) &&
          data.reports.length === 0 &&
          !localStorage.getItem('fm_cleaned_sheet_demo_users_v1') &&
          Array.isArray(data.users) &&
          data.users.some(u => u.username === 'dinosaur') &&
          data.users.some(u => u.username === 'understar');

        if (data.isEmpty || hasOnlyOldDemoUsers) {
          localStorage.setItem('fm_cleaned_sheet_demo_users_v1', '1');
          await googleSheetApi.postAction(
            { action: 'seedAll', users: initialUsers.map(toSheetUser), reports: [] },
            targetUrl
          );
          dispatch(appActions.hydrateRemoteData({ users: initialUsers, reports: [] }));
        } else {
          const needsMigrationCheck = !localStorage.getItem('fm_migrated_mgr_prefix_v1');
          const localManagers = needsMigrationCheck
            ? contributionApi.getUsers().filter(u => u.role === 'Manager')
            : [];
          const localManagersById = new Set(localManagers.map(u => Number(u.id)));
          const localManagersByMomo = new Set(
            localManagers.map(u => String(u.igId || '').trim().toLowerCase()).filter(Boolean)
          );

          const { realRawUsers, embeddedWeapons } = extractSheetUsersAndWeapons(
            Array.isArray(data.users) ? data.users : []
          );

          const usersToBackfill = [];
          const mergedUsers = realRawUsers.length
            ? realRawUsers.map(raw => {
                const parsed = fromSheetUser(raw);
                const momoKey = String(parsed.igId || '').trim().toLowerCase();
                if (
                  needsMigrationCheck &&
                  !parsed.hasSheetManagerMarker &&
                  parsed.role !== 'Admin' &&
                  (localManagersById.has(Number(parsed.id)) ||
                    (momoKey && localManagersByMomo.has(momoKey)))
                ) {
                  parsed.role = 'Manager';
                  usersToBackfill.push({ ...parsed });
                }
                delete parsed.hasSheetManagerMarker;
                return parsed;
              })
            : undefined;

          const resolvedWeaponStock =
            embeddedWeapons?.weaponStock || data.weaponStock || undefined;
          const resolvedWeaponLogs =
            embeddedWeapons?.weaponLogs ||
            (Array.isArray(data.weaponLogs) ? data.weaponLogs : undefined);

          dispatch(
            appActions.hydrateRemoteData({
              users: mergedUsers,
              reports: Array.isArray(data.reports) ? data.reports : undefined,
              weaponStock: resolvedWeaponStock,
              weaponLogs: resolvedWeaponLogs
            })
          );

          if (needsMigrationCheck && Array.isArray(data.users)) {
            if (usersToBackfill.length > 0) {
              Promise.all(
                usersToBackfill.map(u => {
                  const clean = { ...u };
                  delete clean.hasSheetManagerMarker;
                  return googleSheetApi.postAction(
                    { action: 'saveUser', user: toSheetUser(clean) },
                    targetUrl
                  );
                })
              )
                .then(() => localStorage.setItem('fm_migrated_mgr_prefix_v1', '1'))
                .catch(() => {});
            } else {
              localStorage.setItem('fm_migrated_mgr_prefix_v1', '1');
            }
          }
        }
        setSheetStatus('connected');
        setSheetError('');
        if (!silent) notify('Đã đồng bộ dữ liệu mới nhất từ Google Sheet');
        return true;
      } catch (err) {
        const msg =
          err?.message === 'Failed to fetch'
            ? 'Bị chặn truy cập — hãy chọn "Bất kỳ ai (Anyone)" trong phần Quản lý triển khai của Apps Script'
            : err?.message || 'Kiểm tra lại URL';
        setSheetStatus('error');
        setSheetError(msg);
        if (!silent) notify('Lỗi kết nối Google Sheet: ' + msg);
        return false;
      }
    },
    [sheetUrl, notify]
  );

  useEffect(() => {
    if (!sheetUrl || !sheetUrl.startsWith('https://script.google.com/')) {
      setSheetStatus('local');
      return;
    }
    syncFromSheet(true, sheetUrl);
    const interval = setInterval(() => {
      if (document.visibilityState === 'visible') {
        syncFromSheet(true, sheetUrl);
      }
    }, 25000);
    return () => clearInterval(interval);
  }, [sheetUrl, syncFromSheet]);

  const currentUser =
    state.users.find(u => Number(u.id) === Number(state.session?.id)) ||
    state.users.find(
      u =>
        state.session?.igId &&
        String(u.igId || '').trim().toLowerCase() === String(state.session.igId).trim().toLowerCase()
    ) ||
    null;
  const stats = useContributionStats(state.reports, currentUser);

  const login = (username, password) => {
    const result = authenticateUser(state.users, username, password);
    if (!result.ok) {
      notify(result.error);
      return;
    }
    dispatch(appActions.loginSuccess(result.session));
  };

  const logout = () => dispatch(appActions.logout());
  const setPage = page => dispatch(appActions.setPage(page));
  const setSearch = query => dispatch(appActions.setSearch(query));

  const openCreateReport = () => {
    setEditing(null);
    setShowModal('report');
  };

  const openEditReport = report => {
    setEditing(report);
    setShowModal('report');
  };

  const openCreateUser = () => {
    setEditing(null);
    setShowModal('user');
  };

  const openEditUser = user => {
    if (!stats.isAdmin && user.role === 'Admin') {
      notify('Quản Lý không thể chỉnh sửa tài khoản Admin.');
      return;
    }
    if (!stats.isAdmin && user.role === 'Manager' && user.id !== currentUser?.id) {
      notify('Chỉ Admin mới có quyền chỉnh sửa tài khoản Quản Lý khác.');
      return;
    }
    setEditing({ ...user, type: 'user' });
    setShowModal('user');
  };

  const openSheetModal = () => {
    setShowModal('sheet');
  };

  const closeModal = () => {
    setShowModal('');
    setEditing(null);
  };

  const pushToSheet = async (payload, silentUnsupported = false) => {
    if (!googleSheetApi.isConfigured()) return;
    try {
      setSheetStatus('syncing');
      await googleSheetApi.postAction(payload);
      setSheetStatus('connected');
      setLastSyncTime(new Date().toLocaleTimeString('vi-VN'));
    } catch (err) {
      if (silentUnsupported && String(err?.message || '').includes('Unknown action')) {
        setSheetStatus('connected');
        return;
      }
      setSheetStatus('error');
      notify('Đã lưu trên máy nhưng chưa đẩy được lên Google Sheet');
    }
  };

  const saveReport = data => {
    if (!currentUser) return;
    if (editing && !editing.type) {
      const updated = { ...editing, ...data };
      dispatch(appActions.updateReport(editing.id, data));
      notify('Đã cập nhật báo cáo');
      pushToSheet({ action: 'updateReport', report: updated });
    } else {
      const record = createReportRecord(data, currentUser);
      dispatch(appActions.addReport(record));
      notify(
        googleSheetApi.isConfigured()
          ? 'Đã gửi báo cáo và đồng bộ về Google Sheet'
          : 'Đã thêm báo cáo cống hiến'
      );
      pushToSheet({ action: 'addReport', report: record });
    }
    closeModal();
  };

  const deleteReport = id => {
    if (confirm('Bạn chắc chắn muốn xóa báo cáo này?')) {
      dispatch(appActions.deleteReport(id));
      notify('Đã xóa báo cáo');
      pushToSheet({ action: 'deleteReport', id });
    }
  };

  const saveUser = data => {
    const cleanMomo = String(data.igId || '').trim();
    const duplicate = state.users.some(
      u =>
        u.id !== editing?.id &&
        (String(u.igId || '').trim().toLowerCase() === cleanMomo.toLowerCase() ||
          String(u.username || '').trim().toLowerCase() === cleanMomo.toLowerCase())
    );
    if (duplicate) {
      notify('Mã Momo này đã được đăng ký cho tài khoản khác');
      return;
    }

    if (editing?.type === 'user') {
      if (!stats.isAdmin && editing.role === 'Admin') {
        notify('Quản Lý không thể chỉnh sửa tài khoản Admin.');
        return;
      }
      const nextRole = stats.isAdmin
        ? editing.role === 'Admin'
          ? 'Admin'
          : data.role === 'Manager'
            ? 'Manager'
            : 'User'
        : editing.role;

      const nextWeapon = normalizeUserWeapon(data.weapon ?? editing.weapon);
      const updatedUser = {
        ...editing,
        ...data,
        role: nextRole,
        weapon: nextWeapon,
        igId: cleanMomo,
        username: editing.username === 'admin' && cleanMomo === '1000' ? 'admin' : cleanMomo,
        password: data.password || editing.password
      };
      delete updatedUser.type;
      dispatch(
        appActions.updateUser(editing.id, {
          ...data,
          role: nextRole,
          weapon: nextWeapon,
          igId: cleanMomo,
          username: updatedUser.username
        })
      );
      notify('Đã cập nhật tài khoản');
      pushToSheet({ action: 'saveUser', user: toSheetUser(updatedUser) });
    } else {
      const nextRole = stats.isAdmin && data.role === 'Manager' ? 'Manager' : 'User';
      const nextWeapon = normalizeUserWeapon(data.weapon);
      const newUser = {
        ...data,
        igId: cleanMomo,
        username: cleanMomo,
        role: nextRole,
        weapon: nextWeapon,
        status: data.status || 'Active',
        id: Date.now(),
        created: new Date().toLocaleDateString('vi-VN')
      };
      dispatch(appActions.addUser(newUser));
      notify('Đã tạo tài khoản thành viên');
      pushToSheet({ action: 'saveUser', user: toSheetUser(newUser) });
    }
    closeModal();
  };

  const toggleUserLock = id => {
    const target = state.users.find(u => u.id === id);
    if (!target) return;
    if (!stats.isAdmin && (target.role === 'Admin' || target.role === 'Manager')) {
      notify('Chỉ Admin mới có quyền khóa tài khoản Quản Lý hoặc Admin.');
      return;
    }
    dispatch(appActions.toggleUserStatus(id));
    const nextStatus = target.status === 'Active' ? 'Locked' : 'Active';
    pushToSheet({ action: 'saveUser', user: toSheetUser({ ...target, status: nextStatus }) });
  };

  const deleteUser = id => {
    if (!stats.isAdmin) {
      notify('Vai trò Quản Lý không có quyền xóa người dùng.');
      return;
    }
    if (currentUser && id === currentUser.id) {
      notify('Không thể tự xóa tài khoản Admin đang đăng nhập.');
      return;
    }
    if (confirm('Bạn chắc chắn muốn xóa tài khoản người dùng này?')) {
      dispatch(appActions.deleteUser(id));
      notify('Đã xóa tài khoản');
      pushToSheet({ action: 'deleteUser', id }, true);
    }
  };

  const syncWeaponsStateToSheet = (nextStock, nextLogs) => {
    pushToSheet({
      action: 'saveUser',
      user: buildSysWeaponsRow(nextStock, nextLogs)
    });
  };

  const updateWeaponStock = nextStock => {
    if (!stats.isStaff) return;
    const mergedStock = { ...state.weaponStock, ...nextStock };
    dispatch(appActions.setWeaponStock(nextStock));
    notify('Đã cập nhật tồn kho vũ khí');
    syncWeaponsStateToSheet(mergedStock, state.weaponLogs);
  };

  const issueWeapon = logRecord => {
    if (!stats.isStaff) return;
    const curStock = Number(state.weaponStock?.[logRecord.weaponKey]) || 0;
    const nextStock = {
      ...state.weaponStock,
      [logRecord.weaponKey]: Math.max(0, curStock - (Number(logRecord.qty) || 0))
    };
    const nextLogs = [logRecord, ...state.weaponLogs];

    dispatch(appActions.addWeaponLog(logRecord));
    syncWeaponsStateToSheet(nextStock, nextLogs);

    const recipient = state.users.find(u => Number(u.id) === Number(logRecord.userId));
    if (recipient && normalizeUserWeapon(recipient.weapon) !== logRecord.weaponKey) {
      dispatch(appActions.updateUser(recipient.id, { weapon: logRecord.weaponKey }));
      pushToSheet({
        action: 'saveUser',
        user: toSheetUser({ ...recipient, weapon: logRecord.weaponKey })
      });
    }

    notify(
      `Đã cấp phát ${logRecord.qty} ${logRecord.weaponKey === 'machete' ? 'Machete' : 'Cờ Lê'} cho ${logRecord.igName} (bởi ${logRecord.issuedBy})`
    );
  };

  const changeWeaponStatus = (id, status) => {
    if (!stats.isStaff) return;
    const target = state.weaponLogs.find(w => w.id === id);
    if (!target || target.status === status) return;

    let nextStockVal = Number(state.weaponStock?.[target.weaponKey]) || 0;
    if (target.status === 'Holding' && status === 'Returned') {
      nextStockVal += Number(target.qty) || 0;
    } else if (target.status === 'Returned' && status === 'Holding') {
      nextStockVal = Math.max(0, nextStockVal - (Number(target.qty) || 0));
    }
    const nextStock = { ...state.weaponStock, [target.weaponKey]: nextStockVal };
    const nextLogs = state.weaponLogs.map(w => (w.id === id ? { ...w, status } : w));

    dispatch(appActions.updateWeaponLogStatus(id, status));
    syncWeaponsStateToSheet(nextStock, nextLogs);

    const recipient = state.users.find(u => Number(u.id) === Number(target.userId));
    if (recipient) {
      const stillHolding = nextLogs.find(
        l => Number(l.userId) === Number(recipient.id) && l.status === 'Holding'
      );
      const nextUserWeapon = stillHolding ? stillHolding.weaponKey : 'unarmed';
      if (normalizeUserWeapon(recipient.weapon) !== nextUserWeapon) {
        dispatch(appActions.updateUser(recipient.id, { weapon: nextUserWeapon }));
        pushToSheet({
          action: 'saveUser',
          user: toSheetUser({ ...recipient, weapon: nextUserWeapon })
        });
      }
    }

    notify(status === 'Returned' ? 'Đã thu hồi vũ khí về kho' : 'Đã cập nhật trạng thái vũ khí');
  };

  const removeWeaponLog = id => {
    if (!stats.isAdmin) return;
    if (confirm('Bạn chắc chắn muốn xóa bản ghi vũ khí này?')) {
      const nextLogs = state.weaponLogs.filter(w => w.id !== id);
      dispatch(appActions.deleteWeaponLog(id));
      notify('Đã xóa bản ghi vũ khí');
      syncWeaponsStateToSheet(state.weaponStock, nextLogs);
    }
  };

  const connectSheetUrl = async newUrl => {
    const clean = String(newUrl || '').trim();
    if (!clean.startsWith('https://script.google.com/')) {
      notify('URL không hợp lệ. Hãy dán link Web App bắt đầu bằng https://script.google.com/...');
      return false;
    }
    googleSheetApi.setScriptUrl(clean);
    setSheetUrl(clean);
    return syncFromSheet(false, clean);
  };

  const disconnectSheet = () => {
    googleSheetApi.setScriptUrl('');
    const envUrl = googleSheetApi.getEnvScriptUrl();
    setSheetUrl(envUrl);
    if (!envUrl) {
      setSheetStatus('local');
      setSheetName('');
      notify('Đã ngắt kết nối Google Sheet (chuyển về lưu trữ trình duyệt)');
    } else {
      notify('Đang dùng URL mặc định từ hệ thống');
    }
  };

  const pushAllToSheet = async () => {
    if (!googleSheetApi.isConfigured()) {
      notify('Vui lòng kết nối URL Google Apps Script trước.');
      return;
    }
    setSheetStatus('syncing');
    try {
      await googleSheetApi.postAction({
        action: 'seedAll',
        users: [
          ...state.users.map(toSheetUser),
          buildSysWeaponsRow(state.weaponStock, state.weaponLogs)
        ],
        reports: state.reports
      });
      setSheetStatus('connected');
      setLastSyncTime(new Date().toLocaleTimeString('vi-VN'));
      notify('Đã đẩy toàn bộ tài khoản & báo cáo hiện tại lên Google Sheet!');
    } catch (err) {
      setSheetStatus('error');
      notify('Không thể đẩy dữ liệu: ' + (err.message || 'Lỗi kết nối'));
    }
  };

  const importCsvReports = async csvText => {
    try {
      const imported = parseContributionsFromCsvText(csvText, state.users, currentUser);
      if (imported.length === 0) {
        notify('Không tìm thấy dòng dữ liệu hợp lệ trong file CSV.');
        return 0;
      }
      dispatch(appActions.bulkAddReports(imported));
      if (googleSheetApi.isConfigured()) {
        await pushToSheet({ action: 'bulkAddReports', reports: imported });
        notify(`Đã nhập ${imported.length} bản ghi từ Excel/CSV và đẩy lên Google Sheet!`);
      } else {
        notify(`Đã nhập ${imported.length} bản ghi từ file Excel/CSV!`);
      }
      return imported.length;
    } catch (err) {
      notify(err.message || 'Lỗi đọc file CSV');
      return 0;
    }
  };

  const value = {
    users: state.users,
    reports: state.reports,
    weaponStock: state.weaponStock,
    weaponLogs: state.weaponLogs,
    session: state.session,
    page: state.page,
    search: state.search,
    currentUser,
    ...stats,
    toast,
    notify,
    showModal,
    editing,
    sheetUrl,
    sheetStatus,
    sheetName,
    sheetFileUrl,
    sheetError,
    lastSyncTime,
    login,
    logout,
    setPage,
    setSearch,
    openCreateReport,
    openEditReport,
    openCreateUser,
    openEditUser,
    openSheetModal,
    closeModal,
    saveReport,
    deleteReport,
    saveUser,
    toggleUserLock,
    deleteUser,
    updateWeaponStock,
    issueWeapon,
    changeWeaponStatus,
    removeWeaponLog,
    syncFromSheet,
    connectSheetUrl,
    disconnectSheet,
    pushAllToSheet,
    importCsvReports
  };

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}
