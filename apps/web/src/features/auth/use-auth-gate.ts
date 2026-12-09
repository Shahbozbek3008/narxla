'use client';

import { useCallback } from 'react';
import { useRouter } from '@/i18n/navigation';
import { ROUTES } from '@/shared/routes';
import { useAuth, type SignUpRole } from './auth-context';

export function useAuthGate() {
  const router = useRouter();
  const { viewer, openAuth } = useAuth();

  const goPostJob = useCallback(() => {
    if (!viewer) return openAuth({ next: ROUTES.postJob, role: 'USER' });
    router.push(viewer.role === 'MASTER' ? ROUTES.profile : ROUTES.postJob);
  }, [viewer, openAuth, router]);

  const goProfile = useCallback(
    (role?: SignUpRole) => {
      if (!viewer) return openAuth({ next: ROUTES.profile, role });
      router.push(ROUTES.profile);
    },
    [viewer, openAuth, router],
  );

  return { viewer, openAuth, goPostJob, goProfile };
}
