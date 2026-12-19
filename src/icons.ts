/**
 * Symbol-Set (24x24, Linien-Stil). Wird für die Tasten, die Aktionsliste
 * und das Plugin-Symbol verwendet.
 */

/** Gefülltes Flugzeug (Draufsicht). */
export const PLANE =
	"M12 2c.8 0 1.4.7 1.4 1.6V9l7.6 4.6v2.1l-7.6-2.3v4.8l2.2 1.6V21.5L12 20.6l-3.6.9v-1.7l2.2-1.6v-4.8L3 15.7v-2.1L10.6 9V3.6C10.6 2.7 11.2 2 12 2z";

type IconDef = { stroke?: string; fill?: string };

/** Linienzeichnungen (stroke) und gefüllte Teile (fill) je Symbol. */
export const ICONS: Record<string, IconDef> = {
	// Autopilot
	ap: { fill: PLANE },
	fd: { stroke: "M2 18l10-8 10 8M5 6h4M15 6h4M12 3v3", fill: "M12 10l-4 7h8z" },
	hdg: { stroke: "M12 3a9 9 0 1 0 0 18a9 9 0 1 0 0-18M12 3v3M21 12h-3M12 21v-3M3 12h3", fill: "M12 7.5l2.2 6.5h-4.4z" },
	nav: { stroke: "M12 3a9 9 0 1 0 0 18a9 9 0 1 0 0-18M12 6v12M8 9l4-3 4 3M7 14h2M15 14h2" },
	apr: { stroke: "M9 3L5 21M15 3l4 18M12 4v2.5M12 9.5v2.5M12 15v2.5M7 21h10" },
	bc: { stroke: "M20 8H8a4 4 0 0 0 0 8h8M11 12l-4 4 4 4" },
	alt: { stroke: "M4 12h16M12 3v5M9.5 5.5L12 3l2.5 2.5M12 21v-5M9.5 18.5L12 21l2.5-2.5" },
	vs: { stroke: "M4 19L19 5M11 5h8v8M4 21h16" },
	flc: { stroke: "M4 17a8 8 0 1 1 16 0M12 17l4-6M3 21h18" },
	spd: { stroke: "M4 17a8 8 0 1 1 16 0M12 17l-3-6M7.5 9.5L9 11M12 7v2M16.5 9.5L15 11" },
	yd: { stroke: "M6 21h12M9 21l1.5-14L16 4l-1 17" },
	lvl: { stroke: "M2 13h20M7 13a5 5 0 0 1 10 0M5 18h14", fill: "M10 9h4v4h-4z" },
	at: { stroke: "M4 21h16M8 21v-9M16 21V8", fill: "M5.5 8.5h5v4h-5zM13.5 4.5h5v4h-5z" },
	// Flugzeug
	park: { stroke: "M12 3a9 9 0 1 0 0 18a9 9 0 1 0 0-18M10 16.5V7.5h3a2.5 2.5 0 0 1 0 5h-3" },
	spoilers: { stroke: "M2 15h20M4 15c2-4 8-5 12-4l6 4M10 12l3-6M14 11l3-5" },
	// Lichter
	ldg: { stroke: "M9 4h6l2 7H7zM12 11v3M7 17l-2 4M12 17v4M17 17l2 4" },
	taxi: { stroke: "M12 3a5 5 0 0 0-3 9v3h6v-3a5 5 0 0 0-3-9zM9.5 18h5M10.5 21h3" },
	strobe: { stroke: "M13 2L5 14h6l-1 8 9-12h-6z" },
	navlt: { stroke: "M2 13h20M12 9v8", fill: "M3 10a2 2 0 1 0 0.01 0zM21 10a2 2 0 1 0 0.01 0z" },
	beacon: { stroke: "M7 20h10M8 20v-5a4 4 0 0 1 8 0v5M12 4v3M5 7l2 2M19 7l-2 2M3 13h2M19 13h2" },
	// sonstige
	gear: { stroke: "M12 2v8M8 2h8M12 10a6 6 0 1 0 0 12a6 6 0 1 0 0-12M12 14a2 2 0 1 0 0 4a2 2 0 1 0 0-4" },
	flaps: { stroke: "M2 11c3-3 10-4 15-2l1 1H2zM18 10l4 5" },
	crs: { stroke: "M12 3a9 9 0 1 0 0 18a9 9 0 1 0 0-18M12 4v16M9 7l3-3 3 3" },
	dial: { stroke: "M12 5a7 7 0 1 0 0 14a7 7 0 1 0 0-14M12 5v4M4 4a11 11 0 0 0 0 16M20 4a11 11 0 0 1 0 16" },
	toggle: { stroke: "M7 7h10a5 5 0 0 1 0 10H7A5 5 0 0 1 7 7z", fill: "M17 9a3 3 0 1 0 0.01 0z" },
	value: { stroke: "M4 12h16M12 4v16" },
};

/**
 * Liefert ein <g> mit dem Symbol, auf `size` Pixel skaliert, oben links bei (x, y).
 */
export function icon(name: string, x: number, y: number, size: number, color: string, strokeWidth = 2): string {
	const def = ICONS[name] ?? ICONS.ap;
	const s = size / 24;
	return (
		`<g transform="translate(${x} ${y}) scale(${s})">` +
		(def.stroke
			? `<path d="${def.stroke}" fill="none" stroke="${color}" stroke-width="${strokeWidth}" stroke-linecap="round" stroke-linejoin="round"/>`
			: "") +
		(def.fill ? `<path d="${def.fill}" fill="${color}"/>` : "") +
		`</g>`
	);
}
