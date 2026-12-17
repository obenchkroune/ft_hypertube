import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowRight, LogIn, UserRound } from "lucide-react";
import { CinemaBackdrop } from "#/components/cinema-backdrop";
import { Button } from "#/components/ui/button";
import { copyFor } from "#/lib/i18n";

export const Route = createFileRoute("/")({ component: Home });

function Home() {
	const { session, language } = Route.useRouteContext();
	const copy = copyFor(language);

	return (
		<section className="flex flex-1 items-center pb-10 pt-[clamp(12rem,32svh,19rem)] sm:py-14">
			<CinemaBackdrop />
			<div className="page-wrap rise-in">
				<div className="sm:max-w-[62%]">
					<p className="eyebrow">{copy.homeKicker}</p>
					<h1 className="display-title hero-title mt-5">
						{session ? (
							<>
								{copy.welcome},<br />
								{session.user.firstName}
							</>
						) : (
							<>
								{copy.homeTitle}
								<br />
								{copy.homeSubtitle}
							</>
						)}
						<span className="text-primary">.</span>
					</h1>
					<p className="mt-6 max-w-md text-pretty leading-relaxed text-foreground/80 sm:text-lg">
						{session ? copy.libraryIntro : copy.homeBody}
					</p>
					<div className="mt-8 flex flex-wrap gap-3">
						<Button size="lg" className="group" asChild>
							<Link to={session ? "/library" : "/register"}>
								{session ? copy.browseLibrary : copy.signUp}
								<ArrowRight className="motion-safe:transition-transform motion-safe:group-hover:translate-x-1" />
							</Link>
						</Button>
						{!session ? (
							<Button size="lg" variant="link" className="px-2" asChild>
								<Link to="/login">
									<LogIn aria-hidden="true" />
									{copy.signIn}
								</Link>
							</Button>
						) : session.user.username ? (
							<Button size="lg" variant="link" className="px-2" asChild>
								<Link
									to="/users/$username"
									params={{ username: session.user.username }}
								>
									<UserRound />
									{copy.viewProfile}
								</Link>
							</Button>
						) : null}
					</div>
				</div>
			</div>
		</section>
	);
}
