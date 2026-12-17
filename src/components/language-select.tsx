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
				compact={compact}
			>
				{compact && (
					<Globe
						aria-hidden="true"
						className="hidden size-4 text-foreground sm:block"
					/>
				)}
				<SelectValue>
					{compact ? value.toUpperCase() : labels[value]}
				</SelectValue>
			</SelectTrigger>
			<SelectContent position="popper" sideOffset={6}>
				{languages.map((language) => (
					<SelectItem key={language} value={language}>
						{labels[language]}
					</SelectItem>
				))}
			</SelectContent>
		</Select>
	);
}
