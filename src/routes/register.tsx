import { createFileRoute, Link, redirect } from "@tanstack/react-router";
import {
	AuthCard,
	authFormErrors,
	FormError,
	OAuthButtons,
} from "#/components/auth-form";
import { authClient, useAuthMutation } from "#/lib/auth-client";
import { setPreferredLanguage } from "#/lib/auth-server";
import { useAppForm } from "#/lib/form-hook";
import { copyFor } from "#/lib/i18n";
import { registerSchema } from "#/lib/user-fields";

export const Route = createFileRoute("/register")({
	beforeLoad: ({ context }) => {
		if (context.session) throw redirect({ to: "/" });
	},
	component: RegisterPage,
});

function RegisterPage() {
	const { language, providers } = Route.useRouteContext();
	const copy = copyFor(language);
	const { isError, reset, mutateAsync, error } = useAuthMutation(
		({
			confirmPassword: _,
			...identity
		}: ReturnType<typeof registerSchema.parse>) =>
			authClient.signUp.email({
				...identity,
				name: `${identity.firstName} ${identity.lastName}`,
			}),
		async (input) => {
			await setPreferredLanguage({ data: input.preferredLanguage });
			window.location.assign("/");
		},
	);
	const form = useAppForm({
		defaultValues: {
			firstName: "",
			lastName: "",
			username: "",
			email: "",
			password: "",
			confirmPassword: "",
			preferredLanguage: language,
		},
		validators: { onSubmit: registerSchema },
		listeners: {
			onChange: () => {
				if (isError) reset();
			},
		},
		onSubmit: async ({ value }) => {
			await mutateAsync(registerSchema.parse(value));
		},
	});
	const { errors, formError } = authFormErrors(error, copy);
	return (
		<AuthCard title={copy.registerTitle} body={copy.registerBody}>
			<form.AppForm>
				<form.FormRoot className="grid gap-4" noValidate>
					<FormError message={formError} />
					<div className="grid gap-4">
						<form.AppField name="firstName">
							{(field) => (
								<field.TextField
									label={copy.firstName}
									autoComplete="given-name"
									invalidMessage={copy.invalidName}
									serverError={errors.firstName}
								/>
							)}
						</form.AppField>
						<form.AppField name="lastName">
							{(field) => (
								<field.TextField
									label={copy.lastName}
									autoComplete="family-name"
									invalidMessage={copy.invalidName}
									serverError={errors.lastName}
								/>
							)}
						</form.AppField>
					</div>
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
					<form.AppField name="email">
						{(field) => (
							<field.TextField
								label={copy.email}
								type="email"
								autoComplete="email"
								invalidMessage={copy.invalidEmail}
								serverError={errors.email}
							/>
						)}
					</form.AppField>
					<form.AppField name="password">
						{(field) => (
							<field.TextField
								label={copy.password}
								type="password"
								autoComplete="new-password"
								invalidMessage={copy.weakPassword}
								serverError={errors.password}
							/>
						)}
					</form.AppField>
					<form.AppField name="confirmPassword">
						{(field) => (
							<field.TextField
								label={copy.confirmPassword}
								type="password"
								autoComplete="new-password"
								invalidMessage={copy.passwordsMismatch}
								serverError={errors.confirmPassword}
							/>
						)}
					</form.AppField>
					<form.AppField name="preferredLanguage">
						{(field) => (
							<field.LanguageField
								copy={copy}
								label={copy.preferredLanguage}
								invalidMessage={copy.invalidForm}
							/>
						)}
					</form.AppField>
					<form.SubmitButton>{copy.signUp}</form.SubmitButton>
				</form.FormRoot>
			</form.AppForm>
			<div className="mt-6 grid gap-4">
				<OAuthButtons copy={copy} providers={providers} callbackURL="/" />
				<p className="text-sm text-muted-foreground">
					{copy.hasAccount} <Link to="/login">{copy.signIn}</Link>
				</p>
			</div>
		</AuthCard>
	);
}
