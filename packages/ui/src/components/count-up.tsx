'use client';

import { animate, useInView, useReducedMotion } from 'motion/react';
import { useEffect, useRef, type ComponentProps } from 'react';

type CountUpProps = Omit<ComponentProps<'span'>, 'children'> & {
  value: number;
  format?: (value: number) => string;
  duration?: number;
};

const plain = (value: number) => String(value);

export function CountUp({ value, format = plain, duration = 0.9, ...props }: CountUpProps) {
  const ref = useRef<HTMLSpanElement>(null);
  const seen = useInView(ref, { once: true, margin: '0px 0px -10% 0px' });
  const reduced = useReducedMotion();
  const from = useRef(0);

  useEffect(() => {
    const node = ref.current;
    if (!node || !seen || reduced) return;
    const controls = animate(from.current, value, {
      duration,
      ease: [0.16, 1, 0.3, 1],
      onUpdate: (latest) => {
        from.current = latest;
        node.textContent = format(Math.round(latest));
      },
    });
    return () => controls.stop();
  }, [seen, value, format, duration, reduced]);

  return (
    <span ref={ref} {...props}>
      {format(value)}
    </span>
  );
}
