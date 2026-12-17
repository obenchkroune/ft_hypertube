import { appendFile } from "node:fs/promises";
import nodemailer from "nodemailer";
import { env } from "#/env";

type AuthEmail = {
	to: string;
	subject: string;
	heading: string;
	intro: string;
	action: string;
	url: string;
};

function escapeHtml(value: string) {
	return value.replace(/[&<>"']/g, (character) => {
		const entities: Record<string, string> = {
			"&": "&amp;",
			"<": "&lt;",
			">": "&gt;",
			'"': "&quot;",
			"'": "&#39;",
		};
		return entities[character] ?? character;
	});
}

export function sendAuthEmail(email: AuthEmail) {
	void deliver(email).catch((error: unknown) => {
		console.error("Failed to send authentication email", error);
	});
}

function renderAuthEmail(email: AuthEmail) {
	const notice =
		"If you didn’t request this, you can safely ignore this email.";
	const text = `${email.intro}\n\n${email.action}:\n${email.url}\n\n${notice}\n`;
	const url = escapeHtml(email.url);
	const skyline = escapeHtml(
		new URL("/skyline.webp", env.BETTER_AUTH_URL).href,
	);
	const displayFont =
		"'Barlow Condensed','Arial Narrow','DejaVu Sans Condensed',Arial,sans-serif";

	const html = `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <meta name="color-scheme" content="dark">
  <title>${escapeHtml(email.subject)}</title>
</head>
<body style="margin:0;background-color:#080808;color:#fafafa;font-family:Inter,Arial,sans-serif;">
  <div style="display:none;max-height:0;overflow:hidden;mso-hide:all;">${escapeHtml(email.intro)}</div>
  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" bgcolor="#080808">
    <tr><td align="center" style="padding:40px 16px;">
      <table role="presentation" width="100%" cellpadding="0" cellspacing="0" bgcolor="#141414" style="max-width:540px;border:1px solid #303030;border-radius:12px;overflow:hidden;">
        <tr>
          <td style="padding:36px 6% 20px;background-color:#141414;background-image:linear-gradient(0deg,#141414,transparent 65%),linear-gradient(90deg,#141414,rgba(20,20,20,.22)),url('${skyline}');background-size:cover;background-position:70% 40%;">
            <div style="color:#e50914;font:800 28px/1 ${displayFont};letter-spacing:-1px;">HYPERTUBE</div>
            <h1 style="margin:52px 0 0;color:#fafafa;font:800 36px/1.1 ${displayFont};letter-spacing:-1px;">${escapeHtml(email.heading)}</h1>
          </td>
        </tr>
        <tr>
          <td style="padding:0 6% 32px;">
            <p style="margin:0 0 24px;color:#d4d4d4;font-size:16px;line-height:24px;overflow-wrap:anywhere;">${escapeHtml(email.intro)}</p>
            <table role="presentation" width="100%" cellpadding="0" cellspacing="0">
              <tr><td align="center" bgcolor="#e50914" style="border-radius:8px;">
                <a href="${url}" style="display:block;color:#ffffff;font-size:16px;font-weight:bold;line-height:48px;text-decoration:none;">${escapeHtml(email.action)}</a>
              </td></tr>
            </table>
            <p style="margin:24px 0 6px;color:#a3a3a3;font-size:14px;line-height:21px;">If the button doesn’t work, copy this link into your browser.</p>
            <a href="${url}" style="color:#d4d4d4;font-size:13px;line-height:20px;word-break:break-all;overflow-wrap:anywhere;">${url}</a>
            <p style="margin:24px 0 0;padding-top:20px;border-top:1px solid #303030;color:#a3a3a3;font-size:13px;line-height:20px;">${notice}</p>
          </td>
        </tr>
      </table>
    </td></tr>
  </table>
</body>
</html>`;
	return { text, html };
}

async function deliver(email: AuthEmail) {
	const { text, html } = renderAuthEmail(email);

	if (!env.SMTP_HOST) {
		await appendFile(
			".mail.log",
			`To: ${email.to}\nSubject: ${email.subject}\n${text}\n---\n`,
		);
		console.info(
			`Authentication email for ${email.to} was written to .mail.log`,
		);
		return;
	}

	const port = env.SMTP_PORT ?? 587;
	const transport = nodemailer.createTransport({
		host: env.SMTP_HOST,
		port,
		secure: port === 465,
		auth: env.SMTP_USER
			? { user: env.SMTP_USER, pass: env.SMTP_PASSWORD ?? "" }
			: undefined,
	});

	await transport.sendMail({
		from: env.SMTP_FROM ?? "Hypertube <noreply@hypertube.local>",
		to: email.to,
		subject: email.subject,
		text,
		html,
	});
}
