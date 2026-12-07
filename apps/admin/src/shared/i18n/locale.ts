import { DEFAULT_LOCALE, LOCALE_COOKIE, resolveLocale, type Locale } from '@e-master/i18n';

export const readLocale = (): Locale => {
  try {
    return resolveLocale(localStorage.getItem(LOCALE_COOKIE));
  } catch {
    return DEFAULT_LOCALE;
  }
};

export const writeLocale = (locale: Locale) => {
  document.documentElement.lang = locale;
  try {
    localStorage.setItem(LOCALE_COOKIE, locale);
  } catch {
    return;
  }
};
