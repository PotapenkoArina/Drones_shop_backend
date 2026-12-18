
import nodemailer from "nodemailer";
import type { MailService } from "./mail.types.js";
import { verificationTemplate } from "./verification-template.js";

// налаштування підключення до поштового сервера 
export interface MailOptions {
  host: string;
  port: number;
  user: string;
  pass: string;
  from: string;
}

// створюємо сервіс для відправки листів з переданими налаштуваннями
export function createMailService(options: MailOptions): MailService {
  // створюємо підключення для відправки листів
  const transport = nodemailer.createTransport({
    host: options.host,
    port: options.port,
    secure: options.port === 465,
    auth: { user: options.user, pass: options.pass },
  });

  return {
    // відправляє лист із кодом підтвердження на вказану адресу
    async sendVerification(to, code) {
      const { subject, text, html } = verificationTemplate(code);
      // відправляємо лист через налаштований транспорт
      await transport.sendMail({ from: options.from, to, subject, text, html });
    },
  };
}