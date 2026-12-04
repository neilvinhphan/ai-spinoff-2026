import type { NavPageId, UserRole } from '../types/edumanage';

export interface NavItemConfig {
  id: NavPageId;
  label: string;
  group: 'Tổng quan' | 'Quản lý' | 'Học tập' | 'Giao tiếp' | 'Hệ thống';
  allowedRoles: UserRole[];
  badgeKey?: 'unreadNotifications' | 'pendingGrading' | 'openFeedback';
}

export const NAV_GROUPS: NavItemConfig['group'][] = [
  'Tổng quan',
  'Quản lý',
  'Học tập',
  'Giao tiếp',
  'Hệ thống',
];

export const NAV_ITEMS: NavItemConfig[] = [
  {
    id: 'dashboard',
    label: 'Bảng điều khiển',
    group: 'Tổng quan',
    allowedRoles: ['ADMIN', 'TEACHER', 'STUDENT', 'PARENT'],
  },
  {
    id: 'students',
    label: 'Quản lý Học sinh',
    group: 'Quản lý',
    allowedRoles: ['ADMIN', 'TEACHER'],
  },
  {
    id: 'academics',
    label: 'Quản lý Học tập',
    group: 'Học tập',
    allowedRoles: ['ADMIN', 'TEACHER', 'STUDENT', 'PARENT'],
  },
  {
    id: 'grading',
    label: 'Trợ lý Chấm bài AI',
    group: 'Học tập',
    allowedRoles: ['ADMIN', 'TEACHER'],
    badgeKey: 'pendingGrading',
  },
  {
    id: 'notifications',
    label: 'Trung tâm Thông báo',
    group: 'Giao tiếp',
    allowedRoles: ['ADMIN', 'TEACHER', 'STUDENT', 'PARENT'],
    badgeKey: 'unreadNotifications',
  },
  {
    id: 'send-notification',
    label: 'Gửi Thông báo',
    group: 'Giao tiếp',
    allowedRoles: ['ADMIN', 'TEACHER'],
  },
  {
    id: 'parents',
    label: 'Phụ huynh & Phản hồi',
    group: 'Giao tiếp',
    allowedRoles: ['ADMIN', 'TEACHER', 'PARENT'],
    badgeKey: 'openFeedback',
  },
  {
    id: 'reports',
    label: 'Báo cáo & Thống kê',
    group: 'Hệ thống',
    allowedRoles: ['ADMIN', 'TEACHER'],
  },
  {
    id: 'settings',
    label: 'Cài đặt hệ thống',
    group: 'Hệ thống',
    allowedRoles: ['ADMIN'],
  },
];

export const ROLE_META: Record<
  UserRole,
  { label: string; shortLabel: string; description: string }
> = {
  ADMIN: {
    label: 'Quản trị viên',
    shortLabel: 'Admin',
    description: 'Toàn bộ thống kê toàn trường, quản lý lớp và phân quyền',
  },
  TEACHER: {
    label: 'Giáo viên',
    shortLabel: 'Giáo viên',
    description: 'Lớp phụ trách, chấm bài AI, chuyên cần và phản hồi phụ huynh',
  },
  STUDENT: {
    label: 'Học sinh',
    shortLabel: 'Học sinh',
    description: 'Thời khóa biểu, điểm số, nộp bài tập và thông báo',
  },
  PARENT: {
    label: 'Phụ huynh',
    shortLabel: 'Phụ huynh',
    description: 'Theo dõi con, điểm số, chuyên cần và trao đổi giáo viên',
  },
};

export function getAllowedNavItems(role: UserRole): NavItemConfig[] {
  return NAV_ITEMS.filter((item) => item.allowedRoles.includes(role));
}
