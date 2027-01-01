import { integer, jsonb, pgTable, text, timestamp } from "drizzle-orm/pg-core";

export const projects = pgTable("projects", {
  id: text("id").primaryKey(),
  slug: text("slug").notNull().unique(),
  title: text("title").notNull(),
  subtitle: text("subtitle").notNull(),
  description: text("description").notNull(),
  thumbnail: text("thumbnail"),
  images: jsonb("images").$type<string[]>().notNull().default([]),
  url: text("url"),
  repoUrl: text("repo_url"),
  techStack: jsonb("tech_stack").$type<string[]>().notNull().default([]),
  category: text("category").notNull().default("Web App"),
  year: text("year").notNull(),
  role: text("role").notNull(),
  readTime: text("read_time").notNull(),
  contentHtml: text("content_html").notNull(),
  sortOrder: integer("sort_order").notNull().default(0),
  createdAt: timestamp("created_at").notNull().defaultNow(),
  updatedAt: timestamp("updated_at").notNull().defaultNow(),
});

export type ProjectDbRecord = typeof projects.$inferSelect;
export type NewProjectDbRecord = typeof projects.$inferInsert;
