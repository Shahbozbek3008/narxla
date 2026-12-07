'use client';

import type { ComponentProps } from 'react';
import { FormProvider, type FieldValues, type SubmitErrorHandler, type SubmitHandler, type UseFormReturn } from 'react-hook-form';

type FormProps<T extends FieldValues> = Omit<ComponentProps<'form'>, 'onSubmit' | 'onInvalid'> & {
  form: UseFormReturn<T>;
  onSubmit: SubmitHandler<T>;
  onInvalid?: SubmitErrorHandler<T>;
};

export function Form<T extends FieldValues>({ form, onSubmit, onInvalid, noValidate = true, children, ...props }: FormProps<T>) {
  return (
    <FormProvider {...form}>
      <form noValidate={noValidate} onSubmit={form.handleSubmit(onSubmit, onInvalid)} {...props}>
        {children}
      </form>
    </FormProvider>
  );
}
