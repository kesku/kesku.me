const xHandle = "yoimnotkesku";

export const siteConfig = {
	author: "Kes",
	description: "Kes. I make computers do stuff. Self-taught dev from the UK and train enjoyer.",
	email: "admin@kesku.me",
	lang: "en-GB",
	title: "Call me Kes!",
	x: { handle: `@${xHandle}`, href: `https://x.com/${xHandle}` },
};

/** The link rows of the contact board. The email row is separate, because it copies and does not link. */
export const contacts = [
	{ ...siteConfig.x, name: "X" },
	{ handle: "kesku", href: "https://github.com/kesku", name: "GitHub" },
	{ handle: "profile", href: "https://discordapp.com/users/539468067923820546", name: "Discord" },
];
