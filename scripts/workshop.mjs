// Run with node scripts/workshop.mjs. All coordinates are native pixels.
import { glow, mix, pixel, rect, save, stamp } from "./pixels.mjs";

const ink = "0b111d";
const gold = "ffcc79";
const sea = "78eae0";
function stroke(x, y, u, v, c, w = 1) {
	const n = Math.max(Math.abs(x - u), Math.abs(y - v));
	for (let i = 0; i <= n; i++) rect(x + ((u - x) * i) / n, y + ((v - y) * i) / n, w, w, c);
}

// The window looks out over the same valley as the home page.
glow(92, 62, 103, "3167a0", 0.43, 72);
rect(33, 7, 113, 78, "1d2e40");
rect(34, 8, 111, 77, "101929");
for (let y = 0; y < 68; y++) rect(38, 12 + y, 103, 1, mix("0d1c3b", "5583a3", (y / 68) ** 1.7));
for (let i = 1; i < 55; i++)
	pixel(38 + ((i * 37) % 103), 13 + ((i * i * 7) % 43), "ceeaff", 0.2 + 0.13 * (i % 6));
for (const [x, y] of [
	[48, 34],
	[92, 23],
	[117, 34],
	[75, 41],
]) {
	glow(x, y, 5, "8bdaff", 0.6);
	rect(x - 1, y, 3, 1, "b5e5ff");
	rect(x, y - 1, 1, 3, "fffdeb");
}
glow(66, 31, 22, "8ddfff", 0.43);
for (let y = -7; y <= 7; y++)
	for (let x = -7; x <= 7; x++)
		if (Math.hypot(x, y) < 7.5 && Math.hypot(x - 3, y + 3) > 7) pixel(66 + x, 31 + y, "ffeac1");
for (let i = 0; i < 2; i++)
	for (let x = 0; x < 103; x++) {
		const top = Math.floor(
			57 + i * 8 + 4 * Math.sin(x * 0.11 + i * 3) + 2 * Math.sin(x * 0.3) + Math.sin(x * 4),
		);
		rect(x + 38, top, 1, 80 - top, i ? "162d43" : "284868");
	}
for (let i = 0; i < 14; i++) {
	const x = 38 + i * 7,
		y = 66 + ((i * 3) % 7);
	rect(x, y, 7, 80 - y, ink);
	for (let j = 0; j < 4; j++)
		if ((i + j) % 3)
			rect(x + 1 + 3 * (j % 2), y + 2 + Math.floor(j / 2) * 3, 2, 1, (i + j) % 2 ? gold : "47647e");
}
for (const x of [36, 85, 140]) {
	rect(x, 10, 4, 72, ink);
	rect(x, 11, 1, 69, "496283");
}
rect(36, 10, 108, 2, ink);
rect(37, 47, 106, 3, ink);
rect(37, 50, 106, 1, "42617a");
rect(29, 81, 122, 5, "14243a");
rect(29, 81, 122, 1, "567793");

// A brass anglepoise lamp.
glow(186, 58, 55, "ff8050", 0.27);
for (const [w, c] of [
	[5, ink],
	[3, "986452"],
	[1, "ffc56c"],
]) {
	stroke(206, 92, 221, 45, c, w);
	stroke(221, 45, 194, 25, c, w);
	stroke(194, 25, 185, 35, c, w);
}
for (const [x, y] of [
	[223, 47],
	[196, 27],
]) {
	rect(x - 3, y - 3, 7, 7, "402e36");
	rect(x - 2, y - 2, 4, 4, "f4a459");
	pixel(x, y, "453544");
}
for (let y = 0; y < 54; y++) {
	const w = 11 + Math.floor(y * 0.48);
	rect(179 - w, 41 + y, w * 2, 1, "ffb450", 0.18 * (1 - y / 54));
}
glow(180, 47, 30, gold, 0.62);
for (let y = 0; y < 14; y++) {
	const w = 5 + Math.floor(y * 0.64),
		x = 187 - Math.floor(y * 0.48);
	rect(x - w, 30 + y, w * 2, 1, "804135");
	rect(x - w, 30 + y, w, 1, "d3793a");
	rect(x - w + 2, 30 + y, 2, 1, "ffbe5b");
}
rect(167, 43, 28, 2, "ffad49");
rect(169, 44, 24, 2, "fff4b0");
rect(177, 46, 7, 2, "fffbd9");

// Warm desktop and its front edge.
for (let y = 0; y < 17; y++) {
	rect(10, 92 + y, 221, 1, mix("392632", "1c1b29", y / 17));
	for (let j = 0; j < 7; j++)
		rect(11 + ((y * 77 + j * 51) % 203), 92 + y, 3 + ((j * 4 + y) % 14), 1, "a66648", 0.23);
}
glow(183, 94, 55, "ff914a", 0.68, 19);
rect(10, 108, 221, 1, "995747");
rect(10, 109, 221, 2, "432837");
rect(14, 111, 213, 5, "17131e");
rect(24, 116, 8, 4, "12121a");
rect(208, 116, 8, 4, "12121a");
rect(196, 93, 24, 3, "392732");
rect(198, 91, 20, 3, "ad6543");
rect(200, 91, 14, 1, gold);

// Books, a little pot and leaves lit by the moon.
for (const [x, y, w, c] of [
	[32, 91, 32, "527799"],
	[30, 86, 30, "974737"],
	[34, 81, 29, "338788"],
]) {
	rect(x, y, w, 5, c);
	rect(x + 2, y + 1, w - 3, 3, "d7af83");
	rect(x + 3, y + 2, w - 5, 1, "927573");
}
rect(38, 69, 14, 12, "893e39");
rect(38, 69, 5, 11, "c65e42");
rect(36, 67, 18, 4, "df7849");
for (const [x, y] of [
	[26, 53],
	[40, 46],
	[48, 48],
	[61, 54],
	[22, 65],
	[61, 65],
]) {
	stroke(44, 67, x, y, "246458", 2);
	for (let i = 0; i < 9; i++) {
		const w = Math.min(i + 1, 9 - i, 4);
		rect(x + (x < 44 ? i : -i), y + i - w, 1, w * 2, "268577");
		pixel(x + (x < 44 ? i : -i), y + i - w, "6bd2a4");
	}
}

// CRT with a tiny terminal, ventilation slots and a disk drive.
rect(104, 91, 57, 6, ink);
rect(97, 84, 70, 11, "5b5260");
rect(98, 85, 64, 9, "a59b92");
rect(103, 87, 26, 4, "635e68");
rect(105, 88, 22, 1, ink);
rect(153, 88, 5, 2, "d5ff8b");
glow(155, 89, 5, "bafa66", 0.6);
rect(98, 34, 68, 49, "674d4c");
rect(101, 31, 63, 54, "927369");
rect(98, 32, 62, 52, "c0aaa0");
rect(99, 32, 59, 2, "ffe1ac");
rect(97, 35, 2, 46, "8297a7");
rect(160, 34, 5, 47, "c78e65");
rect(165, 36, 2, 43, gold);
for (let y = 44; y < 62; y += 3) rect(161, y, 4, 1, "6a4b4d");
rect(102, 37, 54, 40, "746976");
rect(103, 38, 52, 38, ink);
rect(105, 40, 48, 34, "102832");
rect(107, 39, 44, 36, "102832");
glow(126, 58, 37, "19c2b6", 0.5, 26);
for (let y = 42; y < 74; y += 2) rect(106, y, 46, 1, ink, 0.24);
for (const [y, w, c] of [
	[45, 13, gold],
	[49, 21, sea],
	[53, 10, sea],
	[57, 15, "a8c5fb"],
	[61, 8, gold],
]) {
	rect(111, y, w, 2, c);
	rect(114 + w, y, 6, 2, "559eab");
}
stamp(111, 66, ["x......", ".x.....", "..x....", ".x.....", "x......"], { x: "c0fff0" });
rect(145, 80, 7, 2, "78606a");
rect(105, 79, 4, 3, "42747c");
for (let i = 0; i < 8; i++) rect(113 + i * 3, 79, 1, 3, "736370");
glow(119, 98, 50, "5dd6dc", 0.39, 11);
for (let y = 0; y < 8; y++)
	rect(102 - Math.floor(y / 2), 97 + y, 56 + y, 1, y === 7 ? "555266" : "9ba8ae");
for (let j = 0; j < 3; j++)
	for (let i = 0; i < 13; i++)
		rect(104 - j + i * 4, 98 + j * 2, 3, 1, j === 2 && i > 3 && i < 8 ? "cce6e1" : "4b5263");

// Tea, steam and a mouse.
rect(190, 84, 7, 10, "ec9960");
rect(191, 86, 4, 6, "623d33");
rect(176, 82, 16, 16, "b64e38");
rect(184, 83, 6, 14, "f2893f");
rect(176, 82, 16, 2, "ffe69b");
rect(178, 82, 12, 1, "6f4234");
rect(181, 89, 4, 3, "fff1c0");
rect(167, 100, 9, 4, "67565e");
rect(168, 98, 7, 5, "c29e83");
rect(171, 98, 1, 2, "6d5563");

// The cat has claimed the space next to the keyboard.
stamp(
	63,
	83,
	[
		"..a.....a....................",
		"..aa...aa....................",
		"..aaaaaaa......aaaaaaaaa.....",
		".aayaaaaaa...aaooooooooaa....",
		"aaayaaaaaaa.aaooaooaooooaa...",
		"ayaaaaaaayaaaaooaooaoooooaa..",
		"ayaaaaaaayaaaaaaaoooooooooa..",
		"aykkyaakkyaaaaaaaooooooooooa.",
		"ayywwkwwyyaaaaoooooooooooooa.",
		".aywwwwwaaaaooooooooyyyyyoa..",
		"..aayyyyaaaoooooyyyyyaaayaa..",
		"...wwwaawwwaaaaaayyyyyaaa....",
	],
	{ a: "de8950", k: ink, o: "aa573b", w: "fff0ca", y: "ffd087" },
);
await save("projects/workshop", 240, 120);

// Four transparent frames share the desk’s pixel grid.
for (let frame = 0; frame < 4; frame++) {
	const left = frame * 240;
	if (frame < 2) rect(left + 114, 70, 4, 1, "c0fff0");
	for (let i = 0; i < 14; i++) {
		const drift = Math.sin(i * 0.52 - (frame * Math.PI) / 2);
		pixel(left + 183 + drift * (0.5 + i / 9), 79 - i, "ffeabb", 0.85 - i * 0.055);
	}
}
await save("projects/desk-frames", 960, 120);

stamp(
	0,
	0,
	[
		".rrr.rrr.",
		"rwwrrpppr",
		"rwpbbbbbr",
		"rppbbbbbr",
		".rpbbbbr.",
		"..rbbbr..",
		"...rbr...",
		"....r....",
	],
	{
		b: "ff6e6a",
		p: "ffad96",
		r: "9c3c52",
		w: "fff8df",
	},
);
await save("projects/heart", 9, 8);
