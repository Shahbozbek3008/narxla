import { Slot } from 'radix-ui';
import { cloneElement, isValidElement, type ComponentProps, type CSSProperties, type ReactElement, type ReactNode } from 'react';
import { Spinner } from '../components/spinner';
import { cn } from '../lib/cn';

type ShimmerButtonProps = ComponentProps<'button'> & {
  asChild?: boolean;
  shimmerColor?: string;
  shimmerSize?: string;
  shimmerDuration?: string;
  borderRadius?: string;
  background?: string;
  /** Same contract as Button: disables the button and swaps the label for a spinner (width kept). */
  loading?: boolean;
};

export function ShimmerButton({
  asChild = false,
  shimmerColor = '#ffffff',
  shimmerSize = '0.05em',
  shimmerDuration = '3s',
  borderRadius = '10px',
  background = 'var(--accent)',
  loading = false,
  type = 'button',
  disabled,
  className,
  style,
  children,
  ...props
}: ShimmerButtonProps) {
  const slotted = asChild && isValidElement(children);
  const Component = slotted ? Slot.Root : 'button';

  const layers = (content: ReactNode) => (
    <>
      <span aria-hidden className="absolute inset-0 -z-30 overflow-visible blur-[2px] @container-[size]">
        <span className="absolute inset-0 aspect-square h-[100cqh] animate-shimmer-slide rounded-none [mask:none]">
          <span className="absolute -inset-full w-auto rotate-0 animate-spin-around [translate:0_0] [background:conic-gradient(from_calc(270deg-(var(--spread)*0.5)),transparent_0,var(--shimmer-color)_var(--spread),transparent_var(--spread))]" />
        </span>
      </span>
      <span aria-hidden className="absolute inset-(--cut) -z-20 [border-radius:var(--radius)] [background:var(--shimmer-bg)]" />
      <span
        aria-hidden
        className="absolute inset-0 size-full rounded-[inherit] shadow-[inset_0_-8px_10px_#ffffff1f] transition-all duration-300 ease-in-out group-hover/shimmer:shadow-[inset_0_-6px_10px_#ffffff3f] group-active/shimmer:shadow-[inset_0_-10px_10px_#ffffff3f]"
      />
      {loading && (
        <span className="absolute inset-0 grid place-items-center">
          <Spinner size={17} />
        </span>
      )}
      <span className={cn('relative inline-flex items-center justify-center gap-[inherit]', loading && 'invisible')}>{content}</span>
    </>
  );

  return (
    <Component
      type={slotted ? undefined : type}
      disabled={slotted ? undefined : disabled || loading}
      aria-busy={loading || undefined}
      data-loading={loading ? '' : undefined}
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
        'group/shimmer relative z-0 inline-flex cursor-pointer items-center justify-center gap-2 overflow-hidden [border-radius:var(--radius)] border border-white/10 px-6 py-3 font-semibold whitespace-nowrap text-on-accent [background:var(--shimmer-bg)]',
        'transform-gpu transition-[translate] duration-300 ease-in-out active:translate-y-px disabled:pointer-events-none disabled:not-data-loading:opacity-45 data-loading:cursor-progress',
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
