import { createFileRoute, Link, redirect } from "@tanstack/react-router";
import { Button } from "#/components/ui/button";
import { getPublicProfile } from "#/lib/auth-server";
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
	loader: ({ params }) =>
		getPublicProfile({ data: { username: params.username } }),
	component: PublicProfilePage,
});

function PublicProfilePage() {
	const profile = Route.useLoaderData();
	const { language } = Route.useRouteContext();
	const copy = copyFor(language);

	if (!profile) {
		return (
			<section className="page-wrap py-16">
				<div className="island-shell mx-auto max-w-lg rounded-2xl p-8 text-center">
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
		<section className="page-wrap py-12">
			<article className="island-shell mx-auto flex max-w-xl flex-col items-start gap-5 rounded-3xl p-8 sm:flex-row sm:items-center">
				{profile.image ? (
					<img
						src={profile.image}
						alt=""
						className="size-24 rounded-full object-cover"
						referrerPolicy="no-referrer"
					/>
				) : (
					<div className="grid size-24 place-items-center rounded-full bg-[var(--lagoon)] text-2xl font-semibold text-white">
						{profile.firstName.slice(0, 1)}
						{profile.lastName.slice(0, 1)}
					</div>
				)}
				<div>
					<p className="island-kicker">{copy.publicProfile}</p>
					<h1 className="display-title mt-2 text-4xl text-[var(--sea-ink)]">
						{name}
					</h1>
					<p className="mt-1 text-[var(--sea-ink-soft)]">@{profile.username}</p>
					<p className="mt-3 text-sm text-[var(--sea-ink-soft)]">
						{copy.memberSince} {joined}
					</p>
					<p className="mt-1 text-sm text-[var(--sea-ink-soft)]">
						{copy.preferredLanguage}:{" "}
						{profile.preferredLanguage === "fr" ? copy.french : copy.english}
					</p>
				</div>
			</article>
		</section>
	);
}
