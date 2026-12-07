'use client';

import { Moon, Sun } from 'lucide-react';
import { useState } from 'react';
import { cn } from '../lib/cn';
import { useUiText } from '../lib/ui-text';
import { THEME_COOKIE, type Theme } from '../lib/theme';

export function applyTheme(theme: Theme) {
  document.documentElement.dataset.theme = theme;
  document.cookie = `${THEME_COOKIE}=${theme}; path=/; max-age=31536000; samesite=lax`;
}

const currentTheme = (): Theme => (typeof document !== 'undefined' && document.documentElement.dataset.theme === 'light' ? 'light' : 'dark');

export function ThemeToggle({ className }: { className?: string }) {
  const text = useUiText();
  const [theme, setTheme] = useState<Theme>(currentTheme);

  const toggle = () => {
    const next: Theme = theme === 'dark' ? 'light' : 'dark';
    applyTheme(next);
    setTheme(next);
  };

  return (
    <button
      type="button"
      onClick={toggle}
      aria-label={text.toggleTheme}
      title={text.toggleTheme}
      className={cn(
        'grid size-[34px] shrink-0 place-items-center rounded-lg border border-line bg-transparent text-fg-2 transition-colors hover:border-line-2 hover:text-fg',
        className,
      )}
    >
      {theme === 'dark' ? <Sun size={15} strokeWidth={1.5} /> : <Moon size={15} strokeWidth={1.5} />}
    </button>
  );
}
