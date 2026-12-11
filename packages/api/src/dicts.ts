import type { Category, JobSort, JobStatus, MasterTerms, ModStatus, PaymentMethod, PriceUnit, RejectReason, ReportReason, ReportStatus, SpokenLanguage, Weekday, WorkTerm } from './model';

export const CATEGORIES: Category[] = ['TILING', 'ELECTRICAL', 'PLUMBING', 'DRYWALL', 'PAINTING', 'AIR_CONDITIONING'];

export const CATEGORY_ICONS: Record<Category, string> = {
  TILING: 'M3 3h18v18H3zM12 3v18M3 12h18',
  ELECTRICAL: 'M13 2 3 14h9l-1 8 10-12h-9l1-8z',
  PLUMBING: 'M12 22a7 7 0 0 0 7-7c0-2-1-3.9-3-5.5s-3.5-4-4-6.5c-.5 2.5-2 4.9-4 6.5C6 11.1 5 13 5 15a7 7 0 0 0 7 7z',
  DRYWALL: 'M12 2 2 7l10 5 10-5-10-5zM2 17l10 5 10-5M2 12l10 5 10-5',
  PAINTING:
    'M4 3h14a2 2 0 0 1 2 2v2a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2zM20 6h1a1 1 0 0 1 1 1v3a2 2 0 0 1-2 2h-8v3M10 15h4v6h-4z',
  AIR_CONDITIONING: 'M2 12h20M12 2v20M20 16l-4-4 4-4M4 8l4 4-4 4M16 4l-4 4-4-4M8 20l4-4 4 4',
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
