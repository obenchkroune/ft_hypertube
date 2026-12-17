import { TRPCError } from "@trpc/server";
import { isAPIError } from "better-auth/api";
import { eq } from "drizzle-orm";
import type { z } from "zod";
import { db } from "#/db";
import { user } from "#/db/schema";
import { auth } from "#/lib/auth";
import {
	type AppLanguage,
	type accountSchema,
	languageSchema,
	profilePictureSchema,
	usernameSchema,
} from "#/lib/user-fields";

type RequestHeaders = Headers | { headers: Headers };

function asHeaders(source: RequestHeaders): Headers {
	return source instanceof Headers ? source : source.headers;
}

function mapAuthError(error: unknown): never {
	if (isAPIError(error)) {
		throw new TRPCError({ code: "BAD_REQUEST", message: error.message });
	}
	throw error;
}

export function sanitizeStoredProfileImage(
	image: string | null | undefined,
): string | null {
	if (!image) return null;
	return profilePictureSchema.safeParse(image).success ? image : null;
}

export async function getAccountSecurity(headers: RequestHeaders) {
	const requestHeaders = asHeaders(headers);
	const accounts = await auth.api.listUserAccounts({ headers: requestHeaders });
	return {
		hasPassword: accounts.some((item) => item.providerId === "credential"),
	};
}

export async function updateAccount(
	headers: RequestHeaders,
	session: NonNullable<Awaited<ReturnType<typeof auth.api.getSession>>>,
	input: z.infer<typeof accountSchema>,
) {
	const requestHeaders = asHeaders(headers);
	try {
		await auth.api.updateUser({
			body: {
				username: input.username,
				firstName: input.firstName,
				lastName: input.lastName,
				name: `${input.firstName} ${input.lastName}`,
				image: input.imageUrl || null,
				preferredLanguage: input.preferredLanguage,
			},
			headers: requestHeaders,
		});

		let emailConfirmationSent = false;
		if (input.email.toLowerCase() !== session.user.email.toLowerCase()) {
			await auth.api.changeEmail({
				body: { newEmail: input.email, callbackURL: "/account" },
				headers: requestHeaders,
			});
			const next = await auth.api.getSession({ headers: requestHeaders });
			emailConfirmationSent = next?.user.email === session.user.email;
		}

		if (input.newPassword) {
			const accounts = await auth.api.listUserAccounts({
				headers: requestHeaders,
			});
			const hasPassword = accounts.some(
				(item) => item.providerId === "credential",
			);
			if (hasPassword) {
				if (!input.currentPassword) {
					throw new TRPCError({
						code: "BAD_REQUEST",
						message: "Enter your current password to change it.",
					});
				}
				await auth.api.changePassword({
					body: {
						currentPassword: input.currentPassword,
						newPassword: input.newPassword,
						revokeOtherSessions: true,
					},
					headers: requestHeaders,
				});
			} else {
				await auth.api.setPassword({
					body: { newPassword: input.newPassword },
					headers: requestHeaders,
				});
			}
		}

		return { emailConfirmationSent };
	} catch (error) {
		mapAuthError(error);
	}
}

export async function updatePreferredLanguage(
	headers: RequestHeaders,
	language: AppLanguage,
) {
	const requestHeaders = asHeaders(headers);
	const parsed = languageSchema.parse(language);
	try {
		await auth.api.updateUser({
			body: { preferredLanguage: parsed },
			headers: requestHeaders,
		});
	} catch (error) {
		mapAuthError(error);
	}
}

export async function getPublicProfile(username: string) {
	const parsed = usernameSchema.safeParse(username);
	if (!parsed.success) return null;

	const [profile] = await db
		.select({
			id: user.id,
			username: user.username,
			firstName: user.firstName,
			lastName: user.lastName,
			image: user.image,
			preferredLanguage: user.preferredLanguage,
			createdAt: user.createdAt,
		})
		.from(user)
		.where(eq(user.username, parsed.data.toLowerCase()))
		.limit(1);

	if (!profile?.username) return null;

	return {
		...profile,
		image: sanitizeStoredProfileImage(profile.image),
		createdAt: profile.createdAt.toISOString(),
	};
}
