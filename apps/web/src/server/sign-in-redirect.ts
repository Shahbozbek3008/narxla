import { getLocale } from 'next-intl/server';
import { redirect } from '@/i18n/navigation';
import { ROUTES } from '@/shared/routes';

export async function redirectToSignIn(next: string): Promise<never> {
  return redirect({ href: { pathname: ROUTES.home, query: { auth: '1', next } }, locale: await getLocale() });
}
