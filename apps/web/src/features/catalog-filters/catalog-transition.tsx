'use client';

import { cn } from '@e-master/ui';
import { createContext, use, useTransition, type ReactNode, type TransitionStartFunction } from 'react';

type CatalogTransitionValue = { pending: boolean; start: TransitionStartFunction };

const CatalogTransitionContext = createContext<CatalogTransitionValue | null>(null);

export function CatalogTransition({ children }: { children: ReactNode }) {
  const [pending, start] = useTransition();
  return <CatalogTransitionContext value={{ pending, start }}>{children}</CatalogTransitionContext>;
}

export function useCatalogTransition() {
  const value = use(CatalogTransitionContext);
  if (!value) throw new Error('useCatalogTransition must be used inside CatalogTransition');
  return value;
}

export function CatalogResults({ children, className }: { children: ReactNode; className?: string }) {
  const { pending } = useCatalogTransition();

  return (
    <div aria-busy={pending} className={cn('relative', className)}>
      <div aria-hidden className={cn('absolute inset-x-0 -top-2 h-0.5 overflow-hidden rounded-full transition-opacity duration-200', pending ? 'opacity-100' : 'opacity-0')}>
        <span className="block h-full w-1/3 animate-indeterminate rounded-full bg-accent" />
      </div>
      <div className={cn('transition-[opacity,filter] duration-200', pending && 'pointer-events-none opacity-50 saturate-50 delay-100')}>{children}</div>
    </div>
  );
}
