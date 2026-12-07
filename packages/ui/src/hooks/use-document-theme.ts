'use client';

import { useSyncExternalStore } from 'react';
import { resolveTheme, type Theme } from '../lib/theme';

function subscribe(notify: () => void) {
  const observer = new MutationObserver(notify);
  observer.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
  return () => observer.disconnect();
}

export const useDocumentTheme = (): Theme =>
  useSyncExternalStore(
    subscribe,
    () => resolveTheme(document.documentElement.dataset.theme),
    () => 'dark',
  );
