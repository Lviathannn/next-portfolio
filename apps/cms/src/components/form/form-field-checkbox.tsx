import { useId } from "react";
import { cn } from "@/lib/utils";
import { useFormField } from "./use-form-field";

export type FormFieldCheckboxProps = {
  name: string;
  label: string;
  description?: string;
  disabled?: boolean;
  className?: string;
};

export function FormFieldCheckbox({
  name,
  label,
  description,
  disabled,
  className,
}: FormFieldCheckboxProps) {
  const generatedId = useId();
  const fieldId = `${name}-${generatedId}`;
  const errorId = `${fieldId}-error`;

  const { formik, value, error, isSubmitting } = useFormField<boolean>(
    name,
    "FormFieldCheckbox",
  );

  return (
    <div className={cn("space-y-1.5", className)}>
      <label
        htmlFor={fieldId}
        className="flex cursor-pointer items-start gap-2.5 select-none"
      >
        <input
          id={fieldId}
          type="checkbox"
          name={name}
          checked={Boolean(value)}
          disabled={disabled ?? isSubmitting}
          onChange={(e) => {
            void formik.setFieldValue(name, e.target.checked);
          }}
          onBlur={() => {
            void formik.setFieldTouched(name, true);
          }}
          aria-invalid={Boolean(error)}
          aria-describedby={error ? errorId : undefined}
          className="accent-primary border-input bg-background mt-0.5 h-4 w-4 cursor-pointer rounded border disabled:cursor-not-allowed disabled:opacity-50"
        />
        <span className="space-y-0.5">
          <span className="text-muted-foreground block text-sm">{label}</span>
          {description && (
            <span className="text-muted-foreground/80 block text-xs">
              {description}
            </span>
          )}
        </span>
      </label>

      {error && (
        <p id={errorId} role="alert" className="text-destructive text-xs">
          {error}
        </p>
      )}
    </div>
  );
}
