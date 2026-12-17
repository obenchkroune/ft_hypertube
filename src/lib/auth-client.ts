import { useMutation } from "@tanstack/react-query";
import {
	inferAdditionalFields,
	usernameClient,
} from "better-auth/client/plugins";
import { createAuthClient } from "better-auth/react";
import type { auth } from "#/lib/auth";

export const authClient = createAuthClient({
	plugins: [
		usernameClient({ displayUsername: false }),
		inferAdditionalFields<typeof auth>(),
	],
});

type AuthIssue = { code?: string; message?: string };
export class AuthFailure extends Error {
	constructor(readonly issue: AuthIssue) {
		super(issue.message);
	}
}

// Better Auth resolves failed requests with an error alongside the data.
// Keep tokens and the returned user out of the mutation result.
export function useAuthMutation<T>(
	request: (input: T) => Promise<{ error: AuthIssue | null }>,
	onSuccess?: (input: T) => void | Promise<void>,
) {
	return useMutation({
		gcTime: 0,
		mutationFn: async (input: T) => {
			const result = await request(input);
			if (result.error) throw new AuthFailure(result.error);
		},
		onSuccess: (_, input) => onSuccess?.(input),
	});
}
