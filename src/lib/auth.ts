import { betterAuth } from "better-auth";
import { drizzleAdapter } from "better-auth/adapters/drizzle";
import { APIError, createAuthMiddleware } from "better-auth/api";
import { genericOAuth } from "better-auth/plugins";
import { username } from "better-auth/plugins/username";
import { tanstackStartCookies } from "better-auth/tanstack-start";
import { eq, or, sql } from "drizzle-orm";
import { db } from "#/db";
import { account, session, user, verification } from "#/db/schema";
import { env } from "#/env";
import { sendAuthEmail } from "#/lib/email";
import {
	imageUrlSchema,
	isStrongPassword,
	languageSchema,
	personNameSchema,
	profilePictureSchema,
	registrationIdentity,
} from "#/lib/user-fields";

type ProviderProfile = {
	login?: unknown;
	name?: unknown;
	first_name?: unknown;
	last_name?: unknown;
	image?: unknown;
	avatar_url?: unknown;
};

async function checkRegistrationConflicts(body: unknown) {
	const parsed = registrationIdentity.safeParse(body);
	if (!parsed.success) return;

	// The username plugin stops at the first conflict. Check both before it runs.
	const usernameMatches = eq(user.username, parsed.data.username.toLowerCase());
	const emailMatches = eq(user.email, parsed.data.email.toLowerCase());
	const matches = await db
		.select({
			username: sql`${usernameMatches}`.mapWith(Number),
			email: sql`${emailMatches}`.mapWith(Number),
		})
		.from(user)
		.where(or(usernameMatches, emailMatches));

	if (matches.some((row) => row.username) && matches.some((row) => row.email)) {
		throw new APIError("BAD_REQUEST", {
			code: "USERNAME_AND_EMAIL_TAKEN",
			message: "Both the username and email address are already in use.",
		});
	}
}

const passwordPaths = new Set([
	"/sign-up/email",
	"/reset-password",
	"/change-password",
	"/set-password",
]);

function text(value: unknown) {
	return typeof value === "string" ? value.trim() : "";
}

function providerImage(profile: ProviderProfile) {
	const candidate =
		text(profile.avatar_url) ||
		text(profile.image) ||
		(profile.image &&
		typeof profile.image === "object" &&
		"link" in profile.image
			? text(profile.image.link)
			: "");
	return imageUrlSchema.safeParse(candidate).success ? candidate : undefined;
}

function mapProviderProfile(profile: ProviderProfile) {
	const login = text(profile.login).replace(/[^A-Za-z0-9_-]/g, "") || "user";
	const usernameValue = login.length >= 3 ? login.slice(0, 30) : `${login}user`;
	const explicitFirst = text(profile.first_name);
	const explicitLast = text(profile.last_name);
	const parts = text(profile.name).split(/\s+/).filter(Boolean);
	const firstName = explicitFirst || parts[0] || usernameValue;
	const lastName = explicitLast || parts.slice(1).join(" ") || firstName;
	return {
		username: usernameValue,
		firstName,
		lastName,
		name: `${firstName} ${lastName}`,
		image: providerImage(profile),
		preferredLanguage: "en" as const,
	};
}

function assertProfileFields(
	record: Record<string, unknown>,
	creating: boolean,
) {
	const next: Record<string, unknown> = {};

	if (creating || "firstName" in record || "lastName" in record) {
		const firstName = text(record.firstName);
		const lastName = text(record.lastName);
		if (
			!personNameSchema.safeParse(firstName).success ||
			!personNameSchema.safeParse(lastName).success
		) {
			throw new APIError("BAD_REQUEST", {
				message: "Enter a valid first and last name.",
			});
		}
		next.firstName = firstName;
		next.lastName = lastName;
		next.name = `${firstName} ${lastName}`;
	}

	if (creating || "preferredLanguage" in record) {
		const language = languageSchema.safeParse(record.preferredLanguage ?? "en");
		if (!language.success) {
			throw new APIError("BAD_REQUEST", {
				message: "Choose English or French.",
			});
		}
		next.preferredLanguage = language.data;
	}

	if ("image" in record) {
		if (record.image == null || record.image === "") {
			next.image = null;
		} else if (!profilePictureSchema.safeParse(record.image).success) {
			throw new APIError("BAD_REQUEST", {
				message: "Invalid profile picture.",
			});
		} else {
			next.image = text(record.image);
		}
	}

	return next;
}

function trustedOrigins(baseURL: string) {
	const origins = new Set([baseURL]);
	const url = new URL(baseURL);
	if (url.hostname === "localhost") url.hostname = "127.0.0.1";
	else if (url.hostname === "127.0.0.1") url.hostname = "localhost";
	origins.add(url.origin);
	return [...origins];
}

const fortyTwo =
	env.FORTY_TWO_CLIENT_ID && env.FORTY_TWO_CLIENT_SECRET
		? {
				providerId: "fortytwo",
				clientId: env.FORTY_TWO_CLIENT_ID,
				clientSecret: env.FORTY_TWO_CLIENT_SECRET,
				authorizationUrl: "https://api.intra.42.fr/oauth/authorize",
				tokenUrl: "https://api.intra.42.fr/oauth/token",
				userInfoUrl: "https://api.intra.42.fr/v2/me",
				scopes: ["public"],
				pkce: false,
				accountSubject: ({
					profile,
				}: {
					profile: {
						id?: string | number | null;
						sub?: string | number | null;
					};
				}) => {
					const id = profile.id ?? profile.sub;
					if (id == null || id === "") {
						throw new Error("42 profile is missing an account id");
					}
					return String(id);
				},
				getUserInfo: async (tokens: { accessToken?: string }) => {
					if (!tokens.accessToken) return null;
					const response = await fetch("https://api.intra.42.fr/v2/me", {
						headers: { Authorization: `Bearer ${tokens.accessToken}` },
					});
					if (!response.ok) return null;
					const profile = (await response.json()) as ProviderProfile & {
						id?: string | number;
						email?: string;
					};
					if (!profile.email) return null;
					const mapped = mapProviderProfile(profile);
					return {
						id: profile.id,
						email: profile.email,
						name: mapped.name,
						image: mapped.image,
						emailVerified: true,
						login: profile.login,
						first_name: profile.first_name,
						last_name: profile.last_name,
					};
				},
				mapProfileToUser: (profile: ProviderProfile) =>
					mapProviderProfile(profile),
			}
		: null;

const github =
	env.GITHUB_CLIENT_ID && env.GITHUB_CLIENT_SECRET
		? {
				clientId: env.GITHUB_CLIENT_ID,
				clientSecret: env.GITHUB_CLIENT_SECRET,
				mapProfileToUser: (profile: ProviderProfile) =>
					mapProviderProfile(profile),
			}
		: null;

export const auth = betterAuth({
	appName: "Hypertube",
	secret: env.BETTER_AUTH_SECRET,
	baseURL: env.BETTER_AUTH_URL,
	trustedOrigins: trustedOrigins(env.BETTER_AUTH_URL),
	database: drizzleAdapter(db, {
		provider: "mysql",
		schema: { user, session, account, verification },
	}),
	advanced: {
		useSecureCookies: env.BETTER_AUTH_URL.startsWith("https://"),
	},
	emailAndPassword: {
		enabled: true,
		minPasswordLength: 8,
		maxPasswordLength: 128,
		revokeSessionsOnPasswordReset: true,
		sendResetPassword: async ({ url, user: accountUser }) => {
			sendAuthEmail({
				to: accountUser.email,
				subject: "Reset your Hypertube password",
				heading: "Reset your password",
				intro:
					"Choose a new password for your Hypertube account. This link expires in one hour.",
				action: "Reset password",
				url,
			});
		},
	},
	emailVerification: {
		sendVerificationEmail: async ({ user: accountUser, url }) => {
			sendAuthEmail({
				to: accountUser.email,
				subject: "Confirm your Hypertube email",
				heading: "Confirm your email",
				intro:
					"Verify this email address to finish setting up your Hypertube account.",
				action: "Confirm email",
				url,
			});
		},
	},
	user: {
		changeEmail: {
			enabled: true,
			updateEmailWithoutVerification: true,
			sendChangeEmailConfirmation: async ({
				user: accountUser,
				newEmail,
				url,
			}) => {
				sendAuthEmail({
					to: accountUser.email,
					subject: "Confirm your Hypertube email change",
					heading: "Change your email",
					intro: `Confirm that you want to change your Hypertube email address to ${newEmail}.`,
					action: "Confirm email change",
					url,
				});
			},
		},
		additionalFields: {
			firstName: { type: "string", required: true, input: true },
			lastName: { type: "string", required: true, input: true },
			preferredLanguage: {
				type: "string",
				required: true,
				defaultValue: "en",
				input: true,
			},
		},
	},
	socialProviders: github ? { github } : undefined,
	databaseHooks: {
		user: {
			create: {
				before: async (accountUser) => ({
					data: {
						...accountUser,
						...assertProfileFields(accountUser, true),
					},
				}),
			},
			update: {
				before: async (accountUser) => ({
					data: {
						...accountUser,
						...assertProfileFields(accountUser, false),
					},
				}),
			},
		},
	},
	hooks: {
		before: createAuthMiddleware(async (ctx) => {
			if (!passwordPaths.has(ctx.path)) return;
			const body = ctx.body as
				| { password?: unknown; newPassword?: unknown }
				| undefined;
			const candidate =
				ctx.path === "/sign-up/email" ? body?.password : body?.newPassword;
			if (typeof candidate !== "string" || !isStrongPassword(candidate)) {
				throw new APIError("BAD_REQUEST", {
					message:
						"Password must be 8-128 characters and include a letter and a number.",
				});
			}
			if (ctx.path === "/sign-up/email") {
				await checkRegistrationConflicts(ctx.body);
			}
		}),
	},
	plugins: [
		username({
			displayUsername: false,
			minUsernameLength: 3,
			maxUsernameLength: 30,
			usernameValidator: (value) => /^[A-Za-z0-9_-]+$/.test(value),
		}),
		...(fortyTwo ? [genericOAuth({ config: [fortyTwo] })] : []),
		tanstackStartCookies(),
	],
});

export type AuthSession = typeof auth.$Infer.Session;
