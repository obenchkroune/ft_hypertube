import { Globe } from "lucide-react";
import {
	Select,
	SelectContent,
	SelectItem,
	SelectTrigger,
	SelectValue,
} from "#/components/ui/select";
import type { Copy } from "#/lib/i18n";
import { type AppLanguage, languages } from "#/lib/user-fields";

export function LanguageSelect({
	copy,
	value,
	onValueChange,
	compact = false,
	error,
}: {
	copy: Copy;
	value: AppLanguage;
	onValueChange: (language: AppLanguage) => void;
	compact?: boolean;
	error?: string;
}) {
	const labels = { en: copy.english, fr: copy.french };
	return (
		<Select
			value={value}
			onValueChange={(next) => {
				const language = languages.find((item) => item === next);
				if (language) onValueChange(language);
			}}
		>
			<SelectTrigger
				id={compact ? undefined : "preferredLanguage"}
				aria-label={compact ? copy.language : undefined}
				aria-invalid={error ? true : undefined}
				aria-describedby={error ? "preferredLanguage-error" : undefined}
				className={
					compact
						? "rounded-full border-0 shadow-none data-[size=default]:h-10 dark:bg-transparent dark:hover:bg-white/10"
						: "w-full rounded-lg border-white/20 text-base data-[size=default]:h-11 md:text-sm dark:bg-secondary dark:hover:bg-secondary hover:border-white/40"
				}
			>
				{compact && (
					<Globe aria-hidden="true" className="size-4 text-foreground" />
				)}
				<SelectValue>
					{compact ? value.toUpperCase() : labels[value]}
				</SelectValue>
			</SelectTrigger>
			<SelectContent position="popper" sideOffset={4} className="rounded-lg">
				{languages.map((language) => (
					<SelectItem
						key={language}
						value={language}
						className="cursor-pointer rounded-md py-2.5"
					>
						{labels[language]}
					</SelectItem>
				))}
			</SelectContent>
		</Select>
	);
}
