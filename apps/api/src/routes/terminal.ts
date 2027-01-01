import crypto from "node:crypto";
import { Hono } from "hono";
import { z } from "zod";
import {
  and,
  asc,
  db,
  eq,
  ne,
  schema,
  type TerminalCommandDbRecord,
  type TerminalGroupItemDb,
  type TerminalKeyValueRowDb,
  type TerminalLinkItemDb,
  type TerminalTimelineItemDb,
} from "@portfolio/db";
import { requireAuth, type AppVariables } from "../middleware/auth.js";

const RESERVED_COMMANDS = new Set(["help", "clear"]);

const terminalCommandPayloadSchema = z.object({
  command: z
    .string()
    .trim()
    .toLowerCase()
    .min(1)
    .max(24)
    .regex(/^[a-z0-9][a-z0-9-_]*$/)
    .refine(
      (val) => !RESERVED_COMMANDS.has(val),
      '"help" and "clear" are built-in commands',
    ),
  aliases: z
    .array(
      z
        .string()
        .trim()
        .toLowerCase()
        .regex(/^[a-z0-9][a-z0-9-_]*$/),
    )
    .default([]),
  description: z.string().trim().min(2).max(100),
  enabled: z.boolean().default(true),
  outputType: z.enum([
    "bound",
    "key-value",
    "timeline",
    "grouped-list",
    "links",
    "rich-text",
  ]),
  boundSource: z
    .enum([
      "about",
      "experience",
      "education",
      "skills",
      "projects",
      "contact",
      "cv",
    ])
    .default("about"),
  heading: z.string().trim().max(80).default(""),
  subtitle: z.string().trim().max(180).default(""),
  keyValueRows: z
    .array(
      z.object({
        key: z.string().trim(),
        value: z.string().trim(),
        href: z.string().trim().optional(),
      }),
    )
    .default([]),
  timelineItems: z
    .array(
      z.object({
        title: z.string().trim(),
        subtitle: z.string().trim(),
        period: z.string().trim(),
        meta: z.string().trim().optional(),
        bullets: z.array(z.string().trim()).default([]),
      }),
    )
    .default([]),
  groups: z
    .array(
      z.object({
        label: z.string().trim(),
        items: z.array(z.string().trim()).default([]),
      }),
    )
    .default([]),
  links: z
    .array(
      z.object({
        label: z.string().trim(),
        href: z.string().trim(),
        download: z.boolean().optional(),
      }),
    )
    .default([]),
  richTextHtml: z.string().default(""),
  sortOrder: z.number().int().optional(),
});

type ParsedTerminalPayload = z.infer<typeof terminalCommandPayloadSchema>;

function normalizeTerminalFields(data: ParsedTerminalPayload): {
  keyValueRows: TerminalKeyValueRowDb[];
  timelineItems: TerminalTimelineItemDb[];
  groups: TerminalGroupItemDb[];
  links: TerminalLinkItemDb[];
} {
  return {
    keyValueRows: (data.keyValueRows ?? []).map((row) => ({
      key: row.key ?? "",
      value: row.value ?? "",
      ...(row.href !== undefined ? { href: row.href } : {}),
    })),
    timelineItems: (data.timelineItems ?? []).map((item) => ({
      title: item.title ?? "",
      subtitle: item.subtitle ?? "",
      period: item.period ?? "",
      ...(item.meta !== undefined ? { meta: item.meta } : {}),
      bullets: item.bullets ?? [],
    })),
    groups: (data.groups ?? []).map((group) => ({
      label: group.label ?? "",
      items: group.items ?? [],
    })),
    links: (data.links ?? []).map((link) => ({
      label: link.label ?? "",
      href: link.href ?? "",
      ...(link.download !== undefined ? { download: link.download } : {}),
    })),
  };
}

function serializeCommand(row: TerminalCommandDbRecord) {
  return {
    id: row.id,
    command: row.command,
    aliases: Array.isArray(row.aliases) ? row.aliases : [],
    description: row.description,
    enabled: row.enabled,
    outputType: row.outputType,
    boundSource: row.boundSource,
    heading: row.heading,
    subtitle: row.subtitle,
    keyValueRows: Array.isArray(row.keyValueRows) ? row.keyValueRows : [],
    timelineItems: Array.isArray(row.timelineItems) ? row.timelineItems : [],
    groups: Array.isArray(row.groups) ? row.groups : [],
    links: Array.isArray(row.links) ? row.links : [],
    richTextHtml: row.richTextHtml,
    sortOrder: row.sortOrder,
    createdAt: row.createdAt.toISOString(),
    updatedAt: row.updatedAt.toISOString().slice(0, 10),
  };
}

export const terminalRoutes = new Hono<{ Variables: AppVariables }>();

terminalRoutes.use("*", requireAuth);

terminalRoutes.get("/", async (c) => {
  const rows = await db
    .select()
    .from(schema.terminalCommands)
    .orderBy(
      asc(schema.terminalCommands.sortOrder),
      asc(schema.terminalCommands.createdAt),
    );

  return c.json({ data: rows.map(serializeCommand) });
});

terminalRoutes.post("/", async (c) => {
  const body = await c.req.json();
  const result = terminalCommandPayloadSchema.safeParse(body);

  if (!result.success) {
    return c.json(
      {
        error: result.error.issues[0]?.message ?? "Invalid command payload",
        issues: result.error.issues,
      },
      400,
    );
  }

  const data = result.data;
  const [duplicate] = await db
    .select({ id: schema.terminalCommands.id })
    .from(schema.terminalCommands)
    .where(eq(schema.terminalCommands.command, data.command))
    .limit(1);

  if (duplicate) {
    return c.json({ error: `Command "$ ${data.command}" already exists` }, 409);
  }

  const normalized = normalizeTerminalFields(data);
  const now = new Date();
  const [created] = await db
    .insert(schema.terminalCommands)
    .values({
      id: crypto.randomUUID(),
      command: data.command ?? "",
      aliases: data.aliases ?? [],
      description: data.description ?? "",
      enabled: data.enabled ?? true,
      outputType: data.outputType ?? "bound",
      boundSource: data.boundSource ?? "about",
      heading: data.heading ?? "",
      subtitle: data.subtitle ?? "",
      keyValueRows: normalized.keyValueRows,
      timelineItems: normalized.timelineItems,
      groups: normalized.groups,
      links: normalized.links,
      richTextHtml: data.richTextHtml ?? "",
      sortOrder: data.sortOrder ?? 0,
      createdAt: now,
      updatedAt: now,
    })
    .returning();

  return c.json({ data: serializeCommand(created) }, 201);
});

terminalRoutes.put("/:id", async (c) => {
  const id = c.req.param("id");
  const [existing] = await db
    .select()
    .from(schema.terminalCommands)
    .where(eq(schema.terminalCommands.id, id))
    .limit(1);

  if (!existing) {
    return c.json({ error: "Command not found" }, 404);
  }

  const body = await c.req.json();
  const result = terminalCommandPayloadSchema.safeParse(body);
  if (!result.success) {
    return c.json(
      {
        error: result.error.issues[0]?.message ?? "Invalid command payload",
        issues: result.error.issues,
      },
      400,
    );
  }

  const data = result.data;
  const [duplicate] = await db
    .select({ id: schema.terminalCommands.id })
    .from(schema.terminalCommands)
    .where(
      and(
        eq(schema.terminalCommands.command, data.command),
        ne(schema.terminalCommands.id, id),
      ),
    )
    .limit(1);

  if (duplicate) {
    return c.json({ error: `Command "$ ${data.command}" already exists` }, 409);
  }

  const normalized = normalizeTerminalFields(data);
  const [updated] = await db
    .update(schema.terminalCommands)
    .set({
      command: data.command ?? existing.command,
      aliases: data.aliases ?? [],
      description: data.description ?? existing.description,
      enabled: data.enabled ?? existing.enabled,
      outputType: data.outputType ?? existing.outputType,
      boundSource: data.boundSource ?? existing.boundSource,
      heading: data.heading ?? "",
      subtitle: data.subtitle ?? "",
      keyValueRows: normalized.keyValueRows,
      timelineItems: normalized.timelineItems,
      groups: normalized.groups,
      links: normalized.links,
      richTextHtml: data.richTextHtml ?? "",
      sortOrder: data.sortOrder ?? existing.sortOrder,
      updatedAt: new Date(),
    })
    .where(eq(schema.terminalCommands.id, id))
    .returning();

  return c.json({ data: serializeCommand(updated) });
});

terminalRoutes.patch("/:id/toggle", async (c) => {
  const id = c.req.param("id");
  const [existing] = await db
    .select()
    .from(schema.terminalCommands)
    .where(eq(schema.terminalCommands.id, id))
    .limit(1);

  if (!existing) {
    return c.json({ error: "Command not found" }, 404);
  }

  const [updated] = await db
    .update(schema.terminalCommands)
    .set({
      enabled: !existing.enabled,
      updatedAt: new Date(),
    })
    .where(eq(schema.terminalCommands.id, id))
    .returning();

  return c.json({ data: serializeCommand(updated) });
});

terminalRoutes.delete("/:id", async (c) => {
  const id = c.req.param("id");
  const [deleted] = await db
    .delete(schema.terminalCommands)
    .where(eq(schema.terminalCommands.id, id))
    .returning();

  if (!deleted) {
    return c.json({ error: "Command not found" }, 404);
  }

  return c.json({ deleted: true, id: deleted.id });
});
