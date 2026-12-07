'use client';

import type { ComponentProps } from 'react';
import type { FieldPath, FieldValues } from 'react-hook-form';
import { ChoiceGroup, type ChoiceOption } from '../components/choice-group';
import { Field, type FieldChrome } from '../components/input';
import { RadioGroup, type RadioGroupProps } from '../components/radio-group';
import { ResponsiveSelect, type ResponsiveSelectProps } from '../components/responsive-select';
import { Switch } from '../components/switch';
import { useFormControl, type ControlProps } from './use-form-control';

type Decoration = FieldChrome & { fieldClassName?: string };

const controlOf = <T extends FieldValues, N extends FieldPath<T>>(props: ControlProps<T, N>): ControlProps<T, N> => ({
  name: props.name,
  control: props.control,
  rules: props.rules,
  defaultValue: props.defaultValue,
  shouldUnregister: props.shouldUnregister,
  disabled: props.disabled,
});

export type FormSelectProps<T extends FieldValues, N extends FieldPath<T>, V extends string> = ControlProps<T, N> &
  Decoration &
  Omit<ResponsiveSelectProps<V>, 'value' | 'onValueChange' | 'name' | 'disabled'> & {
    onValueChange?: (value: V) => void;
  };

export function FormSelect<T extends FieldValues, N extends FieldPath<T>, V extends string>(props: FormSelectProps<T, N, V>) {
  const { name, control, rules, defaultValue, shouldUnregister, disabled, label, optional, hint, fieldClassName, id, ref, onValueChange, onBlur, ...rest } = props;
  const { field, error, aria, ref: mergedRef } = useFormControl<T, N>(controlOf({ name, control, rules, defaultValue, shouldUnregister, disabled }), {
    id,
    ref,
    hasMessage: !!hint,
  });

  return (
    <Field label={label} optional={optional} hint={hint} error={error} controlId={aria.id} className={fieldClassName}>
      <ResponsiveSelect<V>
        {...rest}
        {...aria}
        ref={mergedRef}
        name={field.name}
        disabled={field.disabled}
        value={field.value as V}
        onValueChange={(value) => {
          field.onChange(value);
          field.onBlur();
          onValueChange?.(value);
        }}
        onBlur={(event) => {
          field.onBlur();
          onBlur?.(event);
        }}
      />
    </Field>
  );
}

export type FormRadioGroupProps<T extends FieldValues, N extends FieldPath<T>, V extends string> = ControlProps<T, N> &
  Decoration &
  Omit<RadioGroupProps<V>, 'value' | 'onValueChange' | 'name' | 'disabled' | 'defaultValue'> & {
    onValueChange?: (value: V) => void;
  };

export function FormRadioGroup<T extends FieldValues, N extends FieldPath<T>, V extends string>(props: FormRadioGroupProps<T, N, V>) {
  const { name, control, rules, defaultValue, shouldUnregister, disabled, label, optional, hint, fieldClassName, id, ref, onValueChange, onBlur, ...rest } = props;
  const { field, error, aria, ref: mergedRef } = useFormControl<T, N>(controlOf({ name, control, rules, defaultValue, shouldUnregister, disabled }), {
    id,
    ref,
    hasMessage: !!hint,
  });

  return (
    <Field group label={label} optional={optional} hint={hint} error={error} controlId={aria.id} className={fieldClassName}>
      <RadioGroup<V>
        {...rest}
        {...aria}
        ref={mergedRef}
        name={field.name}
        disabled={field.disabled}
        value={(field.value as V | null) ?? null}
        onValueChange={(value) => {
          field.onChange(value);
          onValueChange?.(value);
        }}
        onBlur={(event) => {
          field.onBlur();
          onBlur?.(event);
        }}
      />
    </Field>
  );
}

type ChoiceRest = Omit<ComponentProps<'div'>, 'onChange' | 'defaultValue'> & { kind?: 'choice' | 'compact' | 'pill' };

export type FormChoiceGroupProps<T extends FieldValues, N extends FieldPath<T>, V extends string> = ControlProps<T, N> &
  Decoration &
  ChoiceRest & {
    options: ChoiceOption<V>[];
    multiple?: boolean;
    onValueChange?: (value: V | V[]) => void;
  };

export function FormChoiceGroup<T extends FieldValues, N extends FieldPath<T>, V extends string>(props: FormChoiceGroupProps<T, N, V>) {
  const { name, control, rules, defaultValue, shouldUnregister, disabled, label, optional, hint, fieldClassName, id, ref, multiple, onValueChange, ...rest } = props;
  const { field, error, aria, ref: mergedRef } = useFormControl<T, N>(controlOf({ name, control, rules, defaultValue, shouldUnregister, disabled }), {
    id,
    ref,
    hasMessage: !!hint,
  });
  const commit = (value: V | V[]) => {
    field.onChange(value);
    field.onBlur();
    onValueChange?.(value);
  };

  return (
    <Field group label={label} optional={optional} hint={hint} error={error} controlId={aria.id} className={fieldClassName}>
      {multiple ? (
        <ChoiceGroup<V> {...rest} {...aria} ref={mergedRef} multiple disabled={field.disabled} value={(field.value as V[]) ?? []} onValueChange={commit} />
      ) : (
        <ChoiceGroup<V> {...rest} {...aria} ref={mergedRef} disabled={field.disabled} value={(field.value as V | null) ?? null} onValueChange={commit} />
      )}
    </Field>
  );
}

export type FormSwitchProps<T extends FieldValues, N extends FieldPath<T>> = ControlProps<T, N> &
  Omit<ComponentProps<typeof Switch>, 'checked' | 'defaultChecked' | 'name' | 'disabled'>;

export function FormSwitch<T extends FieldValues, N extends FieldPath<T>>(props: FormSwitchProps<T, N>) {
  const { name, control, rules, defaultValue, shouldUnregister, disabled, id, ref, onCheckedChange, onBlur, ...rest } = props;
  const { field, aria, ref: mergedRef } = useFormControl<T, N>(controlOf({ name, control, rules, defaultValue, shouldUnregister, disabled }), { id, ref });

  return (
    <Switch
      {...rest}
      {...aria}
      ref={mergedRef}
      name={field.name}
      disabled={field.disabled}
      checked={!!field.value}
      onCheckedChange={(checked) => {
        field.onChange(checked);
        onCheckedChange?.(checked);
      }}
      onBlur={(event) => {
        field.onBlur();
        onBlur?.(event);
      }}
    />
  );
}
