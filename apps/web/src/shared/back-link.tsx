import { PathIcon } from '@e-master/ui';
import { ICONS } from './icons';
import { Link } from '@/i18n/navigation';

export function BackLink({ href, children }: { href: string; children: string }) {
  return (
    <Link href={href} className="inline-flex items-center gap-1 text-sm text-fg-2 transition-colors hover:text-fg">
      <PathIcon d={ICONS.back} size={16} />
      {children}
    </Link>
  );
}
