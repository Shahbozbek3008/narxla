'use client';

import { resolveTheme } from '@e-master/ui';
import { useSyncExternalStore } from 'react';

function subscribe(notify: () => void) {
  const observer = new MutationObserver(notify);
  observer.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
  return () => observer.disconnect();
}

export const useDocumentTheme = () =>
  useSyncExternalStore(
    subscribe,
    () => resolveTheme(document.documentElement.dataset.theme),
    () => 'dark' as const,
  );
