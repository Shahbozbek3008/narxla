'use client';

import { useTranslations } from 'next-intl';
import { useCallback } from 'react';
import type { ActionFailure } from '@/server/result';

export function useErrorMessage() {
  const t = useTranslations('errors');
  return useCallback((failure: Pick<ActionFailure, 'code'>) => (t.has(failure.code as never) ? t(failure.code as never) : t('generic')), [t]);
}
