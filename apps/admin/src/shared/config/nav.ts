import type { AdminKind } from '@e-master/api';
import { ROUTES } from './routes';

export type NavKey = 'dashboard' | AdminKind;

export type NavItem = { key: NavKey; href: string; icon: string };

export const NAV_ITEMS: NavItem[] = [
  { key: 'dashboard', href: ROUTES.dashboard, icon: 'M3 3h7v9H3zM14 3h7v5h-7zM14 12h7v9h-7zM3 16h7v5H3z' },
  { key: 'masters', href: ROUTES.list('masters'), icon: 'M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2M9 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM22 21v-2a4 4 0 0 0-3-3.9M16 3.1a4 4 0 0 1 0 7.8' },
  { key: 'jobs', href: ROUTES.list('jobs'), icon: 'M9 4 3 6v14l6-2 6 2 6-2V4l-6 2-6-2zM9 4v14M15 6v14' },
  { key: 'reports', href: ROUTES.list('reports'), icon: 'M4 22V4s1-1 4-1 5 2 8 2 4-1 4-1v11s-1 1-4 1-5-2-8-2-4 1-4 1' },
  { key: 'users', href: ROUTES.list('users'), icon: 'M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2M12 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8z' },
];

export const navKeyOf = (pathname: string): NavKey => NAV_ITEMS.find((item) => item.href !== ROUTES.dashboard && pathname.startsWith(item.href))?.key ?? 'dashboard';
