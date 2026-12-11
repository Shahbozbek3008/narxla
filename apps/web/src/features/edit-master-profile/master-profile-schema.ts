import {
  CATEGORIES,
  masterTermsOf,
  MASTER_SKILL_LENGTH_MAX,
  MASTER_SKILLS_MAX,
  PAYMENT_METHODS,
  PRICE_UNITS,
  SPOKEN_LANGUAGES,
  WEEKDAYS,
  WORK_TERMS,
  type Media,
  type MasterProfileInput,
  type MyMasterProfile,
  type PaymentMethod,
  type PriceUnit,
  type SpokenLanguage,
  type Weekday,
  type WorkTerm,
} from '@e-master/api';
import { z } from 'zod';

export const MASTER_MEDIA_LIMIT = 20;
export const MASTER_NAME_MAX = 60;
export const MASTER_ABOUT_MAX = 1000;
export const MASTER_EXPERIENCE_MAX = 60;
export const MASTER_TEAM_MAX = 50;
export const MASTER_WARRANTY_MAX = 60;
export const TELEGRAM_MAX = 33;

type SchemaMessages = { name: string; price: string; districts: string; hours: string };

const TIME = /^([01]\d|2[0-3]):[0-5]\d$/;
const time = z.string().refine((value) => value === '' || TIME.test(value));

export const createMasterProfileSchema = (messages: SchemaMessages) =>
  z
    .object({
      name: z.string().trim().min(1, messages.name).max(MASTER_NAME_MAX),
      experience: z.number().int().min(0).max(MASTER_EXPERIENCE_MAX).nullable(),
      category: z.enum(CATEGORIES),
      about: z.string().trim().max(MASTER_ABOUT_MAX),
      priceFrom: z
        .number()
        .positive(messages.price)
        .nullable()
        .refine((value) => value !== null, messages.price),
      priceUnit: z.enum(PRICE_UNITS as [PriceUnit, ...PriceUnit[]]),
      telegram: z.string().trim().max(TELEGRAM_MAX),
      districts: z.array(z.string()).min(1, messages.districts),
      media: z.array(z.custom<Media>()).max(MASTER_MEDIA_LIMIT),
      skills: z.array(z.string().trim().min(1).max(MASTER_SKILL_LENGTH_MAX)).max(MASTER_SKILLS_MAX),
      workDays: z.array(z.enum(WEEKDAYS as [Weekday, ...Weekday[]])),
      workFrom: time,
      workTo: time,
      visitFee: z.number().int().min(0).nullable(),
      warrantyMonths: z.number().int().min(0).max(MASTER_WARRANTY_MAX).nullable(),
      teamSize: z.number().int().min(1).max(MASTER_TEAM_MAX).nullable(),
      payments: z.array(z.enum(PAYMENT_METHODS as [PaymentMethod, ...PaymentMethod[]])),
      terms: z.array(z.enum(WORK_TERMS as [WorkTerm, ...WorkTerm[]])),
      languages: z.array(z.enum(SPOKEN_LANGUAGES as [SpokenLanguage, ...SpokenLanguage[]])),
    })
    // Hours are shown as a range, so half of one is not useful: ask for both ends or neither.
    .refine((values) => !values.workFrom === !values.workTo, { path: ['workTo'], message: messages.hours });

export type MasterProfileValues = z.input<ReturnType<typeof createMasterProfileSchema>>;

export const profileToValues = (profile: MyMasterProfile | null, name: string | null): MasterProfileValues => {
  const terms = masterTermsOf(profile ?? {});
  return {
    name: profile?.name ?? name ?? '',
    experience: profile?.experience ?? null,
    category: profile?.category ?? CATEGORIES[0]!,
    about: profile?.about ?? '',
    priceFrom: profile?.priceFrom ?? null,
    priceUnit: profile?.priceUnit ?? PRICE_UNITS[0]!,
    telegram: profile?.telegram ?? '',
    districts: profile?.districts ?? [],
    media: profile?.media ?? [],
    skills: terms.skills,
    workDays: terms.workDays,
    workFrom: terms.workHours?.from ?? '',
    workTo: terms.workHours?.to ?? '',
    visitFee: terms.visitFee,
    warrantyMonths: terms.warrantyMonths,
    teamSize: terms.teamSize,
    payments: terms.payments,
    terms: terms.terms,
    languages: terms.languages,
  };
};

const normalizeTelegram = (value: string) => {
  const handle = value.trim().replace(/^@+/, '');
  return handle ? `@${handle}` : null;
};

export const valuesToProfileInput = (values: MasterProfileValues): MasterProfileInput => ({
  name: values.name.trim(),
  experience: values.experience ?? 0,
  category: values.category,
  about: values.about.trim(),
  priceFrom: values.priceFrom!,
  priceUnit: values.priceUnit,
  telegram: normalizeTelegram(values.telegram),
  districts: values.districts,
  mediaIds: values.media.map((item) => item.id),
  skills: values.skills.map((skill) => skill.trim()).filter(Boolean),
  workDays: values.workDays,
  workHours: values.workFrom && values.workTo ? { from: values.workFrom, to: values.workTo } : null,
  visitFee: values.visitFee,
  warrantyMonths: values.warrantyMonths || null,
  teamSize: values.teamSize,
  payments: values.payments,
  terms: values.terms,
  languages: values.languages,
});
