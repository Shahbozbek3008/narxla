import { JOB_STATUS_TONE, MOD_STATUS_TONE, REPORT_STATUS_TONE, type AdminKind, type AdminRecord, type AdminStatusOf, type StatusTone } from '@e-master/api';

export type AnyRecord = AdminRecord[AdminKind];

export type RecordStatus = AdminStatusOf[AdminKind];

export const STATUS_FILTERS: { [K in AdminKind]: AdminStatusOf[K][] } = {
  masters: ['PENDING', 'ACTIVE', 'BLOCKED', 'REJECTED'],
  jobs: ['PENDING', 'ACTIVE', 'BLOCKED', 'REJECTED', 'CLOSED', 'EXPIRED'],
  reports: ['OPEN', 'RESOLVED'],
  users: ['ACTIVE', 'BLOCKED'],
};

export const isStatusOf = <K extends AdminKind>(kind: K, value: string | null): value is AdminStatusOf[K] =>
  value !== null && (STATUS_FILTERS[kind] as string[]).includes(value);

export const statusTone = (kind: AdminKind, status: RecordStatus): StatusTone => {
  if (kind === 'reports') return REPORT_STATUS_TONE[status as AdminStatusOf['reports']];
  if (kind === 'jobs') return JOB_STATUS_TONE[status as AdminStatusOf['jobs']];
  return MOD_STATUS_TONE[status as AdminStatusOf['masters']];
};

export const statusMessageKey = (kind: AdminKind, status: RecordStatus) =>
  kind === 'reports' ? (`reportStatus.${status}` as const) : kind === 'jobs' ? (`jobStatus.${status}` as const) : (`modStatus.${status}` as const);
