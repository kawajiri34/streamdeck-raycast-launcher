// Generates every plugin image from inline SVG sources. Run from the repo
// root with: node scripts/render-icons.ts
// SVG sources are also written to assets/icons/ as the record of authorship.
import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";
import sharp from "sharp";

const PLUGIN_DIR = "io.github.kawajiri34.raycast-launcher.sdPlugin";
const ASSETS_DIR = "assets/icons";

type Colors = {
	/** Outline strokes and text-like details. */
	line: string;
	/** Filled shapes; white in monochrome contexts. */
	accent: string;
};

const WHITE: Colors = { line: "#FFFFFF", accent: "#FFFFFF" };
const KEY_COLORS: Colors = { line: "#FFFFFF", accent: "#5EEAD4" };
const KEY_BG = "#262730";

const stroke = (c: string, w = 1.5) =>
	`fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"`;

const frame = (c: Colors) => `<rect x="3" y="4.5" width="14" height="11" rx="2" ${stroke(c.line)}/>`;

/** A filled region inside the frame (inner area: x 4.75-15.25, y 6.25-13.75). */
const region = (c: Colors, x: number, y: number, w: number, h: number) =>
	`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="0.75" fill="${c.accent}"/>`;

/** An accent arrow inside the frame, for the move commands. */
const arrow = (c: Colors, line: string, head: string) =>
	`<path d="${line}" ${stroke(c.accent, 1.6)}/><path d="${head}" ${stroke(c.accent, 1.6)}/>`;

// Each glyph is drawn in a 20x20 viewBox.
const glyphs: Record<string, (c: Colors) => string> = {
	run: (c) => `
		<path d="M9 4.1 H6.1 Q3.9 4.1 3.9 6.3 V13.9 Q3.9 16.1 6.1 16.1 H13.7 Q15.9 16.1 15.9 13.9 V11" ${stroke(c.line, 1.6)}/>
		<path d="M12.2 3.9 H16.1 V7.8" ${stroke(c.accent, 1.6)}/>
		<path d="M16.1 3.9 L10.6 9.4" ${stroke(c.accent, 1.6)}/>`,
	"left-half": (c) => `${frame(c)}
		<rect x="4.75" y="6.25" width="5.25" height="7.5" rx="0.75" fill="${c.accent}"/>`,
	"right-half": (c) => `${frame(c)}
		<rect x="10" y="6.25" width="5.25" height="7.5" rx="0.75" fill="${c.accent}"/>`,
	"top-half": (c) => `${frame(c)}
		<rect x="4.75" y="6.25" width="10.5" height="3.75" rx="0.75" fill="${c.accent}"/>`,
	"bottom-half": (c) => `${frame(c)}
		<rect x="4.75" y="10" width="10.5" height="3.75" rx="0.75" fill="${c.accent}"/>`,
	"first-third": (c) => `${frame(c)}${region(c, 4.75, 6.25, 3.5, 7.5)}`,
	"center-third": (c) => `${frame(c)}${region(c, 8.25, 6.25, 3.5, 7.5)}`,
	"last-third": (c) => `${frame(c)}${region(c, 11.75, 6.25, 3.5, 7.5)}`,
	"first-two-thirds": (c) => `${frame(c)}${region(c, 4.75, 6.25, 7, 7.5)}`,
	"last-two-thirds": (c) => `${frame(c)}${region(c, 8.25, 6.25, 7, 7.5)}`,
	"top-left-quarter": (c) => `${frame(c)}${region(c, 4.75, 6.25, 5.25, 3.75)}`,
	"top-right-quarter": (c) => `${frame(c)}${region(c, 10, 6.25, 5.25, 3.75)}`,
	"bottom-left-quarter": (c) => `${frame(c)}${region(c, 4.75, 10, 5.25, 3.75)}`,
	"bottom-right-quarter": (c) => `${frame(c)}${region(c, 10, 10, 5.25, 3.75)}`,
	maximize: (c) => `${frame(c)}
		<rect x="4.75" y="6.25" width="10.5" height="7.5" rx="1" fill="${c.accent}"/>`,
	"almost-maximize": (c) => `${frame(c)}${region(c, 5.6, 7.1, 8.8, 5.8)}`,
	"maximize-height": (c) => `${frame(c)}
		<path d="M10 6.9 V13.1" ${stroke(c.accent, 1.6)}/>
		<path d="M8.1 8.8 L10 6.9 L11.9 8.8" ${stroke(c.accent, 1.6)}/>
		<path d="M8.1 11.2 L10 13.1 L11.9 11.2" ${stroke(c.accent, 1.6)}/>`,
	"maximize-width": (c) => `${frame(c)}
		<path d="M6.9 10 H13.1" ${stroke(c.accent, 1.6)}/>
		<path d="M8.8 8.1 L6.9 10 L8.8 11.9" ${stroke(c.accent, 1.6)}/>
		<path d="M11.2 8.1 L13.1 10 L11.2 11.9" ${stroke(c.accent, 1.6)}/>`,
	"reasonable-size": (c) => `${frame(c)}${region(c, 6.4, 7.5, 7.2, 5)}`,
	"move-up": (c) => `${frame(c)}${arrow(c, "M10 13.2 V7.2", "M7.8 9.4 L10 7.2 L12.2 9.4")}`,
	"move-down": (c) => `${frame(c)}${arrow(c, "M10 6.8 V12.8", "M7.8 10.6 L10 12.8 L12.2 10.6")}`,
	"move-left": (c) => `${frame(c)}${arrow(c, "M13.2 10 H7.2", "M9.4 7.8 L7.2 10 L9.4 12.2")}`,
	"move-right": (c) => `${frame(c)}${arrow(c, "M6.8 10 H12.8", "M10.6 7.8 L12.8 10 L10.6 12.2")}`,
	"previous-display": (c) => `
		<rect x="2.5" y="6.4" width="6" height="7.2" rx="1.2" fill="${c.accent}"/>
		<rect x="11.5" y="6.4" width="6" height="7.2" rx="1.2" ${stroke(c.line)}/>
		<path d="M11 10 H9.4" ${stroke(c.line, 1.4)}/>
		<path d="M10.2 9.2 L9.4 10 L10.2 10.8" ${stroke(c.line, 1.4)}/>`,
	"next-display": (c) => `
		<rect x="2.5" y="6.4" width="6" height="7.2" rx="1.2" ${stroke(c.line)}/>
		<rect x="11.5" y="6.4" width="6" height="7.2" rx="1.2" fill="${c.accent}"/>
		<path d="M9 10 H10.6" ${stroke(c.line, 1.4)}/>
		<path d="M9.8 9.2 L10.6 10 L9.8 10.8" ${stroke(c.line, 1.4)}/>`,
	"toggle-fullscreen": (c) => `
		<path d="M12 4.5 H15.5 V8" ${stroke(c.line, 1.6)}/>
		<path d="M15.1 4.9 L11.6 8.4" ${stroke(c.accent, 1.6)}/>
		<path d="M8 15.5 H4.5 V12" ${stroke(c.line, 1.6)}/>
		<path d="M4.9 15.1 L8.4 11.6" ${stroke(c.accent, 1.6)}/>`,
	center: (c) => `${frame(c)}
		<rect x="7.25" y="8.25" width="5.5" height="3.5" rx="0.75" fill="${c.accent}"/>`,
	restore: (c) => `
		<path d="M10 4.6 A5.4 5.4 0 1 0 15.4 10" ${stroke(c.line, 1.6)}/>
		<path d="M10.2 1.8 L7.4 4.6 L10.2 7.4" ${stroke(c.accent, 1.6)}/>`,
	"clipboard-history": (c) => `
		<rect x="4.8" y="4" width="10.4" height="13" rx="1.6" ${stroke(c.line)}/>
		<rect x="7.4" y="2.6" width="5.2" height="2.8" rx="1" fill="${c.accent}"/>
		<path d="M7.5 9.6 H12.5" ${stroke(c.line)}/>
		<path d="M7.5 12.4 H10.9" ${stroke(c.line)}/>`,
	confetti: (c) => `
		<path d="M4 16.2 L7.6 8.2 L11.8 12.4 Z" fill="${c.accent}"/>
		<path d="M9.2 9.8 L13.4 5.6" ${stroke(c.line, 1.4)}/>
		<circle cx="15.2" cy="4.4" r="1.1" fill="${c.line}"/>
		<circle cx="16.2" cy="9.2" r="1" fill="${c.line}"/>
		<circle cx="12.6" cy="3" r="0.9" fill="${c.line}"/>`,
};

const svgDoc = (viewBox: number, body: string) =>
	`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${viewBox} ${viewBox}">${body}</svg>`;

const actionIconSvg = (name: string) => svgDoc(20, glyphs[name](WHITE));

const keySvg = (name: string) =>
	svgDoc(
		72,
		`<rect width="72" height="72" rx="12" fill="${KEY_BG}"/>
		<g transform="translate(16,16) scale(2)">${glyphs[name](KEY_COLORS)}</g>`,
	);

const categorySvg = () => svgDoc(28, `<g transform="translate(4,4)">${glyphs.run(WHITE)}</g>`);

const pluginIconSvg = () =>
	svgDoc(
		256,
		`<defs>
			<linearGradient id="bg" x1="0" y1="0" x2="1" y2="1">
				<stop offset="0" stop-color="#5B5FE9"/>
				<stop offset="1" stop-color="#8B4FE0"/>
			</linearGradient>
		</defs>
		<rect x="8" y="8" width="240" height="240" rx="52" fill="url(#bg)"/>
		<g transform="translate(58,58) scale(7)">${glyphs.run(WHITE)}</g>`,
	);

async function render(svg: string, size: number, outPng: string): Promise<void> {
	await mkdir(path.dirname(outPng), { recursive: true });
	await sharp(Buffer.from(svg), { density: 1200 }).resize(size, size).png().toFile(outPng);
}

async function saveSvg(svg: string, name: string): Promise<void> {
	await mkdir(ASSETS_DIR, { recursive: true });
	await writeFile(path.join(ASSETS_DIR, `${name}.svg`), `${svg}\n`);
}

const jobs: Promise<void>[] = [];

for (const name of Object.keys(glyphs)) {
	const dir = path.join(PLUGIN_DIR, "imgs", "actions", name);
	jobs.push(
		saveSvg(actionIconSvg(name), `action-${name}`),
		saveSvg(keySvg(name), `key-${name}`),
		render(actionIconSvg(name), 20, path.join(dir, "icon.png")),
		render(actionIconSvg(name), 40, path.join(dir, "icon@2x.png")),
		render(keySvg(name), 72, path.join(dir, "key.png")),
		render(keySvg(name), 144, path.join(dir, "key@2x.png")),
	);
}

jobs.push(
	saveSvg(categorySvg(), "category-icon"),
	saveSvg(pluginIconSvg(), "plugin-icon"),
	render(categorySvg(), 28, path.join(PLUGIN_DIR, "imgs", "plugin", "category-icon.png")),
	render(categorySvg(), 56, path.join(PLUGIN_DIR, "imgs", "plugin", "category-icon@2x.png")),
	render(pluginIconSvg(), 256, path.join(PLUGIN_DIR, "imgs", "plugin", "marketplace.png")),
	render(pluginIconSvg(), 512, path.join(PLUGIN_DIR, "imgs", "plugin", "marketplace@2x.png")),
);

await Promise.all(jobs);
console.log(`Rendered ${jobs.length} files.`);
