import { useForm } from "@tanstack/react-form";
import { createFileRoute, Link } from "@tanstack/react-router";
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
	const { isPending, isError, reset, mutate, error, isSuccess } =
		useAuthMutation((input: ReturnType<typeof resetPasswordSchema.parse>) =>
			authClient.resetPassword({
				newPassword: input.password,
				token: input.token,
			}),
		);
	const form = useForm({
		defaultValues: {
			token: search.token ?? "",
			password: "",
			confirmPassword: "",
		},
		validators: { onSubmit: resetPasswordSchema },
		listeners: {
			onChange: () => {
				if (isError) reset();
			},
		},
		onSubmit: ({ value }) => mutate(resetPasswordSchema.parse(value)),
	});
	return (
		<AuthCard title={copy.resetTitle} body={copy.resetBody}>
			<form
				className="grid gap-4"
				onSubmit={(event) => {
					event.preventDefault();
					if (!isPending && !isSuccess && search.token)
						void form.handleSubmit();
				}}
				noValidate
			>
				<form.Subscribe selector={(state) => state.isValid}>
					{(valid) => (
						<FormError
							message={
								mutationMessage(error, copy) ||
								(search.error || !search.token ? copy.missingToken : "") ||
								(valid ? "" : copy.invalidForm)
							}
						/>
					)}
				</form.Subscribe>
				<FormSuccess message={isSuccess ? copy.resetSuccess : ""} />
				<form.Field name="password">
					{(field) => (
						<TextField
							field={field}
							label={copy.newPassword}
							type="password"
							autoComplete="new-password"
							invalidMessage={copy.weakPassword}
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
						/>
					)}
				</form.Field>
				<Button
					type="submit"
					disabled={isPending || isSuccess || !search.token}
				>
					{copy.updatePassword}
				</Button>
				<Link to="/login" className="text-sm">
					{copy.signIn}
				</Link>
			</form>
		</AuthCard>
	);
}
