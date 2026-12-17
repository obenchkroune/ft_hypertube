import { Monitor, Moon, Sun } from "lucide-react";
import { createContext, useContext } from "react";
import {
	Select,
	SelectContent,
	SelectItem,
	SelectTrigger,
	SelectValue,
} from "#/components/ui/select";
import type { Copy } from "#/lib/i18n";

const themes = ["system", "light", "dark"] as const;
export type Theme = (typeof themes)[number];

export const ThemeContext = createContext<{
	theme: Theme;
	setTheme: (theme: Theme) => void;
} | null>(null);

export function ThemeSelect({ copy }: { copy: Copy }) {
	const context = useContext(ThemeContext);
	if (!context) return null;
	const { theme, setTheme } = context;
	const Icon = { system: Monitor, light: Sun, dark: Moon }[theme];
	const label = `${copy.theme} (${copy[theme]})`;

	return (
		<Select
			value={theme}
			onValueChange={(value) => {
				const next = themes.find((item) => item === value);
				if (!next) return;
				setTheme(next);
				// biome-ignore lint/suspicious/noDocumentCookie: Persist synchronously before a reload, including on HTTP.
				document.cookie = `theme=${next}; Path=/; Max-Age=${next === "system" ? 0 : 31536000}; SameSite=Lax`;
			}}
		>
			<SelectTrigger
				className="max-sm:[&>svg]:hidden"
				compact
				aria-label={label}
				title={label}
			>
				<SelectValue>
					<Icon aria-hidden="true" />
				</SelectValue>
			</SelectTrigger>
			<SelectContent position="popper" sideOffset={6}>
				{themes.map((item) => (
					<SelectItem key={item} value={item}>
						{copy[item]}
					</SelectItem>
				))}
			</SelectContent>
		</Select>
	);
}
