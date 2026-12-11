import { avatarColor, initialsOf, type MasterDetail } from '@e-master/api';
import { Avatar, Badge, BlockTitle, BlurFade, PathIcon } from '@e-master/ui';
import { useTranslations } from 'next-intl';
import { MasterRating } from '@/entities/master/master-rating';
import { BackLink } from '@/shared/back-link';
import { ICONS } from '@/shared/icons';
import { Price, usePriceLabels } from '@/shared/price';
import { ROUTES } from '@/shared/routes';
import { ContactBar } from '@/widgets/contact-bar/contact-bar';
import { MasterContactCard } from '@/widgets/contact-card/master-contact-card';
import { MediaGallery } from '@/widgets/media-gallery/media-gallery';
import { MasterAreaMap } from './master-area-map';
import { MasterFacts, MasterSkills } from './master-facts';

export function MasterProfile({ master, now }: { master: MasterDetail; now: number }) {
  const t = useTranslations();
  const priceLabels = usePriceLabels();
  const photos = master.media.filter((item) => item.kind === 'PHOTO').length;

  return (
    <BlurFade>
      <BackLink href={ROUTES.masters}>{t('master.back')}</BackLink>
      <div className="mt-4 grid items-start gap-7 lg:grid-cols-[minmax(0,1fr)_340px]">
        <div className="flex min-w-0 flex-col gap-7">
          <div className="flex flex-col gap-5">
            <div className="flex items-center gap-4">
              <Avatar
                initials={initialsOf(master.name)}
                color={avatarColor(master.id)}
                className="size-14 shrink-0 font-display text-2xl md:size-[72px]"
              />
              <div className="min-w-0">
                <h1 className="m-0 flex flex-wrap items-center gap-2 font-display text-[clamp(24px,3vw,30px)] leading-[1.15] font-semibold tracking-[-0.04em]">
                  {master.name}
                  {master.busy && <Badge tone="warn">{t('masters.busy')}</Badge>}
                </h1>
                <div className="mt-1 text-fg-2">
                  {t(`categories.${master.category}`)} · {t('common.experience', { years: master.experience })}
                </div>
                <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1.5">
                  {master.rating !== undefined && <MasterRating rating={master.rating} size="lg" />}
                  {master.verified && (
                    <span title={t('master.verifiedHint')} className="flex items-center gap-1.5 text-[13px] font-medium text-ok">
                      <PathIcon d={ICONS.shieldCheck} size={16} strokeWidth={1.75} />
                      {t('master.verified')}
                    </span>
                  )}
                </div>
              </div>
            </div>
            <MasterSkills skills={master.skills} />
          </div>
          <MasterFacts master={master} now={now} />
          {master.media.length > 0 && (
            <section>
              <div className="flex items-baseline justify-between">
                <BlockTitle>{t('master.works')}</BlockTitle>
                <span className="text-[13px] text-fg-3">{t('common.mediaCount', { photos, videos: master.media.length - photos })}</span>
              </div>
              <MediaGallery media={master.media} className="mt-3" />
            </section>
          )}
          {master.services.length > 0 && (
            <section>
              <BlockTitle>{t('master.prices')}</BlockTitle>
              <div className="mt-3 overflow-hidden rounded-xl border border-line bg-s1">
                {master.services.map((service) => (
                  <div key={service.id} className="flex justify-between gap-3 border-b border-line px-4 py-3 text-sm last:border-b-0">
                    <span>{service.title}</span>
                    <Price value={service.price} unit={service.unit} size="sm" />
                  </div>
                ))}
              </div>
            </section>
          )}
          {master.about && (
            <section>
              <BlockTitle>{t('master.about')}</BlockTitle>
              <p className="m-0 mt-2 max-w-[65ch] whitespace-pre-line text-fg-2">{master.about}</p>
            </section>
          )}
        </div>
        <div className="flex flex-col gap-4 lg:sticky lg:top-[84px]">
          <MasterContactCard master={master} />
          <MasterAreaMap master={master} />
        </div>
      </div>
      <ContactBar caption={master.name} headline={priceLabels.text(master.priceFrom, master.priceUnit)} contact={master.contact} />
    </BlurFade>
  );
}
