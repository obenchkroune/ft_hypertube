import { Github } from "lucide-react";
import type { ReactNode } from "react";
import { CinemaBackdrop } from "#/components/cinema-backdrop";
import { FormError } from "#/components/form-shell";
import { Button } from "#/components/ui/button";
import { authClient, useAuthMutation } from "#/lib/auth-client";
import { mutationMessage } from "#/lib/auth-form-errors";
import type { Copy } from "#/lib/i18n";

export { Field, FormError, FormSuccess } from "#/components/form-shell";
export { authFormErrors, mutationMessage } from "#/lib/auth-form-errors";

export function AuthCard({
	title,
	body,
	children,
}: {
	title: string;
	body: string;
	children: ReactNode;
}) {
	return (
		<section className="page-wrap flex flex-1 items-center py-10">
			<CinemaBackdrop dimmed />
			<div className="rise-in w-full max-w-md">
				<h1 className="display-title text-5xl sm:text-6xl">{title}</h1>
				<p className="mt-3 text-sm leading-6 text-foreground/75">{body}</p>
				<div className="mt-6">{children}</div>
			</div>
		</section>
	);
}

export function OAuthButtons({
	copy,
	providers,
	callbackURL,
}: {
	copy: Copy;
	providers: { fortytwo: boolean; github: boolean };
	callbackURL: string;
}) {
	const social = useAuthMutation((provider: "fortytwo" | "github") =>
		authClient.signIn.social({ provider, callbackURL }),
	);
	return (
		<div className="grid gap-3">
			<FormError message={mutationMessage(social.error, copy)} />
			<p className="mb-3 flex items-center gap-4 text-sm text-muted-foreground before:h-px before:flex-1 before:bg-linear-to-l before:from-foreground/20 before:to-transparent after:h-px after:flex-1 after:bg-linear-to-r after:from-foreground/20 after:to-transparent">
				{copy.orContinueWith}
			</p>
			<Button
				type="button"
				variant="outline"
				disabled={social.isPending || !providers.fortytwo}
				title={providers.fortytwo ? undefined : copy.providerUnavailable}
				onClick={() => social.mutate("fortytwo")}
			>
				<svg aria-hidden="true" viewBox="0 0 24 24" fill="currentColor">
					<path d="M0 13.5 8.8 3.2h4.4l-8.1 9.5h8.1v8H8.8v-4.4H0zM15 7.6l4.5-4.4H15zm4.5 0L15 12v4.3h4.5v-4.4L24 7.5V3.2zM24 12l-4.5 4.3H24z" />
				</svg>
				{copy.continueWith42}
			</Button>
			<Button
				type="button"
				variant="outline"
				disabled={social.isPending || !providers.github}
				title={providers.github ? undefined : copy.providerUnavailable}
				onClick={() => social.mutate("github")}
			>
				<Github aria-hidden="true" />
				{copy.continueWithGithub}
			</Button>
		</div>
	);
}
