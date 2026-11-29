import { describe, expect, it } from "vitest";
import { chooseSiteHighlights, HighlightCandidate, SITE_HIGHLIGHTS_SHOWN } from "./index";

const reading = (canonicalName: string, value: number, extra: Partial<HighlightCandidate> = {}): HighlightCandidate => ({
  canonicalName,
  label: canonicalName,
  value,
  unit: "u",
  ...extra
});

describe("the numbers on a site's card", () => {
  it("are at most three, in the usual order, whatever order they arrive in", () => {
    const chosen = chooseSiteHighlights([
      reading("water.tank.level.percent", 62),
      reading("energy.grid.import.kw", 4.2),
      reading("energy.solar.power.kw", 6.8),
      reading("energy.consumption.kw", 11)
    ]);
    expect(SITE_HIGHLIGHTS_SHOWN).toBe(3);
    expect(chosen.map((item) => item.canonicalName)).toEqual(["energy.solar.power.kw", "energy.consumption.kw", "energy.grid.import.kw"]);
  });

  it("put an abnormal reading in, because it is why the card says what it says, and still print it in the usual order", () => {
    const chosen = chooseSiteHighlights([
      reading("energy.solar.power.kw", 6.8),
      reading("energy.grid.import.kw", 4.2),
      reading("energy.consumption.kw", 11),
      reading("water.tank.level.percent", 5, { concern: "critical" })
    ]);
    // The tank is in because it is abnormal; the other two places go by the usual order (solar, then consumption, before grid import).
    expect(chosen.map((item) => item.canonicalName)).toEqual(["energy.solar.power.kw", "energy.consumption.kw", "water.tank.level.percent"]);
  });

  it("rank a critical reading above a warning one when there is room for only one of them", () => {
    const chosen = chooseSiteHighlights([
      reading("energy.solar.power.kw", 1),
      reading("energy.battery.soc.percent", 90),
      reading("energy.consumption.kw", 3),
      reading("water.tank.level.percent", 15, { concern: "warning" }),
      reading("agri.soil.moisture.percent", 8, { concern: "critical" })
    ]);
    expect(chosen.map((item) => item.canonicalName)).toEqual(["energy.solar.power.kw", "water.tank.level.percent", "agri.soil.moisture.percent"]);
  });

  it("show one for each kind: two tanks are one 'Tank level', the one that is worse", () => {
    const chosen = chooseSiteHighlights([reading("water.tank.level.percent", 70), reading("water.tank.level.percent", 9, { concern: "critical" })]);
    expect(chosen).toEqual([{ canonicalName: "water.tank.level.percent", label: "water.tank.level.percent", value: 9, unit: "u" }]);
  });

  it("leave out what is not a quantity worth a card, and anything that is not a number", () => {
    const chosen = chooseSiteHighlights([
      reading("water.pump.status", 1),
      reading("system.gateway.online", 1),
      reading("energy.solar.power.kw", Number.NaN),
      reading("energy.battery.soc.percent", 64)
    ]);
    expect(chosen.map((item) => item.canonicalName)).toEqual(["energy.battery.soc.percent"]);
  });

  it("are none for a site with nothing current to show", () => {
    expect(chooseSiteHighlights([])).toEqual([]);
  });
});
