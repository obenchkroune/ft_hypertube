import { createFileRoute, Link } from "@tanstack/react-router";
import { useState } from "react";
import {
	AuthCard,
	FormError,
	FormSuccess,
	readableAuthError,
	TextField,
} from "#/components/auth-form";
import { Button } from "#/components/ui/button";
import { authClient } from "#/lib/auth-client";
import { copyFor } from "#/lib/i18n";
import { resetPasswordSchema } from "#/lib/user-fields";

export const Route = createFileRoute("/reset-password")({
	validateSearch: (
		search: Record<string, unknown>,
	): { token?: string; error?: string } => {
		const result: { token?: string; error?: string } = {};
		if (typeof search.token === "string" && search.token)
			result.token = search.token;
		if (typeof search.error === "string" && search.error)
			result.error = search.error;
		return result;
	},
	component: ResetPasswordPage,
});

function ResetPasswordPage() {
	const { language } = Route.useRouteContext();
	const search = Route.useSearch();
	const copy = copyFor(language);
	const [password, setPassword] = useState("");
	const [confirmPassword, setConfirmPassword] = useState("");
	const [errors, setErrors] = useState<Record<string, string>>({});
	const [formError, setFormError] = useState(
		search.error ? copy.missingToken : "",
	);
	const [done, setDone] = useState(false);
	const [pending, setPending] = useState(false);

	async function onSubmit(event: React.FormEvent<HTMLFormElement>) {
		event.preventDefault();
		const parsed = resetPasswordSchema.safeParse({
			token: search.token,
			password,
			confirmPassword,
		});
		if (!parsed.success) {
			const nextErrors: Record<string, string> = {};
			for (const issue of parsed.error.issues) {
				const key = String(issue.path[0] ?? "form");
				if (key === "token") nextErrors.form = copy.missingToken;
				if (key === "password") nextErrors.password = copy.weakPassword;
				if (key === "confirmPassword")
					nextErrors.confirmPassword = copy.passwordsMismatch;
			}
			setErrors(nextErrors);
			setFormError(nextErrors.form || copy.invalidForm);
			return;
		}
		setErrors({});
		setFormError("");
		setPending(true);
		const result = await authClient.resetPassword({
			newPassword: parsed.data.password,
			token: parsed.data.token,
		});
		setPending(false);
		if (result.error) {
			setFormError(readableAuthError(result.error, copy));
			return;
		}
		setDone(true);
	}

	return (
		<AuthCard title={copy.resetTitle} body={copy.resetBody}>
			<form
				className="grid gap-4"
				onSubmit={(event) => void onSubmit(event)}
				noValidate
			>
				<FormError message={formError} />
				<FormSuccess message={done ? copy.resetSuccess : ""} />
				<TextField
					id="password"
					label={copy.newPassword}
					type="password"
					value={password}
					autoComplete="new-password"
					error={errors.password}
					onChange={setPassword}
				/>
				<TextField
					id="confirmPassword"
					label={copy.confirmPassword}
					type="password"
					value={confirmPassword}
					autoComplete="new-password"
					error={errors.confirmPassword}
					onChange={setConfirmPassword}
				/>
				<Button type="submit" disabled={pending || done || !search.token}>
					{copy.updatePassword}
				</Button>
				<Link to="/login" className="text-sm">
					{copy.signIn}
				</Link>
			</form>
		</AuthCard>
	);
}
