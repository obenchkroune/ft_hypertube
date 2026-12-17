import { useEffect, useRef, useState } from "react";
import { Button } from "#/components/ui/button";
import type { Copy } from "#/lib/i18n";
import { encodePicture } from "#/lib/profile-picture";

type Crop = { x: number; y: number; zoom: number };

export function PictureCropper({
	bitmap,
	copy,
	onCancel,
	onApply,
}: {
	bitmap: ImageBitmap;
	copy: Copy;
	onCancel: () => void;
	onApply: (picture: string | null) => void;
}) {
	const dialog = useRef<HTMLDialogElement>(null);
	const canvas = useRef<HTMLCanvasElement>(null);
	const drag = useRef<{ id: number; x: number; y: number } | null>(null);
	const [crop, setCrop] = useState<Crop>({
		x: bitmap.width / 2,
		y: bitmap.height / 2,
		zoom: 1,
	});
	const shortest = Math.min(bitmap.width, bitmap.height);
	const side = shortest / crop.zoom;

	useEffect(() => {
		const element = dialog.current;
		element?.showModal();
		return () => element?.close();
	}, []);

	useEffect(() => {
		const context = canvas.current?.getContext("2d");
		if (!context) return;
		context.fillStyle = "#fff";
		context.fillRect(0, 0, 256, 256);
		context.drawImage(
			bitmap,
			crop.x - side / 2,
			crop.y - side / 2,
			side,
			side,
			0,
			0,
			256,
			256,
		);
	}, [bitmap, crop, side]);

	// Keep the entire crop inside the original, including when zooming out.
	function adjust(dx: number, dy: number, zoom = crop.zoom) {
		const margin = shortest / (2 * zoom);
		setCrop((previous) => ({
			x: Math.min(bitmap.width - margin, Math.max(margin, previous.x - dx)),
			y: Math.min(bitmap.height - margin, Math.max(margin, previous.y - dy)),
			zoom,
		}));
	}

	return (
		<dialog
			ref={dialog}
			aria-labelledby="crop-title"
			onCancel={onCancel}
			className="m-auto w-[min(26rem,94vw)] rounded-2xl border border-foreground/15 bg-background p-6 text-foreground shadow-xl backdrop:bg-black/80"
		>
			<h2 id="crop-title" className="text-xl font-semibold">
				{copy.cropPicture}
			</h2>
			<p id="crop-help" className="mt-2 text-sm text-muted-foreground">
				{copy.cropHint}
			</p>
			<div className="relative mx-auto my-5 aspect-square w-full max-w-[45dvh] overflow-hidden rounded-lg">
				<canvas
					ref={canvas}
					width={256}
					height={256}
					aria-label={copy.cropPicture}
					aria-describedby="crop-help"
					tabIndex={0}
					className="block size-full cursor-grab touch-none focus-visible:outline-2 focus-visible:-outline-offset-4 focus-visible:outline-primary active:cursor-grabbing"
					onPointerDown={(event) => {
						if (!event.isPrimary) return;
						event.currentTarget.setPointerCapture(event.pointerId);
						drag.current = {
							id: event.pointerId,
							x: event.clientX,
							y: event.clientY,
						};
					}}
					onLostPointerCapture={() => {
						drag.current = null;
					}}
					onPointerMove={(event) => {
						const start = drag.current;
						if (!start || start.id !== event.pointerId) return;
						const scale =
							side / event.currentTarget.getBoundingClientRect().width;
						adjust(
							(event.clientX - start.x) * scale,
							(event.clientY - start.y) * scale,
						);
						start.x = event.clientX;
						start.y = event.clientY;
					}}
					onKeyDown={(event) => {
						const step = side / 50;
						const moves: Record<string, [number, number]> = {
							ArrowLeft: [-step, 0],
							ArrowRight: [step, 0],
							ArrowUp: [0, -step],
							ArrowDown: [0, step],
						};
						const move = moves[event.key];
						if (move) {
							event.preventDefault();
							adjust(...move);
						}
					}}
				/>
				<div className="pointer-events-none absolute inset-0 rounded-full border-2 border-white/90 shadow-[0_0_0_100vmax_rgb(0_0_0/0.6)]" />
			</div>
			<label className="flex items-center gap-4 text-sm font-medium">
				{copy.zoom}
				<input
					type="range"
					min="1"
					max="4"
					step="0.01"
					value={crop.zoom}
					onChange={(event) => adjust(0, 0, event.currentTarget.valueAsNumber)}
					className="min-w-0 flex-1 accent-primary"
				/>
				<span className="w-12 text-right tabular-nums">
					{Math.round(crop.zoom * 100)}%
				</span>
			</label>
			<div className="mt-6 flex justify-end gap-3">
				<Button type="button" variant="ghost" onClick={onCancel}>
					{copy.cancel}
				</Button>
				<Button
					type="button"
					onClick={() =>
						onApply(canvas.current && encodePicture(canvas.current))
					}
				>
					{copy.applyCrop}
				</Button>
			</div>
		</dialog>
	);
}
