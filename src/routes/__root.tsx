import type { QueryClient } from "@tanstack/react-query";
import {
	createRootRouteWithContext,
	HeadContent,
	Outlet,
	Scripts,
} from "@tanstack/react-router";
import type { TRPCOptionsProxy } from "@trpc/tanstack-react-query";
import { useEffect } from "react";

import { SiteFooter, SiteHeader } from "#/components/site-header";
import type { TRPCRouter } from "#/integrations/trpc/router";
import { getAppState } from "#/lib/auth-server";
import appCss from "../styles.css?url";

interface MyRouterContext {
	queryClient: QueryClient;

	trpc: TRPCOptionsProxy<TRPCRouter>;
}

export const Route = createRootRouteWithContext<MyRouterContext>()({
	beforeLoad: () => getAppState(),
	component: RootComponent,
	head: () => ({
		meta: [
			{
				charSet: "utf-8",
			},
			{
				name: "viewport",
				content: "width=device-width, initial-scale=1",
			},
			{
				title: "Hypertube",
			},
		],
		links: [
			{
				rel: "stylesheet",
				href: appCss,
			},
		],
	}),
	shellComponent: RootDocument,
});

function RootComponent() {
	const { language } = Route.useRouteContext();

	useEffect(() => {
		document.documentElement.lang = language;
	}, [language]);

	return (
		<div className="relative isolate flex min-h-svh flex-col">
			<SiteHeader />
			<main className="flex flex-1 flex-col">
				<Outlet />
			</main>
			<SiteFooter />
		</div>
	);
}

function RootDocument({ children }: { children: React.ReactNode }) {
	return (
		<html className="dark" lang="en" suppressHydrationWarning>
			<head>
				<HeadContent />
			</head>
			<body className="font-sans antialiased wrap-anywhere selection:bg-primary selection:text-white">
				{children}
				<Scripts />
			</body>
		</html>
	);
}
