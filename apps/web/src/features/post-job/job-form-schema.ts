import { CATEGORIES, type JobDetail, type JobInput, type Media } from '@e-master/api';
import { z } from 'zod';

export const JOB_MEDIA_LIMIT = 8;
export const JOB_TITLE_MAX = 120;
export const JOB_DESCRIPTION_MAX = 2000;
export const JOB_ADDRESS_MAX = 200;
export const JOB_BUDGET_MAX = 60;

type SchemaMessages = { title: string; pin: string };

const geoPoint = z.object({ lat: z.number(), lng: z.number() });

export const createJobSchema = (messages: SchemaMessages) =>
  z.object({
    category: z.enum(CATEGORIES),
    title: z.string().trim().min(1, messages.title).max(JOB_TITLE_MAX),
    description: z.string().trim().max(JOB_DESCRIPTION_MAX),
    media: z.array(z.custom<Media>()).max(JOB_MEDIA_LIMIT),
    location: geoPoint.nullable().refine((point) => point !== null, messages.pin),
    address: z.string().trim().max(JOB_ADDRESS_MAX),
    budget: z.string().trim().max(JOB_BUDGET_MAX),
  });

export type JobFormValues = z.input<ReturnType<typeof createJobSchema>>;

export const emptyJobValues = (): JobFormValues => ({
  category: CATEGORIES[0]!,
  title: '',
  description: '',
  media: [],
  location: null,
  address: '',
  budget: '',
});

export const jobToValues = (job: JobDetail): JobFormValues => ({
  category: job.category,
  title: job.title,
  description: job.description ?? '',
  media: job.media,
  location: job.location,
  address: job.address ?? '',
  budget: job.budget ?? '',
});

const orNull = (value: string) => value.trim() || null;

export const valuesToInput = (values: JobFormValues): JobInput => ({
  category: values.category,
  title: values.title.trim(),
  description: orNull(values.description),
  budget: orNull(values.budget),
  address: orNull(values.address),
  location: values.location!,
  mediaIds: values.media.map((item) => item.id),
});
