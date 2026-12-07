import { cva } from 'class-variance-authority';

const LIFT = 'hover:[--lift:-1px] active:[--lift:0px] motion-reduce:hover:[--lift:0px]';

const SOFT_GLOSS = '[--gloss:color-mix(in_oklab,var(--fg)_9%,transparent)]';

export const buttonVariants = cva(
  [
    'btn-liquid relative isolate inline-flex shrink-0 items-center justify-center gap-2 whitespace-nowrap font-medium',
    'transition-[background-color,border-color,color,opacity,box-shadow,translate,scale] duration-200 ease-[cubic-bezier(.16,1,.3,1)]',
    'active:scale-[.97] active:duration-100',
    'disabled:pointer-events-none disabled:not-data-loading:opacity-45 data-loading:cursor-progress',
    '[&_svg]:shrink-0',
  ],
  {
    variants: {
      variant: {
        primary: [
          LIFT,
          'bg-accent font-semibold text-on-accent shadow-[inset_0_1px_0_rgba(255,255,255,.25)] [--liquid:color-mix(in_oklab,var(--accent)_70%,#fff)]',
          'hover:text-on-accent hover:shadow-[inset_0_1px_0_rgba(255,255,255,.25),0_12px_28px_-12px_var(--glow)]',
        ],
        glow: [
          LIFT,
          'bg-accent font-semibold text-on-accent shadow-[inset_0_1px_0_rgba(255,255,255,.25),0_8px_24px_-10px_var(--glow)] [--liquid:color-mix(in_oklab,var(--accent)_70%,#fff)]',
          'hover:text-on-accent hover:shadow-[inset_0_1px_0_rgba(255,255,255,.25),0_16px_36px_-10px_var(--glow)]',
        ],
        secondary: [SOFT_GLOSS, 'border border-line-2 bg-s1 text-fg [--liquid:var(--s3)] hover:border-fg-3/50'],
        outline: [SOFT_GLOSS, 'border border-line-2 bg-transparent text-fg [--liquid:var(--s3)] hover:border-fg-3/50'],
        ghost: [SOFT_GLOSS, 'bg-transparent text-fg-2 [--liquid:var(--s3)] hover:text-fg'],
        inverse: [LIFT, 'bg-fg font-semibold text-bg [--liquid:var(--accent)] hover:text-on-accent hover:shadow-[0_12px_28px_-12px_var(--glow)]'],
        danger: [
          LIFT,
          'bg-bad font-semibold text-white [--liquid:color-mix(in_oklab,var(--bad)_72%,#000)]',
          'hover:shadow-[0_12px_28px_-12px_color-mix(in_oklab,var(--bad)_80%,transparent)]',
        ],
        'danger-outline': [SOFT_GLOSS, 'border border-bad bg-transparent text-bad [--liquid:color-mix(in_oklab,var(--bad)_18%,transparent)]'],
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
