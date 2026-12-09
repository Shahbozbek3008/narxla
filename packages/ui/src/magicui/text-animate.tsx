'use client';

import type { HTMLMotionProps, Variants } from 'motion/react';
import * as m from 'motion/react-m';
import { cn } from '../lib/cn';

type TextAnimateBy = 'text' | 'word' | 'character' | 'line';

type TextAnimateVariant = 'fadeIn' | 'blurIn' | 'blurInUp' | 'slideUp' | 'scaleUp';

type TextAnimateTag = 'h1' | 'h2' | 'h3' | 'p' | 'span' | 'div';

type TextAnimateProps = Omit<HTMLMotionProps<'p'>, 'children' | 'ref'> & {
  children: string;
  as?: TextAnimateTag;
  by?: TextAnimateBy;
  animation?: TextAnimateVariant;
  delay?: number;
  duration?: number;
  startOnView?: boolean;
  once?: boolean;
  segmentClassName?: string;
};

const ITEM_VARIANTS: Record<TextAnimateVariant, Variants> = {
  fadeIn: {
    hidden: { opacity: 0, y: 20 },
    show: { opacity: 1, y: 0, transition: { duration: 0.3 } },
  },
  blurIn: {
    hidden: { opacity: 0, filter: 'blur(10px)' },
    show: { opacity: 1, filter: 'blur(0px)', transition: { duration: 0.3 }, transitionEnd: { filter: 'none' } },
  },
  blurInUp: {
    hidden: { opacity: 0, filter: 'blur(10px)', y: 20 },
    show: {
      opacity: 1,
      filter: 'blur(0px)',
      y: 0,
      transition: { y: { duration: 0.3 }, opacity: { duration: 0.4 }, filter: { duration: 0.3 } },
      transitionEnd: { filter: 'none' },
    },
  },
  slideUp: {
    hidden: { y: 20, opacity: 0 },
    show: { y: 0, opacity: 1, transition: { duration: 0.3 } },
  },
  scaleUp: {
    hidden: { scale: 0.5, opacity: 0 },
    show: { scale: 1, opacity: 1, transition: { duration: 0.3, scale: { type: 'spring', damping: 15, stiffness: 300 } } },
  },
};

const split = (text: string, by: TextAnimateBy) => {
  if (by === 'word') return text.split(/(\s+)/);
  if (by === 'character') return text.replace(/\s+/g, '').split('');
  if (by === 'line') return text.split('\n');
  return [text];
};

export function TextAnimate({
  children,
  as = 'p',
  by = 'word',
  animation = 'fadeIn',
  delay = 0,
  duration = 0.3,
  startOnView = true,
  once = true,
  className,
  segmentClassName,
  ...props
}: TextAnimateProps) {
  const Component = m[as] as typeof m.p;
  const segments = split(children, by);
  const words = children.split(/(\s+)/);
  const variants = ITEM_VARIANTS[animation];
  const container: Variants = {
    hidden: { opacity: 1 },
    show: { opacity: 1, transition: { delayChildren: delay, staggerChildren: duration / segments.length } },
  };

  return (
    <Component
      variants={container}
      initial="hidden"
      whileInView={startOnView ? 'show' : undefined}
      animate={startOnView ? undefined : 'show'}
      viewport={{ once }}
      className={cn('whitespace-pre-wrap', className)}
      aria-label={children}
      {...props}
    >
      <span className="sr-only">{children}</span>
      {by === 'character'
        ? words.map((word, wordIndex) =>
            /^\s+$/.test(word) ? (
              word
            ) : (
              <span key={`word-${wordIndex}`} aria-hidden className="inline-block whitespace-nowrap">
                {[...word].map((character, index) => (
                  <m.span key={index} variants={variants} className={cn('inline-block', segmentClassName)}>
                    {character}
                  </m.span>
                ))}
              </span>
            ),
          )
        : segments.map((segment, index) => (
            <m.span
              key={`${by}-${index}`}
              aria-hidden
              variants={variants}
              className={cn(by === 'line' ? 'block' : 'inline-block whitespace-pre', segmentClassName)}
            >
              {segment}
            </m.span>
          ))}
    </Component>
  );
}
