import { cn } from '../lib/cn';

type LogoProps = {
  size?: 'sm' | 'md';
  badge?: string;
  className?: string;
};

const MARK = 'M16.5 12.5H7.5M16.8 9A5.6 5.6 0 1 0 17 15.3';

export function LogoMark({ size = 26, className }: { size?: number; className?: string }) {
  return (
    <span
      aria-hidden
      data-logo-mark
      style={{ width: size, height: size, borderRadius: Math.round(size * 0.27) }}
      className={cn('grid shrink-0 place-items-center bg-accent', className)}
    >
      <svg width={Math.round(size * 0.64)} height={Math.round(size * 0.64)} viewBox="0 0 24 24" fill="none" stroke="var(--on-accent)" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round">
        <path d={MARK} />
      </svg>
    </span>
  );
}

export function Logo({ size = 'md', badge, className }: LogoProps) {
  const small = size === 'sm';
  return (
    <span className={cn('flex items-center gap-2 text-fg', className)}>
      <LogoMark size={small ? 24 : 26} />
      <span className={cn('font-display font-semibold tracking-[-0.03em]', small ? 'text-base' : 'text-[17px]')}>e-master</span>
      {badge && (
        <span className="flex h-[18px] items-center rounded bg-s3 px-1.5 font-mono text-[10px] tracking-[.06em] text-fg-2">{badge}</span>
      )}
    </span>
  );
}
