import sitemap from "@astrojs/sitemap";
import { defineConfig } from "astro/config";

import { checkInlineGaps } from "./scripts/inline-gaps";
import { markdownTwins } from "./scripts/markdown";
import { fetchSwitzer } from "./scripts/switzer";

export default defineConfig({
	integrations: [
		sitemap(),
		{ hooks: { "astro:config:setup": fetchSwitzer }, name: "switzer" },
		{ hooks: { "astro:build:done": checkInlineGaps }, name: "inline-gaps" },
		markdownTwins(),
	],
	output: "static",
	redirects: {
		"/about": "/",
		"/projects": "/",
	},
	site: "https://kesku.me",
});
