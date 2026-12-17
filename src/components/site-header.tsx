import { useMutation } from "@tanstack/react-query";
import { Link, useRouteContext, useRouter } from "@tanstack/react-router";
import { LogIn, LogOut, Menu } from "lucide-react";
import { DropdownMenu } from "radix-ui";
import { useRef, useState } from "react";
import { LanguageSelect } from "#/components/language-select";
import { ThemeSelect } from "#/components/theme-select";
import {
	AlertDialog,
	AlertDialogAction,
	AlertDialogCancel,
	AlertDialogContent,
	AlertDialogDescription,
	AlertDialogTitle,
} from "#/components/ui/alert-dialog";
import { Button } from "#/components/ui/button";
import {
	dropdownContentClass,
	dropdownItemClass,
} from "#/components/ui/dropdown-styles";
import { useTRPC } from "#/integrations/trpc/react";
import { authClient, useAuthMutation } from "#/lib/auth-client";
import { setPreferredLanguage } from "#/lib/auth-server";
import { copyFor } from "#/lib/i18n";
import type { AppLanguage } from "#/lib/user-fields";

export function SiteHeader() {
	const { session, language } = useRouteContext({ from: "__root__" });
	const trpc = useTRPC();
	const router = useRouter();
	const copy = copyFor(language);

	const [confirming, setConfirming] = useState(false);
	const desktopTrigger = useRef<HTMLButtonElement>(null);
	const menuTrigger = useRef<HTMLButtonElement>(null);
	const preference = useMutation(
		trpc.account.setPreferredLanguage.mutationOptions({
			onSuccess: () => router.invalidate(),
		}),
	);
	const guestLanguage = useMutation({
		mutationFn: (next: AppLanguage) => setPreferredLanguage({ data: next }),
		onSuccess: () => router.invalidate(),
	});
	const logout = useAuthMutation(
		() => authClient.signOut(),
		() => window.location.assign("/"),
	);
	const links = session
		? ([
				{ to: "/library", label: copy.library },
				{ to: "/account", label: session.user.username ?? copy.account },
			] as const)
		: ([
				{ to: "/login", label: copy.signIn },
				{ to: "/register", label: copy.signUp },
			] as const);

	return (
		<header className="relative z-10">
			<div className="page-wrap flex items-center justify-between gap-2 py-4 sm:py-6">
				<Link to="/" className="wordmark">
					{copy.appName}
				</Link>
				{(logout.isError || preference.isError || guestLanguage.isError) && (
					<span role="alert">{copy.genericError}</span>
				)}
				<nav className="flex items-center gap-1 lg:gap-3">
					<ThemeSelect copy={copy} />
					<LanguageSelect
						compact
						copy={copy}
						value={language}
						onValueChange={(next) => {
							if (next === language) return;
							const pending = preference.isPending || guestLanguage.isPending;
							if (pending) return;
							if (session) preference.mutate(next);
							else guestLanguage.mutate(next);
						}}
					/>
					<div className="hidden items-center md:flex lg:gap-3">
						{links.map(({ to, label }) => (
							<Button
								key={to}
								variant={to === "/register" ? "default" : "link"}
								asChild
							>
								<Link
									to={to}
									activeProps={
										to === "/library" ? { className: "underline" } : undefined
									}
								>
									{to === "/login" && <LogIn aria-hidden="true" />}
									<span
										className={
											to === "/account"
												? "max-w-24 truncate lg:max-w-36"
												: undefined
										}
									>
										{label}
									</span>
								</Link>
							</Button>
						))}
						{session && (
							<Button
								ref={desktopTrigger}
								type="button"
								aria-haspopup="dialog"
								variant="link"
								disabled={logout.isPending}
								onClick={() => setConfirming(true)}
							>
								<LogOut aria-hidden="true" />
								{copy.signOut}
							</Button>
						)}
					</div>
					<DropdownMenu.Root modal={false}>
						<DropdownMenu.Trigger asChild>
							<Button
								ref={menuTrigger}
								className="md:hidden"
								size="icon-lg"
								variant="ghost"
								aria-label="Menu"
							>
								<Menu className="size-5" aria-hidden="true" />
							</Button>
						</DropdownMenu.Trigger>
						<DropdownMenu.Portal>
							<DropdownMenu.Content
								onCloseAutoFocus={(event) => {
									if (confirming) event.preventDefault();
								}}
								align="end"
								sideOffset={6}
								collisionPadding={12}
								className={`${dropdownContentClass} z-50 py-1.5 md:hidden`}
							>
								{links.map(({ to, label }) => (
									<DropdownMenu.Item
										key={to}
										asChild
										className={dropdownItemClass}
									>
										<Link
											to={to}
											data-slot="button"
											activeProps={{
												className:
													"border-l-primary font-semibold text-foreground",
											}}
										>
											{to === "/login" && (
												<LogIn className="mr-2 size-4" aria-hidden="true" />
											)}
											<span className="max-w-40 truncate">{label}</span>
										</Link>
									</DropdownMenu.Item>
								))}
								{session && (
									<DropdownMenu.Item
										className={dropdownItemClass}
										disabled={logout.isPending}
										onSelect={() => setConfirming(true)}
									>
										<LogOut className="mr-2 size-4" aria-hidden="true" />
										{copy.signOut}
									</DropdownMenu.Item>
								)}
							</DropdownMenu.Content>
						</DropdownMenu.Portal>
					</DropdownMenu.Root>
					{session && (
						<AlertDialog open={confirming} onOpenChange={setConfirming}>
							<AlertDialogContent
								onCloseAutoFocus={(event) => {
									event.preventDefault();
									(menuTrigger.current?.offsetWidth
										? menuTrigger
										: desktopTrigger
									).current?.focus();
								}}
							>
								<AlertDialogTitle className="text-xl font-semibold">
									{copy.signOut}
								</AlertDialogTitle>
								<AlertDialogDescription className="mt-2 text-sm text-muted-foreground">
									{copy.confirmSignOut}
								</AlertDialogDescription>
								<div className="mt-6 flex flex-wrap justify-end gap-3">
									<AlertDialogCancel>{copy.cancel}</AlertDialogCancel>
									<AlertDialogAction
										disabled={logout.isPending}
										onClick={() => logout.mutate(undefined)}
									>
										<LogOut className="size-4" aria-hidden="true" />
										{copy.signOut}
									</AlertDialogAction>
								</div>
							</AlertDialogContent>
						</AlertDialog>
					)}
				</nav>
			</div>
		</header>
	);
}

export function SiteFooter() {
	const { language } = useRouteContext({ from: "__root__" });
	const copy = copyFor(language);
	return (
		<footer>
			<div className="page-wrap flex flex-wrap items-center justify-between gap-2 py-6 text-xs text-muted-foreground">
				<p>{copy.footer}</p>
				<p>© {new Date().getFullYear()} Hypertube</p>
			</div>
		</footer>
	);
}
