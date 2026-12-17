import { createServerFn } from "@tanstack/react-start";
import { getCookie, getRequest, setCookie } from "@tanstack/react-start/server";
import { env } from "#/env";
import { auth } from "#/lib/auth";
import { type AppLanguage, readLanguageCookie } from "#/lib/user-fields";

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
