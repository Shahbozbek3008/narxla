import type { ComponentProps, ReactNode } from 'react';
import { cn } from '../lib/cn';

const FIELD =
  'w-full rounded-lg border border-line-2 bg-bg px-3 text-base text-fg outline-none transition-[border-color,box-shadow] duration-150 placeholder:text-fg-3 focus:border-fg-3 focus:shadow-[0_0_0_3px_var(--accent-soft)] aria-invalid:border-bad aria-invalid:shadow-[0_0_0_3px_var(--bad-soft)] disabled:opacity-50 read-only:border-line read-only:bg-s2 read-only:text-fg-2 md:text-[15px]';

export function Input({ className, ...props }: ComponentProps<'input'>) {
  return <input data-slot="input" className={cn(FIELD, 'h-11', className)} {...props} />;
}

export function Textarea({ className, ...props }: ComponentProps<'textarea'>) {
  return <textarea data-slot="textarea" className={cn(FIELD, 'resize-y py-2.5 leading-6', className)} {...props} />;
}

export type FieldChrome = {
  label?: ReactNode;
  optional?: string;
  hint?: ReactNode;
  error?: ReactNode;
};

type FieldProps = FieldChrome &
  Omit<ComponentProps<'div'>, 'children'> & {
    controlId?: string;
    group?: boolean;
    children: ReactNode;
  };

export const fieldMessageId = (controlId: string) => `${controlId}-message`;

export function Field({ label, optional, hint, error, controlId, group = false, className, children, ...props }: FieldProps) {
  const message = error ?? hint;
  const caption = label && (
    <>
      {label}
      {optional && <span className="font-normal text-fg-3"> · {optional}</span>}
    </>
  );

  return (
    <div role={group ? 'group' : undefined} aria-labelledby={group && controlId ? `${controlId}-label` : undefined} className={cn('flex min-w-0 flex-col gap-1.5', className)} {...props}>
      {caption &&
        (group ? (
          <span id={controlId ? `${controlId}-label` : undefined} className="text-[13px] font-medium">
            {caption}
          </span>
        ) : (
          <label htmlFor={controlId} className="text-[13px] font-medium">
            {caption}
          </label>
        ))}
      {children}
      {message && (
        <span id={controlId ? fieldMessageId(controlId) : undefined} className={cn('text-xs', error ? 'text-bad' : 'text-fg-3')}>
          {message}
        </span>
      )}
    </div>
  );
}
