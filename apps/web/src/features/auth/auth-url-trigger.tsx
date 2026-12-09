'use client';

import { useSearchParams } from 'next/navigation';
import { useEffect } from 'react';
import { usePathname, useRouter } from '@/i18n/navigation';
import { useAuth } from './auth-context';

export function AuthUrlTrigger() {
  const params = useSearchParams();
  const pathname = usePathname();
  const router = useRouter();
  const { viewer, openAuth } = useAuth();
  const requested = params.get('auth') === '1';
  const next = params.get('next');

  useEffect(() => {
    if (!requested) return;
    router.replace(pathname, { scroll: false, showProgress: false });
    if (!viewer) openAuth({ next: next?.startsWith('/') ? next : undefined });
  }, [requested, next, viewer, pathname, router, openAuth]);

  return null;
}
