import { Badge } from './badge';

type Tone = 'ok' | 'warn' | 'bad' | 'muted';

export function StatusBadge({ label, tone, className }: { label: string; tone: Tone; className?: string }) {
  return (
    <Badge tone={tone} className={className}>
      {label}
    </Badge>
  );
}
