import { Lead, PageTitle } from '@e-master/ui';
import type { Metadata } from 'next';
import { getTranslations } from 'next-intl/server';
import { CatalogFilters } from '@/features/catalog-filters/catalog-filters';
import { getApi, getViewer } from '@/server/api';
import { parseFilters, toQuery, type SearchParams } from '@/shared/filters';
import { JobsExplorer } from '@/widgets/jobs-explorer/jobs-explorer';

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations('meta');
  return { title: t('jobsTitle'), description: t('jobsDescription') };
}

export default async function JobsPage({ searchParams }: { searchParams: Promise<SearchParams> }) {
  const [t, params, viewer] = await Promise.all([getTranslations(), searchParams, getViewer()]);
  const filters = parseFilters(params);
  const page = await (await getApi()).jobs.list(toQuery(filters));

  return (
    <div className="animate-screen-in">
      <PageTitle>{t('jobs.title')}</PageTitle>
      <Lead>{viewer ? t('jobs.leadUser') : t('jobs.leadGuest')}</Lead>
      <CatalogFilters filters={filters} counts={page.categoryCounts} />
      <JobsExplorer jobs={page.items} now={Date.now()} district={filters.district} />
    </div>
  );
}
