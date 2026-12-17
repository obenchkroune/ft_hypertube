import { createFileRoute, redirect } from "@tanstack/react-router";
import {
	ArrowDownWideNarrow,
	Check,
	LayoutGrid,
	List,
	Search,
	SearchX,
	Star,
} from "lucide-react";
import { useState } from "react";
import { flushSync } from "react-dom";
import { Input } from "#/components/ui/input";
import {
	Select,
	SelectContent,
	SelectItem,
	SelectTrigger,
	SelectValue,
} from "#/components/ui/select";
import { copyFor } from "#/lib/i18n";

export const Route = createFileRoute("/library")({
	beforeLoad: ({ context, location }) => {
		if (!context.session) {
			throw redirect({ to: "/login", search: { redirect: location.pathname } });
		}
	},
	component: Library,
});

const genres = ["adventure", "drama", "sciFi"] as const;

// Sample films in popularity order.
const films = [
	{
		title: "Red Horizon",
		year: 2024,
		rating: 8.4,
		genre: "sciFi",
		cover: "/covers/horizon.svg",
		watched: false,
	},
	{
		title: "The Crossing",
		year: 2019,
		rating: 7.6,
		genre: "adventure",
		cover: "/covers/crossing.svg",
		watched: true,
	},
	{
		title: "After Hours",
		year: 2022,
		rating: 8.1,
		genre: "drama",
		cover: "/covers/hours.svg",
		watched: false,
	},
	{
		title: "Northbound",
		year: 2025,
		rating: 7.9,
		genre: "adventure",
		cover: "/covers/north.svg",
		watched: false,
	},
	{
		title: "Eclipse",
		year: 2021,
		rating: 8.7,
		genre: "sciFi",
		cover: "/covers/eclipse.svg",
		watched: true,
	},
	{
		title: "Golden Summer",
		year: 2017,
		rating: 7.3,
		genre: "drama",
		cover: "/covers/summer.svg",
		watched: false,
	},
] as const;

function transitionResults(update: () => void) {
	if (
		!document.startViewTransition ||
		window.matchMedia("(prefers-reduced-motion: reduce)").matches
	) {
		update();
		return;
	}

	document.startViewTransition(() => flushSync(update));
}

function Library() {
	const { language } = Route.useRouteContext();
	const copy = copyFor(language);
	const [query, setQuery] = useState("");
	const [search, setSearch] = useState("");
	const [genre, setGenre] = useState("allGenres");
	const [compact, setCompact] = useState(false);
	const [sort, setSort] = useState("");
	const term = query.trim().toLowerCase();
	const order = sort || (term ? "title" : "popular");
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
		<section className="page-wrap rise-in pt-6 pb-14 md:pt-10">
			<div className="flex flex-col gap-6 md:flex-row md:items-center md:justify-between">
				<h1 className="display-title text-[clamp(3.5rem,7vw,6.5rem)] uppercase">
					{copy.library}
					<span className="text-primary">.</span>
				</h1>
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
							setSearch(value);
							transitionResults(() => {
								setQuery(value);
								setSort("");
							});
						}}
					/>
				</div>
			</div>
			<div className="mt-7 mb-6 flex flex-wrap items-center justify-between gap-4">
				<div className="grid w-full grid-cols-2 gap-2 sm:flex sm:w-auto sm:flex-wrap">
					{(["allGenres", ...genres] as const).map((key) => (
						<button
							key={key}
							type="button"
							aria-pressed={genre === key}
							onClick={() => transitionResults(() => setGenre(key))}
							className="rounded-full bg-foreground/7 px-2 py-2.5 sm:px-4 text-sm font-medium text-foreground/75 transition-colors hover:bg-foreground/15 aria-pressed:bg-foreground aria-pressed:text-background"
						>
							{copy[key]}
						</button>
					))}
				</div>
				<div className="flex w-full items-center justify-between gap-4 md:w-auto">
					<Select
						value={order}
						onValueChange={(value) => transitionResults(() => setSort(value))}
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
								onClick={() => transitionResults(() => setCompact(isList))}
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
							setSearch("");
							transitionResults(() => {
								setQuery("");
								setGenre("allGenres");
								setSort("");
							});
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
					<li
						key={film.title}
						style={{
							viewTransitionName: `library-${compact ? "row" : "card"}-${films.indexOf(film)}`,
						}}
						className={
							compact
								? "library-details flex items-center gap-3 py-4 sm:gap-6"
								: "library-details group relative isolate flex aspect-[1.55] items-end overflow-hidden rounded-2xl text-white p-5 xl:p-6"
						}
					>
						<div
							style={{
								viewTransitionName: `library-cover-${films.indexOf(film)}`,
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
								className={
									compact
										? "font-semibold"
										: "display-title text-3xl tracking-tight xl:text-4xl"
								}
							>
								{film.title}
							</h2>
							<p className="mt-1.5 text-xs text-current/75 sm:text-sm">
								{film.year} <span className="mx-1 opacity-60">•</span>{" "}
								{copy[film.genre]}
							</p>
						</div>
						{film.watched && (
							<span
								className={
									compact
										? "flex items-center gap-1 text-xs text-muted-foreground"
										: "absolute top-4 left-4 flex items-center gap-1 rounded-full bg-black/55 px-3 py-1.5 text-xs font-medium backdrop-blur-md"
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
						<span className="flex items-center gap-1.5 text-sm font-semibold tabular-nums">
							<Star
								aria-hidden
								className="size-4 fill-current text-amber-400"
							/>
							{film.rating}
						</span>
					</li>
				))}
			</ul>
		</section>
	);
}
