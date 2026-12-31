import { z } from "zod";
import { PROJECT_CATEGORIES, type ProjectCategory } from "./types";

const MAX_IMAGE_BYTES = 10 * 1024 * 1024; // 10 MB

const ALLOWED_IMAGE_MIME_TYPES = new Set([
  "image/jpeg",
  "image/png",
  "image/webp",
  "image/gif",
  "image/svg+xml",
  "image/avif",
]);

const categoryValues = PROJECT_CATEGORIES as [
  ProjectCategory,
  ...ProjectCategory[],
];

function stripHtmlText(html: string): string {
  return html
    .replace(/<[^>]+>/g, " ")
    .replace(/&nbsp;/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

const optionalHttpUrlSchema = z
  .string()
  .trim()
  .refine((val) => {
    if (!val) return true;
    try {
      const parsed = new URL(val);
      return parsed.protocol === "http:" || parsed.protocol === "https:";
    } catch {
      return false;
    }
  }, "Enter a valid URL starting with https:// or leave blank if private");

const galleryImageItemSchema = z
  .custom<string | File>()
  .superRefine((val, ctx) => {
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
          message: "Each image must be 10 MB or smaller",
        });
        return;
      }
      if (!ALLOWED_IMAGE_MIME_TYPES.has(val.type)) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          message: "Images must be JPEG, PNG, WebP, GIF, SVG, or AVIF",
        });
      }
      return;
    }

    if (typeof val !== "string" || val.trim().length === 0) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: "Invalid image value",
      });
    }
  });

export const projectFormSchema = z.object({
  title: z
    .string()
    .trim()
    .min(2, "Title must be at least 2 characters")
    .max(120, "Title must be 120 characters or fewer"),
  subtitle: z
    .string()
    .trim()
    .min(4, "Subtitle is required for the article header")
    .max(220, "Subtitle must be 220 characters or fewer"),
  description: z
    .string()
    .trim()
    .min(10, "Short description is required for cards and SEO metadata")
    .max(300, "Description must be 300 characters or fewer"),
  images: z
    .array(galleryImageItemSchema)
    .max(8, "You can attach up to 8 gallery images"),
  url: optionalHttpUrlSchema,
  repoUrl: optionalHttpUrlSchema,
  category: z.enum(categoryValues),
  year: z
    .string()
    .trim()
    .regex(/^\d{4}$/, "Enter a valid 4-digit year (e.g. 2026)"),
  role: z.string().trim().min(2, "Role is required"),
  readTime: z.string().trim().min(1, "Read time is required"),
  techStack: z
    .array(z.string().trim().min(1))
    .min(1, "Add at least one technology"),
  contentHtml: z
    .string()
    .refine(
      (html) => stripHtmlText(html).length > 0,
      "Write project content before saving",
    ),
});

export type ProjectFormValues = z.infer<typeof projectFormSchema>;

export function createProjectSlug(title: string): string {
  return title
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

export const defaultProjectFormValues: ProjectFormValues = {
  title: "",
  subtitle: "",
  description: "",
  images: [],
  url: "",
  repoUrl: "",
  category: "Web App",
  year: String(new Date().getFullYear()),
  role: "Frontend Engineer",
  readTime: "3 min read",
  techStack: [],
  contentHtml: "",
};
