export type Role = 'USER' | 'MASTER' | 'ADMIN';
export type Category =
  | 'RENOVATION'
  | 'TILING'
  | 'DRYWALL'
  | 'PAINTING'
  | 'PLASTERING'
  | 'FLOORING'
  | 'ELECTRICAL'
  | 'PLUMBING'
  | 'HEATING'
  | 'AIR_CONDITIONING'
  | 'MASONRY'
  | 'ROOFING'
  | 'FACADE'
  | 'WELDING'
  | 'INSTALLATION';

export type CategoryGroup = 'FINISHING' | 'SYSTEMS' | 'CONSTRUCTION' | 'FITTING';
export type JobSort = 'newest' | 'budget-high' | 'budget-low';
export type ModStatus = 'PENDING' | 'ACTIVE' | 'REJECTED' | 'BLOCKED';
export type JobStatus = 'PENDING' | 'ACTIVE' | 'CLOSED' | 'EXPIRED' | 'REJECTED' | 'BLOCKED';
export type PriceUnit = 'SQUARE_METER' | 'PIECE' | 'POINT' | 'DAY' | 'METER';
export type MediaKind = 'PHOTO' | 'VIDEO';
export type ReportStatus = 'OPEN' | 'RESOLVED';
export type ReportTarget = 'MASTER' | 'JOB';
export type DistrictSlug = string;

export type ReportReason = 'FRAUD' | 'FALSE_INFO' | 'RUDE_BEHAVIOR' | 'OTHER';
export type RejectReason = 'INSUFFICIENT_INFO' | 'WRONG_CATEGORY' | 'SPAM' | 'FAKE_CONTENT' | 'RULES_VIOLATION';
export type Rejection = { reason: RejectReason; comment: string | null };

export type GeoPoint = { lat: number; lng: number };

export type Media = {
  id: string;
  kind: MediaKind;
  url: string;
  posterUrl: string | null;
  duration: number | null;
};

export type Service = { id: string; title: string; price: number; unit: PriceUnit };

export type Rating = { average: number; count: number };

export type Contact ={ phone: string; telegram: string | null };

export type MasterSummary = {
  id: string;
  name: string;
  category: Category;
  experience: number;
  priceFrom: number;
  priceUnit: PriceUnit;
  districts: DistrictSlug[];
  busy: boolean;
  thumbs: Media[];
  /** First few services for the catalog card (up to 3). Optional until every backend returns it. */
  services?: Service[];
  /** Review aggregate; `null` = no reviews yet. Optional until every backend returns it. */
  rating?: Rating | null;
};

export type Weekday = 'MON' | 'TUE' | 'WED' | 'THU' | 'FRI' | 'SAT' | 'SUN';
export type PaymentMethod = 'CASH' | 'CARD' | 'TRANSFER';
export type WorkTerm = 'OWN_TOOLS' | 'MATERIALS' | 'CLEANUP' | 'CONTRACT';
export type SpokenLanguage = 'uz' | 'ru' | 'en';
/** Local "HH:MM" times. */
export type WorkHours = { from: string; to: string };

/** What an owner checks before calling: the master fills these in the profile form. */
export type MasterTerms = {
  /** Searchable specialties within the category, e.g. "Hammom", "Keramogranit". */
  skills: string[];
  workDays: Weekday[];
  workHours: WorkHours | null;
  /** Fee to come and assess the job, in so'm: 0 = free, null = not stated. */
  visitFee: number | null;
  /** Warranty on finished work, in months: null = not stated. */
  warrantyMonths: number | null;
  /** 1 = works alone, null = not stated. */
  teamSize: number | null;
  payments: PaymentMethod[];
  terms: WorkTerm[];
  languages: SpokenLanguage[];
};

export type MasterDetail = MasterSummary &
  MasterTerms & {
    about: string;
    media: Media[];
    services: Service[];
    contact: Contact | null;
    /** Passed moderation; false only when a master views their own pending profile. */
    verified: boolean;
    /** When the master joined e-usta (ISO). */
    memberSince: string;
  };

export type JobSummary = {
  id: string;
  category: Category;
  title: string;
  district: DistrictSlug;
  area: string | null;
  budget: string | null;
  cover: Media | null;
  photoCount: number;
  location: GeoPoint;
  approximate: boolean;
  createdAt: string;
};

export type JobDetail = JobSummary & {
  description: string | null;
  start: string | null;
  media: Media[];
  ownerName: string | null;
  status: JobStatus;
  address: string | null;
  contact: Contact | null;
  isOwner: boolean;
};

export type SessionUser = {
  id: string;
  phone: string;
  name: string | null;
  role: Role;
};

export type MyJob = {
  id: string;
  title: string;
  district: DistrictSlug;
  status: JobStatus;
  rejection: Rejection | null;
  createdAt: string;
  expiresAt: string;
};

export type MasterProfileInput = MasterTerms & {
  name: string;
  experience: number;
  category: Category;
  about: string;
  priceFrom: number;
  priceUnit: PriceUnit;
  telegram: string | null;
  districts: DistrictSlug[];
  mediaIds: string[];
};

export type MyMasterProfile = MasterProfileInput & {
  status: ModStatus;
  rejection: Rejection | null;
  busy: boolean;
  media: Media[];
};

export type JobInput = {
  category: Category;
  title: string;
  description: string | null;
  budget: string | null;
  address: string | null;
  location: GeoPoint;
  mediaIds: string[];
};

export type MastersQuery = { region?: string; category?: Category; district?: DistrictSlug; q?: string; cursor?: string };
export type JobsQuery = { region?: string; category?: Category; district?: DistrictSlug; sort?: JobSort; cursor?: string };

export type Page<T> = { items: T[]; nextCursor: string | null; total: number };

export type CatalogPage<T> = Page<T> & { categoryCounts: Record<Category, number> };

export type ReportInput = { targetType: ReportTarget; targetId: string; reason: ReportReason; comment: string | null };
