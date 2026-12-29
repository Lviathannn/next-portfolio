import { useId, type ComponentProps, type ReactNode } from "react";
import { cn } from "@/lib/utils";
import { FormFieldWrapper } from "./form-field-wrapper";
import { useFormField } from "./use-form-field";

export type FormFieldTextareaProps = Omit<
  ComponentProps<"textarea">,
  "name" | "value" | "defaultValue"
> & {
  name: string;
  label?: string;
  labelRight?: ReactNode;
  description?: string;
  containerClassName?: string;
};

export function FormFieldTextarea({
  name,
  label,
  labelRight,
  description,
  containerClassName,
  className,
  id,
  disabled,
  rows = 4,
  onChange,
  onBlur,
  ...props
}: FormFieldTextareaProps) {
  const generatedId = useId();
  const fieldId = id ?? `${name}-${generatedId}`;
  const errorId = `${fieldId}-error`;

  const { formik, value, error, isSubmitting } = useFormField<string>(
    name,
    "FormFieldTextarea",
  );

  return (
    <FormFieldWrapper
      id={fieldId}
      label={label}
      labelRight={labelRight}
      description={description}
      error={error}
      errorId={errorId}
      className={containerClassName}
    >
      <textarea
        id={fieldId}
        name={name}
        rows={rows}
        value={value ?? ""}
        disabled={disabled ?? isSubmitting}
        onChange={(e) => {
          formik.handleChange(e);
          onChange?.(e);
        }}
        onBlur={(e) => {
          formik.handleBlur(e);
          onBlur?.(e);
        }}
        aria-invalid={Boolean(error)}
        aria-describedby={error ? errorId : undefined}
        className={cn(
          "text-foreground placeholder:text-muted-foreground/65 focus-visible:border-primary focus-visible:ring-ring/25 aria-[invalid=true]:border-destructive aria-[invalid=true]:focus-visible:ring-destructive/30 flex min-h-24 w-full rounded-lg border border-white/14 bg-[#0b0d12] px-3.5 py-2.5 text-sm leading-relaxed transition-[border-color,background-color] duration-150 hover:border-white/24 focus-visible:ring-2 focus-visible:outline-none disabled:cursor-not-allowed disabled:resize-none disabled:border-white/[0.06] disabled:bg-white/[0.025] disabled:text-slate-300/80 disabled:select-none disabled:hover:border-white/[0.06]",
          className,
        )}
        {...props}
      />
    </FormFieldWrapper>
  );
}
