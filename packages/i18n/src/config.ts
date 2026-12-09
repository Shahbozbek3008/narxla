export const LOCALES = ['uz', 'ru', 'en'] as const;

export type Locale = (typeof LOCALES)[number];

export const DEFAULT_LOCALE: Locale = 'uz';

export const LOCALE_COOKIE = 'em-locale';

export const TIME_ZONE = 'Asia/Tashkent';

export const LOCALE_LABELS: Record<Locale, string> = { uz: 'O‘zbekcha', ru: 'Русский', en: 'English' };

export const isLocale = (value: unknown): value is Locale => LOCALES.includes(value as Locale);

export const resolveLocale = (value: string | null | undefined): Locale => (isLocale(value) ? value : DEFAULT_LOCALE);
