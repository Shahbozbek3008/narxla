import { cn } from '@e-master/ui';
import type { ComponentProps, ReactNode } from 'react';

type FormSectionProps = Omit<ComponentProps<'section'>, 'title'> & { title?: ReactNode; aside?: ReactNode; columns?: boolean };

export function FormSection({ title, aside, columns, className, children, ...props }: FormSectionProps) {
  return (
    <section
      {...props}
      className={cn('rounded-xl border border-line bg-s1 p-[18px]', columns ? 'grid gap-3 sm:grid-cols-2' : 'flex flex-col gap-3.5', className)}
    >
      {(title || aside) && (
        <div className="col-span-full flex flex-wrap items-baseline justify-between gap-3">
          {title && <h2 className="m-0 text-[15px] font-semibold">{title}</h2>}
          {aside && <span className="text-xs text-fg-3">{aside}</span>}
        </div>
      )}
      {children}
    </section>
  );
}
