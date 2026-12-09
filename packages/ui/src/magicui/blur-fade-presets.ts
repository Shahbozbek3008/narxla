import type { Variants } from 'motion/react';

type BlurFadeDirection = 'up' | 'down' | 'left' | 'right';

export type BlurFadeOptions = { direction?: BlurFadeDirection; offset?: number; blur?: string };

const STAGGER_STEP = 0.05;
const STAGGER_LIMIT = 12;

export const staggerDelay = (index: number, base = 0) => base + Math.min(index, STAGGER_LIMIT) * STAGGER_STEP;

export const blurFadeVariants = ({ direction = 'down', offset = 6, blur = '6px' }: BlurFadeOptions = {}): Variants => {
  const horizontal = direction === 'left' || direction === 'right';
  const shift = direction === 'right' || direction === 'down' ? -offset : offset;
  return {
    hidden: { x: horizontal ? shift : 0, y: horizontal ? 0 : shift, opacity: 0, filter: `blur(${blur})` },
    visible: { x: 0, y: 0, opacity: 1, filter: 'blur(0px)', transitionEnd: { filter: 'none' } },
  };
};

export const blurFadeTransition = (delay = 0, duration = 0.4) => ({ delay: 0.04 + delay, duration, ease: 'easeOut' as const });

export const blurFadeItem = (index: number) => ({
  initial: 'hidden',
  animate: 'visible',
  variants: blurFadeVariants(),
  transition: blurFadeTransition(staggerDelay(index)),
});
