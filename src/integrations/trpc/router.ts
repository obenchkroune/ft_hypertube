import { getRequest } from "@tanstack/react-start/server";
import { TRPCError } from "@trpc/server";
import { z } from "zod";
import {
	getAccountSecurity,
	getPublicProfile,
	updateAccount,
	updatePreferredLanguage,
} from "#/lib/account";
import { auth } from "#/lib/auth";
import { setPreferredLanguage } from "#/lib/auth-server";
import { accountSchema, languageSchema } from "#/lib/user-fields";
import { createTRPCRouter, publicProcedure } from "./init";

const authenticated = publicProcedure.use(async ({ next }) => {
	const { headers } = getRequest();
	const session = await auth.api.getSession({ headers });
	if (!session) throw new TRPCError({ code: "UNAUTHORIZED" });
	return next({ ctx: { headers, session } });
});

export const trpcRouter = createTRPCRouter({
	account: {
		security: authenticated.query(({ ctx }) => getAccountSecurity(ctx.headers)),
		update: authenticated
			.input(accountSchema)
			.mutation(({ input, ctx }) =>
				updateAccount(ctx.headers, ctx.session, input),
			),
		setPreferredLanguage: authenticated
			.input(languageSchema)
			.mutation(async ({ input, ctx }) => {
				await updatePreferredLanguage(ctx.headers, input);
				await setPreferredLanguage({ data: input });
				return { language: input };
			}),
	},
	profile: authenticated
		.input(z.object({ username: z.string() }))
		.query(({ input }) => getPublicProfile(input.username)),
});
export type TRPCRouter = typeof trpcRouter;
