import type { ComponentProps } from 'react';
import { cn } from '../lib/cn';

type SpinnerProps = ComponentProps<'svg'> & { size?: number };

export function Spinner({ size = 16, className, ...props }: SpinnerProps) {
  return (
    <svg viewBox="0 0 24 24" width={size} height={size} fill="none" aria-hidden className={cn('animate-spin', className)} {...props}>
      <circle cx="12" cy="12" r="9" stroke="currentColor" strokeOpacity=".25" strokeWidth="2.5" />
      <path d="M21 12a9 9 0 0 0-9-9" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" />
    </svg>
  );
}
