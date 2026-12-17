import type { ReactNode } from "react";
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
		<section className="page-wrap py-10">
			<div className="island-shell rise-in mx-auto w-full max-w-md rounded-2xl p-6 sm:p-8">
				<p className="island-kicker">Hypertube</p>
				<h1 className="display-title mt-3 text-3xl text-[var(--sea-ink)]">
					{title}
				</h1>
				<p className="mt-2 text-sm leading-6 text-[var(--sea-ink-soft)]">
					{body}
				</p>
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
			<Label htmlFor={id}>{label}</Label>
			{children}
			{error ? (
				<p id={`${id}-error`} className="text-sm text-destructive">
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
		<output className="block rounded-md border border-[var(--chip-line)] bg-[var(--chip-bg)] px-3 py-2 text-sm text-[var(--sea-ink)]">
			{message}
		</output>
	);
}

const authErrorCodes: Record<string, keyof Copy> = {
	INVALID_USERNAME_OR_PASSWORD: "invalidCredentials",
	INVALID_EMAIL_OR_PASSWORD: "invalidCredentials",
	USERNAME_IS_ALREADY_TAKEN: "accountExists",
	USER_ALREADY_EXISTS: "accountExists",
	USER_ALREADY_EXISTS_USE_ANOTHER_EMAIL: "accountExists",
	PASSWORD_TOO_SHORT: "weakPassword",
	PASSWORD_TOO_LONG: "weakPassword",
	INVALID_USERNAME: "invalidUsername",
	SESSION_NOT_FRESH: "sessionNotFresh",
};

export function readableAuthError(
	error: { code?: string; message?: string } | null | undefined,
	copy: Copy,
) {
	if (!error) return copy.genericError;
	const key = error.code ? authErrorCodes[error.code] : undefined;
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
			<p className="text-center text-xs tracking-[0.14em] text-[var(--sea-ink-soft)] uppercase">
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
