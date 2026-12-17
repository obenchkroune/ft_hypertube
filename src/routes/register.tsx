import { useForm } from "@tanstack/react-form";
import { createFileRoute, Link, redirect } from "@tanstack/react-router";
import {
	AuthCard,
	authFormErrors,
	Field,
	FormError,
	OAuthButtons,
	TextField,
} from "#/components/auth-form";
import { LanguageSelect } from "#/components/language-select";
import { Button } from "#/components/ui/button";
import { authClient, useAuthMutation } from "#/lib/auth-client";
import { setPreferredLanguage } from "#/lib/auth-server";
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
	const { isPending, isError, reset, mutate, error } = useAuthMutation(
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
	const form = useForm({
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
		onSubmit: ({ value }) => mutate(registerSchema.parse(value)),
	});
	const { errors, formError } = authFormErrors(error, copy);
	return (
		<AuthCard title={copy.registerTitle} body={copy.registerBody}>
			<form
				className="grid gap-4"
				onSubmit={(event) => {
					event.preventDefault();
					if (!isPending) void form.handleSubmit();
				}}
				noValidate
			>
				<FormError message={formError} />
				<div className="grid gap-4">
					<form.Field name="firstName">
						{(field) => (
							<TextField
								field={field}
								label={copy.firstName}
								autoComplete="given-name"
								invalidMessage={copy.invalidName}
								serverError={errors.firstName}
							/>
						)}
					</form.Field>
					<form.Field name="lastName">
						{(field) => (
							<TextField
								field={field}
								label={copy.lastName}
								autoComplete="family-name"
								invalidMessage={copy.invalidName}
								serverError={errors.lastName}
							/>
						)}
					</form.Field>
				</div>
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
				<form.Field name="email">
					{(field) => (
						<TextField
							field={field}
							label={copy.email}
							type="email"
							autoComplete="email"
							invalidMessage={copy.invalidEmail}
							serverError={errors.email}
						/>
					)}
				</form.Field>
				<form.Field name="password">
					{(field) => (
						<TextField
							field={field}
							label={copy.password}
							type="password"
							autoComplete="new-password"
							invalidMessage={copy.weakPassword}
							serverError={errors.password}
						/>
					)}
				</form.Field>
				<form.Field name="confirmPassword">
					{(field) => (
						<TextField
							field={field}
							label={copy.confirmPassword}
							type="password"
							autoComplete="new-password"
							invalidMessage={copy.passwordsMismatch}
							serverError={errors.confirmPassword}
						/>
					)}
				</form.Field>
				<form.Field name="preferredLanguage">
					{(field) => {
						const error = field.state.meta.errors.length
							? copy.invalidForm
							: undefined;
						return (
							<Field
								id="preferredLanguage"
								label={copy.preferredLanguage}
								error={error}
							>
								<LanguageSelect
									copy={copy}
									value={field.state.value}
									error={error}
									onValueChange={field.handleChange}
								/>
							</Field>
						);
					}}
				</form.Field>
				<Button type="submit" disabled={isPending}>
					{copy.signUp}
				</Button>
			</form>
			<div className="mt-6 grid gap-4">
				<OAuthButtons copy={copy} providers={providers} callbackURL="/" />
				<p className="text-sm text-muted-foreground">
					{copy.hasAccount} <Link to="/login">{copy.signIn}</Link>
				</p>
			</div>
		</AuthCard>
	);
}
