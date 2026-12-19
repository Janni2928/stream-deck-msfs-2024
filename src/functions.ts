/** Was die Tasten im Simulator tun: Ereignisnamen und zugehörige Sim-Variablen. */
import type { SimKey, SimState } from "./sim";

/** Farben je Bereich: so erkennt man auf einen Blick, wozu eine Taste gehört. */
export const COLORS = {
	ap: "#33f07a", // Autopilot: grün
	light: "#ffd23f", // Lichter: gelb
	elec: "#3fc8ff", // Elektrik & Systeme: blau
	plane: "#ff8a3d", // Flugzeug: orange
	cabin: "#c58cff", // Kabine: lila
	sim: "#8ea2ff", // Simulator: hellblau
	fuel: "#ffb52e", // Treibstoff: bernstein
	info: "#e8edf5", // Anzeigen: weiß
} as const;

export type ToggleDef = { label: string; event: string; key: SimKey; color: string };

const ap = (label: string, event: string, key: SimKey): ToggleDef => ({ label, event, key, color: COLORS.ap });
const light = (label: string, event: string, key: SimKey): ToggleDef => ({ label, event, key, color: COLORS.light });
const elec = (label: string, event: string, key: SimKey): ToggleDef => ({ label, event, key, color: COLORS.elec });

/** Ein/Aus-Funktionen für die "Schalter"-Taste. Schlüssel = Symbolname. */
export const TOGGLES: Record<string, ToggleDef> = {
	// Autopilot
	ap: ap("AP", "AP_MASTER", "apMaster"),
	fd: ap("FD", "TOGGLE_FLIGHT_DIRECTOR", "apFd"),
	hdg: ap("HDG", "AP_HDG_HOLD", "apHdg"),
	nav: ap("NAV", "AP_NAV1_HOLD", "apNav"),
	apr: ap("APR", "AP_APR_HOLD", "apApr"),
	bc: ap("REV", "AP_BC_HOLD", "apBc"),
	alt: ap("ALT", "AP_ALT_HOLD", "apAlt"),
	vs: ap("VS", "AP_VS_HOLD", "apVs"),
	flc: ap("FLC", "FLIGHT_LEVEL_CHANGE", "apFlc"),
	spd: ap("SPD", "AP_PANEL_SPEED_HOLD", "apSpd"),
	yd: ap("YD", "YAW_DAMPER_TOGGLE", "apYd"),
	lvl: ap("LVL", "AP_WING_LEVELER", "apLvl"),
	at: ap("A/T", "AUTO_THROTTLE_ARM", "apAt"),
	// Flugzeug
	park: { label: "BRAKE", event: "PARKING_BRAKES", key: "parkBrake", color: COLORS.plane },
	spoilers: { label: "SPLR", event: "SPOILERS_ARM_TOGGLE", key: "spoilersArmed", color: COLORS.plane },
	// Elektrik & Systeme
	battery: elec("BATT", "TOGGLE_MASTER_BATTERY", "battery"),
	alternator: elec("ALT GEN", "TOGGLE_MASTER_ALTERNATOR", "alternator"),
	avionics: elec("AVIONIK", "TOGGLE_AVIONICS_MASTER", "avionics"),
	fuelpump: elec("PUMPE", "FUEL_PUMP", "fuelPump"),
	pitot: elec("PITOT", "PITOT_HEAT_TOGGLE", "pitot"),
	antiice: elec("ANTI-ICE", "ANTI_ICE_TOGGLE", "antiIce"),
	// Kabine
	seatbelt: { label: "GURTE", event: "CABIN_SEATBELTS_ALERT_SWITCH_TOGGLE", key: "seatbelts", color: COLORS.cabin },
	nosmoking: { label: "RAUCHEN", event: "CABIN_NO_SMOKING_ALERT_SWITCH_TOGGLE", key: "noSmoking", color: COLORS.cabin },
	// Lichter
	ldg: light("LDG", "LANDING_LIGHTS_TOGGLE", "lightLanding"),
	taxi: light("TAXI", "TOGGLE_TAXI_LIGHTS", "lightTaxi"),
	strobe: light("STRB", "STROBES_TOGGLE", "lightStrobe"),
	navlt: light("NAV LT", "TOGGLE_NAV_LIGHTS", "lightNav"),
	beacon: light("BCN", "TOGGLE_BEACON_LIGHTS", "lightBeacon"),
	cabinlt: light("KABINE", "TOGGLE_CABIN_LIGHTS", "lightCabin"),
	panel: light("PANEL", "PANEL_LIGHTS_TOGGLE", "lightPanel"),
	logo: light("LOGO", "TOGGLE_LOGO_LIGHTS", "lightLogo"),
	wing: light("WING", "TOGGLE_WING_LIGHTS", "lightWing"),
	recog: light("RECOG", "TOGGLE_RECOGNITION_LIGHTS", "lightRecog"),
};

/** Ein Befehl: führt etwas aus, zeigt optional einen Zustand oder Wert. */
export type CommandDef = {
	label: string | ((s: SimState) => string);
	color: string;
	/** Name des Symbols; darf vom Zustand abhängen (Motor an/aus). */
	icon?: string | ((s: SimState) => string);
	/** Was beim Drücken passiert. */
	run: (s: SimState) => { event?: string; value?: number; refuel?: number };
	/** Leuchtbalken (an/aus) – optional. */
	state?: (s: SimState) => boolean;
	/** Kleiner Wert unten (z. B. Tankfüllung) – optional. */
	value?: (s: SimState) => string;
};

const fuelPct = (s: SimState): number => (s.fuelCap > 0 ? (s.fuelTotal / s.fuelCap) * 100 : 0);
const rate = (s: SimState): string => {
	const r = s.simRate || 1;
	return `${r >= 1 ? Math.round(r * 10) / 10 : r.toFixed(2).replace(/0$/, "")}x`.replace(".", ",");
};

/** Einmal-Befehle für die "Befehl"-Taste. Schlüssel = Symbolname. */
export const COMMANDS: Record<string, CommandDef> = {
	fuel: {
		label: "TANKEN",
		color: COLORS.fuel,
		run: () => ({ refuel: 100 }),
		value: (s) => `${Math.round(fuelPct(s))} %`,
	},
	fuel50: {
		label: "TANK 50%",
		icon: "fuel",
		color: COLORS.fuel,
		run: () => ({ refuel: 50 }),
		value: (s) => `${Math.round(fuelPct(s))} %`,
	},
	repair: { label: "REPARATUR", color: COLORS.fuel, run: () => ({ event: "REPAIR_AND_REFUEL" }) },
	engine: {
		label: (s) => (s.engRunning > 0.5 ? "MOTOR AUS" : "AUTOSTART"),
		color: COLORS.plane,
		run: (s) => ({ event: s.engRunning > 0.5 ? "ENGINE_AUTO_SHUTDOWN" : "ENGINE_AUTO_START" }),
		state: (s) => s.engRunning > 0.5,
	},
	pushback: {
		label: "PUSHBACK",
		color: COLORS.plane,
		run: () => ({ event: "TOGGLE_PUSHBACK" }),
		// PUSHBACK STATE: 0 = gerade, 1 = links, 2 = rechts, 3 = kein Pushback
		state: (s) => s.onGround > 0.5 && Math.round(s.pushback) !== 3,
	},
	jetway: { label: "JETWAY", color: COLORS.cabin, run: () => ({ event: "TOGGLE_JETWAY" }) },
	door: {
		label: "TÜR",
		color: COLORS.cabin,
		run: () => ({ event: "TOGGLE_AIRCRAFT_EXIT", value: 1 }),
		state: (s) => s.door > 50,
	},
	baro: { label: "BARO", color: COLORS.elec, run: () => ({ event: "BAROMETRIC" }) },
	pause: {
		label: (s) => (s.paused ? "WEITER" : "PAUSE"),
		color: COLORS.sim,
		icon: (s) => (s.paused ? "play" : "pause"),
		run: () => ({ event: "PAUSE_TOGGLE" }),
		state: (s) => s.paused > 0,
	},
	rateup: { label: "ZEIT +", color: COLORS.sim, run: () => ({ event: "SIM_RATE_INCR" }), value: rate },
	ratedown: { label: "ZEIT −", color: COLORS.sim, run: () => ({ event: "SIM_RATE_DECR" }), value: rate },
};

/** Reine Anzeige-Tasten. Schlüssel = Symbolname. */
export type InfoDef = { label: string; icon?: string; value: (s: SimState) => string; unit: string };

const n0 = (v: number): string => Math.round(v).toLocaleString("de-DE");
const pad3 = (v: number): string => String(((Math.round(v) % 360) + 360) % 360).padStart(3, "0");

export const INFOS: Record<string, InfoDef> = {
	fuel: { label: "FUEL", value: (s) => `${Math.round(fuelPct(s))}`, unit: "%" },
	fuelgal: { label: "FUEL", icon: "fuel", value: (s) => n0(s.fuelTotal), unit: "gal" },
	fuelkg: { label: "FUEL", icon: "fuel", value: (s) => n0(s.fuelWeight * 0.4536), unit: "kg" },
	altitude: { label: "ALT", icon: "alt", value: (s) => n0(s.altitude), unit: "ft" },
	agl: { label: "AGL", value: (s) => n0(Math.max(0, s.agl)), unit: "ft" },
	ias: { label: "IAS", icon: "spd", value: (s) => n0(s.ias), unit: "kt" },
	gs: { label: "GS", value: (s) => n0(s.gs), unit: "kt" },
	vsact: { label: "V/S", icon: "vs", value: (s) => (Math.round(s.vsActual / 10) * 10 > 0 ? "+" : "") + n0(Math.round(s.vsActual / 10) * 10), unit: "ft/min" },
	heading: { label: "HDG", icon: "hdg", value: (s) => `${pad3(s.heading)}°`, unit: "magnetisch" },
	wind: { label: "WIND", value: (s) => `${pad3(s.windDir)}°/${Math.round(s.windSpd)}`, unit: "kt" },
	oat: { label: "OAT", value: (s) => `${Math.round(s.oat)}°`, unit: "Celsius" },
	time: {
		label: "ZEIT",
		value: (s) => {
			const t = Math.max(0, Math.floor(s.localTime));
			return `${String(Math.floor(t / 3600) % 24).padStart(2, "0")}:${String(Math.floor(t / 60) % 60).padStart(2, "0")}`;
		},
		unit: "Ortszeit",
	},
	simrate: { label: "SIM-ZEIT", icon: "rateup", value: rate, unit: "Geschwindigkeit" },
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
