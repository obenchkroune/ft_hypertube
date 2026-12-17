import type { FormEvent } from "react";

export function bindFormSubmit(form: { handleSubmit: () => Promise<void> }) {
	return (event: FormEvent<HTMLFormElement>) => {
		event.preventDefault();
		event.stopPropagation();
		void form.handleSubmit();
	};
}
