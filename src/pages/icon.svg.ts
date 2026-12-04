import type { APIRoute } from "astro";

import { GRID, SIDE } from "../lib/mark";

export const GET: APIRoute = () => {
	const side = String(SIDE);
	const pixels = GRID.map((colour, n) => {
		const x = String(n % SIDE);
		const y = String(Math.floor(n / SIDE));
		return `<rect x="${x}" y="${y}" width="1" height="1" fill="${colour}"/>`;
	}).join("");

	return new Response(
		`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${side} ${side}" shape-rendering="crispEdges">${pixels}</svg>`,
		{ headers: { "Content-Type": "image/svg+xml" } },
	);
};
