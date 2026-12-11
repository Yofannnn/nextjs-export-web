import "server-only";
import nodemailer, { Transporter } from "nodemailer";
import { envReader } from "@/lib/env-reader";

export type Mail = {
  to: string[];
  replyTo?: string;
  subject: string;
  text: string;
};

const globalForMailer = globalThis as unknown as { mailTransport?: Transporter };

function getTransport(): Transporter | null {
  const host = envReader.optionalString("SMTP_HOST");
  const user = envReader.optionalString("SMTP_USER");
  const pass = envReader.optionalString("SMTP_PASSWORD");
  if (!host || !user || !pass) return null;

  globalForMailer.mailTransport ??= nodemailer.createTransport({
    host,
    port: envReader.number("SMTP_PORT", 587),

    secure: envReader.number("SMTP_PORT", 587) === 465,
    requireTLS: envReader.number("SMTP_PORT", 587) !== 465,
    auth: { user, pass },
    connectionTimeout: 10_000,
    greetingTimeout: 10_000,
    socketTimeout: 15_000,
  });
  return globalForMailer.mailTransport;
}

export async function sendMail(mail: Mail): Promise<void> {
  const from = envReader.optionalString("RFQ_FROM_EMAIL");
  const transport = getTransport();

  if (!transport || !from || mail.to.length === 0) {
    if (process.env.NODE_ENV === "production") {
      throw new Error("Email is not configured (SMTP_HOST / SMTP_USER / SMTP_PASSWORD / RFQ_FROM_EMAIL / RFQ_TO_EMAIL)");
    }
    console.info(`[mail] not configured, logging instead (dev only)\nTo: ${mail.to.join(", ")}\nSubject: ${mail.subject}\n\n${mail.text}`);
    return;
  }

  await transport.sendMail({
    from,
    to: mail.to,
    replyTo: mail.replyTo,
    subject: mail.subject,
    text: mail.text,
  });
}
