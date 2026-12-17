import { appendFile } from "node:fs/promises";
import nodemailer from "nodemailer";
import { env } from "#/env";

type AuthEmail = {
	to: string;
	subject: string;
	intro: string;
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

async function deliver(email: AuthEmail) {
	const text = `${email.intro}\n\n${email.url}\n`;
	const html = `<p>${escapeHtml(email.intro)}</p><p><a href="${escapeHtml(email.url)}">${escapeHtml(email.url)}</a></p>`;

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
