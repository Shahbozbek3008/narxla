'use client';

import * as m from 'motion/react-m';
import { useId, type ReactNode } from 'react';
import { cn } from '../lib/cn';

export type SegmentedOption<T extends string> = { value: T; label: ReactNode; count?: number; icon?: ReactNode };

type SegmentedProps<T extends string> = {
  label: string;
  value: T;
  options: SegmentedOption<T>[];
  onChange: (value: T) => void;
  size?: 'sm' | 'md';
  className?: string;
};

const SLIDE = { type: 'spring', stiffness: 520, damping: 40, mass: 0.8 } as const;

export function Segmented<T extends string>({ label, value, options, onChange, size = 'md', className }: SegmentedProps<T>) {
  const indicator = useId();

  return (
    <div role="radiogroup" aria-label={label} className={cn('scrollbar-none flex gap-0.5 overflow-x-auto rounded-lg bg-s3 p-0.5', className)}>
      {options.map((option) => {
        const active = option.value === value;
        return (
          <button
            key={option.value}
            type="button"
            role="radio"
            aria-checked={active}
            onClick={() => onChange(option.value)}
            className={cn(
              'relative isolate flex shrink-0 items-center justify-center gap-1.5 whitespace-nowrap rounded-md px-2.5 font-medium transition-colors duration-150 active:scale-[.97]',
              size === 'sm' ? 'h-8 text-xs' : 'h-[34px] text-[13px]',
              active ? 'text-fg' : 'text-fg-2 hover:text-fg',
            )}
          >
            {active && (
              <m.span
                layoutId={indicator}
                transition={SLIDE}
                className="absolute inset-0 -z-10 rounded-md bg-s1 shadow-[var(--sh-1),0_0_0_1px_var(--line)]"
              />
            )}
            {option.icon}
            {option.label}
            {option.count !== undefined && <span className="text-fg-3 tnum">{option.count}</span>}
          </button>
        );
      })}
    </div>
  );
}
