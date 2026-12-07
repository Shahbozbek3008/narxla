'use server';

import { isLocale, LOCALE_COOKIE, type Locale } from '@e-master/i18n';
import { revalidatePath } from 'next/cache';
import { cookies } from 'next/headers';

const YEAR = 60 * 60 * 24 * 365;

export async function setLocaleAction(locale: Locale) {
  if (!isLocale(locale)) return;
  (await cookies()).set(LOCALE_COOKIE, locale, { path: '/', maxAge: YEAR, sameSite: 'lax' });
  revalidatePath('/', 'layout');
}
