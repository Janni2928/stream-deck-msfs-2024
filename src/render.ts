/** Zeichnet die Tasten- und Drehregler-Bilder als SVG (Cockpit-Stil, mit Live-Werten). */
import { icon, PLANE } from "./icons";

const FONT = "Segoe UI, Arial, Helvetica, sans-serif";
const GREEN = "#33f07a";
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

/** Mischt eine Hex-Farbe mit Weiß (t>0) oder Schwarz (t<0). */
function shade(hex: string, t: number): string {
	const n = parseInt(hex.slice(1), 16);
	const mix = (c: number): number => Math.round(t >= 0 ? c + (255 - c) * t : c * (1 + t));
	const r = mix((n >> 16) & 255);
	const g = mix((n >> 8) & 255);
	const b = mix(n & 255);
	return `#${((r << 16) | (g << 8) | b).toString(16).padStart(6, "0")}`;
}

/** Passt die Schriftgröße grob an die Textlänge an, damit nichts abgeschnitten wird. */
function fit(text: string, max: number, width: number): number {
	const est = text.length * 0.62;
	return Math.max(12, Math.min(max, Math.floor(width / Math.max(est, 1))));
}

const text = (x: number, y: number, size: number, s: string, fill: string, anchor = "middle", weight = 800): string =>
	`<text x="${x}" y="${y}" font-family="${FONT}" font-size="${size}" font-weight="${weight}" fill="${fill}" text-anchor="${anchor}">${esc(s)}</text>`;

/** Defs: Hintergrund, Leuchtverlauf und Schein in der Farbe der Taste. */
function defs(color: string): string {
	return (
		`<defs>` +
		`<linearGradient id="bg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#262e3b"/><stop offset="1" stop-color="#0d1117"/></linearGradient>` +
		`<linearGradient id="lamp" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${shade(color, 0.55)}"/><stop offset=".5" stop-color="${color}"/><stop offset="1" stop-color="${shade(color, -0.3)}"/></linearGradient>` +
		`<radialGradient id="halo" cx=".5" cy=".32" r=".55"><stop offset="0" stop-color="${color}" stop-opacity=".32"/><stop offset="1" stop-color="${color}" stop-opacity="0"/></radialGradient>` +
		`<linearGradient id="gloss" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffffff" stop-opacity=".07"/><stop offset="1" stop-color="#ffffff" stop-opacity="0"/></linearGradient>` +
		`<filter id="glow" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="5"/></filter>` +
		`</defs>`
	);
}

/**
 * Rahmen jeder Taste: Verlauf, Glanzkante, farbige Bereichsmarke oben.
 * `lit` = Funktion ist an -> farbiger Schein + Rand.
 */
function keyFrame(inner: string, color: string, lit = false, accent?: string): string {
	return toDataUri(
		`<svg xmlns="http://www.w3.org/2000/svg" width="144" height="144" viewBox="0 0 144 144">` +
			defs(color) +
			`<rect width="144" height="144" rx="22" fill="url(#bg)"/>` +
			(lit ? `<rect width="144" height="144" rx="22" fill="url(#halo)"/>` : "") +
			`<rect x="2" y="2" width="140" height="70" rx="20" fill="url(#gloss)"/>` +
			`<rect x="1.5" y="1.5" width="141" height="141" rx="21" fill="none" stroke="#ffffff" stroke-opacity=".08" stroke-width="2"/>` +
			`<rect x="60" y="5" width="24" height="3.5" rx="1.75" fill="${color}" fill-opacity="${lit ? 0.95 : 0.55}"/>` +
			(lit || accent
				? `<rect x="3" y="3" width="138" height="138" rx="19" fill="none" stroke="${accent ?? color}" stroke-opacity=".8" stroke-width="3"/>`
				: "") +
			inner +
			`</svg>`,
	);
}

/** Leuchtbalken wie bei einem echten Autopilot-Knopf. */
function annunciator(x: number, y: number, w: number, h: number, on: boolean, color: string): string {
	if (!on) {
		return (
			`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${h / 2}" fill="${OFF_BAR}"/>` +
			`<rect x="${x + 2}" y="${y + 2}" width="${w - 4}" height="${h / 2 - 2}" rx="${h / 4}" fill="#ffffff" fill-opacity=".04"/>`
		);
	}
	return (
		`<rect x="${x - 2}" y="${y - 2}" width="${w + 4}" height="${h + 4}" rx="${h / 2 + 2}" fill="${color}" opacity=".6" filter="url(#glow)"/>` +
		`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${h / 2}" fill="url(#lamp)"/>` +
		`<rect x="${x + 6}" y="${y + 2}" width="${w - 12}" height="${h / 3}" rx="${h / 6}" fill="#ffffff" fill-opacity=".45"/>`
	);
}

/** Kleine Plakette unten (z. B. "▲ +100"). */
function chip(label: string, color: string, y = 104): string {
	const w = Math.min(128, label.length * 11 + 26);
	return (
		`<rect x="${72 - w / 2}" y="${y}" width="${w}" height="26" rx="13" fill="${color}" fill-opacity=".14" stroke="${color}" stroke-opacity=".45" stroke-width="1.5"/>` +
		text(72, y + 19, 17, label, color)
	);
}

function noSim(y = 112): string {
	return chip("KEIN SIM", RED, y - 8);
}

/** Kopfzeile: kleines Symbol + Name (für Wert-, Anzeige-, Fahrwerk-Tasten). */
function header(iconName: string, label: string, color: string): string {
	return icon(iconName, 14, 14, 24, color, 2.2, 0.25) + text(44, 33, 19, label, color, "start");
}

/** Ein/Aus-Taste (AP, HDG, Licht ...). */
export function toggleKey(iconName: string, label: string, on: boolean, connected: boolean, color = GREEN): string {
	const lit = connected && on;
	const size = fit(label, 30, 120);
	return keyFrame(
		(lit ? `<circle cx="72" cy="40" r="24" fill="${color}" opacity=".35" filter="url(#glow)"/>` : "") +
			icon(iconName, 46, 14, 52, lit ? color : connected ? SOFT : DIM, 2.3, lit ? 0.3 : 0.16) +
			text(72, 94, size, label, connected ? TEXT : DIM) +
			(connected ? annunciator(30, 110, 84, 14, on, color) : noSim(118)),
		color,
		lit,
	);
}

/** Befehls-Taste (Tanken, Autostart, Pause ...). */
export function commandKey(
	iconName: string,
	label: string,
	color: string,
	connected: boolean,
	state?: boolean,
	value?: string,
): string {
	const lit = connected && state === true;
	const size = fit(label, 24, 124);
	const ic = connected ? (state === false ? SOFT : color) : DIM;
	let bottom = "";
	if (!connected) bottom = noSim(118);
	else if (value !== undefined) bottom = chip(value, color, 106);
	else if (state !== undefined) bottom = annunciator(30, 112, 84, 12, state, color);
	return keyFrame(
		(lit ? `<circle cx="72" cy="40" r="24" fill="${color}" opacity=".35" filter="url(#glow)"/>` : "") +
			icon(iconName, 46, 14, 50, ic, 2.3, lit ? 0.3 : 0.2) +
			text(72, 92, size, label, connected ? TEXT : DIM) +
			bottom,
		color,
		lit,
	);
}

/** Anzeige-Taste (Tank %, Höhe, Wind ...). */
export function infoKey(iconName: string, label: string, value: string, unit: string, color: string, connected: boolean): string {
	const size = fit(value, 40, 128);
	return keyFrame(
		header(iconName, label, connected ? SOFT : DIM) +
			text(72, 86, size, connected ? value : "---", connected ? TEXT : DIM) +
			(connected ? text(72, 120, Math.min(16, fit(unit, 16, 128)), unit, color, "middle", 700) : noSim()),
		color,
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
	const headColor = connected ? (active ? GREEN : SOFT) : DIM;
	const hc = hintColor === "on" ? GREEN : hintColor === "off" ? SOFT : AMBER;
	return keyFrame(
		header(iconName, label, headColor) +
			(connected
				? active
					? `<circle cx="124" cy="26" r="9" fill="${GREEN}" opacity=".6" filter="url(#glow)"/><circle cx="124" cy="26" r="6" fill="url(#lamp)"/>`
					: `<circle cx="124" cy="26" r="6" fill="${OFF_BAR}" stroke="#ffffff" stroke-opacity=".08"/>`
				: "") +
			text(72, 82, size, connected ? value : "---", connected ? TEXT : DIM) +
			(connected ? chip(hint, hc) : noSim()),
		GREEN,
	);
}

/** Fahrwerk: drei Räder wie die Lampen im Cockpit. */
export function gearKey(handleDown: boolean, pct: number, retractable: boolean, hint: string, connected: boolean): string {
	const ORANGE = "#ff8a3d";
	if (!connected) return keyFrame(header("gear", "GEAR", DIM) + noSim(), ORANGE);
	if (!retractable) {
		return keyFrame(header("gear", "GEAR", SOFT) + text(72, 84, 26, "STARR", SOFT) + chip("FEST", SOFT), ORANGE);
	}
	const down = pct >= 99.5;
	const up = pct <= 0.5;
	const color = down ? GREEN : up ? DIM : RED;
	const wheel = (cx: number, cy: number): string =>
		(down || !up ? `<circle cx="${cx}" cy="${cy}" r="13" fill="${color}" opacity=".45" filter="url(#glow)"/>` : "") +
		`<circle cx="${cx}" cy="${cy}" r="10" fill="${color}" fill-opacity=".18" stroke="${color}" stroke-width="5"/>` +
		`<circle cx="${cx}" cy="${cy}" r="3" fill="${color}"/>`;
	const status = down ? "DOWN" : up ? "UP" : "TRANSIT";
	const lever = handleDown ? "▼" : "▲";
	return keyFrame(
		header("gear", "GEAR", down ? GREEN : SOFT) +
			wheel(72, 58) +
			wheel(42, 76) +
			wheel(102, 76) +
			chip(`${lever} ${hint || status}`, down ? GREEN : up ? SOFT : AMBER),
		ORANGE,
		false,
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
		header("flaps", "FLAPS", c) +
			wing +
			text(72, 98, 24, pos, connected ? TEXT : DIM) +
			(connected ? chip(dir === "down" ? "▼ RUNTER" : "▲ HOCH", AMBER, 108) : noSim(118)),
		"#ff8a3d",
	);
}

/** Trimm-Taste: Wert + Balken mit Mittelmarke. */
export function trimKey(label: string, pct: number, hint: string, connected: boolean): string {
	const ORANGE = "#ff8a3d";
	if (!connected) return keyFrame(header("trim", label, DIM) + noSim(), ORANGE);
	const p = Math.max(-100, Math.min(100, pct));
	const x = 72 + p * 0.5;
	const val = `${Math.round(p) > 0 ? "+" : ""}${Math.round(p)} %`;
	return keyFrame(
		header("trim", label, SOFT) +
			text(72, 70, 28, val, TEXT) +
			`<rect x="22" y="81" width="100" height="8" rx="4" fill="${OFF_BAR}"/>` +
			`<rect x="${Math.min(72, x)}" y="81" width="${Math.abs(x - 72)}" height="8" rx="4" fill="${AMBER}"/>` +
			`<rect x="71" y="77" width="2" height="16" rx="1" fill="${SOFT}" fill-opacity=".7"/>` +
			`<circle cx="${x}" cy="85" r="6" fill="${TEXT}"/>` +
			chip(hint, AMBER, 104),
		ORANGE,
	);
}

/** Funk-Taste: aktive Frequenz groß, Standby unten. */
export function radioKey(label: string, active: string, standby: string, connected: boolean): string {
	const BLUE = "#3fc8ff";
	if (!connected) return keyFrame(header("radio", label, DIM) + noSim(), BLUE);
	return keyFrame(
		header("radio", label, SOFT) +
			text(72, 76, fit(active, 32, 132), active, TEXT) +
			text(72, 98, 13, "⇅ STANDBY", DIM, "middle", 700) +
			chip(standby, BLUE, 106),
		BLUE,
	);
}

/** Touch-Strip-Bild für Funk am Stream Deck +. */
export function radioCanvas(label: string, active: string, standby: string, connected: boolean): string {
	const BLUE = "#3fc8ff";
	const size = fit(active, 40, 186);
	return toDataUri(
		`<svg xmlns="http://www.w3.org/2000/svg" width="200" height="100" viewBox="0 0 200 100">` +
			defs(BLUE) +
			`<rect width="200" height="100" fill="url(#bg)"/>` +
			icon("radio", 10, 8, 22, connected ? SOFT : DIM, 2.2, 0.25) +
			text(38, 26, 19, label, connected ? TEXT : DIM, "start") +
			(connected
				? text(192, 26, 15, `⇄ ${standby}`, BLUE, "end", 700) + text(100, 70 + size * 0.22, size, active, TEXT)
				: text(100, 76, 22, "KEIN SIM", RED)) +
			`</svg>`,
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
	const pillW = activeLabel ? activeLabel.length * 11 + 18 : 0;
	return toDataUri(
		`<svg xmlns="http://www.w3.org/2000/svg" width="200" height="100" viewBox="0 0 200 100">` +
			defs(GREEN) +
			`<rect width="200" height="100" fill="url(#bg)"/>` +
			icon(iconName, 10, 8, 22, connected ? (active ? GREEN : SOFT) : DIM, 2.2, 0.25) +
			text(38, 26, 19, label, connected ? TEXT : DIM, "start") +
			(connected
				? (!activeLabel
						? ""
						: (active
								? `<rect x="${192 - pillW}" y="8" width="${pillW}" height="22" rx="11" fill="${GREEN}" opacity=".5" filter="url(#glow)"/>` +
									`<rect x="${192 - pillW}" y="8" width="${pillW}" height="22" rx="11" fill="url(#lamp)"/>`
								: `<rect x="${192 - pillW}" y="8" width="${pillW}" height="22" rx="11" fill="${OFF_BAR}"/>`) +
							text(192 - pillW / 2, 24, 14, activeLabel, active ? "#0b2a17" : DIM)) +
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
	// Listen-Symbole: einfarbig weiß (Stream-Deck-Vorgabe), mit zarter Füllung
	const list = (name: string): string =>
		`<svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 20 20">${icon(name, 0, 0, 20, "#ffffff", 2, 0.3)}</svg>`;
	return {
		"imgs/category.svg": `<svg xmlns="http://www.w3.org/2000/svg" width="28" height="28" viewBox="0 0 24 24"><path fill="#ffffff" d="${PLANE}"/></svg>`,
		"imgs/plugin.svg":
			`<svg xmlns="http://www.w3.org/2000/svg" width="256" height="256" viewBox="0 0 256 256">` +
			`<defs><linearGradient id="b" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#2a3342"/><stop offset="1" stop-color="#0e1218"/></linearGradient>` +
			`<linearGradient id="g" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#7dffab"/><stop offset="1" stop-color="#1fb85a"/></linearGradient>` +
			`<radialGradient id="h" cx=".5" cy=".45" r=".5"><stop offset="0" stop-color="#33f07a" stop-opacity=".35"/><stop offset="1" stop-color="#33f07a" stop-opacity="0"/></radialGradient></defs>` +
			`<rect width="256" height="256" rx="56" fill="url(#b)"/>` +
			`<rect width="256" height="256" rx="56" fill="url(#h)"/>` +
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
		"imgs/list/command.svg": list("fuel"),
		"imgs/list/info.svg": list("info"),
		"imgs/list/trim.svg": list("trim"),
		"imgs/list/radio.svg": list("radio"),
		"imgs/keys/trim.svg": fromUri(trimKey("TRIM", 12, "▲ NASE HOCH", true)),
		"imgs/keys/radio.svg": fromUri(radioKey("COM1", "122.800", "121.500", true)),
		"imgs/keys/toggle.svg": fromUri(toggleKey("ap", "AP", false, true)),
		"imgs/keys/value.svg": fromUri(valueKey("hdg", "HDG", "270°", "HDG AUS", "off", false, true)),
		"imgs/keys/gear.svg": fromUri(gearKey(true, 100, true, "", true)),
		"imgs/keys/flaps.svg": fromUri(flapsKey(0, 4, "down", true)),
		"imgs/keys/command.svg": fromUri(commandKey("fuel", "TANKEN", "#ffb52e", true, undefined, "100 %")),
		"imgs/keys/info.svg": fromUri(infoKey("fuel", "FUEL", "100", "%", "#e8edf5", true)),
	};
}
