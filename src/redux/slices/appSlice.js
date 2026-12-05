import { contributionApi } from '../../api/contributionApi';

export const ACTION_TYPES = {
  LOGIN_SUCCESS: 'app/loginSuccess',
  LOGOUT: 'app/logout',
  SET_PAGE: 'app/setPage',
  SET_SEARCH: 'app/setSearch',
  HYDRATE_REMOTE_DATA: 'app/hydrateRemoteData',
  ADD_REPORT: 'reports/add',
  BULK_ADD_REPORTS: 'reports/bulkAdd',
  UPDATE_REPORT: 'reports/update',
  DELETE_REPORT: 'reports/delete',
  ADD_USER: 'users/add',
  UPDATE_USER: 'users/update',
  TOGGLE_USER_STATUS: 'users/toggleStatus',
  DELETE_USER: 'users/delete',
  SET_WEAPON_STOCK: 'weapons/setStock',
  ADD_WEAPON_LOG: 'weapons/addLog',
  UPDATE_WEAPON_LOG_STATUS: 'weapons/updateStatus',
  DELETE_WEAPON_LOG: 'weapons/deleteLog',
  ADD_EVENT: 'events/add',
  UPDATE_EVENT: 'events/update',
  DELETE_EVENT: 'events/delete'
};

export const appActions = {
  loginSuccess: session => ({ type: ACTION_TYPES.LOGIN_SUCCESS, payload: session }),
  logout: () => ({ type: ACTION_TYPES.LOGOUT }),
  setPage: page => ({ type: ACTION_TYPES.SET_PAGE, payload: page }),
  setSearch: query => ({ type: ACTION_TYPES.SET_SEARCH, payload: query }),
  hydrateRemoteData: ({ users, reports, weaponStock, weaponLogs, events }) => ({
    type: ACTION_TYPES.HYDRATE_REMOTE_DATA,
    payload: { users, reports, weaponStock, weaponLogs, events }
  }),
  addReport: report => ({ type: ACTION_TYPES.ADD_REPORT, payload: report }),
  bulkAddReports: reports => ({ type: ACTION_TYPES.BULK_ADD_REPORTS, payload: reports }),
  updateReport: (id, updates) => ({ type: ACTION_TYPES.UPDATE_REPORT, payload: { id, updates } }),
  deleteReport: id => ({ type: ACTION_TYPES.DELETE_REPORT, payload: id }),
  addUser: user => ({ type: ACTION_TYPES.ADD_USER, payload: user }),
  updateUser: (id, updates) => ({ type: ACTION_TYPES.UPDATE_USER, payload: { id, updates } }),
  toggleUserStatus: id => ({ type: ACTION_TYPES.TOGGLE_USER_STATUS, payload: id }),
  deleteUser: id => ({ type: ACTION_TYPES.DELETE_USER, payload: id }),
  setWeaponStock: stock => ({ type: ACTION_TYPES.SET_WEAPON_STOCK, payload: stock }),
  addWeaponLog: log => ({ type: ACTION_TYPES.ADD_WEAPON_LOG, payload: log }),
  updateWeaponLogStatus: (id, status) => ({
    type: ACTION_TYPES.UPDATE_WEAPON_LOG_STATUS,
    payload: { id, status }
  }),
  deleteWeaponLog: id => ({ type: ACTION_TYPES.DELETE_WEAPON_LOG, payload: id }),
  addEvent: ev => ({ type: ACTION_TYPES.ADD_EVENT, payload: ev }),
  updateEvent: (id, updates) => ({ type: ACTION_TYPES.UPDATE_EVENT, payload: { id, updates } }),
  deleteEvent: id => ({ type: ACTION_TYPES.DELETE_EVENT, payload: id })
};

export function getInitialAppState() {
  const initialPage = contributionApi.getSession()?.role === 'User' ? 'dashboard' : 'dashboard';
  return {
    users: contributionApi.getUsers(),
    reports: contributionApi.getReports(),
    weaponStock: contributionApi.getWeaponStock(),
    weaponLogs: contributionApi.getWeaponLogs(),
    events: contributionApi.getEvents(),
    session: contributionApi.getSession(),
    page: initialPage,
    search: ''
  };
}

export function appReducer(state, action) {
  switch (action.type) {
    case ACTION_TYPES.LOGIN_SUCCESS:
      return { ...state, session: action.payload, page: 'dashboard', search: '' };
    case ACTION_TYPES.LOGOUT:
      return { ...state, session: null, page: 'dashboard', search: '' };
    case ACTION_TYPES.SET_PAGE:
      return { ...state, page: action.payload, search: '' };
    case ACTION_TYPES.SET_SEARCH:
      return { ...state, search: action.payload };
    case ACTION_TYPES.HYDRATE_REMOTE_DATA:
      return {
        ...state,
        users: action.payload.users ?? state.users,
        reports: action.payload.reports ?? state.reports,
        weaponStock: action.payload.weaponStock ?? state.weaponStock,
        weaponLogs: action.payload.weaponLogs ?? state.weaponLogs,
        events: action.payload.events ?? state.events
      };
    case ACTION_TYPES.ADD_REPORT:
      return { ...state, reports: [action.payload, ...state.reports] };
    case ACTION_TYPES.BULK_ADD_REPORTS:
      return { ...state, reports: [...action.payload, ...state.reports] };
    case ACTION_TYPES.UPDATE_REPORT:
      return {
        ...state,
        reports: state.reports.map(r =>
          r.id === action.payload.id ? { ...r, ...action.payload.updates } : r
        )
      };
    case ACTION_TYPES.DELETE_REPORT:
      return { ...state, reports: state.reports.filter(r => r.id !== action.payload) };
    case ACTION_TYPES.ADD_USER:
      return { ...state, users: [...state.users, action.payload] };
    case ACTION_TYPES.UPDATE_USER:
      return {
        ...state,
        users: state.users.map(u =>
          u.id === action.payload.id
            ? { ...u, ...action.payload.updates, password: action.payload.updates.password || u.password }
            : u
        ),
        reports: state.reports.map(r =>
          r.userId === action.payload.id
            ? {
                ...r,
                igName: action.payload.updates.igName ?? r.igName,
                igId: action.payload.updates.igId ?? r.igId
              }
            : r
        ),
        weaponLogs: state.weaponLogs.map(w =>
          w.userId === action.payload.id
            ? {
                ...w,
                igName: action.payload.updates.igName ?? w.igName,
                igId: action.payload.updates.igId ?? w.igId
              }
            : w
        )
      };
    case ACTION_TYPES.TOGGLE_USER_STATUS:
      return {
        ...state,
        users: state.users.map(u =>
          u.id === action.payload
            ? { ...u, status: u.status === 'Active' ? 'Locked' : 'Active' }
            : u
        )
      };
    case ACTION_TYPES.DELETE_USER:
      return {
        ...state,
        users: state.users.filter(u => u.id !== action.payload)
      };
    case ACTION_TYPES.SET_WEAPON_STOCK:
      return {
        ...state,
        weaponStock: { ...state.weaponStock, ...action.payload }
      };
    case ACTION_TYPES.ADD_WEAPON_LOG: {
      const log = action.payload;
      const curStock = Number(state.weaponStock[log.weaponKey]) || 0;
      const nextStock = Math.max(0, curStock - (Number(log.qty) || 0));
      return {
        ...state,
        weaponStock: { ...state.weaponStock, [log.weaponKey]: nextStock },
        weaponLogs: [log, ...state.weaponLogs]
      };
    }
    case ACTION_TYPES.UPDATE_WEAPON_LOG_STATUS: {
      const { id, status } = action.payload;
      const target = state.weaponLogs.find(w => w.id === id);
      if (!target || target.status === status) return state;
      let nextStockVal = Number(state.weaponStock[target.weaponKey]) || 0;
      if (target.status === 'Holding' && status === 'Returned') {
        nextStockVal += Number(target.qty) || 0;
      } else if (target.status === 'Returned' && status === 'Holding') {
        nextStockVal = Math.max(0, nextStockVal - (Number(target.qty) || 0));
      }
      return {
        ...state,
        weaponStock: { ...state.weaponStock, [target.weaponKey]: nextStockVal },
        weaponLogs: state.weaponLogs.map(w => (w.id === id ? { ...w, status } : w))
      };
    }
    case ACTION_TYPES.DELETE_WEAPON_LOG:
      return {
        ...state,
        weaponLogs: state.weaponLogs.filter(w => w.id !== action.payload)
      };
    case ACTION_TYPES.ADD_EVENT:
      return {
        ...state,
        events: [...state.events, action.payload]
      };
    case ACTION_TYPES.UPDATE_EVENT:
      return {
        ...state,
        events: state.events.map(ev =>
          ev.id === action.payload.id ? { ...ev, ...action.payload.updates } : ev
        )
      };
    case ACTION_TYPES.DELETE_EVENT:
      return {
        ...state,
        events: state.events.filter(ev => ev.id !== action.payload)
      };
    default:
      return state;
  }
}
