'use client';

import type { VariantProps } from 'class-variance-authority';
import { Slot } from 'radix-ui';
import type { ComponentProps } from 'react';
import { cn } from '../lib/cn';
import { RippleLayer, useRipples } from '../magicui/ripple';
import { buttonVariants } from './button-variants';
import { Spinner } from './spinner';

export type ButtonProps = ComponentProps<'button'> & VariantProps<typeof buttonVariants> & { asChild?: boolean; loading?: boolean };

const SPINNER_SIZE = { xs: 13, sm: 14, md: 16, lg: 17, xl: 18, icon: 15 } as const;

export function Button({
  className,
  variant,
  size,
  block,
  asChild = false,
  loading = false,
  type = 'button',
  disabled,
  children,
  onPointerDown,
  ...props
}: ButtonProps) {
  const classes = cn(buttonVariants({ variant, size, block }), className);
  const ripples = useRipples();

  if (asChild) {
    return (
      <Slot.Root
        data-slot="button"
        className={classes}
        onPointerDown={(event) => {
          ripples.add(event);
          onPointerDown?.(event as never);
        }}
        {...props}
      >
        <Slot.Slottable>{children}</Slot.Slottable>
        <RippleLayer ripples={ripples} />
      </Slot.Root>
    );
  }

  return (
    <button
      data-slot="button"
      type={type}
      disabled={disabled || loading}
      aria-busy={loading || undefined}
      data-loading={loading ? '' : undefined}
      className={classes}
      onPointerDown={(event) => {
        ripples.add(event);
        onPointerDown?.(event);
      }}
      {...props}
    >
      {loading && (
        <span className="absolute inset-0 z-[1] grid place-items-center">
          <Spinner size={SPINNER_SIZE[size ?? 'md']} />
        </span>
      )}
      <span className={cn('relative z-[1] inline-flex items-center justify-center gap-[inherit]', loading && 'invisible')}>{children}</span>
      <RippleLayer ripples={ripples} />
    </button>
  );
}
