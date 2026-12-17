import { createFormHook } from "@tanstack/react-form";
import {
	FormRoot,
	LanguageField,
	SubmitButton,
	TextField,
} from "#/components/form-fields";
import { fieldContext, formContext } from "#/lib/form-context";

export { useFieldContext, useFormContext } from "#/lib/form-context";

export const { useAppForm } = createFormHook({
	fieldContext,
	formContext,
	fieldComponents: {
		TextField,
		LanguageField,
	},
	formComponents: {
		FormRoot,
		SubmitButton,
	},
});
