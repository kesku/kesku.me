import sitemap from "@astrojs/sitemap";
import { defineConfig } from "astro/config";

import { checkInlineGaps } from "./scripts/inline-gaps";
import { fetchSwitzer } from "./scripts/switzer";

export default defineConfig({
	integrations: [
		sitemap(),
		{ hooks: { "astro:config:setup": fetchSwitzer }, name: "switzer" },
		{ hooks: { "astro:build:done": checkInlineGaps }, name: "inline-gaps" },
	],
	output: "static",
	redirects: {
		"/about": "/",
		"/projects": "/",
	},
	site: "https://kesku.me",
});
