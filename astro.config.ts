import sitemap from "@astrojs/sitemap";
import { defineConfig } from "astro/config";

import { fetchSwitzer } from "./scripts/switzer";

export default defineConfig({
	integrations: [sitemap(), { hooks: { "astro:config:setup": fetchSwitzer }, name: "switzer" }],
	output: "static",
	// Everything now lives on the home page, so the old addresses lead there.
	redirects: {
		"/about": "/",
		"/projects": "/",
	},
	site: "https://kesku.me",
});
