import "dotenv/config";
import { betterAuth } from "better-auth";
import { drizzleAdapter } from "better-auth/adapters/drizzle";
import { db, schema } from "@portfolio/db";
import { env } from "../env.js";

async function seedAdmin() {
  const existingUsers = await db.select().from(schema.user).limit(1);

  if (existingUsers.length > 0) {
    console.log(
      `Admin account already exists (${existingUsers[0].email}). Skipping seed because this CMS allows only 1 account.`,
    );
    process.exit(0);
  }

  const name = env.ADMIN_NAME ?? "Muhammad Asrul";
  const email = env.ADMIN_EMAIL;
  const password = env.ADMIN_PASSWORD;

  if (!email || !password) {
    console.error(
      "Missing ADMIN_EMAIL or ADMIN_PASSWORD (min 8 chars) in apps/api/.env.",
    );
    process.exit(1);
  }

  const bootstrapAuth = betterAuth({
    baseURL: env.BETTER_AUTH_URL,
    secret: env.BETTER_AUTH_SECRET,
    database: drizzleAdapter(db, {
      provider: "pg",
      schema,
    }),
    emailAndPassword: {
      enabled: true,
      disableSignUp: false,
    },
  });

  await bootstrapAuth.api.signUpEmail({
    body: {
      name,
      email,
      password,
    },
  });

  console.log(`Seeded single admin account: ${email}`);
  process.exit(0);
}

seedAdmin().catch((err) => {
  console.error("Failed to seed admin account:", err);
  process.exit(1);
});
