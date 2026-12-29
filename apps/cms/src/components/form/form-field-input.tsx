import { useId, type ComponentProps, type ReactNode } from "react";
import { Input } from "@/components/ui/input";
import { FormFieldWrapper } from "./form-field-wrapper";
import { useFormField } from "./use-form-field";

export type FormFieldInputProps = Omit<
  ComponentProps<typeof Input>,
  "name" | "value" | "defaultValue"
> & {
  name: string;
  label?: string;
  labelRight?: ReactNode;
  description?: string;
  containerClassName?: string;
};

export function FormFieldInput({
  name,
  label,
  labelRight,
  description,
  containerClassName,
  id,
  disabled,
  onChange,
  onBlur,
  ...props
}: FormFieldInputProps) {
  const generatedId = useId();
  const fieldId = id ?? `${name}-${generatedId}`;
  const errorId = `${fieldId}-error`;

  const { formik, value, error, isSubmitting } = useFormField<string>(
    name,
    "FormFieldInput",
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
      <Input
        id={fieldId}
        name={name}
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
        {...props}
      />
    </FormFieldWrapper>
  );
}
