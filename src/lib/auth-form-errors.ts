import { AuthFailure } from "#/lib/auth-client";
import type { Copy } from "#/lib/i18n";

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
