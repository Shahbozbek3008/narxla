import { Avatar, cn, PathIcon } from '@e-master/ui';
import type { RecordVisual } from './record-summary';

const FLAG = 'M4 22V4s1-1 4-1 5 2 8 2 4-1 4-1v11s-1 1-4 1-5-2-8-2-4 1-4 1';

export function RecordVisualMark({ visual, className }: { visual: RecordVisual; className?: string }) {
  if (visual.kind === 'avatar') return <Avatar initials={visual.initials} color={visual.color} className={cn('size-10 text-xs', className)} />;
  if (visual.kind === 'flag') {
    return (
      <span aria-hidden className={cn('grid size-10 shrink-0 place-items-center rounded-full bg-bad-soft text-bad', className)}>
        <PathIcon d={FLAG} size={16} />
      </span>
    );
  }
  return (
    <span
      aria-hidden
      style={visual.url ? { backgroundImage: `url("${visual.url}")` } : undefined}
      className={cn('size-10 shrink-0 rounded-lg bg-s3 bg-cover bg-center', className)}
    />
  );
}
