import type { ComponentProps } from "react";
import { Field } from "#/components/form-shell";
import { LanguageSelect } from "#/components/language-select";
import { Button } from "#/components/ui/button";
import { Input } from "#/components/ui/input";
import { useFieldContext, useFormContext } from "#/lib/form-context";
import { bindFormSubmit } from "#/lib/form-submit";
import type { Copy } from "#/lib/i18n";
import type { AppLanguage } from "#/lib/user-fields";

export function TextField({
	label,
	type = "text",
	invalidMessage,
	serverError,
	autoComplete,
}: {
	label: string;
	type?: string;
	invalidMessage: string;
	serverError?: string;
	autoComplete?: string;
}) {
	const field = useFieldContext<string>();
	const id = field.name;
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

export function LanguageField({
	copy,
	label,
	invalidMessage,
}: {
	copy: Copy;
	label: string;
	invalidMessage: string;
}) {
	const field = useFieldContext<AppLanguage>();
	const error = field.state.meta.errors.length ? invalidMessage : undefined;
	return (
		<Field id="preferredLanguage" label={label} error={error}>
			<LanguageSelect
				copy={copy}
				value={field.state.value}
				error={error}
				onValueChange={field.handleChange}
			/>
		</Field>
	);
}

export function FormRoot({
	className,
	noValidate,
	children,
	...props
}: ComponentProps<"form">) {
	const form = useFormContext();
	return (
		<form
			className={className}
			noValidate={noValidate}
			onSubmit={bindFormSubmit(form)}
			{...props}
		>
			{children}
		</form>
	);
}

export function SubmitButton({
	disabled,
	children,
	...props
}: ComponentProps<typeof Button>) {
	const form = useFormContext();
	return (
		<form.Subscribe selector={(state) => state.isSubmitting}>
			{(isSubmitting) => (
				<Button type="submit" disabled={disabled || isSubmitting} {...props}>
					{children}
				</Button>
			)}
		</form.Subscribe>
	);
}
