import { useEffect, useRef } from "react";

export function PageScrollbar() {
	const ref = useRef<HTMLInputElement>(null);

	useEffect(() => {
		const bar = ref.current;
		if (!bar) return;

		const page = document.documentElement;
		function syncPosition() {
			if (ref.current) ref.current.valueAsNumber = window.scrollY;
		}

		const measure = () => {
			const height = page.clientHeight;
			const max = Math.max(0, page.scrollHeight - height);
			bar.max = String(max);
			bar.disabled = max === 0;
			bar.style.setProperty(
				"--thumb-height",
				`${(bar.clientHeight * height) / (height + max)}px`,
			);
			syncPosition();
		};

		const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
		let frame = 0;
		let target = 0;
		let lastPosition = 0;
		let lastTime = 0;
		let deadline = 0;

		const advance = (time: number) => {
			frame = 0;
			// Yield immediately to dragging, keyboard input, or navigation.
			if (window.scrollY !== lastPosition) return;
			target = Math.min(target, Number(bar.max));
			const remaining = target - lastPosition;
			const done =
				Math.abs(remaining) < 3 || time >= deadline || reducedMotion.matches;
			const progress = 1 - Math.exp(-Math.max(1, time - lastTime) / 60);
			window.scrollTo({
				top: done ? target : lastPosition + remaining * progress,
				behavior: "instant",
			});
			if (done) return;
			lastPosition = window.scrollY;
			lastTime = time;
			frame = requestAnimationFrame(advance);
		};

		const onWheel = (event: WheelEvent) => {
			// Keep small trackpad movements, zoom, and nested scrolling native.
			if (
				event.defaultPrevented ||
				!event.cancelable ||
				event.ctrlKey ||
				event.shiftKey ||
				event.deltaX ||
				event.deltaMode !== WheelEvent.DOM_DELTA_PIXEL ||
				Math.abs(event.deltaY) < 50 ||
				reducedMotion.matches ||
				bar.disabled ||
				getComputedStyle(document.body).overflowY === "hidden"
			)
				return;

			for (
				let el = event.target as HTMLElement | null;
				el && el !== document.body;
				el = el.parentElement
			) {
				if (
					el.scrollHeight > el.clientHeight &&
					/auto|scroll/.test(getComputedStyle(el).overflowY)
				)
					return;
			}

			event.preventDefault();
			deadline = performance.now() + 350;
			if (!frame || lastPosition !== window.scrollY) {
				lastPosition = target = window.scrollY;
				lastTime = performance.now();
			}
			target = Math.min(Number(bar.max), Math.max(0, target + event.deltaY));
			if (!frame) frame = requestAnimationFrame(advance);
		};

		const observer = new ResizeObserver(measure);
		observer.observe(document.body);
		window.addEventListener("wheel", onWheel, { passive: false });
		window.addEventListener("resize", measure);
		window.addEventListener("scroll", syncPosition);
		measure();
		return () => {
			cancelAnimationFrame(frame);
			window.removeEventListener("wheel", onWheel);
			observer.disconnect();
			window.removeEventListener("resize", measure);
			window.removeEventListener("scroll", syncPosition);
		};
	}, []);

	return (
		<input
			ref={ref}
			className="page-scrollbar"
			type="range"
			aria-label="Page scroll position"
			defaultValue={0}
			disabled
			onInput={(event) =>
				window.scrollTo({
					top: event.currentTarget.valueAsNumber,
					behavior: "instant",
				})
			}
		/>
	);
}
