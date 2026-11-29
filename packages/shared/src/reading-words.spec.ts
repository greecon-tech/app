import { describe, expect, it } from "vitest";
import { canonicalPoints, canonicalUnits, isStateReading, stateWord } from "./index";

describe("an on/off reading in words", () => {
  it("says a pump is running or stopped, not '1.0 state'", () => {
    expect(stateWord("water.pump.status", 1)).toBe("Running");
    expect(stateWord("water.pump.status", 0)).toBe("Stopped");
    expect(stateWord("water.pump.status", true)).toBe("Running");
    expect(stateWord("water.pump.status", false)).toBe("Stopped");
  });

  it("says a gateway is online or offline, and a command is on or off", () => {
    expect(stateWord("system.gateway.online", 1)).toBe("Online");
    expect(stateWord("system.gateway.online", 0)).toBe("Offline");
    expect(stateWord("water.pump.command", 1)).toBe("On");
    expect(stateWord("agri.irrigation.command", 0)).toBe("Off");
  });

  it("takes the forms an on/off value is sent in", () => {
    for (const on of [1, true, "1", "true", "on", " ON "]) expect(stateWord("water.pump.status", on), String(on)).toBe("Running");
    for (const off of [0, false, "0", "false", "off", "Off"]) expect(stateWord("water.pump.status", off), String(off)).toBe("Stopped");
  });

  it("is generic for an on/off point it has no words for", () => {
    expect(stateWord("some.new.point", 1)).toBe("On");
    expect(stateWord("some.new.point", 0)).toBe("Off");
  });

  it("does not guess: a value that is neither on nor off is left to be shown as it came", () => {
    for (const odd of [2, 0.5, -1, "", "maybe", "2"]) expect(stateWord("water.pump.status", odd), String(odd)).toBeUndefined();
  });

  it("recognises every point kept in the unit 'state', and nothing that is a quantity", () => {
    for (const name of canonicalPoints) {
      const isState = canonicalUnits[name] === "state";
      expect(isStateReading(name, canonicalUnits[name]), name).toBe(isState);
    }
    expect(isStateReading("anything", "state")).toBe(true);
    expect(isStateReading("water.tank.level.percent", "%")).toBe(false);
  });
});
