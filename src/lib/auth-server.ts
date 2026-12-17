import { createServerFn } from "@tanstack/react-start";
import { getCookie, getRequest, setCookie } from "@tanstack/react-start/server";
import { isAPIError } from "better-auth/api";
import { eq } from "drizzle-orm";
import { db } from "#/db";
import { user } from "#/db/schema";
import { env } from "#/env";
import { auth } from "#/lib/auth";
import {
	type AppLanguage,
	accountSchema,
	profilePictureSchema,
	readLanguageCookie,
	usernameSchema,
} from "#/lib/user-fields";

function authErrorMessage(error: unknown) {
	if (isAPIError(error)) {
		return error.message || "Request failed.";
	}
	return "Something went wrong. Try again.";
}

export const setPreferredLanguage = createServerFn({ method: "POST" })
	.validator((data: AppLanguage) => (data === "fr" ? "fr" : "en"))
	.handler(async ({ data }) => {
		setCookie("lang", data, {
			path: "/",
			maxAge: 60 * 60 * 24 * 365,
			sameSite: "lax",
		});
		return data;
	});

export const getAppState = createServerFn({ method: "GET" }).handler(
	async () => {
		const request = getRequest();
		let session: Awaited<ReturnType<typeof auth.api.getSession>> = null;
		try {
			session = await auth.api.getSession({ headers: request.headers });
		} catch (error) {
			console.error("Failed to read the session", error);
		}

		const preferred = session?.user.preferredLanguage;
		const language: AppLanguage =
			preferred === "fr" || preferred === "en"
				? preferred
				: readLanguageCookie(request.headers.get("cookie"));

		const preference = getCookie("theme");
		const theme =
			preference === "light" || preference === "dark" ? preference : "system";
		return {
			theme,
			session,
			language,
			providers: {
				fortytwo: Boolean(
					env.FORTY_TWO_CLIENT_ID && env.FORTY_TWO_CLIENT_SECRET,
				),
				github: Boolean(env.GITHUB_CLIENT_ID && env.GITHUB_CLIENT_SECRET),
			},
		};
	},
);

export const getAccountSecurity = createServerFn({ method: "GET" }).handler(
	async () => {
		const request = getRequest();
		const session = await auth.api.getSession({ headers: request.headers });
		if (!session) return { hasPassword: false };
		const accounts = await auth.api.listUserAccounts({
			headers: request.headers,
		});
		return {
			hasPassword: accounts.some((item) => item.providerId === "credential"),
		};
	},
);

export const updateAccount = createServerFn({ method: "POST" })
	.validator((data: unknown) => data)
	.handler(async ({ data }) => {
		const parsed = accountSchema.safeParse(data);
		if (!parsed.success) {
			return { ok: false as const, message: "Check the form and try again." };
		}

		const request = getRequest();
		const headers = request.headers;
		const session = await auth.api.getSession({ headers });
		if (!session) {
			return { ok: false as const, message: "You need to sign in again." };
		}

		const input = parsed.data;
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
				headers,
			});

			let emailConfirmationSent = false;
			if (input.email.toLowerCase() !== session.user.email.toLowerCase()) {
				await auth.api.changeEmail({
					body: { newEmail: input.email, callbackURL: "/account" },
					headers,
				});
				const next = await auth.api.getSession({ headers });
				emailConfirmationSent = next?.user.email === session.user.email;
			}

			if (input.newPassword) {
				const accounts = await auth.api.listUserAccounts({ headers });
				const hasPassword = accounts.some(
					(item) => item.providerId === "credential",
				);
				if (hasPassword) {
					if (!input.currentPassword) {
						return {
							ok: false as const,
							message: "Enter your current password to change it.",
						};
					}
					await auth.api.changePassword({
						body: {
							currentPassword: input.currentPassword,
							newPassword: input.newPassword,
							revokeOtherSessions: true,
						},
						headers,
					});
				} else {
					await auth.api.setPassword({
						body: { newPassword: input.newPassword },
						headers,
					});
				}
			}

			return { ok: true as const, emailConfirmationSent };
		} catch (error) {
			return { ok: false as const, message: authErrorMessage(error) };
		}
	});

export const getPublicProfile = createServerFn({ method: "GET" })
	.validator((data: { username: string }) => data)
	.handler(async ({ data }) => {
		const parsed = usernameSchema.safeParse(data.username);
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
			image: profilePictureSchema.safeParse(profile.image).success
				? profile.image
				: null,
			createdAt: profile.createdAt.toISOString(),
		};
	});
