const xHandle = "yoimnotkesku";

export const siteConfig = {
	author: "Kes",
	description:
		"Kes (kesku). I make computers do stuff. Self-taught dev from the UK and train enjoyer.",
	email: "admin@kesku.me",
	handle: "kesku",
	lang: "en-GB",
	title: "Call me Kes!",
	x: { handle: `@${xHandle}`, href: `https://x.com/${xHandle}` },
};

export const contacts = [
	{ ...siteConfig.x, name: "X" },
	{ handle: siteConfig.handle, href: `https://github.com/${siteConfig.handle}`, name: "GitHub" },
	{ handle: "profile", href: "https://discordapp.com/users/539468067923820546", name: "Discord" },
];
