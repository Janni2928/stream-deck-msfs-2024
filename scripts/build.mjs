// Baut das Plugin: Symbole erzeugen + Code bündeln.  Aufruf: npm run build
import { build } from "esbuild";
import { mkdirSync, rmSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const out = join(root, "com.flightdeck.msfs.sdPlugin");

// ---------- Symbole (aus src/render.ts, damit alles gleich aussieht) ----------
const tmp = join(root, "node_modules", ".cache", "stream-deck-msfs-2024-static.mjs");
await build({
	entryPoints: [join(root, "src/render.ts")],
	outfile: tmp,
	bundle: true,
	platform: "node",
	format: "esm",
	logLevel: "warning",
});
const { staticImages } = await import(pathToFileURL(tmp).href + `?t=${Date.now()}`);
for (const [rel, svg] of Object.entries(staticImages())) {
	const p = join(out, rel);
	mkdirSync(dirname(p), { recursive: true });
	writeFileSync(p, svg);
}
rmSync(tmp, { force: true });

// ---------- Code ----------
await build({
	entryPoints: [join(root, "src/plugin.ts")],
	outfile: join(out, "bin/plugin.js"),
	bundle: true,
	platform: "node",
	format: "esm",
	target: "node24",
	sourcemap: true,
	// node-simconnect ist CommonJS und nutzt require() für Node-Module
	banner: { js: `import { createRequire as __cr } from "node:module"; const require = __cr(import.meta.url);` },
	logLevel: "info",
});
writeFileSync(join(out, "bin/package.json"), `{ "type": "module" }\n`);
console.log("Fertig:", out);
