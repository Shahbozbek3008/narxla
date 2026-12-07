import type { Metadata } from 'next';
import { getTranslations } from 'next-intl/server';
import { redirect } from 'next/navigation';
import { JobForm } from '@/features/post-job/job-form';
import { MasterGate } from '@/features/post-job/master-gate';
import { getViewer } from '@/server/api';
import { ROUTES } from '@/shared/routes';

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations('postJob');
  return { title: t('title'), robots: { index: false } };
}

export default async function PostJobPage() {
  const viewer = await getViewer();
  if (!viewer) redirect(`${ROUTES.home}?auth=1&next=${encodeURIComponent(ROUTES.postJob)}`);
  if (viewer.role === 'MASTER') return <MasterGate />;
  return <JobForm phone={viewer.phone} />;
}
