import { useSuspenseQuery } from "@tanstack/react-query";
import { createFileRoute, Link, redirect } from "@tanstack/react-router";
import { CinemaBackdrop } from "#/components/cinema-backdrop";
import { Button } from "#/components/ui/button";
import { copyFor } from "#/lib/i18n";

export const Route = createFileRoute("/users/$username")({
	beforeLoad: ({ context, location }) => {
		if (!context.session) {
			throw redirect({
				to: "/login",
				search: { redirect: location.pathname },
			});
		}
	},
	loader: ({ context, params }) =>
		context.queryClient.ensureQueryData(
			context.trpc.profile.queryOptions(params),
		),
	component: PublicProfilePage,
});

function PublicProfilePage() {
	const { language, trpc } = Route.useRouteContext();
	const { data: profile } = useSuspenseQuery(
		trpc.profile.queryOptions(Route.useParams()),
	);
	const copy = copyFor(language);

	if (!profile) {
		return (
			<section className="page-wrap py-16">
				<div className="mx-auto max-w-lg text-center">
					<h1 className="display-title text-3xl">{copy.userNotFound}</h1>
					<Button className="mt-6" asChild>
						<Link to="/">{copy.backHome}</Link>
					</Button>
				</div>
			</section>
		);
	}

	const name = `${profile.firstName} ${profile.lastName}`;
	const joined = new Intl.DateTimeFormat(language, {
		dateStyle: "long",
	}).format(new Date(profile.createdAt));

	return (
		<section className="page-wrap flex flex-1 items-center py-12">
			<CinemaBackdrop dimmed />
			<article className="rise-in flex max-w-2xl flex-col items-start gap-7 sm:flex-row sm:items-center">
				{profile.image ? (
					<img
						src={profile.image}
						alt=""
						className="size-28 shrink-0 ring-4 ring-foreground/10 rounded-full object-cover"
						referrerPolicy="no-referrer"
					/>
				) : (
					<div className="grid size-28 shrink-0 ring-4 ring-foreground/10 place-items-center rounded-full bg-primary text-2xl font-semibold text-white">
						{profile.firstName.slice(0, 1)}
						{profile.lastName.slice(0, 1)}
					</div>
				)}
				<div>
					<p className="eyebrow">{copy.publicProfile}</p>
					<h1 className="display-title mt-4 text-5xl sm:text-7xl text-foreground">
						{name}
					</h1>
					<p className="mt-1 text-muted-foreground">@{profile.username}</p>
					<p className="mt-5 border-t pt-4 text-sm text-muted-foreground">
						{copy.memberSince} {joined}
					</p>
					<p className="mt-1 text-sm text-muted-foreground">
						{copy.preferredLanguage}:{" "}
						{profile.preferredLanguage === "fr" ? copy.french : copy.english}
					</p>
				</div>
			</article>
		</section>
	);
}
