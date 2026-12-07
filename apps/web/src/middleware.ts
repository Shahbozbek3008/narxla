import { NextResponse, type NextRequest } from 'next/server';
import { SESSION_COOKIE } from './server/session-cookie';

export function middleware(request: NextRequest) {
  if (request.cookies.has(SESSION_COOKIE)) return NextResponse.next();
  const url = request.nextUrl.clone();
  url.pathname = '/';
  url.search = '';
  url.searchParams.set('auth', '1');
  url.searchParams.set('next', request.nextUrl.pathname);
  return NextResponse.redirect(url);
}

export const config = { matcher: ['/jobs/new', '/jobs/:id/edit', '/profile'] };
