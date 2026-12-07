'use client';

import { X } from 'lucide-react';
import { Dialog as DialogPrimitive } from 'radix-ui';
import type { ReactNode } from 'react';
import { useIsMobile } from '../hooks/use-media-query';
import { cn } from '../lib/cn';
import { useUiText } from '../lib/ui-text';
import { DialogOverlay } from './dialog';
import { Drawer, DrawerContent, DrawerTitle } from './drawer';

type SidePanelProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  label: ReactNode;
  title: string;
  footer?: ReactNode;
  children: ReactNode;
};

export function SidePanel({ open, onOpenChange, label, title, footer, children }: SidePanelProps) {
  const mobile = useIsMobile();
  const text = useUiText();

  if (mobile) {
    return (
      <Drawer open={open} onOpenChange={onOpenChange}>
        <DrawerContent data-side-panel className="h-[85dvh] max-h-[85dvh] bg-bg pb-0">
          <DrawerTitle className="sr-only">{title}</DrawerTitle>
          <div className="flex-1 overflow-y-auto px-5 pb-5">{children}</div>
          {footer && <div className="flex gap-2 border-t border-line px-5 pt-3.5 pb-[calc(14px+env(safe-area-inset-bottom))]">{footer}</div>}
        </DrawerContent>
      </Drawer>
    );
  }

  return (
    <DialogPrimitive.Root open={open} onOpenChange={onOpenChange}>
      <DialogPrimitive.Portal>
        <DialogOverlay className="z-[100] backdrop-blur-none bg-black/50" />
        <DialogPrimitive.Content
          data-side-panel
          className={cn(
            'fixed top-0 right-0 bottom-0 z-[101] flex w-[min(480px,100vw)] flex-col border-l border-line bg-bg shadow-3 outline-none',
            'data-[state=closed]:animate-side-out data-[state=open]:animate-side-in',
          )}
        >
          <div className="flex h-14 shrink-0 items-center justify-between border-b border-line pr-2 pl-5">
            <span className="font-mono text-[11px] tracking-[.06em] text-fg-3">{label}</span>
            <DialogPrimitive.Close aria-label={text.close} className="grid size-10 place-items-center rounded-lg text-fg-2 hover:bg-s3 hover:text-fg">
              <X size={18} strokeWidth={1.5} />
            </DialogPrimitive.Close>
          </div>
          <DialogPrimitive.Title className="sr-only">{title}</DialogPrimitive.Title>
          <DialogPrimitive.Description className="sr-only">{title}</DialogPrimitive.Description>
          <div className="flex flex-1 flex-col gap-4 overflow-y-auto p-5">{children}</div>
          {footer && <div className="flex gap-2 border-t border-line px-5 py-3.5">{footer}</div>}
        </DialogPrimitive.Content>
      </DialogPrimitive.Portal>
    </DialogPrimitive.Root>
  );
}
