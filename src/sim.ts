/**
 * Verbindung zum Microsoft Flight Simulator 2024 über SimConnect.
 *
 * - Verbindet sich automatisch (und immer wieder), sobald der Simulator läuft.
 * - Liest alle benötigten Sim-Variablen ~10x pro Sekunde (nur bei Änderung).
 * - Schickt Ereignisse (K-Events) wie AP_MASTER oder GEAR_TOGGLE an den Sim.
 */
import { EventEmitter } from "node:events";
import {
	open,
	Protocol,
	SimConnectConstants,
	SimConnectDataType,
	SimConnectPeriod,
	DataRequestFlag,
	type SimConnectConnection,
} from "node-simconnect";
import streamDeck from "@elgato/streamdeck";

const log = streamDeck.logger.createScope("SimConnect");

/** Alle Werte, die wir aus dem Simulator lesen. Reihenfolge = Reihenfolge im Datenpaket. */
const VARS = [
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
	["gearHandle", "GEAR HANDLE POSITION", "Bool"],
	["gearPct", "GEAR TOTAL PCT EXTENDED", "Percent"],
	["gearRetractable", "IS GEAR RETRACTABLE", "Bool"],
	["onGround", "SIM ON GROUND", "Bool"],
	["parkBrake", "BRAKE PARKING POSITION", "Bool"],
	["lightLanding", "LIGHT LANDING", "Bool"],
	["lightTaxi", "LIGHT TAXI", "Bool"],
	["lightStrobe", "LIGHT STROBE", "Bool"],
	["lightNav", "LIGHT NAV", "Bool"],
	["lightBeacon", "LIGHT BEACON", "Bool"],
	["spoilersArmed", "SPOILERS ARMED", "Bool"],
	["flapsIndex", "FLAPS HANDLE INDEX", "Number"],
	["flapsCount", "FLAPS NUM HANDLE POSITIONS", "Number"],
	["heading", "PLANE HEADING DEGREES MAGNETIC", "Degrees"],
	["altitude", "INDICATED ALTITUDE", "Feet"],
	["ias", "AIRSPEED INDICATED", "Knots"],
] as const;

export type SimKey = (typeof VARS)[number][0];
export type SimState = Record<SimKey, number>;

const DEF_ID = 1;
const REQ_ID = 1;
const RETRY_MS = 5000;

class Sim extends EventEmitter {
	/** Aktuelle Werte aus dem Sim (0, solange nicht verbunden). */
	readonly state = Object.fromEntries(VARS.map(([k]) => [k, 0])) as SimState;
	connected = false;
	/** Name des Simulators, z. B. "SunRise" für MSFS 2024. */
	simName = "";

	#handle: SimConnectConnection | null = null;
	#eventIds = new Map<string, number>();
	#nextEventId = 100;
	#connecting = false;
	#timer: NodeJS.Timeout | null = null;

	/** Startet den (endlosen) Verbindungsversuch. */
	start(): void {
		void this.#tryConnect();
	}

	async #tryConnect(): Promise<void> {
		if (this.connected || this.#connecting) return;
		this.#connecting = true;
		try {
			const { recvOpen, handle } = await open("Stream Deck Flight Deck", Protocol.KittyHawk);
			this.#handle = handle;
			this.#eventIds.clear();
			this.simName = recvOpen.applicationName;
			log.info(`Verbunden mit ${recvOpen.applicationName}`);

			for (const [, name, unit] of VARS) {
				handle.addToDataDefinition(DEF_ID, name, unit, SimConnectDataType.FLOAT64);
			}
			handle.requestDataOnSimObject(
				REQ_ID,
				DEF_ID,
				SimConnectConstants.OBJECT_ID_USER,
				SimConnectPeriod.SIM_FRAME,
				DataRequestFlag.DATA_REQUEST_FLAG_CHANGED,
				0,
				5, // nur jedes 6. Frame -> ca. 10 Updates/s, schont CPU
			);

			handle.on("simObjectData", (recv) => {
				if (recv.requestID !== REQ_ID) return;
				for (const [key] of VARS) this.state[key] = recv.data.readFloat64();
				this.emit("update");
			});
			handle.on("exception", (ex) => log.warn(`SimConnect-Fehler: ${JSON.stringify(ex)}`));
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

	/** Setzt einen Wert lokal sofort (damit die Tasten ohne Verzögerung reagieren). */
	setLocal(key: SimKey, value: number): void {
		this.state[key] = value;
		this.emit("update");
	}
}

export const sim = new Sim();
sim.setMaxListeners(200);
