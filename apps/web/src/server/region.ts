import { REGION_COOKIE, resolveRegion } from '@e-master/api';
import { cookies } from 'next/headers';
import { cache } from 'react';

/** The visitor's region for this request (cookie, legacy city values mapped, default Tashkent). */
export const readRegion = cache(async () => resolveRegion((await cookies()).get(REGION_COOKIE)?.value));
