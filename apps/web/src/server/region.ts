import { ALL_DISTRICTS, DISTRICT_COOKIE, isDistrictIn, REGION_COOKIE, resolveRegion, type RegionSlug } from '@e-master/api';
import { cookies } from 'next/headers';
import { cache } from 'react';

/** The visitor's region for this request (cookie, legacy city values mapped, default Tashkent). */
export const readRegion = cache(async () => resolveRegion((await cookies()).get(REGION_COOKIE)?.value));

/** The visitor's saved district; one outside `region` (region switched since) counts as the whole region. */
export const readDistrict = cache(async (region: RegionSlug) => {
  const saved = (await cookies()).get(DISTRICT_COOKIE)?.value ?? '';
  return isDistrictIn(region, saved) ? saved : ALL_DISTRICTS;
});
