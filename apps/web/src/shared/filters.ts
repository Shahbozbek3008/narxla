import {
  ALL_DISTRICTS,
  DEFAULT_JOB_SORT,
  isCategory,
  isDistrictIn,
  isJobSort,
  type Category,
  type JobSort,
  type RegionSlug,
} from '@e-master/api';

export type SearchParams = Record<string, string | string[] | undefined>;

export type CatalogFilters = { category: Category | null; district: string; q: string; sort: JobSort };

export const FILTER_KEYS = { category: 'category', district: 'district', q: 'q', sort: 'sort' } as const;

const first = (value: string | string[] | undefined) => (Array.isArray(value) ? value[0] : value) ?? '';

const toSlug = (category: Category) => category.toLowerCase().replace(/_/g, '-');

const fromSlug = (slug: string) => slug.toUpperCase().replace(/-/g, '_');

/**
 * The district filter starts from the visitor's saved location (header picker) and the URL overrides it,
 * 'all' included, so clearing the filter never touches the saved location.
 * A district from another region (stale link, region just switched) falls back to the whole region.
 */
export function parseFilters(params: SearchParams, region: RegionSlug, savedDistrict: string = ALL_DISTRICTS): CatalogFilters {
  const category = fromSlug(first(params[FILTER_KEYS.category]));
  const district = first(params[FILTER_KEYS.district]) || savedDistrict;
  const sort = first(params[FILTER_KEYS.sort]);
  return {
    category: isCategory(category) ? category : null,
    district: isDistrictIn(region, district) ? district : ALL_DISTRICTS,
    q: first(params[FILTER_KEYS.q]).slice(0, 80),
    sort: isJobSort(sort) ? sort : DEFAULT_JOB_SORT,
  };
}

/** `savedDistrict`: the default the catalogue falls back to; the district is written only when it differs. */
export function filtersToSearch(filters: Partial<CatalogFilters>, savedDistrict: string = ALL_DISTRICTS) {
  const search = new URLSearchParams();
  if (filters.category) search.set(FILTER_KEYS.category, toSlug(filters.category));
  if (filters.district && filters.district !== savedDistrict) search.set(FILTER_KEYS.district, filters.district);
  if (filters.q?.trim()) search.set(FILTER_KEYS.q, filters.q.trim());
  if (filters.sort && filters.sort !== DEFAULT_JOB_SORT) search.set(FILTER_KEYS.sort, filters.sort);
  const query = search.toString();
  return query ? `?${query}` : '';
}

export const toQuery = ({ category, district, q, sort }: CatalogFilters) => ({
  category: category ?? undefined,
  district,
  q: q || undefined,
  sort,
});

export const activeFilterCount = ({ category, district, q }: Pick<CatalogFilters, 'category' | 'district'> & { q?: string }) =>
  [category, district !== ALL_DISTRICTS, q?.trim()].filter(Boolean).length;
