import { cn } from "cn";
import type * as React from "react";

function Textarea({ className, ...props }: React.ComponentProps<"textarea">) {
	return (
		<textarea
			data-slot="textarea"
			className={cn(
				"cinema-field field-sizing-content min-h-24 py-3",
				className,
			)}
			{...props}
		/>
	);
}

export { Textarea };
