import { Link, useRouteContext, useRouter } from "@tanstack/react-router";
import { useState } from "react";
import { Button } from "#/components/ui/button";
import { authClient } from "#/lib/auth-client";
import { setPreferredLanguage } from "#/lib/auth-server";
import { copyFor } from "#/lib/i18n";
import type { AppLanguage } from "#/lib/user-fields";

export function SiteHeader() {
	const { session, language } = useRouteContext({ from: "__root__" });
	const router = useRouter();
	const copy = copyFor(language);
	const [pending, setPending] = useState(false);

	async function changeLanguage(next: AppLanguage) {
		if (next === language) return;
		if (session) {
			const result = await authClient.updateUser({ preferredLanguage: next });
			if (result.error) return;
		}
		await setPreferredLanguage({ data: next });
		await router.invalidate();
	}

	async function signOut() {
		setPending(true);
		await authClient.signOut();
		window.location.assign("/");
	}

	return (
		<header className="sticky top-0 z-20 border-b border-[var(--line)] bg-[var(--header-bg)] backdrop-blur-md">
			<div className="page-wrap flex flex-wrap items-center justify-between gap-3 py-3">
				<Link
					to="/"
					className="display-title text-xl text-[var(--sea-ink)] no-underline"
				>
					{copy.appName}
				</Link>
				<nav className="flex flex-wrap items-center gap-2">
					<label className="flex items-center gap-2 text-sm text-[var(--sea-ink-soft)]">
						<span className="sr-only">{copy.language}</span>
						<select
							aria-label={copy.language}
							className="h-9 rounded-md border border-input bg-background px-2 text-sm text-foreground"
							value={language}
							onChange={(event) => {
								const next = event.target.value === "fr" ? "fr" : "en";
								void changeLanguage(next);
							}}
						>
							<option value="en">{copy.english}</option>
							<option value="fr">{copy.french}</option>
						</select>
					</label>
					{session ? (
						<>
							<Button variant="ghost" asChild>
								<Link to="/account">
									{session.user.username ?? copy.account}
								</Link>
							</Button>
							<Button
								type="button"
								variant="outline"
								disabled={pending}
								onClick={() => void signOut()}
							>
								{copy.signOut}
							</Button>
						</>
					) : (
						<>
							<Button variant="ghost" asChild>
								<Link to="/login">{copy.signIn}</Link>
							</Button>
							<Button asChild>
								<Link to="/register">{copy.signUp}</Link>
							</Button>
						</>
					)}
				</nav>
			</div>
		</header>
	);
}

export function SiteFooter() {
	const { language } = useRouteContext({ from: "__root__" });
	const copy = copyFor(language);
	return (
		<footer className="site-footer mt-12">
			<div className="page-wrap flex flex-wrap items-center justify-between gap-2 py-6 text-sm text-[var(--sea-ink-soft)]">
				<p>{copy.footer}</p>
				<p>© {new Date().getFullYear()} Hypertube</p>
			</div>
		</footer>
	);
}
