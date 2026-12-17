import { createFileRoute, Link, redirect } from "@tanstack/react-router";
import {
	AuthCard,
	FormError,
	FormSuccess,
	mutationMessage,
} from "#/components/auth-form";
import { authClient, useAuthMutation } from "#/lib/auth-client";
import { useAppForm } from "#/lib/form-hook";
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
	const { isError, reset, mutateAsync, error, isSuccess } = useAuthMutation(
		(input: ReturnType<typeof forgotPasswordSchema.parse>) =>
			authClient.requestPasswordReset({
				...input,
				redirectTo: "/reset-password",
			}),
	);
	const form = useAppForm({
		defaultValues: { email: "" },
		validators: { onSubmit: forgotPasswordSchema },
		listeners: {
			onChange: () => {
				if (isError) reset();
			},
		},
		onSubmit: async ({ value }) => {
			await mutateAsync(forgotPasswordSchema.parse(value));
		},
	});

	return (
		<AuthCard title={copy.forgotTitle} body={copy.forgotBody}>
			<form.AppForm>
				<form.FormRoot className="grid gap-4" noValidate>
					<FormError message={mutationMessage(error, copy)} />
					<FormSuccess message={isSuccess ? copy.forgotSent : ""} />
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
					<form.SubmitButton disabled={isSuccess}>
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
