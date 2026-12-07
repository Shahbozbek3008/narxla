'use client';

import { useId, useMemo, type Ref } from 'react';
import { useController, useFormContext, type FieldPath, type FieldValues, type UseControllerProps } from 'react-hook-form';
import { fieldMessageId } from '../components/input';
import { mergeRefs } from '../lib/merge-refs';

export type ControlProps<T extends FieldValues, N extends FieldPath<T>> = Omit<UseControllerProps<T, N>, 'control'> & {
  control?: UseControllerProps<T, N>['control'];
};

export function useFormControl<T extends FieldValues, N extends FieldPath<T>>(
  { name, control, rules, defaultValue, shouldUnregister, disabled }: ControlProps<T, N>,
  options: { id?: string; ref?: Ref<unknown>; hasMessage?: boolean } = {},
) {
  const context = useFormContext<T>();
  const generatedId = useId();
  const controller = useController<T, N>({ name, control: control ?? context?.control, rules, defaultValue, shouldUnregister, disabled });
  const id = options.id ?? generatedId;
  const error = controller.fieldState.error?.message;
  const fieldRef = controller.field.ref;
  const ref = useMemo(() => mergeRefs(fieldRef, options.ref), [fieldRef, options.ref]);

  return {
    ...controller,
    id,
    error,
    ref,
    aria: {
      id,
      'aria-invalid': error ? true : undefined,
      'aria-describedby': error || options.hasMessage ? fieldMessageId(id) : undefined,
    },
  };
}
