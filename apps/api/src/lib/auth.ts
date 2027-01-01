import { betterAuth } from "better-auth";
import { drizzleAdapter } from "better-auth/adapters/drizzle";
import { emailOTP } from "better-auth/plugins/email-otp";
import { db, schema } from "@portfolio/db";
import { env } from "../env.js";
import { sendPasswordResetOtpEmail } from "./mail.js";

const OTP_EXPIRES_IN_SECONDS = 5 * 60;

const trustedOrigins = env.CORS_ORIGIN.split(",")
  .map((origin) => origin.trim())
  .filter(Boolean);

export const auth = betterAuth({
  baseURL: env.BETTER_AUTH_URL,
  secret: env.BETTER_AUTH_SECRET,
  database: drizzleAdapter(db, {
    provider: "pg",
    schema,
  }),
  emailAndPassword: {
    enabled: true,
    disableSignUp: true,
  },
  session: {
    cookieCache: {
      enabled: true,
      maxAge: 5 * 60,
    },
  },
  trustedOrigins,
  plugins: [
    emailOTP({
      otpLength: 6,
      expiresIn: OTP_EXPIRES_IN_SECONDS,
      allowedAttempts: 5,
      disableSignUp: true,
      storeOTP: "hashed",
      async sendVerificationOTP({ email, otp, type }) {
        if (type === "forget-password") {
          await sendPasswordResetOtpEmail({
            to: email,
            otp,
            expiresInMinutes: Math.round(OTP_EXPIRES_IN_SECONDS / 60),
          });
        }
      },
    }),
  ],
});

export type AuthInstance = typeof auth;
export type AuthSession = AuthInstance["$Infer"]["Session"];
