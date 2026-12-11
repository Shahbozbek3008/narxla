import { cn } from '../lib/cn';

type LogoProps = {
  size?: 'sm' | 'md';
  badge?: string;
  className?: string;
};

// The e-usta mark: an amber roof floating over a house with the E cut out of it.
export const LOGO_ROOF_PATH = 'M2.5 9.5 12 2l9.5 7.5';
export const LOGO_HOUSE_PATH = 'M12 6.6 18.6 11.8V20.5H5.4V11.8ZM9.4 12.2h5.6V14h-3.7v1.1h3.1v1.7h-3.1v1.1h3.7v1.8H9.4Z';

/** The house follows currentColor (navy on light, white on dark); the roof is always the accent. */
export function LogoMark({ size = 26, className }: { size?: number; className?: string }) {
  return (
    <span aria-hidden data-logo-mark style={{ width: size, height: size }} className={cn('grid shrink-0 place-items-center text-fg', className)}>
      <svg width={size} height={size} viewBox="0 0 24 24">
        <path d={LOGO_ROOF_PATH} fill="none" stroke="var(--accent)" strokeWidth="2.3" strokeLinecap="round" strokeLinejoin="round" />
        <path d={LOGO_HOUSE_PATH} fill="currentColor" fillRule="evenodd" />
      </svg>
    </span>
  );
}

export function Logo({ size = 'md', badge, className }: LogoProps) {
  const small = size === 'sm';
  return (
    <span className={cn('flex items-center gap-[7px] text-fg', className)}>
      <LogoMark size={small ? 26 : 30} />
      <span className={cn('font-display font-bold tracking-[-0.02em]', small ? 'text-[17px]' : 'text-[19px]')}>e-usta</span>
      {badge && (
        <span className="flex h-[18px] items-center rounded bg-s3 px-1.5 font-mono text-[10px] tracking-[.06em] text-fg-2">{badge}</span>
      )}
    </span>
  );
}
