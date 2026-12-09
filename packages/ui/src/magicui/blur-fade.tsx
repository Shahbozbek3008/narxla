'use client';

import { useInView, type HTMLMotionProps, type UseInViewOptions } from 'motion/react';
import * as m from 'motion/react-m';
import { useRef, type ReactNode, type Ref } from 'react';
import { blurFadeTransition, blurFadeVariants, type BlurFadeOptions } from './blur-fade-presets';

type BlurFadeTag = 'div' | 'section' | 'main' | 'article' | 'ul' | 'li';

type BlurFadeProps = Omit<HTMLMotionProps<'div'>, 'children' | 'ref'> &
  BlurFadeOptions & {
    children?: ReactNode;
    as?: BlurFadeTag;
    duration?: number;
    delay?: number;
    inView?: boolean;
    inViewMargin?: UseInViewOptions['margin'];
  };

export function BlurFade({
  as = 'div',
  children,
  duration = 0.4,
  delay = 0,
  offset = 6,
  direction = 'down',
  blur = '6px',
  inView = false,
  inViewMargin = '-50px',
  ...props
}: BlurFadeProps) {
  const ref = useRef<HTMLElement>(null);
  const seen = useInView(ref, { once: true, margin: inViewMargin });
  const Component = m[as] as typeof m.div;

  return (
    <Component
      ref={ref as Ref<HTMLDivElement>}
      initial="hidden"
      animate={!inView || seen ? 'visible' : 'hidden'}
      variants={blurFadeVariants({ direction, offset, blur })}
      transition={blurFadeTransition(delay, duration)}
      {...props}
    >
      {children}
    </Component>
  );
}
