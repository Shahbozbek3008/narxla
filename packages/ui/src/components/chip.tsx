import { cva, type VariantProps } from 'class-variance-authority';
import type { ComponentProps } from 'react';
import { cn } from '../lib/cn';

export const chipVariants = cva(
  'inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap border font-medium transition-[background-color,border-color,color] duration-150 active:scale-[.98] [&_svg]:shrink-0',
  {
    variants: {
      kind: {
        choice: 'h-[38px] rounded-lg px-3 text-sm',
        compact: 'h-9 rounded-lg px-3 text-[13px]',
        pill: 'h-[34px] rounded-full px-3 text-[13px] font-normal',
        filter: 'h-8 rounded-full px-3 text-[13px] md:h-[34px]',
      },
      selected: { true: '', false: '' },
    },
    compoundVariants: [
      { kind: ['choice', 'compact', 'pill'], selected: true, class: 'border-accent bg-accent-soft text-accent-text' },
      { kind: ['choice', 'compact', 'pill'], selected: false, class: 'border-line-2 bg-s1 text-fg-2 hover:border-fg-3' },
      { kind: 'filter', selected: true, class: 'border-fg bg-fg text-bg' },
      { kind: 'filter', selected: false, class: 'border-line bg-s1 text-fg-2 hover:border-line-2' },
    ],
    defaultVariants: { kind: 'choice', selected: false },
  },
);

type ChipProps = ComponentProps<'button'> & VariantProps<typeof chipVariants>;

export function Chip({ className, kind, selected, type = 'button', ...props }: ChipProps) {
  return <button type={type} aria-pressed={!!selected} className={cn(chipVariants({ kind, selected }), className)} {...props} />;
}
