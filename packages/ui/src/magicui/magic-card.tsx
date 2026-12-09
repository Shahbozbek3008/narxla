'use client';

import { useMotionTemplate, useMotionValue } from 'motion/react';
import * as m from 'motion/react-m';
import { useCallback, useEffect, type ComponentProps, type PointerEvent } from 'react';
import { cn } from '../lib/cn';

type MagicCardProps = Omit<ComponentProps<'div'>, 'style' | 'onAnimationStart' | 'onDrag' | 'onDragStart' | 'onDragEnd'> & {
  gradientSize?: number;
  gradientColor?: string;
  gradientOpacity?: number;
  gradientFrom?: string;
  gradientTo?: string;
  borderColor?: string;
  surfaceClassName?: string;
  contentClassName?: string;
};

export function MagicCard({
  children,
  className,
  surfaceClassName,
  contentClassName,
  gradientSize = 200,
  gradientColor = 'color-mix(in oklab, var(--accent) 12%, transparent)',
  gradientOpacity = 1,
  gradientFrom = 'var(--accent)',
  gradientTo = 'color-mix(in oklab, var(--accent) 35%, transparent)',
  borderColor = 'var(--line)',
  onPointerMove,
  onPointerLeave,
  ...props
}: MagicCardProps) {
  const mouseX = useMotionValue(-gradientSize);
  const mouseY = useMotionValue(-gradientSize);

  const reset = useCallback(() => {
    mouseX.set(-gradientSize);
    mouseY.set(-gradientSize);
  }, [mouseX, mouseY, gradientSize]);

  useEffect(() => {
    const leaveWindow = (event: globalThis.PointerEvent) => {
      if (!event.relatedTarget) reset();
    };
    const hidden = () => {
      if (document.visibilityState !== 'visible') reset();
    };
    window.addEventListener('pointerout', leaveWindow);
    window.addEventListener('blur', reset);
    document.addEventListener('visibilitychange', hidden);
    return () => {
      window.removeEventListener('pointerout', leaveWindow);
      window.removeEventListener('blur', reset);
      document.removeEventListener('visibilitychange', hidden);
    };
  }, [reset]);

  const border = useMotionTemplate`linear-gradient(var(--s1) 0 0) padding-box, radial-gradient(${gradientSize}px circle at ${mouseX}px ${mouseY}px, ${gradientFrom}, ${gradientTo}, ${borderColor} 100%) border-box`;
  const glow = useMotionTemplate`radial-gradient(${gradientSize}px circle at ${mouseX}px ${mouseY}px, ${gradientColor}, transparent 100%)`;

  return (
    <m.div
      className={cn('group/magic relative isolate overflow-hidden border border-transparent', className)}
      onPointerMove={(event: PointerEvent<HTMLDivElement>) => {
        if (event.pointerType === 'mouse') {
          const rect = event.currentTarget.getBoundingClientRect();
          mouseX.set(event.clientX - rect.left);
          mouseY.set(event.clientY - rect.top);
        }
        onPointerMove?.(event);
      }}
      onPointerLeave={(event: PointerEvent<HTMLDivElement>) => {
        reset();
        onPointerLeave?.(event);
      }}
      style={{ background: border }}
      {...props}
    >
      <div className={cn('absolute inset-0 z-0 rounded-[inherit] bg-s1', surfaceClassName)} />
      <m.div
        aria-hidden
        className="pointer-events-none absolute inset-0 z-[1] rounded-[inherit] opacity-0 transition-opacity duration-300 group-hover/magic:opacity-100"
        style={{ background: glow, opacity: gradientOpacity }}
      />
      <div className={cn('relative z-[2] h-full rounded-[inherit]', contentClassName)}>{children}</div>
    </m.div>
  );
}
