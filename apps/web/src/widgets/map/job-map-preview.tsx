'use client';

import type { JobSummary } from '@e-master/api';
import { cn } from '@e-master/ui';
import { X } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { useEffect } from 'react';
import { JobRow } from '@/entities/job/job-row';

type JobMapPreviewProps = { job: JobSummary; now: number; onClose: () => void; className?: string };

/** The card a map pin opens: the job row links through to the job, Escape or the cross closes it. Key it by job id so each pin replays the pop-in. */
export function JobMapPreview({ job, now, onClose, className }: JobMapPreviewProps) {
  const t = useTranslations('ui');

  useEffect(() => {
    const closeOnEscape = (event: KeyboardEvent) => event.key === 'Escape' && onClose();
    window.addEventListener('keydown', closeOnEscape);
    return () => window.removeEventListener('keydown', closeOnEscape);
  }, [onClose]);

  return (
    <div className={cn('absolute z-[1000] animate-pop-in', className)}>
      <div className="relative rounded-xl shadow-3">
        <JobRow job={job} now={now} />
        <button
          type="button"
          aria-label={t('close')}
          onClick={onClose}
          className="absolute -top-2.5 -right-2.5 grid size-7 place-items-center rounded-full border border-line-2 bg-s1 text-fg-2 shadow-2 transition-colors hover:text-fg"
        >
          <X size={14} strokeWidth={2} />
        </button>
      </div>
    </div>
  );
}
