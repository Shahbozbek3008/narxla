'use client';

import type { ComponentProps } from 'react';
import { Drawer as DrawerPrimitive } from 'vaul';
import { cn } from '../lib/cn';

export const Drawer = DrawerPrimitive.Root;
export const DrawerTrigger = DrawerPrimitive.Trigger;
export const DrawerClose = DrawerPrimitive.Close;
export const DrawerTitle = DrawerPrimitive.Title;
export const DrawerDescription = DrawerPrimitive.Description;

export function DrawerContent({ className, children, ...props }: ComponentProps<typeof DrawerPrimitive.Content>) {
  return (
    <DrawerPrimitive.Portal>
      <DrawerPrimitive.Overlay className="fixed inset-0 z-[2000] bg-black/55 backdrop-blur-[4px]" />
      <DrawerPrimitive.Content
        className={cn(
          'sheen fixed inset-x-0 bottom-0 z-[2001] flex max-h-[92dvh] flex-col rounded-t-[20px] border-t border-line-2 bg-s1 pb-[calc(16px+env(safe-area-inset-bottom))] shadow-3 outline-none',
          className,
        )}
        {...props}
      >
        <div aria-hidden className="mx-auto mt-2 mb-4 h-1 w-9 shrink-0 rounded-full bg-line-2" />
        {children}
      </DrawerPrimitive.Content>
    </DrawerPrimitive.Portal>
  );
}
