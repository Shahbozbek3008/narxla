import { masterTermsOf } from '@e-master/api';
import type { Metadata } from 'next';
import { getTranslations } from 'next-intl/server';
import { notFound } from 'next/navigation';
import { cache } from 'react';
import { getApi } from '@/server/api';
import { requestTime } from '@/server/clock';
import { MasterProfile } from '@/widgets/master-profile/master-profile';

type PageProps = { params: Promise<{ id: string }> };

const loadMaster = cache(async (id: string) => (await getApi()).masters.get(id));

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const [{ id }, t] = await Promise.all([params, getTranslations()]);
  const master = await loadMaster(id);
  if (!master) return { title: t('master.notFound') };
  return { title: master.name, description: `${t(`categories.${master.category}`)} · ${master.about.slice(0, 140)}` };
}

export default async function MasterPage({ params }: PageProps) {
  const { id } = await params;
  const master = await loadMaster(id);
  if (!master) notFound();
  // An older backend may not send the work terms yet: fill the gaps instead of breaking the page.
  return <MasterProfile master={{ ...master, ...masterTermsOf(master) }} now={requestTime()} />;
}
