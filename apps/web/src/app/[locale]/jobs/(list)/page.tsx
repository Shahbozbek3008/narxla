import { BlurFade, PageTitle } from '@e-master/ui';
import type { Metadata } from 'next';
import { getTranslations } from 'next-intl/server';
import { CatalogTransition } from '@/features/catalog-filters/catalog-transition';
import { getApi } from '@/server/api';
import { requestTime } from '@/server/clock';
import { readDistrict, readRegion } from '@/server/region';
import { parseFilters, toQuery, type SearchParams } from '@/shared/filters';
import { JobsExplorer } from '@/widgets/jobs-explorer/jobs-explorer';

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations('meta');
  return { title: t('jobsTitle'), description: t('jobsDescription') };
}

export default async function JobsPage({ searchParams }: { searchParams: Promise<SearchParams> }) {
  const [t, params] = await Promise.all([getTranslations('jobs'), searchParams]);
  const region = await readRegion();
  const filters = parseFilters(params, region, await readDistrict(region));
  const query = { ...toQuery(filters), region };
  const page = await (await getApi()).jobs.list(query);

  return (
    <BlurFade>
      <PageTitle>{t('title')}</PageTitle>
      <CatalogTransition>
        <JobsExplorer key={JSON.stringify(query)} initial={page} query={query} filters={filters} now={requestTime()} />
      </CatalogTransition>
    </BlurFade>
  );
}
