'use client';

import type { ComponentProps, ReactNode } from 'react';
import { cn } from '../lib/cn';
import { Chip } from './chip';

export type ChoiceOption<T extends string> = { value: T; label: ReactNode; icon?: ReactNode };

type ChipKind = 'choice' | 'compact' | 'pill';

type BaseProps<T extends string> = Omit<ComponentProps<'div'>, 'onChange' | 'defaultValue'> & {
  options: ChoiceOption<T>[];
  kind?: ChipKind;
  disabled?: boolean;
};

export type SingleChoiceProps<T extends string> = BaseProps<T> & { multiple?: false; value: T | null; onValueChange: (value: T) => void };

export type MultiChoiceProps<T extends string> = BaseProps<T> & { multiple: true; value: T[]; onValueChange: (value: T[]) => void };

export type ChoiceGroupProps<T extends string> = SingleChoiceProps<T> | MultiChoiceProps<T>;

export function ChoiceGroup<T extends string>(props: ChoiceGroupProps<T>) {
  const { options, kind = 'choice', disabled, className, multiple, value, onValueChange, ...rest } = props;
  const selected = (option: T) => (multiple ? (value as T[]).includes(option) : value === option);

  const toggle = (option: T) => {
    if (!multiple) return (onValueChange as (value: T) => void)(option);
    const current = value as T[];
    (onValueChange as (value: T[]) => void)(current.includes(option) ? current.filter((item) => item !== option) : [...current, option]);
  };

  return (
    <div role={multiple ? 'group' : 'radiogroup'} className={cn('flex flex-wrap gap-1.5', className)} {...rest}>
      {options.map((option) => (
        <Chip
          key={option.value}
          kind={kind}
          selected={selected(option.value)}
          disabled={disabled}
          role={multiple ? undefined : 'radio'}
          aria-checked={multiple ? undefined : selected(option.value)}
          onClick={() => toggle(option.value)}
        >
          {option.icon}
          {option.label}
        </Chip>
      ))}
    </div>
  );
}
