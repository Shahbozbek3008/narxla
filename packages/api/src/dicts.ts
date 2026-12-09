import type { Category, GeoPoint, JobStatus, ModStatus, PriceUnit, RejectReason, ReportReason, ReportStatus } from './model';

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

export type District = { slug: string; center: GeoPoint };

export const DISTRICTS: District[] = [
  { slug: 'yunusobod', center: { lat: 41.364, lng: 69.287 } },
  { slug: 'chilonzor', center: { lat: 41.276, lng: 69.204 } },
  { slug: 'mirzo-ulugbek', center: { lat: 41.325, lng: 69.334 } },
  { slug: 'yakkasaroy', center: { lat: 41.288, lng: 69.256 } },
  { slug: 'olmazor', center: { lat: 41.345, lng: 69.215 } },
  { slug: 'sergeli', center: { lat: 41.226, lng: 69.22 } },
  { slug: 'yashnobod', center: { lat: 41.3, lng: 69.335 } },
  { slug: 'mirobod', center: { lat: 41.29, lng: 69.285 } },
];

export const ALL_DISTRICTS = 'all';

export const CITIES = [
  'tashkent',
  'samarkand',
  'khorezm',
  'bukhara',
  'termez',
  'surkhandarya',
  'andijan',
  'syrdarya',
  'margilan',
  'jizzakh',
  'fergana',
  'nukus',
  'kashkadarya',
  'karakalpakstan',
  'khiva',
  'navoi',
  'tashkent-region',
  'keles',
  'namangan',
  'kokand',
  'gazalkent',
] as const;

export type City = (typeof CITIES)[number];

export const DEFAULT_CITY: City = 'tashkent';

export const CITY_COOKIE = 'em-city';

export const resolveCity = (value: string | null | undefined): City =>
  (CITIES as readonly string[]).includes(value ?? '') ? (value as City) : DEFAULT_CITY;

export const isDistrict = (value: string) => DISTRICTS.some((item) => item.slug === value);

export function nearestDistrict(point: GeoPoint) {
  const distance = (district: District) => Math.hypot(district.center.lat - point.lat, district.center.lng - point.lng);
  return [...DISTRICTS].sort((a, b) => distance(a) - distance(b))[0]!;
}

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
