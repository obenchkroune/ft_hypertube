import { useStore } from "@tanstack/react-form";
import { createFileRoute, Link, redirect } from "@tanstack/react-router";
import {
	ArrowDownWideNarrow,
	Check,
	LayoutGrid,
	List,
	Search,
	SearchX,
} from "lucide-react";
import { useEffect, useRef } from "react";
import { FilmRating } from "#/components/film-rating";
import { Input } from "#/components/ui/input";
import {
	Select,
	SelectContent,
	SelectItem,
	SelectTrigger,
	SelectValue,
} from "#/components/ui/select";
import { films } from "#/lib/films";
import { useAppForm } from "#/lib/form-hook";
import { copyFor } from "#/lib/i18n";
import {
	genres,
	type LibrarySearch,
	librarySearch,
	sortOrders,
} from "#/lib/library-search";

export const Route = createFileRoute("/library")({
	validateSearch: librarySearch,
	beforeLoad: ({ context, location }) => {
		if (!context.session) {
			throw redirect({ to: "/login", search: { redirect: location.href } });
		}
	},
	component: Library,
});

function Library() {
	const { language } = Route.useRouteContext();
	const copy = copyFor(language);
	const navigate = Route.useNavigate();
	const { q = "", genre = "allGenres", sort, view } = Route.useSearch();
	const compact = view === "list";
	const form = useAppForm({
		defaultValues: { draft: undefined as string | undefined },
	});
	const draft = useStore(form.store, (state) => state.values.draft);
	const search = draft ?? q;
	const filters: LibrarySearch = {
		q: search || undefined,
		genre: genre === "allGenres" ? undefined : genre,
		sort: search === q ? sort : undefined,
		view,
	};
	const timer = useRef<number | undefined>(undefined);

	useEffect(() => {
		if (form.getFieldValue("draft") === q) form.reset();
	}, [form, q]);

	useEffect(() => {
		const cancel = () => {
			window.clearTimeout(timer.current);
			form.reset();
		};
		window.addEventListener("popstate", cancel);
		return () => {
			window.clearTimeout(timer.current);
			window.removeEventListener("popstate", cancel);
		};
	}, [form]);

	function update(patch: LibrarySearch, replace = false) {
		window.clearTimeout(timer.current);
		void navigate({
			search: { ...filters, ...patch },
			replace,
			resetScroll: false,
			viewTransition: !window.matchMedia("(prefers-reduced-motion: reduce)")
				.matches,
		});
	}

	const term = search.trim().toLowerCase();
	const order = filters.sort || (term ? "title" : "popular");
	const results = films.filter(
		(film) =>
			(genre === "allGenres" || film.genre === genre) &&
			film.title.toLowerCase().includes(term),
	);
	if (order === "title")
		results.sort((a, b) => a.title.localeCompare(b.title, language));
	if (order === "rating") results.sort((a, b) => b.rating - a.rating);
	if (order === "year") results.sort((a, b) => b.year - a.year);

	return (
		<form.AppForm>
			<section className="page-wrap rise-in pt-6 pb-14 md:pt-10">
				<div className="flex flex-col gap-6 md:flex-row md:items-center md:justify-between">
					<h1 className="display-title text-[clamp(3.5rem,7vw,6.5rem)] uppercase">
						{copy.library}
						<span className="text-primary">.</span>
					</h1>
					<form.AppField name="draft">
						{(field) => (
							<div className="group relative md:w-80 lg:w-96">
								<Search
									aria-hidden
									className="pointer-events-none absolute top-3.5 left-4 size-5 text-muted-foreground group-focus-within:text-primary"
								/>
								<Input
									type="search"
									className="pl-12"
									aria-label={copy.searchTitle}
									placeholder={copy.searchTitle}
									value={search}
									onChange={(event) => {
										const value = event.target.value;
										field.handleChange(value);
										window.clearTimeout(timer.current);
										timer.current = window.setTimeout(
											() =>
												update(
													{ q: value || undefined, sort: undefined },
													true,
												),
											200,
										);
									}}
								/>
							</div>
						)}
					</form.AppField>
				</div>
				<div className="mt-7 mb-6 flex flex-wrap items-center justify-between gap-4">
					<div className="grid w-full grid-cols-2 gap-2 sm:flex sm:w-auto sm:flex-wrap">
						{(["allGenres", ...genres] as const).map((key) => (
							<button
								key={key}
								type="button"
								aria-pressed={genre === key}
								onClick={() =>
									update({ genre: key === "allGenres" ? undefined : key })
								}
								className="rounded-full bg-foreground/7 px-2 py-2.5 sm:px-4 text-sm font-medium text-foreground/75 transition-colors hover:bg-foreground/15 aria-pressed:bg-foreground aria-pressed:text-background"
							>
								{copy[key]}
							</button>
						))}
					</div>
					<div className="flex w-full items-center justify-between gap-4 md:w-auto">
						<Select
							value={order}
							onValueChange={(value) =>
								update({ sort: sortOrders.find((item) => item === value) })
							}
						>
							<SelectTrigger aria-label={copy.sortBy} compact>
								<ArrowDownWideNarrow aria-hidden />
								<SelectValue />
							</SelectTrigger>
							<SelectContent position="popper" align="end" sideOffset={6}>
								<SelectItem value="popular">{copy.popular}</SelectItem>
								<SelectItem value="title">{copy.alphabetical}</SelectItem>
								<SelectItem value="rating">{copy.highestRated}</SelectItem>
								<SelectItem value="year">{copy.newest}</SelectItem>
							</SelectContent>
						</Select>
						<div className="flex rounded-full bg-foreground/7 p-1">
							{[
								{ Icon: LayoutGrid, label: copy.gridView, isList: false },
								{ Icon: List, label: copy.listView, isList: true },
							].map(({ Icon, label, isList }) => (
								<button
									key={label}
									type="button"
									aria-label={label}
									aria-pressed={compact === isList}
									onClick={() => update({ view: isList ? "list" : undefined })}
									className="rounded-full px-3 py-2 text-muted-foreground transition-colors aria-pressed:bg-foreground aria-pressed:text-background aria-[pressed=false]:hover:text-foreground"
								>
									<Icon aria-hidden className="size-4" />
								</button>
							))}
						</div>
					</div>
				</div>
				{results.length === 0 && (
					<div className="flex flex-col items-center gap-4 py-20">
						<SearchX aria-hidden className="size-8 text-muted-foreground" />
						<output>{copy.noFilms}</output>
						<button
							type="button"
							className="text-sm underline underline-offset-4 hover:decoration-primary"
							onClick={() => {
								form.setFieldValue("draft", "");
								update({ q: undefined, genre: undefined, sort: undefined });
							}}
						>
							{copy.clearFilters}
						</button>
					</div>
				)}
				<ul
					className={
						compact
							? "divide-y border-y"
							: "grid gap-5 sm:grid-cols-2 lg:grid-cols-3"
					}
				>
					{results.map((film) => (
						<li key={film.id}>
							<Link
								to="/movies/$movieId"
								search={filters}
								params={{ movieId: film.id }}
								viewTransition
								style={{
									viewTransitionName: `library-${compact ? "row" : "card"}-${film.id}`,
								}}
								className={
									compact
										? "library-details no-underline flex items-center gap-3 py-4 sm:gap-6"
										: "library-details no-underline group relative isolate flex aspect-[1.55] items-end overflow-hidden rounded-2xl text-white p-5 xl:p-6"
								}
							>
								<div
									style={{
										viewTransitionName: `library-cover-${film.id}`,
									}}
									className={
										compact
											? "library-cover relative h-16 w-20 shrink-0 overflow-hidden rounded-lg sm:w-28"
											: "library-cover absolute inset-0 -z-10 overflow-hidden rounded-2xl bg-black"
									}
								>
									<img
										className="size-full object-cover object-[50%_41%] motion-safe:transition-transform motion-safe:duration-700 motion-safe:group-hover:scale-105"
										src={film.cover}
										alt=""
									/>
									{!compact && (
										<div className="absolute inset-0 bg-linear-to-t from-black/95 via-black/15 to-transparent" />
									)}
								</div>
								<div className="mr-auto">
									<h2
										style={{ viewTransitionName: `library-title-${film.id}` }}
										className={
											compact
												? "library-details w-fit font-semibold"
												: "library-details w-fit display-title text-3xl tracking-tight xl:text-4xl"
										}
									>
										{film.title}
									</h2>
									<p className="mt-1.5 text-xs text-current/75 sm:text-sm">
										<span
											className="library-details inline-block"
											style={{ viewTransitionName: `library-year-${film.id}` }}
										>
											{film.year}
										</span>{" "}
										<span className="mx-1 opacity-60">•</span>{" "}
										<span
											className="library-details inline-block"
											style={{ viewTransitionName: `library-genre-${film.id}` }}
										>
											{copy[film.genre]}
										</span>
									</p>
								</div>
								{film.watched && (
									<span
										style={{ viewTransitionName: `library-watched-${film.id}` }}
										className={
											compact
												? "library-details flex items-center gap-1 text-xs text-muted-foreground"
												: "library-details absolute top-4 left-4 flex items-center gap-1 rounded-full bg-black/55 px-3 py-1.5 text-xs font-medium backdrop-blur-md"
										}
									>
										<Check aria-hidden className="size-4" />
										<span
											className={compact ? "sr-only sm:not-sr-only" : undefined}
										>
											{copy.watched}
										</span>
									</span>
								)}
								<FilmRating film={film} />
							</Link>
						</li>
					))}
				</ul>
			</section>
		</form.AppForm>
	);
}
