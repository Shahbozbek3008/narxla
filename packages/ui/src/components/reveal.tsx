'use client';

import { useInView } from 'motion/react';
import { useRef, type ElementType, type HTMLAttributes, type Ref } from 'react';

type RevealTag = 'div' | 'section' | 'ul' | 'ol';

type RevealElementProps = HTMLAttributes<HTMLElement> & { ref: Ref<HTMLElement> };

type RevealProps = HTMLAttributes<HTMLElement> & { as?: RevealTag; stagger?: boolean };

const MARGIN = '0px 0px -8% 0px';

export function Reveal({ as = 'div', stagger = false, ...props }: RevealProps) {
  const Element = as as ElementType<RevealElementProps>;
  const ref = useRef<HTMLElement>(null);
  const shown = useInView(ref, { once: true, margin: MARGIN });
  const mode = stagger ? { 'data-stagger': '' } : { 'data-reveal': '' };

  return <Element ref={ref} {...mode} data-shown={shown ? '' : undefined} {...props} />;
}
