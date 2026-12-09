import { avatarColor, initialsOf, type MasterDetail } from '@e-master/api';
import { Avatar, Badge, BlockTitle, BlurFade, MonoLabel } from '@e-master/ui';
import { useTranslations } from 'next-intl';
import { MasterRating } from '@/entities/master/master-rating';
import { BackLink } from '@/shared/back-link';
import { Price, usePriceLabels } from '@/shared/price';
import { ROUTES } from '@/shared/routes';
import { useDistrictName } from '@/shared/use-district-names';
import { ContactBar } from '@/widgets/contact-bar/contact-bar';
import { MasterContactCard } from '@/widgets/contact-card/master-contact-card';
import { MediaGallery } from '@/widgets/media-gallery/media-gallery';

export function MasterProfile({ master }: { master: MasterDetail }) {
  const t = useTranslations();
  const districtName = useDistrictName();
  const priceLabels = usePriceLabels();
  const photos = master.media.filter((item) => item.kind === 'PHOTO').length;

  return (
    <BlurFade>
      <BackLink href={ROUTES.masters}>{t('master.back')}</BackLink>
      <div className="mt-4 grid items-start gap-7 lg:grid-cols-[minmax(0,1fr)_340px]">
        <div className="flex min-w-0 flex-col gap-7">
          <div className="flex items-center gap-4">
            <Avatar
              initials={initialsOf(master.name)}
              color={avatarColor(master.id)}
              className="size-14 font-display text-2xl md:size-[72px]"
            />
            <div>
              <h1 className="m-0 flex flex-wrap items-center gap-2 font-display text-[clamp(24px,3vw,30px)] leading-[1.15] font-semibold tracking-[-0.04em]">
                {master.name}
                {master.busy && <Badge tone="warn">{t('masters.busy')}</Badge>}
              </h1>
              <div className="mt-1 text-fg-2">
                {t(`categories.${master.category}`)} · {t('common.experience', { years: master.experience })}
              </div>
              {master.rating !== undefined && <MasterRating rating={master.rating} size="lg" className="mt-2" />}
            </div>
          </div>
          <section>
            <MonoLabel>{t('master.areas')}</MonoLabel>
            <div className="mt-2 flex flex-wrap gap-1.5">
              {master.districts.map((slug) => (
                <span key={slug} className="flex h-7 items-center rounded-full border border-line-2 px-2.5 text-[13px]">
                  {districtName(slug)}
                </span>
              ))}
            </div>
          </section>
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
              <p className="m-0 mt-2 max-w-[620px] text-fg-2">{master.about}</p>
            </section>
          )}
        </div>
        <MasterContactCard master={master} />
      </div>
      <ContactBar caption={master.name} headline={priceLabels.text(master.priceFrom, master.priceUnit)} contact={master.contact} />
    </BlurFade>
  );
}
