'use client';

import {
  CATEGORIES,
  districtsOf,
  formatNumber,
  formatPhone,
  MASTER_SKILL_LENGTH_MAX,
  MASTER_SKILLS_MAX,
  PAYMENT_METHODS,
  PRICE_UNITS,
  regionOf,
  SPOKEN_LANGUAGES,
  WEEKDAYS,
  WORK_TERMS,
  type MyMasterProfile,
  type PaymentMethod,
  type PriceUnit,
  type SpokenLanguage,
  type Weekday,
  type WorkTerm,
} from '@e-master/api';
import { Button, Form, FormChoiceGroup, FormInput, FormSelect, FormTextarea, Input, notify } from '@e-master/ui';
import { zodResolver } from '@hookform/resolvers/zod';
import { useTranslations } from 'next-intl';
import { useMemo, useTransition } from 'react';
import { useForm, useWatch } from 'react-hook-form';
import { useRouter } from '@/i18n/navigation';
import { LogoutButton } from '@/features/logout/logout-button';
import { FormMediaField } from '@/features/upload-media/form-media-field';
import { saveProfileAction } from '@/server/actions/profile';
import { FormSection } from '@/shared/form-section';
import { ICONS } from '@/shared/icons';
import { useRegion } from '@/shared/region';
import { useDistrictLabel, useDistrictName } from '@/shared/use-district-names';
import { useErrorMessage } from '@/shared/use-error-message';
import { FormSkillsField } from './form-skills-field';
import {
  createMasterProfileSchema,
  MASTER_ABOUT_MAX,
  MASTER_MEDIA_LIMIT,
  MASTER_NAME_MAX,
  MASTER_TEAM_MAX,
  MASTER_WARRANTY_MAX,
  profileToValues,
  TELEGRAM_MAX,
  valuesToProfileInput,
  type MasterProfileValues,
} from './master-profile-schema';

type MasterProfileFormProps = { profile: MyMasterProfile | null; name: string | null; phone: string };

const DIGITS = /\D/g;

const parseInteger = (raw: string) => {
  const digits = raw.replace(DIGITS, '');
  return digits ? Number(digits) : null;
};

const formatInteger = (value: unknown) => (typeof value === 'number' ? formatNumber(value) : '');

export function MasterProfileForm({ profile, name, phone }: MasterProfileFormProps) {
  const t = useTranslations();
  const router = useRouter();
  const errorMessage = useErrorMessage();
  const districtName = useDistrictName();
  const districtLabel = useDistrictLabel();
  const { region: selectedRegion } = useRegion();
  const [pending, startTransition] = useTransition();
  const schema = useMemo(
    () => createMasterProfileSchema({ name: t('profile.errorName'), price: t('profile.errorPrice'), districts: t('profile.errorDistricts'), hours: t('profile.errorHours') }),
    [t],
  );
  const form = useForm<MasterProfileValues>({ resolver: zodResolver(schema), defaultValues: profileToValues(profile, name) });
  const media = useWatch({ control: form.control, name: 'media' });
  const photos = media.filter((item) => item.kind === 'PHOTO').length;

  const categoryOptions = useMemo(() => CATEGORIES.map((category) => ({ value: category, label: t(`categories.${category}`) })), [t]);
  // A master works within one region: the one their saved districts are in, else the visitor's current region.
  const workRegion = profile?.districts.map(regionOf).find(Boolean) ?? selectedRegion;
  const districtOptions = useMemo(
    () =>
      districtsOf(workRegion).map(({ slug, kind }) => ({ value: slug, label: kind === 'city' ? districtLabel(slug) : districtName(slug) })),
    [workRegion, districtName, districtLabel],
  );
  const dayOptions = useMemo(() => WEEKDAYS.map((day) => ({ value: day, label: t(`weekdays.${day}`) })), [t]);
  const paymentOptions = useMemo(() => PAYMENT_METHODS.map((method) => ({ value: method, label: t(`payments.${method}`) })), [t]);
  const termOptions = useMemo(() => WORK_TERMS.map((term) => ({ value: term, label: t(`workTerms.${term}`) })), [t]);
  const languageOptions = useMemo(() => SPOKEN_LANGUAGES.map((language) => ({ value: language, label: t(`spokenLanguages.${language}`) })), [t]);
  const unitOptions = useMemo(() => PRICE_UNITS.map((unit) => ({ value: unit, label: t('common.currencyPer', { unit: t(`units.${unit}`) }) })), [t]);

  const submit = (values: MasterProfileValues) =>
    startTransition(async () => {
      const result = await saveProfileAction(valuesToProfileInput(values));
      if (!result.ok) {
        notify(errorMessage(result));
        return;
      }
      form.reset(profileToValues(result.data, result.data.name));
      notify(t('profile.saved'));
      router.refresh();
    });

  return (
    <Form form={form} onSubmit={submit} noValidate className="mt-5 flex flex-col gap-4">
      <FormSection title={t('profile.basics')} columns>
        <FormInput<MasterProfileValues, 'name'> name="name" label={t('profile.fullName')} maxLength={MASTER_NAME_MAX} autoComplete="name" />
        <FormInput<MasterProfileValues, 'experience'>
          name="experience"
          label={t('profile.experience')}
          inputMode="numeric"
          maxLength={2}
          format={formatInteger}
          parse={parseInteger}
        />
        <FormChoiceGroup<MasterProfileValues, 'category', (typeof CATEGORIES)[number]>
          name="category"
          label={t('profile.category')}
          options={categoryOptions}
          kind="compact"
          fieldClassName="col-span-full"
        />
        <FormTextarea<MasterProfileValues, 'about'>
          name="about"
          label={t('profile.about')}
          rows={3}
          maxLength={MASTER_ABOUT_MAX}
          fieldClassName="col-span-full"
        />
      </FormSection>
      <FormSection title={t('profile.pricing')} columns>
        <FormInput<MasterProfileValues, 'priceFrom'>
          name="priceFrom"
          label={t('profile.priceFrom')}
          inputMode="numeric"
          className="tnum pr-[112px]"
          format={formatInteger}
          parse={parseInteger}
          suffix={
            <FormSelect<MasterProfileValues, 'priceUnit', PriceUnit>
              name="priceUnit"
              caption={t('profile.priceUnit')}
              title={t('profile.priceUnit')}
              resetValue={PRICE_UNITS[0]!}
              options={unitOptions}
              align="end"
              aria-label={t('profile.priceUnit')}
              renderTrigger={({ current }) => (
                <button type="button" className="h-8 rounded-md bg-s3 px-2 text-[13px] text-fg transition-colors hover:bg-line">
                  {current?.label}
                </button>
              )}
            />
          }
        />
        <label className="flex flex-col gap-1.5">
          <span className="text-[13px] font-medium">{t('profile.phoneLabel')}</span>
          <Input value={formatPhone(phone)} readOnly className="tnum border-line bg-s2 text-fg-2" />
        </label>
        <FormInput<MasterProfileValues, 'telegram'>
          name="telegram"
          label={t('profile.telegram')}
          optional={t('ui.optional')}
          placeholder={t('profile.telegramPlaceholder')}
          maxLength={TELEGRAM_MAX}
          autoComplete="off"
          autoCapitalize="none"
        />
        <FormChoiceGroup<MasterProfileValues, 'districts', string>
          name="districts"
          multiple
          label={t('profile.districts')}
          hint={t('profile.districtsHint')}
          options={districtOptions}
          kind="pill"
          fieldClassName="col-span-full"
        />
      </FormSection>
      <FormSection title={t('profile.details')} aside={t('profile.detailsAside')} columns>
        <FormSkillsField<MasterProfileValues, 'skills'>
          name="skills"
          label={t('profile.skills')}
          hint={t('profile.skillsHint', { max: MASTER_SKILLS_MAX })}
          placeholder={t('profile.skillsPlaceholder')}
          addLabel={t('profile.addSkill')}
          removeLabel={(skill) => t('profile.removeSkill', { skill })}
          max={MASTER_SKILLS_MAX}
          maxLength={MASTER_SKILL_LENGTH_MAX}
          fieldClassName="col-span-full"
        />
        <FormChoiceGroup<MasterProfileValues, 'workDays', Weekday>
          name="workDays"
          multiple
          label={t('profile.workDays')}
          optional={t('ui.optional')}
          options={dayOptions}
          kind="pill"
          fieldClassName="col-span-full"
        />
        <FormInput<MasterProfileValues, 'workFrom'> name="workFrom" type="time" label={t('profile.workFrom')} optional={t('ui.optional')} className="tnum" />
        <FormInput<MasterProfileValues, 'workTo'> name="workTo" type="time" label={t('profile.workTo')} optional={t('ui.optional')} className="tnum" />
        <FormInput<MasterProfileValues, 'visitFee'>
          name="visitFee"
          label={t('profile.visitFee')}
          optional={t('ui.optional')}
          hint={t('profile.visitFeeHint')}
          inputMode="numeric"
          maxLength={9}
          className="tnum"
          format={formatInteger}
          parse={parseInteger}
        />
        <FormInput<MasterProfileValues, 'warrantyMonths'>
          name="warrantyMonths"
          label={t('profile.warranty')}
          optional={t('ui.optional')}
          inputMode="numeric"
          maxLength={String(MASTER_WARRANTY_MAX).length}
          className="tnum pr-12"
          format={formatInteger}
          parse={parseInteger}
          suffix={<span className="pr-1 text-[13px] text-fg-3">{t('profile.warrantyUnit')}</span>}
        />
        <FormInput<MasterProfileValues, 'teamSize'>
          name="teamSize"
          label={t('profile.teamSize')}
          optional={t('ui.optional')}
          inputMode="numeric"
          maxLength={String(MASTER_TEAM_MAX).length}
          className="tnum"
          format={formatInteger}
          parse={parseInteger}
        />
        <FormChoiceGroup<MasterProfileValues, 'languages', SpokenLanguage>
          name="languages"
          multiple
          label={t('profile.languages')}
          optional={t('ui.optional')}
          options={languageOptions}
          kind="pill"
        />
        <FormChoiceGroup<MasterProfileValues, 'payments', PaymentMethod>
          name="payments"
          multiple
          label={t('profile.payments')}
          optional={t('ui.optional')}
          options={paymentOptions}
          kind="pill"
          fieldClassName="col-span-full"
        />
        <FormChoiceGroup<MasterProfileValues, 'terms', WorkTerm>
          name="terms"
          multiple
          label={t('profile.workTerms')}
          optional={t('ui.optional')}
          options={termOptions}
          kind="pill"
          fieldClassName="col-span-full"
        />
      </FormSection>
      <FormSection title={t('profile.works')} aside={t('common.mediaCount', { photos, videos: media.length - photos })}>
        <FormMediaField<MasterProfileValues, 'media'>
          name="media"
          layout="grid"
          max={MASTER_MEDIA_LIMIT}
          removeLabel={t('profile.removeMedia')}
          adders={[
            { label: t('profile.addPhoto'), accept: 'image/*', icon: ICONS.image },
            { label: t('profile.addVideo'), accept: 'video/*', icon: ICONS.video },
          ]}
        />
      </FormSection>
      <div className="flex flex-wrap justify-between gap-2">
        <LogoutButton className="text-sm text-fg-2" />
        <Button type="submit" size="lg" loading={pending} className="px-5">
          {t('common.save')}
        </Button>
      </div>
    </Form>
  );
}
