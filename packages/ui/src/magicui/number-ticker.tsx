'use client';

import { useInView, useMotionValue, useReducedMotion, useSpring } from 'motion/react';
import { useEffect, useRef, type ComponentProps } from 'react';
import { cn } from '../lib/cn';

type NumberTickerProps = Omit<ComponentProps<'span'>, 'children'> & {
  value: number;
  startValue?: number;
  direction?: 'up' | 'down';
  delay?: number;
  decimalPlaces?: number;
  format?: (value: number) => string;
};

export function NumberTicker({
  value,
  startValue = 0,
  direction = 'up',
  delay = 0,
  decimalPlaces = 0,
  format,
  className,
  ...props
}: NumberTickerProps) {
  const ref = useRef<HTMLSpanElement>(null);
  const reduced = useReducedMotion();
  const motionValue = useMotionValue(direction === 'down' ? value : startValue);
  const springValue = useSpring(motionValue, { damping: 60, stiffness: 100 });
  const seen = useInView(ref, { once: true, margin: '0px' });
  const render = (latest: number) => {
    const rounded = Number(latest.toFixed(decimalPlaces));
    return format
      ? format(rounded)
      : new Intl.NumberFormat('en-US', { minimumFractionDigits: decimalPlaces, maximumFractionDigits: decimalPlaces })
          .format(rounded)
          .replace(/,/g, ' ');
  };
  const target = direction === 'down' ? startValue : value;

  useEffect(() => {
    if (!seen) return;
    if (reduced) {
      springValue.jump(target);
      return;
    }
    const timer = window.setTimeout(() => motionValue.set(target), delay * 1000);
    return () => window.clearTimeout(timer);
  }, [motionValue, springValue, seen, delay, target, reduced]);

  useEffect(() =>
    springValue.on('change', (latest) => {
      if (ref.current) ref.current.textContent = render(latest);
    }),
  );

  return (
    <span ref={ref} className={cn('inline-block tabular-nums', className)} {...props}>
      {render(direction === 'down' ? value : startValue)}
    </span>
  );
}
