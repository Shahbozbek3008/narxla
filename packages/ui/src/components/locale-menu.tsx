'use client';

import { Check } from 'lucide-react';
import { DropdownMenu } from 'radix-ui';
import { cn } from '../lib/cn';

type LocaleOption<T extends string> = { value: T; label: string };

type LocaleMenuProps<T extends string> = {
  value: T;
  options: LocaleOption<T>[];
  onChange: (value: T) => void;
  label: string;
  disabled?: boolean;
  className?: string;
};

export function LocaleMenu<T extends string>({ value, options, onChange, label, disabled = false, className }: LocaleMenuProps<T>) {
  return (
    <DropdownMenu.Root modal={false}>
      <DropdownMenu.Trigger
        disabled={disabled}
        aria-label={label}
        title={label}
        className={cn(
          'grid h-[34px] min-w-[34px] shrink-0 place-items-center rounded-lg border border-line px-2 font-mono text-[11px] font-medium tracking-[.06em] text-fg-2 uppercase transition-colors hover:border-line-2 hover:text-fg disabled:opacity-45 data-[state=open]:border-line-2 data-[state=open]:text-fg',
          className,
        )}
      >
        {value}
      </DropdownMenu.Trigger>
      <DropdownMenu.Portal>
        <DropdownMenu.Content
          align="end"
          sideOffset={8}
          className="sheen z-[120] min-w-[168px] origin-(--radix-dropdown-menu-content-transform-origin) rounded-xl border border-line-2 bg-s1 p-1.5 shadow-3 outline-none data-[state=closed]:animate-pop-out data-[state=open]:animate-pop-in"
        >
          <DropdownMenu.RadioGroup value={value} onValueChange={(next) => onChange(next as T)}>
            {options.map((option) => (
              <DropdownMenu.RadioItem
                key={option.value}
                value={option.value}
                className="flex h-9 cursor-pointer items-center gap-2.5 rounded-lg px-2.5 text-sm text-fg outline-none select-none data-[highlighted]:bg-s2"
              >
                <span className="flex-1">{option.label}</span>
                <DropdownMenu.ItemIndicator>
                  <Check size={14} strokeWidth={2.5} className="text-accent-text" />
                </DropdownMenu.ItemIndicator>
              </DropdownMenu.RadioItem>
            ))}
          </DropdownMenu.RadioGroup>
        </DropdownMenu.Content>
      </DropdownMenu.Portal>
    </DropdownMenu.Root>
  );
}
