'use client';

import { X } from 'lucide-react';
import { Dialog as DialogPrimitive } from 'radix-ui';
import type { ComponentProps } from 'react';
import { cn } from '../lib/cn';
import { useUiText } from '../lib/ui-text';

export const Dialog = DialogPrimitive.Root;
export const DialogTrigger = DialogPrimitive.Trigger;
export const DialogClose = DialogPrimitive.Close;

export function DialogOverlay({ className, ...props }: ComponentProps<typeof DialogPrimitive.Overlay>) {
  return (
    <DialogPrimitive.Overlay
      className={cn(
        'fixed inset-0 z-[2000] bg-black/55 backdrop-blur-[4px] data-[state=closed]:animate-overlay-out data-[state=open]:animate-overlay-in',
        className,
      )}
      {...props}
    />
  );
}

type DialogContentProps = ComponentProps<typeof DialogPrimitive.Content> & { closeLabel?: string; showClose?: boolean };

export function DialogContent({ className, children, closeLabel, showClose = true, ...props }: DialogContentProps) {
  const text = useUiText();
  return (
    <DialogPrimitive.Portal>
      <DialogOverlay />
      <div className="pointer-events-none fixed inset-0 z-[2001] grid place-items-center p-4">
        <DialogPrimitive.Content
          className={cn(
            'sheen pointer-events-auto relative max-h-[92vh] w-full max-w-[420px] overflow-y-auto rounded-2xl border border-line-2 bg-s1 p-6 shadow-3 outline-none data-[state=closed]:animate-modal-out data-[state=open]:animate-modal-in',
            className,
          )}
          {...props}
        >
          {children}
          {showClose && (
            <DialogPrimitive.Close
              aria-label={closeLabel ?? text.close}
              className="absolute top-3 right-3 grid size-9 place-items-center rounded-lg text-fg-3 transition-colors hover:bg-s3 hover:text-fg"
            >
              <X size={18} strokeWidth={1.5} />
            </DialogPrimitive.Close>
          )}
        </DialogPrimitive.Content>
      </div>
    </DialogPrimitive.Portal>
  );
}

export function DialogTitle({ className, ...props }: ComponentProps<typeof DialogPrimitive.Title>) {
  return <DialogPrimitive.Title className={cn('m-0 font-display text-[22px] font-semibold tracking-[-0.03em]', className)} {...props} />;
}

export function DialogDescription({ className, ...props }: ComponentProps<typeof DialogPrimitive.Description>) {
  return <DialogPrimitive.Description className={cn('m-0 mt-1.5 text-sm text-fg-2', className)} {...props} />;
}
