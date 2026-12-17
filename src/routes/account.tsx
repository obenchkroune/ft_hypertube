import { createFileRoute, Link, redirect } from "@tanstack/react-router";
import { useState } from "react";
import {
	Field,
	FormError,
	FormSuccess,
	TextField,
} from "#/components/auth-form";
import { LanguageSelect } from "#/components/language-select";
import { Button } from "#/components/ui/button";
import { getAccountSecurity, updateAccount } from "#/lib/auth-server";
import { type Copy, copyFor } from "#/lib/i18n";
import { type AppLanguage, accountSchema } from "#/lib/user-fields";

export const Route = createFileRoute("/account")({
	beforeLoad: ({ context, location }) => {
		if (!context.session) {
			throw redirect({
				to: "/login",
				search: { redirect: location.pathname },
			});
		}
	},
	loader: () => getAccountSecurity(),
	validateSearch: (
		search: Record<string, unknown>,
	): { updated?: "1"; email?: "1" } => {
		const result: { updated?: "1"; email?: "1" } = {};
		if (search.updated === "1") result.updated = "1";
		if (search.email === "1") result.email = "1";
		return result;
	},
	component: AccountPage,
});

function messagesFor(copy: Copy) {
	return {
		firstName: copy.invalidName,
		lastName: copy.invalidName,
		username: copy.invalidUsername,
		email: copy.invalidEmail,
		imageUrl: copy.invalidImage,
		newPassword: copy.weakPassword,
		confirmPassword: copy.passwordsMismatch,
		currentPassword: copy.sessionNotFresh,
	} as Record<string, string>;
}

function AccountPage() {
	const { session, language } = Route.useRouteContext();
	const { hasPassword } = Route.useLoaderData();
	const search = Route.useSearch();
	const copy = copyFor(language);
	const current = session?.user;
	const [values, setValues] = useState({
		firstName: current?.firstName ?? "",
		lastName: current?.lastName ?? "",
		username: current?.username ?? "",
		email: current?.email ?? "",
		imageUrl: current?.image ?? "",
		preferredLanguage: (current?.preferredLanguage === "fr"
			? "fr"
			: "en") as AppLanguage,
		currentPassword: "",
		newPassword: "",
		confirmPassword: "",
	});
	const [errors, setErrors] = useState<Record<string, string>>({});
	const [formError, setFormError] = useState("");
	const [pending, setPending] = useState(false);

	function setField(key: keyof typeof values, value: string) {
		setValues((state) => ({ ...state, [key]: value }));
	}

	async function onSubmit(event: React.FormEvent<HTMLFormElement>) {
		event.preventDefault();
		const parsed = accountSchema.safeParse(values);
		if (!parsed.success) {
			const labels = messagesFor(copy);
			const nextErrors: Record<string, string> = {};
			for (const issue of parsed.error.issues) {
				const key = String(issue.path[0] ?? "form");
				if (!nextErrors[key]) nextErrors[key] = labels[key] ?? copy.invalidForm;
			}
			setErrors(nextErrors);
			setFormError(copy.invalidForm);
			return;
		}
		setErrors({});
		setFormError("");
		setPending(true);
		const result = await updateAccount({ data: parsed.data });
		setPending(false);
		if (!result.ok) {
			setFormError(result.message);
			return;
		}
		const params = new URLSearchParams({ updated: "1" });
		if (result.emailConfirmationSent) params.set("email", "1");
		window.location.assign(`/account?${params.toString()}`);
	}

	const success =
		search.email === "1"
			? copy.emailChangeSent
			: search.updated === "1"
				? copy.profileSaved
				: "";

	return (
		<section className="rise-in mx-auto w-full max-w-4xl px-5 py-12">
			<h1 className="display-title text-5xl sm:text-7xl">
				{copy.accountTitle}
			</h1>
			<p className="mt-3 text-muted-foreground">{copy.accountBody}</p>
			<form
				className="mt-10 grid gap-9"
				onSubmit={(event) => void onSubmit(event)}
				noValidate
			>
				<FormError message={formError} />
				<FormSuccess message={success} />
				<section className="grid gap-5 border-t border-white/15 pt-7">
					<h2 className="eyebrow">{copy.personalInfo}</h2>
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
						id="imageUrl"
						label={copy.profilePicture}
						type="url"
						value={values.imageUrl}
						autoComplete="off"
						error={errors.imageUrl}
						onChange={(value) => setField("imageUrl", value)}
					/>
					<p className="text-sm text-muted-foreground">
						{copy.profilePictureHint}
					</p>
				</section>
				<section className="grid gap-5 border-t border-white/15 pt-7">
					<h2 className="eyebrow">{copy.preferences}</h2>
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
				</section>
				<section className="grid gap-5 border-t border-white/15 pt-7">
					<h2 className="eyebrow">{copy.password}</h2>
					<p className="text-sm text-muted-foreground">
						{hasPassword ? copy.passwordHint : copy.setPasswordHint}
					</p>
					{hasPassword ? (
						<TextField
							id="currentPassword"
							label={copy.currentPassword}
							type="password"
							value={values.currentPassword}
							autoComplete="current-password"
							error={errors.currentPassword}
							onChange={(value) => setField("currentPassword", value)}
						/>
					) : null}
					<TextField
						id="newPassword"
						label={copy.newPassword}
						type="password"
						value={values.newPassword}
						autoComplete="new-password"
						error={errors.newPassword}
						onChange={(value) => setField("newPassword", value)}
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
				</section>
				<div className="flex flex-wrap items-center gap-5">
					<Button type="submit" disabled={pending}>
						{copy.saveProfile}
					</Button>
					{current?.username ? (
						<Link
							to="/users/$username"
							params={{ username: current.username }}
							className="text-sm"
						>
							{copy.viewProfile}
						</Link>
					) : null}
				</div>
			</form>
		</section>
	);
}
