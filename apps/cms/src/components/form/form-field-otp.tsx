import { useId } from "react";
import { OtpInput } from "@/features/auth/components/OtpInput";
import { FormFieldWrapper } from "./form-field-wrapper";
import { useFormField } from "./use-form-field";

export type FormFieldOtpProps = {
  name: string;
  label?: string;
  description?: string;
  length?: number;
  disabled?: boolean;
  containerClassName?: string;
  onComplete?: (otp: string) => void;
};

export function FormFieldOtp({
  name,
  label,
  description,
  length = 6,
  disabled,
  containerClassName,
  onComplete,
}: FormFieldOtpProps) {
  const generatedId = useId();
  const fieldId = `${name}-${generatedId}`;
  const errorId = `${fieldId}-error`;

  const { formik, value, error, isSubmitting } = useFormField<string>(
    name,
    "FormFieldOtp",
  );

  return (
    <FormFieldWrapper
      id={fieldId}
      label={label}
      description={description}
      error={error}
      errorId={errorId}
      className={containerClassName}
    >
      <OtpInput
        value={value ?? ""}
        length={length}
        disabled={disabled ?? isSubmitting}
        invalid={Boolean(error)}
        onChange={(nextValue) => {
          void formik.setFieldValue(name, nextValue);
          if (
            onComplete &&
            nextValue.length === length &&
            nextValue !== (value ?? "")
          ) {
            void formik.setFieldTouched(name, true, false);
            onComplete(nextValue);
          }
        }}
        onBlur={() => {
          void formik.setFieldTouched(name, true);
        }}
      />
    </FormFieldWrapper>
  );
}
