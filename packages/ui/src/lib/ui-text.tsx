'use client';

import { createContext, useContext, type ReactNode } from 'react';

export type UiText = {
  close: string;
  clear: string;
  toggleTheme: string;
  previous: string;
  next: string;
  gallery: string;
};

const FALLBACK: UiText = {
  close: 'Close',
  clear: 'Clear',
  toggleTheme: 'Toggle theme',
  previous: 'Previous',
  next: 'Next',
  gallery: 'Gallery',
};

const UiTextContext = createContext<UiText>(FALLBACK);

export function UiTextProvider({ value, children }: { value: UiText; children: ReactNode }) {
  return <UiTextContext.Provider value={value}>{children}</UiTextContext.Provider>;
}

export const useUiText = () => useContext(UiTextContext);
