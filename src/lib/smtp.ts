import nodemailer from "nodemailer";

export type SmtpConfig = {
  host: string;
  port: number;
  secure: boolean;
  user: string;
  pass: string;
  from: string;
  fromName?: string;
  replyTo?: string;
};

/**
 * SMTP delivery via Nodemailer. Handles STARTTLS / implicit TLS, AUTH LOGIN & PLAIN,
 * MIME encoding, multi-line replies and message headers correctly.
 */
export async function sendSmtpMail(
  cfg: SmtpConfig,
  to: string,
  subject: string,
  html: string,
  text: string,
): Promise<void> {
  const transporter = nodemailer.createTransport({
    host: cfg.host,
    port: cfg.port,
    secure: cfg.secure || cfg.port === 465,
    auth: cfg.user && cfg.pass ? { user: cfg.user, pass: cfg.pass } : undefined,
    connectionTimeout: 15_000,
    greetingTimeout: 15_000,
    socketTimeout: 25_000,
    tls: { servername: cfg.host },
  });

  try {
    const info = await transporter.sendMail({
      from: cfg.fromName ? `${cfg.fromName} <${cfg.from}>` : cfg.from,
      to,
      subject,
      html,
      text,
      replyTo: cfg.replyTo || undefined,
    });
    if (Array.isArray(info.rejected) && info.rejected.length > 0) {
      throw new Error(`SMTP rejected recipient: ${info.rejected.join(", ")}`);
    }
  } finally {
    transporter.close();
  }
}
