import { createFileRoute, Link, redirect } from "@tanstack/react-router";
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
import { forgotPasswordSchema } from "#/lib/user-fields";

export const Route = createFileRoute("/forgot-password")({
	beforeLoad: ({ context }) => {
		if (context.session) throw redirect({ to: "/" });
	},
	component: ForgotPasswordPage,
});

function ForgotPasswordPage() {
	const { language } = Route.useRouteContext();
	const copy = copyFor(language);
	const [email, setEmail] = useState("");
	const [error, setError] = useState("");
	const [fieldError, setFieldError] = useState("");
	const [sent, setSent] = useState(false);
	const [pending, setPending] = useState(false);

	async function onSubmit(event: React.FormEvent<HTMLFormElement>) {
		event.preventDefault();
		const parsed = forgotPasswordSchema.safeParse({ email });
		if (!parsed.success) {
			setFieldError(copy.invalidEmail);
			setSent(false);
			return;
		}
		setFieldError("");
		setError("");
		setPending(true);
		const result = await authClient.requestPasswordReset({
			email: parsed.data.email,
			redirectTo: "/reset-password",
		});
		setPending(false);
		if (result.error) {
			setError(readableAuthError(result.error, copy));
			return;
		}
		setSent(true);
	}

	return (
		<AuthCard title={copy.forgotTitle} body={copy.forgotBody}>
			<form
				className="grid gap-4"
				onSubmit={(event) => void onSubmit(event)}
				noValidate
			>
				<FormError message={error} />
				<FormSuccess message={sent ? copy.forgotSent : ""} />
				<TextField
					id="email"
					label={copy.email}
					type="email"
					value={email}
					autoComplete="email"
					error={fieldError}
					onChange={setEmail}
				/>
				<Button type="submit" disabled={pending}>
					{copy.sendResetLink}
				</Button>
				<Link to="/login" className="text-sm">
					{copy.signIn}
				</Link>
			</form>
		</AuthCard>
	);
}
