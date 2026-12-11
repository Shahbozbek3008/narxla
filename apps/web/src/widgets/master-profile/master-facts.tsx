import { formatNumber, WEEKDAYS, weekdayRuns, type MasterDetail } from '@e-master/api';
import { PathIcon } from '@e-master/ui';
import { useTranslations } from 'next-intl';
import type { ReactNode } from 'react';
import { Link } from '@/i18n/navigation';
import { ICONS } from '@/shared/icons';
import { ROUTES } from '@/shared/routes';
import { useDistrictName } from '@/shared/use-district-names';

const MONTH = 30 * 24 * 60 * 60 * 1000;

/** Specialty tags; each one opens the masters catalog searched by that word. */
export function MasterSkills({ skills }: { skills: string[] }) {
  const t = useTranslations('master');
  if (skills.length === 0) return null;

  return (
    <section aria-labelledby="master-skills">
      <h2 id="master-skills" className="m-0 text-[13px] font-medium text-fg-3">
        {t('skills')}
      </h2>
      <ul className="m-0 mt-2 flex list-none flex-wrap gap-1.5 p-0">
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

function Fact({ icon, label, children, wide }: { icon: string; label: string; children: ReactNode; wide?: boolean }) {
  return (
    <div className={wide ? 'flex gap-3 sm:col-span-2 lg:hidden' : 'flex gap-3'}>
      <PathIcon d={icon} size={18} strokeWidth={1.6} className="mt-px shrink-0 text-fg-3" />
      <div className="min-w-0">
        <dt className="text-[13px] text-fg-3">{label}</dt>
        <dd className="m-0 mt-0.5 text-[15px] text-fg">{children}</dd>
      </div>
    </div>
  );
}

/** The terms an owner checks before calling. Districts show here on small screens; from lg the area map beside the contact card shows them. */
export function MasterFacts({ master, now }: { master: MasterDetail; now: number }) {
  const t = useTranslations();
  const districtName = useDistrictName();

  const days =
    master.workDays.length === WEEKDAYS.length
      ? t('master.everyDay')
      : weekdayRuns(master.workDays)
          .map(([from, to]) => (from === to ? t(`weekdays.${from}`) : `${t(`weekdays.${from}`)}–${t(`weekdays.${to}`)}`))
          .join(', ');
  const hours = master.workHours ? `${master.workHours.from}–${master.workHours.to}` : '';
  const schedule = [days, hours].filter(Boolean).join(', ');

  const months = Math.floor((now - Date.parse(master.memberSince)) / MONTH);
  const member =
    months < 1
      ? t('master.memberNew')
      : months < 12
        ? t('master.memberMonths', { count: months })
        : t('master.memberYears', { count: Math.floor(months / 12) });

  return (
    <section aria-labelledby="master-details">
      <h2 id="master-details" className="m-0 font-display text-lg font-semibold tracking-[-0.02em]">
        {t('master.details')}
      </h2>
      <div className="mt-3 rounded-xl border border-line bg-s1">
        <dl className="m-0 grid gap-x-6 gap-y-4 p-4 sm:grid-cols-2 md:p-5">
          {schedule && (
            <Fact icon={ICONS.clock} label={t('master.factHours')}>
              {schedule}
            </Fact>
          )}
          {master.visitFee !== null && (
            <Fact icon={ICONS.eye} label={t('master.factVisit')}>
              {master.visitFee === 0 ? (
                <span className="font-medium text-ok">{t('master.visitFree')}</span>
              ) : (
                <span className="tnum">{t('common.currency', { amount: formatNumber(master.visitFee) })}</span>
              )}
            </Fact>
          )}
          {master.warrantyMonths !== null && master.warrantyMonths > 0 && (
            <Fact icon={ICONS.shield} label={t('master.factWarranty')}>
              {t('master.warrantyMonths', { count: master.warrantyMonths })}
            </Fact>
          )}
          {master.teamSize !== null && (
            <Fact icon={ICONS.users} label={t('master.factTeam')}>
              {master.teamSize > 1 ? t('master.teamCrew', { count: master.teamSize }) : t('master.teamSolo')}
            </Fact>
          )}
          {master.payments.length > 0 && (
            <Fact icon={ICONS.wallet} label={t('master.factPayment')}>
              {master.payments.map((method) => t(`payments.${method}`)).join(', ')}
            </Fact>
          )}
          {master.languages.length > 0 && (
            <Fact icon={ICONS.globe} label={t('master.factLanguages')}>
              {master.languages.map((language) => t(`spokenLanguages.${language}`)).join(', ')}
            </Fact>
          )}
          <Fact icon={ICONS.calendar} label={t('master.factMember')}>
            {member}
          </Fact>
          <Fact icon={ICONS.pin} label={t('master.factAreas')} wide>
            <span className="mt-1.5 flex flex-wrap gap-1.5">
              {master.districts.map((slug) => (
                <span key={slug} className="flex h-7 items-center rounded-full bg-s3 px-2.5 text-[13px] text-fg-2">
                  {districtName(slug)}
                </span>
              ))}
            </span>
          </Fact>
        </dl>
        {master.terms.length > 0 && (
          <ul className="m-0 grid list-none gap-2 border-t border-line p-4 sm:grid-cols-2 md:px-5">
            {master.terms.map((term) => (
              <li key={term} className="flex items-center gap-2 text-sm text-fg">
                <span className="grid size-5 shrink-0 place-items-center rounded-full bg-ok-soft text-ok">
                  <PathIcon d={ICONS.check} size={12} strokeWidth={2.25} />
                </span>
                {t(`workTerms.${term}`)}
              </li>
            ))}
          </ul>
        )}
      </div>
    </section>
  );
}
