import { hovers } from "../../lib/pointer";

export const TAP_HOLD_MS = 1800;

for (const toy of document.querySelectorAll<HTMLElement>(".toy")) {
	let timer = 0;

	const on = (): void => {
		window.clearTimeout(timer);
		toy.classList.add("on");
		toy.dispatchEvent(new Event("toy:on"));
	};
	const off = (): void => {
		toy.classList.remove("on");
	};

	toy.addEventListener("pointerenter", (event) => {
		if (hovers(event)) on();
	});
	toy.addEventListener("pointerleave", (event) => {
		if (hovers(event)) off();
	});
	toy.addEventListener("pointerdown", (event) => {
		if (hovers(event)) return;
		on();
		timer = window.setTimeout(off, TAP_HOLD_MS);
	});
	toy.addEventListener("focus", () => {
		if (toy.matches(":focus-visible")) on();
	});
	toy.addEventListener("blur", off);
}
