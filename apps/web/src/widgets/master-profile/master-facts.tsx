import { formatNumber, WEEKDAYS, weekdayRuns, type MasterDetail } from '@e-master/api';
import { BlockTitle, cn, PathIcon } from '@e-master/ui';
import { useTranslations } from 'next-intl';
import type { ReactNode } from 'react';
import { Link } from '@/i18n/navigation';
import { ICONS } from '@/shared/icons';
import { ROUTES } from '@/shared/routes';
import { useDistrictName } from '@/shared/use-district-names';

const MONTH = 30 * 24 * 60 * 60 * 1000;

/** Specialty tags at the end of the profile; each one opens the masters catalog searched by that word. */
export function MasterSkills({ skills }: { skills: string[] }) {
  const t = useTranslations('master');
  if (skills.length === 0) return null;

  return (
    <section aria-labelledby="master-skills">
      <BlockTitle id="master-skills">{t('skills')}</BlockTitle>
      <ul className="m-0 mt-3 flex list-none flex-wrap gap-1.5 p-0">
        {skills.map((skill) => (
          <li key={skill}>
            <Link
              href={{ pathname: ROUTES.masters, query: { q: skill } }}
              title={t('skillSearch', { skill })}
              className="flex h-8 items-center gap-1.5 rounded-full border border-line-2 bg-s1 px-3 text-[13px] text-fg transition-colors duration-150 hover:border-fg-3 hover:bg-s2 hover:text-fg"
            >
              {skill}
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}

type Highlight = { key: string; icon: string; title: string; text: string; free?: boolean };
type Detail = { key: string; icon: string; text: ReactNode };

/**
 * The terms an owner checks before calling, tiered the way Airbnb's host highlights are:
 * the two or three facts that decide a call get an icon tile, a title and a line of context;
 * the practical details sit under them as a compact list; the master's commitments close as checks.
 */
export function MasterFacts({ master, now }: { master: MasterDetail; now: number }) {
  const t = useTranslations();
  const districtName = useDistrictName();
  const list = (values: string[]) => values.join(', ');

  const highlights: Highlight[] = [];
  if (master.visitFee !== null) {
    highlights.push({
      key: 'visit',
      icon: ICONS.eye,
      free: master.visitFee === 0,
      title:
        master.visitFee === 0
          ? t('master.hlVisitFree')
          : t('master.hlVisitPaid', { amount: t('common.currency', { amount: formatNumber(master.visitFee) }) }),
      text: t('master.hlVisitText'),
    });
  }
  if (master.warrantyMonths !== null && master.warrantyMonths > 0) {
    highlights.push({
      key: 'warranty',
      icon: ICONS.shield,
      title: t('master.hlWarranty', { count: master.warrantyMonths }),
      text: t('master.hlWarrantyText'),
    });
  }
  if (master.teamSize !== null) {
    const crew = master.teamSize > 1;
    highlights.push({
      key: 'team',
      icon: ICONS.users,
      title: crew ? t('master.hlCrew', { count: master.teamSize }) : t('master.hlSolo'),
      text: crew ? t('master.hlCrewText') : t('master.hlSoloText'),
    });
  }

  const days =
    master.workDays.length === WEEKDAYS.length
      ? t('master.everyDay')
      : weekdayRuns(master.workDays)
          .map(([from, to]) => (from === to ? t(`weekdays.${from}`) : `${t(`weekdays.${from}`)}–${t(`weekdays.${to}`)}`))
          .join(', ');
  const hours = master.workHours ? `${master.workHours.from}–${master.workHours.to}` : '';
  const months = Math.floor((now - Date.parse(master.memberSince)) / MONTH);

  const details: Detail[] = [];
  if (days || hours) details.push({ key: 'hours', icon: ICONS.clock, text: <span className="tnum">{[days, hours].filter(Boolean).join(' · ')}</span> });
  if (master.payments.length > 0) {
    details.push({ key: 'payment', icon: ICONS.wallet, text: t('master.ovPayment', { methods: list(master.payments.map((method) => t(`payments.${method}`))) }) });
  }
  if (master.languages.length > 0) {
    details.push({
      key: 'languages',
      icon: ICONS.globe,
      text: t('master.ovLanguages', { languages: list(master.languages.map((language) => t(`spokenLanguages.${language}`))) }),
    });
  }
  details.push({
    key: 'member',
    icon: ICONS.calendar,
    text:
      months < 1
        ? t('master.ovMemberNew')
        : t('master.ovMember', {
            since: months < 12 ? t('master.memberMonths', { count: months }) : t('master.memberYears', { count: Math.floor(months / 12) }),
          }),
  });
  if (master.districts.length > 0) {
    details.push({
      key: 'areas',
      icon: ICONS.pin,
      text: `${t('master.ovAreas')}: ${list(master.districts.map((slug) => districtName(slug)))}`,
    });
  }

  return (
    <section aria-labelledby="master-details">
      <BlockTitle id="master-details">{t('master.details')}</BlockTitle>
      <div className="@container mt-3 rounded-xl border border-line bg-s1">
        {highlights.length > 0 && (
          <ul
            className={cn(
              'm-0 grid list-none gap-5 border-b border-line p-4 md:p-5',
              // Sized by the card, not the window: three fit side by side long before the viewport says so.
              highlights.length === 2 && '@sm:grid-cols-2',
              highlights.length === 3 && '@lg:grid-cols-3',
            )}
          >
            {highlights.map((item) => (
              <li key={item.key} className="flex items-start gap-3">
                <span
                  className={cn(
                    'grid size-10 shrink-0 place-items-center rounded-[10px]',
                    item.free ? 'bg-ok-soft text-ok' : 'bg-accent/12 text-accent-text',
                  )}
                >
                  <PathIcon d={item.icon} size={20} strokeWidth={1.75} />
                </span>
                <span className="min-w-0">
                  <span className="block text-[15px] leading-5 font-semibold text-fg">{item.title}</span>
                  <span className="mt-1 block text-[13px] leading-[18px] text-fg-3">{item.text}</span>
                </span>
              </li>
            ))}
          </ul>
        )}

        <ul className="m-0 grid list-none gap-x-6 gap-y-2.5 p-4 @md:grid-cols-2 md:px-5">
          {details.map((item) => (
            <li key={item.key} className="flex items-start gap-2.5 text-sm leading-[22px] text-fg-2">
              <PathIcon d={item.icon} size={16} strokeWidth={1.75} className="mt-[3px] shrink-0 text-fg-3" />
              <span className="min-w-0">{item.text}</span>
            </li>
          ))}
        </ul>

        {master.terms.length > 0 && (
          <ul className="m-0 flex list-none flex-wrap gap-2 border-t border-line p-4 md:px-5">
            {master.terms.map((term) => (
              <li key={term} className="flex h-8 items-center gap-1.5 rounded-full bg-ok-soft pr-3 pl-2.5 text-[13px] font-medium text-fg">
                <PathIcon d={ICONS.check} size={14} strokeWidth={2.25} className="text-ok" />
                {t(`workTerms.${term}`)}
              </li>
            ))}
          </ul>
        )}
      </div>
    </section>
  );
}
