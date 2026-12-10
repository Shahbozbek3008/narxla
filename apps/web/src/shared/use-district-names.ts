import { ALL_DISTRICTS, districtName, getDistrict, regionName, type GeoLocale, type RegionSlug } from '@e-master/api';
import { useLocale, useTranslations } from 'next-intl';
import { useCallback } from 'react';

/*
 * Isomorphic on purpose: cards and detail pages render on the server too, so these hooks must not
 * read the client-only region context. Client callers that want "all" to read as the whole region
 * ("Butun Samarqand viloyati") pass the region in; without it "all" reads as "Barcha tumanlar".
 */

/** Bare name ("Chilonzor", "Marg‘ilon"). */
export function useDistrictName(region?: RegionSlug) {
  const t = useTranslations('districts');
  const locale = useLocale() as GeoLocale;
  return useCallback(
    (slug: string) => {
      if (slug !== ALL_DISTRICTS) return districtName(slug, locale);
      return region ? t('whole', { region: regionName(region, locale) }) : t('all');
    },
    [t, locale, region],
  );
}

/**
 * Name with its kind ("Chilonzor tumani", "Marg‘ilon shahri") — for lists where a district and a city
 * of the same name sit side by side, and for addresses.
 */
export function useDistrictLabel() {
  const t = useTranslations('districts');
  const name = useDistrictName();
  return useCallback(
    (slug: string) => {
      const district = getDistrict(slug);
      if (!district) return name(slug);
      return t(district.kind === 'city' ? 'citySuffix' : 'suffix', { name: name(slug) });
    },
    [t, name],
  );
}

export function useDistrictNames() {
  const name = useDistrictName();
  return useCallback((slugs: string[]) => slugs.map(name).join(', '), [name]);
}
