'use client';

import { RadioGroup as RadioGroupPrimitive } from 'radix-ui';
import type { ComponentProps, ReactNode } from 'react';
import { cn } from '../lib/cn';

export type RadioOption<T extends string> = { value: T; label: ReactNode; description?: ReactNode; icon?: ReactNode; disabled?: boolean };

export type RadioGroupProps<T extends string> = Omit<ComponentProps<typeof RadioGroupPrimitive.Root>, 'value' | 'defaultValue' | 'onValueChange'> & {
  value: T | null;
  onValueChange: (value: T) => void;
  options: RadioOption<T>[];
  variant?: 'row' | 'card';
  tone?: 'accent' | 'bad';
};

const TONE = {
  accent: { on: 'border-accent bg-accent-soft', dot: 'bg-accent', ring: 'shadow-[inset_0_0_0_1.5px_var(--accent)]', icon: 'text-accent-text' },
  bad: { on: 'border-bad bg-bad-soft', dot: 'bg-bad', ring: 'shadow-[inset_0_0_0_1.5px_var(--bad)]', icon: 'text-bad' },
};

export function RadioGroup<T extends string>({ value, onValueChange, options, variant = 'row', tone = 'accent', className, ...props }: RadioGroupProps<T>) {
  const palette = TONE[tone];
  return (
    <RadioGroupPrimitive.Root
      value={value ?? ''}
      onValueChange={(next) => onValueChange(next as T)}
      className={cn('flex flex-col', variant === 'card' ? 'gap-2' : 'gap-1.5', className)}
      {...props}
    >
      {options.map((option) => {
        const active = option.value === value;
        return (
          <RadioGroupPrimitive.Item
            key={option.value}
            value={option.value}
            disabled={option.disabled}
            className={cn(
              'flex items-center border text-left text-fg transition-all duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent disabled:opacity-45',
              variant === 'card' ? 'gap-3 rounded-[10px] p-3.5' : 'gap-3 rounded-lg px-3 py-[11px] text-sm',
              active ? palette.on : variant === 'card' ? 'border-line-2 hover:border-fg-3' : 'border-line hover:border-line-2',
            )}
          >
            {variant === 'card' && option.icon ? (
              <span className={cn('grid size-9 shrink-0 place-items-center rounded-lg bg-s3', active ? palette.icon : 'text-fg-2')}>{option.icon}</span>
            ) : (
              <span
                aria-hidden
                className={cn('grid size-4 shrink-0 place-items-center rounded-full', active ? palette.ring : 'shadow-[inset_0_0_0_1.5px_var(--line-2)]')}
              >
                <span className={cn('size-2 rounded-full transition-transform duration-200', palette.dot, active ? 'scale-100' : 'scale-0')} />
              </span>
            )}
            <span className="min-w-0">
              <span className={cn('block', variant === 'card' && 'text-[15px] font-semibold')}>{option.label}</span>
              {option.description && <span className="block text-[13px] text-fg-3">{option.description}</span>}
            </span>
          </RadioGroupPrimitive.Item>
        );
      })}
    </RadioGroupPrimitive.Root>
  );
}
