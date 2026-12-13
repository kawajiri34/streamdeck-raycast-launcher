// Generates every plugin image from the shared SVG sources in icons.ts. Run
// from the repo root with: node scripts/render-icons.ts
// SVG sources are also written to assets/icons/ as the record of authorship.
import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";
import sharp from "sharp";

import { actionIconSvg, categorySvg, glyphs, keySvg, pluginIconSvg } from "./icons.ts";

const PLUGIN_DIR = "io.github.kawajiri34.raycast-launcher.sdPlugin";
const ASSETS_DIR = "assets/icons";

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
