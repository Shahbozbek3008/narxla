import type { ReactNode } from 'react';
import { cn } from '../lib/cn';

/*
 * Interactive hover (after Magic UI's Interactive Hover Button), shared by Button and ShimmerButton:
 * a circle floods the button from its left edge while the label slides out to the right and an
 * identical copy slides in from the left. The host element must be `group/btn relative overflow-hidden`
 * and define `--btn-fill` (flood colour). Hover only fires on real pointers (Tailwind's `hover:` is
 * hover-capable only); keyboard focus gets the same treatment; reduced motion turns it off.
 */

const EASE = 'ease-[cubic-bezier(.22,1,.36,1)]';
const ON = 'group-hover/btn:translate-x-0 group-hover/btn:opacity-100 group-focus-visible/btn:translate-x-0 group-focus-visible/btn:opacity-100';
const OFF = 'group-hover/btn:translate-x-5 group-hover/btn:opacity-0 group-focus-visible/btn:translate-x-5 group-focus-visible/btn:opacity-0';
const LAYER = `col-start-1 row-start-1 inline-flex items-center justify-center gap-[inherit] transition-[translate,opacity] duration-300 ${EASE} motion-reduce:transition-none`;

export function HoverFill({ icon = false, className }: { icon?: boolean; className?: string }) {
  return (
    <span
      aria-hidden
      className={cn(
        'pointer-events-none absolute top-1/2 aspect-square -translate-1/2 scale-0 rounded-full bg-(--btn-fill) transition-[scale] duration-500 motion-reduce:hidden',
        // 225% of the width centred on the left edge reaches the far corners of any button wider than tall.
        icon ? 'left-1/2 w-[150%]' : 'left-0 w-[225%]',
        EASE,
        'group-hover/btn:scale-100 group-focus-visible/btn:scale-100',
        className,
      )}
    />
  );
}

export function HoverLabel({ children, icon = false, hidden = false }: { children: ReactNode; icon?: boolean; hidden?: boolean }) {
  if (icon) return <span className={cn('relative z-[1] inline-flex items-center justify-center', hidden && 'invisible')}>{children}</span>;
  return (
    <span className={cn('relative z-[1] inline-grid gap-[inherit]', hidden && 'invisible')}>
      <span className={cn(LAYER, OFF)}>{children}</span>
      <span aria-hidden className={cn(LAYER, '-translate-x-5 opacity-0 select-none', ON)}>
        {children}
      </span>
    </span>
  );
}
