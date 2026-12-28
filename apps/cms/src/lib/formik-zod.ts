import type { FormikErrors } from "formik";
import type { ZodType } from "zod";

/**
 * Converts a Zod schema into a Formik `validate` function.
 * Usage: `<Formik validate={validateWithZod(schema)} ... />`
 */
export function validateWithZod<TValues extends Record<string, unknown>>(
  schema: ZodType<TValues>,
) {
  return (values: TValues): FormikErrors<TValues> => {
    const result = schema.safeParse(values);
    if (result.success) {
      return {};
    }

    const errors: Record<string, string> = {};
    for (const issue of result.error.issues) {
      const path = issue.path.join(".");
      if (path && !errors[path]) {
        errors[path] = issue.message;
      }
    }

    return errors as FormikErrors<TValues>;
  };
}
