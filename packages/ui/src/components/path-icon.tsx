import type { SVGProps } from 'react';

type PathIconProps = Omit<SVGProps<SVGSVGElement>, 'd'> & { d: string; size?: number; strokeWidth?: number };

export function PathIcon({ d, size = 16, strokeWidth = 1.5, ...props }: PathIconProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={strokeWidth}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden
      {...props}
    >
      <path d={d} />
    </svg>
  );
}
