import type { ReactNode } from "react";
import { CinemaBackdrop } from "#/components/cinema-backdrop";
import { Button } from "#/components/ui/button";
import { Input } from "#/components/ui/input";
import { Label } from "#/components/ui/label";
import { authClient } from "#/lib/auth-client";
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
			{error ? (
				<p role="alert" id={`${id}-error`} className="text-sm text-destructive">
					{error}
				</p>
			) : null}
		</div>
	);
}

export function TextField({
	id,
	label,
	type = "text",
	value,
	error,
	autoComplete,
	onChange,
}: {
	id: string;
	label: string;
	type?: string;
	value: string;
	error?: string;
	autoComplete?: string;
	onChange: (value: string) => void;
}) {
	return (
		<Field id={id} label={label} error={error}>
			<Input
				id={id}
				name={id}
				type={type}
				value={value}
				autoComplete={autoComplete}
				aria-invalid={error ? true : undefined}
				aria-describedby={error ? `${id}-error` : undefined}
				onChange={(event) => onChange(event.target.value)}
			/>
		</Field>
	);
}

export function FormError({ message }: { message: string }) {
	if (!message) return null;
	return (
		<p
			role="alert"
			className="rounded-md border border-destructive/30 bg-destructive/10 px-3 py-2 text-sm text-destructive"
		>
			{message}
		</p>
	);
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

export function authErrorField(error: { code?: string }) {
	return error.code ? authErrorCodes[error.code]?.field : undefined;
}

export function readableAuthError(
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
	async function start(provider: "fortytwo" | "github") {
		await authClient.signIn.social({
			provider,
			callbackURL,
		});
	}

	return (
		<div className="grid gap-3">
			<p className="flex items-center gap-3 before:flex-1 before:border-t after:flex-1 after:border-t text-xs tracking-[0.14em] text-muted-foreground uppercase">
				{copy.orContinueWith}
			</p>
			<Button
				type="button"
				variant="outline"
				disabled={!providers.fortytwo}
				title={providers.fortytwo ? undefined : copy.providerUnavailable}
				onClick={() => void start("fortytwo")}
			>
				{copy.continueWith42}
			</Button>
			<Button
				type="button"
				variant="outline"
				disabled={!providers.github}
				title={providers.github ? undefined : copy.providerUnavailable}
				onClick={() => void start("github")}
			>
				{copy.continueWithGithub}
			</Button>
		</div>
	);
}
