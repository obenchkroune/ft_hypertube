import { Star } from "lucide-react";

export function FilmRating({ film }: { film: { id: string; rating: number } }) {
	return (
		<span
			className="library-details flex items-center gap-1.5 text-sm font-semibold tabular-nums"
			style={{ viewTransitionName: `library-rating-${film.id}` }}
		>
			<Star aria-hidden className="size-4 fill-current text-amber-400" />
			{film.rating}
		</span>
	);
}
