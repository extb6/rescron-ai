import net from "node:net";
import tls from "node:tls";

export type SmtpConfig = {
  host: string;
  port: number;
  secure: boolean;
  user: string;
  pass: string;
  from: string;
};

/** Minimal dependency-free SMTP client (STARTTLS + LOGIN/PLAIN AUTH). */
export async function sendSmtpMail(
  cfg: SmtpConfig,
  to: string,
  subject: string,
  html: string,
  text: string,
): Promise<void> {
  const socket = cfg.secure
    ? tls.connect({ host: cfg.host, port: cfg.port, servername: cfg.host })
    : net.connect({ host: cfg.host, port: cfg.port });
  socket.setEncoding("utf8");
  socket.setTimeout(20_000);

  let buffer = "";
  const waiters: { resolve: (v: string) => void; reject: (e: Error) => void }[] = [];

  const onData = (chunk: string) => {
    buffer += chunk;
    while (buffer.includes("\r\n")) {
      const idx = buffer.indexOf("\r\n");
      const line = buffer.slice(0, idx);
      buffer = buffer.slice(idx + 2);
      const w = waiters.shift();
      if (w) w.resolve(line);
    }
  };
  const onError = (err: Error) => {
    while (waiters.length) waiters.shift()?.reject(err);
  };
  socket.on("data", onData);
  socket.on("error", onError);
  socket.on("timeout", () => onError(new Error("SMTP timeout")));

  const read = () =>
    new Promise<string>((resolve, reject) => {
      if (buffer.includes("\r\n")) {
        const idx = buffer.indexOf("\r\n");
        const line = buffer.slice(0, idx);
        buffer = buffer.slice(idx + 2);
        resolve(line);
        return;
      }
      waiters.push({ resolve, reject });
    });

  const send = async (cmd: string, okCodes = [250, 251, 252, 220, 235, 334, 354]) => {
    socket.write(cmd + "\r\n");
    const line = await read();
    const code = Number(line.slice(0, 3));
    if (!okCodes.includes(code)) throw new Error(`SMTP ${code}: ${line}`);
    return line;
  };

  try {
    await read(); // 220 greeting
    const ehlo = await send("EHLO vornexchain.pro");
    const lines = ehlo.split("\n");
    const supportsStartTls = lines.some((l) => /^250[- ]STARTTLS/i.test(l.trim()));
    const supportsAuth = lines.some((l) => /^250[- ]AUTH/i.test(l.trim()));

    if (!cfg.secure && supportsStartTls) {
      await send("STARTTLS", [220]);
      await new Promise<void>((resolve, reject) => {
        const secure = tls.connect({ socket, servername: cfg.host });
        secure.once("secureConnect", () => {
          socket.removeListener("data", onData);
          socket.removeListener("error", onError);
          secure.setEncoding("utf8");
          secure.on("data", onData);
          secure.on("error", onError);
          (socket as unknown as { secureSocket?: tls.TLSSocket }).secureSocket = secure;
          resolve();
        });
        secure.once("error", reject);
      });
      const s = (socket as unknown as { secureSocket?: tls.TLSSocket }).secureSocket!;
      Object.defineProperty(socket, "write", {
        value: (data: string, cb?: (err?: Error | null) => void) => s.write(data, cb),
        configurable: true,
      });
      await send("EHLO vornexchain.pro");
    }

    if (cfg.user && cfg.pass) {
      const authOk = supportsAuth || !cfg.secure;
      if (authOk) {
        await send("AUTH LOGIN", [334]);
        await send(Buffer.from(cfg.user).toString("base64"), [334]);
        await send(Buffer.from(cfg.pass).toString("base64"), [235]);
      }
    }

    await send(`MAIL FROM:<${cfg.from}>`);
    await send(`RCPT TO:<${to}>`);
    await send("DATA", [354]);

    const boundary = "----=_VornexChain_Mixed_Boundary";
    const encodedSubject = /[^\x20-\x7E]/.test(subject)
      ? `=?UTF-8?B?${Buffer.from(subject).toString("base64")}?=`
      : subject;
    const safeSubject = encodedSubject.replace(/[\r\n]/g, "");
    const message = [
      `From: ${cfg.from}`,
      `To: ${to}`,
      `Subject: ${safeSubject}`,
      "MIME-Version: 1.0",
      `Content-Type: multipart/alternative; boundary="${boundary}"`,
      "",
      `--${boundary}`,
      "Content-Type: text/plain; charset=UTF-8",
      "",
      text,
      `--${boundary}`,
      "Content-Type: text/html; charset=UTF-8",
      "",
      html,
      `--${boundary}--`,
      ".",
    ].join("\r\n");
    await send(message, [250]);
    await send("QUIT", [221, 250]);
  } finally {
    socket.destroy();
  }
}
