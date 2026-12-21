const xHandle = "yoimnotkesku";

export const siteConfig = {
	author: "Kes",
	description:
		"I’m Kes (kesku), a self-taught developer from the UK. I work on SDKs, docs and MCP at Exa. Previously at Perplexity. Big fan of trains.",
	email: "admin@kesku.me",
	handle: "kesku",
	lang: "en-GB",
	title: "Kes (kesku)",
	x: { handle: `@${xHandle}`, href: `https://x.com/${xHandle}` },
};

export const contacts = [
	{ ...siteConfig.x, name: "X" },
	{ handle: siteConfig.handle, href: `https://github.com/${siteConfig.handle}`, name: "GitHub" },
	{ handle: "profile", href: "https://discordapp.com/users/539468067923820546", name: "Discord" },
];

const mcpPrompt = encodeURIComponent(
	"Use the MCP server at https://kesku.me/mcp to send Kes a message. The message is whatever I say next.",
);

// Assistant links, not profiles: kept out of contacts so they stay out of rel="me" and sameAs.
export const assistants = [
	{ handle: "kesku.me/mcp", href: `https://claude.ai/new?q=${mcpPrompt}`, name: "Claude" },
	{ handle: "kesku.me/mcp", href: `https://chatgpt.com/?q=${mcpPrompt}`, name: "ChatGPT" },
];
