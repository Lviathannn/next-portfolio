import { jsonb, pgTable, text, timestamp } from "drizzle-orm/pg-core";

export const landingPage = pgTable("landing_page", {
  id: text("id").primaryKey().default("default"),
  content: jsonb("content").$type<Record<string, unknown>>().notNull(),
  updatedAt: timestamp("updated_at").notNull().defaultNow(),
});

export type LandingPageRecord = typeof landingPage.$inferSelect;
export type NewLandingPageRecord = typeof landingPage.$inferInsert;
