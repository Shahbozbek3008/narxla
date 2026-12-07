import { cn, PathIcon } from '@e-master/ui';
import type { ReactNode } from 'react';
import { ICONS } from '@/shared/icons';

type MapNoticeProps = { placement: 'top' | 'bottom'; children: ReactNode };

export function MapNotice({ placement, children }: MapNoticeProps) {
  return (
    <div className={cn('pointer-events-none absolute left-3 z-[500] flex max-w-[calc(100%-24px)]', placement === 'top' ? 'top-3' : 'bottom-3')}>
      <span className="pointer-events-auto flex flex-wrap items-center gap-x-2 gap-y-1 rounded-[10px] border border-line-2 bg-nav px-3 py-2 text-xs leading-4 shadow-2 backdrop-blur-[10px]">
        <PathIcon d={ICONS.lock} size={14} strokeWidth={1.75} className="shrink-0 text-accent-text" />
        {children}
      </span>
    </div>
  );
}
