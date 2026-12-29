import { integer, pgTable, text, timestamp } from "drizzle-orm/pg-core";

export const media = pgTable("media", {
  id: text("id").primaryKey(),
  publicId: text("public_id").notNull().unique(),
  url: text("url").notNull(),
  filename: text("filename").notNull(),
  folder: text("folder").notNull().default("portfolio-cms"),
  resourceType: text("resource_type").notNull().default("image"),
  format: text("format"),
  bytes: integer("bytes").notNull().default(0),
  width: integer("width"),
  height: integer("height"),
  alt: text("alt"),
  createdAt: timestamp("created_at").notNull().defaultNow(),
  updatedAt: timestamp("updated_at").notNull().defaultNow(),
});

export type MediaRecord = typeof media.$inferSelect;
export type NewMediaRecord = typeof media.$inferInsert;
