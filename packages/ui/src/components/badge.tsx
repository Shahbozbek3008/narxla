import { cva, type VariantProps } from 'class-variance-authority';
import type { ComponentProps } from 'react';
import { cn } from '../lib/cn';

export const badgeVariants = cva('inline-flex h-[22px] shrink-0 items-center gap-1 whitespace-nowrap rounded-[5px] px-2 text-xs font-medium', {
  variants: {
    tone: {
      ok: 'bg-ok-soft text-ok',
      warn: 'bg-warn-soft text-warn',
      bad: 'bg-bad-soft text-bad',
      muted: 'bg-s3 text-fg-3',
      accent: 'bg-accent-soft text-accent-text',
      neutral: 'bg-s3 text-fg-2',
      overlay: 'bg-black/55 text-white',
    },
  },
  defaultVariants: { tone: 'neutral' },
});

export type BadgeTone = NonNullable<VariantProps<typeof badgeVariants>['tone']>;

export function Badge({ className, tone, ...props }: ComponentProps<'span'> & VariantProps<typeof badgeVariants>) {
  return <span data-slot="badge" className={cn(badgeVariants({ tone }), className)} {...props} />;
}

export function MonoTag({ className, ...props }: ComponentProps<'span'>) {
  return (
    <span
      className={cn('inline-flex h-5 items-center rounded px-1.5 font-mono text-[10px] tracking-[.06em] text-fg-2 bg-s3', className)}
      {...props}
    />
  );
}
