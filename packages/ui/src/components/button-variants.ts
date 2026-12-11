import { cva } from 'class-variance-authority';

export const buttonVariants = cva(
  [
    'relative isolate inline-flex shrink-0 items-center justify-center gap-2 overflow-hidden whitespace-nowrap font-medium',
    'transition-[background-color,border-color,color,opacity,box-shadow,translate] duration-200 ease-out active:translate-y-px',
    'disabled:pointer-events-none disabled:not-data-loading:opacity-45 data-loading:cursor-progress',
    '[&_svg]:shrink-0',
  ],
  {
    variants: {
      variant: {
        primary:
          'bg-accent font-semibold text-on-accent shadow-[inset_0_1px_0_rgba(255,255,255,.25)] hover:bg-accent-h hover:text-on-accent',
        glow: 'bg-accent font-semibold text-on-accent shadow-[inset_0_1px_0_rgba(255,255,255,.25),0_8px_24px_-10px_var(--glow)] hover:bg-accent-h hover:text-on-accent',
        secondary: 'border border-line-2 bg-s1 text-fg hover:bg-s2',
        outline: 'border border-line-2 bg-transparent text-fg hover:bg-s2',
        ghost: 'bg-transparent text-fg-2 hover:bg-s2 hover:text-fg',
        inverse: 'bg-fg font-semibold text-bg hover:opacity-90',
        danger: 'bg-bad font-semibold text-on-bad hover:opacity-90',
        'danger-outline': 'border border-bad bg-transparent text-bad hover:bg-bad-soft',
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
