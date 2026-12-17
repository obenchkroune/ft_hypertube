import { createFileRoute, Link, redirect } from "@tanstack/react-router";
import { useState } from "react";
import {
	AuthCard,
	authErrorField,
	Field,
	FormError,
	OAuthButtons,
	readableAuthError,
	TextField,
} from "#/components/auth-form";
import { LanguageSelect } from "#/components/language-select";
import { Button } from "#/components/ui/button";
import { authClient } from "#/lib/auth-client";
import { setPreferredLanguage } from "#/lib/auth-server";
import { type Copy, copyFor } from "#/lib/i18n";
import { registerSchema } from "#/lib/user-fields";

export const Route = createFileRoute("/register")({
	beforeLoad: ({ context }) => {
		if (context.session) throw redirect({ to: "/" });
	},
	component: RegisterPage,
});

function fieldMessages(copy: Copy) {
	return {
		firstName: copy.invalidName,
		lastName: copy.invalidName,
		username: copy.invalidUsername,
		email: copy.invalidEmail,
		password: copy.weakPassword,
		confirmPassword: copy.passwordsMismatch,
		preferredLanguage: copy.genericError,
	} as Record<string, string>;
}

function RegisterPage() {
	const { language, providers } = Route.useRouteContext();
	const copy = copyFor(language);
	const [values, setValues] = useState({
		firstName: "",
		lastName: "",
		username: "",
		email: "",
		password: "",
		confirmPassword: "",
		preferredLanguage: language,
	});
	const [errors, setErrors] = useState<Record<string, string>>({});
	const [formError, setFormError] = useState("");
	const [pending, setPending] = useState(false);

	function setField(key: keyof typeof values, value: string) {
		if (errors[key]) setErrors((current) => ({ ...current, [key]: "" }));
		setValues((current) => ({ ...current, [key]: value }));
	}

	async function onSubmit(event: React.FormEvent<HTMLFormElement>) {
		event.preventDefault();
		const parsed = registerSchema.safeParse(values);
		if (!parsed.success) {
			const messages = fieldMessages(copy);
			const nextErrors: Record<string, string> = {};
			for (const issue of parsed.error.issues) {
				const key = String(issue.path[0] ?? "form");
				if (!nextErrors[key])
					nextErrors[key] = messages[key] ?? copy.invalidForm;
			}
			setErrors(nextErrors);
			setFormError("");
			return;
		}
		setErrors({});
		setFormError("");
		setPending(true);
		const result = await authClient.signUp.email({
			email: parsed.data.email,
			password: parsed.data.password,
			name: `${parsed.data.firstName} ${parsed.data.lastName}`,
			username: parsed.data.username,
			firstName: parsed.data.firstName,
			lastName: parsed.data.lastName,
			preferredLanguage: parsed.data.preferredLanguage,
		});
		setPending(false);
		if (result.error) {
			if (result.error.code === "USERNAME_AND_EMAIL_TAKEN") {
				setErrors({ username: copy.usernameTaken, email: copy.emailTaken });
				return;
			}
			const field = authErrorField(result.error);
			const message = readableAuthError(result.error, copy);
			if (field) setErrors({ [field]: message });
			else setFormError(message);
			return;
		}
		await setPreferredLanguage({ data: parsed.data.preferredLanguage });
		window.location.assign("/");
	}

	return (
		<AuthCard title={copy.registerTitle} body={copy.registerBody}>
			<form
				className="grid gap-4"
				onSubmit={(event) => void onSubmit(event)}
				noValidate
			>
				<FormError message={formError} />
				<div className="grid gap-4 sm:grid-cols-2">
					<TextField
						id="firstName"
						label={copy.firstName}
						value={values.firstName}
						autoComplete="given-name"
						error={errors.firstName}
						onChange={(value) => setField("firstName", value)}
					/>
					<TextField
						id="lastName"
						label={copy.lastName}
						value={values.lastName}
						autoComplete="family-name"
						error={errors.lastName}
						onChange={(value) => setField("lastName", value)}
					/>
				</div>
				<TextField
					id="username"
					label={copy.username}
					value={values.username}
					autoComplete="username"
					error={errors.username}
					onChange={(value) => setField("username", value)}
				/>
				<TextField
					id="email"
					label={copy.email}
					type="email"
					value={values.email}
					autoComplete="email"
					error={errors.email}
					onChange={(value) => setField("email", value)}
				/>
				<TextField
					id="password"
					label={copy.password}
					type="password"
					value={values.password}
					autoComplete="new-password"
					error={errors.password}
					onChange={(value) => setField("password", value)}
				/>
				<TextField
					id="confirmPassword"
					label={copy.confirmPassword}
					type="password"
					value={values.confirmPassword}
					autoComplete="new-password"
					error={errors.confirmPassword}
					onChange={(value) => setField("confirmPassword", value)}
				/>
				<Field
					id="preferredLanguage"
					label={copy.preferredLanguage}
					error={errors.preferredLanguage}
				>
					<LanguageSelect
						copy={copy}
						value={values.preferredLanguage}
						error={errors.preferredLanguage}
						onValueChange={(next) => setField("preferredLanguage", next)}
					/>
				</Field>
				<Button type="submit" disabled={pending}>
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
