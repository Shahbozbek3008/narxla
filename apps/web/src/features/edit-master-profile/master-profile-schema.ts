import { CATEGORIES, PRICE_UNITS, type Media, type MasterProfileInput, type MyMasterProfile, type PriceUnit } from '@e-master/api';
import { z } from 'zod';

export const MASTER_MEDIA_LIMIT = 20;
export const MASTER_NAME_MAX = 60;
export const MASTER_ABOUT_MAX = 1000;
export const MASTER_EXPERIENCE_MAX = 60;
export const TELEGRAM_MAX = 33;

type SchemaMessages = { name: string; price: string; districts: string };

export const createMasterProfileSchema = (messages: SchemaMessages) =>
  z.object({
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
  });

export type MasterProfileValues = z.input<ReturnType<typeof createMasterProfileSchema>>;

export const profileToValues = (profile: MyMasterProfile | null, name: string | null): MasterProfileValues => ({
  name: profile?.name ?? name ?? '',
  experience: profile?.experience ?? null,
  category: profile?.category ?? CATEGORIES[0]!,
  about: profile?.about ?? '',
  priceFrom: profile?.priceFrom ?? null,
  priceUnit: profile?.priceUnit ?? PRICE_UNITS[0]!,
  telegram: profile?.telegram ?? '',
  districts: profile?.districts ?? [],
  media: profile?.media ?? [],
});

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
});
