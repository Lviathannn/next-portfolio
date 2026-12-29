import { z } from "zod";
import { SKILL_TYPES, type SkillType } from "./types";

const MAX_IMAGE_BYTES = 10 * 1024 * 1024; // 10 MB

const ALLOWED_IMAGE_MIME_TYPES = new Set([
  "image/jpeg",
  "image/png",
  "image/webp",
  "image/gif",
  "image/svg+xml",
  "image/avif",
]);

const skillTypeValues = SKILL_TYPES as [SkillType, ...SkillType[]];

const skillImageSchema = z.custom<string | File>().superRefine((val, ctx) => {
  if (val instanceof File) {
    if (val.size === 0) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: "Selected image file is empty",
      });
      return;
    }
    if (val.size > MAX_IMAGE_BYTES) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: "Image exceeds maximum size of 10 MB",
      });
      return;
    }
    if (!ALLOWED_IMAGE_MIME_TYPES.has(val.type)) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: "Image must be PNG, SVG, WebP, JPG, GIF, or AVIF",
      });
    }
    return;
  }

  if (typeof val !== "string" || val.trim().length === 0) {
    ctx.addIssue({
      code: z.ZodIssueCode.custom,
      message: "Skill icon image is required",
    });
  }
});

export const skillFormSchema = z.object({
  name: z
    .string()
    .trim()
    .min(1, "Skill name is required")
    .max(60, "Skill name must be 60 characters or fewer"),
  type: z.enum(skillTypeValues),
  image: skillImageSchema,
});

export type SkillFormValues = z.infer<typeof skillFormSchema>;

export const defaultSkillFormValues: SkillFormValues = {
  name: "",
  type: "Language",
  image: "",
};
