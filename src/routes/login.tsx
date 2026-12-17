import { useForm } from "@tanstack/react-form";
import { createFileRoute, Link, redirect } from "@tanstack/react-router";
import { LogIn } from "lucide-react";
import {
	AuthCard,
	authFormErrors,
	FormError,
	OAuthButtons,
	TextField,
} from "#/components/auth-form";
import { Button } from "#/components/ui/button";
import { authClient, useAuthMutation } from "#/lib/auth-client";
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
	const { isPending, isError, reset, mutate, error } = useAuthMutation(
		(input: ReturnType<typeof loginSchema.parse>) =>
			authClient.signIn.username(input),
		() => window.location.assign(next ?? "/"),
	);
	const form = useForm({
		defaultValues: { username: "", password: "" },
		validators: { onSubmit: loginSchema },
		listeners: {
			onChange: () => {
				if (isError) reset();
			},
		},
		onSubmit: ({ value }) => mutate(loginSchema.parse(value)),
	});
	const { errors, formError } = authFormErrors(error, copy);
	return (
		<AuthCard title={copy.loginTitle} body={copy.loginBody}>
			<form
				className="grid gap-4"
				onSubmit={(event) => {
					event.preventDefault();
					if (!isPending) void form.handleSubmit();
				}}
				noValidate
			>
				<FormError message={formError} />
				<form.Field name="username">
					{(field) => (
						<TextField
							field={field}
							label={copy.username}
							autoComplete="username"
							invalidMessage={copy.invalidUsername}
							serverError={errors.username}
						/>
					)}
				</form.Field>
				<form.Field name="password">
					{(field) => (
						<TextField
							field={field}
							label={copy.password}
							type="password"
							autoComplete="current-password"
							invalidMessage={copy.weakPassword}
							serverError={errors.password}
						/>
					)}
				</form.Field>
				<Link to="/forgot-password" className="text-sm">
					{copy.forgotPassword}
				</Link>
				<Button type="submit" disabled={isPending}>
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
