import { redirect } from "@tanstack/react-router";
import type { MyRouterContext } from "#/lib/router-context";

export function requireSession({
	context,
	location,
}: {
	context: Pick<MyRouterContext, "session">;
	location: { pathname: string };
}) {
	if (!context.session) {
		throw redirect({
			to: "/login",
			search: { redirect: location.pathname },
		});
	}
}

export function requireGuest({
	context,
}: {
	context: Pick<MyRouterContext, "session">;
}) {
	if (context.session) {
		throw redirect({ to: "/" });
	}
}
