import { LOCALE_COOKIE } from '@e-master/i18n';
import createIntlMiddleware from 'next-intl/middleware';
import { NextResponse, type NextRequest } from 'next/server';
import { routing } from './i18n/routing';
import { SESSION_COOKIE } from './server/session-cookie';

const intl = createIntlMiddleware(routing);

const PROTECTED = [/^\/jobs\/new$/, /^\/jobs\/[^/]+\/edit$/, /^\/profile$/];

const LOCALE_PREFIX = new RegExp(`^/(${routing.locales.join('|')})(?=/|$)`);

export function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const locale = pathname.match(LOCALE_PREFIX)?.[1];
  const path = locale ? pathname.slice(locale.length + 1) || '/' : pathname;
  if (locale && !request.cookies.has(SESSION_COOKIE) && PROTECTED.some((pattern) => pattern.test(path))) {
    const url = request.nextUrl.clone();
    url.pathname = `/${locale}`;
    url.search = '';
    url.searchParams.set('auth', '1');
    url.searchParams.set('next', path);
    return NextResponse.redirect(url);
  }
  if (!locale && !request.cookies.has(LOCALE_COOKIE)) {
    const url = request.nextUrl.clone();
    url.pathname = `/${routing.defaultLocale}${pathname === '/' ? '' : pathname}`;
    return NextResponse.redirect(url);
  }
  return intl(request);
}

export const config = { matcher: ['/((?!api|_next|_vercel|.*\\..*).*)'] };
