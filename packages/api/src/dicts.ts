import type { Category, CategoryGroup, JobSort, JobStatus, MasterTerms, ModStatus, PaymentMethod, PriceUnit, RejectReason, ReportReason, ReportStatus, SpokenLanguage, Weekday, WorkTerm } from './model';

/** Categories by group, in the order pickers show them; the whole job comes first because it is asked for most. */
export const CATEGORY_GROUPS: { group: CategoryGroup; categories: Category[] }[] = [
  { group: 'FINISHING', categories: ['RENOVATION', 'TILING', 'DRYWALL', 'PAINTING', 'PLASTERING', 'FLOORING'] },
  { group: 'SYSTEMS', categories: ['ELECTRICAL', 'PLUMBING', 'HEATING', 'AIR_CONDITIONING'] },
  { group: 'CONSTRUCTION', categories: ['MASONRY', 'ROOFING', 'FACADE', 'WELDING'] },
  { group: 'FITTING', categories: ['INSTALLATION'] },
];

export const CATEGORIES: Category[] = CATEGORY_GROUPS.flatMap((entry) => entry.categories);

export const CATEGORY_GROUP_OF = Object.fromEntries(
  CATEGORY_GROUPS.flatMap((entry) => entry.categories.map((category) => [category, entry.group])),
) as Record<Category, CategoryGroup>;

export const CATEGORY_ICONS: Record<Category, string> = {
  RENOVATION: 'M3 10.5 12 3l9 7.5M5 9v11h14V9M9.5 20v-6h5v6',
  TILING: 'M3 3h18v18H3zM12 3v18M3 12h18',
  DRYWALL: 'M12 2 2 7l10 5 10-5-10-5zM2 17l10 5 10-5M2 12l10 5 10-5',
  PAINTING:
    'M4 3h14a2 2 0 0 1 2 2v2a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2zM20 6h1a1 1 0 0 1 1 1v3a2 2 0 0 1-2 2h-8v3M10 15h4v6h-4z',
  PLASTERING: 'M3 17h13l5-7H8zM12 10V6a3 3 0 0 1 3-3h2',
  FLOORING: 'M3 3h18v18H3zM3 9h18M3 15h18M9 3v6M15 9v6M9 15v6',
  ELECTRICAL: 'M13 2 3 14h9l-1 8 10-12h-9l1-8z',
  PLUMBING: 'M12 22a7 7 0 0 0 7-7c0-2-1-3.9-3-5.5s-3.5-4-4-6.5c-.5 2.5-2 4.9-4 6.5C6 11.1 5 13 5 15a7 7 0 0 0 7 7z',
  HEATING:
    'M8.5 14.5A2.5 2.5 0 0 0 11 12c0-1.38-.5-2-1-3-1.07-2.14-.22-4.05 2-6 .5 2.5 2 4.9 4 6.5 2 1.6 3 3.5 3 5.5a7 7 0 1 1-14 0c0-1.15.43-2.29 1-3a2.5 2.5 0 0 0 2.5 2.5z',
  AIR_CONDITIONING: 'M2 12h20M12 2v20M20 16l-4-4 4-4M4 8l4 4-4 4M16 4l-4 4-4-4M8 20l4-4 4 4',
  MASONRY: 'M3 3h18v18H3zM3 9h18M3 15h18M12 3v6M8 9v6M16 9v6M12 15v6',
  ROOFING: 'M2 14 12 5l10 9M5 11.5V20h14v-8.5M9 20v-4h6v4M16 4h3v4',
  FACADE: 'M4 21V5l8-3 8 3v16M2 21h20M9 21v-4h6v4M8 8h2M14 8h2M8 12h2M14 12h2',
  WELDING: 'M3 21l8-8M11 13l3 3 7-7-3-3zM6 4v3M3.5 5.5l2 1.5M9 3.5 7.5 5.5',
  INSTALLATION: 'M13 21V4l6 1.5V21M13 4H6v17M2 21h20M16 12h.01',
};

export const ALL_CATEGORIES_ICON = 'M3 3h7v7H3zM14 3h7v7h-7zM14 14h7v7h-7zM3 14h7v7H3z';

export const isCategory = (value: string): value is Category => (CATEGORIES as string[]).includes(value);

export const JOB_SORTS: JobSort[] = ['newest', 'budget-high', 'budget-low'];

export const DEFAULT_JOB_SORT: JobSort = 'newest';

export const isJobSort = (value: string): value is JobSort => (JOB_SORTS as string[]).includes(value);

export const PRICE_UNITS: PriceUnit[] = ['SQUARE_METER', 'PIECE', 'POINT', 'DAY', 'METER'];

export type StatusTone = 'ok' | 'warn' | 'bad' | 'muted';

export const MOD_STATUS_TONE: Record<ModStatus, StatusTone> = {
  ACTIVE: 'ok',
  PENDING: 'warn',
  REJECTED: 'bad',
  BLOCKED: 'bad',
};

export const JOB_STATUS_TONE: Record<JobStatus, StatusTone> = { ...MOD_STATUS_TONE, CLOSED: 'muted', EXPIRED: 'muted' };

export const REPORT_STATUS_TONE: Record<ReportStatus, StatusTone> = { OPEN: 'warn', RESOLVED: 'muted' };

export const REPORT_REASONS: ReportReason[] = ['FRAUD', 'FALSE_INFO', 'RUDE_BEHAVIOR', 'OTHER'];

export const REJECT_REASONS: RejectReason[] = ['INSUFFICIENT_INFO', 'WRONG_CATEGORY', 'SPAM', 'FAKE_CONTENT', 'RULES_VIOLATION'];

export const JOB_LIFETIME_DAYS = 30;

export const WEEKDAYS: Weekday[] = ['MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT', 'SUN'];
export const PAYMENT_METHODS: PaymentMethod[] = ['CASH', 'CARD', 'TRANSFER'];
export const WORK_TERMS: WorkTerm[] = ['OWN_TOOLS', 'MATERIALS', 'CLEANUP', 'CONTRACT'];
export const SPOKEN_LANGUAGES: SpokenLanguage[] = ['uz', 'ru', 'en'];
export const MASTER_SKILLS_MAX = 12;
export const MASTER_SKILL_LENGTH_MAX = 32;

export const EMPTY_MASTER_TERMS: MasterTerms = {
  skills: [],
  workDays: [],
  workHours: null,
  visitFee: null,
  warrantyMonths: null,
  teamSize: null,
  payments: [],
  terms: [],
  languages: [],
};

/** Groups ordered weekdays into runs: MON,TUE,WED,SAT → [[MON, WED], [SAT, SAT]]. */
export function weekdayRuns(days: Weekday[]): [Weekday, Weekday][] {
  const order = WEEKDAYS.filter((day) => days.includes(day));
  const runs: [Weekday, Weekday][] = [];
  for (const day of order) {
    const last = runs.at(-1);
    if (last && WEEKDAYS.indexOf(day) === WEEKDAYS.indexOf(last[1]) + 1) last[1] = day;
    else runs.push([day, day]);
  }
  return runs;
}

/** Fills terms a row or an older backend does not send yet, so screens never meet `undefined`. */
export const masterTermsOf = (source: Partial<MasterTerms>): MasterTerms => ({
  skills: source.skills ?? EMPTY_MASTER_TERMS.skills,
  workDays: source.workDays ?? EMPTY_MASTER_TERMS.workDays,
  workHours: source.workHours ?? EMPTY_MASTER_TERMS.workHours,
  visitFee: source.visitFee ?? EMPTY_MASTER_TERMS.visitFee,
  warrantyMonths: source.warrantyMonths ?? EMPTY_MASTER_TERMS.warrantyMonths,
  teamSize: source.teamSize ?? EMPTY_MASTER_TERMS.teamSize,
  payments: source.payments ?? EMPTY_MASTER_TERMS.payments,
  terms: source.terms ?? EMPTY_MASTER_TERMS.terms,
  languages: source.languages ?? EMPTY_MASTER_TERMS.languages,
});
