import { Slot } from 'radix-ui';
import type { ComponentProps, CSSProperties } from 'react';
import { cn } from '../lib/cn';

type ShimmerButtonProps = ComponentProps<'button'> & {
  asChild?: boolean;
  shimmerColor?: string;
  shimmerSize?: string;
  shimmerDuration?: string;
  borderRadius?: string;
  background?: string;
};

export function ShimmerButton({
  asChild = false,
  shimmerColor = '#ffffff',
  shimmerSize = '0.05em',
  shimmerDuration = '3s',
  borderRadius = '10px',
  background = 'var(--accent)',
  type = 'button',
  className,
  style,
  children,
  ...props
}: ShimmerButtonProps) {
  const Component = asChild ? Slot.Root : 'button';

  return (
    <Component
      type={asChild ? undefined : type}
      style={
        {
          '--spread': '90deg',
          '--shimmer-color': shimmerColor,
          '--radius': borderRadius,
          '--speed': shimmerDuration,
          '--cut': shimmerSize,
          '--bg': background,
          ...style,
        } as CSSProperties
      }
      className={cn(
        'group/shimmer relative z-0 inline-flex cursor-pointer items-center justify-center gap-2 overflow-hidden [border-radius:var(--radius)] border border-white/10 px-6 py-3 font-semibold whitespace-nowrap text-on-accent [background:var(--bg)]',
        'transform-gpu transition-transform duration-300 ease-in-out active:translate-y-px disabled:pointer-events-none disabled:opacity-45',
        className,
      )}
      {...props}
    >
      <Slot.Slottable>{children}</Slot.Slottable>
      <span aria-hidden className="absolute inset-0 -z-30 overflow-visible blur-[2px] @container-[size]">
        <span className="absolute inset-0 aspect-square h-[100cqh] animate-shimmer-slide rounded-none [mask:none]">
          <span className="absolute -inset-full w-auto rotate-0 animate-spin-around [translate:0_0] [background:conic-gradient(from_calc(270deg-(var(--spread)*0.5)),transparent_0,var(--shimmer-color)_var(--spread),transparent_var(--spread))]" />
        </span>
      </span>
      <span
        aria-hidden
        className="absolute inset-0 size-full rounded-[inherit] shadow-[inset_0_-8px_10px_#ffffff1f] transition-all duration-300 ease-in-out group-hover/shimmer:shadow-[inset_0_-6px_10px_#ffffff3f] group-active/shimmer:shadow-[inset_0_-10px_10px_#ffffff3f]"
      />
      <span aria-hidden className="absolute inset-(--cut) -z-20 [border-radius:var(--radius)] [background:var(--bg)]" />
    </Component>
  );
}
