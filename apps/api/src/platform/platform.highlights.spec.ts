import { beforeEach, describe, expect, it } from "vitest";
import { DatabaseService } from "../database/database.service";
import { PlatformService } from "./platform.service";
import { onboardClient, provisionSite, sendReadings } from "./test-support";

// A list of sites says how each is doing in a word. Beside that word it carries a few numbers, so a person need not open a site
// to see its solar power or its tank. Each number is a current reading of that site's own; one that has gone out of date is
// left out, because a number on a card has no room to show how old it is.

describe("the numbers on a site's card", () => {
  let platform: PlatformService;

  beforeEach(() => {
    platform = new PlatformService(new DatabaseService());
  });

  it("are the site's current readings that a person reads at a glance, each with its label and unit, and not an on/off one", async () => {
    const owner = await onboardClient(platform);
    const site = await provisionSite(platform, owner, [
      { canonicalName: "energy.solar.power.kw", unit: "kW" },
      { canonicalName: "energy.grid.import.kw", unit: "kW" },
      { canonicalName: "water.pump.status", unit: "state" }
    ]);
    await sendReadings(platform, owner, site, [
      { name: "energy.solar.power.kw", value: 6.8, unit: "kW" },
      { name: "energy.grid.import.kw", value: 4.2, unit: "kW" },
      { name: "water.pump.status", value: 1, unit: "state" }
    ]);

    const [view] = platform.listSites(owner);
    expect(view?.highlights).toEqual([
      { canonicalName: "energy.solar.power.kw", label: "Solar production", value: 6.8, unit: "kW" },
      { canonicalName: "energy.grid.import.kw", label: "Grid import", value: 4.2, unit: "kW" }
    ]);
  });

  it("leave out a reading that has gone out of date, and are none for a site that has never reported", async () => {
    const owner = await onboardClient(platform);
    const site = await provisionSite(platform, owner, [
      { canonicalName: "energy.solar.power.kw", unit: "kW" },
      { canonicalName: "water.tank.level.percent", unit: "%" }
    ]);
    expect(platform.listSites(owner)[0]?.highlights).toEqual([]);

    await sendReadings(platform, owner, site, [
      { name: "energy.solar.power.kw", value: 6.8, unit: "kW", minutesAgo: 24 * 60 },
      { name: "water.tank.level.percent", value: 62, unit: "%" }
    ]);
    expect(platform.listSites(owner)[0]?.highlights?.map((item) => item.canonicalName)).toEqual(["water.tank.level.percent"]);
  });

  it("leave out a reading whose data is bad", async () => {
    const owner = await onboardClient(platform);
    const site = await provisionSite(platform, owner, [{ canonicalName: "water.tank.level.percent", unit: "%" }]);
    await sendReadings(platform, owner, site, [{ name: "water.tank.level.percent", value: 62, unit: "%", quality: "BAD" }]);
    expect(platform.listSites(owner)[0]?.highlights).toEqual([]);
  });

  it("are for the list only: a site's own page has the whole set of readings and does not repeat them in its record", async () => {
    const owner = await onboardClient(platform);
    const site = await provisionSite(platform, owner, [{ canonicalName: "energy.solar.power.kw", unit: "kW" }]);
    await sendReadings(platform, owner, site, [{ name: "energy.solar.power.kw", value: 6.8, unit: "kW" }]);
    expect(platform.siteDetail(site.site.id, owner).site).not.toHaveProperty("highlights");
  });
});
