import { Resend } from "resend";
import { env } from "../env.js";

const resend = env.RESEND_API_KEY ? new Resend(env.RESEND_API_KEY) : null;

type SendPasswordResetOtpParams = {
  to: string;
  otp: string;
  expiresInMinutes: number;
};

export async function sendPasswordResetOtpEmail({
  to,
  otp,
  expiresInMinutes,
}: SendPasswordResetOtpParams): Promise<void> {
  if (!resend) {
    if (env.NODE_ENV !== "production") {
      console.warn(
        `[mail] RESEND_API_KEY is not set. Dev OTP for ${to}: ${otp} (expires in ${expiresInMinutes}m)`,
      );
      return;
    }

    throw new Error(
      "RESEND_API_KEY is required to send password reset OTP emails.",
    );
  }

  const { error } = await resend.emails.send({
    from: env.RESEND_FROM_EMAIL,
    to,
    subject: `${otp} is your Asrul CMS password reset code`,
    text: [
      "Asrul CMS — Password Reset",
      "",
      `Your one-time verification code is: ${otp}`,
      "",
      `This code expires in ${expiresInMinutes} minutes. If you did not request a password reset, you can safely ignore this email.`,
    ].join("\n"),
    html: `
      <div style="background-color:#0c0d11;padding:40px 24px;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,sans-serif;color:#f8fafc;">
        <div style="max-width:480px;margin:0 auto;background-color:#12141b;border:1px solid rgba(255,255,255,0.1);border-radius:16px;padding:32px;">
          <p style="margin:0 0 24px;font-size:18px;font-weight:600;letter-spacing:-0.02em;color:#ffffff;">
            Asrul<span style="color:#2dd4bf;">.()</span>
            <span style="margin-left:8px;font-size:12px;font-weight:400;color:#94a3b8;">CMS</span>
          </p>
          <h1 style="margin:0 0 8px;font-size:20px;font-weight:500;color:#ffffff;">
            Reset your password
          </h1>
          <p style="margin:0 0 24px;font-size:14px;line-height:1.6;color:#cbd5e1;">
            Use the verification code below to complete your password reset. The code is valid for ${expiresInMinutes} minutes.
          </p>
          <div style="margin:0 0 24px;padding:18px 20px;background-color:#0c0d11;border:1px solid rgba(45,212,191,0.28);border-radius:12px;text-align:center;">
            <span style="font-family:ui-monospace,SFMono-Regular,Menlo,monospace;font-size:32px;font-weight:600;letter-spacing:0.28em;color:#2dd4bf;">
              ${otp}
            </span>
          </div>
          <p style="margin:0;font-size:12px;line-height:1.6;color:#94a3b8;">
            If you did not request this code, ignore this message. Your password will remain unchanged.
          </p>
        </div>
      </div>
    `,
  });

  if (error) {
    throw new Error(`Failed to send OTP email via Resend: ${error.message}`);
  }
}
