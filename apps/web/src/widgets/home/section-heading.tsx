import { Button, Eyebrow, SectionTitle } from '@e-master/ui';
import { Link } from '@/i18n/navigation';

type SectionHeadingProps = { eyebrow: string; title: string; link?: { href: string; label: string } };

export function SectionHeading({ eyebrow, title, link }: SectionHeadingProps) {
  return (
    <div className="flex flex-wrap items-end justify-between gap-4">
      <div>
        <Eyebrow>{eyebrow}</Eyebrow>
        <SectionTitle className="mt-2.5">{title}</SectionTitle>
      </div>
      {link && (
        <Button asChild variant="outline" size="md" className="font-medium">
          <Link href={link.href}>{link.label}</Link>
        </Button>
      )}
    </div>
  );
}
