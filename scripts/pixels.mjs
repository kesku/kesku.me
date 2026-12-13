import { fileURLToPath } from "node:url";
import sharp from "sharp";

export const H = 144,
	W = 1024;
const buf = Buffer.alloc(W * H * 4);
export function color(c) {
	return typeof c === "string" ? [0, 2, 4].map((i) => parseInt(c.slice(i, i + 2), 16)) : c;
}
export function glow(cx, cy, r, c, a, ry = r) {
	for (let y = -ry; y <= ry; y++)
		for (let x = -r; x <= r; x++) {
			const d = (x / r) ** 2 + (y / ry) ** 2;
			if (d < 1) pixel(cx + x, cy + y, c, a * (1 - Math.sqrt(d)) ** 2);
		}
}
export function mix(a, b, t) {
	a = color(a);
	b = color(b);
	return a.map((v, i) => Math.round(v + (b[i] - v) * Math.max(0, Math.min(1, t))));
}
export function pixel(x, y, c, a = 1) {
	if (a <= 0) return;
	x = Math.round(x);
	y = Math.round(y);
	if (x < 0 || x >= W || y < 0 || y >= H) return;
	const i = (y * W + x) * 4;
	c = color(c);
	const old = buf[i + 3] / 255,
		alpha = a + old * (1 - a);
	for (let j = 0; j < 3; j++)
		buf[i + j] = Math.round((a * c[j] + old * (1 - a) * buf[i + j]) / alpha);
	buf[i + 3] = Math.round(255 * alpha);
}
export function rect(x, y, w, h, c, a) {
	for (let i = 0; i < w; i++) for (let j = 0; j < h; j++) pixel(x + i, y + j, c, a);
}
export async function save(name, width = W, height = H) {
	const output = fileURLToPath(new URL(`../src/assets/${name}.png`, import.meta.url));
	await sharp(buf, { raw: { channels: 4, height: H, width: W } })
		.extract({ height, left: 0, top: 0, width })
		.png({ colours: 256, dither: 0, palette: true })
		.toFile(output);
	buf.fill(0);
}
export function stamp(x, y, rows, palette) {
	rows.forEach((row, j) => {
		for (let i = 0; i < row.length; i++) if (row[i] !== ".") pixel(x + i, y + j, palette[row[i]]);
	});
}
