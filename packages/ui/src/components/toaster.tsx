'use client';

import { Toaster as Sonner, toast } from 'sonner';

export function Toaster({ offset = 72, mobileOffset = 132 }: { offset?: number; mobileOffset?: number }) {
  return (
    <Sonner
      position="bottom-center"
      offset={offset}
      mobileOffset={{ bottom: mobileOffset }}
      duration={3000}
      toastOptions={{
        unstyled: true,
        classNames: {
          toast:
            'flex min-h-10 max-w-[calc(100vw-32px)] items-center gap-2 rounded-xl bg-fg px-4 py-2 text-[13px] font-medium text-bg shadow-3',
        },
      }}
    />
  );
}

export const notify = (message: string) => toast(message);
