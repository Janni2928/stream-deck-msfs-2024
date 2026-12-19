# Stream Deck MSFS 2024

Steuere Autopilot, Fahrwerk, Landeklappen, Lichter, Trimmung und Funk im **Microsoft Flight Simulator 2024** direkt vom Stream Deck – mit **Live-Anzeige** auf jeder Taste (z. B. leuchtet „AP“ grün, wenn der Autopilot an ist, und die HDG-Taste zeigt den eingestellten Kurs).

Das Plugin verbindet sich über **SimConnect** mit dem Simulator. Es muss nichts extra installiert werden – sobald MSFS läuft, verbindet es sich automatisch (und nach einem Sim-Neustart auch wieder).

## Installation

**Einfach:** Unter [**Releases**](https://github.com/Janni2928/stream-deck-msfs-2024/releases/latest) die Datei `Stream-Deck-MSFS-2024.streamDeckPlugin` herunterladen und doppelklicken → Stream Deck installiert das Plugin.

Selbst erstellen kannst du die Datei mit `npm run build` und danach `.\scripts\pack.ps1` (landet in `dist/`).

**Aus dem Quellcode:**

```powershell
npm install
npm run build
.\install.ps1
```

`install.ps1` startet die Stream-Deck-App kurz neu und kopiert das Plugin hinein.

Danach findest du rechts in der Stream-Deck-App die Kategorie **„Stream Deck MSFS 2024“**.

## Aktionen

| Aktion | Was sie macht | Anzeige |
|---|---|---|
| **Schalter** | Autopilot (AP, FD, HDG, NAV, APR, REV, ALT, VS, FLC, SPD, YD, LVL, A/T, GPS/NAV), Parkbremse, Spoiler, Rauch, Batterie, Generator, Avionik, Treibstoffpumpe, Pitot-Heizung, Enteisung, Flügel-Enteisung, Anschnall-/Nichtraucherzeichen und 10 Lichter | Leuchtbalken in der Farbe des Bereichs = an |
| **Befehl** | **Tanken auf 100 %** oder 50 %, Reparieren, Motor-Autostart/aus, Pushback, Leerlauf, Vollgas, Spoiler aus/ein, Autopilot trennen, Jetway, Tür, Höhenmesser (B) und STD 1013, Pause, Sim-Zeit schneller/langsamer, Slew-Modus | Tankfüllung, Sim-Zeit oder Zustand |
| **Anzeige** | **Landerate** (mit Bewertung butterweich … hart), **Flugzeit**, Entfernung zum Wegpunkt, Restflugzeit, Tank (%, gal, kg), Höhe, Höhe über Grund, IAS, TAS, Mach, G-Kraft, Geschwindigkeit über Grund, Steigrate, Kurs, Gashebel, RPM, N1, Wind, Temperatur, QNH, Uhrzeit, Sim-Zeit | Live-Wert |
| **Autopilot-Wert** | HDG, ALT, VS, IAS, CRS oder QNH (Höhenmesser): **Plus**, **Minus**, **Sync** oder **Anzeigen + Modus an/aus**. Plus/Minus gedrückt halten = schnell weiterzählen | Aktueller Wert groß, Modus grün wenn aktiv |
| **Autopilot-Drehregler** (Stream Deck +) | Drehen = Wert, gedrückt drehen = große Schritte, drücken = Modus an/aus, antippen = Sync | Wert + Modus-Lampe im Touch-Strip |
| **Fahrwerk** | Umschalten, nur hoch oder nur runter. **Bodenschutz**: am Boden wird nicht eingefahren | 3 Lampen: grün = unten, rot = fährt, grau = oben |
| **Landeklappen** | Eine Stufe runter oder hoch | Aktuelle Stufe, z. B. „2/4“ |
| **Trimmung** | Höhen-, Seiten- oder Querruder: Plus, Minus oder Mitte. Gedrückt halten = weiter trimmen. Auch als Drehregler (Stream Deck +) | Trimmwert in % mit Balken |
| **Funk (COM/NAV)** | COM1, COM2, NAV1, NAV2: Drücken tauscht aktive und Standby-Frequenz. Am Drehregler: Standby einstellen (gedrückt drehen = ganze MHz) | Aktive Frequenz groß, Standby darunter |

Was eine Taste tut, stellst du unten im Stream-Deck-Fenster ein, wenn du die Taste anklickst.

### Vorschlag für ein 15-Tasten-Stream-Deck

```
[ AP ] [ HDG-Wert ] [ ALT-Wert ] [ VS-Wert ] [ GEAR ]
[ FD ] [ HDG  -   ] [ ALT  -   ] [ VS  -   ] [ FLAPS ↓ ]
[ NAV] [ HDG  +   ] [ ALT  +   ] [ VS  +   ] [ FLAPS ↑ ]
```

### Sync bedeutet

- HDG / CRS → aktueller Kurs des Flugzeugs
- ALT → aktuelle Höhe (auf 100 ft gerundet)
- VS → 0 ft/min
- IAS → aktuelle Geschwindigkeit
- QNH → 1013 hPa

## Gut zu wissen

- Wenn kein Sim läuft, steht auf den Tasten **„KEIN SIM“**; Drücken zeigt ein gelbes Warndreieck.
- Farben: grün = Autopilot, gelb = Lichter, blau = Elektrik & Systeme, orange = Flugzeug, lila = Kabine, hellblau = Simulator, bernstein = Treibstoff.
- **Tanken** schreibt die Tankinhalte direkt. In der **Karriere** kann der Simulator das je nach Einstellung blockieren. **Reparieren** funktioniert nur, wenn die Realismus-Optionen es erlauben.
- Das Plugin nutzt die Standard-Ereignisse des Simulators (z. B. `AP_MASTER`, `GEAR_TOGGLE`, `HEADING_BUG_SET`). Das funktioniert mit den Flugzeugen von Asobo/Microsoft und den meisten anderen. **Sehr komplexe Add-ons** (z. B. PMDG, Fenix, FBW A32NX) haben oft eigene Systeme und reagieren auf manche Tasten nicht.
- Bei Airbus-artigen Flugzeugen heißt der Geschwindigkeitsmodus oft anders – „IAS“ setzt den AP-Geschwindigkeitswert, die Modus-Taste schaltet FLC.

## Projektaufbau

```
src/sim.ts          Verbindung zu MSFS (SimConnect), liest Werte, sendet Ereignisse
src/functions.ts    Welche Taste welches Sim-Ereignis auslöst
src/actions.ts      Die Stream-Deck-Aktionen
src/render.ts       Zeichnet die Tastenbilder (SVG) mit Live-Werten
com.flightdeck.msfs.sdPlugin/   Das eigentliche Plugin (manifest, UI, Bilder, gebauter Code)
scripts/build.mjs   Baut den Code und die Symbole
scripts/pack.ps1    Erstellt die installierbare .streamDeckPlugin-Datei
install.ps1         Installiert das Plugin lokal
```

Logs findest du unter `%APPDATA%\Elgato\StreamDeck\Plugins\com.flightdeck.msfs.sdPlugin\logs`.

## Lizenz

Code dieses Projekts: MIT. Enthält [node-simconnect](https://github.com/EvenAR/node-simconnect) (LGPL-3.0) und das [Stream Deck SDK](https://github.com/elgatosf/streamdeck) (MIT).
