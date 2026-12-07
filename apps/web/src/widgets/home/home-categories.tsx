import { CATEGORIES, CATEGORY_ICONS } from '@e-master/api';
import { PathIcon, Reveal } from '@e-master/ui';
import { ChevronRight } from 'lucide-react';
import { useTranslations } from 'next-intl';
import Link from 'next/link';
import { filtersToSearch } from '@/shared/filters';
import { ROUTES } from '@/shared/routes';
import { SectionHeading } from './section-heading';

export function HomeCategories() {
  const t = useTranslations();

  return (
    <Reveal as="section" className="mt-[clamp(40px,8vw,104px)]">
      <SectionHeading eyebrow={t('home.categoriesEyebrow')} title={t('home.categoriesTitle')} />
      <Reveal stagger className="mt-5 grid grid-cols-2 gap-2 lg:grid-cols-3">
        {CATEGORIES.map((category) => (
          <Link
            key={category}
            href={`${ROUTES.masters}${filtersToSearch({ category })}`}
            data-spotlight
            className="group relative flex h-14 items-center gap-3 rounded-xl border border-line bg-s1 px-3 text-[15px] font-medium text-fg transition-[border-color,background-color,scale] duration-150 hover:border-line-2 hover:bg-s2 hover:text-fg active:scale-[.98] md:h-[68px] md:px-4"
          >
            <span className="grid size-[38px] shrink-0 place-items-center rounded-lg border border-line text-accent-text">
              <PathIcon d={CATEGORY_ICONS[category]} size={18} />
            </span>
            <span className="min-w-0 flex-1 truncate">{t(`categories.${category}`)}</span>
            <ChevronRight
              size={16}
              className="hidden shrink-0 text-fg-3 transition-[translate,color] duration-200 group-hover:translate-x-0.5 group-hover:text-fg md:block"
            />
          </Link>
        ))}
      </Reveal>
    </Reveal>
  );
}
