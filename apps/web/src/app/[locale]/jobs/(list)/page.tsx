import { BlurFade, Lead, PageTitle } from '@e-master/ui';
import type { Metadata } from 'next';
import { getTranslations } from 'next-intl/server';
import { CatalogFilters } from '@/features/catalog-filters/catalog-filters';
import { CatalogResults, CatalogTransition } from '@/features/catalog-filters/catalog-transition';
import { getApi, getViewer } from '@/server/api';
import { readRegion } from '@/server/region';
import { activeFilterCount, parseFilters, toQuery, type SearchParams } from '@/shared/filters';
import { requestTime } from '@/server/clock';
import { JobsExplorer } from '@/widgets/jobs-explorer/jobs-explorer';

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations('meta');
  return { title: t('jobsTitle'), description: t('jobsDescription') };
}

export default async function JobsPage({ searchParams }: { searchParams: Promise<SearchParams> }) {
  const [t, params, viewer] = await Promise.all([getTranslations(), searchParams, getViewer()]);
  const region = await readRegion();
  const filters = parseFilters(params, region);
  const query = { ...toQuery(filters), region };
  const page = await (await getApi()).jobs.list(query);

  return (
    <BlurFade>
      <PageTitle>{t('jobs.title')}</PageTitle>
      <Lead>{viewer ? t('jobs.leadUser') : t('jobs.leadGuest')}</Lead>
      <CatalogTransition>
        <CatalogFilters filters={filters} counts={page.categoryCounts} />
        <CatalogResults>
          <JobsExplorer
            key={JSON.stringify(query)}
            initial={page}
            query={query}
            now={requestTime()} district={filters.district} filtered={activeFilterCount(filters) > 0} />
        </CatalogResults>
      </CatalogTransition>
    </BlurFade>
  );
}
