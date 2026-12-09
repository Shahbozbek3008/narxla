'use client';

import { Moon, Sun } from 'lucide-react';
import { useRef, type ComponentProps } from 'react';
import { flushSync } from 'react-dom';
import { useDocumentTheme } from '../hooks/use-document-theme';
import { cn } from '../lib/cn';
import type { Theme } from '../lib/theme';

type AnimatedThemeTogglerProps = Omit<ComponentProps<'button'>, 'onClick'> & {
  duration?: number;
  fromCenter?: boolean;
  label: string;
  onThemeChange: (theme: Theme) => void;
};

type Origin = { x: number; y: number };

const ACTIVE = 'magicuiThemeVt';
const REDUCED_MOTION = '(prefers-reduced-motion: reduce)';

const clipPaths = ({ x, y }: Origin): [string, string] => {
  const width = window.innerWidth;
  const height = window.innerHeight;
  const radius = Math.hypot(Math.max(x, width - x), Math.max(y, height - y));
  const center = `${(x / width) * 100}% ${(y / height) * 100}%`;
  const percent = (radius / (Math.hypot(width, height) / Math.SQRT2)) * 100;
  return [`circle(0% at ${center})`, `circle(${percent}% at ${center})`];
};

export function animateThemeChange(apply: () => void, origin?: Origin, duration = 400) {
  const root = document.documentElement;
  if (root.dataset[ACTIVE] === 'active') return;
  if (typeof document.startViewTransition !== 'function' || window.matchMedia(REDUCED_MOTION).matches) {
    apply();
    return;
  }
  const clipPath = clipPaths(origin ?? { x: window.innerWidth / 2, y: window.innerHeight / 2 });
  root.dataset[ACTIVE] = 'active';
  root.style.setProperty('--magicui-theme-vt-clip-from', clipPath[0]);
  const transition = document.startViewTransition(() => flushSync(apply));
  transition.finished
    .finally(() => {
      delete root.dataset[ACTIVE];
      root.style.removeProperty('--magicui-theme-vt-clip-from');
    })
    .catch(() => undefined);
  transition.ready
    .then(() =>
      root.animate({ clipPath }, { duration, easing: 'ease-in-out', fill: 'forwards', pseudoElement: '::view-transition-new(root)' }),
    )
    .catch(() => undefined);
}

export function AnimatedThemeToggler({ duration = 400, fromCenter = false, label, onThemeChange, className, ...props }: AnimatedThemeTogglerProps) {
  const button = useRef<HTMLButtonElement>(null);
  const theme = useDocumentTheme();

  const toggle = () => {
    const rect = button.current?.getBoundingClientRect();
    const origin = rect && !fromCenter ? { x: rect.left + rect.width / 2, y: rect.top + rect.height / 2 } : undefined;
    animateThemeChange(() => onThemeChange(theme === 'dark' ? 'light' : 'dark'), origin, duration);
  };

  return (
    <button ref={button} type="button" onClick={toggle} aria-label={label} title={label} className={cn(className)} {...props}>
      {theme === 'dark' ? <Sun size={15} strokeWidth={1.5} /> : <Moon size={15} strokeWidth={1.5} />}
    </button>
  );
}
