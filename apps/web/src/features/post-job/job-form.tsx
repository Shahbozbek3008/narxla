'use client';

import { CATEGORIES, CATEGORY_ICONS, formatPhone, type JobDetail } from '@e-master/api';
import { BlurFade, Button, Form, FormChoiceGroup, FormInput, FormTextarea, Input, notify, PathIcon, ShimmerButton } from '@e-master/ui';
import { zodResolver } from '@hookform/resolvers/zod';
import { useTranslations } from 'next-intl';
import { useMemo, useTransition } from 'react';
import { useForm, type FieldErrors } from 'react-hook-form';
import { useRouter } from '@/i18n/navigation';
import { FormLocationField } from '@/features/pick-location/form-location-field';
import { FormMediaField } from '@/features/upload-media/form-media-field';
import { createJobAction, updateJobAction } from '@/server/actions/jobs';
import { FormSection } from '@/shared/form-section';
import { ROUTES } from '@/shared/routes';
import { useErrorMessage } from '@/shared/use-error-message';
import {
  createJobSchema,
  emptyJobValues,
  JOB_ADDRESS_MAX,
  JOB_BUDGET_MAX,
  JOB_DESCRIPTION_MAX,
  JOB_MEDIA_LIMIT,
  JOB_TITLE_MAX,
  jobToValues,
  valuesToInput,
  type JobFormValues,
} from './job-form-schema';

type JobFormProps = { phone: string; job?: JobDetail };

const firstError = (errors: FieldErrors<JobFormValues>) => errors.title?.message ?? errors.location?.message ?? null;

export function JobForm({ phone, job }: JobFormProps) {
  const t = useTranslations();
  const router = useRouter();
  const errorMessage = useErrorMessage();
  const [pending, startTransition] = useTransition();
  const schema = useMemo(() => createJobSchema({ title: t('postJob.errorTitle'), pin: t('postJob.errorPin') }), [t]);
  const form = useForm<JobFormValues>({
    resolver: zodResolver(schema),
    defaultValues: job ? jobToValues(job) : emptyJobValues(),
    mode: 'onSubmit',
    reValidateMode: 'onChange',
  });
  const editing = !!job;
  const summary = firstError(form.formState.errors);

  const categoryOptions = useMemo(
    () =>
      CATEGORIES.map((category) => ({
        value: category,
        label: t(`categories.${category}`),
        icon: <PathIcon d={CATEGORY_ICONS[category]} size={15} />,
      })),
    [t],
  );

  const submit = (values: JobFormValues) =>
    startTransition(async () => {
      const input = valuesToInput(values);
      const result = job ? await updateJobAction(job.id, input) : await createJobAction(input);
      if (!result.ok) {
        notify(errorMessage(result));
        return;
      }
      notify(editing ? t('postJob.updated') : t('postJob.success'));
      router.push(ROUTES.profile);
    });

  return (
    <BlurFade className="mx-auto max-w-[720px]">
      <h1 className="m-0 font-display text-[clamp(22px,3vw,32px)] leading-[1.15] font-semibold tracking-[-0.04em]">
        {editing ? t('postJob.editTitle') : t('postJob.title')}
      </h1>
      <p className="m-0 mt-1.5 text-sm leading-normal text-fg-2 md:text-[15px]">{editing ? t('postJob.editLead') : t('postJob.lead')}</p>
      <Form form={form} onSubmit={submit} noValidate className="mt-6 flex flex-col gap-4">
        <FormSection title={t('postJob.stepCategory')}>
          <FormChoiceGroup<JobFormValues, 'category', (typeof CATEGORIES)[number]>
            name="category"
            options={categoryOptions}
            aria-label={t('postJob.stepCategory')}
          />
        </FormSection>
        <FormSection title={t('postJob.stepAbout')}>
          <FormInput<JobFormValues, 'title'>
            name="title"
            label={t('postJob.titleLabel')}
            placeholder={t('postJob.titlePlaceholder')}
            maxLength={JOB_TITLE_MAX}
            autoComplete="off"
          />
          <FormTextarea<JobFormValues, 'description'>
            name="description"
            label={t('postJob.descriptionLabel')}
            optional={t('ui.optional')}
            placeholder={t('postJob.descriptionPlaceholder')}
            maxLength={JOB_DESCRIPTION_MAX}
            rows={3}
          />
          <FormMediaField<JobFormValues, 'media'>
            name="media"
            max={JOB_MEDIA_LIMIT}
            adders={[{ label: t('postJob.addPhoto'), accept: 'image/*' }]}
            removeLabel={t('postJob.removePhoto')}
          />
        </FormSection>
        <FormSection>
          <FormLocationField<JobFormValues, 'location'> name="location" title={t('postJob.stepLocation')} />
          <FormInput<JobFormValues, 'address'>
            name="address"
            aria-label={t('postJob.addressLabel')}
            placeholder={t('postJob.addressPlaceholder')}
            hint={t('postJob.addressNote')}
            maxLength={JOB_ADDRESS_MAX}
            autoComplete="street-address"
          />
        </FormSection>
        <FormSection title={t('postJob.stepBudget')} columns>
          <FormInput<JobFormValues, 'budget'>
            name="budget"
            label={t('postJob.budgetLabel')}
            optional={t('ui.optional')}
            placeholder={t('postJob.budgetPlaceholder')}
            maxLength={JOB_BUDGET_MAX}
            autoComplete="off"
          />
          <label className="flex flex-col gap-1.5">
            <span className="text-[13px] font-medium">{t('postJob.phoneLabel')}</span>
            <Input value={formatPhone(phone)} readOnly className="tnum border-line bg-s2 text-fg-2" />
          </label>
        </FormSection>
        <div className="flex flex-wrap items-center justify-end gap-3">
          {summary && (
            <span role="alert" className="text-[13px] text-bad">
              {summary}
            </span>
          )}
          {/* Publishing is the page's one conversion goal → hero CTA; saving an edit is a routine action. */}
          {editing ? (
            <Button type="submit" variant="glow" size="lg" loading={pending} className="h-12 w-full px-[22px] md:w-auto">
              {t('postJob.saveChanges')}
            </Button>
          ) : (
            <ShimmerButton type="submit" loading={pending} className="h-12 w-full px-[22px] py-0 text-[15px] md:w-auto">
              {t('postJob.submit')}
            </ShimmerButton>
          )}
        </div>
      </Form>
    </BlurFade>
  );
}
