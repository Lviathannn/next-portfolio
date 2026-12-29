import { useId, useState, type ComponentProps, type ReactNode } from "react";
import { Eye, EyeOff } from "lucide-react";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";
import { FormFieldWrapper } from "./form-field-wrapper";
import { useFormField } from "./use-form-field";

export type FormFieldPasswordProps = Omit<
  ComponentProps<typeof Input>,
  "name" | "type" | "value" | "defaultValue"
> & {
  name: string;
  label?: string;
  labelRight?: ReactNode;
  description?: string;
  containerClassName?: string;
};

export function FormFieldPassword({
  name,
  label,
  labelRight,
  description,
  containerClassName,
  className,
  id,
  disabled,
  onChange,
  onBlur,
  ...props
}: FormFieldPasswordProps) {
  const [visible, setVisible] = useState(false);
  const generatedId = useId();
  const fieldId = id ?? `${name}-${generatedId}`;
  const errorId = `${fieldId}-error`;

  const { formik, value, error, isSubmitting } = useFormField<string>(
    name,
    "FormFieldPassword",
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
      <div className="relative">
        <Input
          id={fieldId}
          name={name}
          type={visible ? "text" : "password"}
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
          className={cn("pr-10", className)}
          {...props}
        />
        <button
          type="button"
          onClick={() => setVisible((prev) => !prev)}
          aria-label={visible ? "Hide password" : "Show password"}
          className="text-muted-foreground hover:text-foreground focus-visible:ring-ring absolute top-1/2 right-2.5 flex size-7 -translate-y-1/2 cursor-pointer items-center justify-center rounded-md transition-colors duration-150 focus-visible:ring-2 focus-visible:outline-none"
        >
          {visible ? (
            <EyeOff size={16} strokeWidth={1.5} />
          ) : (
            <Eye size={16} strokeWidth={1.5} />
          )}
        </button>
      </div>
    </FormFieldWrapper>
  );
}
