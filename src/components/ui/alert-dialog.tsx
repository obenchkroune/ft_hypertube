import { cn } from "cn";
import { AlertDialog as Primitive } from "radix-ui";
import type { ComponentProps } from "react";
import { buttonVariants } from "#/components/ui/button";

export const AlertDialog = Primitive.Root;
export const AlertDialogTrigger = Primitive.Trigger;
export const AlertDialogTitle = Primitive.Title;
export const AlertDialogDescription = Primitive.Description;

export function AlertDialogContent({
	className,
	...props
}: ComponentProps<typeof Primitive.Content>) {
	return (
		<Primitive.Portal>
			<Primitive.Overlay className="fixed inset-0 z-50 bg-black/80 motion-safe:animate-in motion-safe:fade-in" />
			<Primitive.Content
				className={cn(
					"fixed left-1/2 top-1/2 z-50 w-[min(26rem,94vw)] -translate-x-1/2 -translate-y-1/2 rounded-2xl border border-foreground/15 bg-background p-6 text-foreground shadow-xl motion-safe:animate-in motion-safe:fade-in motion-safe:zoom-in-95",
					className,
				)}
				{...props}
			/>
		</Primitive.Portal>
	);
}

export function AlertDialogCancel({
	className,
	...props
}: ComponentProps<typeof Primitive.Cancel>) {
	return (
		<Primitive.Cancel
			className={cn(buttonVariants({ variant: "outline" }), className)}
			{...props}
		/>
	);
}

export function AlertDialogAction({
	className,
	...props
}: ComponentProps<typeof Primitive.Action>) {
	return (
		<Primitive.Action className={cn(buttonVariants(), className)} {...props} />
	);
}
