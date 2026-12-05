import React, { createContext, useCallback, useEffect, useReducer, useState } from 'react';
import { appReducer, getInitialAppState, appActions } from '../redux/store';
import { contributionApi } from '../api/contributionApi';
import { googleSheetApi } from '../api/googleSheetApi';
import { authenticateUser } from '../services/authService';
import { createReportRecord } from '../services/contributionService';
import { parseContributionsFromCsvText } from '../services/excelImportService';
import { initialUsers } from '../data/initialUsers';
import {
  EVENT_START_ISO,
  computeParticipantEventStats,
  initialEventParticipants
} from '../data/initialEvents';
import { formatWeaponsForSheet, normalizeUserWeapons, pickPrimaryWeapon } from '../data/weapons';
import { formatNowVN } from '../utils/dateUtils';
import {
  toSheetUser,
  fromSheetUser,
  isRootAdminAccount,
  filterOutLegacySysRows,
  LEGACY_SYS_WEAPONS_ROW_ID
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
    contributionApi.saveEvents(state.events);
  }, [state.events]);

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
          const { realRawUsers, hasLegacySysRow } = filterOutLegacySysRows(
            Array.isArray(data.users) ? data.users : []
          );

          if (hasLegacySysRow) {
            googleSheetApi
              .postAction({ action: 'deleteUser', id: LEGACY_SYS_WEAPONS_ROW_ID }, targetUrl)
              .catch(() => { });
          }

          const remoteLogs = Array.isArray(data.weaponLogs) ? data.weaponLogs : [];
          const mergedUsers = realRawUsers.length
            ? realRawUsers.map(raw => {
              const parsed = fromSheetUser(raw);
              const parsedMomo = String(parsed.igId || '').trim().toLowerCase();
              const userHoldingLogs = remoteLogs.filter(
                l =>
                  l.status === 'Holding' &&
                  (Number(l.userId) === Number(parsed.id) ||
                    (parsedMomo && String(l.igId || '').trim().toLowerCase() === parsedMomo))
              );

              let needsSheetHeal =
                isRootAdminAccount(parsed) && String(raw.role || '').trim() !== 'Admin';

              if (userHoldingLogs.length > 0) {
                const byKey = new Map(parsed.weapons.map(w => [w.key, w]));
                for (const hl of userHoldingLogs) {
                  const prev = byKey.get(hl.weaponKey);
                  const nextIss = String(hl.issuedBy || '').trim();
                  if (!prev || prev.source !== 'issued' || (nextIss && prev.issuer !== nextIss)) {
                    byKey.set(hl.weaponKey, {
                      key: hl.weaponKey,
                      source: 'issued',
                      issuer: nextIss
                    });
                    needsSheetHeal = true;
                  }
                }
                parsed.weapons = ['wrench', 'machete', 'unarmed']
                  .filter(k => byKey.has(k))
                  .map(k => byKey.get(k));
                const primary = pickPrimaryWeapon(parsed.weapons);
                parsed.weapon = primary ? primary.key : 'unarmed';
                parsed.weaponSource = primary ? primary.source : '';
                parsed.weaponIssuer = primary ? primary.issuer : '';
                parsed.weaponLabel = formatWeaponsForSheet(parsed.weapons);
              }

              if (needsSheetHeal) {
                googleSheetApi
                  .postAction({ action: 'saveUser', user: toSheetUser(parsed) }, targetUrl)
                  .catch(() => { });
              }
              return parsed;
            })
            : undefined;

          let resolvedEvents;
          if (Array.isArray(data.events)) {
            if (data.events.length > 0) {
              resolvedEvents = data.events;
            } else if (!localStorage.getItem('fm_seeded_event_data_v1')) {
              localStorage.setItem('fm_seeded_event_data_v1', '1');
              const remoteReps = Array.isArray(data.reports) ? data.reports : [];
              resolvedEvents = initialEventParticipants.map(p => {
                const st = computeParticipantEventStats(p, remoteReps, EVENT_START_ISO);
                return { ...p, addedPoints: st.addedPoints, currentPoints: st.participatingPoints };
              });
              googleSheetApi
                .postAction(
                  { action: 'seedEvents', events: resolvedEvents },
                  targetUrl
                )
                .catch(() => { });
            } else {
              resolvedEvents = [];
            }
          }

          dispatch(
            appActions.hydrateRemoteData({
              users: mergedUsers,
              reports: Array.isArray(data.reports) ? data.reports : undefined,
              weaponStock: data.weaponStock || undefined,
              weaponLogs: Array.isArray(data.weaponLogs) ? data.weaponLogs : undefined,
              events: resolvedEvents
            })
          );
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
      if (String(err?.message || '').includes('Unknown action')) {
        setSheetStatus('connected');
        if (!silentUnsupported) {
          notify('Hãy cập nhật mã Code.gs mới trên Apps Script để đồng bộ sheet System Armory');
        }
        return;
      }
      setSheetStatus('error');
      notify('Đã lưu trên máy nhưng chưa đẩy được lên Google Sheet');
    }
  };

  const syncMatchingEventParticipant = (targetIgId, nextReportsList) => {
    const key = String(targetIgId || '').trim().toLowerCase();
    if (!key) return;
    const matched = state.events.find(
      ev => String(ev.igId || '').trim().toLowerCase() === key
    );
    if (!matched) return;
    const st = computeParticipantEventStats(matched, nextReportsList, EVENT_START_ISO);
    const updatedAt = formatNowVN();
    const updated = {
      ...matched,
      addedPoints: st.addedPoints,
      currentPoints: st.participatingPoints,
      updatedAt
    };
    dispatch(
      appActions.updateEvent(matched.id, {
        addedPoints: st.addedPoints,
        currentPoints: st.participatingPoints,
        updatedAt
      })
    );
    pushToSheet({ action: 'saveEventParticipant', participant: updated }, true);
  };

  const saveReport = data => {
    if (!currentUser) return;
    if (editing && !editing.type) {
      const updated = { ...editing, ...data };
      const nextReports = state.reports.map(r => (r.id === editing.id ? updated : r));
      dispatch(appActions.updateReport(editing.id, data));
      notify('Đã cập nhật báo cáo');
      pushToSheet({ action: 'updateReport', report: updated });
      syncMatchingEventParticipant(updated.igId, nextReports);
    } else {
      const record = createReportRecord(data, currentUser);
      const nextReports = [record, ...state.reports];
      dispatch(appActions.addReport(record));
      notify(
        googleSheetApi.isConfigured()
          ? 'Đã gửi báo cáo và đồng bộ về Google Sheet'
          : 'Đã thêm báo cáo cống hiến'
      );
      pushToSheet({ action: 'addReport', report: record });
      syncMatchingEventParticipant(record.igId, nextReports);
    }
    closeModal();
  };

  const deleteReport = id => {
    if (confirm('Bạn chắc chắn muốn xóa báo cáo này?')) {
      const target = state.reports.find(r => r.id === id);
      const nextReports = state.reports.filter(r => r.id !== id);
      dispatch(appActions.deleteReport(id));
      notify('Đã xóa báo cáo');
      pushToSheet({ action: 'deleteReport', id });
      if (target?.igId) syncMatchingEventParticipant(target.igId, nextReports);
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
      const nextRole =
        isRootAdminAccount(editing) || cleanMomo === '1000' || editing.role === 'Admin'
          ? 'Admin'
          : stats.isAdmin
            ? data.role === 'Manager'
              ? 'Manager'
              : 'User'
            : editing.role;

      const nextWeapons = normalizeUserWeapons(data);
      const primary = pickPrimaryWeapon(nextWeapons);
      const nextWeaponLabel = formatWeaponsForSheet(nextWeapons);

      const updatedUser = {
        ...editing,
        ...data,
        role: nextRole,
        weapons: nextWeapons,
        weapon: primary ? primary.key : 'unarmed',
        weaponSource: primary ? primary.source : '',
        weaponIssuer: primary ? primary.issuer : '',
        weaponLabel: nextWeaponLabel,
        igId: cleanMomo,
        username: editing.username === 'admin' && cleanMomo === '1000' ? 'admin' : cleanMomo,
        password: data.password || editing.password
      };
      delete updatedUser.type;
      dispatch(
        appActions.updateUser(editing.id, {
          ...data,
          role: nextRole,
          weapons: nextWeapons,
          weapon: updatedUser.weapon,
          weaponSource: updatedUser.weaponSource,
          weaponIssuer: updatedUser.weaponIssuer,
          weaponLabel: nextWeaponLabel,
          igId: cleanMomo,
          username: updatedUser.username
        })
      );
      pushToSheet({ action: 'saveUser', user: toSheetUser(updatedUser) });

      let offsetId = 1;
      for (const item of nextWeapons) {
        if (item.source === 'issued') {
          const alreadyHolding = state.weaponLogs.some(
            l =>
              Number(l.userId) === Number(editing.id) &&
              l.weaponKey === item.key &&
              l.status === 'Holding'
          );
          if (!alreadyHolding) {
            const autoLog = {
              id: Date.now() + offsetId++,
              userId: editing.id,
              igName: updatedUser.igName,
              igId: cleanMomo,
              weaponKey: item.key,
              qty: 1,
              status: 'Holding',
              issuedBy: item.issuer,
              date: formatNowVN(),
              note: 'Cập nhật cấp phát từ Quản Lý Người Dùng'
            };
            dispatch(appActions.addWeaponLog(autoLog));
            pushToSheet({ action: 'addWeaponLog', log: autoLog });
          }
        }
      }

      notify('Đã cập nhật tài khoản');
    } else {
      const nextRole = stats.isAdmin && data.role === 'Manager' ? 'Manager' : 'User';
      const nextWeapons = normalizeUserWeapons(data);
      const primary = pickPrimaryWeapon(nextWeapons);
      const nextWeaponLabel = formatWeaponsForSheet(nextWeapons);

      const newUser = {
        ...data,
        igId: cleanMomo,
        username: cleanMomo,
        role: nextRole,
        weapons: nextWeapons,
        weapon: primary ? primary.key : 'unarmed',
        weaponSource: primary ? primary.source : '',
        weaponIssuer: primary ? primary.issuer : '',
        weaponLabel: nextWeaponLabel,
        status: data.status || 'Active',
        id: Date.now(),
        created: new Date().toLocaleDateString('vi-VN')
      };
      dispatch(appActions.addUser(newUser));
      pushToSheet({ action: 'saveUser', user: toSheetUser(newUser) });

      let offsetId = 1;
      for (const item of nextWeapons) {
        if (item.source === 'issued') {
          const autoLog = {
            id: Date.now() + offsetId++,
            userId: newUser.id,
            igName: newUser.igName,
            igId: cleanMomo,
            weaponKey: item.key,
            qty: 1,
            status: 'Holding',
            issuedBy: item.issuer,
            date: formatNowVN(),
            note: 'Cấp phát khi đăng ký thành viên'
          };
          dispatch(appActions.addWeaponLog(autoLog));
          pushToSheet({ action: 'addWeaponLog', log: autoLog });
        }
      }

      notify('Đã tạo tài khoản thành viên');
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

  const updateWeaponStock = nextStock => {
    if (!stats.isStaff) return;
    const mergedStock = { ...state.weaponStock, ...nextStock };
    dispatch(appActions.setWeaponStock(nextStock));
    notify('Đã cập nhật tồn kho vũ khí');
    pushToSheet({ action: 'saveWeaponStock', weaponStock: mergedStock });
  };

  const issueWeapon = logRecord => {
    if (!stats.isStaff) return;
    dispatch(appActions.addWeaponLog(logRecord));
    pushToSheet({ action: 'addWeaponLog', log: logRecord });

    const recipient = state.users.find(u => Number(u.id) === Number(logRecord.userId));
    if (recipient) {
      const curList = normalizeUserWeapons(recipient);
      const byKey = new Map(curList.map(w => [w.key, w]));
      byKey.set(logRecord.weaponKey, {
        key: logRecord.weaponKey,
        source: 'issued',
        issuer: logRecord.issuedBy || ''
      });
      const nextWeapons = ['wrench', 'machete', 'unarmed']
        .filter(k => byKey.has(k))
        .map(k => byKey.get(k));
      const primary = pickPrimaryWeapon(nextWeapons);
      const weaponPatch = {
        weapons: nextWeapons,
        weapon: primary ? primary.key : 'unarmed',
        weaponSource: primary ? primary.source : '',
        weaponIssuer: primary ? primary.issuer : '',
        weaponLabel: formatWeaponsForSheet(nextWeapons)
      };
      dispatch(appActions.updateUser(recipient.id, weaponPatch));
      pushToSheet({
        action: 'saveUser',
        user: toSheetUser({ ...recipient, ...weaponPatch })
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

      const nextLogs = state.weaponLogs.map(w => (w.id === id ? { ...w, status } : w));
      dispatch(appActions.updateWeaponLogStatus(id, status));
      pushToSheet({ action: 'updateWeaponLogStatus', id, status });

      const recipient = state.users.find(u => Number(u.id) === Number(target.userId));
      if (recipient) {
        const keptWeapons = normalizeUserWeapons(recipient).filter(
          w => w.key === 'unarmed' || w.source === 'self'
        );
        const byKey = new Map(keptWeapons.map(w => [w.key, w]));
        for (const l of nextLogs) {
          if (Number(l.userId) === Number(recipient.id) && l.status === 'Holding') {
            byKey.set(l.weaponKey, {
              key: l.weaponKey,
              source: 'issued',
              issuer: l.issuedBy || ''
            });
          }
        }
        if (byKey.size === 0) {
          byKey.set('unarmed', { key: 'unarmed', source: '', issuer: '' });
        }
        const nextWeapons = ['wrench', 'machete', 'unarmed']
          .filter(k => byKey.has(k))
          .map(k => byKey.get(k));
        const primary = pickPrimaryWeapon(nextWeapons);
        const weaponPatch = {
          weapons: nextWeapons,
          weapon: primary ? primary.key : 'unarmed',
          weaponSource: primary ? primary.source : '',
          weaponIssuer: primary ? primary.issuer : '',
          weaponLabel: formatWeaponsForSheet(nextWeapons)
        };
        dispatch(appActions.updateUser(recipient.id, weaponPatch));
        pushToSheet({
          action: 'saveUser',
          user: toSheetUser({ ...recipient, ...weaponPatch })
        });
      }

        notify(status === 'Returned' ? 'Đã thu hồi vũ khí về kho' : 'Đã cập nhật trạng thái vũ khí');
      };

      const removeWeaponLog = id => {
        if (!stats.isAdmin) return;
        if (confirm('Bạn chắc chắn muốn xóa bản ghi vũ khí này?')) {
          dispatch(appActions.deleteWeaponLog(id));
          notify('Đã xóa bản ghi vũ khí');
          pushToSheet({ action: 'deleteWeaponLog', id });
        }
      };

      const updateOwnIgName = newName => {
        if (!currentUser) return false;
        const cleanName = String(newName || '').trim();
        if (!cleanName) {
          notify('Tên IG không được để trống.');
          return false;
        }
        if (cleanName === currentUser.igName) {
          notify('Tên IG không có thay đổi.');
          return false;
        }
        const updatedUser = { ...currentUser, igName: cleanName };
        dispatch(appActions.updateUser(currentUser.id, { igName: cleanName }));
        pushToSheet({ action: 'saveUser', user: toSheetUser(updatedUser) });
        notify('Đã cập nhật Tên IG thành công!');
        return true;
      };

      const updateOwnPassword = (currentPassword, nextPassword) => {
        if (!currentUser) return false;
        if (String(currentPassword || '') !== String(currentUser.password || '')) {
          notify('Mật khẩu hiện tại không chính xác.');
          return false;
        }
        const cleanNext = String(nextPassword || '').trim();
        if (cleanNext.length < 4) {
          notify('Mật khẩu mới cần ít nhất 4 ký tự.');
          return false;
        }
        const updatedUser = { ...currentUser, password: cleanNext };
        dispatch(appActions.updateUser(currentUser.id, { password: cleanNext }));
        pushToSheet({ action: 'saveUser', user: toSheetUser(updatedUser) });
        notify('Đã đổi mật khẩu thành công!');
        return true;
      };

      const toggleOwnWeapon = weaponKey => {
        if (!currentUser) return;
        const curWeapons = normalizeUserWeapons(currentUser);
        const existing = curWeapons.find(w => w.key === weaponKey);

        if (existing && existing.source === 'issued') {
          notify('Vũ khí đã được Gang cấp phát nên không thể xóa.');
          return;
        }

        let nextList;
        if (existing) {
          nextList = curWeapons.filter(w => w.key !== weaponKey);
          if (nextList.length === 0) {
            nextList = [{ key: 'unarmed', source: '', issuer: '' }];
          }
        } else {
          const added =
            weaponKey === 'unarmed'
              ? { key: 'unarmed', source: '', issuer: '' }
              : { key: weaponKey, source: 'self', issuer: '' };
          const byKey = new Map(curWeapons.map(w => [w.key, w]));
          byKey.set(weaponKey, added);
          nextList = ['wrench', 'machete', 'unarmed']
            .filter(k => byKey.has(k))
            .map(k => byKey.get(k));
        }

        const primary = pickPrimaryWeapon(nextList);
        const weaponPatch = {
          weapons: nextList,
          weapon: primary ? primary.key : 'unarmed',
          weaponSource: primary && primary.key !== 'unarmed' ? primary.source : '',
          weaponIssuer: primary && primary.key !== 'unarmed' ? primary.issuer : '',
          weaponLabel: formatWeaponsForSheet(nextList)
        };

        dispatch(appActions.updateUser(currentUser.id, weaponPatch));
        pushToSheet({
          action: 'saveUser',
          user: toSheetUser({ ...currentUser, ...weaponPatch })
        });
        notify(existing ? 'Đã gỡ vũ khí khỏi hồ sơ cá nhân' : 'Đã cập nhật thêm vũ khí cá nhân');
      };

      const saveEventParticipant = (payload, editingId = null) => {
        if (!stats.isAdmin) {
          notify('Chỉ Admin mới có quyền thêm hoặc sửa người tham gia sự kiện.');
          return false;
        }
        const cleanMomo = String(payload.igId || '').trim();
        const cleanName = String(payload.igName || '').trim();
        if (!cleanMomo || !cleanName) {
          notify('Vui lòng nhập đầy đủ Mã Momo và Tên nhân vật.');
          return false;
        }
        const duplicate = state.events.some(
          ev =>
            ev.id !== editingId &&
            String(ev.igId || '').trim().toLowerCase() === cleanMomo.toLowerCase()
        );
        if (duplicate) {
          notify('Thành viên với Mã Momo này đã có trong danh sách sự kiện.');
          return false;
        }

        const beforePoints = Math.max(0, Number(payload.beforePoints) || 0);
        const calcStats = computeParticipantEventStats(
          { igId: cleanMomo, igName: cleanName, beforePoints },
          state.reports,
          EVENT_START_ISO
        );
        const updatedAt = formatNowVN();

        if (editingId) {
          const existing = state.events.find(e => e.id === editingId);
          if (!existing) return false;
          const updates = {
            igId: cleanMomo,
            igName: cleanName,
            beforePoints,
            addedPoints: calcStats.addedPoints,
            currentPoints: calcStats.participatingPoints,
            note: String(payload.note || '').trim(),
            updatedAt
          };
          const updated = { ...existing, ...updates };
          dispatch(appActions.updateEvent(editingId, updates));
          pushToSheet({ action: 'saveEventParticipant', participant: updated });
          notify('Đã cập nhật điểm người tham gia sự kiện');
        } else {
          const created = {
            id: Date.now(),
            igId: cleanMomo,
            igName: cleanName,
            beforePoints,
            addedPoints: calcStats.addedPoints,
            currentPoints: calcStats.participatingPoints,
            note: String(payload.note || '').trim(),
            updatedAt
          };
          dispatch(appActions.addEvent(created));
          pushToSheet({ action: 'saveEventParticipant', participant: created });
          notify(`Đã thêm ${cleanName} (${cleanMomo}) vào sự kiện!`);
        }
        return true;
      };

      const quickUpdateEventBeforePoints = (id, rawVal) => {
        if (!stats.isAdmin) return;
        const target = state.events.find(e => e.id === id);
        if (!target) return;

        const val = Math.max(0, Number(rawVal) || 0);
        if (Number(target.beforePoints) === val) return;

        const calcStats = computeParticipantEventStats(
          { ...target, beforePoints: val },
          state.reports,
          EVENT_START_ISO
        );
        const updates = {
          beforePoints: val,
          addedPoints: calcStats.addedPoints,
          currentPoints: calcStats.participatingPoints,
          updatedAt: formatNowVN()
        };
        const updated = { ...target, ...updates };
        dispatch(appActions.updateEvent(id, updates));
        pushToSheet({ action: 'saveEventParticipant', participant: updated });
        notify(`Đã cập nhật Điểm trước sự kiện cho ${target.igName}`);
      };

      const deleteEventParticipant = id => {
        if (!stats.isAdmin) {
          notify('Chỉ Admin mới có quyền xóa người tham gia sự kiện.');
          return;
        }
        if (confirm('Bạn chắc chắn muốn xóa thành viên này khỏi danh sách sự kiện?')) {
          dispatch(appActions.deleteEvent(id));
          pushToSheet({ action: 'deleteEventParticipant', id });
          notify('Đã xóa khỏi danh sách sự kiện');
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
            users: state.users.map(toSheetUser),
            reports: state.reports,
            weaponStock: state.weaponStock,
            weaponLogs: state.weaponLogs,
            events: state.events.map(ev => {
              const st = computeParticipantEventStats(ev, state.reports, EVENT_START_ISO);
              return { ...ev, addedPoints: st.addedPoints, currentPoints: st.participatingPoints };
            })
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
        events: state.events,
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
        updateOwnIgName,
        updateOwnPassword,
        toggleOwnWeapon,
        saveEventParticipant,
        quickUpdateEventBeforePoints,
        deleteEventParticipant,
        syncFromSheet,
        connectSheetUrl,
        disconnectSheet,
        pushAllToSheet,
        importCsvReports
      };

      return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
    }
