'use client';

import type { VariantProps } from 'class-variance-authority';
import { Slot } from 'radix-ui';
import { useEffect, useRef, useState, type ComponentProps, type PointerEvent } from 'react';
import { cn } from '../lib/cn';
import { buttonVariants } from './button-variants';
import { Spinner } from './spinner';

export type ButtonProps = ComponentProps<'button'> & VariantProps<typeof buttonVariants> & { asChild?: boolean; loading?: boolean };

type Ripple = { id: number; x: number; y: number; size: number };

const SPINNER_SIZE = { xs: 13, sm: 14, md: 16, lg: 17, xl: 18, icon: 15 } as const;
const BLOB_COVERAGE = 2.4;
const MAGNET_PX = 3;
const REDUCED_MOTION = '(prefers-reduced-motion: reduce)';

const pointOf = (event: PointerEvent<HTMLElement>) => {
  const rect = event.currentTarget.getBoundingClientRect();
  const x = event.clientX - rect.left;
  const y = event.clientY - rect.top;
  return { x, y, rect, reach: Math.hypot(Math.max(x, rect.width - x), Math.max(y, rect.height - y)) };
};

const setVars = (element: HTMLElement, vars: Record<string, string>) => {
  for (const [name, value] of Object.entries(vars)) element.style.setProperty(name, value);
};

function useLiquidPointer() {
  const frame = useRef(0);
  const [ripples, setRipples] = useState<Ripple[]>([]);

  useEffect(() => () => cancelAnimationFrame(frame.current), []);

  const reduced = () => window.matchMedia(REDUCED_MOTION).matches;

  const fillFrom = (event: PointerEvent<HTMLElement>) => {
    const { x, y, reach } = pointOf(event);
    setVars(event.currentTarget, { '--liquid-x': `${x}px`, '--liquid-y': `${y}px`, '--liquid-size': `${reach * BLOB_COVERAGE}px` });
  };

  const follow = (event: PointerEvent<HTMLElement>) => {
    if (event.pointerType !== 'mouse') return;
    const element = event.currentTarget;
    const { x, y, rect } = pointOf(event);
    cancelAnimationFrame(frame.current);
    frame.current = requestAnimationFrame(() => {
      const pull = reduced() ? 0 : MAGNET_PX;
      setVars(element, {
        '--gloss-x': `${x}px`,
        '--gloss-y': `${y}px`,
        '--magnet-x': `${((x / rect.width) * 2 - 1) * pull}px`,
        '--magnet-y': `${((y / rect.height) * 2 - 1) * pull}px`,
      });
    });
  };

  const release = (event: PointerEvent<HTMLElement>) => {
    cancelAnimationFrame(frame.current);
    fillFrom(event);
    setVars(event.currentTarget, { '--magnet-x': '0px', '--magnet-y': '0px' });
  };

  const splash = (event: PointerEvent<HTMLElement>) => {
    if (reduced()) return;
    const { x, y, reach } = pointOf(event);
    setRipples((current) => [...current, { id: event.timeStamp, x, y, size: reach * 2 }]);
  };

  const removeRipple = (id: number) => setRipples((current) => current.filter((ripple) => ripple.id !== id));

  return { ripples, removeRipple, fillFrom, follow, release, splash };
}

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
  onPointerEnter,
  onPointerMove,
  onPointerLeave,
  onPointerDown,
  ...props
}: ButtonProps) {
  const classes = cn(buttonVariants({ variant, size, block }), className);
  const liquid = useLiquidPointer();
  const handlers = {
    onPointerEnter: (event: PointerEvent<HTMLButtonElement>) => {
      liquid.fillFrom(event);
      onPointerEnter?.(event);
    },
    onPointerMove: (event: PointerEvent<HTMLButtonElement>) => {
      liquid.follow(event);
      onPointerMove?.(event);
    },
    onPointerLeave: (event: PointerEvent<HTMLButtonElement>) => {
      liquid.release(event);
      onPointerLeave?.(event);
    },
    onPointerDown: (event: PointerEvent<HTMLButtonElement>) => {
      liquid.splash(event);
      onPointerDown?.(event);
    },
  };

  if (asChild) {
    return (
      <Slot.Root data-slot="button" className={classes} {...handlers} {...props}>
        {children}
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
      {...handlers}
      {...props}
    >
      {liquid.ripples.map((ripple) => (
        <span
          key={ripple.id}
          aria-hidden
          onAnimationEnd={() => liquid.removeRipple(ripple.id)}
          style={{ left: ripple.x, top: ripple.y, width: ripple.size, height: ripple.size }}
          className="btn-ripple"
        />
      ))}
      {loading && (
        <span className="absolute inset-0 grid place-items-center">
          <Spinner size={SPINNER_SIZE[size ?? 'md']} />
        </span>
      )}
      <span className={cn('contents', loading && 'invisible')}>{children}</span>
    </button>
  );
}
