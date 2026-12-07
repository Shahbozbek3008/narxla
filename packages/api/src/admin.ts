import type {
  Category,
  DistrictSlug,
  JobStatus,
  Media,
  ModStatus,
  PriceUnit,
  Rejection,
  ReportReason,
  ReportStatus,
  ReportTarget,
  Role,
} from './model';

export type AdminKind = 'masters' | 'jobs' | 'users' | 'reports';

export type AdminStats = {
  masters: { total: number; pending: number };
  jobs: { total: number; pending: number };
  reports: { open: number };
  users: { total: number; blocked: number };
};

export type QueueItem =
  | { kind: 'masters'; id: string; name: string; category: Category; districts: DistrictSlug[]; createdAt: string }
  | { kind: 'jobs'; id: string; title: string; ownerName: string; district: DistrictSlug; createdAt: string }
  | { kind: 'reports'; id: string; targetTitle: string; reason: ReportReason; createdAt: string };

export type AdminMaster = {
  id: string;
  name: string;
  phone: string;
  category: Category;
  districts: DistrictSlug[];
  priceFrom: number;
  priceUnit: PriceUnit;
  about: string;
  media: Media[];
  status: ModStatus;
  rejection: Rejection | null;
  reportCount: number;
  createdAt: string;
};

export type AdminJob = {
  id: string;
  title: string;
  description: string | null;
  category: Category;
  ownerName: string;
  ownerPhone: string;
  ownerJobCount: number;
  district: DistrictSlug;
  address: string | null;
  area: string | null;
  budget: string | null;
  media: Media[];
  location: { lat: number; lng: number };
  status: JobStatus;
  rejection: Rejection | null;
  reportCount: number;
  createdAt: string;
};

export type AdminUser = {
  id: string;
  name: string | null;
  phone: string;
  role: Role;
  status: ModStatus;
  jobCount: number;
  createdAt: string;
};

export type AdminReport = {
  id: string;
  reporterName: string;
  targetType: ReportTarget;
  targetId: string;
  targetTitle: string;
  reason: ReportReason;
  comment: string | null;
  status: ReportStatus;
  createdAt: string;
};

export type AdminRecord = {
  masters: AdminMaster;
  jobs: AdminJob;
  users: AdminUser;
  reports: AdminReport;
};

export type AdminStatusOf = {
  masters: ModStatus;
  jobs: JobStatus;
  users: ModStatus;
  reports: ReportStatus;
};

export type AdminListQuery<K extends AdminKind> = { status?: AdminStatusOf[K]; q?: string };

export type AdminList<K extends AdminKind> = {
  items: AdminRecord[K][];
  counts: Partial<Record<AdminStatusOf[K] | 'ALL', number>>;
};

export type ModerationAction = 'approve' | 'block' | 'activate';

export type RejectInput = Rejection;

export type AdminSession = { id: string; name: string; email: string };
