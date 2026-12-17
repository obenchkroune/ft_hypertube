import { createFileRoute, Link } from "@tanstack/react-router";
import { AuthCard, FormError, FormSuccess } from "#/components/auth-form";
import { authClient } from "#/lib/auth-client";
import { copyFor } from "#/lib/i18n";
import { requireGuest } from "#/lib/route-auth";
import { useAuthForm } from "#/lib/use-auth-form";
import { forgotPasswordSchema } from "#/lib/user-fields";

export const Route = createFileRoute("/forgot-password")({
	beforeLoad: ({ context }) => requireGuest({ context }),
	component: ForgotPasswordPage,
});

function ForgotPasswordPage() {
	const { language } = Route.useRouteContext();
	const copy = copyFor(language);
	const { form, mutation, mutationMessage } = useAuthForm({
		schema: forgotPasswordSchema,
		defaultValues: { email: "" },
		request: (input) =>
			authClient.requestPasswordReset({
				...input,
				redirectTo: "/reset-password",
			}),
		copy,
	});

	return (
		<AuthCard title={copy.forgotTitle} body={copy.forgotBody}>
			<form.AppForm>
				<form.FormRoot className="grid gap-4" noValidate>
					<FormError message={mutationMessage} />
					<FormSuccess message={mutation.isSuccess ? copy.forgotSent : ""} />
					<form.AppField name="email">
						{(field) => (
							<field.TextField
								label={copy.email}
								type="email"
								autoComplete="email"
								invalidMessage={copy.invalidEmail}
							/>
						)}
					</form.AppField>
					<form.SubmitButton disabled={mutation.isSuccess}>
						{copy.sendResetLink}
					</form.SubmitButton>
					<Link to="/login" className="text-sm">
						{copy.signIn}
					</Link>
				</form.FormRoot>
			</form.AppForm>
		</AuthCard>
	);
}
