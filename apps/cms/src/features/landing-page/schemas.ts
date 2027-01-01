import { z } from "zod";
import type { ButtonVariantValue } from "@/constants/button-variants";
import type {
  EducationProgramType,
  ExperienceEmploymentType,
} from "@/constants/catalog";
import type { LucideIconKey } from "@/constants/icons";

const buttonVariantValues: [ButtonVariantValue, ...ButtonVariantValue[]] = [
  "default",
  "secondary",
  "outline",
  "ghost",
  "destructive",
];

const employmentTypeValues: [
  ExperienceEmploymentType,
  ...ExperienceEmploymentType[],
] = ["Fulltime", "Intern", "Part Time"];

const educationTypeValues: [EducationProgramType, ...EducationProgramType[]] = [
  "University",
  "Bootcamp",
  "Certification",
];

const MAX_MEDIA_BYTES = 10 * 1024 * 1024; // 10 MB

const ALLOWED_IMAGE_MIME_TYPES = new Set([
  "image/jpeg",
  "image/png",
  "image/webp",
  "image/gif",
  "image/svg+xml",
  "image/avif",
]);

const ALLOWED_PDF_MIME_TYPES = new Set(["application/pdf"]);

function mediaFieldSchema(params: {
  requiredMessage: string;
  allowedMimeTypes: Set<string>;
  typeMessage: string;
}) {
  return z.custom<string | File>().superRefine((val, ctx) => {
    if (val instanceof File) {
      if (val.size === 0) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          message: "Selected file is empty",
        });
        return;
      }
      if (val.size > MAX_MEDIA_BYTES) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          message: "File exceeds maximum size of 10 MB",
        });
        return;
      }
      if (!params.allowedMimeTypes.has(val.type)) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          message: params.typeMessage,
        });
      }
      return;
    }

    if (typeof val !== "string" || val.trim().length === 0) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: params.requiredMessage,
      });
    }
  });
}

const iconKeySchema = z
  .string()
  .min(1, "Select an icon") as z.ZodType<LucideIconKey>;

const sectionHeaderSchema = z.object({
  eyebrow: z.string().trim().min(1, "Eyebrow label is required"),
  title: z.string().trim().min(1, "Section title is required"),
  description: z.string().trim().min(1, "Section description is required"),
  meta: z.string().trim(),
});

const heroButtonSchema = z.object({
  variant: z.enum(buttonVariantValues),
  text: z.string().trim().min(1, "Button text is required"),
  icon: iconKeySchema,
  url: z.string().trim().optional(),
});

const heroMarqueeItemSchema = z.object({
  name: z.string().trim().min(1, "Brand name is required"),
  image: mediaFieldSchema({
    requiredMessage: "Logo image is required",
    allowedMimeTypes: ALLOWED_IMAGE_MIME_TYPES,
    typeMessage: "Logo must be JPEG, PNG, WebP, GIF, SVG, or AVIF",
  }),
});

const socialItemSchema = z.object({
  icon: iconKeySchema,
  url: z.string().trim().min(1, "URL is required"),
  alt: z.string().trim().min(1, "Alt label is required"),
});

const experienceItemSchema = z.object({
  company: z.string().trim().min(1, "Company name is required"),
  role: z.string().trim().min(1, "Role is required"),
  location: z.string().trim().min(1, "Location is required"),
  startDate: z.string().trim().min(1, "Start date is required"),
  endDate: z.string().trim().min(1, "End date is required"),
  type: z.enum(employmentTypeValues),
  jobdesks: z
    .array(z.string().trim().min(1, "Jobdesk item cannot be empty"))
    .min(1, "Add at least one jobdesk item"),
  techStack: z.array(z.string().trim().min(1)),
});

const educationItemSchema = z.object({
  institution: z.string().trim().min(1, "Institution name is required"),
  program: z.string().trim().min(1, "Program or major is required"),
  period: z.string().trim().min(1, "Period is required"),
  type: z.enum(educationTypeValues),
  summary: z.string().trim().min(1, "Summary is required"),
  skills: z.array(z.string().trim().min(1)),
});

const contactInfoItemSchema = z.object({
  icon: iconKeySchema,
  title: z.string().trim().min(1, "Title is required"),
  value: z.string().trim().min(1, "Display text is required"),
  url: z.string().trim().min(1, "URL is required"),
});

const footerNavItemSchema = z.object({
  href: z.string().trim().min(1, "Href is required"),
  icon: iconKeySchema,
  text: z.string().trim().min(1, "Text is required"),
});

const footerSocialItemSchema = z.object({
  title: z.string().trim().min(1, "Title is required"),
  url: z.string().trim().min(1, "URL is required"),
  icon: iconKeySchema,
});

export const landingPageSchema = z.object({
  hero: z.object({
    title: z.string().trim().min(1, "Hero title is required"),
    subtitle: z.string().trim().min(1, "Hero subtitle is required"),
    description: z.string().trim().min(1, "Hero description is required"),
    stackList: z.array(heroMarqueeItemSchema),
    buttons: z.array(heroButtonSchema).min(1, "Add at least one button"),
  }),
  about: z.object({
    sectionHeader: sectionHeaderSchema,
    title: z.string().trim().min(1, "Profile name is required"),
    description: z.string().trim().min(1, "About description is required"),
    cv: mediaFieldSchema({
      requiredMessage: "CV file is required",
      allowedMimeTypes: ALLOWED_PDF_MIME_TYPES,
      typeMessage: "CV must be a PDF document",
    }),
    button: z.object({
      text: z.string().trim().min(1, "Button text is required"),
      icon: iconKeySchema,
      variant: z.enum(buttonVariantValues),
    }),
    socials: z.array(socialItemSchema),
    image: mediaFieldSchema({
      requiredMessage: "Profile image is required",
      allowedMimeTypes: ALLOWED_IMAGE_MIME_TYPES,
      typeMessage: "Image must be JPEG, PNG, WebP, GIF, SVG, or AVIF",
    }),
  }),
  experience: z.object({
    sectionHeader: sectionHeaderSchema,
    experienceTabMeta: z
      .string()
      .trim()
      .min(1, "Experience period is required"),
    educationTabMeta: z.string().trim().min(1, "Education period is required"),
    items: z.array(experienceItemSchema).min(1, "Add at least one experience"),
    educations: z
      .array(educationItemSchema)
      .min(1, "Add at least one education"),
    skillsSet: z.array(z.string()),
    location: z.object({
      label: z.string().trim().min(1, "Location label is required"),
      region: z.string().trim().min(1, "Region is required"),
      latitude: z
        .string()
        .trim()
        .min(1, "Latitude is required")
        .refine((val) => !Number.isNaN(Number(val)), "Enter a valid number"),
      longitude: z
        .string()
        .trim()
        .min(1, "Longitude is required")
        .refine((val) => !Number.isNaN(Number(val)), "Enter a valid number"),
    }),
  }),
  featuredProject: z.object({
    sectionHeader: sectionHeaderSchema,
    actionLabel: z.string().trim().min(1, "Action link label is required"),
    actionHref: z.string().trim().min(1, "Action link URL is required"),
    projectSlugs: z
      .array(z.string())
      .min(1, "Select at least one featured project"),
  }),
  contact: z.object({
    location: z.string().trim().min(1, "Location is required"),
    title: z.string().trim().min(1, "Contact title is required"),
    description: z.string().trim().min(1, "Contact description is required"),
    information: z.array(contactInfoItemSchema),
    button1: z.object({
      text: z.string().trim().min(1, "Button text is required"),
      variant: z.enum(buttonVariantValues),
      icon: iconKeySchema,
      url: z.string().trim().min(1, "URL is required"),
    }),
    button2: z.object({
      text: z.string().trim().min(1, "Button text is required"),
      variant: z.enum(buttonVariantValues),
      icon: iconKeySchema,
      email: z
        .string()
        .trim()
        .min(1, "Email is required")
        .email("Enter a valid email address"),
    }),
  }),
  footer: z.object({
    title: z.string().trim().min(1, "Footer title is required"),
    subtitle: z.string().trim().min(1, "Footer subtitle is required"),
    navigations: z.array(footerNavItemSchema),
    socials: z.array(footerSocialItemSchema),
    information: z.array(
      z.string().trim().min(1, "Information item cannot be empty"),
    ),
  }),
});

export type LandingPageFormValues = z.infer<typeof landingPageSchema>;
