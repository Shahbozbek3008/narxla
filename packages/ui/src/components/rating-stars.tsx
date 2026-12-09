import { cn } from '../lib/cn';

const STAR = 'M12 2.5l2.94 5.96 6.58.96-4.76 4.64 1.12 6.55L12 17.52l-5.88 3.09 1.12-6.55L2.48 9.42l6.58-.96z';

type RatingStarsProps = {
  /** 0–5, fractions render as a partially filled star. */
  value: number;
  size?: number;
  className?: string;
};

function Row({ size, className }: { size: number; className?: string }) {
  return (
    <span className={cn('flex', className)}>
      {[0, 1, 2, 3, 4].map((index) => (
        <svg key={index} viewBox="0 0 24 24" width={size} height={size} fill="currentColor" className="shrink-0">
          <path d={STAR} />
        </svg>
      ))}
    </span>
  );
}

/** Decorative star row — pair it with a visible number or an aria-label on the parent. */
export function RatingStars({ value, size = 13, className }: RatingStarsProps) {
  const percent = Math.max(0, Math.min(5, value)) * 20;
  return (
    <span aria-hidden className={cn('relative inline-flex shrink-0', className)}>
      <Row size={size} className="text-fg-3/30" />
      <span className="absolute inset-y-0 left-0 overflow-hidden" style={{ width: `${percent}%` }}>
        <Row size={size} className="text-accent" />
      </span>
    </span>
  );
}
