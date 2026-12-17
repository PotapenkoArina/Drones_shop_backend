import nodemailer from "nodemailer";
import type { MailService } from "./mail.types.js";
import { verificationTemplate } from "./verification-template.js";

export interface MailOptions {
  host: string;
  port: number;
  user: string;
  pass: string;
  from: string;
}

export function createMailService(options: MailOptions): MailService {
  const transport = nodemailer.createTransport({
    host: options.host,
    port: options.port,
    secure: options.port === 465,
    auth: { user: options.user, pass: options.pass },
  });

  return {
    async sendVerification(to, code) {
      const { subject, text, html } = verificationTemplate(code);
      await transport.sendMail({ from: options.from, to, subject, text, html });
    },
  };
}