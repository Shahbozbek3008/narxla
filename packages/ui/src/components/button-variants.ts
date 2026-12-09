import { cva } from 'class-variance-authority';

/**
 * Every variant sets the colours of the interactive hover (see Button):
 * `--btn-fill` is the circle that floods the button from its left edge,
 * `--btn-fill-fg` the label colour on top of it. The plain `hover:bg-*` stays as the
 * reduced-motion fallback, where the flood is switched off.
 */
export const buttonVariants = cva(
  [
    'group/btn relative isolate inline-flex shrink-0 items-center justify-center gap-2 overflow-hidden whitespace-nowrap font-medium',
    'transition-[background-color,border-color,color,opacity,box-shadow,translate] duration-300 ease-out active:translate-y-px',
    'hover:text-(--btn-fill-fg) focus-visible:text-(--btn-fill-fg)',
    'disabled:pointer-events-none disabled:not-data-loading:opacity-45 data-loading:cursor-progress',
    '[&_svg]:shrink-0',
  ],
  {
    variants: {
      variant: {
        primary:
          'bg-accent font-semibold text-on-accent shadow-[inset_0_1px_0_rgba(255,255,255,.25)] [--btn-fill-fg:var(--color-bg)] [--btn-fill:var(--color-fg)] hover:bg-accent-h',
        glow: 'bg-accent font-semibold text-on-accent shadow-[inset_0_1px_0_rgba(255,255,255,.25),0_8px_24px_-10px_var(--glow)] [--btn-fill-fg:var(--color-bg)] [--btn-fill:var(--color-fg)] hover:bg-accent-h',
        secondary:
          'border border-line-2 bg-s1 text-fg [--btn-fill-fg:var(--color-on-accent)] [--btn-fill:var(--color-accent)] hover:border-accent hover:bg-s2 focus-visible:border-accent',
        outline:
          'border border-line-2 bg-transparent text-fg [--btn-fill-fg:var(--color-on-accent)] [--btn-fill:var(--color-accent)] hover:border-accent hover:bg-s2 focus-visible:border-accent',
        ghost: 'bg-transparent text-fg-2 [--btn-fill-fg:var(--color-fg)] [--btn-fill:var(--color-s2)] hover:bg-s2',
        inverse: 'bg-fg font-semibold text-bg [--btn-fill-fg:var(--color-on-accent)] [--btn-fill:var(--color-accent)] hover:opacity-90',
        danger:
          'bg-bad font-semibold text-white [--btn-fill-fg:#fff] [--btn-fill:color-mix(in_oklab,var(--color-bad)_78%,black)] hover:opacity-90',
        'danger-outline': 'border border-bad bg-transparent text-bad [--btn-fill-fg:#fff] [--btn-fill:var(--color-bad)] hover:bg-bad-soft',
      },
      size: {
        xs: 'h-[30px] rounded-md px-2.5 text-xs',
        sm: 'h-[34px] rounded-lg px-3 text-[13px]',
        md: 'h-10 rounded-lg px-3.5 text-sm',
        lg: 'h-11 rounded-[10px] px-[18px] text-[15px]',
        xl: 'h-12 rounded-[10px] px-[22px] text-[15px]',
        icon: 'size-[34px] rounded-lg p-0',
      },
      block: { true: 'w-full' },
    },
    defaultVariants: { variant: 'primary', size: 'md' },
  },
);
