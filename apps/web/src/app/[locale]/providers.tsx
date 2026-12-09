'use client';

import { ProgressProvider } from '@bprogress/next/app';
import type { SessionUser } from '@e-master/api';
import { MotionProvider, Toaster, UiTextProvider } from '@e-master/ui';
import { useTranslations } from 'next-intl';
import { Suspense, useMemo, type ReactNode } from 'react';
import { AuthDialog, AuthProvider, AuthUrlTrigger } from '@/features/auth';

function UiTextBridge({ children }: { children: ReactNode }) {
  const t = useTranslations('ui');
  const value = useMemo(
    () => ({
      close: t('close'),
      clear: t('clear'),
      toggleTheme: t('toggleTheme'),
      previous: t('previous'),
      next: t('next'),
      gallery: t('gallery'),
    }),
    [t],
  );
  return <UiTextProvider value={value}>{children}</UiTextProvider>;
}

export function Providers({ viewer, children }: { viewer: SessionUser | null; children: ReactNode }) {
  return (
    <ProgressProvider color="var(--accent)" height="2px" options={{ showSpinner: false }} delay={120} shallowRouting>
      <MotionProvider>
        <UiTextBridge>
          <AuthProvider viewer={viewer}>
            {children}
            <AuthDialog />
            <Suspense>
              <AuthUrlTrigger />
            </Suspense>
            <Toaster />
          </AuthProvider>
        </UiTextBridge>
      </MotionProvider>
    </ProgressProvider>
  );
}
