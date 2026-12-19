/** Zeichnet die Tasten- und Drehregler-Bilder als SVG (dynamisch, mit Live-Werten). */

const FONT = "Segoe UI, Arial, Helvetica, sans-serif";
const BG = "#12161d";
const ON = "#2ee66b";
const OFF = "#3a4150";
const AMBER = "#ffb020";
const RED = "#ff4d4d";
const TEXT = "#ffffff";
const DIM = "#7d8696";

const esc = (s: string): string =>
	s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

const toDataUri = (svg: string): string => `data:image/svg+xml;base64,${Buffer.from(svg, "utf8").toString("base64")}`;

/** Passt die Schriftgröße grob an die Textlänge an, damit nichts abgeschnitten wird. */
function fit(text: string, max: number, width: number): number {
	const est = text.length * 0.6; // grobe Zeichenbreite in "em"
	return Math.max(12, Math.min(max, Math.floor(width / Math.max(est, 1))));
}

function keyFrame(inner: string, border?: string): string {
	return toDataUri(
		`<svg xmlns="http://www.w3.org/2000/svg" width="144" height="144" viewBox="0 0 144 144">` +
			`<rect width="144" height="144" rx="18" fill="${BG}"/>` +
			(border ? `<rect x="3" y="3" width="138" height="138" rx="16" fill="none" stroke="${border}" stroke-width="4"/>` : "") +
			inner +
			`</svg>`,
	);
}

function noSim(y = 128): string {
	return `<text x="72" y="${y}" font-family="${FONT}" font-size="15" font-weight="700" fill="${RED}" text-anchor="middle">KEIN SIM</text>`;
}

/** Ein/Aus-Taste (AP, HDG, Licht ...). */
export function toggleKey(label: string, on: boolean, connected: boolean): string {
	const size = fit(label, 44, 124);
	const color = connected ? TEXT : DIM;
	const lamp = connected
		? `<rect x="30" y="104" width="84" height="16" rx="8" fill="${on ? ON : OFF}"/>` +
			(on ? `<rect x="26" y="100" width="92" height="24" rx="12" fill="${ON}" opacity="0.25"/>` : "")
		: noSim(120);
	return keyFrame(
		`<text x="72" y="${62 + size * 0.35}" font-family="${FONT}" font-size="${size}" font-weight="800" fill="${color}" text-anchor="middle">${esc(label)}</text>` +
			lamp,
		connected && on ? ON : undefined,
	);
}

/** Wert-Taste (HDG 270°, ALT 5000 ...). */
export function valueKey(label: string, value: string, hint: string, active: boolean, connected: boolean): string {
	const size = fit(value, 40, 132);
	return keyFrame(
		`<text x="72" y="34" font-family="${FONT}" font-size="22" font-weight="700" fill="${active && connected ? ON : DIM}" text-anchor="middle">${esc(label)}</text>` +
			`<text x="72" y="${84 + size * 0.1}" font-family="${FONT}" font-size="${size}" font-weight="800" fill="${connected ? TEXT : DIM}" text-anchor="middle">${esc(connected ? value : "---")}</text>` +
			(connected
				? `<text x="72" y="126" font-family="${FONT}" font-size="20" font-weight="700" fill="${AMBER}" text-anchor="middle">${esc(hint)}</text>`
				: noSim()),
	);
}

/** Fahrwerk: drei Lampen wie im Cockpit. */
export function gearKey(handleDown: boolean, pct: number, retractable: boolean, hint: string, connected: boolean): string {
	if (!connected) {
		return keyFrame(
			`<text x="72" y="40" font-family="${FONT}" font-size="26" font-weight="800" fill="${DIM}" text-anchor="middle">GEAR</text>` + noSim(100),
		);
	}
	if (!retractable) {
		return keyFrame(
			`<text x="72" y="52" font-family="${FONT}" font-size="26" font-weight="800" fill="${TEXT}" text-anchor="middle">GEAR</text>` +
				`<text x="72" y="92" font-family="${FONT}" font-size="18" font-weight="700" fill="${DIM}" text-anchor="middle">STARR</text>`,
		);
	}
	const down = pct >= 99.5;
	const up = pct <= 0.5;
	const lamp = down ? ON : up ? OFF : RED;
	const status = down ? "DOWN" : up ? "UP" : "TRANSIT";
	const statusColor = down ? ON : up ? TEXT : AMBER;
	// Hebel-Pfeil zeigt die Hebelstellung
	const arrow = handleDown ? "M64 108 L80 108 L72 120 Z" : "M64 120 L80 120 L72 108 Z";
	return keyFrame(
		`<text x="72" y="32" font-family="${FONT}" font-size="22" font-weight="800" fill="${TEXT}" text-anchor="middle">GEAR</text>` +
			`<circle cx="72" cy="52" r="10" fill="${lamp}"/>` +
			`<circle cx="46" cy="70" r="10" fill="${lamp}"/>` +
			`<circle cx="98" cy="70" r="10" fill="${lamp}"/>` +
			`<text x="72" y="100" font-family="${FONT}" font-size="20" font-weight="800" fill="${statusColor}" text-anchor="middle">${status}</text>` +
			`<path d="${arrow}" fill="${AMBER}"/>` +
			(hint ? `<text x="72" y="136" font-family="${FONT}" font-size="12" font-weight="700" fill="${DIM}" text-anchor="middle">${esc(hint)}</text>` : ""),
		down ? undefined : up ? undefined : AMBER,
	);
}

/** Klappen-Taste. */
export function flapsKey(index: number, count: number, dir: "up" | "down", connected: boolean): string {
	const pos = connected ? (index <= 0 ? "UP" : `${Math.round(index)}/${Math.round(count)}`) : "---";
	const arrow = dir === "down" ? "M56 104 L88 104 L72 124 Z" : "M56 124 L88 124 L72 104 Z";
	return keyFrame(
		`<text x="72" y="34" font-family="${FONT}" font-size="22" font-weight="800" fill="${connected ? TEXT : DIM}" text-anchor="middle">FLAPS</text>` +
			`<text x="72" y="82" font-family="${FONT}" font-size="36" font-weight="800" fill="${connected ? TEXT : DIM}" text-anchor="middle">${esc(pos)}</text>` +
			(connected ? `<path d="${arrow}" fill="${AMBER}"/>` : noSim()),
	);
}

/** Touch-Strip-Bild für Stream Deck + (200x100). */
export function dialCanvas(label: string, value: string, active: boolean, activeLabel: string, connected: boolean): string {
	const size = fit(value, 44, 190);
	return toDataUri(
		`<svg xmlns="http://www.w3.org/2000/svg" width="200" height="100" viewBox="0 0 200 100">` +
			`<rect width="200" height="100" fill="${BG}"/>` +
			`<text x="12" y="26" font-family="${FONT}" font-size="20" font-weight="800" fill="${TEXT}">${esc(label)}</text>` +
			(connected
				? `<rect x="${196 - activeLabel.length * 11 - 16}" y="8" width="${activeLabel.length * 11 + 12}" height="24" rx="12" fill="${active ? ON : OFF}"/>` +
					`<text x="${190 - (activeLabel.length * 11) / 2 - 4}" y="26" font-family="${FONT}" font-size="16" font-weight="800" fill="${active ? "#0b1a10" : DIM}" text-anchor="middle">${esc(activeLabel)}</text>` +
					`<text x="100" y="${72 + size * 0.2}" font-family="${FONT}" font-size="${size}" font-weight="800" fill="${TEXT}" text-anchor="middle">${esc(value)}</text>`
				: `<text x="100" y="74" font-family="${FONT}" font-size="22" font-weight="800" fill="${RED}" text-anchor="middle">KEIN SIM</text>`) +
			`</svg>`,
	);
}

/** Ein statisches Symbolbild (für Liste/Kategorie) — wird vom Build-Skript genutzt. */
export function iconSvg(text: string, size: number, color = "#ffffff"): string {
	return (
		`<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="0 0 144 144">` +
		`<text x="72" y="86" font-family="${FONT}" font-size="${fit(text, 48, 132)}" font-weight="800" fill="${color}" text-anchor="middle">${esc(text)}</text>` +
		`</svg>`
	);
}
