import { createFileRoute, Link, redirect } from "@tanstack/react-router";
import { LogIn } from "lucide-react";
import { useState } from "react";
import {
	AuthCard,
	authErrorField,
	FormError,
	OAuthButtons,
	readableAuthError,
	TextField,
} from "#/components/auth-form";
import { Button } from "#/components/ui/button";
import { authClient } from "#/lib/auth-client";
import { copyFor } from "#/lib/i18n";
import { loginSchema, safeRedirect } from "#/lib/user-fields";

export const Route = createFileRoute("/login")({
	validateSearch: (search: Record<string, unknown>): { redirect?: string } => {
		const redirectTo = safeRedirect(search.redirect);
		return redirectTo ? { redirect: redirectTo } : {};
	},
	beforeLoad: ({ context }) => {
		if (context.session) throw redirect({ to: "/" });
	},
	component: LoginPage,
});

function LoginPage() {
	const { language, providers } = Route.useRouteContext();
	const { redirect: next } = Route.useSearch();
	const copy = copyFor(language);
	const [username, setUsername] = useState("");
	const [password, setPassword] = useState("");
	const [errors, setErrors] = useState<Record<string, string>>({});
	const [formError, setFormError] = useState("");
	const [pending, setPending] = useState(false);

	async function onSubmit(event: React.FormEvent<HTMLFormElement>) {
		event.preventDefault();
		const parsed = loginSchema.safeParse({ username, password });
		if (!parsed.success) {
			setFormError("");
			setErrors({
				username: parsed.error.issues.some(
					(issue) => issue.path[0] === "username",
				)
					? copy.invalidUsername
					: "",
				password: parsed.error.issues.some(
					(issue) => issue.path[0] === "password",
				)
					? copy.weakPassword
					: "",
			});
			return;
		}
		setErrors({});
		setFormError("");
		setPending(true);
		const result = await authClient.signIn.username({
			username: parsed.data.username,
			password: parsed.data.password,
		});
		setPending(false);
		if (result.error) {
			const field = authErrorField(result.error);
			const message = readableAuthError(result.error, copy);
			if (field) setErrors({ [field]: message });
			else setFormError(message);
			return;
		}
		window.location.assign(next ?? "/");
	}

	return (
		<AuthCard title={copy.loginTitle} body={copy.loginBody}>
			<form
				className="grid gap-4"
				onSubmit={(event) => void onSubmit(event)}
				noValidate
			>
				<FormError message={formError} />
				<TextField
					id="username"
					label={copy.username}
					value={username}
					autoComplete="username"
					error={errors.username}
					onChange={(value) => {
						setUsername(value);
						setErrors({});
					}}
				/>
				<TextField
					id="password"
					label={copy.password}
					type="password"
					value={password}
					autoComplete="current-password"
					error={errors.password}
					onChange={(value) => {
						setPassword(value);
						setErrors((current) => ({ ...current, password: "" }));
					}}
				/>
				<Link to="/forgot-password" className="text-sm">
					{copy.forgotPassword}
				</Link>
				<Button type="submit" disabled={pending}>
					<LogIn aria-hidden="true" />
					{copy.signIn}
				</Button>
			</form>
			<div className="mt-6 grid gap-4">
				<OAuthButtons
					copy={copy}
					providers={providers}
					callbackURL={next ?? "/"}
				/>
				<p className="text-sm text-muted-foreground">
					{copy.noAccount} <Link to="/register">{copy.signUp}</Link>
				</p>
			</div>
		</AuthCard>
	);
}
