import {
  Archive,
  ChartColumn,
  ClipboardList,
  Clock3,
  LayoutDashboard,
  Sparkles,
  Swords,
  Trophy,
  UserRound,
  Users
} from 'lucide-react';

export const NAV_ADMIN = [
  ['dashboard', 'Tổng Quan', LayoutDashboard],
  ['contributions', 'Báo Cáo Cống Hiến', ClipboardList],
  ['leaderboard', 'Bảng Xếp Hạng', Trophy],
  ['events', 'Event Sự Kiện', Sparkles],
  ['weapons', 'Quản Lý Vũ Khí', Swords],
  ['statistics', 'Thống Kê Tài Nguyên', ChartColumn],
  ['users', 'Quản Lý Người Dùng', Users],
  ['history', 'Lịch Sử Hoạt Động', Archive]
];

export const NAV_MANAGER = [
  ['dashboard', 'Tổng Quan', LayoutDashboard],
  ['contributions', 'Báo Cáo Cống Hiến', ClipboardList],
  ['leaderboard', 'Bảng Xếp Hạng', Trophy],
  ['events', 'Event Sự Kiện', Sparkles],
  ['weapons', 'Quản Lý Vũ Khí', Swords],
  ['statistics', 'Thống Kê Tài Nguyên', ChartColumn],
  ['users', 'Quản Lý Người Dùng', Users],
  ['history', 'Lịch Sử Hoạt Động', Archive]
];

export const NAV_USER = [
  ['dashboard', 'Tổng Quan', LayoutDashboard],
  ['myreports', 'Báo Cáo Cống Hiến', ClipboardList],
  ['leaderboard', 'Bảng Xếp Hạng', Trophy],
  ['events', 'Event Sự Kiện', Sparkles],
  ['history', 'Lịch Sử Của Tôi', Clock3],
  ['profile', 'Thông Tin Cá Nhân', UserRound]
];

export function formatRoleLabel(role) {
  if (role === 'Admin') return 'Admin';
  if (role === 'Manager') return 'Quản Lý';
  return 'Member (User)';
}

export function getPageTitle(page, isStaff, isAdmin = false) {
  return ({
    dashboard: isAdmin ? 'Tổng Quan' : 'Tổng Quan Của Tôi',
    contributions: 'Báo Cáo Cống Hiến',
    myreports: 'Báo Cáo Của Tôi',
    leaderboard: 'Bảng Xếp Hạng',
    events: 'Event Sự Kiện',
    weapons: 'Quản Lý Vũ Khí',
    statistics: 'Thống Kê Tài Nguyên',
    users: 'Quản Lý Người Dùng',
    history: isStaff ? 'Lịch Sử Hoạt Động' : 'Lịch Sử Của Tôi',
    profile: 'Thông Tin Cá Nhân'
  })[page] || 'Tổng Quan';
}
