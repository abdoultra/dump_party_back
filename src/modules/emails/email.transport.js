import nodemailer from "nodemailer";
import { env } from "../../config/env.js";

let smtpTransport;

export async function deliverEmail(message) {
  if (env.EMAIL_TRANSPORT === "LOG") {
    console.log(
      `[email:LOG] type=${message.type} recipient=${message.to} subject=${message.subject}`,
    );
    return { messageId: `log-${Date.now()}` };
  }

  smtpTransport ??= nodemailer.createTransport({
    host: env.SMTP_HOST,
    port: env.SMTP_PORT,
    secure: env.SMTP_SECURE,
    auth: {
      user: env.SMTP_USER,
      pass: env.SMTP_PASS,
    },
  });

  return smtpTransport.sendMail({
    from: env.EMAIL_FROM,
    to: message.to,
    subject: message.subject,
    text: message.text,
    html: message.html,
  });
}
