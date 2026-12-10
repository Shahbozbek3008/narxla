import { ALL_DISTRICTS, isCategory, isDistrictIn, type Category, type RegionSlug } from '@e-master/api';

export type SearchParams = Record<string, string | string[] | undefined>;

export type CatalogFilters = { category: Category | null; district: string; q: string };

export const FILTER_KEYS = { category: 'category', district: 'district', q: 'q' } as const;

const first = (value: string | string[] | undefined) => (Array.isArray(value) ? value[0] : value) ?? '';

const toSlug = (category: Category) => category.toLowerCase().replace(/_/g, '-');

const fromSlug = (slug: string) => slug.toUpperCase().replace(/-/g, '_');

/** A district from another region (stale link, region just switched) falls back to the whole region. */
export function parseFilters(params: SearchParams, region: RegionSlug): CatalogFilters {
  const category = fromSlug(first(params[FILTER_KEYS.category]));
  const district = first(params[FILTER_KEYS.district]);
  return {
    category: isCategory(category) ? category : null,
    district: isDistrictIn(region, district) ? district : ALL_DISTRICTS,
    q: first(params[FILTER_KEYS.q]).slice(0, 80),
  };
}

export function filtersToSearch(filters: Partial<CatalogFilters>) {
  const search = new URLSearchParams();
  if (filters.category) search.set(FILTER_KEYS.category, toSlug(filters.category));
  if (filters.district && filters.district !== ALL_DISTRICTS) search.set(FILTER_KEYS.district, filters.district);
  if (filters.q?.trim()) search.set(FILTER_KEYS.q, filters.q.trim());
  const query = search.toString();
  return query ? `?${query}` : '';
}

export const toQuery = ({ category, district, q }: CatalogFilters) => ({
  category: category ?? undefined,
  district,
  q: q || undefined,
});

export const activeFilterCount = ({ category, district, q }: Pick<CatalogFilters, 'category' | 'district'> & { q?: string }) =>
  [category, district !== ALL_DISTRICTS, q?.trim()].filter(Boolean).length;
