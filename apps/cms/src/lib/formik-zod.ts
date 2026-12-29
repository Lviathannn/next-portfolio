import { getIn, setIn, type FormikErrors } from "formik";
import type { ZodType } from "zod";

/**
 * Converts a Zod schema into a Formik `validate` function supporting both flat
 * and nested object/array field paths.
 */
export function validateWithZod<TValues extends Record<string, unknown>>(
  schema: ZodType<TValues>,
) {
  return (values: TValues): FormikErrors<TValues> => {
    const result = schema.safeParse(values);
    if (result.success) {
      return {};
    }

    let errors: Record<string, unknown> = {};
    for (const issue of result.error.issues) {
      const path = issue.path.join(".");
      if (path && getIn(errors, path) === undefined) {
        errors = setIn(errors, path, issue.message);
      }
    }

    return errors as FormikErrors<TValues>;
  };
}
