'use client';

import { Button, type ButtonProps } from '@e-master/ui';
import { useTranslations } from 'next-intl';
import { useTransition } from 'react';
import { useRouter } from '@/i18n/navigation';
import { logoutAction } from '@/server/actions/auth';
import { ROUTES } from '@/shared/routes';

export function LogoutButton({ onClick, disabled, children, ...props }: ButtonProps) {
  const t = useTranslations('common');
  const router = useRouter();
  const [pending, startTransition] = useTransition();

  return (
    <Button
      variant="outline"
      size="lg"
      {...props}
      disabled={disabled || pending}
      onClick={(event) => {
        onClick?.(event);
        if (event.defaultPrevented) return;
        startTransition(async () => {
          await logoutAction();
          router.push(ROUTES.home);
          router.refresh();
        });
      }}
    >
      {children ?? t('logout')}
    </Button>
  );
}
