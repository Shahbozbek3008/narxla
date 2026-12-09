import type { Metadata } from 'next';
import { getTranslations } from 'next-intl/server';
import { notFound } from 'next/navigation';
import { JobForm } from '@/features/post-job/job-form';
import { getApi, getViewer } from '@/server/api';
import { redirectToSignIn } from '@/server/sign-in-redirect';
import { ROUTES } from '@/shared/routes';

type PageProps = { params: Promise<{ id: string }> };

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations('postJob');
  return { title: t('editTitle'), robots: { index: false } };
}

export default async function EditJobPage({ params }: PageProps) {
  const { id } = await params;
  const viewer = await getViewer();
  if (!viewer) return redirectToSignIn(ROUTES.editJob(id));
  const job = await (await getApi()).jobs.get(id);
  if (!job?.isOwner) notFound();
  return <JobForm phone={viewer.phone} job={job} />;
}
