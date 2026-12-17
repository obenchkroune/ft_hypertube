import { Github } from "lucide-react";
import type { ReactNode } from "react";
import { CinemaBackdrop } from "#/components/cinema-backdrop";
import { Button } from "#/components/ui/button";
import { Input } from "#/components/ui/input";
import { Label } from "#/components/ui/label";
import { AuthFailure, authClient, useAuthMutation } from "#/lib/auth-client";
import type { Copy } from "#/lib/i18n";

export function AuthCard({
	title,
	body,
	children,
}: {
	title: string;
	body: string;
	children: ReactNode;
}) {
	return (
		<section className="page-wrap flex flex-1 items-center py-10">
			<CinemaBackdrop dimmed />
			<div className="rise-in w-full max-w-md">
				<h1 className="display-title text-5xl sm:text-6xl">{title}</h1>
				<p className="mt-3 text-sm leading-6 text-foreground/75">{body}</p>
				<div className="mt-6">{children}</div>
			</div>
		</section>
	);
}

export function Field({
	id,
	label,
	error,
	children,
}: {
	id: string;
	label: string;
	error?: string;
	children: ReactNode;
}) {
	return (
		<div className="grid gap-2">
			<Label
				htmlFor={id}
				className="text-[0.7rem] font-semibold uppercase tracking-[0.14em] text-foreground/75"
			>
				{label}
			</Label>
			{children}
			<ErrorMessage id={`${id}-error`} message={error} />
		</div>
	);
}

export function TextField({
	field,
	label,
	type = "text",
	invalidMessage,
	serverError,
	autoComplete,
}: {
	field: {
		name: string;
		state: { value: string; meta: { errors: readonly unknown[] } };
		handleChange: (value: string) => void;
		handleBlur: () => void;
	};
	label: string;
	type?: string;
	invalidMessage: string;
	serverError?: string;
	autoComplete?: string;
}) {
	const { name: id } = field;
	const error = field.state.meta.errors.length ? invalidMessage : serverError;
	return (
		<Field id={id} label={label} error={error}>
			<Input
				id={id}
				name={id}
				type={type}
				value={field.state.value}
				autoComplete={autoComplete}
				aria-invalid={error ? true : undefined}
				aria-describedby={error ? `${id}-error` : undefined}
				onBlur={field.handleBlur}
				onChange={(event) => field.handleChange(event.target.value)}
			/>
		</Field>
	);
}

function ErrorMessage({ id, message }: { id?: string; message?: string }) {
	if (!message) return null;
	return (
		<div className={id ? "error-reveal [--error-gap:0.5rem]" : "error-reveal"}>
			<div className="overflow-hidden">
				<p
					id={id}
					role="alert"
					className={
						id
							? "text-sm text-destructive"
							: "rounded-md border border-destructive/30 bg-destructive/10 px-3 py-2 text-sm text-destructive"
					}
				>
					{message}
				</p>
			</div>
		</div>
	);
}

export function FormError({ message }: { message: string }) {
	return <ErrorMessage message={message} />;
}

export function FormSuccess({ message }: { message: string }) {
	if (!message) return null;
	return (
		<output className="block rounded-md border border-emerald-400/40 bg-emerald-400/10 px-3 py-2 text-sm text-foreground">
			{message}
		</output>
	);
}

const authErrorCodes: Record<string, { message: keyof Copy; field?: string }> =
	{
		INVALID_USERNAME_OR_PASSWORD: {
			message: "invalidCredentials",
			field: "password",
		},
		INVALID_EMAIL_OR_PASSWORD: {
			message: "invalidCredentials",
			field: "password",
		},
		USERNAME_IS_ALREADY_TAKEN: { message: "usernameTaken", field: "username" },
		USER_ALREADY_EXISTS: { message: "emailTaken", field: "email" },
		USER_ALREADY_EXISTS_USE_ANOTHER_EMAIL: {
			message: "emailTaken",
			field: "email",
		},
		PASSWORD_TOO_SHORT: { message: "weakPassword", field: "password" },
		PASSWORD_TOO_LONG: { message: "weakPassword", field: "password" },
		INVALID_USERNAME: { message: "invalidUsername", field: "username" },
		SESSION_NOT_FRESH: { message: "sessionNotFresh" },
	};

function authErrorField(error: { code?: string }) {
	return error.code ? authErrorCodes[error.code]?.field : undefined;
}

function readableAuthError(
	error: { code?: string; message?: string } | null | undefined,
	copy: Copy,
) {
	if (!error) return copy.genericError;
	const key = error.code ? authErrorCodes[error.code]?.message : undefined;
	if (key) return copy[key];
	if (error.message?.toLowerCase().includes("letter and a number")) {
		return copy.weakPassword;
	}
	return error.message || copy.genericError;
}

export function OAuthButtons({
	copy,
	providers,
	callbackURL,
}: {
	copy: Copy;
	providers: { fortytwo: boolean; github: boolean };
	callbackURL: string;
}) {
	const social = useAuthMutation((provider: "fortytwo" | "github") =>
		authClient.signIn.social({ provider, callbackURL }),
	);
	return (
		<div className="grid gap-3">
			<FormError message={mutationMessage(social.error, copy)} />
			<p className="mb-3 flex items-center gap-4 text-sm text-muted-foreground before:h-px before:flex-1 before:bg-linear-to-l before:from-foreground/20 before:to-transparent after:h-px after:flex-1 after:bg-linear-to-r after:from-foreground/20 after:to-transparent">
				{copy.orContinueWith}
			</p>
			<Button
				type="button"
				variant="outline"
				disabled={social.isPending || !providers.fortytwo}
				title={providers.fortytwo ? undefined : copy.providerUnavailable}
				onClick={() => social.mutate("fortytwo")}
			>
				<svg aria-hidden="true" viewBox="0 0 24 24" fill="currentColor">
					<path d="M0 13.5 8.8 3.2h4.4l-8.1 9.5h8.1v8H8.8v-4.4H0zM15 7.6l4.5-4.4H15zm4.5 0L15 12v4.3h4.5v-4.4L24 7.5V3.2zM24 12l-4.5 4.3H24z" />
				</svg>
				{copy.continueWith42}
			</Button>
			<Button
				type="button"
				variant="outline"
				disabled={social.isPending || !providers.github}
				title={providers.github ? undefined : copy.providerUnavailable}
				onClick={() => social.mutate("github")}
			>
				<Github aria-hidden="true" />
				{copy.continueWithGithub}
			</Button>
		</div>
	);
}

export function mutationMessage(error: Error | null, copy: Copy) {
	if (!error) return "";
	return readableAuthError(
		error instanceof AuthFailure ? error.issue : null,
		copy,
	);
}

export function authFormErrors(error: Error | null, copy: Copy) {
	const issue = error instanceof AuthFailure ? error.issue : undefined;
	const field = issue && authErrorField(issue);
	const message = mutationMessage(error, copy);
	const duplicate = issue?.code === "USERNAME_AND_EMAIL_TAKEN";
	const errors: Record<string, string> = duplicate
		? { username: copy.usernameTaken, email: copy.emailTaken }
		: field
			? { [field]: message }
			: {};
	const formError = field || duplicate ? "" : message;

	return { errors, formError };
}
