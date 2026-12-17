import { useForm } from "@tanstack/react-form";
import { createFileRoute, Link, redirect } from "@tanstack/react-router";
import {
	AuthCard,
	FormError,
	FormSuccess,
	mutationMessage,
	TextField,
} from "#/components/auth-form";
import { Button } from "#/components/ui/button";
import { authClient, useAuthMutation } from "#/lib/auth-client";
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
	const { isPending, isError, reset, mutate, error, isSuccess } =
		useAuthMutation((input: ReturnType<typeof forgotPasswordSchema.parse>) =>
			authClient.requestPasswordReset({
				...input,
				redirectTo: "/reset-password",
			}),
		);
	const form = useForm({
		defaultValues: { email: "" },
		validators: { onSubmit: forgotPasswordSchema },
		listeners: {
			onChange: () => {
				if (isError) reset();
			},
		},
		onSubmit: ({ value }) => mutate(forgotPasswordSchema.parse(value)),
	});

	return (
		<AuthCard title={copy.forgotTitle} body={copy.forgotBody}>
			<form
				className="grid gap-4"
				onSubmit={(event) => {
					event.preventDefault();
					if (!isPending) void form.handleSubmit();
				}}
				noValidate
			>
				<FormError message={mutationMessage(error, copy)} />
				<FormSuccess message={isSuccess ? copy.forgotSent : ""} />
				<form.Field name="email">
					{(field) => (
						<TextField
							field={field}
							label={copy.email}
							type="email"
							autoComplete="email"
							invalidMessage={copy.invalidEmail}
						/>
					)}
				</form.Field>
				<Button type="submit" disabled={isPending}>
					{copy.sendResetLink}
				</Button>
				<Link to="/login" className="text-sm">
					{copy.signIn}
				</Link>
			</form>
		</AuthCard>
	);
}
