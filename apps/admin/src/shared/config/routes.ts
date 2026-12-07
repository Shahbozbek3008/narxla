import type { AdminKind } from '@e-master/api';

export const ROUTES = {
  dashboard: '/',
  login: '/login',
  list: (kind: AdminKind) => `/${kind}`,
} as const;

export const ADMIN_KINDS: AdminKind[] = ['masters', 'jobs', 'reports', 'users'];

export const isAdminKind = (value: string | undefined): value is AdminKind => ADMIN_KINDS.includes(value as AdminKind);

export const safeNext = (value: string | null) => (value?.startsWith('/') && !value.startsWith('//') ? value : ROUTES.dashboard);
