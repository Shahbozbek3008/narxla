import type { Metadata } from 'next';
import { getTranslations } from 'next-intl/server';
import { notFound } from 'next/navigation';
import { cache } from 'react';
import { getApi } from '@/server/api';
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
  return <MasterProfile master={master} />;
}
