import { Link, useRouteContext, useRouter } from "@tanstack/react-router";
import { useState } from "react";
import { LanguageSelect } from "#/components/language-select";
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
		<header className="relative z-10">
			<div className="page-wrap flex flex-wrap items-center justify-between gap-2 py-4 sm:py-6">
				<Link to="/" className="wordmark">
					{copy.appName}
				</Link>
				<nav className="flex min-w-0 flex-wrap items-center gap-1 sm:gap-3">
					<LanguageSelect
						compact
						copy={copy}
						value={language}
						onValueChange={changeLanguage}
					/>
					{session ? (
						<>
							<Button variant="link" asChild>
								<Link className="max-w-36 truncate" to="/account">
									{session.user.username ?? copy.account}
								</Link>
							</Button>
							<Button
								type="button"
								variant="link"
								disabled={pending}
								onClick={() => void signOut()}
							>
								{copy.signOut}
							</Button>
						</>
					) : (
						<>
							<Button variant="link" asChild>
								<Link to="/login">{copy.signIn}</Link>
							</Button>
							<Button className="hidden sm:inline-flex" asChild>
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
		<footer>
			<div className="page-wrap flex flex-wrap items-center justify-between gap-2 py-6 text-xs text-muted-foreground">
				<p>{copy.footer}</p>
				<p>© {new Date().getFullYear()} Hypertube</p>
			</div>
		</footer>
	);
}
