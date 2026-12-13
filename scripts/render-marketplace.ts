// Generates Elgato Marketplace media (app icon 288x288, thumbnail and gallery
// images 1920x960) from the shared SVG sources. Run from the repo root with:
// node scripts/render-marketplace.ts
import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";
import sharp from "sharp";

import { GRADIENT, KEY_BG, KEY_COLORS, WHITE, glyphs, pluginIconSvg } from "./icons.ts";

const OUT_DIR = "assets/marketplace";

const W = 1920;
const H = 960;
const BG = "#14151B";
const CARD = "#1E1F28";
const TEXT = "#FFFFFF";
const MUTED = "#9DA1B0";
const ACCENT = "#5EEAD4";
const FONT = "Helvetica Neue, Helvetica, Arial, sans-serif";
const MONO = "Menlo, Monaco, Courier New, monospace";

/** A Stream Deck key tile at (x, y), rendered from a glyph. */
const tile = (name: string, x: number, y: number, size: number) => `
	<g transform="translate(${x},${y}) scale(${size / 72})">
		<rect width="72" height="72" rx="12" fill="${KEY_BG}"/>
		<g transform="translate(16,16) scale(2)">${glyphs[name](KEY_COLORS)}</g>
	</g>`;

const text = (x: number, y: number, size: number, fill: string, content: string, opts = "") =>
	`<text x="${x}" y="${y}" font-family="${FONT}" font-size="${size}" fill="${fill}" ${opts}>${content}</text>`;

const page = (body: string) =>
	`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}">
	<defs>${GRADIENT}
		<radialGradient id="glow" cx="0.5" cy="0.5" r="0.5">
			<stop offset="0" stop-color="#5B5FE9" stop-opacity="0.25"/>
			<stop offset="1" stop-color="#5B5FE9" stop-opacity="0"/>
		</radialGradient>
	</defs>
	<rect width="${W}" height="${H}" fill="${BG}"/>
	${body}
</svg>`;

const thumbnailSvg = () => {
	const grid: string[] = [];
	const names = [
		["left-half", "right-half", "top-half"],
		["first-third", "maximize", "clipboard-history"],
		["top-left-quarter", "next-display", "confetti"],
	];
	const size = 180;
	const gap = 28;
	const startX = 1160;
	const startY = (H - (3 * size + 2 * gap)) / 2;
	names.forEach((row, r) => {
		row.forEach((name, c) => {
			grid.push(tile(name, startX + c * (size + gap), startY + r * (size + gap), size));
		});
	});
	return page(`
	<circle cx="1460" cy="480" r="620" fill="url(#glow)"/>
	<g transform="translate(140,250) scale(0.703125)">
		<rect x="8" y="8" width="240" height="240" rx="52" fill="url(#bg)"/>
		<g transform="translate(58,58) scale(7)">${glyphs.run(WHITE)}</g>
	</g>
	${text(140, 560, 92, TEXT, "Deeplink Launcher", 'font-weight="700"')}
	${text(140, 668, 92, ACCENT, "for Raycast", 'font-weight="700"')}
	${text(140, 752, 40, MUTED, "Run Raycast commands from your Stream Deck.")}
	${grid.join("")}`);
};

const gallery1Svg = () => {
	const names = Object.keys(glyphs);
	const size = 140;
	const gap = 24;
	const cols = 10;
	const startX = (W - (cols * size + (cols - 1) * gap)) / 2;
	const startY = 310;
	const grid = names
		.slice(0, 30)
		.map((name, i) =>
			tile(name, startX + (i % cols) * (size + gap), startY + Math.floor(i / cols) * (size + gap), size),
		);
	return page(`
	${text(W / 2, 150, 72, TEXT, "29 ready-made keys", 'font-weight="700" text-anchor="middle"')}
	${text(W / 2, 220, 38, MUTED, "Window management · Clipboard History · Confetti — plus a key for any deeplink", 'text-anchor="middle"')}
	${grid.join("")}`);
};

const gallery2Svg = () => {
	const cardW = 520;
	const gap = 40;
	const startX = (W - (3 * cardW + 2 * gap)) / 2;
	const cardY = 280;
	const cardH = 400;
	const steps = [
		["1", "Copy a deeplink", "In Raycast: select a command,", "press ⌘K, choose “Copy Deeplink”"],
		["2", "Paste it on a key", "Use the “Run Raycast Command”", "action — or pick a template"],
		["3", "Press", "Set launch type, JSON arguments", "and fallback text per key"],
	];
	const cards = steps
		.map(([n, title, l1, l2], i) => {
			const x = startX + i * (cardW + gap);
			return `
	<rect x="${x}" y="${cardY}" width="${cardW}" height="${cardH}" rx="24" fill="${CARD}"/>
	${text(x + 48, cardY + 128, 88, ACCENT, n, 'font-weight="700"')}
	${text(x + 48, cardY + 208, 44, TEXT, title, 'font-weight="700"')}
	${text(x + 48, cardY + 272, 30, MUTED, l1)}
	${text(x + 48, cardY + 316, 30, MUTED, l2)}`;
		})
		.join("");
	const pillW = 1240;
	return page(`
	${text(W / 2, 170, 72, TEXT, "Run any Raycast command", 'font-weight="700" text-anchor="middle"')}
	${cards}
	<rect x="${(W - pillW) / 2}" y="776" width="${pillW}" height="84" rx="42" fill="${CARD}"/>
	<text x="${W / 2}" y="830" font-family="${MONO}" font-size="32" fill="${ACCENT}" text-anchor="middle">raycast://extensions/raycast/window-management/left-half</text>`);
};

const gallery3Svg = () => {
	const names: [string, string][] = [
		["left-half", "Left Half"],
		["first-third", "First Third"],
		["top-left-quarter", "Top Left Quarter"],
		["almost-maximize", "Almost Maximize"],
		["maximize-width", "Maximize Width"],
		["next-display", "Next Display"],
	];
	const size = 220;
	const gap = 32;
	const startX = (W - (names.length * size + (names.length - 1) * gap)) / 2;
	const y = 380;
	const tiles = names
		.map(([name, label], i) => {
			const x = startX + i * (size + gap);
			return `${tile(name, x, y, size)}
	${text(x + size / 2, y + size + 56, 28, MUTED, label, 'text-anchor="middle"')}`;
		})
		.join("");
	return page(`
	${text(W / 2, 170, 72, TEXT, "Fine-grained window control", 'font-weight="700" text-anchor="middle"')}
	${text(W / 2, 240, 38, MUTED, "Halves, thirds, quarters, displays — runs in the background, so your window keeps focus", 'text-anchor="middle"')}
	${tiles}`);
};

async function render(svg: string, width: number, height: number, name: string): Promise<void> {
	await mkdir(OUT_DIR, { recursive: true });
	await writeFile(path.join(OUT_DIR, `${name}.svg`), `${svg}\n`);
	await sharp(Buffer.from(svg), { density: 300 }).resize(width, height).png().toFile(path.join(OUT_DIR, `${name}.png`));
}

await Promise.all([
	render(pluginIconSvg(), 288, 288, "app-icon"),
	render(thumbnailSvg(), W, H, "thumbnail"),
	render(gallery1Svg(), W, H, "gallery-1-presets"),
	render(gallery2Svg(), W, H, "gallery-2-any-command"),
	render(gallery3Svg(), W, H, "gallery-3-window-control"),
]);
console.log("Rendered marketplace media.");
