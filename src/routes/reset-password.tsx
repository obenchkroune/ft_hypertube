import { createFileRoute, Link } from "@tanstack/react-router";
import { AuthCard, FormError, FormSuccess } from "#/components/auth-form";
import { authClient } from "#/lib/auth-client";
import { copyFor } from "#/lib/i18n";
import { useAuthForm } from "#/lib/use-auth-form";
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
	const { form, mutation, mutationMessage } = useAuthForm({
		schema: resetPasswordSchema,
		defaultValues: {
			token: search.token ?? "",
			password: "",
			confirmPassword: "",
		},
		request: (input) =>
			authClient.resetPassword({
				newPassword: input.password,
				token: input.token,
			}),
		copy,
		onSubmit: async ({ parse, mutateAsync, mutation }) => {
			if (!search.token || mutation.isSuccess) return;
			await mutateAsync(parse());
		},
	});
	return (
		<AuthCard title={copy.resetTitle} body={copy.resetBody}>
			<form.AppForm>
				<form.FormRoot className="grid gap-4" noValidate>
					<form.Subscribe selector={(state) => state.isValid}>
						{(valid) => (
							<FormError
								message={
									mutationMessage ||
									(search.error || !search.token ? copy.missingToken : "") ||
									(valid ? "" : copy.invalidForm)
								}
							/>
						)}
					</form.Subscribe>
					<FormSuccess message={mutation.isSuccess ? copy.resetSuccess : ""} />
					<form.AppField name="password">
						{(field) => (
							<field.TextField
								label={copy.newPassword}
								type="password"
								autoComplete="new-password"
								invalidMessage={copy.weakPassword}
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
							/>
						)}
					</form.AppField>
					<form.SubmitButton disabled={mutation.isSuccess || !search.token}>
						{copy.updatePassword}
					</form.SubmitButton>
					<Link to="/login" className="text-sm">
						{copy.signIn}
					</Link>
				</form.FormRoot>
			</form.AppForm>
		</AuthCard>
	);
}
