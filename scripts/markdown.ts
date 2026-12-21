import type { AstroIntegration } from "astro";

import { readFile, writeFile } from "node:fs/promises";

import { siteConfig } from "../src/site.config";

// Agents fetch pages with plain HTTP clients under tight token budgets, so every content page
// gets a Markdown twin built from its own HTML, and /llms.txt lists the twins.

interface Block {
	list: boolean;
	text: string;
}

interface Node {
	attrs: Record<string, string | undefined>;
	children: (Node | string)[];
	tag: string;
}

const VOID = new Set([
	"area",
	"br",
	"col",
	"embed",
	"hr",
	"img",
	"input",
	"link",
	"meta",
	"source",
	"wbr",
]);
const DROP = new Set(["figure", "noscript", "script", "style", "svg", "template"]);
const BLOCK = new Set([
	"article",
	"div",
	"footer",
	"header",
	"li",
	"main",
	"nav",
	"ol",
	"p",
	"section",
	"ul",
]);
const TOKEN =
	/<!--[\s\S]*?-->|<(\/?)([a-z][\w-]*)((?:\s+[^\s=/>]+(?:\s*=\s*(?:"[^"]*"|'[^']*'|[^\s"'>][^\s>]*))?)*)\s*\/?>|[^<]+/gi;
const ATTR = /([^\s=/>]+)(?:\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s"'>][^\s>]*)))?/g;
const ENTITIES: Record<string, string> = {
	amp: "&",
	apos: "'",
	gt: ">",
	lt: "<",
	nbsp: " ",
	quot: '"',
};

const decode = (text: string): string =>
	text.replace(/&(#x[\da-f]+|#\d+|[a-z]+);/gi, (entity, name: string) => {
		if (name.startsWith("#x") || name.startsWith("#X"))
			return String.fromCodePoint(parseInt(name.slice(2), 16));
		if (name.startsWith("#")) return String.fromCodePoint(Number(name.slice(1)));
		return ENTITIES[name.toLowerCase()] ?? entity;
	});

function parse(html: string): Node {
	const root: Node = { attrs: {}, children: [], tag: "#root" };
	const stack = [root];
	for (const [token, closing, rawTag, rawAttrs] of html.matchAll(TOKEN)) {
		const parent = stack[stack.length - 1];
		if (token.startsWith("<!--")) continue;
		if (!rawTag) {
			parent.children.push(decode(token));
			continue;
		}
		const tag = rawTag.toLowerCase();
		if (closing) {
			const open = stack.map((node) => node.tag).lastIndexOf(tag);
			if (open > 0) stack.length = open;
			continue;
		}
		const attrs: Node["attrs"] = {};
		for (const [, name, ...values] of rawAttrs.matchAll(ATTR)) {
			// Only the group for the value's quoting style matched; the others are undefined.
			attrs[name.toLowerCase()] = decode(values.find(Boolean) ?? "");
		}
		const node: Node = { attrs, children: [], tag };
		parent.children.push(node);
		if (!VOID.has(tag)) stack.push(node);
	}
	return root;
}

const classes = (node: Node): string[] => (node.attrs.class ?? "").split(/\s+/);

// Decoration, labels that restate a heading, and copy-to-clipboard chrome carry no facts.
const dropped = (node: Node): boolean =>
	DROP.has(node.tag) ||
	VOID.has(node.tag) ||
	node.attrs["aria-hidden"] === "true" ||
	classes(node).some((name) => name === "eyebrow" || name === "copy-label");

const squash = (text: string): string => text.replace(/\s+/g, " ").trim();

const textOf = (node: Node): string =>
	node.children
		.map((child) => (typeof child === "string" ? child : dropped(child) ? "" : textOf(child)))
		.join("");

const link = (text: string, href: string | undefined): string =>
	href ? `[${text.replace(/[[\]]/g, "\\$&")}](${href})` : text;

function toBlocks(main: Node): Block[] {
	const blocks: Block[] = [];
	let inline = "";
	const flush = () => {
		const text = squash(inline);
		if (text) blocks.push({ list: false, text });
		inline = "";
	};
	const walk = (node: Node | string) => {
		if (typeof node === "string") {
			inline += node;
			return;
		}
		if (dropped(node)) return;
		const heading = /^h([1-6])$/.exec(node.tag);
		if (heading) {
			flush();
			const text = squash(node.attrs["aria-label"] ?? textOf(node));
			const href = find(node, (child) => child.tag === "a")?.attrs.href;
			blocks.push({ list: false, text: `${"#".repeat(Number(heading[1]))} ${link(text, href)}` });
			return;
		}
		if (classes(node).includes("contact")) {
			flush();
			blocks.push({ list: true, text: `- ${link(squash(textOf(node)), node.attrs.href)}` });
			return;
		}
		if (node.tag === "a") {
			const text = squash(textOf(node));
			if (text) inline += link(text, node.attrs.href);
			return;
		}
		if (node.tag === "button") return;
		const block = BLOCK.has(node.tag);
		if (block) flush();
		node.children.forEach(walk);
		if (block) flush();
	};
	walk(main);
	flush();
	return blocks;
}

const find = (node: Node, test: (node: Node) => boolean): Node | undefined => {
	if (test(node)) return node;
	for (const child of node.children) {
		const found = typeof child === "string" ? undefined : find(child, test);
		if (found) return found;
	}
	return undefined;
};

const metaContent = (head: Node, name: string): string =>
	find(head, (node) => node.tag === "meta" && node.attrs.name === name)?.attrs.content ?? "";

export function toMarkdown(
	html: string,
	url: string,
): { description: string; markdown: string; title: string } {
	const document = parse(html);
	const main = find(document, (node) => node.tag === "main");
	const title = find(document, (node) => node.tag === "title");
	if (!main || !title)
		throw new Error(`${url} has no <main> or <title> to build its Markdown twin from`);
	const description = metaContent(document, "description");
	const blocks = toBlocks(main);
	const body = blocks
		.map(({ list, text }, i) =>
			i === 0 ? text : `${list && blocks[i - 1].list ? "\n" : "\n\n"}${text}`,
		)
		.join("");
	const head = [
		`---`,
		`title: ${squash(textOf(title))}`,
		`description: ${description}`,
		`url: ${url}`,
		`---`,
	];
	return { description, markdown: `${head.join("\n")}\n\n${body}\n`, title: squash(textOf(title)) };
}

// "/" is served by /index.md and "/work/" by /work.md, the URLs agents guess.
export const markdownPath = (pathname: string): string =>
	pathname === "/" ? "/index.md" : `${pathname.replace(/\/$/, "")}.md`;

const NOT_CONTENT = /http-equiv="refresh"|<meta[^>]*name="robots"[^>]*noindex/i;

export function markdownTwins(): AstroIntegration {
	let site = "";
	return {
		hooks: {
			"astro:build:done": async ({ dir, pages }) => {
				const entries: string[] = [];
				for (const { pathname } of pages) {
					const path = `/${pathname}`;
					if (/^\/(?:404|500)\/?$/.test(path)) continue;
					const htmlFile = new URL(
						`.${path.endsWith("/") ? `${path}index.html` : `${path}.html`}`,
						dir,
					);
					const html = await readFile(htmlFile, "utf8");
					if (NOT_CONTENT.test(html)) continue;
					const twin = markdownPath(path);
					if (!html.includes(`<link href="${twin}" rel="alternate" type="text/markdown">`)) {
						throw new Error(
							`${path} does not advertise its Markdown twin ${twin} with <link rel="alternate">`,
						);
					}
					const { description, markdown, title } = toMarkdown(html, new URL(path, site).href);
					await writeFile(new URL(`.${twin}`, dir), markdown);
					entries.push(`- [${title}](${new URL(twin, site).href}): ${description}`);
				}
				if (!entries.length) throw new Error("No content pages found for llms.txt");
				const llms = [
					`# ${siteConfig.author} (${siteConfig.handle})`,
					`> ${siteConfig.description}`,
					`## Pages\n\n${entries.join("\n")}`,
					"## Message Kes\n\n- [MCP server](https://kesku.me/mcp): Streamable HTTP. Call `send_message`, then wait for the `message.reply` event or call `check_replies`.",
				];
				await writeFile(new URL("./llms.txt", dir), `${llms.join("\n\n")}\n`);
			},
			"astro:config:done": ({ config }) => {
				if (!config.site) throw new Error("Markdown twins need `site` in astro.config.ts");
				site = config.site;
			},
		},
		name: "markdown-twins",
	};
}
