// Rebuild the native-resolution pixel art with `node scripts/railway.mjs`.
// The site serves only the PNGs. All coordinates are source pixels.
import { fileURLToPath } from "node:url";
import sharp from "sharp";

let seed = 2647;
function random() {
	seed = (Math.imul(1664525, seed) + 1013904223) >>> 0;
	return seed / 4294967296;
}
const int = (a, b) => a + Math.floor(random() * (b - a + 1)),
	pick = (a) => a[int(0, a.length - 1)];
const H = 144,
	W = 1024;
const buf = Buffer.alloc(W * H * 4);
function color(c) {
	return typeof c === "string" ? [0, 2, 4].map((i) => parseInt(c.slice(i, i + 2), 16)) : c;
}
function glow(cx, cy, r, c, a, ry = r) {
	for (let y = -ry; y <= ry; y++)
		for (let x = -r; x <= r; x++) {
			const d = (x / r) ** 2 + (y / ry) ** 2;
			if (d < 1) pixel(cx + x, cy + y, c, a * (1 - Math.sqrt(d)) ** 2);
		}
}
function line(points, x) {
	for (let i = 1; i < points.length; i++) {
		const [u, a] = points[i - 1],
			[v, b] = points[i];
		if (x <= v) return a + ((b - a) * (x - u)) / (v - u);
	}
	return points.at(-1)[1];
}
function mix(a, b, t) {
	a = color(a);
	b = color(b);
	return a.map((v, i) => Math.round(v + (b[i] - v) * Math.max(0, Math.min(1, t))));
}
function pixel(x, y, c, a = 1) {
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
function ramps(l, y) {
	for (let i = 1; i < l.length; i++) {
		const [u, a] = l[i - 1],
			[v, b] = l[i];
		if (y <= v) return mix(a, b, (y - u) / (v - u));
	}
	return color(l.at(-1)[1]);
}
function rect(x, y, w, h, c, a) {
	for (let i = 0; i < w; i++) for (let j = 0; j < h; j++) pixel(x + i, y + j, c, a);
}
async function save(name, width = W, height = H) {
	const output = fileURLToPath(new URL(`../src/assets/railway/${name}.png`, import.meta.url));
	await sharp(buf, { raw: { channels: 4, height: H, width: W } })
		.extract({ height, left: 0, top: 0, width })
		.png({ colours: 256, dither: 0, palette: true })
		.toFile(output);
	buf.fill(0);
}
const sky = [
	[0, "080e17"],
	[12, "0b1727"],
	[32, "142c4a"],
	[50, "235579"],
	[65, "47879b"],
	[76, "89bbba"],
	[89, "f0bb91"],
];
// Centre the moon over the opening of an arch.
const mx = 564,
	my = 27;
for (let y = 0; y < 100; y++)
	for (let x = 0; x < W; x++) {
		const c = ramps(sky, y + random() * 0.6);
		pixel(
			x,
			y,
			mix(c, "ffab85", Math.exp(-(((x - 561) / 109) ** 2 + ((y - 78) / 17) ** 2)) * 0.72),
		);
	}
for (let n = 0; n < 475; n++) {
	const c = pick(["70bfd1", "fff9de", "adbff4", "aacbe1"]),
		x = int(0, W - 1),
		y = int(1, 67);
	pixel(x, y, c, random() * 0.72 + 0.14);
	if (n % 28 === 0) {
		glow(x, y, 5, c, 0.32);
		rect(x - 1, y, 3, 1, c, 0.52);
		rect(x, y - 1, 1, 3, c, 0.57);
		pixel(x, y, "fffadb");
	}
}
glow(mx, my, 52, "4faddb", 0.34);
glow(mx, my, 22, "ffdc9d", 0.22);
for (let x = -11; x <= 11; x++)
	for (let y = -11; y <= 11; y++) {
		const d = Math.hypot(x, y);
		if (d > 10.4) continue;
		if (Math.hypot(x - 4, y + 4) < 9.4) pixel(mx + x, my + y, "183557");
		else pixel(mx + x, my + y, d < 9 ? "fff2c8" : "ffe6af");
	}
// wind-stretched clouds and filaments
for (let i = 0; i < 70; i++) {
	const y = int(32, 73),
		a = (y - 22) / 90,
		w = int(6, 42),
		x = int(0, W - 1);
	if (Math.abs(x - mx) < 34 && y < 44) continue;
	const c = pick(["193656", "1b3858", "649cae", "6092a8"]);
	for (let j = 0; j < int(4, 12); j++)
		rect(x + int(-w, w), y + int(-2, 2), int(4, w), 1, c, a * random());
	rect(x - w, y, 2 * w, 1, c, a);
	if (y > 54) rect(x, y + 3, int(5, w), 1, "ffbb99", 0.31);
}
// distant peaks
function ridge(points, rough, top, bottom, end = 98) {
	const h = [];
	let drift = 0;
	for (let x = 0; x < W; x++) {
		drift = 0.86 * drift + random() - 0.5;
		const y0 = Math.round(
			line(points, x) +
				rough * (0.68 * drift + 0.87 * Math.sin(x * 0.14) + 0.65 * Math.sin(x * 0.32)),
		);
		h.push(y0);
		for (let y = y0; y <= end; y++) pixel(x, y, mix(top, bottom, (y - y0) / (end - y0)));
	}
	return h;
}
const far = ridge(
	[
		[0, 57],
		[130, 45],
		[238, 62],
		[324, 51],
		[390, 68],
		[424, 55],
		[466, 70],
		[512, 65],
		[535, 72],
		[575, 68],
		[626, 49],
		[670, 67],
		[730, 55],
		[829, 64],
		[967, 39],
		[1024, 55],
	],
	2,
	"2d5674",
	"528c9d",
);
// Long, stepped faces on the lit side of each ridge.
function lightSlopes(profile, shade, depth) {
	for (let x = 0; x < W - 10; x++) {
		for (let y = 0; y < depth * 2; y++) {
			const summit = x + Math.floor(y / 2);
			const slope = profile[Math.max(summit - 5, 0)] - profile[summit + 1];
			if (slope > 1)
				pixel(x, profile[x] + y, shade, Math.min(0.34, slope * 0.054) * (1 - y / (2 * depth)));
		}
	}
}
lightSlopes(far, "87afbe", 7);
const peaks = ridge(
	[
		[0, 63],
		[129, 59],
		[206, 72],
		[265, 48],
		[309, 66],
		[349, 59],
		[377, 68],
		[407, 62],
		[448, 75],
		[496, 71],
		[536, 80],
		[585, 72],
		[629, 65],
		[661, 52],
		[710, 63],
		[751, 48],
		[832, 74],
		[945, 51],
		[1024, 60],
	],
	1.8,
	"1b3b5a",
	"366a82",
);
lightSlopes(peaks, "568a9c", 10);
seed = 280;
for (let i = 0; i < 185; i++)
	rect(int(0, W - 1), int(72, 93), int(4, 48), 1, "93d5d5", random() * 0.14);
const hills = ridge(
	[
		[0, 69],
		[137, 54],
		[225, 74],
		[252, 67],
		[308, 81],
		[375, 73],
		[415, 81],
		[481, 89],
		[510, 92],
		[552, 88],
		[605, 81],
		[661, 79],
		[695, 70],
		[721, 66],
		[789, 75],
		[847, 62],
		[926, 65],
		[1024, 52],
	],
	1.2,
	"112944",
	"22485e",
);
const warm = ["fcaa68", "ffdda1", "eb9664", "f6ba79", "ffc476"];
for (let x = 0; x < W; x++) {
	const h = hills[x];
	rect(x, h - int(0, 3), 1, 4, "142e48");
	for (let i = 0; i < 2; i++) {
		const y = int(h, 97);
		if (random() < 0.42 && Math.abs(x - 515) > 44) {
			const c = pick(warm);
			rect(x, y, int(1, 2), 1, c, random() * 0.69 + 0.2);
			glow(x, y, 3, c, 0.24);
		}
	}
}
function house(x, y, w, h) {
	const c = pick(["13243a", "192e43", "21384d", "1c3044"]),
		roof = "0c1d32";
	rect(x, y, w, h, c);
	rect(x, y, Math.floor(w / 3), h, "101f33");
	rect(x + w - 4, y - 5, 2, 5, roof);
	for (let j = 0; j < 4; j++) rect(x - 1 + j, y - j - 1, w + 2 - 2 * j, 1, roof);
	rect(x + 3, y - 5, w - 6, 1, "45617a");
	rect(x, y, w, 1, "0c1d32");
	for (let j = 2; j < h - 1; j += 4)
		for (let i = 1; i < w - 1; i += 3) {
			const on = random() < 0.55;
			const light = pick(warm);
			rect(x + i, y + j, 2, 2, on ? light : "0e2030");
			if (on) {
				rect(x + i, y + j + 1, 2, 1, "ce7442", 0.6);
				glow(x + i, y + j, 4, light, 0.2);
			}
		}
}
for (const [cx, r, base] of [
	[199, 62, 70],
	[326, 57, 71],
	[399, 21, 89],
	[612, 22, 88],
	[715, 47, 70],
	[832, 61, 66],
]) {
	for (let j = 0; j < 3; j++)
		for (let x = cx - r + int(0, 14); x < cx + r; ) {
			const w = int(9, 17);
			house(x, base + Math.round(Math.abs(x - cx) * 0.14) + j * 8 + int(-3, 3), w, 12);
			x += w + int(0, 6);
		}
}
// church, clock and steeple
function church(x, y) {
	rect(x - 5, y, 11, 27, "10243b");
	rect(x - 4, y, 3, 25, "1f3952");
	for (let i = 0; i <= 20; i++) {
		const r = Math.floor((20 - i) * 0.3);
		rect(x - r, y - i, 2 * r + 1, 1, "0c1d31");
		pixel(x + r, y - i, "35526b");
	}
	rect(x, y - 24, 1, 6, "0c1d31");
	pixel(x, y - 24, "ecad72");
	rect(x - 1, y + 4, 3, 3, "ffdb93");
	pixel(x, y + 5, "b57854");
	rect(x - 3, y + 10, 1, 4, "db905b");
	rect(x, y + 10, 1, 4, "fbba6c");
	rect(x + 3, y + 10, 1, 4, "ffc176");
}
church(311, 62);
church(749, 65);
church(170, 70);
// water and reflections
for (let y = 97; y < H; y++)
	for (let x = 0; x < W; x++) {
		const c = ramps(
			[
				[97, "285268"],
				[111, "153449"],
				[133, "0b1c2b"],
				[143, "060909"],
			],
			y,
		);
		pixel(x, y, c);
	}
for (let i = 0; i < 2000; i++) {
	const x = int(206, 824),
		y = int(97, 139);
	rect(x, y, int(1, 9), 1, pick(["061020", "90dada", "080f1c"]), random() * 0.24);
}
for (const x of [394, 427, 458, 480, 512, 533, 612, 641])
	for (let i = 0; i < 27; i++) {
		const y = int(97, 134);
		rect(x + int(-6, 6), y, int(1, 5), 1, pick(warm), (random() * 0.44 * (141 - y)) / 44);
	}
for (let y = 97; y < 137; y += 2) {
	const w = int(2, 9);
	rect(mx + int(-6, 6) - Math.floor(w / 2), y, w, 1, "ffe6b7", (0.65 * (138 - y)) / 41);
	rect(mx + int(-11, 9), y + 1, int(1, 3), 1, "ffe8c0", (0.25 * (138 - y)) / 41);
}
// masonry viaduct
for (let x = 0; x < W; x++) {
	const dx = ((x + 3) % 42) - 21;
	const edge = Math.abs(dx);
	const spring = 113;
	const arch = spring - Math.round(Math.sqrt(Math.max(0, 17 ** 2 - dx ** 2)));
	const base = edge > 17 ? 126 : arch;
	for (let y = 89; y < base; y++) {
		let c = "0a1424";
		const distance = Math.hypot(dx, Math.min(0, y - spring));
		if (y < 94) c = "132134";
		else if (distance < 18) c = "050d18";
		else if (distance < 20) c = dx < 0 ? "26394c" : "172b3e";
		else if (y % 3 === 0 && (x + 2 * y) % 9 < 4) c = "142337";
		if (y === 94 || (y === 109 && edge >= 16)) c = "283c50";
		if (y > 120) c = y === 121 ? "1c3143" : "081424";
		pixel(x, y, c);
	}
	if (edge > 17) for (let y = 126; y < 144; y++) rect(x + int(-2, 2), y, 2, 1, "040a11", 0.7);
}
rect(0, 88, W, 1, "456076");
rect(0, 89, W, 2, "071323");
rect(0, 91, W, 1, "31455a");
for (let x = 0; x < W; x += 5) rect(x, 90, 2, 2, "1c2d40");
seed = 210;
function pine(x, y, h, c, lit) {
	rect(x, y - h, 1, h, c);
	for (let j = 3; j < h - 2; j++) {
		const w = Math.round(0.19 * j * (0.48 + (j % 6) * 0.095) + random() * 1.45);
		rect(x - w, y - h + j, 2 * w + 1, 1, c);
		for (let k = 0; k < 3; k++) {
			const f = pick([-1, 1]) * int(0, w);
			rect(x + f, y - h + j + 1, 1, int(1, 4), c);
		}
		if (lit && random() < 0.53) rect(x - w, y - h + j, int(1, 2), 1, lit, 0.45);
	}
}
for (let x = 0; x < W; x += int(2, 6)) {
	if (x > 410 && x < 618) continue;
	let h = int(5, 22) + Math.min(22, Math.abs(x - 510) * 0.035);
	if ((x > 260 && x < 362) || (x > 685 && x < 780)) h *= 0.35;
	pine(x, 93, Math.round(h), "0c1a2c", "31465c");
}
function pole(x, top) {
	const c = "091424";
	rect(x - 1, top, 2, 89 - top, c);
	rect(x - 5, top + 3, 10, 2, c);
	rect(x - 4, top + 7, 8, 1, c);
	for (const j of [-4, 2]) rect(x + j, top + 1, 2, 2, "162137");
}
for (const [a, b, y, z] of [
	[0, 117, 43, 50],
	[117, 233, 50, 41],
	[233, 364, 41, 65],
	[364, 421, 65, 78],
	[662, 782, 63, 40],
	[782, 907, 40, 51],
	[907, 1023, 51, 35],
]) {
	pole(a, y);
	pole(b, z);
	for (let x = a; x <= b; x++) {
		const u = (x - a) / (b - a);
		pixel(x, y + 3 + (z - y) * u + 32 * u * (1 - u), "0b1828");
		pixel(x, y + 7 + (z - y) * u + 38 * u * (1 - u), "0a1727", 0.8);
	}
}
for (let x = 0; x < W; x++) {
	const y = Math.round(
		line(
			[
				[0, 89],
				[320, 89],
				[370, 94],
				[418, 114],
				[475, 144],
				[550, 145],
				[590, 136],
				[651, 101],
				[695, 90],
				[1024, 89],
			],
			x,
		) +
			random() * 2,
	);
	rect(x, y, 1, H - y, "081323");
}
for (let x = 0; x < W; x += int(3, 10)) {
	const h = int(10, 35) + Math.round(8 * Math.cos(x / 14));
	if (x > 422 && x < 600) continue;
	const y = Math.round(
		line(
			[
				[0, 112],
				[351, 112],
				[425, 136],
				[462, 152],
				[571, 153],
				[649, 118],
				[705, 112],
				[1024, 107],
			],
			x,
		),
	);
	pine(x, y, Math.min(h, y - 94), "070f1b", "20364a");
}
// Fade the river banks into the page background.
for (let x = 0; x < W; x++) {
	const y = Math.round(
		line(
			[
				[0, 105],
				[156, 104],
				[302, 110],
				[405, 129],
				[486, 143],
				[570, 143],
				[635, 124],
				[828, 101],
				[1024, 99],
			],
			x,
		) +
			3 * Math.sin(x * 0.07) +
			random() * 4,
	);
	rect(x, y, 1, H - y, "060909");
	for (let i = 0; i < 2; i++) pixel(x, int(1, 7) + y, "112130", 0.6);
}
for (let y = 120; y < 144; y++) rect(0, y, W, 1, "060909", ((y - 119) / 24) ** 1.5);
for (let y = 0; y < 17; y++) for (let x = 0; x < W; x++) pixel(x, y, "080e17", (1 - y / 17) ** 2);
await save("valley");

// A separate layer so that carriages pass behind these pines.
seed = 994;
for (const [x, y, h] of [
	[152, 117, 83],
	[190, 111, 59],
	[271, 110, 39],
	[338, 123, 49],
	[673, 111, 54],
	[698, 109, 35],
	[804, 111, 77],
	[825, 119, 58],
	[884, 103, 53],
])
	pine(x, y, h, "070f1b", "20364a");
await save("pines");

// Express. Each row is a scanline. Periods leave the backdrop untouched.
function stamp(x, y, rows, palette) {
	rows.forEach((row, j) => {
		for (let i = 0; i < row.length; i++) if (row[i] !== ".") pixel(x + i, y + j, palette[row[i]]);
	});
}
const paint = {
	a: "32b2b0",
	b: "12283a",
	c: "178090",
	d: "193949",
	f: "d58250",
	g: "ffa749",
	h: "67474a",
	k: "051020",
	l: "fff5c8",
	r: "89a8aa",
	s: "46687a",
	t: "0d5161",
	w: "f2e5b9",
	y: "ffcf67",
};
// Passenger silhouettes, blinds, and empty compartments.
const windows = [
	["wwww", "yyyy", "gggg", "ffff"],
	["llll", "yhyy", "yhhg", "fhhf"],
	["wwww", "ghhg", "ghhg", "hhhh"],
	["rrrr", "ssss", "dddd", "bbbb"],
	["llll", "wwww", "yyyy", "gggg"],
	["wwww", "yyyy", "gghg", "ffhh"],
];
const coaches = ["1042510", "0143531", "4130054", "0124501"];
for (const [i, seats] of coaches.entries()) {
	const x = 1 + 44 * i;
	rect(x, 4, 43, 11, paint.k);
	rect(x + 1, 2, 41, 2, paint.d);
	rect(x + 2, 2, 39, 1, paint.r);
	rect(x + 3, 1, 37, 1, paint.s);
	rect(x + 5, 0, 7, 2, paint.d);
	rect(x + 6, 0, 5, 1, paint.s);
	rect(x + 26, 1, 8, 1, paint.r);
	rect(x, 4, 43, 1, paint.a);
	rect(x, 5, 43, 5, paint.b);
	rect(x, 10, 43, 3, paint.c);
	rect(x, 10, 43, 1, paint.w);
	rect(x, 12, 43, 1, paint.t);
	rect(x + 11, 14, 21, 2, paint.b);
	for (const offset of [4, 33]) stamp(x + offset, 14, ["ddddddd", "kskkksk", "kkk.kkk"], paint);
	for (let j = 0; j < seats.length; j++) stamp(x + 4 + j * 5, 6, windows[Number(seats[j])], paint);
	for (const offset of [0, 39])
		stamp(
			x + offset,
			5,
			["tttt", "tyyt", "tggt", "tfft", "tttt", "tact", "tact", "tact", "kddk"],
			paint,
		);
	if (i < 3) rect(x + 43, 6, 1, 8, paint.k);
}
// Sloped cab, windscreen and amber warning panel.
stamp(
	172,
	2,
	[
		"rrr..........",
		"ddss.........",
		"aaaac........",
		"bbbbbr.......",
		"bssbddr......",
		"bsbbkdsr.....",
		"bbbbkbbdr....",
		"ttttkbbbyy...",
		"wwwwwwwyyyy..",
		"ccccccttylll.",
		"ttttttttylll.",
		"kkkkkkkggggg.",
		"ddddddkkkkkk.",
		"kkkkkkkkkkk..",
	],
	paint,
);
function headlight(x, brightness) {
	for (let j = 0; j < 29; j++) {
		const size = 1 + Math.floor(j / 6);
		rect(x + j, 12 - size, 1, size * 2, "fff3b2", brightness * (1 - j / 29));
	}
}
headlight(184, 0.24);
glow(183, 12, 7, "ffcc65", 0.48);
rect(0, 7, 2, 6, paint.b);
rect(0, 10, 2, 2, "fb5b49");
glow(1, 10, 4, "ff592e", 0.62);
await save("express", 214, 19);

// The hover light follows the exact outline of the resting beam.
headlight(0, 0.85);
await save("beam", 29, 19);

seed = 648;
for (let i = 0; i < 87; i++) {
	const c = pick(["a5c6de", "98dee4", "fff3c4"]),
		x = int(2, 509),
		y = int(2, 141);
	pixel(x, y, c, 0.18 + random() * 0.39);
	if (i % 19 === 0) {
		rect(x - 1, y, 3, 1, c, 0.3);
		rect(x, y - 1, 1, 3, c, 0.32);
		pixel(x, y, c, 0.68);
	}
}
await save("stars", 512, 144);

// Two frames of a colour light signal, red on the left, green on the right.
for (let j = 0; j <= 1; j++) {
	const x = j * 9;
	rect(x + 3, 9, 3, 14, "090e1b");
	rect(x + 3, 9, 1, 13, "425061");
	rect(x + 1, 22, 7, 2, "06101a");
	rect(x + 2, 21, 5, 1, "1a293a");
	rect(x + 1, 1, 7, 10, "080d19");
	rect(x + 2, 0, 5, 12, "080d19");
	rect(x + 2, 0, 5, 1, "4d6070");
	rect(x + 2, 1, 1, 9, "253649");
	for (let i = 0; i < 2; i++) {
		const c = i === 0 ? "ff6748" : "50ffce",
			y = 3 + 5 * i;
		rect(x + 3, y - 1, 3, 3, "163041");
		pixel(x + 4, y, i === 0 ? "692d2c" : "16514c");
		if (i === j) {
			rect(x + 3, y, 3, 1, c);
			rect(x + 4, y - 1, 1, 3, c);
			glow(x + 4, y, 4, c, 0.66);
			pixel(x + 4, y, "ffecad");
		}
	}
}
await save("signal", 18, 24);

// Twinkles brighten existing stars without moving them.
glow(5, 5, 5, "87d8ff", 0.55);
for (const offset of [-2, -1, 1, 2]) {
	const strength = Math.abs(offset) === 1 ? 0.88 : 0.32;
	pixel(5 + offset, 5, "cceeff", strength);
	pixel(5, 5 + offset, "eafaff", strength);
}
pixel(5, 5, "fffbdd");
await save("spark", 11, 11);

// Render at each native size so no pixels go missing on small screens.
// Five panels: back orbit, front orbit with star cores, then one glint per star.
const tilt = -Math.PI / 12;
for (const width of [96, 120, 160]) {
	const height = (width * 5) / 8;
	const scale = width / 160;
	const orbit = (t) => {
		const x = 77 * Math.cos(t);
		const y = 41 * Math.sin(t);
		return [
			Math.round((width - 1) / 2 + scale * (x * Math.cos(tilt) - y * Math.sin(tilt))),
			Math.round((height - 1) / 2 + scale * (x * Math.sin(tilt) + y * Math.cos(tilt))),
		];
	};
	for (let i = 0; i <= 480; i++) {
		const t = (Math.PI * i) / 480;
		const [x, y] = orbit(t);
		const [u, v] = orbit(-t);
		pixel(width + x, y, "78b6ce");
		pixel(u, v, "365b71");
	}
	const stars = [
		[...orbit(2.62), 5, "ffdb8c"],
		[...orbit(0.32), 3, "8dd8fa"],
		[Math.round(35 * scale), Math.round(11 * scale), 3, "8dd8fa"],
	];
	for (const [i, [x, y, size, tint]] of stars.entries()) {
		const r = Math.round(size * scale);
		// Short rays stay lit between sparkles.
		rect(width + x - 1, y, 3, 1, tint, 0.75);
		rect(width + x, y - 1, 1, 3, tint, 0.75);
		pixel(width + x, y, "ffffee");

		const cx = (i + 2) * width + x;
		glow(cx, y, r * 2, tint, 0.58);
		rect(cx - r, y, 2 * r + 1, 1, tint);
		rect(cx, y - r - 1, 1, 2 * r + 3, tint);
		if (r >= 3) rect(cx - 1, y - 1, 3, 3, tint);
		pixel(cx, y, "ffffee");
	}
	await save(`orbit-${width}`, width * 5, height);
}
