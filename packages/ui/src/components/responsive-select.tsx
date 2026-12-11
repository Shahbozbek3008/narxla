'use client';

import { Check, ChevronDown, Search } from 'lucide-react';
import { Popover, Slot } from 'radix-ui';
import { Fragment, useState, type ComponentProps, type KeyboardEvent, type MouseEvent, type ReactElement, type ReactNode } from 'react';
import { useIsMobile } from '../hooks/use-media-query';
import { cn } from '../lib/cn';
import { useUiText } from '../lib/ui-text';
import { Drawer, DrawerContent, DrawerTitle } from './drawer';

/** `group` titles a run of options: consecutive options with the same group sit under one heading. */
export type SelectOption<T extends string> = { value: T; label: string; icon?: ReactNode; count?: number; group?: string };

export type SelectTriggerState<T extends string> = { current: SelectOption<T> | undefined; active: boolean; open: boolean };

export type ResponsiveSelectProps<T extends string> = Omit<ComponentProps<'button'>, 'value' | 'defaultValue' | 'onChange' | 'children'> & {
  caption: string;
  title?: string;
  value: T;
  resetValue: T;
  options: SelectOption<T>[];
  onValueChange: (value: T) => void;
  icon?: ReactNode;
  display?: (option: SelectOption<T> | undefined) => string;
  align?: 'start' | 'end';
  renderTrigger?: (state: SelectTriggerState<T>) => ReactElement;
  /** Adds a filter field above the list; worth it once the list no longer fits on one screen. */
  searchable?: boolean;
};

function OptionRow<T extends string>({ option, active, tall, onPick }: { option: SelectOption<T>; active: boolean; tall: boolean; onPick: () => void }) {
  return (
    <button
      type="button"
      role="option"
      aria-selected={active}
      onClick={onPick}
      className={cn(
        'flex w-full items-center gap-2.5 rounded-lg px-2 text-left text-sm text-fg transition-colors hover:bg-s3 focus-visible:bg-s3 focus-visible:outline-none',
        tall ? 'h-12 text-[15px]' : 'h-10',
        active && 'bg-s2',
      )}
    >
      {option.icon && (
        <span className={cn('grid size-7 shrink-0 place-items-center rounded-[7px] border border-line', active ? 'text-accent-text' : 'text-fg-2')}>
          {option.icon}
        </span>
      )}
      <span className={cn('flex-1 truncate', active && 'font-semibold')}>{option.label}</span>
      {option.count !== undefined && <span className="text-xs text-fg-3 tnum">{option.count}</span>}
      <Check size={14} strokeWidth={2.5} className={cn('text-accent-text', !active && 'opacity-0')} />
    </button>
  );
}

const moveFocus = (event: KeyboardEvent<HTMLDivElement>) => {
  if (event.key !== 'ArrowDown' && event.key !== 'ArrowUp') return;
  event.preventDefault();
  const items = [...event.currentTarget.closest('[data-select-panel]')!.querySelectorAll<HTMLButtonElement>('[role="option"]')];
  const index = items.indexOf(document.activeElement as HTMLButtonElement);
  const next = event.key === 'ArrowDown' ? Math.min(items.length - 1, index + 1) : Math.max(0, index - 1);
  items[next]?.focus();
};

export function ResponsiveSelect<T extends string>({
  caption,
  title,
  value,
  resetValue,
  options,
  onValueChange,
  icon,
  display,
  align = 'start',
  renderTrigger,
  searchable = false,
  className,
  onClick,
  ...props
}: ResponsiveSelectProps<T>) {
  const mobile = useIsMobile();
  const text = useUiText();
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState('');
  const current = options.find((option) => option.value === value);
  const active = value !== resetValue;
  const changeOpen = (next: boolean) => {
    setOpen(next);
    if (!next) setQuery('');
  };
  const pick = (next: T) => {
    onValueChange(next);
    changeOpen(false);
  };
  const triggerProps = {
    ...props,
    'aria-haspopup': 'listbox' as const,
    'aria-expanded': open,
    onClick: (event: MouseEvent<HTMLButtonElement>) => {
      onClick?.(event);
      if (mobile && !event.defaultPrevented) changeOpen(true);
    },
  };

  const trigger = renderTrigger ? (
    <Slot.Root {...triggerProps}>{renderTrigger({ current, active, open })}</Slot.Root>
  ) : (
    <button
      type="button"
      {...triggerProps}
      className={cn(
        'flex h-[38px] w-full min-w-0 items-center gap-2 rounded-[9px] border px-2.5 text-left transition-[border-color,background-color] duration-150 hover:border-fg-3 aria-invalid:border-bad md:h-[42px] md:rounded-[10px] md:px-3',
        active ? 'border-accent bg-accent-soft' : 'border-line-2 bg-s1',
        className,
      )}
    >
      {icon && <span className={cn('hidden shrink-0 md:block', active ? 'text-accent-text' : 'text-fg-3')}>{icon}</span>}
      <span className="flex min-w-0 flex-1 flex-col leading-[1.15]">
        <span className="text-[10px] text-fg-3 md:text-[11px]">{caption}</span>
        <span className={cn('truncate text-[13px] font-semibold md:text-sm', active ? 'text-accent-text' : 'text-fg')}>
          {display ? display(current) : current?.label}
        </span>
      </span>
      <ChevronDown size={14} strokeWidth={1.75} className={cn('shrink-0 text-fg-3 transition-transform duration-250 ease-out', open && 'rotate-180')} />
    </button>
  );

  const needle = query.trim().toLocaleLowerCase();
  const visible = needle ? options.filter((option) => option.label.toLocaleLowerCase().includes(needle)) : options;

  const search = searchable && (
    <label className="relative mb-1.5 block">
      <Search size={15} strokeWidth={1.75} className="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 text-fg-3" />
      <input
        type="search"
        value={query}
        onChange={(event) => setQuery(event.target.value)}
        onKeyDown={(event) => {
          if (event.key !== 'ArrowDown') return;
          event.preventDefault();
          event.currentTarget.closest('[data-select-panel]')?.querySelector<HTMLButtonElement>('[role="option"]')?.focus();
        }}
        placeholder={text.search}
        aria-label={text.search}
        className="h-10 w-full rounded-lg border border-line-2 bg-s2 pr-3 pl-9 text-sm text-fg outline-none placeholder:text-fg-3 focus:border-fg-3 [&::-webkit-search-cancel-button]:hidden"
      />
    </label>
  );

  const list = (tall: boolean) => (
    <div role="listbox" aria-label={caption} onKeyDown={moveFocus} className="flex flex-col">
      {visible.map((option, index) => (
        <Fragment key={option.value}>
          {option.group && option.group !== visible[index - 1]?.group && (
            <div role="presentation" className={cn('px-2 pb-1 text-[11px] font-semibold tracking-[.04em] text-fg-3 uppercase', index > 0 ? 'mt-2 border-t border-line pt-3' : 'pt-1')}>
              {option.group}
            </div>
          )}
          <OptionRow option={option} active={option.value === value} tall={tall} onPick={() => pick(option.value)} />
        </Fragment>
      ))}
      {visible.length === 0 && <div className="px-2 py-6 text-center text-sm text-fg-3">{text.noResults}</div>}
    </div>
  );

  if (mobile) {
    return (
      <>
        {trigger}
        <Drawer open={open} onOpenChange={changeOpen}>
          <DrawerContent data-select-panel className="max-h-[80dvh] px-2">
            <div className="flex items-center justify-between px-2.5 pb-2">
              <DrawerTitle className="m-0 font-display text-[17px] font-semibold tracking-[-0.02em]">{title ?? caption}</DrawerTitle>
              {active && (
                <button type="button" onClick={() => pick(resetValue)} className="text-[13px] font-medium text-accent-text">
                  {text.clear}
                </button>
              )}
            </div>
            {search && <div className="px-1">{search}</div>}
            <div className="max-h-[70dvh] overflow-y-auto">{list(true)}</div>
          </DrawerContent>
        </Drawer>
      </>
    );
  }

  return (
    <Popover.Root open={open} onOpenChange={changeOpen}>
      <Popover.Trigger asChild>{trigger}</Popover.Trigger>
      <Popover.Portal>
        <Popover.Content
          align={align}
          sideOffset={6}
          data-select-panel
          className="sheen z-[55] flex max-h-[min(460px,var(--radix-popover-content-available-height))] w-[max(var(--radix-popover-trigger-width),260px)] max-w-[calc(100vw-32px)] flex-col rounded-xl border border-line-2 bg-s1 p-1.5 shadow-3 outline-none data-[state=closed]:animate-pop-out data-[state=open]:animate-pop-in"
        >
          {search}
          <div className="min-h-0 overflow-y-auto overscroll-contain">{list(false)}</div>
        </Popover.Content>
      </Popover.Portal>
    </Popover.Root>
  );
}
