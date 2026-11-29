import Link from "next/link";
import { HEALTH_LABELS, SiteHealth, SiteHighlight } from "@greecon/shared";
import { siteKindWords } from "../lib/equipment";
import { worstFirst } from "../lib/health";
import { readingText } from "../lib/readings";
import { Ago } from "./Ago";
import { StatusBadge } from "./StatusBadge";

export interface SiteRowData {
  id: string;
  name: string;
  locationName: string;
  type: string;
  edgeStatus: string;
  lastReadingAtUtc?: string;
  health: SiteHealth;
  /** A few current numbers worth printing on the card. Absent from an older API, and empty for a site with nothing current. */
  highlights?: readonly SiteHighlight[];
}

/** Every site, worst first: its name, how it is doing in a word and why, a few of its current numbers, and when it last reported.
 * Each row is one link to the site. */
export function SiteRows({ sites }: { sites: readonly SiteRowData[] }) {
  return (
    <div className="site-list">
      {worstFirst(sites).map((site) => {
        const [first, ...others] = site.health.reasons;
        const facts = site.highlights ?? [];
        return (
          <Link href={`/sites/${site.id}`} className={`site-row site-row--${site.health.state}`} key={site.id}>
            <div className="site-row__who">
              <strong>{site.name}</strong>
              <p className="muted">{[site.locationName, siteKindWords(site.type)].filter(Boolean).join(" · ")}</p>
            </div>
            <div className="site-row__state">
              <StatusBadge status={HEALTH_LABELS[site.health.state]} />
              <p className="muted">{first ? first.message : "All readings current. Nothing open."}</p>
              {others.length > 0 ? <p className="muted">{`and ${others.length} more`}</p> : null}
            </div>
            <div className="site-row__figures">
              {facts.length > 0 ? (
                <dl className="site-row__facts">
                  {facts.map((fact) => {
                    const shown = readingText(fact.canonicalName, fact.value, fact.unit);
                    return (
                      <div key={fact.canonicalName}>
                        <dt>{fact.label}</dt>
                        <dd>
                          {shown.text}
                          {shown.unit ? <small> {shown.unit}</small> : null}
                        </dd>
                      </div>
                    );
                  })}
                </dl>
              ) : null}
              <div className="site-row__meta muted">
                <span>{site.lastReadingAtUtc ? <>Last reading <Ago iso={site.lastReadingAtUtc} /></> : "No readings yet"}</span>
                {site.edgeStatus === "Simulated" ? <StatusBadge status="Simulated" /> : null}
              </div>
            </div>
          </Link>
        );
      })}
    </div>
  );
}
