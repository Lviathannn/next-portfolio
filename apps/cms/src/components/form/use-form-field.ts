import { getIn, useFormikContext } from "formik";

export function useFormField<TValue = string>(
  name: string,
  componentName: string,
) {
  const formik = useFormikContext<Record<string, unknown>>();

  if (!formik) {
    throw new Error(`${componentName} must be used within a <Formik> context.`);
  }

  const value = getIn(formik.values, name) as TValue;
  const rawError = getIn(formik.errors, name);
  const touched = Boolean(getIn(formik.touched, name));
  const error = touched && typeof rawError === "string" ? rawError : undefined;

  return {
    formik,
    value,
    error,
    touched,
    isSubmitting: formik.isSubmitting,
  };
}
