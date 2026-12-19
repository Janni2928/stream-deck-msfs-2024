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
	gpsnav: ap("GPS/NAV", "TOGGLE_GPS_DRIVES_NAV1", "gpsNav"),
	// Flugzeug
	park: { label: "BRAKE", event: "PARKING_BRAKES", key: "parkBrake", color: COLORS.plane },
	spoilers: { label: "SPLR", event: "SPOILERS_ARM_TOGGLE", key: "spoilersArmed", color: COLORS.plane },
	smoke: { label: "RAUCH", event: "SMOKE_TOGGLE", key: "smoke", color: COLORS.plane },
	// Elektrik & Systeme
	battery: elec("BATT", "TOGGLE_MASTER_BATTERY", "battery"),
	alternator: elec("ALT GEN", "TOGGLE_MASTER_ALTERNATOR", "alternator"),
	avionics: elec("AVIONIK", "TOGGLE_AVIONICS_MASTER", "avionics"),
	fuelpump: elec("PUMPE", "FUEL_PUMP", "fuelPump"),
	pitot: elec("PITOT", "PITOT_HEAT_TOGGLE", "pitot"),
	antiice: elec("ANTI-ICE", "ANTI_ICE_TOGGLE", "antiIce"),
	deice: elec("DE-ICE", "TOGGLE_STRUCTURAL_DEICE", "structDeice"),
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
	baro: { label: "BARO", color: COLORS.elec, run: () => ({ event: "BAROMETRIC" }), value: (s) => `${Math.round(s.qnh)} hPa` },
	std: { label: "STD 1013",color: COLORS.elec, run: () => ({ event: "BAROMETRIC_STD_PRESSURE" }), state: (s) => Math.abs(s.qnh - 1013.25) < 0.5 },
	apoff: { label: "AP AUS", color: COLORS.ap, run: () => ({ event: "AUTOPILOT_OFF" }), state: (s) => s.apMaster > 0.5 },
	cut: { label: "LEERLAUF", color: COLORS.plane, run: () => ({ event: "THROTTLE_CUT" }), value: (s) => `${Math.round(s.throttle)} %` },
	full: { label: "VOLLGAS", color: COLORS.plane, run: () => ({ event: "THROTTLE_FULL" }), value: (s) => `${Math.round(s.throttle)} %` },
	spoiler: {
		label: (s) => (s.spoilerPos > 5 ? "SPOILER EIN" : "SPOILER AUS"),
		icon: "spoilers",
		color: COLORS.plane,
		run: () => ({ event: "SPOILERS_TOGGLE" }),
		state: (s) => s.spoilerPos > 5,
	},
	slew: { label: "SLEW", color: COLORS.sim, run: () => ({ event: "SLEW_TOGGLE" }), state: (s) => s.slew > 0.5 },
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
export type InfoDef = {
	label: string;
	icon?: string;
	value: (s: SimState) => string;
	unit: string | ((s: SimState) => string);
	/** Farbe der Einheit/Bewertung – optional, z. B. grün bei weicher Landung. */
	tone?: (s: SimState) => string;
};

const n0 = (v: number): string => Math.round(v).toLocaleString("de-DE");
const pad3 = (v: number): string => String(((Math.round(v) % 360) + 360) % 360).padStart(3, "0");
const hm = (sec: number): string => {
	const t = Math.max(0, Math.floor(sec));
	return `${Math.floor(t / 3600)}:${String(Math.floor(t / 60) % 60).padStart(2, "0")}`;
};

/** Bewertung der Landerate (ft/min, negativ = sinken). */
export function landingGrade(rate: number): { text: string; color: string } {
	const r = Math.abs(rate);
	if (r <= 120) return { text: "BUTTER", color: "#33f07a" };
	if (r <= 250) return { text: "GUT", color: "#33f07a" };
	if (r <= 450) return { text: "OK", color: "#ffb52e" };
	return { text: "HART", color: "#ff5252" };
}

/** Flugzeit seit dem Abheben (bis zur Landung), in Sekunden; -1 = noch nicht gestartet. */
export function flightSeconds(s: SimState, now = Date.now()): number {
	if (!(s.takeoffAt > 0)) return -1;
	return ((s.landedAt > 0 ? s.landedAt : now) - s.takeoffAt) / 1000;
}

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
	tas: { label: "TAS",value: (s) => n0(s.tas), unit: "kt wahr" },
	mach: { label: "MACH",value: (s) => s.mach.toFixed(2).replace(".", ","), unit: "Mach" },
	gforce: { label: "G", value: (s) => s.gforce.toFixed(1).replace(".", ","), unit: "g", tone: (s) => (s.gforce > 2.5 || s.gforce < -0.5 ? "#ff5252" : "#e8edf5") },
	throttle: { label: "GAS", icon: "full", value: (s) => `${Math.round(s.throttle)}`, unit: "% Schub" },
	rpm: { label: "RPM", icon: "engine", value: (s) => n0(s.rpm), unit: "U/min" },
	n1: { label: "N1", icon: "engine", value: (s) => s.n1.toFixed(1).replace(".", ","), unit: "%" },
	qnh: { label: "QNH", icon: "baro", value: (s) => `${Math.round(s.qnh)}`, unit: "hPa" },
	wpdist: { label: "WPT", icon: "wp", value: (s) => (s.wpDist >= 100 ? n0(s.wpDist) : s.wpDist.toFixed(1).replace(".", ",")), unit: "NM bis Wegpunkt" },
	ete: { label: "ETE", icon: "time", value: (s) => (s.ete > 0 ? hm(s.ete) : "--:--"), unit: "bis zum Ziel" },
	flighttime: {
		label: "FLUGZEIT",
		value: (s) => {
			const sec = flightSeconds(s);
			return sec < 0 ? "--:--" : hm(sec);
		},
		unit: (s) => (s.takeoffAt > 0 ? (s.landedAt > 0 ? "gelandet" : "seit dem Start") : "noch am Boden"),
	},
	landing: {
		label: "LANDUNG",
		value: (s) => (s.landedAt > 0 ? (Math.round(s.landingRate) > 0 ? "+" : "") + n0(s.landingRate) : "---"),
		unit: (s) => (s.landedAt > 0 ? `ft/min · ${landingGrade(s.landingRate).text}` : "noch keine"),
		tone: (s) => (s.landedAt > 0 ? landingGrade(s.landingRate).color : "#e8edf5"),
	},
};

// ---------------------------------------------------------------------------
// Trimmung
// ---------------------------------------------------------------------------

export type TrimDef = {
	label: string;
	key: SimKey;
	/** Ereignis für "plus" (Nase hoch / rechts) und "minus". */
	plus: string;
	minus: string;
	plusLabel: string;
	minusLabel: string;
	/** Setzt die Trimmung direkt (−16383 … 16383), für "Mitte". */
	setEvent: string;
};

export const TRIMS: Record<string, TrimDef> = {
	elev: { label: "TRIM", key: "elevTrim", plus: "ELEV_TRIM_UP", minus: "ELEV_TRIM_DN", plusLabel: "▲ NASE HOCH", minusLabel: "▼ NASE RUNTER", setEvent: "ELEVATOR_TRIM_SET" },
	rudder: { label: "SEITE", key: "rudderTrim", plus: "RUDDER_TRIM_RIGHT", minus: "RUDDER_TRIM_LEFT", plusLabel: "RECHTS ▶", minusLabel: "◀ LINKS", setEvent: "RUDDER_TRIM_SET" },
	aileron: { label: "QUER", key: "aileronTrim", plus: "AILERON_TRIM_RIGHT", minus: "AILERON_TRIM_LEFT", plusLabel: "RECHTS ▶", minusLabel: "◀ LINKS", setEvent: "AILERON_TRIM_SET" },
};

// ---------------------------------------------------------------------------
// Funk
// ---------------------------------------------------------------------------

export type RadioDef = {
	label: string;
	active: SimKey;
	standby: SimKey;
	swap: string;
	wholeInc: string;
	wholeDec: string;
	fractInc: string;
	fractDec: string;
	/** Nachkommastellen: COM 3 (8,33-kHz-Raster), NAV 2. */
	digits: number;
};

const com = (n: "" | "2", i: 1 | 2): RadioDef => ({
	label: `COM${i}`,
	active: `com${i}Act`,
	standby: `com${i}Stby`,
	swap: n ? "COM2_RADIO_SWAP" : "COM_STBY_RADIO_SWAP",
	wholeInc: `COM${n}_RADIO_WHOLE_INC`,
	wholeDec: `COM${n}_RADIO_WHOLE_DEC`,
	fractInc: `COM${n}_RADIO_FRACT_INC`,
	fractDec: `COM${n}_RADIO_FRACT_DEC`,
	digits: 3,
});
const nav = (i: 1 | 2): RadioDef => ({
	label: `NAV${i}`,
	active: `nav${i}Act`,
	standby: `nav${i}Stby`,
	swap: `NAV${i}_RADIO_SWAP`,
	wholeInc: `NAV${i}_RADIO_WHOLE_INC`,
	wholeDec: `NAV${i}_RADIO_WHOLE_DEC`,
	fractInc: `NAV${i}_RADIO_FRACT_INC`,
	fractDec: `NAV${i}_RADIO_FRACT_DEC`,
	digits: 2,
});

export const RADIOS: Record<string, RadioDef> = { com1: com("", 1), com2: com("2", 2), nav1: nav(1), nav2: nav(2) };

export const freq = (mhz: number, digits: number): string => (mhz > 0 ? mhz.toFixed(digits) : "---");

export type ValueDef = {
	/** Name des Symbols (siehe icons.ts). */
	icon: string;
	label: string;
	key: SimKey;
	/** Ereignis, das den neuen Wert direkt setzt. */
	setEvent: string;
	/** Zugehöriger AP-Modus (Lampe + Ein/Aus). Ohne holdKey: einfacher Knopf ohne Lampe. */
	holdKey?: SimKey;
	holdEvent: string;
	holdLabel: string;
	/** Rechnet den Wert in den Ereigniswert um (z. B. hPa × 16). */
	eventValue?: (v: number) => number;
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
	qnh: {
		icon: "baro",
		label: "QNH",
		key: "qnh",
		setEvent: "KOHLSMAN_SET",
		holdEvent: "BAROMETRIC",
		holdLabel: "AUTO",
		eventValue: (v) => v * 16,
		step: 1,
		bigStep: 10,
		min: 900,
		max: 1100,
		format: (v) => `${Math.round(v)} hPa`,
		sync: () => 1013,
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
