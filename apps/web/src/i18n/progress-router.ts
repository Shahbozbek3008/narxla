'use client';

import { useRouter as useProgressRouter } from '@bprogress/next/app';
import { useMemo } from 'react';
import { useIntlRouter } from './navigation';

type ProgressRouter = ReturnType<typeof useProgressRouter<ReturnType<typeof useIntlRouter>>>;
type NavigateOptions = Parameters<ProgressRouter['push']>[1];

export function useRouter(): ProgressRouter {
  const router = useProgressRouter({ customRouter: useIntlRouter });
  return useMemo(
    () => ({
      push: (href: string, options?: NavigateOptions) => router.push(href, { i18nPath: true, ...options }),
      replace: (href: string, options?: NavigateOptions) => router.replace(href, { i18nPath: true, ...options }),
      prefetch: (...args: Parameters<ProgressRouter['prefetch']>) => router.prefetch(...args),
      back: (...args: Parameters<ProgressRouter['back']>) => router.back(...args),
      forward: (...args: Parameters<ProgressRouter['forward']>) => router.forward(...args),
      refresh: (...args: Parameters<ProgressRouter['refresh']>) => router.refresh(...args),
    }),
    [router],
  );
}
