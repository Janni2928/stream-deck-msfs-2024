/**
 * Symbol-Set (24x24), zweifarbig: "tone" = halbtransparente Füllfläche,
 * "stroke" = Umriss, "fill" = volle Fläche. Wird für die Tasten,
 * die Aktionsliste und das Plugin-Symbol verwendet.
 */

/** Gefülltes Flugzeug (Draufsicht). */
export const PLANE =
	"M12 2c.8 0 1.4.7 1.4 1.6V9l7.6 4.6v2.1l-7.6-2.3v4.8l2.2 1.6V21.5L12 20.6l-3.6.9v-1.7l2.2-1.6v-4.8L3 15.7v-2.1L10.6 9V3.6C10.6 2.7 11.2 2 12 2z";

const CIRCLE = "M12 3a9 9 0 1 0 0 18a9 9 0 1 0 0-18z";
const HALF_DISC = "M4 17a8 8 0 1 1 16 0z";

type IconDef = { tone?: string; stroke?: string; fill?: string };

export const ICONS: Record<string, IconDef> = {
	// ---------- Autopilot ----------
	ap: { tone: CIRCLE, fill: "M12 4.5c.6 0 1 .5 1 1.2V10l5.5 3.3v1.5L13 13.2v3.4l1.6 1.2v1.2L12 18.4l-2.6.6v-1.2l1.6-1.2v-3.4l-5.5 1.6v-1.5L11 10V5.7c0-.7.4-1.2 1-1.2z", stroke: CIRCLE },
	fd: { tone: "M2 18l10-8 10 8z", stroke: "M2 18l10-8 10 8M5 6h4M15 6h4M12 3v3", fill: "M12 10l-4 7h8z" },
	hdg: { tone: CIRCLE, stroke: `${CIRCLE}M12 3v3M21 12h-3M12 21v-3M3 12h3`, fill: "M12 7l2.4 7h-4.8z" },
	nav: { tone: CIRCLE, stroke: `${CIRCLE}M12 6v12M8.5 9L12 6l3.5 3M7 14h1.5M15.5 14H17` },
	apr: { tone: "M9 3h6l4 18H5z", stroke: "M9 3h6l4 18H5zM12 5.5v2.5M12 10.5v2.5M12 15.5v2.5" },
	bc: { tone: "M8 8h12v8H8a4 4 0 0 1 0-8z", stroke: "M20 8H8a4 4 0 0 0 0 8h8M11 12l-4 4 4 4" },
	alt: { tone: "M3 10h18v4H3z", stroke: "M3 12h18M12 2.5v6M9 5.5l3-3 3 3M12 21.5v-6M9 18.5l3 3 3-3" },
	vs: { tone: "M4 20L20 4v16z", stroke: "M4 19L19 4M11 4h8v8M4 21h16" },
	flc: { tone: HALF_DISC, stroke: `${HALF_DISC}M12 17l4-6M3 21h18` },
	spd: { tone: HALF_DISC, stroke: `${HALF_DISC}M12 17l-3.5-6M7.5 9.5L9 11M12 7v2M16.5 9.5L15 11` },
	yd: { tone: "M9 21l1.5-14L16 4l-1 17z", stroke: "M6 21h12M9 21l1.5-14L16 4l-1 17" },
	lvl: { tone: "M7 13a5 5 0 0 1 10 0z", stroke: "M2 13h20M7 13a5 5 0 0 1 10 0M5 18h14", fill: "M10.5 9.5h3v3h-3z" },
	at: { tone: "M4 17h16v4H4z", stroke: "M4 21h16M8 21v-9M16 21V8", fill: "M5.5 8.5h5v4h-5zM13.5 4.5h5v4h-5z" },
	crs: { tone: CIRCLE, stroke: `${CIRCLE}M12 4v16M8.5 7.5L12 4l3.5 3.5` },
	// ---------- Flugzeug ----------
	park: { tone: CIRCLE, stroke: `${CIRCLE}M10 16.5V7.5h3a2.5 2.5 0 0 1 0 5h-3` },
	spoilers: { tone: "M4 15c2-4 8-5 12-4l6 4z", stroke: "M2 15h20M4 15c2-4 8-5 12-4l6 4M10 12l3-6M14 11l3-5" },
	gear: { tone: "M12 10a6 6 0 1 0 0 12a6 6 0 1 0 0-12z", stroke: "M12 2v8M8 2h8M12 10a6 6 0 1 0 0 12a6 6 0 1 0 0-12M12 14a2 2 0 1 0 0 4a2 2 0 1 0 0-4" },
	flaps: { tone: "M2 11c3-3 10-4 15-2l1 1H2z", stroke: "M2 11c3-3 10-4 15-2l1 1H2zM18 10l4 5" },
	engine: {
		tone: "M12 10c-1-4 0-7 2-8 1 3 0 6-2 8zM14 12c4-1 7 0 8 2-3 1-6 0-8-2zM12 14c1 4 0 7-2 8-1-3 0-6 2-8zM10 12c-4 1-7 0-8-2 3-1 6 0 8 2z",
		stroke: "M12 10c-1-4 0-7 2-8 1 3 0 6-2 8zM14 12c4-1 7 0 8 2-3 1-6 0-8-2zM12 14c1 4 0 7-2 8-1-3 0-6 2-8zM10 12c-4 1-7 0-8-2 3-1 6 0 8 2z",
		fill: "M12 10a2 2 0 1 0 0 4a2 2 0 1 0 0-4z",
	},
	pushback: { tone: "M14 10h7v8h-7z", stroke: "M14 10h7v8h-7zM2 14h9M2 14l3.5-3.5M2 14l3.5 3.5M15.5 20.5a1.5 1.5 0 1 0 0.01 0M19.5 20.5a1.5 1.5 0 1 0 0.01 0" },
	// ---------- Elektrik & Systeme ----------
	battery: { tone: "M3 7h16v10H3z", stroke: "M3 7h16v10H3zM19 10h2v4h-2M6.5 12h4M8.5 10v4M13 12h3" },
	alternator: { tone: CIRCLE, stroke: `${CIRCLE}M6.5 12c1.5-3.5 3.5-3.5 5.5 0s4 3.5 5.5 0` },
	avionics: { tone: "M3 4h18v12H3z", stroke: "M3 4h18v12H3zM8 20h8M12 16v4M6 12l3-3 3 2 5-5" },
	fuelpump: { tone: "M4 4h9v17H4z", stroke: "M4 21V5a1 1 0 0 1 1-1h7a1 1 0 0 1 1 1v16M3 21h11M4 10h9M13 8h3l2 2v7a1.5 1.5 0 0 0 3 0V9l-3-3" },
	fuel: { tone: "M12 3c3 4.5 6 8 6 11.5a6 6 0 0 1-12 0C6 11 9 7.5 12 3z", stroke: "M12 3c3 4.5 6 8 6 11.5a6 6 0 0 1-12 0C6 11 9 7.5 12 3zM9.5 15a2.5 2.5 0 0 0 2.5 2.5" },
	pitot: { tone: "M3 12h12l4-3v8l-4-3H3z", stroke: "M3 12h12l4-3v8l-4-3H3zM6 8c1-1.5-1-2.5 0-4M10 8c1-1.5-1-2.5 0-4M14 8c1-1.5-1-2.5 0-4" },
	antiice: { stroke: "M12 2v20M3.3 7l17.4 10M3.3 17L20.7 7M9 3.5l3 2 3-2M9 20.5l3-2 3 2M3 10.5l3.5-.8-.5-3.5M21 13.5l-3.5.8.5 3.5M3 13.5l3.5.8-.5 3.5M21 10.5l-3.5-.8.5-3.5", fill: "M12 9.5a2.5 2.5 0 1 0 0 5a2.5 2.5 0 1 0 0-5z" },
	baro: { tone: CIRCLE, stroke: `${CIRCLE}M9.5 7.5h3.5a2.2 2.2 0 0 1 0 4.4H9.5zM9.5 11.9h4a2.3 2.3 0 0 1 0 4.6h-4zM9.5 7.5v9` },
	repair: { tone: "M14.7 6.3a4 4 0 0 0-5.4 5.4L3 18l3 3 6.3-6.3a4 4 0 0 0 5.4-5.4l-2.5 2.5-2.4-.6-.6-2.4z", stroke: "M14.7 6.3a4 4 0 0 0-5.4 5.4L3 18l3 3 6.3-6.3a4 4 0 0 0 5.4-5.4l-2.5 2.5-2.4-.6-.6-2.4z" },
	// ---------- Kabine & Boden ----------
	seatbelt: { tone: "M8.5 8h7v8h-7z", stroke: "M8.5 8h7v8h-7zM2 12h6.5M15.5 12H22M11 12h3" },
	nosmoking: { tone: CIRCLE, stroke: `${CIRCLE}M5.6 5.6l12.8 12.8M6.5 13.5h8M17 13.5h.5` },
	jetway: { tone: "M2 8h12l5 5v5H2z", stroke: "M2 8h12l5 5v5H2zM6 18v3M14 18v3M19 13h3" },
	door: { tone: "M6 3h12v18H6z", stroke: "M6 21V3h12v18M3 21h18M14.5 12h1" },
	// ---------- Lichter ----------
	ldg: { tone: "M9 4h6l2 7H7z", stroke: "M9 4h6l2 7H7zM12 11v3M7 17l-2 4M12 17v4M17 17l2 4" },
	taxi: { tone: "M12 3a5 5 0 0 0-3 9v3h6v-3a5 5 0 0 0-3-9z", stroke: "M12 3a5 5 0 0 0-3 9v3h6v-3a5 5 0 0 0-3-9zM9.5 18h5M10.5 21h3" },
	strobe: { tone: "M13 2L5 14h6l-1 8 9-12h-6z", stroke: "M13 2L5 14h6l-1 8 9-12h-6z" },
	navlt: { stroke: "M2 13h20M12 9v8", fill: "M3 10a2 2 0 1 0 0.01 0zM21 10a2 2 0 1 0 0.01 0z" },
	beacon: { tone: "M8 20v-5a4 4 0 0 1 8 0v5z", stroke: "M7 20h10M8 20v-5a4 4 0 0 1 8 0v5M12 4v3M5 7l2 2M19 7l-2 2M3 13h2M19 13h2" },
	cabinlt: { tone: "M6 13a6 6 0 0 1 12 0z", stroke: "M12 3v4M6 13a6 6 0 0 1 12 0zM10 16a2 2 0 0 0 4 0M5 18l-1.5 2M19 18l1.5 2" },
	panel: { tone: "M3 5h18v13H3z", stroke: "M3 5h18v13H3zM9 11.5a2.5 2.5 0 1 0 0.01 0M15 11.5a2.5 2.5 0 1 0 0.01 0M7 21h10" },
	logo: { tone: "M8 21l2-15 7-3-1 18z", stroke: "M8 21l2-15 7-3-1 18M3 6l3 1M3 11l3 0M4 16l3-1" },
	wing: { tone: "M2 12c4-2 12-3 18-1v2H2z", stroke: "M2 12c4-2 12-3 18-1v2H2zM14 13l4 7M10 13l1 7" },
	recog: { tone: "M3 9h6v6H3z", stroke: "M3 9h6v6H3zM12 8l9-3M12 12h9M12 16l9 3" },
	// ---------- Simulator ----------
	pause: { tone: CIRCLE, stroke: CIRCLE, fill: "M9 8h2.2v8H9zM12.8 8H15v8h-2.2z" },
	play: { tone: CIRCLE, stroke: CIRCLE, fill: "M10 8l6 4-6 4z" },
	rateup: { tone: "M4 6l8 6-8 6zM12 6l8 6-8 6z", stroke: "M4 6l8 6-8 6zM12 6l8 6-8 6z" },
	ratedown: { tone: "M20 6l-8 6 8 6zM12 6l-8 6 8 6z", stroke: "M20 6l-8 6 8 6zM12 6l-8 6 8 6z" },
	// ---------- Anzeigen ----------
	agl: { tone: "M2 21l6-9 4 5 3-3 7 7z", stroke: "M2 21l6-9 4 5 3-3 7 7zM18 3v7M15.5 5.5L18 3l2.5 2.5" },
	gs: { tone: HALF_DISC, stroke: `${HALF_DISC}M12 17l4.5-5M3 21h18` },
	wind: { stroke: "M3 8h11a3 3 0 1 0-3-3M3 12h16a3 3 0 1 1-3 3M3 16h8" },
	oat: { tone: "M12 13a4 4 0 1 0 0.01 0z", stroke: "M10 14V5a2 2 0 0 1 4 0v9a4 4 0 1 1-4 0zM16.5 6h3M16.5 9h3", fill: "M12 15a2 2 0 1 0 0.01 0z" },
	time: { tone: CIRCLE, stroke: `${CIRCLE}M12 7v5l3.5 2` },
	// ---------- Neu in 1.5 ----------
	gpsnav: { tone: CIRCLE, stroke: "M12 2.5l2.4 7.1L21.5 12l-7.1 2.4L12 21.5l-2.4-7.1L2.5 12l7.1-2.4z", fill: "M12 10.2a1.8 1.8 0 1 0 0.01 0z" },
	smoke: { stroke: "M3 18c2-2 4-2 6 0s4 2 6 0 4-2 6 0M3 13c2-2 4-2 6 0s4 2 6 0M7 8c1.5-1.5 3-1.5 4.5 0s3 1.5 4.5 0" },
	deice: { tone: "M4 15h16v4H4z", stroke: "M4 19h16M4 15h16M12 3v9M8.5 4.5L12 8l3.5-3.5M8.5 10.5L12 8l3.5 2.5" },
	apoff: { tone: CIRCLE, stroke: `${CIRCLE}M5.6 5.6l12.8 12.8`, fill: "M12 6.5c.5 0 .8.4.8 1V11l4.2 2.5v1.2l-4.2-1.3v2.7l1.2.9v.9l-2-.5-2 .5v-.9l1.2-.9v-2.7L7 14.7v-1.2l4.2-2.5V7.5c0-.6.3-1 .8-1z" },
	cut: { tone: "M4 17h16v4H4z", stroke: "M4 21h16M12 21v-5", fill: "M8.5 11h7v5h-7z" },
	full: { tone: "M4 17h16v4H4z", stroke: "M4 21h16M12 21V8", fill: "M8.5 3h7v5h-7z" },
	slew: { stroke: "M12 2v20M2 12h20M9 5l3-3 3 3M9 19l3 3 3-3M5 9l-3 3 3 3M19 9l3 3-3 3" },
	std: { tone: CIRCLE, stroke: `${CIRCLE}M9.5 9.5a2.5 2 0 0 1 5 0c0 2.5-5 2-5 5a2.5 2 0 0 0 5 0` },
	gforce: { tone: HALF_DISC, stroke: `${HALF_DISC}M12 17l1.5-8M3 21h18` },
	wp: { tone: "M12 2a6.5 6.5 0 0 0-6.5 6.5C5.5 13.5 12 22 12 22s6.5-8.5 6.5-13.5A6.5 6.5 0 0 0 12 2z", stroke: "M12 2a6.5 6.5 0 0 0-6.5 6.5C5.5 13.5 12 22 12 22s6.5-8.5 6.5-13.5A6.5 6.5 0 0 0 12 2zM12 6.5a2 2 0 1 0 0.01 0" },
	landing: { tone: "M2 20h20v2H2z", stroke: "M2 21h20M3 5l11 9M14 14H8.5M14 14V8.5" },
	flighttime: { tone: CIRCLE, stroke: `${CIRCLE}M12 7v5l3.5 2` },
	trim: { tone: "M6 3h8v18H6z", stroke: "M6 3h8v18H6zM6 7.5h8M6 12h8M6 16.5h8M17 9l2.5-3L22 9M17 15l2.5 3 2.5-3" },
	radio: { tone: "M3 9h18v11H3z", stroke: "M3 9h18v11H3zM6 9l11-6M6.5 14.5h5", fill: "M16.5 12.5a2 2 0 1 0 0.01 0z" },
	tas: { tone: HALF_DISC, stroke: `${HALF_DISC}M12 17l3.5-6M3 21h18` },
	mach: { tone: HALF_DISC, stroke: `${HALF_DISC}M12 17l5-3M3 21h18` },
	// ---------- Aktionsliste ----------
	dial: { tone: "M12 5a7 7 0 1 0 0 14a7 7 0 1 0 0-14z", stroke: "M12 5a7 7 0 1 0 0 14a7 7 0 1 0 0-14M12 5v4M4 4a11 11 0 0 0 0 16M20 4a11 11 0 0 1 0 16" },
	command: { tone: CIRCLE, stroke: `${CIRCLE}M12 7v6`, fill: "M12 15.5a1.3 1.3 0 1 0 0.01 0z" },
	info: { tone: "M3 5h18v14H3z", stroke: "M3 5h18v14H3zM6 15l3-4 3 2 3-5 3 4" },
};

/**
 * Liefert ein <g> mit dem Symbol, auf `size` Pixel skaliert, oben links bei (x, y).
 * `toneOpacity` steuert, wie kräftig die Füllfläche ist (0 = keine).
 */
export function icon(name: string, x: number, y: number, size: number, color: string, strokeWidth = 2, toneOpacity = 0.22): string {
	const def = ICONS[name] ?? ICONS.ap;
	const s = size / 24;
	return (
		`<g transform="translate(${x} ${y}) scale(${s})">` +
		(def.tone && toneOpacity > 0 ? `<path d="${def.tone}" fill="${color}" fill-opacity="${toneOpacity}"/>` : "") +
		(def.stroke
			? `<path d="${def.stroke}" fill="none" stroke="${color}" stroke-width="${strokeWidth}" stroke-linecap="round" stroke-linejoin="round"/>`
			: "") +
		(def.fill ? `<path d="${def.fill}" fill="${color}"/>` : "") +
		`</g>`
	);
}
