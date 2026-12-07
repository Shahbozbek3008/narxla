import type { Rejection } from '../../model';
import type { AdminJob, AdminKind, AdminMaster, AdminRecord, AdminReport, AdminSession, AdminUser, QueueItem } from '../../admin';
import type { AdminApi } from '../contract';
import { ApiError } from '../contract';
import type { JobRow, MasterRow, ReportRow, UserRow } from './fixtures';
import { database, delay } from './store';

const SESSION_KEY = 'e-master.admin-mock';
const ADMIN: AdminSession = { id: 'admin-1', name: 'Administrator', email: 'admin@e-master.uz' };

const readSession = () => {
  try {
    return localStorage.getItem(SESSION_KEY) === '1' ? ADMIN : null;
  } catch {
    return null;
  }
};

const writeSession = (active: boolean) => {
  try {
    if (active) localStorage.setItem(SESSION_KEY, '1');
    else localStorage.removeItem(SESSION_KEY);
  } catch {
    return;
  }
};

export function createMockAdminApi(): AdminApi {
  const db = database();
  const userOf = (id: string) => db.users.find((item) => item.id === id)!;
  const reportsAbout = (id: string) => db.reports.filter((report) => report.targetId === id).length;

  const toMaster = (row: MasterRow): AdminMaster => {
    const user = userOf(row.userId);
    return {
      id: row.userId,
      name: user.name ?? '',
      phone: user.phone,
      category: row.category,
      districts: row.districts,
      priceFrom: row.priceFrom,
      priceUnit: row.priceUnit,
      about: row.about,
      media: row.media,
      status: row.status,
      rejection: row.rejection,
      reportCount: reportsAbout(row.userId),
      createdAt: user.createdAt,
    };
  };

  const toJob = (row: JobRow): AdminJob => {
    const owner = userOf(row.ownerId);
    return {
      id: row.id,
      title: row.title,
      description: row.description,
      category: row.category,
      ownerName: owner.name ?? owner.phone,
      ownerPhone: owner.phone,
      ownerJobCount: db.jobs.filter((job) => job.ownerId === owner.id).length,
      district: row.district,
      address: row.address,
      area: row.area,
      budget: row.budget,
      media: row.media,
      location: row.location,
      status: row.status,
      rejection: row.rejection,
      reportCount: reportsAbout(row.id),
      createdAt: row.createdAt,
    };
  };

  const toUser = (row: UserRow): AdminUser => ({
    id: row.id,
    name: row.name,
    phone: row.phone,
    role: row.role,
    status: row.status,
    jobCount: db.jobs.filter((job) => job.ownerId === row.id).length,
    createdAt: row.createdAt,
  });

  const targetTitle = (report: ReportRow) =>
    report.targetType === 'MASTER'
      ? (userOf(report.targetId)?.name ?? report.targetId)
      : (db.jobs.find((job) => job.id === report.targetId)?.title ?? report.targetId);

  const toReport = (row: ReportRow): AdminReport => ({
    id: row.id,
    reporterName: userOf(row.reporterId)?.name ?? userOf(row.reporterId)?.phone ?? row.reporterId,
    targetType: row.targetType,
    targetId: row.targetId,
    targetTitle: targetTitle(row),
    reason: row.reason,
    comment: row.comment,
    status: row.status,
    createdAt: row.createdAt,
  });

  const records = (): { [K in AdminKind]: AdminRecord[K][] } => ({
    masters: db.masters.map(toMaster),
    jobs: [...db.jobs].sort((a, b) => b.createdAt.localeCompare(a.createdAt)).map(toJob),
    users: db.users.filter((user) => user.role !== 'ADMIN').map(toUser),
    reports: db.reports.map(toReport),
  });

  const searchable = (record: AdminRecord[AdminKind]) => Object.values(record).filter((value) => typeof value === 'string').join(' ').toLowerCase();

  const requireAdmin = () => {
    if (!readSession()) throw new ApiError(401, 'UNAUTHENTICATED', 'Authentication required');
  };

  const setStatus = (kind: AdminKind, id: string, status: string, rejection: Rejection | null = null) => {
    if (kind === 'masters') Object.assign(db.masters.find((row) => row.userId === id)!, { status, rejection });
    if (kind === 'jobs') Object.assign(db.jobs.find((row) => row.id === id)!, { status, rejection });
    if (kind === 'users') Object.assign(db.users.find((row) => row.id === id)!, { status });
    if (kind === 'reports') Object.assign(db.reports.find((row) => row.id === id)!, { status });
  };

  return {
    auth: {
      login: async ({ email, password }) => {
        if (!email.includes('@') || password.length < 4) throw new ApiError(422, 'INVALID_CREDENTIALS', 'Invalid credentials');
        writeSession(true);
        return delay(ADMIN);
      },
      me: async () => readSession(),
      logout: async () => writeSession(false),
    },
    stats: async () => {
      requireAdmin();
      return delay({
        masters: { total: db.masters.length, pending: db.masters.filter((row) => row.status === 'PENDING').length },
        jobs: { total: db.jobs.length, pending: db.jobs.filter((row) => row.status === 'PENDING').length },
        reports: { open: db.reports.filter((row) => row.status === 'OPEN').length },
        users: { total: db.users.length, blocked: db.users.filter((row) => row.status === 'BLOCKED').length },
      });
    },
    queue: async () => {
      requireAdmin();
      const items: QueueItem[] = [
        ...db.masters
          .filter((row) => row.status === 'PENDING')
          .map((row) => ({ kind: 'masters' as const, id: row.userId, name: userOf(row.userId).name ?? '', category: row.category, districts: row.districts, createdAt: userOf(row.userId).createdAt })),
        ...db.jobs
          .filter((row) => row.status === 'PENDING')
          .map((row) => ({ kind: 'jobs' as const, id: row.id, title: row.title, ownerName: userOf(row.ownerId).name ?? userOf(row.ownerId).phone, district: row.district, createdAt: row.createdAt })),
        ...db.reports.filter((row) => row.status === 'OPEN').map((row) => ({ kind: 'reports' as const, id: row.id, targetTitle: targetTitle(row), reason: row.reason, createdAt: row.createdAt })),
      ];
      return delay(items.sort((a, b) => a.createdAt.localeCompare(b.createdAt)));
    },
    list: async (kind, { status, q }) => {
      requireAdmin();
      const all = records()[kind] as AdminRecord[typeof kind][];
      const term = q?.trim().toLowerCase();
      const counts: Record<string, number> = { ALL: all.length };
      for (const record of all) counts[record.status] = (counts[record.status] ?? 0) + 1;
      const items = all.filter((record) => (!status || record.status === status) && (!term || searchable(record).includes(term)));
      return delay({ items, counts } as never);
    },
    get: async (kind, id) => {
      requireAdmin();
      return delay((records()[kind] as { id: string }[]).find((record) => record.id === id) as never);
    },
    moderate: async (kind, id, action) => {
      requireAdmin();
      setStatus(kind, id, action === 'block' ? 'BLOCKED' : 'ACTIVE');
      return delay(undefined);
    },
    reject: async (kind, id, { reason, comment }) => {
      requireAdmin();
      if (!reason) throw new ApiError(422, 'REASON_REQUIRED', 'Reason is required');
      setStatus(kind, id, 'REJECTED', { reason, comment });
      return delay(undefined);
    },
    resolveReport: async (id, blockTarget) => {
      requireAdmin();
      const report = db.reports.find((row) => row.id === id);
      if (!report) throw new ApiError(404, 'NOT_FOUND', 'Report not found');
      report.status = 'RESOLVED';
      if (blockTarget) setStatus(report.targetType === 'MASTER' ? 'masters' : 'jobs', report.targetId, 'BLOCKED');
      return delay(undefined);
    },
  };
}
