import { z } from "zod";

export const languages = ["en", "fr"] as const;
export type AppLanguage = (typeof languages)[number];

export const passwordSchema = z
	.string()
	.min(8)
	.max(128)
	.regex(/[A-Za-z]/)
	.regex(/[0-9]/);

export const usernameSchema = z
	.string()
	.trim()
	.min(3)
	.max(30)
	.regex(/^[A-Za-z0-9_-]+$/);

export const personNameSchema = z
	.string()
	.trim()
	.min(1)
	.max(80)
	.regex(/^[\p{L}\p{M}][\p{L}\p{M}'’ .-]*$/u);

export const languageSchema = z.enum(languages);

export const imageUrlSchema = z
	.string()
	.trim()
	.max(2048)
	.refine((value) => {
		try {
			const url = new URL(value);
			return url.protocol === "https:" && url.hostname.includes(".");
		} catch {
			return false;
		}
	});

export const registerSchema = z
	.object({
		firstName: personNameSchema,
		lastName: personNameSchema,
		username: usernameSchema,
		email: z.email(),
		password: passwordSchema,
		confirmPassword: z.string(),
		preferredLanguage: languageSchema,
	})
	.refine((value) => value.password === value.confirmPassword, {
		path: ["confirmPassword"],
	});

export const loginSchema = z.object({
	username: usernameSchema,
	password: z.string().min(1).max(128),
});

export const forgotPasswordSchema = z.object({
	email: z.email(),
});

export const resetPasswordSchema = z
	.object({
		token: z.string().min(1),
		password: passwordSchema,
		confirmPassword: z.string(),
	})
	.refine((value) => value.password === value.confirmPassword, {
		path: ["confirmPassword"],
	});

export const accountSchema = z
	.object({
		firstName: personNameSchema,
		lastName: personNameSchema,
		username: usernameSchema,
		email: z.email(),
		imageUrl: z.union([z.literal(""), imageUrlSchema]),
		preferredLanguage: languageSchema,
		currentPassword: z.string().max(128),
		newPassword: z.string().max(128),
		confirmPassword: z.string().max(128),
	})
	.superRefine((value, context) => {
		if (!value.newPassword) return;
		if (!passwordSchema.safeParse(value.newPassword).success) {
			context.addIssue({
				code: "custom",
				path: ["newPassword"],
				message:
					"Password must be 8-128 characters and include a letter and a number.",
			});
		}
		if (value.newPassword !== value.confirmPassword) {
			context.addIssue({
				code: "custom",
				path: ["confirmPassword"],
				message: "Passwords do not match.",
			});
		}
	});

export function readLanguageCookie(cookieHeader: string | null): AppLanguage {
	const match = cookieHeader?.match(/(?:^|;\s*)lang=(en|fr)(?:;|$)/);
	return match?.[1] === "fr" ? "fr" : "en";
}

export function safeRedirect(value: unknown): string | undefined {
	if (typeof value !== "string") return undefined;
	if (
		!value.startsWith("/") ||
		value.startsWith("//") ||
		value.includes("\\")
	) {
		return undefined;
	}
	if (value.includes("://")) return undefined;
	return value;
}

export function isStrongPassword(password: string) {
	return passwordSchema.safeParse(password).success;
}
