/** Alle Stream-Deck-Aktionen des Plugins. */
import {
	SingletonAction,
	type DialAction,
	type DialDownEvent,
	type DialRotateEvent,
	type DidReceiveSettingsEvent,
	type KeyAction,
	type KeyDownEvent,
	type KeyUpEvent,
	type TouchTapEvent,
	type WillAppearEvent,
	type WillDisappearEvent,
} from "@elgato/streamdeck";
import { sim } from "./sim";
import { COLORS, COMMANDS, INFOS, TOGGLES, VALUES, stepValue, type ValueDef } from "./functions";
import { commandKey, dialCanvas, flapsKey, gearKey, infoKey, toggleKey, valueKey } from "./render";

const UUID = "com.flightdeck.msfs";

type AnyAction<S extends Settings> = KeyAction<S> | DialAction<S>;
// eslint-disable-next-line @typescript-eslint/no-explicit-any
type Settings = Record<string, any>;

/**
 * Basis für alle Aktionen: merkt sich die Einstellungen jeder Taste
 * und zeichnet sie neu, sobald sich im Sim etwas ändert.
 */
abstract class SimAction<S extends Settings> extends SingletonAction<S> {
	protected readonly settingsById = new Map<string, S>();
	readonly #lastImage = new Map<string, string>();

	constructor() {
		super();
		const refresh = (): void => this.refresh();
		sim.on("update", refresh);
		sim.on("connection", refresh);
	}

	/** Liefert das Bild (data-URI) für die gegebenen Einstellungen. */
	protected abstract image(settings: S): string;

	override onWillAppear(ev: WillAppearEvent<S>): void {
		this.settingsById.set(ev.action.id, ev.payload.settings ?? ({} as S));
		this.#lastImage.delete(ev.action.id);
		this.draw(ev.action as AnyAction<S>);
	}

	override onWillDisappear(ev: WillDisappearEvent<S>): void {
		this.settingsById.delete(ev.action.id);
		this.#lastImage.delete(ev.action.id);
	}

	override onDidReceiveSettings(ev: DidReceiveSettingsEvent<S>): void {
		this.settingsById.set(ev.action.id, ev.payload.settings ?? ({} as S));
		this.draw(ev.action as AnyAction<S>);
	}

	protected settingsOf(id: string): S {
		return this.settingsById.get(id) ?? ({} as S);
	}

	protected refresh(): void {
		for (const a of this.actions) this.draw(a as AnyAction<S>);
	}

	protected draw(action: AnyAction<S>): void {
		const img = this.image(this.settingsOf(action.id));
		if (this.#lastImage.get(action.id) === img) return;
		this.#lastImage.set(action.id, img);
		if (action.isKey()) void action.setImage(img);
		else if (action.isDial()) void action.setFeedback({ canvas: img });
	}
}

/** Prüft die Verbindung; zeigt sonst das gelbe Warndreieck. */
function needSim(action: { showAlert(): Promise<void> }): boolean {
	if (sim.connected) return true;
	void action.showAlert();
	return false;
}

// ---------------------------------------------------------------------------
// Schalter: AP, HDG, NAV, ... Lichter, Parkbremse
// ---------------------------------------------------------------------------

type ToggleSettings = { fn?: string; label?: string };

export class ToggleAction extends SimAction<ToggleSettings> {
	override readonly manifestId = `${UUID}.toggle`;

	protected image(s: ToggleSettings): string {
		const fn = TOGGLES[s.fn ?? "ap"] ? (s.fn ?? "ap") : "ap";
		const def = TOGGLES[fn];
		return toggleKey(fn, s.label?.trim() || def.label, sim.state[def.key] > 0.5, sim.connected, def.color);
	}

	override onKeyDown(ev: KeyDownEvent<ToggleSettings>): void {
		if (!needSim(ev.action)) return;
		const def = TOGGLES[ev.payload.settings.fn ?? "ap"] ?? TOGGLES.ap;
		sim.send(def.event);
	}
}

// ---------------------------------------------------------------------------
// Befehle: Tanken, Reparatur, Motor-Autostart, Pushback, Tür, Pause, Sim-Zeit ...
// ---------------------------------------------------------------------------

type CommandSettings = { cmd?: string; label?: string };

function commandOf(cmd?: string): [string, (typeof COMMANDS)[string]] {
	const key = cmd && COMMANDS[cmd] ? cmd : "fuel";
	return [key, COMMANDS[key]];
}

export class CommandAction extends SimAction<CommandSettings> {
	override readonly manifestId = `${UUID}.command`;

	protected image(s: CommandSettings): string {
		const [key, def] = commandOf(s.cmd);
		const st = sim.state;
		const label = s.label?.trim() || (typeof def.label === "function" ? def.label(st) : def.label);
		const iconName = typeof def.icon === "function" ? def.icon(st) : (def.icon ?? key);
		return commandKey(iconName, label, def.color, sim.connected, def.state?.(st), def.value?.(st));
	}

	override onKeyDown(ev: KeyDownEvent<CommandSettings>): void {
		if (!needSim(ev.action)) return;
		const [, def] = commandOf(ev.payload.settings.cmd);
		const what = def.run(sim.state);
		if (what.refuel !== undefined) sim.refuel(what.refuel);
		if (what.event) sim.send(what.event, what.value ?? 0);
		void ev.action.showOk();
	}
}

// ---------------------------------------------------------------------------
// Anzeigen: Tank, Höhe, Geschwindigkeit, Wind, Temperatur, Uhrzeit ...
// ---------------------------------------------------------------------------

type InfoSettings = { show?: string };

export class InfoAction extends SimAction<InfoSettings> {
	override readonly manifestId = `${UUID}.info`;

	protected image(s: InfoSettings): string {
		const key = s.show && INFOS[s.show] ? s.show : "fuel";
		const def = INFOS[key];
		return infoKey(def.icon ?? key, def.label, def.value(sim.state), def.unit, COLORS.info, sim.connected);
	}
}

// ---------------------------------------------------------------------------
// AP-Werte als Taste: HDG/ALT/VS/IAS/CRS  (+ / − / Modus / Sync)
// ---------------------------------------------------------------------------

type ValueSettings = { target?: string; mode?: "inc" | "dec" | "hold" | "sync"; step?: string | number };

function valueDef(target?: string): ValueDef {
	return VALUES[target ?? "hdg"] ?? VALUES.hdg;
}

function stepOf(def: ValueDef, raw: unknown): number {
	const n = Number(raw);
	return Number.isFinite(n) && n > 0 ? n : def.step;
}

function applyDelta(def: ValueDef, delta: number, step: number): void {
	const v = stepValue(def, sim.state[def.key], delta, step);
	sim.send(def.setEvent, v);
	sim.setLocal(def.key, v);
}

function applySync(def: ValueDef): void {
	const v = def.wrap ? ((Math.round(def.sync(sim.state)) % 360) + 360) % 360 : def.sync(sim.state);
	sim.send(def.setEvent, v);
	sim.setLocal(def.key, v);
}

export class ValueAction extends SimAction<ValueSettings> {
	override readonly manifestId = `${UUID}.value`;
	/** Gedrückt halten = Wert läuft weiter. */
	readonly #repeat = new Map<string, NodeJS.Timeout>();

	protected image(s: ValueSettings): string {
		const def = valueDef(s.target);
		const step = stepOf(def, s.step);
		const holdOn = sim.state[def.holdKey] > 0.5;
		const mode = s.mode ?? "hold";
		const hint =
			mode === "inc" ? `▲ +${step}` : mode === "dec" ? `▼ −${step}` : mode === "sync" ? "SYNC" : `${def.holdLabel} ${holdOn ? "AN" : "AUS"}`;
		const hintColor = mode === "hold" ? (holdOn ? "on" : "off") : "amber";
		return valueKey(def.icon, def.label, def.format(sim.state[def.key]), hint, hintColor, holdOn, sim.connected);
	}

	override onKeyDown(ev: KeyDownEvent<ValueSettings>): void {
		if (!needSim(ev.action)) return;
		const s = ev.payload.settings;
		const def = valueDef(s.target);
		const step = stepOf(def, s.step);
		switch (s.mode ?? "hold") {
			case "hold":
				sim.send(def.holdEvent);
				return;
			case "sync":
				applySync(def);
				return;
			case "inc":
			case "dec": {
				const delta = s.mode === "inc" ? step : -step;
				applyDelta(def, delta, step);
				this.#stopRepeat(ev.action.id);
				const id = ev.action.id;
				// Nach 0,4 s gedrückt halten: schnell weiterzählen
				const t = setTimeout(() => {
					this.#repeat.set(
						id,
						setInterval(() => applyDelta(def, delta, step), 90),
					);
				}, 400);
				this.#repeat.set(id, t);
				return;
			}
		}
	}

	override onKeyUp(ev: KeyUpEvent<ValueSettings>): void {
		this.#stopRepeat(ev.action.id);
	}

	override onWillDisappear(ev: WillDisappearEvent<ValueSettings>): void {
		this.#stopRepeat(ev.action.id);
		super.onWillDisappear(ev);
	}

	#stopRepeat(id: string): void {
		const t = this.#repeat.get(id);
		if (t) {
			clearTimeout(t);
			clearInterval(t);
			this.#repeat.delete(id);
		}
	}
}

// ---------------------------------------------------------------------------
// Drehregler (Stream Deck +): drehen = Wert, drücken+drehen = große Schritte
// ---------------------------------------------------------------------------

type DialSettings = { target?: string; step?: string | number; push?: "hold" | "sync" };

export class DialValueAction extends SimAction<DialSettings> {
	override readonly manifestId = `${UUID}.dial`;

	protected image(s: DialSettings): string {
		const def = valueDef(s.target);
		const holdOn = sim.state[def.holdKey] > 0.5;
		return dialCanvas(def.icon, def.label, def.format(sim.state[def.key]), holdOn, def.holdLabel, sim.connected);
	}

	override onDialRotate(ev: DialRotateEvent<DialSettings>): void {
		if (!sim.connected) return;
		const s = ev.payload.settings;
		const def = valueDef(s.target);
		const step = stepOf(def, s.step);
		const per = ev.payload.pressed ? Math.max(def.bigStep, step * 10) : step;
		applyDelta(def, ev.payload.ticks * per, per);
	}

	override onDialDown(ev: DialDownEvent<DialSettings>): void {
		if (!needSim(ev.action)) return;
		const def = valueDef(ev.payload.settings.target);
		if ((ev.payload.settings.push ?? "hold") === "hold") sim.send(def.holdEvent);
		else applySync(def);
	}

	override onTouchTap(ev: TouchTapEvent<DialSettings>): void {
		if (!needSim(ev.action)) return;
		const def = valueDef(ev.payload.settings.target);
		// Antippen macht das jeweils andere als Drücken
		if ((ev.payload.settings.push ?? "hold") === "hold") applySync(def);
		else sim.send(def.holdEvent);
	}
}

// ---------------------------------------------------------------------------
// Fahrwerk
// ---------------------------------------------------------------------------

type GearSettings = { mode?: "toggle" | "up" | "down"; groundProtect?: boolean };

export class GearAction extends SimAction<GearSettings> {
	override readonly manifestId = `${UUID}.gear`;

	protected image(s: GearSettings): string {
		const st = sim.state;
		const mode = s.mode ?? "toggle";
		const hint = mode === "up" ? "HOCH" : mode === "down" ? "RUNTER" : "";
		return gearKey(st.gearHandle > 0.5, st.gearPct, st.gearRetractable > 0.5, hint, sim.connected);
	}

	override onKeyDown(ev: KeyDownEvent<GearSettings>): void {
		if (!needSim(ev.action)) return;
		const s = ev.payload.settings;
		const mode = s.mode ?? "toggle";
		const st = sim.state;
		const wouldRaise = mode === "up" || (mode === "toggle" && st.gearHandle > 0.5);
		// Schutz: am Boden nicht einfahren (sonst sitzt der Flieger auf dem Bauch)
		if (wouldRaise && (s.groundProtect ?? true) && st.onGround > 0.5) {
			void ev.action.showAlert();
			return;
		}
		sim.send(mode === "up" ? "GEAR_UP" : mode === "down" ? "GEAR_DOWN" : "GEAR_TOGGLE");
	}
}

// ---------------------------------------------------------------------------
// Landeklappen
// ---------------------------------------------------------------------------

type FlapsSettings = { dir?: "up" | "down" };

export class FlapsAction extends SimAction<FlapsSettings> {
	override readonly manifestId = `${UUID}.flaps`;

	protected image(s: FlapsSettings): string {
		return flapsKey(sim.state.flapsIndex, sim.state.flapsCount, s.dir ?? "down", sim.connected);
	}

	override onKeyDown(ev: KeyDownEvent<FlapsSettings>): void {
		if (!needSim(ev.action)) return;
		sim.send((ev.payload.settings.dir ?? "down") === "down" ? "FLAPS_INCR" : "FLAPS_DECR");
	}
}
