import sitemap from "@astrojs/sitemap";
import { defineConfig } from "astro/config";

import { checkInlineGaps } from "./scripts/inline-gaps";
import { markdownTwins } from "./scripts/markdown";
import { fetchSwitzer } from "./scripts/switzer";

// Update these when the content changes, independently of deployment dates.
const lastModified: Record<string, string> = {
	"/": "2026-12-13",
	"/projects/": "2026-12-13",
};

export default defineConfig({
	integrations: [
		sitemap({
			serialize: (page) => ({ ...page, lastmod: lastModified[new URL(page.url).pathname] }),
		}),
		{ hooks: { "astro:config:setup": fetchSwitzer }, name: "switzer" },
		{ hooks: { "astro:build:done": checkInlineGaps }, name: "inline-gaps" },
		markdownTwins(),
	],
	output: "static",
	redirects: {
		"/about": "/",
	},
	site: "https://kesku.me",
});
