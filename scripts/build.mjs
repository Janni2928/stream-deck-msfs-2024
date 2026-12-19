// Baut das Plugin: Symbole erzeugen + Code bündeln.  Aufruf: npm run build
import { build } from "esbuild";
import { mkdirSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const out = join(root, "com.flightdeck.msfs.sdPlugin");

// ---------- Symbole ----------
const PLANE = "M21 16v-2l-8-5V3.5a1.5 1.5 0 0 0-3 0V9l-8 5v2l8-2.5V19l-2 1.5V22l3.5-1 3.5 1v-1.5L13 19v-5.5z";
const FONT = "Segoe UI, Arial, sans-serif";
const write = (rel, svg) => {
	const p = join(out, rel);
	mkdirSync(dirname(p), { recursive: true });
	writeFileSync(p, svg);
};
const listIcon = (inner) =>
	`<svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${inner}</svg>`;
const key = (inner) =>
	`<svg xmlns="http://www.w3.org/2000/svg" width="144" height="144" viewBox="0 0 144 144"><rect width="144" height="144" rx="18" fill="#12161d"/>${inner}</svg>`;
const txt = (x, y, size, s, fill = "#fff") =>
	`<text x="${x}" y="${y}" font-family="${FONT}" font-size="${size}" font-weight="800" fill="${fill}" text-anchor="middle">${s}</text>`;

write("imgs/category.svg", `<svg xmlns="http://www.w3.org/2000/svg" width="28" height="28" viewBox="0 0 24 24"><path fill="#fff" d="${PLANE}"/></svg>`);
write(
	"imgs/plugin.svg",
	`<svg xmlns="http://www.w3.org/2000/svg" width="256" height="256" viewBox="0 0 256 256"><rect width="256" height="256" rx="48" fill="#12161d"/><g transform="translate(40 28) scale(7.3)"><path fill="#2ee66b" d="${PLANE}"/></g></svg>`,
);
write("imgs/list/toggle.svg", listIcon(`<rect x="2" y="7" width="20" height="10" rx="5"/><circle cx="17" cy="12" r="3"/>`));
write("imgs/list/value.svg", listIcon(`<circle cx="12" cy="12" r="9"/><path d="M12 12l4-5"/><path d="M12 3v2M21 12h-2M3 12h2"/>`));
write("imgs/list/dial.svg", listIcon(`<circle cx="12" cy="12" r="7"/><path d="M12 5v4"/><path d="M4 4a11 11 0 0 0 0 16M20 4a11 11 0 0 1 0 16"/>`));
write("imgs/list/gear.svg", listIcon(`<circle cx="12" cy="17" r="4"/><path d="M12 2v11"/><path d="M6 5h12"/>`));
write("imgs/list/flaps.svg", listIcon(`<path d="M2 10h14l6 2"/><path d="M14 12l6 6"/>`));

write("imgs/keys/toggle.svg", key(txt(72, 78, 44, "AP") + `<rect x="30" y="104" width="84" height="16" rx="8" fill="#3a4150"/>`));
write("imgs/keys/value.svg", key(txt(72, 34, 22, "HDG", "#7d8696") + txt(72, 88, 40, "270°") + txt(72, 126, 20, "HDG", "#ffb020")));
write(
	"imgs/keys/gear.svg",
	key(txt(72, 32, 22, "GEAR") + `<circle cx="72" cy="52" r="10" fill="#2ee66b"/><circle cx="46" cy="70" r="10" fill="#2ee66b"/><circle cx="98" cy="70" r="10" fill="#2ee66b"/>` + txt(72, 100, 20, "DOWN", "#2ee66b")),
);
write("imgs/keys/flaps.svg", key(txt(72, 34, 22, "FLAPS") + txt(72, 82, 36, "UP") + `<path d="M56 104 L88 104 L72 124 Z" fill="#ffb020"/>`));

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
