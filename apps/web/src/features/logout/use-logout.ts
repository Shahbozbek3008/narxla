'use client';

import { useTransition } from 'react';
import { useRouter } from '@/i18n/navigation';
import { logoutAction } from '@/server/actions/auth';
import { ROUTES } from '@/shared/routes';

/** Ends the session and lands on the home page; the account menu in the header is the only way out. */
export function useLogout() {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const logout = () =>
    startTransition(async () => {
      await logoutAction();
      router.push(ROUTES.home);
      router.refresh();
    });
  return { logout, pending };
}
