import type { Metadata } from 'next';
import { getTranslations } from 'next-intl/server';
import { notFound } from 'next/navigation';
import { cache } from 'react';
import { getApi } from '@/server/api';
import { requestTime } from '@/server/clock';
import { JobDetails } from '@/widgets/job-details/job-details';

type PageProps = { params: Promise<{ id: string }> };

const loadJob = cache(async (id: string) => (await getApi()).jobs.get(id));

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const [{ id }, t] = await Promise.all([params, getTranslations()]);
  const job = await loadJob(id);
  if (!job) return { title: t('job.notFound') };
  return { title: job.title, description: job.description?.slice(0, 160) ?? t(`categories.${job.category}`) };
}

export default async function JobPage({ params }: PageProps) {
  const { id } = await params;
  const job = await loadJob(id);
  if (!job) notFound();
  return <JobDetails job={job} now={requestTime()} />;
}
