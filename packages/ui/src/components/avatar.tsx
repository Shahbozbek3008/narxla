import type { CSSProperties } from 'react';
import { cn } from '../lib/cn';

type AvatarProps = {
  initials: string;
  color: string;
  size?: number;
  className?: string;
};

export function Avatar({ initials, color, size, className }: AvatarProps) {
  const style: CSSProperties = size ? { width: size, height: size, background: color, fontSize: Math.round(size * 0.34) } : { background: color };
  return (
    <span
      aria-hidden
      style={style}
      className={cn('grid shrink-0 place-items-center rounded-full font-semibold leading-none text-white', className)}
    >
      {initials}
    </span>
  );
}
