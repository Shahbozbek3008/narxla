import type { ComponentProps, CSSProperties } from 'react';
import { cn } from '../lib/cn';

type AnimatedShinyTextProps = ComponentProps<'span'> & { shimmerWidth?: number };

export function AnimatedShinyText({ children, className, shimmerWidth = 100, style, ...props }: AnimatedShinyTextProps) {
  return (
    <span
      style={{ '--shiny-width': `${shimmerWidth}px`, ...style } as CSSProperties}
      className={cn(
        'animate-shiny-text bg-[length:var(--shiny-width)_100%] bg-clip-text bg-[position:0_0] bg-no-repeat [transition:background-position_1s_cubic-bezier(.6,.6,0,1)_infinite]',
        'text-fg-2/70 bg-linear-to-r from-transparent via-fg via-50% to-transparent',
        className,
      )}
      {...props}
    >
      {children}
    </span>
  );
}
