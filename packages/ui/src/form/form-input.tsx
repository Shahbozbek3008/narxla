"use client";

import { X } from "lucide-react";
import type { ComponentProps, ReactNode } from "react";
import type { FieldPath, FieldValues } from "react-hook-form";
import { Field, Input, Textarea, type FieldChrome } from "../components/input";
import { cn } from "../lib/cn";
import { useUiText } from "../lib/ui-text";
import { useFormControl, type ControlProps } from "./use-form-control";

type Transform = {
  format?: (value: unknown) => string;
  parse?: (raw: string) => unknown;
};

type Decoration = FieldChrome & { fieldClassName?: string };

const display = (value: unknown, format?: Transform["format"]) =>
  format ? format(value) : value == null ? "" : String(value);

export type FormInputProps<
  T extends FieldValues,
  N extends FieldPath<T>,
> = ControlProps<T, N> &
  Decoration &
  Transform &
  Omit<
    ComponentProps<"input">,
    "name" | "value" | "defaultValue" | "disabled" | "prefix"
  > & {
    prefix?: ReactNode;
    suffix?: ReactNode;
    clearable?: boolean;
  };

export function FormInput<T extends FieldValues, N extends FieldPath<T>>({
  name,
  control,
  rules,
  defaultValue,
  shouldUnregister,
  disabled,
  label,
  optional,
  hint,
  fieldClassName,
  format,
  parse,
  prefix,
  suffix,
  clearable = false,
  id,
  ref,
  onChange,
  onBlur,
  ...props
}: FormInputProps<T, N>) {
  const {
    field,
    error,
    aria,
    ref: mergedRef,
  } = useFormControl<T, N>(
    { name, control, rules, defaultValue, shouldUnregister, disabled },
    { id, ref, hasMessage: !!hint },
  );

  const text = useUiText();
  const showClear = clearable && !field.disabled && display(field.value, format) !== "";
  const clearButton = showClear && (
    <button
      type="button"
      aria-label={text.clear}
      onClick={() => {
        field.onChange(parse ? parse("") : "");
        document.getElementById(aria.id)?.focus();
      }}
      className="grid size-7 animate-pop-in place-items-center rounded-md text-fg-3 transition-[background-color,color,scale] hover:bg-s3 hover:text-fg active:scale-90"
    >
      <X size={15} strokeWidth={1.75} />
    </button>
  );

  const input = (
    <Input
      {...props}
      {...aria}
      ref={mergedRef}
      name={field.name}
      disabled={field.disabled}
      value={display(field.value, format)}
      onChange={(event) => {
        field.onChange(parse ? parse(event.target.value) : event.target.value);
        onChange?.(event);
      }}
      onBlur={(event) => {
        field.onBlur();
        onBlur?.(event);
      }}
    />
  );

  return (
    <Field
      label={label}
      optional={optional}
      hint={hint}
      error={error}
      controlId={aria.id}
      className={fieldClassName}
    >
      {prefix || suffix || clearable ? (
        <span className="relative block">
          {prefix && (
            <span data-input-affix className="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 text-sm text-fg-2 md:text-[15px]">
              {prefix}
            </span>
          )}
          {input}
          {(suffix || clearButton) && (
            <span
              className={cn(
                "absolute top-1.5 right-1.5 bottom-1.5 flex items-center gap-1",
              )}
            >
              {clearButton}
              {suffix}
            </span>
          )}
        </span>
      ) : (
        input
      )}
    </Field>
  );
}

export type FormTextareaProps<
  T extends FieldValues,
  N extends FieldPath<T>,
> = ControlProps<T, N> &
  Decoration &
  Omit<
    ComponentProps<"textarea">,
    "name" | "value" | "defaultValue" | "disabled"
  >;

export function FormTextarea<T extends FieldValues, N extends FieldPath<T>>({
  name,
  control,
  rules,
  defaultValue,
  shouldUnregister,
  disabled,
  label,
  optional,
  hint,
  fieldClassName,
  id,
  ref,
  onChange,
  onBlur,
  ...props
}: FormTextareaProps<T, N>) {
  const {
    field,
    error,
    aria,
    ref: mergedRef,
  } = useFormControl<T, N>(
    { name, control, rules, defaultValue, shouldUnregister, disabled },
    { id, ref, hasMessage: !!hint },
  );

  return (
    <Field
      label={label}
      optional={optional}
      hint={hint}
      error={error}
      controlId={aria.id}
      className={fieldClassName}
    >
      <Textarea
        {...props}
        {...aria}
        ref={mergedRef}
        name={field.name}
        disabled={field.disabled}
        value={display(field.value)}
        onChange={(event) => {
          field.onChange(event.target.value);
          onChange?.(event);
        }}
        onBlur={(event) => {
          field.onBlur();
          onBlur?.(event);
        }}
      />
    </Field>
  );
}
