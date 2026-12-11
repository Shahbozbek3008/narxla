import { CATEGORIES, CATEGORY_ICONS } from '@e-master/api';
import { BlurFade, MagicCard, PathIcon, staggerDelay } from '@e-master/ui';
import { ChevronRight } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { Link } from '@/i18n/navigation';
import { filtersToSearch } from '@/shared/filters';
import { ROUTES } from '@/shared/routes';
import { SectionHeading } from './section-heading';

export function HomeCategories() {
  const t = useTranslations();

  return (
    <BlurFade as="section" inView className="mt-[clamp(40px,8vw,104px)]">
      <SectionHeading eyebrow={t('home.categoriesEyebrow')} title={t('home.categoriesTitle')} />
      <div className="mt-5 grid grid-cols-2 gap-2 md:grid-cols-3 xl:grid-cols-4">
        {CATEGORIES.map((category, index) => (
          <BlurFade key={category} inView delay={staggerDelay(index)}>
            <MagicCard className="rounded-xl">
              <Link
                href={`${ROUTES.masters}${filtersToSearch({ category })}`}
                className="group flex h-14 items-center gap-3 rounded-[inherit] px-3 text-[15px] font-medium text-fg hover:text-fg md:h-[68px] md:px-4"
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
            </MagicCard>
          </BlurFade>
        ))}
      </div>
    </BlurFade>
  );
}
