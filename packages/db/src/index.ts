import { drizzle } from "drizzle-orm/node-postgres";
import { Pool } from "pg";
import * as schema from "./schema";

export function createDb(connectionString = process.env.DATABASE_URL) {
  const pool = new Pool({
    connectionString,
  });

  return drizzle(pool, { schema });
}

export const db = createDb();
export type Database = typeof db;

export * from "drizzle-orm";
export * as schema from "./schema";
export type {
  LandingPageRecord,
  MediaRecord,
  NewLandingPageRecord,
  NewMediaRecord,
} from "./schema";
