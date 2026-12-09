import type { Locale } from '../config';
import { MESSAGES } from '../messages';
import { adminEn } from './en';
import { adminRu } from './ru';
import { adminUz } from './uz';

export type AdminDictionary = typeof adminUz;

const SHARED_NAMESPACES = [
  'ui',
  'common',
  'categories',
  'districts',
  'units',
  'modStatus',
  'jobStatus',
  'reportStatus',
  'reportReasons',
  'rejectReasons',
  'time',
  'errors',
] as const;

type SharedNamespace = (typeof SHARED_NAMESPACES)[number];

type Shared = { [K in SharedNamespace]: (typeof MESSAGES)['uz'][K] };

export type AdminMessages = Shared & { admin: AdminDictionary };

const shared = (locale: Locale) =>
  Object.fromEntries(SHARED_NAMESPACES.map((namespace) => [namespace, MESSAGES[locale][namespace]])) as Shared;

export const ADMIN_MESSAGES: Record<Locale, AdminMessages> = {
  uz: { ...shared('uz'), admin: adminUz },
  ru: { ...shared('ru'), admin: adminRu },
  en: { ...shared('en'), admin: adminEn },
};
