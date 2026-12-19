/** Zeichnet die Tasten- und Drehregler-Bilder als SVG (Cockpit-Stil, mit Live-Werten). */
import { icon, PLANE } from "./icons";

const FONT = "Segoe UI, Arial, Helvetica, sans-serif";
const ON = "#33f07a";
const ON_DARK = "#0b2a17";
const AMBER = "#ffb52e";
const RED = "#ff5252";
const TEXT = "#f4f6fa";
const SOFT = "#a3acbb";
const DIM = "#5d6675";
const OFF_BAR = "#262d38";

const esc = (s: string): string =>
	s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

export const toDataUri = (svg: string): string =>
	`data:image/svg+xml;base64,${Buffer.from(svg, "utf8").toString("base64")}`;

/** Passt die Schriftgröße grob an die Textlänge an, damit nichts abgeschnitten wird. */
function fit(text: string, max: number, width: number): number {
	const est = text.length * 0.62;
	return Math.max(12, Math.min(max, Math.floor(width / Math.max(est, 1))));
}

const text = (x: number, y: number, size: number, s: string, fill: string, anchor = "middle", weight = 800): string =>
	`<text x="${x}" y="${y}" font-family="${FONT}" font-size="${size}" font-weight="${weight}" fill="${fill}" text-anchor="${anchor}">${esc(s)}</text>`;

/** Gemeinsame Defs: Hintergrundverlauf, Glanz, Leuchten. */
const DEFS =
	`<defs>` +
	`<linearGradient id="bg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#252c38"/><stop offset="1" stop-color="#0f1319"/></linearGradient>` +
	`<linearGradient id="lamp" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#7dffab"/><stop offset=".5" stop-color="${ON}"/><stop offset="1" stop-color="#1fb85a"/></linearGradient>` +
	`<filter id="glow" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="5"/></filter>` +
	`</defs>`;

function keyFrame(inner: string, accent?: string): string {
	return toDataUri(
		`<svg xmlns="http://www.w3.org/2000/svg" width="144" height="144" viewBox="0 0 144 144">` +
			DEFS +
			`<rect width="144" height="144" rx="20" fill="url(#bg)"/>` +
			`<rect x="1.5" y="1.5" width="141" height="141" rx="19" fill="none" stroke="#ffffff" stroke-opacity=".07" stroke-width="2"/>` +
			(accent
				? `<rect x="3" y="3" width="138" height="138" rx="18" fill="none" stroke="${accent}" stroke-opacity=".75" stroke-width="3"/>`
				: "") +
			inner +
			`</svg>`,
	);
}

/** Leuchtbalken wie bei einem echten Autopilot-Knopf. */
function annunciator(x: number, y: number, w: number, h: number, on: boolean): string {
	if (!on) {
		return (
			`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${h / 2}" fill="${OFF_BAR}"/>` +
			`<rect x="${x + 2}" y="${y + 2}" width="${w - 4}" height="${h / 2 - 2}" rx="${h / 4}" fill="#ffffff" fill-opacity=".04"/>`
		);
	}
	return (
		`<rect x="${x - 2}" y="${y - 2}" width="${w + 4}" height="${h + 4}" rx="${h / 2 + 2}" fill="${ON}" opacity=".55" filter="url(#glow)"/>` +
		`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${h / 2}" fill="url(#lamp)"/>` +
		`<rect x="${x + 6}" y="${y + 2}" width="${w - 12}" height="${h / 3}" rx="${h / 6}" fill="#ffffff" fill-opacity=".45"/>`
	);
}

/** Kleine Plakette unten (z. B. "▲ +100"). */
function chip(label: string, color: string, y = 104): string {
	const w = Math.min(124, label.length * 11 + 26);
	return (
		`<rect x="${72 - w / 2}" y="${y}" width="${w}" height="26" rx="13" fill="${color}" fill-opacity=".14" stroke="${color}" stroke-opacity=".45" stroke-width="1.5"/>` +
		text(72, y + 19, 17, label, color)
	);
}

function noSim(y = 112): string {
	return chip("KEIN SIM", RED, y - 8);
}

/** Ein/Aus-Taste (AP, HDG, Licht ...). */
export function toggleKey(iconName: string, label: string, on: boolean, connected: boolean): string {
	const lit = connected && on;
	const size = fit(label, 32, 120);
	return keyFrame(
		icon(iconName, 46, 10, 52, lit ? ON : connected ? SOFT : DIM, 2.3) +
			text(72, 92, size, label, connected ? TEXT : DIM) +
			(connected ? annunciator(30, 108, 84, 16, on) : noSim(116)),
		lit ? ON : undefined,
	);
}

/** Wert-Taste (HDG 270°, ALT 5000 ...). */
export function valueKey(
	iconName: string,
	label: string,
	value: string,
	hint: string,
	hintColor: "amber" | "on" | "off",
	active: boolean,
	connected: boolean,
): string {
	const size = fit(value, 38, 128);
	const headColor = connected ? (active ? ON : SOFT) : DIM;
	const hc = hintColor === "on" ? ON : hintColor === "off" ? SOFT : AMBER;
	return keyFrame(
		icon(iconName, 14, 12, 24, headColor, 2.2) +
			text(44, 31, 20, label, headColor, "start") +
			(connected
				? active
					? `<circle cx="124" cy="24" r="9" fill="${ON}" opacity=".6" filter="url(#glow)"/><circle cx="124" cy="24" r="6" fill="url(#lamp)"/>`
					: `<circle cx="124" cy="24" r="6" fill="${OFF_BAR}" stroke="#ffffff" stroke-opacity=".08"/>`
				: "") +
			text(72, 82, size, connected ? value : "---", connected ? TEXT : DIM) +
			(connected ? chip(hint, hc) : noSim()),
	);
}

/** Fahrwerk: drei Räder wie die Lampen im Cockpit. */
export function gearKey(handleDown: boolean, pct: number, retractable: boolean, hint: string, connected: boolean): string {
	const header = (c: string): string => icon("gear", 14, 12, 24, c, 2.2) + text(44, 31, 20, "GEAR", c, "start");
	if (!connected) return keyFrame(header(DIM) + noSim());
	if (!retractable) {
		return keyFrame(header(SOFT) + text(72, 84, 26, "STARR", SOFT) + chip("FEST", SOFT));
	}
	const down = pct >= 99.5;
	const up = pct <= 0.5;
	const color = down ? ON : up ? DIM : RED;
	const wheel = (cx: number, cy: number): string =>
		(down || !up ? `<circle cx="${cx}" cy="${cy}" r="13" fill="${color}" opacity=".45" filter="url(#glow)"/>` : "") +
		`<circle cx="${cx}" cy="${cy}" r="10" fill="none" stroke="${color}" stroke-width="5"/>` +
		`<circle cx="${cx}" cy="${cy}" r="3" fill="${color}"/>`;
	const status = down ? "DOWN" : up ? "UP" : "TRANSIT";
	const lever = handleDown ? "▼" : "▲";
	return keyFrame(
		header(down ? ON : SOFT) +
			wheel(72, 56) +
			wheel(42, 74) +
			wheel(102, 74) +
			chip(`${lever} ${hint || status}`, down ? ON : up ? SOFT : AMBER),
		down || up ? undefined : AMBER,
	);
}

/** Klappen-Taste mit Flügelprofil, die Klappe dreht sich mit. */
export function flapsKey(index: number, count: number, dir: "up" | "down", connected: boolean): string {
	const c = connected ? SOFT : DIM;
	const frac = connected && count > 0 ? Math.min(1, Math.max(0, index / count)) : 0;
	const angle = Math.round(frac * 40);
	const pos = connected ? (index <= 0 ? "UP" : `${Math.round(index)}/${Math.round(count)}`) : "---";
	const wing =
		`<path d="M18 70 C 26 54, 64 50, 100 62 L100 72 Z" fill="${connected ? "#4b5566" : "#2c323c"}" stroke="${c}" stroke-width="2" stroke-linejoin="round"/>` +
		`<g transform="rotate(${angle} 100 67)"><path d="M101 62.5 L128 66 L128 68 L101 71.5 Z" fill="${frac > 0 ? AMBER : c}"/></g>`;
	return keyFrame(
		icon("flaps", 14, 12, 24, c, 2.2) +
			text(44, 31, 20, "FLAPS", c, "start") +
			wing +
			text(72, 98, 24, pos, connected ? TEXT : DIM) +
			(connected ? chip(dir === "down" ? "▼ RUNTER" : "▲ HOCH", AMBER, 108) : noSim(118)),
	);
}

/** Touch-Strip-Bild für Stream Deck + (200x100). */
export function dialCanvas(
	iconName: string,
	label: string,
	value: string,
	active: boolean,
	activeLabel: string,
	connected: boolean,
): string {
	const size = fit(value, 42, 186);
	const pillW = activeLabel.length * 11 + 18;
	return toDataUri(
		`<svg xmlns="http://www.w3.org/2000/svg" width="200" height="100" viewBox="0 0 200 100">` +
			DEFS +
			`<rect width="200" height="100" fill="url(#bg)"/>` +
			icon(iconName, 10, 8, 22, connected ? (active ? ON : SOFT) : DIM, 2.2) +
			text(38, 26, 19, label, connected ? TEXT : DIM, "start") +
			(connected
				? (active
						? `<rect x="${192 - pillW}" y="8" width="${pillW}" height="22" rx="11" fill="${ON}" opacity=".5" filter="url(#glow)"/>` +
							`<rect x="${192 - pillW}" y="8" width="${pillW}" height="22" rx="11" fill="url(#lamp)"/>`
						: `<rect x="${192 - pillW}" y="8" width="${pillW}" height="22" rx="11" fill="${OFF_BAR}"/>`) +
					text(192 - pillW / 2, 24, 14, activeLabel, active ? ON_DARK : DIM) +
					text(100, 70 + size * 0.22, size, value, TEXT)
				: text(100, 76, 22, "KEIN SIM", RED)) +
			`</svg>`,
	);
}

// ---------------------------------------------------------------------------
// Statische Bilder (werden beim Bauen als Dateien geschrieben)
// ---------------------------------------------------------------------------

const fromUri = (uri: string): string => Buffer.from(uri.split(",")[1], "base64").toString("utf8");

/** Liefert alle statischen Bilder: Pfad -> SVG-Text. */
export function staticImages(): Record<string, string> {
	const list = (name: string): string =>
		`<svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 20 20">${icon(name, 0, 0, 20, "#ffffff", 2)}</svg>`;
	return {
		"imgs/category.svg": `<svg xmlns="http://www.w3.org/2000/svg" width="28" height="28" viewBox="0 0 24 24"><path fill="#ffffff" d="${PLANE}"/></svg>`,
		"imgs/plugin.svg":
			`<svg xmlns="http://www.w3.org/2000/svg" width="256" height="256" viewBox="0 0 256 256">` +
			`<defs><linearGradient id="b" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#2a3342"/><stop offset="1" stop-color="#0e1218"/></linearGradient>` +
			`<linearGradient id="g" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#7dffab"/><stop offset="1" stop-color="#1fb85a"/></linearGradient></defs>` +
			`<rect width="256" height="256" rx="56" fill="url(#b)"/>` +
			`<circle cx="128" cy="128" r="92" fill="none" stroke="#ffffff" stroke-opacity=".12" stroke-width="6"/>` +
			`<path d="M36 128h40M180 128h40" stroke="#ffb52e" stroke-width="8" stroke-linecap="round"/>` +
			`<g transform="translate(56 50) scale(6)"><path d="${PLANE}" fill="url(#g)"/></g>` +
			`<rect x="78" y="214" width="100" height="14" rx="7" fill="url(#g)"/>` +
			`</svg>`,
		"imgs/list/toggle.svg": list("ap"),
		"imgs/list/value.svg": list("hdg"),
		"imgs/list/dial.svg": list("dial"),
		"imgs/list/gear.svg": list("gear"),
		"imgs/list/flaps.svg": list("flaps"),
		"imgs/keys/toggle.svg": fromUri(toggleKey("ap", "AP", false, true)),
		"imgs/keys/value.svg": fromUri(valueKey("hdg", "HDG", "270°", "HDG AUS", "off", false, true)),
		"imgs/keys/gear.svg": fromUri(gearKey(true, 100, true, "", true)),
		"imgs/keys/flaps.svg": fromUri(flapsKey(0, 4, "down", true)),
	};
}
