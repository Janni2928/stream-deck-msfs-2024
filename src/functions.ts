/** Was die Tasten im Simulator tun: Ereignisnamen und zugehörige Sim-Variablen. */
import type { SimKey, SimState } from "./sim";

export type ToggleDef = { label: string; event: string; key: SimKey };

/** Ein/Aus-Funktionen für die "Schalter"-Taste. */
export const TOGGLES: Record<string, ToggleDef> = {
	ap: { label: "AP", event: "AP_MASTER", key: "apMaster" },
	fd: { label: "FD", event: "TOGGLE_FLIGHT_DIRECTOR", key: "apFd" },
	hdg: { label: "HDG", event: "AP_HDG_HOLD", key: "apHdg" },
	nav: { label: "NAV", event: "AP_NAV1_HOLD", key: "apNav" },
	apr: { label: "APR", event: "AP_APR_HOLD", key: "apApr" },
	bc: { label: "REV", event: "AP_BC_HOLD", key: "apBc" },
	alt: { label: "ALT", event: "AP_ALT_HOLD", key: "apAlt" },
	vs: { label: "VS", event: "AP_VS_HOLD", key: "apVs" },
	flc: { label: "FLC", event: "FLIGHT_LEVEL_CHANGE", key: "apFlc" },
	spd: { label: "SPD", event: "AP_PANEL_SPEED_HOLD", key: "apSpd" },
	yd: { label: "YD", event: "YAW_DAMPER_TOGGLE", key: "apYd" },
	lvl: { label: "LVL", event: "AP_WING_LEVELER", key: "apLvl" },
	at: { label: "A/T", event: "AUTO_THROTTLE_ARM", key: "apAt" },
	park: { label: "BRAKE", event: "PARKING_BRAKES", key: "parkBrake" },
	spoilers: { label: "SPLR", event: "SPOILERS_ARM_TOGGLE", key: "spoilersArmed" },
	ldg: { label: "LDG", event: "LANDING_LIGHTS_TOGGLE", key: "lightLanding" },
	taxi: { label: "TAXI", event: "TOGGLE_TAXI_LIGHTS", key: "lightTaxi" },
	strobe: { label: "STRB", event: "STROBES_TOGGLE", key: "lightStrobe" },
	navlt: { label: "NAV LT", event: "TOGGLE_NAV_LIGHTS", key: "lightNav" },
	beacon: { label: "BCN", event: "TOGGLE_BEACON_LIGHTS", key: "lightBeacon" },
};

export type ValueDef = {
	/** Name des Symbols (siehe icons.ts). */
	icon: string;
	label: string;
	key: SimKey;
	/** Ereignis, das den neuen Wert direkt setzt. */
	setEvent: string;
	/** Zugehöriger AP-Modus (Lampe + Ein/Aus). */
	holdKey: SimKey;
	holdEvent: string;
	holdLabel: string;
	step: number;
	bigStep: number;
	min: number;
	max: number;
	/** Gradwerte laufen bei 360 rum. */
	wrap?: boolean;
	format: (v: number) => string;
	/** Wert, auf den "Sync" setzt (z. B. aktueller Kurs). */
	sync: (s: SimState) => number;
};

const deg = (v: number): string => `${String(((Math.round(v) % 360) + 360) % 360).padStart(3, "0")}°`;
const thousands = (v: number): string => Math.round(v).toLocaleString("de-DE");

export const VALUES: Record<string, ValueDef> = {
	hdg: {
		icon: "hdg",
		label: "HDG",
		key: "hdgBug",
		setEvent: "HEADING_BUG_SET",
		holdKey: "apHdg",
		holdEvent: "AP_HDG_HOLD",
		holdLabel: "HDG",
		step: 1,
		bigStep: 10,
		min: 0,
		max: 360,
		wrap: true,
		format: deg,
		sync: (s) => s.heading,
	},
	alt: {
		icon: "alt",
		label: "ALT",
		key: "altSel",
		setEvent: "AP_ALT_VAR_SET_ENGLISH",
		holdKey: "apAlt",
		holdEvent: "AP_ALT_HOLD",
		holdLabel: "ALT",
		step: 100,
		bigStep: 1000,
		min: 0,
		max: 60000,
		format: (v) => `${thousands(v)}`,
		sync: (s) => Math.round(s.altitude / 100) * 100,
	},
	vs: {
		icon: "vs",
		label: "VS",
		key: "vsSel",
		setEvent: "AP_VS_VAR_SET_ENGLISH",
		holdKey: "apVs",
		holdEvent: "AP_VS_HOLD",
		holdLabel: "VS",
		step: 100,
		bigStep: 500,
		min: -8000,
		max: 8000,
		format: (v) => (Math.round(v) > 0 ? "+" : "") + thousands(v),
		sync: () => 0,
	},
	spd: {
		icon: "spd",
		label: "IAS",
		key: "spdSel",
		setEvent: "AP_SPD_VAR_SET",
		holdKey: "apFlc",
		holdEvent: "FLIGHT_LEVEL_CHANGE",
		holdLabel: "FLC",
		step: 1,
		bigStep: 10,
		min: 0,
		max: 999,
		format: (v) => `${Math.round(v)} kt`,
		sync: (s) => Math.round(s.ias),
	},
	crs: {
		icon: "crs",
		label: "CRS",
		key: "crs1",
		setEvent: "VOR1_SET",
		holdKey: "apNav",
		holdEvent: "AP_NAV1_HOLD",
		holdLabel: "NAV",
		step: 1,
		bigStep: 10,
		min: 0,
		max: 360,
		wrap: true,
		format: deg,
		sync: (s) => s.heading,
	},
};

/** Rechnet den neuen Wert aus (rastet auf das Raster ein, Grad laufen rum). */
export function stepValue(def: ValueDef, current: number, delta: number, step: number): number {
	let v: number;
	if (def.wrap) {
		v = Math.round(current) + delta;
		v = ((v % 360) + 360) % 360;
	} else {
		// Erst addieren, dann in Drehrichtung aufs Raster einrasten:
		// 4950 + 100 -> 5000 (nicht 5100), 5000 + 100 -> 5100
		v = Math.round(current) + delta;
		v = delta > 0 ? Math.floor(v / step) * step : Math.ceil(v / step) * step;
		v = Math.min(def.max, Math.max(def.min, v));
	}
	return v;
}
