import { chipVariants, cn } from '@e-master/ui';

export type FilterPillState = 'idle' | 'current' | 'applied';

export const filterPill = (state: FilterPillState, className?: string) =>
  cn(
    chipVariants({ kind: 'pill', selected: state === 'applied' }),
    'h-9 gap-1.5 font-medium',
    state === 'current' && 'border-fg-3 bg-s3 text-fg hover:border-fg-3',
    className,
  );
