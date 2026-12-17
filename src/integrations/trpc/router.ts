import { getRequest } from "@tanstack/react-start/server";
import { TRPCError } from "@trpc/server";
import { isAPIError } from "better-auth/api";
import { eq } from "drizzle-orm";
import { z } from "zod";
import { db } from "#/db";
import { user } from "#/db/schema";
import { auth } from "#/lib/auth";
import {
	accountSchema,
	profilePictureSchema,
	usernameSchema,
} from "#/lib/user-fields";
import { createTRPCRouter, publicProcedure } from "./init";

const authenticated = publicProcedure.use(async ({ next }) => {
	const { headers } = getRequest();
	const session = await auth.api.getSession({ headers });
	if (!session) throw new TRPCError({ code: "UNAUTHORIZED" });
	return next({ ctx: { headers, session } });
});

export const trpcRouter = createTRPCRouter({
	account: {
		security: authenticated.query(async ({ ctx }) => {
			const accounts = await auth.api.listUserAccounts({
				headers: ctx.headers,
			});
			return {
				hasPassword: accounts.some((item) => item.providerId === "credential"),
			};
		}),
		update: authenticated
			.input(accountSchema)
			.mutation(async ({ input, ctx: { headers, session } }) => {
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
								headers,
							});
						} else {
							await auth.api.setPassword({
								body: { newPassword: input.newPassword },
								headers,
							});
						}
					}

					return { emailConfirmationSent };
				} catch (error) {
					if (isAPIError(error))
						throw new TRPCError({
							code: "BAD_REQUEST",
							message: error.message,
						});
					throw error;
				}
			}),
	},
	profile: authenticated
		.input(z.object({ username: z.string() }))
		.query(async ({ input: data }) => {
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
		}),
});
export type TRPCRouter = typeof trpcRouter;
