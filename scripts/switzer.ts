/* Switzer's licence lets this site host the font but bans passing the file on, and a public repo passes
   it on. So the file stays out of git and Astro downloads it from Fontshare before it builds or serves.
   https://www.fontshare.com/licenses/itf-ffl */

import { createHash } from "node:crypto";
import { readFile, writeFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";

const SOURCE =
	"https://cdn.fontshare.com/wf/HJHZ26OECMTXRH7JXPFC7EVIHDSLT2RA/LJRNLR7WCPF3PY3SZ7B2LHNUTQMFNCHL/4MCJYGQDIOOXHWSIIB2OYNDBEALJSOGN.woff2";
const SHA256 = "d1bf801ffb1a6096def70a7c532255722ad87d948b13a8a586e342f7091f8ee4";
const FILE = fileURLToPath(new URL("../src/assets/fonts/switzer-var.woff2", import.meta.url));

const isSwitzer = (bytes: Uint8Array): boolean =>
	createHash("sha256").update(bytes).digest("hex") === SHA256;

export async function fetchSwitzer(): Promise<void> {
	const onDisk = await readFile(FILE).then(
		(file) => Uint8Array.from(file),
		() => null,
	);
	if (onDisk && isSwitzer(onDisk)) return;

	const response = await fetch(SOURCE);
	if (!response.ok) {
		throw new Error(`Fontshare answered ${String(response.status)} for Switzer (${SOURCE}).`);
	}
	const bytes = new Uint8Array(await response.arrayBuffer());
	if (!isSwitzer(bytes)) {
		throw new Error(
			"Fontshare served a different Switzer file. Check it, then update SHA256 in scripts/switzer.ts.",
		);
	}
	await writeFile(FILE, bytes);
}
