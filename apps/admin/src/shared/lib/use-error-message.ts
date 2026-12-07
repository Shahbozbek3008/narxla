import { ApiError } from '@e-master/api';
import { useTranslations } from 'use-intl';
import { useCallback } from 'react';

export function useErrorMessage() {
  const t = useTranslations('errors');
  return useCallback(
    (error: unknown) => {
      const code = error instanceof ApiError ? error.code : null;
      return code && t.has(code as never) ? t(code as never) : t('generic');
    },
    [t],
  );
}
