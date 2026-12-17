import {
	createRootRouteWithContext,
	HeadContent,
	Outlet,
	Scripts,
} from "@tanstack/react-router";
import { useEffect, useState } from "react";

import { PageScrollbar } from "#/components/page-scrollbar";
import { SiteFooter, SiteHeader } from "#/components/site-header";
import { type Theme, ThemeContext } from "#/components/theme-select";
import { getAppState } from "#/lib/auth-server";
import type { MyRouterContext } from "#/lib/router-context";
import appCss from "../styles.css?url";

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
	const { theme: initialTheme } = Route.useRouteContext();
	const [theme, setTheme] = useState<Theme>(initialTheme);
	const colorScheme = theme === "system" ? "light dark" : theme;

	return (
		<html
			className={theme}
			style={{ colorScheme }}
			lang="en"
			suppressHydrationWarning
		>
			<head>
				<meta name="color-scheme" content={colorScheme} />
				<HeadContent />
			</head>
			<body className="font-sans antialiased wrap-anywhere selection:bg-primary selection:text-white">
				<ThemeContext value={{ theme, setTheme }}>{children}</ThemeContext>
				<PageScrollbar />
				<Scripts />
			</body>
		</html>
	);
}
