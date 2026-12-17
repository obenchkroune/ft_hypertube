import { useStore } from "@tanstack/react-form";
import {
	createFileRoute,
	Link,
	notFound,
	redirect,
} from "@tanstack/react-router";
import { ArrowLeft, Captions, Check, Play } from "lucide-react";
import { useState } from "react";
import { FilmRating } from "#/components/film-rating";
import { Textarea } from "#/components/ui/textarea";
import { films } from "#/lib/films";
import { useAppForm } from "#/lib/form-hook";
import { copyFor } from "#/lib/i18n";
import { librarySearch } from "#/lib/library-search";

export const Route = createFileRoute("/movies/$movieId")({
	validateSearch: librarySearch,
	beforeLoad: ({ context, location }) => {
		if (!context.session)
			throw redirect({ to: "/login", search: { redirect: location.href } });
	},
	loader: ({ params }) => {
		const film = films.find((item) => item.id === params.movieId);
		if (!film) throw notFound();
		return film;
	},
	notFoundComponent: MissingMovie,
	component: Movie,
});

function BackLink() {
	const { language } = Route.useRouteContext();
	return (
		<Link
			to="/library"
			search={true}
			viewTransition
			className="mb-6 inline-flex items-center gap-2 text-sm font-medium hover:text-primary"
		>
			<ArrowLeft aria-hidden className="size-4" />
			{copyFor(language).library}
		</Link>
	);
}

function MissingMovie() {
	const { language } = Route.useRouteContext();
	return (
		<section className="page-wrap py-10">
			<BackLink />
			<h1 className="display-title text-5xl">
				{copyFor(language).missingFilm}
			</h1>
		</section>
	);
}

function Movie() {
	const film = Route.useLoaderData();
	const { language } = Route.useRouteContext();
	const copy = copyFor(language);
	return (
		<article className="page-wrap pt-6 pb-14 md:pt-10">
			<BackLink />
			<div className="grid gap-7 lg:grid-cols-[1.8fr_1fr] lg:gap-10">
				<div
					className="library-cover relative isolate aspect-video overflow-hidden rounded-2xl bg-black text-white"
					style={{ viewTransitionName: `library-cover-${film.id}` }}
				>
					<img
						src={film.cover}
						alt=""
						className="absolute inset-0 -z-10 size-full object-cover object-[50%_41%] opacity-65"
					/>
					<div className="flex h-full flex-col items-center justify-center gap-3 bg-linear-to-t from-black/70 to-transparent">
						<button
							type="button"
							disabled
							aria-label={copy.playback}
							className="grid size-14 place-items-center rounded-full bg-white/90 text-black md:size-20"
						>
							<Play aria-hidden className="ml-1 fill-current" />
						</button>
						<span className="rounded-full bg-black/60 px-3 py-1 text-xs">
							{copy.playback}
						</span>
					</div>
				</div>
				<div>
					<h1
						style={{ viewTransitionName: `library-title-${film.id}` }}
						className="library-details w-fit display-title text-5xl uppercase xl:text-7xl"
					>
						{film.title}
						<span className="text-primary">.</span>
					</h1>
					<p className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-2 text-sm text-muted-foreground">
						<span className="flex items-center gap-1 font-semibold text-foreground">
							<FilmRating film={film} /> IMDb
						</span>
						<span
							className="library-details"
							style={{ viewTransitionName: `library-year-${film.id}` }}
						>
							{film.year}
						</span>
						<span>{film.minutes} min</span>
						<span
							className="library-details"
							style={{ viewTransitionName: `library-genre-${film.id}` }}
						>
							{copy[film.genre]}
						</span>
						{film.watched && (
							<span
								style={{ viewTransitionName: `library-watched-${film.id}` }}
								className="library-details flex items-center gap-1 rounded-full bg-foreground/10 px-3 py-1.5 text-xs font-medium text-foreground"
							>
								<Check aria-hidden className="size-4" />
								{copy.watched}
							</span>
						)}
					</p>
					<p className="my-6 leading-relaxed">{film.summary[language]}</p>
					<dl className="grid grid-cols-[auto_1fr] gap-x-5 gap-y-2 text-sm">
						{(["director", "producer", "cast"] as const).map((key) => (
							<div className="contents" key={key}>
								<dt className="text-muted-foreground">{copy[key]}</dt>
								<dd>{film[key]}</dd>
							</div>
						))}
					</dl>
					<p className="mt-5 flex items-center gap-2 border-t pt-4 text-sm">
						<Captions aria-hidden className="size-5" />
						{copy.subtitles} · {copy.english}, {copy.french}
					</p>
				</div>
			</div>
			<Comments key={film.id} />
		</article>
	);
}

function Comments() {
	const { language, session } = Route.useRouteContext();
	const copy = copyFor(language);

	const [posts, setPosts] = useState<{ date: string; text: string }[]>([]);
	const form = useAppForm({
		defaultValues: { draft: "" },
		onSubmit: ({ value, formApi }) => {
			const text = value.draft.trim();
			if (!text) return;
			const post = { date: new Date().toISOString(), text };
			setPosts((current) => [post, ...current]);
			formApi.reset();
		},
	});
	const draft = useStore(form.store, (state) => state.values.draft);
	const comments = [
		...posts.map((post) => ({
			...post,
			author: session?.user.username || copy.you,
		})),
		{ author: "maya", date: "2025-09-14", text: copy.sampleComment },
	];
	return (
		<section className="mt-10 max-w-3xl border-t pt-7">
			<h2 className="display-title text-3xl uppercase">
				{copy.comments} <span className="text-primary">{comments.length}</span>
			</h2>
			<form.AppForm>
				<form.FormRoot className="my-5">
					<form.AppField name="draft">
						{(field) => (
							<Textarea
								required
								aria-label={copy.writeComment}
								placeholder={copy.writeComment}
								value={field.state.value}
								onChange={(event) => field.handleChange(event.target.value)}
							/>
						)}
					</form.AppField>
					<div className="mt-3 flex items-center justify-between gap-3">
						<small className="text-muted-foreground">{copy.localOnly}</small>
						<form.SubmitButton disabled={!draft.trim()}>
							{copy.postComment}
						</form.SubmitButton>
					</div>
				</form.FormRoot>
			</form.AppForm>
			<ul aria-live="polite" className="divide-y">
				{comments.map((comment) => (
					<li key={comment.date} className="py-4">
						<strong className="text-sm">{comment.author}</strong>
						<time
							className="ml-3 text-xs text-muted-foreground"
							dateTime={comment.date}
						>
							{new Date(comment.date).toLocaleDateString(language, {
								dateStyle: "medium",
								timeZone: "UTC",
							})}
						</time>
						<p className="mt-1 whitespace-pre-wrap wrap-anywhere">
							{comment.text}
						</p>
					</li>
				))}
			</ul>
		</section>
	);
}
