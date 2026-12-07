import type { ComponentProps } from 'react';
import { cn } from '../lib/cn';

export function Eyebrow({ className, ...props }: ComponentProps<'div'>) {
  return <div className={cn('font-mono text-xs tracking-[.06em] text-accent-text', className)} {...props} />;
}

export function MonoLabel({ className, ...props }: ComponentProps<'div'>) {
  return <div className={cn('font-mono text-[11px] tracking-[.06em] text-fg-3', className)} {...props} />;
}

export function PageTitle({ className, ...props }: ComponentProps<'h1'>) {
  return (
    <h1
      className={cn('m-0 font-display text-[clamp(22px,3vw,32px)] font-semibold leading-[1.15] tracking-[-0.04em]', className)}
      {...props}
    />
  );
}

export function SectionTitle({ className, ...props }: ComponentProps<'h2'>) {
  return (
    <h2
      className={cn('m-0 font-display text-[clamp(26px,3.6vw,40px)] font-semibold leading-[1.1] tracking-[-0.04em] text-balance', className)}
      {...props}
    />
  );
}

export function BlockTitle({ className, ...props }: ComponentProps<'h2'>) {
  return <h2 className={cn('m-0 font-display text-lg font-semibold tracking-[-0.02em]', className)} {...props} />;
}

export function Lead({ className, ...props }: ComponentProps<'p'>) {
  return <p className={cn('m-0 mt-1.5 text-sm/[1.5] text-fg-2 md:text-[15px]/[1.5]', className)} {...props} />;
}

export function Card({ className, ...props }: ComponentProps<'div'>) {
  return <div className={cn('rounded-xl border border-line bg-s1', className)} {...props} />;
}

export function EmptyState({ className, ...props }: ComponentProps<'div'>) {
  return <div className={cn('rounded-xl border border-dashed border-line-2 px-5 py-12 text-center text-fg-2', className)} {...props} />;
}

export function Skeleton({ className, ...props }: ComponentProps<'div'>) {
  return <div aria-hidden className={cn('animate-pulse rounded-lg bg-s2', className)} {...props} />;
}
