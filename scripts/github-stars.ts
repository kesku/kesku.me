import { mkdir, readFile, writeFile } from "node:fs/promises";

const cache = ".cache/github-stars.json";
const day = 24 * 60 * 60 * 1000;

interface Snapshot {
	count: number;
	time: number;
}

// This only runs on the server. Keep the last good count if GitHub is unavailable.
export async function githubStars(repos: string[]) {
	const stars: Record<string, Snapshot | undefined> = await readFile(cache, "utf8")
		.then((json) => JSON.parse(json) as Record<string, Snapshot>)
		.catch(() => ({}));
	const missing = repos.filter((repo) => Date.now() - (stars[repo]?.time ?? 0) > day);
	if (!missing.length) return stars;

	const signal = AbortSignal.timeout(5000);
	for (let i = 0; i < missing.length && !signal.aborted; i += 4) {
		await Promise.all(
			missing.slice(i, i + 4).map(async (repo) => {
				try {
					const response = await fetch(`https://api.github.com/repos/${repo}`, {
						headers: { "User-Agent": "kesku.me" },
						signal,
					});
					if (!response.ok) return;
					const { stargazers_count: count } = (await response.json()) as {
						stargazers_count: number;
					};
					if (Number.isSafeInteger(count) && count >= 0) stars[repo] = { count, time: Date.now() };
				} catch {
					// The repository link works even without a count.
				}
			}),
		);
	}
	try {
		await mkdir(".cache", { recursive: true });
		await writeFile(cache, JSON.stringify(stars));
	} catch {
		console.warn("Could not cache GitHub star counts.");
	}
	return stars;
}
