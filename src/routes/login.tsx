import { createFileRoute, Link } from "@tanstack/react-router";
import { LogIn } from "lucide-react";
import { AuthCard, FormError, OAuthButtons } from "#/components/auth-form";
import { authClient } from "#/lib/auth-client";
import { copyFor } from "#/lib/i18n";
import { requireGuest } from "#/lib/route-auth";
import { useAuthForm } from "#/lib/use-auth-form";
import { loginSchema, safeRedirect } from "#/lib/user-fields";

export const Route = createFileRoute("/login")({
	validateSearch: (search: Record<string, unknown>): { redirect?: string } => {
		const redirectTo = safeRedirect(search.redirect);
		return redirectTo ? { redirect: redirectTo } : {};
	},
	beforeLoad: ({ context }) => requireGuest({ context }),
	component: LoginPage,
});

function LoginPage() {
	const { language, providers } = Route.useRouteContext();
	const { redirect: next } = Route.useSearch();
	const copy = copyFor(language);
	const { form, errors, formError } = useAuthForm({
		schema: loginSchema,
		defaultValues: { username: "", password: "" },
		request: (input) => authClient.signIn.username(input),
		onSuccess: () => window.location.assign(next ?? "/"),
		copy,
	});

	return (
		<AuthCard title={copy.loginTitle} body={copy.loginBody}>
			<form.AppForm>
				<form.FormRoot className="grid gap-4" noValidate>
					<FormError message={formError} />
					<form.AppField name="username">
						{(field) => (
							<field.TextField
								label={copy.username}
								autoComplete="username"
								invalidMessage={copy.invalidUsername}
								serverError={errors.username}
							/>
						)}
					</form.AppField>
					<form.AppField name="password">
						{(field) => (
							<field.TextField
								label={copy.password}
								type="password"
								autoComplete="current-password"
								invalidMessage={copy.weakPassword}
								serverError={errors.password}
							/>
						)}
					</form.AppField>
					<Link to="/forgot-password" className="text-sm">
						{copy.forgotPassword}
					</Link>
					<form.SubmitButton>
						<LogIn aria-hidden="true" />
						{copy.signIn}
					</form.SubmitButton>
				</form.FormRoot>
			</form.AppForm>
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
