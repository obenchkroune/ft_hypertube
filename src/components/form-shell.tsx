import type { ReactNode } from "react";
import { Label } from "#/components/ui/label";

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
