// The few numbers worth printing on a site's card, so that a person looking at a list of sites sees how each is doing
// without opening it. The card's first word is still the site's state; these are the evidence one step closer.
//
// Only readings that are current are ever offered here (the caller leaves out an out-of-date one: a number on a card has
// no room to show its age, so an old one must not appear at all). Which are chosen: a reading the rules judge abnormal comes
// first, because it is why the card says what it says; then the usual order of what people ask about, power before water
// before the land. They are printed in that usual order, so a site's card reads the same from one day to the next.

/** What a person wants to see first, in the order to print it. */
const ORDER: readonly string[] = [
  "energy.solar.power.kw",
  "energy.battery.soc.percent",
  "energy.consumption.kw",
  "energy.grid.import.kw",
  "water.tank.level.percent",
  "water.flow.lpm",
  "agri.soil.moisture.percent",
  "agri.air.temperature.c"
];

/** A card has room for this many. */
export const SITE_HIGHLIGHTS_SHOWN = 3;

export interface SiteHighlight {
  canonicalName: string;
  label: string;
  value: number;
  unit: string;
}

export interface HighlightCandidate extends SiteHighlight {
  /** Set when the platform's rules judge this current reading abnormal. */
  concern?: "warning" | "critical";
}

const weight = (candidate: HighlightCandidate): number => (candidate.concern === "critical" ? 2 : candidate.concern === "warning" ? 1 : 0);
const place = (candidate: { canonicalName: string }): number => ORDER.indexOf(candidate.canonicalName);

/** Up to three of a site's current readings, abnormal first, one for each kind (two tanks are one "Tank level": the worse), printed in the usual order. */
export function chooseSiteHighlights(candidates: readonly HighlightCandidate[]): SiteHighlight[] {
  const best = new Map<string, HighlightCandidate>();
  for (const candidate of candidates) {
    if (place(candidate) < 0 || !Number.isFinite(candidate.value)) continue;
    const held = best.get(candidate.canonicalName);
    if (!held || weight(candidate) > weight(held)) best.set(candidate.canonicalName, candidate);
  }
  return [...best.values()]
    .sort((a, b) => weight(b) - weight(a) || place(a) - place(b))
    .slice(0, SITE_HIGHLIGHTS_SHOWN)
    .sort((a, b) => place(a) - place(b))
    .map(({ canonicalName, label, value, unit }) => ({ canonicalName, label, value, unit }));
}
