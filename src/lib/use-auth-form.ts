import type { z } from "zod";
import { useAuthMutation } from "#/lib/auth-client";
import { authFormErrors, mutationMessage } from "#/lib/auth-form-errors";
import { useAppForm } from "#/lib/form-hook";
import type { Copy } from "#/lib/i18n";

type AuthRequest<T> = Parameters<typeof useAuthMutation<T>>[0];

type AuthMutation<T> = ReturnType<typeof useAuthMutation<T>>;

type SubmitContext<TOutput, TDefault> = {
	value: TDefault;
	parse: () => TOutput;
	mutateAsync: AuthMutation<TOutput>["mutateAsync"];
	mutation: AuthMutation<TOutput>;
};

type UseAuthFormOptions<TSchema extends z.ZodType, TOutput, TDefault> = {
	schema: TSchema;
	defaultValues: TDefault;
	request: AuthRequest<TOutput>;
	onSuccess?: (input: TOutput) => void | Promise<void>;
	copy?: Copy;
	onSubmit?: (ctx: SubmitContext<TOutput, TDefault>) => Promise<void>;
};

function useAuthFormCore<TOutput, TDefault extends Record<string, unknown>>(
	options: UseAuthFormOptions<z.ZodType<TOutput>, TOutput, TDefault>,
) {
	const {
		schema,
		defaultValues,
		request,
		onSuccess,
		onSubmit: onSubmitOverride,
	} = options;
	const mutation = useAuthMutation(request, onSuccess);
	const { isError, reset, mutateAsync, error } = mutation;

	const form = useAppForm({
		defaultValues,
		validators: { onSubmit: schema },
		listeners: {
			onChange: () => {
				if (isError) reset();
			},
		},
		onSubmit: async ({ value }) => {
			const parse = () => schema.parse(value);
			if (onSubmitOverride) {
				await onSubmitOverride({
					value: value as TDefault,
					parse,
					mutateAsync,
					mutation,
				});
				return;
			}
			await mutateAsync(parse());
		},
	});

	return { form, mutation, error };
}

type UseAuthFormWithCopy<TOutput, TDefault> = ReturnType<
	typeof useAuthFormCore<TOutput, TDefault>
> &
	ReturnType<typeof authFormErrors> & { mutationMessage: string };

export function useAuthForm<
	TSchema extends z.ZodType,
	TOutput = z.infer<TSchema>,
	TDefault extends Record<string, unknown> = z.infer<TSchema>,
>(
	options: UseAuthFormOptions<TSchema, TOutput, TDefault> & { copy: Copy },
): UseAuthFormWithCopy<TOutput, TDefault>;

export function useAuthForm<
	TSchema extends z.ZodType,
	TOutput = z.infer<TSchema>,
	TDefault extends Record<string, unknown> = z.infer<TSchema>,
>(
	options: UseAuthFormOptions<TSchema, TOutput, TDefault> & {
		copy?: undefined;
	},
): ReturnType<typeof useAuthFormCore<TOutput, TDefault>>;

export function useAuthForm<
	TSchema extends z.ZodType,
	TOutput = z.infer<TSchema>,
	TDefault extends Record<string, unknown> = z.infer<TSchema>,
>(options: UseAuthFormOptions<TSchema, TOutput, TDefault>) {
	const { copy, ...rest } = options;
	const { form, mutation, error } = useAuthFormCore({
		...rest,
		schema: rest.schema as z.ZodType<TOutput>,
	});

	if (!copy) {
		return { form, mutation };
	}

	return {
		form,
		mutation,
		...authFormErrors(error, copy),
		mutationMessage: mutationMessage(error, copy),
	};
}

export { authFormErrors, mutationMessage } from "#/lib/auth-form-errors";
