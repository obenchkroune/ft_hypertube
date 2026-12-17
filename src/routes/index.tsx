import { createFileRoute, Link } from "@tanstack/react-router";
import { Button } from "#/components/ui/button";
import { copyFor } from "#/lib/i18n";

export const Route = createFileRoute("/")({
	component: Home,
});

function Home() {
	const { session, language } = Route.useRouteContext();
	const copy = copyFor(language);

	return (
		<section className="page-wrap py-12 sm:py-16">
			<div className="island-shell rise-in max-w-3xl rounded-3xl p-8 sm:p-12">
				<p className="island-kicker">{copy.homeKicker}</p>
				<h1 className="display-title mt-4 text-4xl text-[var(--sea-ink)] sm:text-6xl">
					{session
						? `${copy.welcome}, ${session.user.firstName}`
						: copy.homeTitle}
				</h1>
				<p className="mt-4 max-w-2xl text-base leading-7 text-[var(--sea-ink-soft)]">
					{session ? copy.accountReady : copy.homeBody}
				</p>
				<div className="mt-8 flex flex-wrap gap-3">
					{session ? (
						<>
							<Button asChild>
								<Link to="/account">{copy.editProfile}</Link>
							</Button>
							{session.user.username ? (
								<Button variant="outline" asChild>
									<Link
										to="/users/$username"
										params={{ username: session.user.username }}
									>
										{copy.viewProfile}
									</Link>
								</Button>
							) : null}
						</>
					) : (
						<>
							<Button asChild>
								<Link to="/register">{copy.signUp}</Link>
							</Button>
							<Button variant="outline" asChild>
								<Link to="/login">{copy.signIn}</Link>
							</Button>
						</>
					)}
				</div>
			</div>
		</section>
	);
}
