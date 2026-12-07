import { cookies } from 'next/headers';
import { SESSION_COOKIE } from './session-cookie';

const MAX_AGE = 60 * 60 * 24 * 30;

export async function readToken() {
  return (await cookies()).get(SESSION_COOKIE)?.value ?? null;
}

export async function writeToken(token: string) {
  (await cookies()).set(SESSION_COOKIE, token, {
    httpOnly: true,
    sameSite: 'lax',
    secure: process.env.NODE_ENV === 'production',
    path: '/',
    maxAge: MAX_AGE,
  });
}

export async function clearToken() {
  (await cookies()).delete(SESSION_COOKIE);
}
