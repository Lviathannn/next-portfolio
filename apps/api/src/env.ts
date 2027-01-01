import { z } from "zod";

const booleanStringSchema = z
  .union([z.boolean(), z.string()])
  .default(true)
  .transform((val) => {
    if (typeof val === "boolean") return val;
    return val.trim().toLowerCase() !== "false";
  });

const envSchema = z.object({
  NODE_ENV: z
    .enum(["development", "test", "production"])
    .default("development"),
  PORT: z.coerce.number().int().positive().default(4000),
  DATABASE_URL: z
    .string()
    .min(1)
    .default("postgresql://postgres:postgres@localhost:5432/portfolio_cms"),
  BETTER_AUTH_SECRET: z
    .string()
    .min(1)
    .default("replace-with-openssl-rand-base64-32"),
  BETTER_AUTH_URL: z.string().url().default("http://localhost:4000"),
  CORS_ORIGIN: z
    .string()
    .default("http://localhost:5173,http://localhost:3000"),
  RESEND_API_KEY: z.string().optional(),
  RESEND_FROM_EMAIL: z
    .string()
    .min(1)
    .default("Asrul CMS <onboarding@resend.dev>"),
  S3_ENDPOINT: z.string().optional(),
  S3_REGION: z.string().min(1).default("us-east-1"),
  S3_ACCESS_KEY_ID: z.string().optional(),
  S3_SECRET_ACCESS_KEY: z.string().optional(),
  S3_BUCKET: z.string().optional(),
  S3_PUBLIC_URL: z.string().optional(),
  S3_FORCE_PATH_STYLE: booleanStringSchema,
  S3_PREFIX: z.string().default(""),
  ADMIN_NAME: z.string().optional(),
  ADMIN_EMAIL: z.string().email().optional(),
  ADMIN_PASSWORD: z.string().min(8).optional(),
});

export const env = envSchema.parse(process.env);
