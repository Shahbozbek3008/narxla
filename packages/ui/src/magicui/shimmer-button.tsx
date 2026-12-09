import { Slot } from 'radix-ui';
import { cloneElement, isValidElement, type ComponentProps, type CSSProperties, type ReactElement, type ReactNode } from 'react';
import { HoverFill, HoverLabel } from '../components/button-hover';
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
  const slotted = asChild && isValidElement(children);
  const Component = slotted ? Slot.Root : 'button';

  // Same interactive hover as Button: contrast flood (white on dark, ink on light) under the label.
  // -z-10 sits above the shimmer (-z-30) and the inner background (-z-20), below the label (z-1).
  const layers = (content: ReactNode) => (
    <>
      <span aria-hidden className="absolute inset-0 -z-30 overflow-visible blur-[2px] @container-[size]">
        <span className="absolute inset-0 aspect-square h-[100cqh] animate-shimmer-slide rounded-none [mask:none]">
          <span className="absolute -inset-full w-auto rotate-0 animate-spin-around [translate:0_0] [background:conic-gradient(from_calc(270deg-(var(--spread)*0.5)),transparent_0,var(--shimmer-color)_var(--spread),transparent_var(--spread))]" />
        </span>
      </span>
      <span aria-hidden className="absolute inset-(--cut) -z-20 [border-radius:var(--radius)] [background:var(--shimmer-bg)]" />
      <HoverFill className="-z-10" />
      <span
        aria-hidden
        className="absolute inset-0 size-full rounded-[inherit] shadow-[inset_0_-8px_10px_#ffffff1f] transition-all duration-300 ease-in-out group-hover/shimmer:shadow-[inset_0_-6px_10px_#ffffff3f] group-active/shimmer:shadow-[inset_0_-10px_10px_#ffffff3f]"
      />
      <HoverLabel>{content}</HoverLabel>
    </>
  );

  return (
    <Component
      type={slotted ? undefined : type}
      style={
        {
          '--spread': '90deg',
          '--shimmer-color': shimmerColor,
          '--radius': borderRadius,
          '--speed': shimmerDuration,
          '--cut': shimmerSize,
          '--shimmer-bg': background,
          ...style,
        } as CSSProperties
      }
      className={cn(
        'group/shimmer group/btn relative z-0 inline-flex cursor-pointer items-center justify-center gap-2 overflow-hidden [border-radius:var(--radius)] border border-white/10 px-6 py-3 font-semibold whitespace-nowrap text-on-accent [background:var(--shimmer-bg)]',
        '[--btn-fill:var(--color-fg)] hover:text-bg focus-visible:text-bg',
        'transform-gpu transition-[translate,color] duration-300 ease-in-out active:translate-y-px disabled:pointer-events-none disabled:opacity-45',
        className,
      )}
      {...props}
    >
      {slotted
        ? cloneElement(children as ReactElement<{ children?: ReactNode }>, undefined, layers((children as ReactElement<{ children?: ReactNode }>).props.children))
        : layers(children)}
    </Component>
  );
}
