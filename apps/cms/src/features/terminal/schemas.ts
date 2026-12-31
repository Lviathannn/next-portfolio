import { z } from "zod";
import type { TerminalBoundSource, TerminalOutputType } from "./types";

const RESERVED_COMMANDS = new Set(["help", "clear"]);

const outputTypes: [TerminalOutputType, ...TerminalOutputType[]] = [
  "bound",
  "key-value",
  "timeline",
  "grouped-list",
  "links",
  "rich-text",
];

const boundSources: [TerminalBoundSource, ...TerminalBoundSource[]] = [
  "about",
  "experience",
  "education",
  "skills",
  "projects",
  "contact",
  "cv",
];

function stripHtmlText(html: string): string {
  return html
    .replace(/<[^>]+>/g, " ")
    .replace(/&nbsp;/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

const keyValueRowSchema = z.object({
  key: z.string().trim(),
  value: z.string().trim(),
  href: z.string().trim().optional(),
});

const timelineItemSchema = z.object({
  title: z.string().trim(),
  subtitle: z.string().trim(),
  period: z.string().trim(),
  meta: z.string().trim().optional(),
  bullets: z.array(z.string().trim()),
});

const groupItemSchema = z.object({
  label: z.string().trim(),
  items: z.array(z.string().trim()),
});

const linkItemSchema = z.object({
  label: z.string().trim(),
  href: z.string().trim(),
  download: z.boolean().optional(),
});

export const terminalCommandSchema = z
  .object({
    command: z
      .string()
      .trim()
      .toLowerCase()
      .min(1, "Command name is required")
      .max(24, "Command must be 24 characters or fewer")
      .regex(
        /^[a-z0-9][a-z0-9-_]*$/,
        "Use lowercase letters, numbers, hyphens, or underscores only",
      )
      .refine(
        (val) => !RESERVED_COMMANDS.has(val),
        '"help" and "clear" are built-in commands',
      ),
    aliases: z.array(
      z
        .string()
        .trim()
        .toLowerCase()
        .regex(/^[a-z0-9][a-z0-9-_]*$/, "Aliases must be lowercase slugs"),
    ),
    description: z
      .string()
      .trim()
      .min(2, "Short description is required for help output")
      .max(100, "Description must be 100 characters or fewer"),
    enabled: z.boolean(),
    outputType: z.enum(outputTypes),
    boundSource: z.enum(boundSources),
    heading: z.string().trim().max(80, "Heading is too long"),
    subtitle: z.string().trim().max(180, "Subtitle is too long"),
    keyValueRows: z.array(keyValueRowSchema),
    timelineItems: z.array(timelineItemSchema),
    groups: z.array(groupItemSchema),
    links: z.array(linkItemSchema),
    richTextHtml: z.string(),
  })
  .superRefine((data, ctx) => {
    if (data.outputType === "key-value") {
      if (data.keyValueRows.length === 0) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ["keyValueRows"],
          message: "Add at least one key-value row",
        });
      }
      data.keyValueRows.forEach((row, index) => {
        if (!row.key) {
          ctx.addIssue({
            code: z.ZodIssueCode.custom,
            path: ["keyValueRows", index, "key"],
            message: "Key is required",
          });
        }
        if (!row.value) {
          ctx.addIssue({
            code: z.ZodIssueCode.custom,
            path: ["keyValueRows", index, "value"],
            message: "Value is required",
          });
        }
      });
    }

    if (data.outputType === "timeline") {
      if (data.timelineItems.length === 0) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ["timelineItems"],
          message: "Add at least one timeline entry",
        });
      }
      data.timelineItems.forEach((item, index) => {
        if (!item.title) {
          ctx.addIssue({
            code: z.ZodIssueCode.custom,
            path: ["timelineItems", index, "title"],
            message: "Title is required",
          });
        }
        if (!item.period) {
          ctx.addIssue({
            code: z.ZodIssueCode.custom,
            path: ["timelineItems", index, "period"],
            message: "Period is required",
          });
        }
      });
    }

    if (data.outputType === "grouped-list") {
      if (data.groups.length === 0) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ["groups"],
          message: "Add at least one group",
        });
      }
      data.groups.forEach((group, index) => {
        if (!group.label) {
          ctx.addIssue({
            code: z.ZodIssueCode.custom,
            path: ["groups", index, "label"],
            message: "Group label is required",
          });
        }
        if (group.items.length === 0) {
          ctx.addIssue({
            code: z.ZodIssueCode.custom,
            path: ["groups", index, "items"],
            message: "Add at least one item",
          });
        }
      });
    }

    if (data.outputType === "links") {
      if (data.links.length === 0) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ["links"],
          message: "Add at least one link",
        });
      }
      data.links.forEach((link, index) => {
        if (!link.label) {
          ctx.addIssue({
            code: z.ZodIssueCode.custom,
            path: ["links", index, "label"],
            message: "Label is required",
          });
        }
        if (!link.href) {
          ctx.addIssue({
            code: z.ZodIssueCode.custom,
            path: ["links", index, "href"],
            message: "URL is required",
          });
        }
      });
    }

    if (data.outputType === "rich-text") {
      if (stripHtmlText(data.richTextHtml).length === 0) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ["richTextHtml"],
          message: "Write output content for this command",
        });
      }
    }
  });

export type TerminalCommandFormValues = z.infer<typeof terminalCommandSchema>;

export const defaultTerminalCommandValues: TerminalCommandFormValues = {
  command: "",
  aliases: [],
  description: "",
  enabled: true,
  outputType: "key-value",
  boundSource: "about",
  heading: "",
  subtitle: "",
  keyValueRows: [{ key: "key", value: "value", href: "" }],
  timelineItems: [
    { title: "", subtitle: "", period: "", meta: "", bullets: [] },
  ],
  groups: [{ label: "", items: [] }],
  links: [{ label: "", href: "", download: false }],
  richTextHtml: "",
};
