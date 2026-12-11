import { BlurFade, Lead, PageTitle } from '@e-master/ui';
import type { Metadata } from 'next';
import { getTranslations } from 'next-intl/server';
import { CatalogFilters } from '@/features/catalog-filters/catalog-filters';
import { CatalogResults, CatalogTransition } from '@/features/catalog-filters/catalog-transition';
import { getApi } from '@/server/api';
import { readDistrict, readRegion } from '@/server/region';
import { parseFilters, toQuery, type SearchParams } from '@/shared/filters';
import { MastersGrid } from '@/widgets/masters-grid/masters-grid';

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations('meta');
  return { title: t('mastersTitle'), description: t('mastersDescription') };
}

export default async function MastersPage({ searchParams }: { searchParams: Promise<SearchParams> }) {
  const [t, params] = await Promise.all([getTranslations('masters'), searchParams]);
  const region = await readRegion();
  const filters = parseFilters(params, region, await readDistrict(region));
  const query = { ...toQuery(filters), region };
  const page = await (await getApi()).masters.list(query);

  return (
    <BlurFade>
      <PageTitle>{t('title')}</PageTitle>
      <Lead>{t('lead')}</Lead>
      <CatalogTransition>
        <CatalogFilters filters={filters} counts={page.categoryCounts} />
        <CatalogResults>
          <MastersGrid key={JSON.stringify(query)} initial={page} query={query} />
        </CatalogResults>
      </CatalogTransition>
    </BlurFade>
  );
}
