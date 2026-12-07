'use client';

import { Moon, Sun } from 'lucide-react';
import { useDocumentTheme } from '../hooks/use-document-theme';
import { cn } from '../lib/cn';
import { THEME_COOKIE, type Theme } from '../lib/theme';
import { useUiText } from '../lib/ui-text';

export function applyTheme(theme: Theme) {
  document.documentElement.dataset.theme = theme;
  document.cookie = `${THEME_COOKIE}=${theme}; path=/; max-age=31536000; samesite=lax`;
  try {
    localStorage.setItem(THEME_COOKIE, theme);
  } catch {
    return;
  }
}

export const toggleTheme = (current: Theme) => applyTheme(current === 'dark' ? 'light' : 'dark');

export function ThemeToggle({ className }: { className?: string }) {
  const text = useUiText();
  const theme = useDocumentTheme();

  return (
    <button
      type="button"
      onClick={() => toggleTheme(theme)}
      aria-label={text.toggleTheme}
      title={text.toggleTheme}
      className={cn(
        'grid size-[34px] shrink-0 place-items-center rounded-lg border border-line bg-transparent text-fg-2 transition-[border-color,color,scale] hover:border-line-2 hover:text-fg active:scale-90',
        className,
      )}
    >
      {theme === 'dark' ? <Sun size={15} strokeWidth={1.5} /> : <Moon size={15} strokeWidth={1.5} />}
    </button>
  );
}
