import { readdir, readFile } from "node:fs/promises";

const GAP = /<\/(?:a|span)>\s+[.,;:!?]/;

export async function checkInlineGaps({ dir }: { dir: URL }): Promise<void> {
	for (const name of await readdir(dir, { recursive: true })) {
		if (!name.endsWith(".html")) continue;
		const gap = GAP.exec(await readFile(new URL(name, dir), "utf8"));
		if (!gap) continue;
		throw new Error(
			`${name} has a space before punctuation: "${gap[0]}". A component used inside a sentence must keep its markup after its <style> and <script>, because Astro prints the gap before a following block as a space.`,
		);
	}
}
