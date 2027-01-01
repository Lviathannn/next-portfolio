import {
  boolean,
  integer,
  jsonb,
  pgTable,
  text,
  timestamp,
} from "drizzle-orm/pg-core";

export type TerminalKeyValueRowDb = {
  key: string;
  value: string;
  href?: string;
};

export type TerminalTimelineItemDb = {
  title: string;
  subtitle: string;
  period: string;
  meta?: string;
  bullets: string[];
};

export type TerminalGroupItemDb = {
  label: string;
  items: string[];
};

export type TerminalLinkItemDb = {
  label: string;
  href: string;
  download?: boolean;
};

export const terminalCommands = pgTable("terminal_commands", {
  id: text("id").primaryKey(),
  command: text("command").notNull().unique(),
  aliases: jsonb("aliases").$type<string[]>().notNull().default([]),
  description: text("description").notNull(),
  enabled: boolean("enabled").notNull().default(true),
  outputType: text("output_type").notNull().default("key-value"),
  boundSource: text("bound_source").notNull().default("about"),
  heading: text("heading").notNull().default(""),
  subtitle: text("subtitle").notNull().default(""),
  keyValueRows: jsonb("key_value_rows")
    .$type<TerminalKeyValueRowDb[]>()
    .notNull()
    .default([]),
  timelineItems: jsonb("timeline_items")
    .$type<TerminalTimelineItemDb[]>()
    .notNull()
    .default([]),
  groups: jsonb("groups").$type<TerminalGroupItemDb[]>().notNull().default([]),
  links: jsonb("links").$type<TerminalLinkItemDb[]>().notNull().default([]),
  richTextHtml: text("rich_text_html").notNull().default(""),
  sortOrder: integer("sort_order").notNull().default(0),
  createdAt: timestamp("created_at").notNull().defaultNow(),
  updatedAt: timestamp("updated_at").notNull().defaultNow(),
});

export type TerminalCommandDbRecord = typeof terminalCommands.$inferSelect;
export type NewTerminalCommandDbRecord = typeof terminalCommands.$inferInsert;
