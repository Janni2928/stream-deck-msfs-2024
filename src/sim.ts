/**
 * Verbindung zum Microsoft Flight Simulator 2024 über SimConnect.
 *
 * - Verbindet sich automatisch (und immer wieder), sobald der Simulator läuft.
 * - Liest alle benötigten Sim-Variablen ~10x pro Sekunde (nur bei Änderung).
 *   Jede Variable hat ihre eigene Abfrage: Kennt ein Flugzeug eine Variable
 *   nicht, bleibt nur diese eine auf 0 – alle anderen funktionieren weiter.
 * - Schickt Ereignisse (K-Events) wie AP_MASTER oder GEAR_TOGGLE an den Sim.
 * - Kann Werte direkt setzen (z. B. Tankinhalt).
 */
import { EventEmitter } from "node:events";
import {
	open,
	Protocol,
	RawBuffer,
	SimConnectConstants,
	SimConnectDataType,
	SimConnectPeriod,
	DataRequestFlag,
	type SimConnectConnection,
} from "node-simconnect";
import streamDeck from "@elgato/streamdeck";

const log = streamDeck.logger.createScope("SimConnect");

/** Alle Tanks des klassischen Tanksystems (lesbar und beschreibbar, in Gallonen). */
export const TANKS = [
	"CENTER",
	"CENTER2",
	"CENTER3",
	"LEFT MAIN",
	"LEFT AUX",
	"LEFT TIP",
	"RIGHT MAIN",
	"RIGHT AUX",
	"RIGHT TIP",
	"EXTERNAL1",
	"EXTERNAL2",
] as const;

/** Alle Werte, die wir aus dem Simulator lesen: [Schlüssel, Sim-Variable, Einheit]. */
const VARS = [
	// Autopilot
	["apMaster", "AUTOPILOT MASTER", "Bool"],
	["apHdg", "AUTOPILOT HEADING LOCK", "Bool"],
	["apAlt", "AUTOPILOT ALTITUDE LOCK", "Bool"],
	["apNav", "AUTOPILOT NAV1 LOCK", "Bool"],
	["apApr", "AUTOPILOT APPROACH HOLD", "Bool"],
	["apVs", "AUTOPILOT VERTICAL HOLD", "Bool"],
	["apFlc", "AUTOPILOT FLIGHT LEVEL CHANGE", "Bool"],
	["apSpd", "AUTOPILOT AIRSPEED HOLD", "Bool"],
	["apYd", "AUTOPILOT YAW DAMPER", "Bool"],
	["apFd", "AUTOPILOT FLIGHT DIRECTOR ACTIVE", "Bool"],
	["apBc", "AUTOPILOT BACKCOURSE HOLD", "Bool"],
	["apLvl", "AUTOPILOT WING LEVELER", "Bool"],
	["apAt", "AUTOPILOT THROTTLE ARM", "Bool"],
	["hdgBug", "AUTOPILOT HEADING LOCK DIR", "Degrees"],
	["altSel", "AUTOPILOT ALTITUDE LOCK VAR", "Feet"],
	["vsSel", "AUTOPILOT VERTICAL HOLD VAR", "Feet/minute"],
	["spdSel", "AUTOPILOT AIRSPEED HOLD VAR", "Knots"],
	["crs1", "NAV OBS:1", "Degrees"],
	// Fahrwerk, Klappen, Bremse
	["gearHandle", "GEAR HANDLE POSITION", "Bool"],
	["gearPct", "GEAR TOTAL PCT EXTENDED", "Percent"],
	["gearRetractable", "IS GEAR RETRACTABLE", "Bool"],
	["onGround", "SIM ON GROUND", "Bool"],
	["parkBrake", "BRAKE PARKING POSITION", "Bool"],
	["spoilersArmed", "SPOILERS ARMED", "Bool"],
	["flapsIndex", "FLAPS HANDLE INDEX", "Number"],
	["flapsCount", "FLAPS NUM HANDLE POSITIONS", "Number"],
	// Lichter
	["lightLanding", "LIGHT LANDING", "Bool"],
	["lightTaxi", "LIGHT TAXI", "Bool"],
	["lightStrobe", "LIGHT STROBE", "Bool"],
	["lightNav", "LIGHT NAV", "Bool"],
	["lightBeacon", "LIGHT BEACON", "Bool"],
	["lightCabin", "LIGHT CABIN", "Bool"],
	["lightPanel", "LIGHT PANEL", "Bool"],
	["lightLogo", "LIGHT LOGO", "Bool"],
	["lightWing", "LIGHT WING", "Bool"],
	["lightRecog", "LIGHT RECOGNITION", "Bool"],
	// Elektrik, Systeme, Kabine
	["battery", "ELECTRICAL MASTER BATTERY", "Bool"],
	["alternator", "GENERAL ENG MASTER ALTERNATOR:1", "Bool"],
	["avionics", "AVIONICS MASTER SWITCH", "Bool"],
	["fuelPump", "GENERAL ENG FUEL PUMP SWITCH:1", "Bool"],
	["pitot", "PITOT HEAT", "Bool"],
	["antiIce", "GENERAL ENG ANTI ICE POSITION:1", "Bool"],
	["seatbelts", "CABIN SEATBELTS ALERT SWITCH", "Bool"],
	["noSmoking", "CABIN NO SMOKING ALERT SWITCH", "Bool"],
	["engRunning", "GENERAL ENG COMBUSTION:1", "Bool"],
	["pushback", "PUSHBACK STATE", "Enum"],
	["door", "EXIT OPEN:0", "Percent"],
	// Treibstoff
	["fuelTotal", "FUEL TOTAL QUANTITY", "Gallons"],
	["fuelCap", "FUEL TOTAL CAPACITY", "Gallons"],
	["fuelWeight", "FUEL TOTAL QUANTITY WEIGHT", "Pounds"],
	...TANKS.map((t, i) => [`tankCap${i}`, `FUEL TANK ${t} CAPACITY`, "Gallons"] as const),
	// Flugdaten
	["heading", "PLANE HEADING DEGREES MAGNETIC", "Degrees"],
	["altitude", "INDICATED ALTITUDE", "Feet"],
	["agl", "PLANE ALT ABOVE GROUND", "Feet"],
	["ias", "AIRSPEED INDICATED", "Knots"],
	["gs", "GROUND VELOCITY", "Knots"],
	["vsActual", "VERTICAL SPEED", "Feet/minute"],
	["windDir", "AMBIENT WIND DIRECTION", "Degrees"],
	["windSpd", "AMBIENT WIND VELOCITY", "Knots"],
	["oat", "AMBIENT TEMPERATURE", "Celsius"],
	["localTime", "LOCAL TIME", "Seconds"],
	["simRate", "SIMULATION RATE", "Number"],
	["tas", "AIRSPEED TRUE", "Knots"],
	["mach", "AIRSPEED MACH", "Mach"],
	["gforce", "G FORCE", "GForce"],
	["throttle", "GENERAL ENG THROTTLE LEVER POSITION:1", "Percent"],
	["rpm", "GENERAL ENG RPM:1", "Rpm"],
	["n1", "TURB ENG N1:1", "Percent"],
	["qnh", "KOHLSMAN SETTING MB:1", "Millibars"],
	["wpDist", "GPS WP DISTANCE", "Nautical miles"],
	["ete", "GPS ETE", "Seconds"],
	// Trimmung
	["elevTrim", "ELEVATOR TRIM PCT", "Percent"],
	["rudderTrim", "RUDDER TRIM PCT", "Percent"],
	["aileronTrim", "AILERON TRIM PCT", "Percent"],
	// Funk
	["com1Act", "COM ACTIVE FREQUENCY:1", "MHz"],
	["com1Stby", "COM STANDBY FREQUENCY:1", "MHz"],
	["com2Act", "COM ACTIVE FREQUENCY:2", "MHz"],
	["com2Stby", "COM STANDBY FREQUENCY:2", "MHz"],
	["nav1Act", "NAV ACTIVE FREQUENCY:1", "MHz"],
	["nav1Stby", "NAV STANDBY FREQUENCY:1", "MHz"],
	["nav2Act", "NAV ACTIVE FREQUENCY:2", "MHz"],
	["nav2Stby", "NAV STANDBY FREQUENCY:2", "MHz"],
	// Weitere Schalter
	["gpsNav", "GPS DRIVES NAV1", "Bool"],
	["smoke", "SMOKE ENABLE", "Bool"],
	["structDeice", "STRUCTURAL DEICE SWITCH", "Bool"],
	["slew", "IS SLEW ACTIVE", "Bool"],
	["spoilerPos", "SPOILERS HANDLE POSITION", "Percent"],
] as const;

/** Werte, die das Plugin selbst ausrechnet (Start, Landung). */
type DerivedKey = "paused" | "takeoffAt" | "landedAt" | "landingRate";
export type SimKey = (typeof VARS)[number][0] | DerivedKey;
export type SimState = Record<SimKey, number>;

/** Definitions-/Abfrage-IDs: 1..N = Lesen, 1000+ = Tanks schreiben. */
const TANK_WRITE_BASE = 1000;
const PAUSE_EVENT_ID = 1;
const RETRY_MS = 5000;

class Sim extends EventEmitter {
	/** Aktuelle Werte aus dem Sim (0, solange nicht verbunden). */
	readonly state = Object.fromEntries([
		...VARS.map(([k]) => [k, 0]),
		...(["paused", "takeoffAt", "landedAt", "landingRate"] as const).map((k) => [k, 0]),
	]) as SimState;
	/** Letzte Steigrate in der Luft – daraus wird die Landerate. */
	#lastAirVs = 0;
	/** Erst nach dem ersten Bodenwert wissen wir, ob wir stehen oder fliegen. */
	#groundKnown = false;
	connected = false;
	/** Name des Simulators, z. B. "SunRise" für MSFS 2024. */
	simName = "";

	#handle: SimConnectConnection | null = null;
	#eventIds = new Map<string, number>();
	#nextEventId = 100;
	#connecting = false;
	#timer: NodeJS.Timeout | null = null;
	#emitPending = false;

	/** Startet den (endlosen) Verbindungsversuch. */
	start(): void {
		void this.#tryConnect();
	}

	async #tryConnect(): Promise<void> {
		if (this.connected || this.#connecting) return;
		this.#connecting = true;
		try {
			const { recvOpen, handle } = await open("Stream Deck MSFS 2024", Protocol.KittyHawk);
			this.#handle = handle;
			this.#eventIds.clear();
			this.simName = recvOpen.applicationName;
			log.info(`Verbunden mit ${recvOpen.applicationName}`);

			// Jede Variable einzeln abonnieren (robust gegen unbekannte Variablen)
			VARS.forEach(([, name, unit], i) => {
				const id = i + 1;
				handle.addToDataDefinition(id, name, unit, SimConnectDataType.FLOAT64);
				handle.requestDataOnSimObject(
					id,
					id,
					SimConnectConstants.OBJECT_ID_USER,
					SimConnectPeriod.SIM_FRAME,
					DataRequestFlag.DATA_REQUEST_FLAG_CHANGED,
					0,
					5, // nur jedes 6. Frame -> ca. 10 Updates/s, schont CPU
				);
			});
			// Tanks zum Schreiben
			TANKS.forEach((t, i) => {
				handle.addToDataDefinition(TANK_WRITE_BASE + i, `FUEL TANK ${t} QUANTITY`, "Gallons", SimConnectDataType.FLOAT64);
			});
			// Pause-Zustand
			handle.subscribeToSystemEvent(PAUSE_EVENT_ID, "Pause");

			handle.on("simObjectData", (recv) => {
				const entry = VARS[recv.requestID - 1];
				if (!entry) return;
				const value = recv.data.readFloat64();
				if (entry[0] === "onGround") this.#groundChanged(value > 0.5);
				this.state[entry[0]] = value;
				if (entry[0] === "vsActual" && this.state.onGround < 0.5) this.#lastAirVs = value;
				this.#scheduleEmit();
			});
			handle.on("event", (ev) => {
				if (ev.clientEventId === PAUSE_EVENT_ID) {
					this.state.paused = ev.data ? 1 : 0;
					this.#scheduleEmit();
				}
			});
			handle.on("exception", (ex) => log.debug(`SimConnect-Hinweis: ${JSON.stringify(ex)}`));
			handle.on("quit", () => this.#lost("Simulator beendet"));
			handle.on("close", () => this.#lost("Verbindung geschlossen"));
			handle.on("error", (err) => this.#lost(`Fehler: ${String(err)}`));

			this.connected = true;
			this.emit("connection", true);
		} catch {
			// Sim läuft (noch) nicht -> später erneut versuchen.
			this.#scheduleRetry();
		} finally {
			this.#connecting = false;
		}
	}

	/** Start und Landung erkennen: Flugzeit und Landerate (ft/min beim Aufsetzen). */
	#groundChanged(nowOnGround: boolean): void {
		const wasOnGround = this.state.onGround > 0.5;
		const known = this.#groundKnown;
		this.#groundKnown = true;
		if (!known || wasOnGround === nowOnGround) return;
		if (!nowOnGround) {
			this.state.takeoffAt = Date.now();
			this.state.landedAt = 0;
		} else if (this.state.takeoffAt > 0) {
			this.state.landedAt = Date.now();
			this.state.landingRate = this.#lastAirVs;
			log.info(`Gelandet mit ${Math.round(this.#lastAirVs)} ft/min`);
		}
	}

	/** Viele Werte ändern sich gleichzeitig: nur einmal pro ~50 ms neu zeichnen. */
	#scheduleEmit(): void {
		if (this.#emitPending) return;
		this.#emitPending = true;
		setTimeout(() => {
			this.#emitPending = false;
			this.emit("update");
		}, 50);
	}

	#lost(reason: string): void {
		if (!this.connected) return;
		log.info(`Verbindung verloren: ${reason}`);
		this.connected = false;
		try {
			this.#handle?.close();
		} catch {
			/* egal */
		}
		this.#handle = null;
		this.#groundKnown = false;
		this.emit("connection", false);
		this.#scheduleRetry();
	}

	#scheduleRetry(): void {
		if (this.#timer) return;
		this.#timer = setTimeout(() => {
			this.#timer = null;
			void this.#tryConnect();
		}, RETRY_MS);
	}

	/**
	 * Schickt ein Sim-Ereignis (z. B. "AP_MASTER"). `value` darf auch negativ sein.
	 * Gibt false zurück, wenn kein Sim verbunden ist.
	 */
	send(eventName: string, value = 0): boolean {
		const handle = this.#handle;
		if (!this.connected || !handle) return false;
		let id = this.#eventIds.get(eventName);
		if (id === undefined) {
			id = this.#nextEventId++;
			handle.mapClientEventToSimEvent(id, eventName);
			this.#eventIds.set(eventName, id);
		}
		handle.transmitClientEvent(
			SimConnectConstants.OBJECT_ID_USER,
			id,
			Math.round(value) >>> 0, // negative Zahlen als Zweierkomplement
			1, // SIMCONNECT_GROUP_PRIORITY_HIGHEST
			16, // SIMCONNECT_EVENT_FLAG_GROUPID_IS_PRIORITY
		);
		return true;
	}

	/**
	 * Füllt alle Tanks auf `percent` Prozent ihres Fassungsvermögens.
	 * Schreibt die Tankinhalte direkt; zusätzlich (bei 100 %) das Sim-Ereignis
	 * ADD_FUEL_QUANTITY für Flugzeuge mit neuem Tanksystem.
	 */
	refuel(percent = 100): boolean {
		const handle = this.#handle;
		if (!this.connected || !handle) return false;
		const frac = Math.min(1, Math.max(0, percent / 100));
		TANKS.forEach((_, i) => {
			const cap = this.state[`tankCap${i}` as SimKey];
			if (!(cap > 0)) return;
			const buf = new RawBuffer(8);
			buf.writeFloat64(cap * frac);
			handle.setDataOnSimObject(TANK_WRITE_BASE + i, SimConnectConstants.OBJECT_ID_USER, {
				buffer: buf,
				arrayCount: 0,
				tagged: false,
			});
		});
		if (frac >= 1) this.send("ADD_FUEL_QUANTITY", 65535);
		return true;
	}

	/** Setzt einen Wert lokal sofort (damit die Tasten ohne Verzögerung reagieren). */
	setLocal(key: SimKey, value: number): void {
		this.state[key] = value;
		this.#scheduleEmit();
	}
}

export const sim = new Sim();
sim.setMaxListeners(200);
