export function CinemaBackdrop({ dimmed = false }: { dimmed?: boolean }) {
	return (
		<div
			aria-hidden="true"
			className={dimmed ? "cinema-backdrop cinema-dim" : "cinema-backdrop"}
		/>
	);
}
