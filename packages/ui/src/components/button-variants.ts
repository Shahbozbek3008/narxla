import { cva } from 'class-variance-authority';

export const buttonVariants = cva(
  'inline-flex shrink-0 items-center justify-center gap-2 whitespace-nowrap font-medium transition-[background-color,border-color,color,opacity,transform] duration-150 active:scale-[.98] disabled:pointer-events-none disabled:opacity-45 [&_svg]:shrink-0',
  {
    variants: {
      variant: {
        primary:
          'bg-accent font-semibold text-on-accent shadow-[inset_0_1px_0_rgba(255,255,255,.25)] hover:bg-accent-h hover:text-on-accent',
        glow: 'bg-accent font-semibold text-on-accent shadow-[inset_0_1px_0_rgba(255,255,255,.25),0_8px_24px_-10px_var(--glow)] hover:bg-accent-h hover:text-on-accent',
        secondary: 'border border-line-2 bg-s1 text-fg hover:bg-s3',
        outline: 'border border-line-2 bg-transparent text-fg hover:bg-s3',
        ghost: 'bg-transparent text-fg-2 hover:bg-s3 hover:text-fg',
        inverse: 'bg-fg font-semibold text-bg hover:opacity-88',
        danger: 'bg-bad font-semibold text-white hover:opacity-90',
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
