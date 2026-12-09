import { LOCALES } from '@e-master/i18n';
import { revalidatePath } from 'next/cache';

export const revalidateRoute = (path: string) => {
  for (const locale of LOCALES) revalidatePath(path === '/' ? `/${locale}` : `/${locale}${path}`);
};
