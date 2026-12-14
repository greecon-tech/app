// An on/off reading, said in words. A pump that is running is stored as 1 and shown as "1.0 state" if nothing
// translates it, which tells a person nothing. This is the one place that knows which readings are on/off and
// what to call each side, so every screen says the same thing. Display only: it changes how a value is said,
// never what it is.

/** [off, on] for each reading that is on or off. A reading with the unit "state" that is not listed is "Off" / "On". */
const WORDS: Readonly<Record<string, readonly [string, string]>> = {
  "water.pump.status": ["Stopped", "Running"],
  "water.pump.command": ["Off", "On"],
  "agri.irrigation.command": ["Off", "On"],
  "system.gateway.online": ["Offline", "Online"]
};

const GENERIC: readonly [string, string] = ["Off", "On"];

const ON = new Set<unknown>([true, 1, "1", "true", "on"]);
const OFF = new Set<unknown>([false, 0, "0", "false", "off"]);

/** Whether a reading is an on/off one, from its kind or from the unit it is kept in. */
export function isStateReading(canonicalName: string, unit?: string): boolean {
  return unit === "state" || canonicalName in WORDS;
}

/** The word for an on/off value ("Running", "Stopped", "Online"), or undefined when the value is neither clearly on nor clearly
 * off, so that a caller shows the number it was given rather than a word it cannot stand behind. */
export function stateWord(canonicalName: string, value: number | boolean | string): string | undefined {
  const words = WORDS[canonicalName] ?? GENERIC;
  const key = typeof value === "string" ? value.trim().toLowerCase() : value;
  if (ON.has(key)) return words[1];
  if (OFF.has(key)) return words[0];
  return undefined;
}
