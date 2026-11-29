# 18. Reality audit: what we found, what we fixed, what is still open

Status: first written 2026-10-18 for the work from 2026-10-10 to 2026-10-18; extended 2026-10-19 with
the work that made the platform something a project manager can install and run (findings 29 to 42), and 2026-10-31 with
guided setup, which lets a project manager with no engineering skills set a site up (findings 97 to 104), and 2026-11-01 with what an
independent review of guided setup found (findings 105 to 111), and 2026-11-29 with the interface compared with its own definition (findings 112 to 120).
This is the honest ledger. It exists so that nobody has to guess whether a screen, a guide or a
sentence in a sales conversation matches the running platform. Where the platform fell short of what
it showed, it says so plainly.

Everything marked fixed has a commit and a test or a check you can run. Everything marked open is
listed again, in priority order, in `docs/25-roadmap-and-proof-gates.md`. A change that alters what
the platform does updates this page in the same commit.

## 1. How things were checked

- `npm run typecheck` and `npm test` for every package. At the time of writing (2026-11-29, with a real PostgreSQL 16
  for the tests that need one): API 948 tests, edge agent 181, edge simulator 1, GAIA core 117, shared 188, all passing.
  (The separate Modbus driver service of the first pass is gone: its job is done inside the edge agent.)
- A real PostgreSQL 16, not a fake, for the parts where a fake would hide the bug: the migration
  ledger and account safeguards, requests for access, sign-in, the messages outbox, chart history,
  staff and sessions, downloads, enrolment codes and the setup list, and the value totals. CI
  starts a `postgres:16` service for them.
- Mutation checks: for the findings that matter most, the fix was removed on purpose and the test
  was confirmed to fail (for example, the tenant-isolation test showed a client seeing the demo
  tenant's 18.6 kW before the fix).
- A black-box run of the production-mode API (rate limits, public routes, rejected callers), and a
  smoke run (`node scripts/run-smoke.mjs`) that starts the built API on a fresh database and
  drives the whole platform: a request for access, onboarding, a site from a template, a box that
  enrols and reads a pretend meter over the real Modbus protocol, a critical alert, the email a
  stand-in provider receives, the downloads, the Greecon team, the fleet table, a support session
  and a locked-out customer's reset. CI runs it after the build.
- Two journeys in a real browser against the real stack (`scripts/e2e`): the project manager's whole
  job from onboarding to handover (82 checks, including the "I have seen this" link opened by a person
  who never signed in), and the Greecon team's (24 checks: the owner adds a person, sessions end when
  access does, a locked-out customer's person is reset).
- A tour of every screen (`scripts/e2e/ux-tour.cjs`) as the Greecon team, as a client and as the demo, on a
  desk and on a phone, which takes a picture of each and reports pages that scroll sideways, controls with
  no name, buttons under 40 px, text under 12 px and errors in the console. Its last run had no findings.
- The standards of document 29 measured page by page in a real browser (`scripts/e2e/a11y-audit.cjs`): axe
  (WCAG 2.2 AA and best practice), a Tab walk, quick find, text at 200 %, 320 px wide, the dark, more contrast,
  forced colours, less motion, touch sizes, names, and a scan of the source for timers that could close a message.
- Each kind of site run from zero against pretend equipment that holds what real equipment holds
  (`scripts/smoke-sites.mjs`: a hotel, a solar plant with a battery, a farm, a water station; the real installer and a
  real box) and what goes wrong in the field done to each, including a customer that Greecon suspends and turns back
  on; a customer's first day on an empty platform (`scripts/e2e/first-day.cjs`); and trouble at a customer as each
  person sees it (`scripts/e2e/field-trouble.cjs`: a client suspended and reactivated, a box gone silent).
- An upgrade from a database built the old way, with the old migration that used to reset the
  founder's password: the password survives (`scripts/e2e/upgrade-from-legacy.sh`).
- The GitHub Pages export built for all five roles against the seeded API, then served and opened
  in a real browser (no console errors) (`scripts/e2e/static-export.sh`).
- The two container images the host builds (`infra/docker`) built from their Dockerfiles and started the way a
  host starts them: the API against a real PostgreSQL (it migrated itself, made the first administrator, answered
  `/health` and served the box installer), the web image serving its public pages. CI now does the same on every change.
- Three independent reviews by reviewers who had not written the code (security and access; reliability and data
  flow; the launch pages against the code), and then a second review of the reworked alert messaging. Their
  findings are 44 to 66; each was checked against the code before anything was changed.
- The live app built and opened in a real browser as a seeded client account in every state
  (critical, warning, stable, never reported, gone quiet), on a desktop and a phone width.

What was not done: nothing here was tested on real hardware, with real customers or on the
production Railway deployment, which this work cannot reach. No real Eastron meter has been read by
this software; no email or text message has been sent by a real provider; no phone on an Albanian
network has received one. The launch pages say where each of these is done first
(`docs/launch/01-founder-go-live.md`, `docs/launch/02-project-manager-manual.md`).

## 2. What was wrong, and what was done

Severity means what it would have cost a real customer: **High** is wrong information that could
lead to harm or loss, or exposure of one customer's data to another; **Medium** is a false or
missing signal that costs trust or time; **Low** is polish.

### The screen said things the platform did not know

| # | Finding | Severity | Status and evidence |
|---|---|---|---|
| 1 | A site's status ("OK") and its edge status were typed once and never recomputed. A brand new site read OK. | High | Fixed. Computed from readings and alerts on every read (`743d32a`, `783758f`); `platform.status.spec.ts` |
| 2 | Readings never expired. A three-day-old tank level looked current and was used to judge whether a command was safe. | High | Fixed. Every reading has an age and a limit; old readings are shown as out of date and block a start (`2d7083e`, `743d32a`); `freshness.spec.ts`, `derived-states.spec.ts` |
| 3 | Alerts were never generated. Only two seeded examples existed, while the guides promised alerts. | High | Fixed. One alert per condition, with an on-delay for a pump that has just started, a window so a hovering level reopens the same alert, and no auto-clearing when readings merely go quiet (`2d7083e`, `743d32a`); `alerts.spec.ts`, `platform.alerts.spec.ts` |
| 4 | A device's "health: OK" and "last seen" were stamped at registration and never updated. | Medium | Fixed. Computed from what the device has reported (`783758f`) |
| 5 | Thresholds were stored on each point but never read; the engine used fixed numbers. | Medium | Fixed. Read and applied (`2d7083e`); editable per reading with validation, audit and immediate effect (`3072825`) |
| 6 | "Dry-run risk" was derived from low flow even when the pump was stopped, which is the normal state of a stopped pump. | High | Fixed. It now requires the pump to be confirmed running, and says nothing if that is unknown (`743d32a`) |
| 7 | Irrigation advice came from a built-in 28% and "solar surplus" from a built-in 1.5 kW. The same 28% is waterlogged in sandy soil and dry in clay; 1.5 kW is a third of one plant and a rounding error on another. | Medium | Fixed. A site states its own limit; without it the platform says nothing (`6edb18c`, `a7d78a9`); `derived-states.spec.ts` |
| 8 | The Overview showed hard-coded "OK" chips and static notes ("Within operating range", "Irrigation rule simulated"), repeated the 35%, 28% and 25% rules in the web code, and carried a marketing paragraph. | Medium | Fixed. Cards show where a value came from and how old it is, and a word only when there is something to say (`783758f`) |
| 9 | The equipment map and the cards judged a reading by sensor quality alone, so a tank at 6% showed OK. | Medium | Fixed. They use the same verdicts as the alerts (`783758f`) |
| 10 | Asset and gateway "status" columns showed values nothing ever updated. | Low | Removed from view (`783758f`). A real asset health model is open (see 4) |

### One customer's data could reach another's

| # | Finding | Severity | Status and evidence |
|---|---|---|---|
| 11 | The Overview summed all tenants' readings and states: a client saw the demo tenant's values. | High | Fixed. Every lookup is tenant-scoped (`2d7083e`); `platform.overview.spec.ts` |
| 12 | Ingestion accepted a reading whose tenant or site did not match its message, timestamps far in the future, and let a late reading overwrite a newer one. | High | Fixed. Validated; newest wins (`2d7083e`); `platform.overview.spec.ts`, shared validation |
| 27 | A report export could be created for a site that belongs to another tenant. Found by the whole-service isolation test, not by anyone reporting it. | High | Fixed. The export now requires a site the caller's tenant owns (`d31ce15`). `platform.isolation.spec.ts` calls every read and write on the service as a second tenant and expects refusal or an empty answer; it failed on this before the fix |

### Command safety

| # | Finding | Severity | Status and evidence |
|---|---|---|---|
| 13 | Process interlocks blocked the stop command: "off" was refused while pressure was over the limit, and after an override expired. A guard that cannot be stopped is a hazard. | High | Fixed. Stopping, closing and disabling are never blocked by a process condition; starting is gated; an unfamiliar value counts as the hazardous direction (`743d32a`). Tests that had enshrined the bug were corrected and now assert the opposite |
| 14 | A start was judged on readings of unknown age or with no timestamp. | High | Fixed. Stale or unknown-timestamp required readings block a start (`743d32a`) |

| 28 | Command history and the confirmation said a command was "Dispatched" when it had only been simulated, so a person could believe equipment had moved. | Medium | Fixed. Every command record carries `executionMode: "simulated"` and the interface says "Simulated" wherever a command appears (`a81330f`); `platform.service.spec.ts` |

All commands are still simulated; nothing is written to equipment (see 2 in the open list).

### Edge delivery, public surface and pipeline

| # | Finding | Severity | Status and evidence |
|---|---|---|---|
| 15 | The edge buffer was in memory; a rejected or failed delivery lost data. | High | Fixed. Durable, bounded, ordered, at-least-once; permanent and transient failures are told apart (`7b3dd72`); `offline-buffer.spec.ts`, `forwarder.spec.ts` |
| 16 | The API documentation (Swagger) was public in production and the proxy setting was missing, so per-client limits could be wrong. | Medium | Fixed. Off unless enabled; proxy hops are explicit (`1ae1da1`); `runtime-config.spec.ts` |
| 17 | Rate limits were per source address, and the ingest limit was too low for one gateway's batches. | Medium | Fixed. Per user and per login account, and 600 a minute on ingest (`4bed9ef`, `1ae1da1`) |
| 18 | The GitHub Pages demo had failed to build for 19 runs: pages for roles without permission fetched forbidden endpoints. | Medium | Fixed (`3103da5`) |
| 19 | Vulnerable production dependencies. | Medium | Fixed (`26574ef`) |
| 20 | No continuous integration. | Medium | Fixed. Type check, tests and build on every push (`1ae1da1`) |

### Navigation, accessibility and honesty of the interface

| # | Finding | Severity | Status and evidence |
|---|---|---|---|
| 21 | The sidebar "Sites" link pointed at one hard-coded demo site. A real client could not open it. | High | Fixed. A real Sites index (`783758f`) |
| 22 | Fake tabs on the site page that did nothing; thirteen flat menu entries. | Low | Fixed. Five destinations, with Monitoring, Devices, Maintenance and Analytics as tabs inside them, and Settings, Admin, Audit log and Clients under Account (`783758f`). Superseded by finding 80: two audiences now have two sets of five places (`docs/28-ux-definition.md`) |
| 23 | Status colours failed WCAG AA text contrast (warning 3.5:1, ok 4.1:1, captions 2.9:1) and status was colour plus an identical dot. | Medium | Fixed. All at least 5:1 on their tint; each state is a word and a different shape (`783758f`) |
| 24 | The Alerts page mixed cleared alerts into "Active", had no site and no order. | Low | Fixed. Active by priority with site and age, and a log of recently cleared ones (`783758f`) |
| 25 | The new Sites index would have collided with the per-site pages in the static export. | Low | Fixed. Folder-style URLs (`6edb18c`) |

### Documents

| # | Finding | Severity | Status |
|---|---|---|---|
| 26 | The sector guides described alerts, thresholds and automatic responses that did not exist. | Medium | Fixed in this change. Rewritten to describe only what runs today |

### Telling people, the box and the customer's data (added 2026-10-19)

| # | Finding | Severity | Status and evidence |
|---|---|---|---|
| 29 | Alerts reached people only when they opened the app. For a dead pump at 2 a.m. nobody would have known (this was the first item on the open list). | High | Fixed. A short ordered list of people to tell. Act now: an email at once, a text ten minutes later if nobody has acknowledged, the next person every half hour. Check today: one email, held through quiet hours. Information is never pushed and goes in the 07:30 morning message. Every message is a row from the moment it is planned, so a restart loses no step and the log shows what was sent, what was not and why. A platform with no email or text keys says so on every screen, and a site cannot be commissioned without someone to tell and a test message a person has confirmed (`edf2a4d`, `491848f`); `plan.spec`, `notifications.service.spec`, `notifications.postgres.spec`, `channels.spec`; the smoke run and the browser journey read the email from a stand-in provider. **Not yet seen on a real network (open 1)** |
| 30 | The box had no heartbeat, a queue of about a day and a hand-written configuration; installing one needed a developer. | High | Fixed. One program that asks the platform what to read; a heartbeat every 30 seconds (every 10 for the first quarter hour); readings sent in batches in the order taken, a backlog before anything newer; a queue sized for three days at thirteen devices (thinned to a reading a minute), read and written in pieces so a small box can hold it; one pasted line installs it; updates roll back (`565832b`, `6d8a252`, `baa015e`, `9fab19a`); the edge agent's specs; `smoke-edge.mjs` reads a pretend meter over the real protocol. **Shown only in software and against the pretend meter (open 3, 13)** |
| 31 | The Reports page's "Request export" wrote an audit line and produced nothing. A customer could not take their data away, which `docs/22` treats as a day-one requirement. | High | Fixed. Real downloads: each site's readings (hourly averages for up to a year, or every reading for up to 31 days, in UTC and the site's own clock), the alerts, the audit log, and one JSON file of how the account is set up (no passwords, no box credentials). A plain spreadsheet style and a European one; a byte-order mark so "Durrës" opens right; a site named like a formula cannot run as one. Every download is written to the audit trail and every query is limited to the account asking (`347bab6`); `csv.spec`, `exports.service.spec`, `exports.postgres.spec`, `platform.isolation.spec` |
| 32 | The trend charts on the site page asked the database for the *oldest* 20,000 readings in the window, so on a real site a week's chart showed the wrong days. | Medium | Fixed. A long window is averaged into buckets that cover all of it, newest included (`347bab6`); `history.spec`, `platform.history.postgres.spec` |
| 33 | A redeploy could put the founder's own administrator login back to a password written in the repository: `db:migrate` replayed every migration on every run, and one of them set that password. | High | Fixed. A ledger of what has run (each file once, in a transaction, under a lock); a file edited after it ran stops the run; a database from before the ledger is brought under it without replaying anything; the API migrates itself at start and a failed migration stops the new version. At every start an account outside the demo that still carries a published password is shut. The first administrator's password comes from the host's settings, and only while the account has none. A production platform refuses to start with a missing, example or short signing secret (`7b8f8d8`); `migrator.spec`, `account-hygiene.spec`, `runtime-config.spec` (mutation-checked); `scripts/e2e/upgrade-from-legacy.sh` |

### Setting a customer up, and running several (added 2026-10-19)

| # | Finding | Severity | Status and evidence |
|---|---|---|---|
| 34 | The Settings and Admin pages showed Greecon's own organisation (name and domain) to a customer's people. | Medium | Fixed. They read the account's own record, which the isolation tests already confine to the account (`edf2a4d`). Not covered by a browser check of its own |
| 35 | A project manager could not set a customer up: no login of their own, no way into a customer's account short of the database, a box configured by hand and no list of what was left to do. | High | Fixed. Greecon staff open a customer's account for four hours, recorded in the customer's own trail as "Greecon staff (email)" and unable to create people or reset passwords. A site starts from a template and lands on a nine-step list that marks a step done only when the platform has seen it work; a box's install command is shown once and stays on screen; addresses, registers, limits and the final checks are forms inside the steps; the handover prints as one page (`e9b80af`, `f83f95d`, `d36036b`, `2ecb627`, `baa015e`); `setup-checklist.spec`, `setup.service.spec`, `setup.postgres.spec`, `platform.setup.spec`, `auth.support.spec`; `pm-e2e.cjs` in a real browser |
| 36 | There was no way for a customer to ask to be set up, and a password that someone else chose (the project manager, an owner) stayed an ordinary password for good. | Medium | Fixed. A public "Request access" form (a hidden field that drops scripts, one request per address per day, a limit on the whole platform's flow, an answer that says nothing about what was kept) feeds an inbox on the Clients page and an email to `SALES_NOTIFY_EMAIL`. A password someone else chose is temporary: the session it opens can only choose a new one. New passwords are at least ten characters and not one this product has published (`57fd7a3`); `access-requests.service.spec`, `access-requests.postgres.spec`, `principal.guard.spec` |
| 37 | A session was a signed token good for twelve hours, so turning a person off, or a password change or reset, did not end it. | High | Fixed. The API asks, at most every fifteen seconds per person and at once after a change, whether the account is still active and whether the token was issued after the last password change or reset. A person whose session has ended lands on the sign-in page with a sentence that says so. The cut-off is written from the API's own clock, because the database's clock could differ from the one that stamps the token (`f53ef12`, `07201e2`); `active-users.spec`, `principal.guard.spec`, `platform.staff.postgres.spec`; the smoke run; `team-e2e.cjs` |
| 38 | The same email address could belong to accounts in two customers, or to two spellings of it, while sign-in looks the account up by the address alone (the schema only kept it unique within one customer). | Medium | Fixed. One account per address, however it is spelled, checked wherever an account is made (`f53ef12`); `platform.staff.postgres.spec` |
| 39 | Only the founder could sign in as Greecon staff; giving a project manager a login needed the database. | Medium | Fixed. The owner of Greecon's account adds people (a temporary password, shown once), turns them off and back on, and resets them; everyone on the team sees who is on it; only the owner changes it (`f53ef12`); `platform.staff.postgres.spec`; `team-e2e.cjs` |
| 40 | Greecon would learn of a silent box only when the customer called, which is the failure the product exists to remove. | High | Fixed. The Clients console lists every customer's sites, worst first: state and what is wrong, the box (online, late, offline, never reported, not installed), the last reading, open alerts and the day since commissioning. Greecon's own account is told the same each morning through the same "Who is told" list a customer uses. A site still being set up is mentioned and never counted as a problem (`5f9f1e1`); `platform.fleet.spec`; the smoke run; `pm-e2e.cjs`. There is still no immediate message for a silent box (open 3) |
| 41 | A customer's owner who forgot the password, with no other administrator, could get back in only by someone editing the database. | Medium | Fixed. The owner of Greecon's account resets one person after confirming by phone who is asking: a temporary password shown once, every session the person had open ended, and a line in the customer's own trail naming the staff member (`0f2f9e3`); `platform.staff.postgres.spec`; `team-e2e.cjs` |

### Smaller things found on the way (added 2026-10-19)

| # | Finding | Severity | Status and evidence |
|---|---|---|---|
| 42 | A download put two readings taken in the same second in whatever order their random identifiers sorted, so the same file could differ from one day to the next. Found as a flaky test. | Low | Fixed. Name first, identifier last (`e7c8dd1`); `exports.postgres.spec` asserts which row comes first when two share a second |
| 43 | The note for one Eastron meter model gave another model's serial speed. | Low | Fixed. Notes are per model, and the SDM230's note says its speed depends on the version and sends the person to the meter's own display (`f53ef12`); `edge-catalog.spec` (mutation-checked) |

### Found by independent review (added 2026-10-20)

Three reviewers who had not written the code went over the finished platform: one for security and access, one for
reliability and data flow, one for the launch pages against the code. Each ran real code where it could, and each
finding below was checked against the code again before anything was changed. Several are in the platform's two most
trusted parts, who can sign in and whether an alert reaches a person (findings 44 to 66). A fourth reader then
looked only at the alert messaging as it was after the rework those findings led to: it ran the code against a real
PostgreSQL, cut the connection under it, and changed a copy of the code in forty-six ways to see whether a test
noticed (findings 67 to 75).

| # | Finding | Severity | Status and evidence |
|---|---|---|---|
| 44 | Any member of Greecon's team could take over the owner's account: the ordinary people routes let anyone with the right to manage users reset the owner's password, promote a colleague or turn the owner off, and every team member has that right in Greecon's own account. In a customer's account an admin could do the same to their owner. | High | Fixed. The team is managed only through the team's own routes, which are the owner's alone; in every account only an owner adds an owner, changes one or resets one's password. `platform.staff.postgres.spec` (three tests, each rule removed in turn and the test failed) |
| 45 | A role changed, or a person turned off and on again, did not end their open sessions: a session carries the role it was opened with, so a demoted admin kept the role for up to twelve hours, and an old session came back to life when someone was turned back on. | High | Fixed. The cut-off is written on a role change and on every status change; `platform.staff.postgres.spec` |
| 46 | The demo login is published, and an operator could send unlimited text and readings: with no length limit on a note, a body of a megabyte stayed in the platform's memory for each request, and 2,700 readings fitted in one. Anyone on the internet could have filled the memory and disk every customer's alerting depends on. Any customer's operator could have done the same. | High | Fixed. Every piece of text and every list in every request has a limit (a test fails for one added later without it, `dto-bounds.spec`); readings may come only from a box with its own credential; the demo login is read-only apart from acknowledging an alert and arranging its dashboard; what a person's actions can add to memory is bounded per account (5,000 maintenance tasks, the newest 1,000 audit lines, 500 commands). `principal.guard.spec` |
| 47 | A temporary password had 23,040 possibilities and never expired, and the sign-in limit counted attempts under a spelling of the address that the database disagrees with for some letters, so one account could be tried under thirty-odd spellings at once: a patient caller could have tried all of them in a couple of hours. | High | Fixed, except expiry. The password is about 59 bits; an account's address is plain ASCII in one written form (also a unique index in the database); the limit counts the account in that form. `generate-password.spec`, `email.spec`, `client-throttler.spec`, `auth.postgres.spec`. **A temporary password still does not expire (open 16)** |
| 48 | Anyone who knew an address could keep it locked for its owner with a few attempts a minute, and a flood from one visitor used up the sign-in limit of every visitor, because every sign-in reaches the API from the web service. | Medium | Fixed. Each source has its own count for an account, over all sources there is a higher ceiling, and the web service passes on the visitor's address. `client-throttler.spec` |
| 49 | Sign-in took a hundred times longer for an address with an account than for one without, so timing said which addresses had accounts. | Low | Fixed. `auth.postgres.spec` |
| 50 | A viewer could read the audit trail through the site page. | Low | Fixed |
| 51 | The audit-trail download held only what the platform keeps in memory: after a restart, the newest 500 lines of every account together. | Medium | Fixed. It is read from the database a page at a time (and the download's own line is in it). `exports.postgres.spec` (2,500 lines) |
| 52 | A box accepted a plain-http address for the platform, so anyone on the path could read its credential or hand it software. | Medium | Fixed. https unless the platform is on the same private network. `identity.spec` |
| 53 | `security.txt` redirected to the sign-in page, so a researcher who found a fault could not read where to write. | Low | Fixed; checked in the built web image |
| 54 | A deploy dropped up to thirty seconds of counted energy and water: nothing listened for the stop signal. | Medium | Fixed. The counts are saved while the database is still open, then everything closes (Nest's own hooks close the database first, so they were not used). Checked in a real process: the log says it saved, it exits with 0 |
| 55 | The box's updates stopped working after the second: the installer left the first release owned by root, and on the third update the box could not remove it, so it stayed on its old software and tried again every six hours. | High | Fixed. The installer gives the service its files, and clearing old versions cannot stop an update. `updater.spec` |
| 56 | A clock set back while the box was running could stall a loop for the length of the step, a day for a day. | Medium | Fixed. `runtime.spec` |
| 57 | One dead converter held up every other converter's readings, and each device behind it waited out its own connection attempt (thirteen meters, most of a minute). | Medium | Fixed. A converter that cannot be reached is tried once a round. `poller.spec` |
| 58 | After a long outage the box read its whole queue file into memory at every start, up to twice what it keeps: a crash on every start until someone deleted the file. | Medium | Fixed. Only what is kept is read into memory; the service may use 768 MB instead of 384. `offline-buffer.spec` |
| 59 | The first hours of a month were compared with a typical month, so night readings looked like a saving ("52 percent less") from the platform's own arithmetic. | Medium | Fixed. A comparison needs seven days. `compute-value.spec` |
| 60 | The Analytics page, and a site's trends, drew several sites' or points' readings of the same kind as one line that jumped between them. | Medium | Fixed. One line for each point; an account with several sites sees one at a time |
| 61 | The setup list, the handover sheet and the limits form said the no-flow limit was "not set, so no advice is given", while the platform raised an Act now alert at 0.2 litres a minute. A pump contact wired backwards would have paged people. | High (honesty) | Fixed. It is shown as the standard it is, and a test pins the words to what the engine does. `limits.spec`, `setup.service.spec` |
| 62 | An Act now message that hit the hourly cap was marked failed and never sent, and a customer who had left (suspended) was paged about silence their own leaving caused. | High | Fixed. Act now has its own, higher ceiling and past it is held and retried, never failed; a suspended account gets nothing. `notifications.service.spec`, `notifications.postgres.spec` |
| 63 | An alert that cleared and came back inside the window lost an escalation step for good; and one acknowledged, cleared and returned paged the next person that the first "has not answered" without having told the first. | High | Fixed. A step waits out the clear window; a return after an acknowledgement starts a fresh round; the wording says who was told only when they were |
| 64 | A provider failure (a revoked key, an empty text balance, an outage at two in the morning) lost the Act now message for good, and nothing said so. | High | Fixed. It is planned again every five minutes while the alert is open and unacknowledged, each failure stays in the log, and the status says "N alert messages could not be delivered, the last because ..." (and Greecon's morning message names the customers) |
| 65 | A round of messages was saved row by row (a database that dropped half way left a chain with its second person missing), the same alert could be planned twice by two paths, and two platforms during a deploy each worked alone. | Medium | Fixed. One statement saves a round; step keys have no timestamps; one platform at a time holds a lock. `notifications.postgres.spec` |
| 66 | The launch pages said things the platform did not do: downloads of every reading at any time (every reading for 31 days, hourly averages for a year), an "internet cut" test that could not show what it claimed, a demo script whose pages answer "not found" for the demo login, a rehearsal step the platform refuses, a privacy claim that left out what the team can see without opening an account, and a pilot goal (the owner "opens" the morning message) that nothing measures. | High (honesty) | Fixed in the pages, the order form and the privacy page; the goal is now the owner's word (`docs/27`, A1) |
| 67 | The connection that holds the round of sending was taken out of the pool for as long as the round went on, with nothing listening for it to fail. A database that restarted, failed over or dropped that connection in the middle of a round would have ended the whole API with an unhandled error. | High | Fixed. The connection has a listener that says so; the lock goes with the connection, and the next round takes it again. `notifications.postgres.spec` (the test cuts the connection, and fails on the old code) |
| 68 | A failed Act now message was written down as failed before its next try was saved. A database that dropped between the two left a message that nobody would ever try again, and nothing said so. | High | Fixed. The next try is saved first; the worst that can follow is a message sent twice. `notifications.service.spec` |
| 69 | A Check today email whose first try failed was tried again with no regard for the quiet hours, and, with tries that no longer stop while the alert stands, an outage that lasted into the night would have been followed by an email at three in the morning. | Medium | Fixed. Only Act now ignores the quiet hours; a try again of anything else waits for them to end |
| 70 | An alert that came back after someone had acknowledged it was told again from the first person only if the platform heard the announcement of its return at that moment. A restart, or a database that dropped, at that moment lost it for good: the alert stood open and unacknowledged, and nobody was told. | High | Fixed. A round also notices, from the alert itself, that it was acknowledged after its messages began and is open again, and starts the messages again. `notifications.service.spec` |
| 71 | A text or email service that is not set up on the platform at all was "tried again" every five minutes for as long as an alert stood: about a hundred lines of "failed" a day for each alert. | Low | Fixed. It is tried once an hour, so that setting it up while an alert is open still reaches the people |
| 72 | Three tests of the rework did not fail when the code they claimed to guard was taken out: that no next try is planned for an alert acknowledged as its message fails; that one alert that cannot be planned does not stop the others announced with it; and that the tries of one message stay together under one key, so that its arrival clears the failures before it from the screen. Two more were empty: a test of the plan compared a call with an identical call, and one claimed to cover an alert that clears and never made one clear. | Low (test) | Fixed. Each now fails without the code it guards. Found by changing a copy of the code in forty-six ways, one at a time: all are caught but two that do no harm (`SKIP LOCKED` only saves waiting, and the pool drops a connection that is already dead) |
| 73 | A Check today email was kept out of the quiet hours when it was planned but not when it was sent: a platform that was down until the evening, or a database that dropped near ten o'clock, sent it at 22:30 or at three in the morning. | Low to medium | Fixed. The hold is kept where the message is sent, whatever delayed it. `notifications.service.spec` |
| 74 | The time of an acknowledgement was stamped by the database's own clock, and read back from it after a restart, while the messages' timing is kept on the platform's. With the two clocks half a minute apart, an alert that came back soon after an acknowledgement was paged again every thirty seconds until the clocks agreed. | Low (needs clocks that disagree) | Fixed at the source: the platform writes its own time, so there is one clock. `platform.alerts.spec` |
| 75 | On a platform with email but no text provider (a supported way to start), every Act now alert showed "2 alert messages could not be delivered" to the customer, and Greecon's morning message listed the customer for it, though nobody had made a mistake. | Low | Fixed. A way of sending that is not set up is shown as **Not sent** in the log and once on the screen as off; it is not counted as a failure to put right. `notifications.service.spec` |

### The experience, the alert link and the restart (added 2026-10-26)

The experience was defined screen by screen for two audiences (`docs/28-ux-definition.md`) and built; and the alert messaging
got the four things a first deploy day would have needed. Rows 76 to 79 are the messaging, 80 to 86 the experience and the
platform's own hygiene. Each was checked in a real browser or against a real PostgreSQL before it is called fixed.

| # | Finding | Severity | Status and evidence |
|---|---|---|---|
| 76 | A restart of the platform (a deploy, a crash, a database outage) made every box's last word older than usual for several minutes, so deploy day could raise "out of date" and "box silent" alerts and message every customer at once, though no box had stopped. | High | Fixed. For ten minutes after it starts listening (`RESTART_GRACE_MINUTES`, 0 to 60) the platform raises and messages nothing that comes from missing readings, counts a box's silence from the moment it could hear, and the screens say "Greecon was just restarted; boxes are reconnecting". A measured danger (a tank nearly empty) is never held back: a reading that arrives in the first second after a start is judged at once. The morning message waits out the wait and may go a little late, never missing. `platform/restart-grace.ts`, `platform.restart.spec.ts` |
| 77 | Greecon's own team learned that a customer's box had gone silent only in the next morning's message. | Medium | Fixed. A message to Greecon's own list at once: the client, the site, since when, the last reading, and whether the customer was told (this kind never goes to a customer; migration 018). Once for each silence, even across a restart; three or more boxes silent within ten minutes are one message that says it is probably the platform or a provider; held through quiet hours, and dropped if the box is back by then. `notifications/silent-boxes.ts` and its spec |
| 78 | To say "I have seen this" a person had to sign in to Greecon on a phone, at night. | Medium | Fixed. Each alert message holds a link: a signed 36-character token (96 bits), good for 72 hours, for one alert of one account and the person it was sent to. Opening it changes nothing (mail and text scanners open links); the button on its page acknowledges exactly as Acknowledge does and the audit log says "Alert acknowledged with the link in an alert message sent to …". An altered, expired, foreign or suspended-account link answers one and the same "no longer works"; thirty calls a minute from one address. `notifications/ack-link.ts`, `modules/alerts/acknowledge-link.*`, the page `/ack/[token]`, and eight steps of the project manager's browser journey |
| 79 | Text a person typed (a name, a site's name, a request's words) went as it came into messages other people receive and into Greecon's own email, and the public request form limited only how often it could be used. | Medium | Fixed. A person's text goes into a message as one line, without control or invisible characters (line breaks, direction overrides), within its limit and without a working link (`https[:]//…`); the request form has field limits shared with the API, at most two web addresses in the words, one request an address a day, a hidden field, a flood cap on emails to the sales address and a hard cap on what is kept. No CAPTCHA (open item 18). `common/plain-text.ts`, `modules/access-requests` |
| 80 | Greecon's team and its customers used the same navigation, and the team's home was a customer's "getting started" text that sent people to a file name. | High | Fixed. The team has Today, Clients, Requests, Team and Settings; clients have Overview, Sites, Alerts, Reports and Settings; a team member inside a customer's account sees the customer's places under a banner. On a phone the five places are a bar at the foot of the screen and a person's menu is a mark at the top right. `docs/28-ux-definition.md`; the two browser journeys |
| 81 | Screens that pretended, against decision L13 (Greecon reads and sends no command): an Automation page with rules and "Run manually", a Manual Control panel marked "Simulated", an Incidents table with a status menu, a Devices registry, a dashboard-widget table, and cards saying "Alert routing placeholder" and "Stripe planned". | High | Fixed. Taken out, with the web's one action that sent a command. The old addresses lead to the Overview or Sites. |
| 82 | On a phone, tables scrolled sideways, buttons were smaller than a thumb, some text was under 12 px, and one wide form (a grid that grew to its widest content, a map 420 px wide on a 390 px phone) stretched a whole page. | Medium | Fixed. Tables become cards, every button and field is at least 44 px, no text is under 12 px, no page scrolls sideways at 390 px. Checked by `scripts/e2e/ux-tour.cjs` over every screen for the team, a client and the demo, on a desk and on a phone; its last run had no findings |
| 83 | Words a customer cannot read: "Tenant", role and state code words, raw codes in the audit log, a failed request's raw text, backticks in a hint. | Low | Fixed. Roles say what they may do; equipment, site kinds and audit entries are named; a failed request says what the screen would say. |
| 84 | The installed Next.js (16.4.0) had three published serious advisories (an unauthenticated remote code execution in image optimisation with SVG files, a denial of service in Server Actions, which the app uses, and one in `use cache`), and body-parser 2.3.0, which reads every request, one for a compressed body. | High | Fixed. Next.js 16.4.3 (same major version) and body-parser 2.4.0, with `npm audit` as the check. Accepted, because not reachable: `multer` (the API has no file upload; the web framework package pins the version), `js-yaml` (only the API documentation page, off in production) and `uuid` through `gaxios` (the bounds fault needs a buffer argument that is never given). To be cleared when NestJS is next upgraded |
| 85 | The web app set no security headers. | Medium | Fixed. A page cannot be put inside another site's page (an Acknowledge button in a frame is a trap), content types are not guessed, the referrer is trimmed, camera, microphone and location are refused, and HTTPS is required in production. A static demo is a file host's to configure. |
| 86 | Pages had no titles of their own, no friendly page for loading, failing, a page that is not there or a page a role may not open, and the app could not be put on a phone's home screen. | Low | Fixed. Each page names itself; there are skeletons, a "could not be loaded" page with Try again, one "page not found" page for both cases; an app icon and manifest. |
| 87 | An independent read of the new messaging code (the alert link, the request form, the restart wait, the silent-box message) found no blocker, and these defects. A form filled in by machine could use up the email provider's daily allowance, which customers' alert emails share (thirty sales emails an hour, counted so that requests arriving together all passed). A silent-box message was lost for good when the email service failed for more than a quarter of an hour. A box on a poor connection sent the team a message every time it came back and went again. The sales email carried an address or a number as typed, so words could ride in them, and a short link was not recognised as a link. The request form answered "check the email address" to every refusal, so a prospect with three website addresses never learned why. A contact's address went into the audit log as typed. | Medium | Fixed. At most ten sales emails a day in all (a place is taken before anything is awaited), then one message a day saying so; every request is still kept. A silent-box message is tried again every five minutes for six hours; the team is told of the same box three times a day at most; a storm of three or more boxes waits for the ones still catching up. An email address must be an address, a number keeps its digits, the usual short-link endings are written so that they are not links, the form says what the API refused, the audit line is one line, a text message has none of the characters that make it cost double, and the restart wait is written in the log at every start. `access-requests.service.spec.ts`, `silent-boxes.spec.ts`, `plain-text.spec.ts`, `acknowledge-link.spec.ts` |
| 88 | The published demo, the first thing a prospect opens, showed alerts raised "44 days ago" and "6 days ago" (the seeded alerts carry the age of the database, and go on growing), and a hand-made empty site ("X Farm", added long ago, before the demo became read-only) that read "Unknown" and made it "3 of 4 sites reporting". | Medium | Fixed. Every pass of the demo feed gives the demo's four seeded alerts the age they would have on a live day (three hours, five, a day and two, and one cleared), in memory only; migration 019 removes a site in the demo account that is not one of its three, has no box and has never had a reading (what belongs to it goes with it; nothing of any other account is touched). `value/demo.spec.ts`, `database/migrator.spec.ts` |
| 89 | The eight printed guides carried a logo the PDF builder had drawn itself (a green badge with a letter) instead of the real Greecon mark, and the handover sheet a customer is given on paper carried none: the app's own frame, with the logo, is not printed. Found by the founder, who asked where the logo was. | Medium | Fixed. The builder reads the brand's own file, `apps/web/public/greecon-logo.svg` (`docs/06`, "Assets"), for the cover and for the running header of every page, and the handover sheet opens with a letterhead: the mark, the company, its address on the web, and the words Handover sheet. `scripts/docs/lib/html.mjs`, `components/setup/HandoverSheet.tsx` |
| 90 | The platform ignored the person's text size. The page's body was set in pixels, so everything that inherited from it kept its size when a person enlarged their text (a phone's setting, a browser's), and at 200 % the titles stayed small beside status chips that doubled: the hierarchy broke. | Medium | Fixed. The body is `1rem`, so every size follows the setting (Apple: "give people the option to enlarge text by at least 200 percent"); drawings scale with their box. Measured by `scripts/e2e/a11y-audit.cjs`: the text of every page at 200 % (sideways scroll, cut-off words, text on text, text that did not grow). `docs/29`, rule S1 |
| 91 | No dark appearance, no more-contrast one, nothing for forced colours, and no way to find a site or a client but by clicking down to it. The platform followed none of the device's settings except reduced motion. | Medium | Built. The page follows the device's light or dark live, with no switch of its own (Apple: an app-specific appearance "makes people think your app is broken"); a surface that is above another is lighter in the dark; every pair measured (text 6.2:1 or more, 8:1 for body text, status words 6.4:1 or more on their tint); Increase Contrast and forced colours are honoured; print is always light. Quick find: Ctrl+K, Command+K, `/` or the Search button opens one box that finds a page (only those the role may open), a site, for Greecon's team a client or a request, and an action, in any order, without accents or capitals. `docs/29`, rules S5 to S9; `packages/shared/src/quick-find.spec.ts` |
| 92 | An audit of every page in a real browser, as each kind of person sees it (223 distinct findings): the bar at the foot of a phone covered whatever the Tab key scrolled to the bottom (WCAG 2.4.11); Escape did not close the person's menu or a row's "More"; headings that open a section were 22 to 33 px high and checkbox rows 24 px; a long address or domain widened a card past the screen at 320 px; "Details →" went to two places, "Reports" to two, three tables had empty headings, the demo banner sat outside any landmark; Privacy drew no bar for a signed-in person; Downloads and Trends were both titled "Reports"; and in the Help page a link to Reports led a role that may not use it to a page it may not open. | Medium | Fixed, each with a measurement. The second run found 20, which were then shown to be measurement artefacts and removed from the audit itself (a skip link still sliding away when the next stop was measured; content inside a closed disclosure counted as on screen). The final run, on the built platform across 38 pages, each on a desk and on a phone, in the light, the dark, more contrast, forced colours, less motion, at 200 % text and at 320 px: **0 findings**, after the checks were made stricter (they found the phone's top bar, where a long action covered the brand, and the numbered circle of the setup list at 200 %). `docs/29`, sections 3 and 7 |
| 93 | A customer's first day, run from nothing in a real browser (`scripts/e2e/first-day.cjs`: an empty platform, a request, onboarding, the first sign-in, an account with nothing in it, a site before its box has spoken). Every step worked. What it said did not help: an empty account said "Nothing to show yet" and, to a person who may not add sites, "Greecon adds your first site when your equipment is installed", with no word of who, how or when, and no step the owner could take; a site that had sent nothing showed six empty charts, an open form of ten price fields, and "Offline" for equipment that had never been connected (which has not gone offline: it has not started). | Medium | Fixed. An account with no site says what is not here and why, then three steps (Greecon sets it up; you say who is told, which can be done now, with a link; the first readings arrive, and until then Greecon says Unknown, never fine). A site before its first reading says it is being set up and that the page fills in by itself, draws one line where there were six empty charts, and calls its equipment "Not connected yet". Reports with no site says why there is nothing to download; Downloads and Trends have their own titles. `components/FirstRun.tsx`, `SiteBody.tsx` |
| 94 | Each kind of site run from zero with the real installer and the real box against pretend equipment that holds what real equipment holds (`scripts/smoke-sites.mjs`: a hotel, a solar plant with a battery, a farm, a water station; a 4 to 20 mA tank level, an Eastron float, a signed air temperature of -3.5 C, a battery's signed power, separate registers for each unit on one cable). All twenty-five readings were right. What the platform said was not, in two places that matter. (a) A grid meter fitted the wrong way round was invisible at night: the energy picture said "Exporting 0.5 kW to the grid" from a plant that was dark, the site stayed Stable, the setup step stayed "to do", and only commissioning by hand would have caught it, with every saving figure wrong until then. (b) The farm template collected air temperature and humidity and did nothing with them: -3.5 C at the field raised nothing. | High (a), Medium (b) | Fixed. (a) Energy cannot leave a site that nothing is producing for: where the grid meter reports export above 0.3 kW while solar is at zero and no battery is measured to be discharging into the grid, the energy picture says the clamps may be the wrong way round at once, and after five minutes a **Check today** alert opens; it is not judged where a battery whose power nobody reads might be the source, nor from readings that are out of date. (b) A **Frost alert at or below** limit, the grower's own (no platform default, as for irrigation: the same air is harmless to one crop and ruinous to another; entered on the limits step), opens an **Act now** alert after two minutes. The farm template tells the project manager to ask for it and to map the temperature as a signed number. `packages/gaia-core` (`derived-states.spec.ts`, `alerts.spec.ts`), `packages/shared/src/energy-flow.spec.ts` |
| 95 | The guides still said that a person on the list of people to tell needs their own login to acknowledge an alert, and that a person with only a phone number cannot. True before the link in the message (finding 78); false since. A project manager following them would have created logins nobody needed. A smoke run of a freshly started platform could not see a silent box for ten minutes (finding 76, by design). | Low | Fixed. The guides say a person acknowledges in Greecon or with the **I have seen this** link, which needs no login; the smoke runner starts its platform with a one-minute wait, as the browser journeys do. |
| 96 | Trouble done to the platform in a real browser, as it happens to a customer (`scripts/e2e/field-trouble.cjs`, and a customer suspended in `scripts/smoke-sites.mjs`), found five things the screens got wrong. (a) A person at a client that Greecon had suspended was told "Invalid email or password." at sign-in, though the API had said why; a person already signed in was shown "This page could not be loaded"; and a platform that was down, or a sign-in tried too often, read the same way, so people reset passwords that were right. (b) **Suspend this client** asked nothing, though it signs everyone out, turns the box away and stops every alert message for the account. (c) A control that cannot be used (a suspended client's "Open for setup", a button that is working) looked like one that can: the stylesheet had no disabled state at all. (d) The "More" menu on the last row of the Clients table opened inside the table's own scrolling box, so the words that say what suspending does were cut off and the table scrolled inside itself. (e) **Who is told** and the runbook said the team is told "at once" when a box goes silent; the message waits through the team's quiet hours (22:00 to 07:00 unless changed), and its log line showed the hour it is due in UTC. | Medium | Fixed. A suspended client's sign-in says so, with who to write to, and a wrong password, an unknown address, too many attempts ("Wait a minute") and a platform that did not answer each have their own sentence; a person already signed in is taken to the sign-in page with the same sentence (`lib/refusals.ts`, `lib/api.ts`). Suspending asks once and names what will happen; turning it back on asks nothing and the sessions that were open work again. Disabled controls are dimmed. The menu opens in its row. The text and the runbook say what the box message does at night, and the log shows the due time on the viewer's own clock. Checked in a browser (29 steps) and on a real box: the box is turned away with its own log line, and is heard again when the customer is turned back on. |


### Guided setup (added 2026-10-31)

A project manager with no engineering skills was asked to know a register, a speed and a unit number. The reasoning, the decisions (L20 to L23) and what is still not
known are in `docs/30-guided-setup.md`; these are the findings, each checked against the real box, the real wire protocol and a browser.

| # | Finding | Severity | Status and evidence |
|---|---|---|---|
| 97 | The setup list failed ("This page could not be loaded") for every farm, water station and blank site: the page looked up the panel of every step by name, and a step that a site does not have (the grid meter's direction, alert limits, prices) was not there to find. The first journeys only ever made a hotel. Found by the founder on the live platform. | High | Fixed (`ccc3e31`). A panel is made only for the steps the list has. `scripts/e2e/site-kinds.cjs` opens every page of every kind of site, on a desk and on a phone (46 checks). **Not live until the branch is merged.** |
| 98 | A project manager had to type, for each device, an IP address, a port and a unit number, and for the water module a register kind, an address, a kind of number and a 4 to 20 mA conversion from a datasheet. Every one is a place to be wrong, and a wrong one reads as a faulty device. | High | Fixed. Approved equipment with its numbers and settings fixed in `device-profiles.ts`; **Find equipment**: the box looks at its own private network and the platform fills in the addresses of what it finds, as the person who asked; the range on a transmitter's label is the only thing typed for the 4 to 20 mA module. `discovery.spec` (shared and box), `setup.service.spec`, the real box and a pretend kit for all four kinds of site (`smoke-sites.mjs`), `pm-e2e.cjs` and `guided-setup.cjs` in a browser. **No real module has been read** (open 32). |
| 99 | A flaw in the first design, found by the first test of the box's search: a unit that said nothing to a register it does not have was taken for a unit that is not there, so equipment that ignores unknown registers could never have been found; and recognising a meter by "its power register answers" would take a device that answers every register with zeros for a meter. | High | Fixed before anything depended on it. The first three questions are one register that every kind of unit has, and any answer, a refusal included, counts as present; what a unit is is decided by what it positively says (a module's own address, a meter's mains voltage), never by what it fails to say. `discovery.spec`: zeros, nonsense, an address that is not the unit's, a meter at 12 V. |
| 100 | Two meters of one kind at one number on two converters, or two of a kind at numbers that are not the kit's, could have been matched in the order they were found, swapping the grid meter and the solar meter: every figure of the site wrong and looking right. | High | Fixed. The platform says "Not sure which", says what to do and changes nothing for them. `discovery.spec`, `setup.service.spec`. |
| 101 | A single-phase meter fitted where the template planned a three-phase one, the commonest slip on a small site, could never answer the register the profile read, so the site would read "not answering" for ever, to someone who cannot tell why. | Medium | Fixed. When the planned model's own register is refused and the other model's answers, the device is read as the model that is there, its registers change with it and the page says so. Where both answer, the planned model is kept (open 34). `smoke-sites.mjs` (the solar site) with the real box. |
| 102 | A site could be commissioned with no signed order form and no record of who did the electrical work, and the note on a step was optional. | Medium | Fixed. The papers are the first step and the electrician the last before commissioning; each must say who and when (refused by the page and by the platform) and both are on the handover sheet. `setup-checklist.spec`, `setup.service.spec`, `pm-e2e.cjs`. The privacy page says the setup record keeps those names. |
| 103 | A tank reading a little over 100 at a full tank was called impossible and held up commissioning, and a level transmitter whose wire had come off was not called out at all (in the module's own 4 to 20 mA mode it can read as an empty tank). | Low | Fixed. A tank level may read five points either side of its range; the module is left in its default 0 to 20 mA mode, so a wire that has come off reads below an empty tank and the platform says "cannot be a tank level". `edge-catalog.spec`, `smoke-sites.mjs` (a broken wire). |
| 104 | The notes for the Waveshare modules and the SDM230 told the person on site to set addresses and speeds, and said the module's supply powers a two-wire loop, which the maker's page does not say. | Low | Fixed. The notes say what Greecon sets at the office, and that the loop's 24 V supply is wired as the module's manual draws it. `edge-catalog.spec`. |

### Found by independent review of guided setup (added 2026-11-01)

A reviewer who had not written it read the box's search, the platform's matching and the setup page, and was asked to find where it could do the wrong thing quietly. Each finding below was
reproduced or traced from a real input before it was fixed, and each fix has a test that fails without it.

| # | Finding | Severity | Status and evidence |
|---|---|---|---|
| 105 | What a meter is was decided by one answer, and one answer is easily lost on a serial line. A three-phase meter whose total-power register missed one answer looked like a single-phase one, and a device that said "busy" (Modbus exception 6) or "device failure" (4) was read as "no such register". | High | Fixed. A question a unit that is there left unanswered, or answered "busy", is asked again, twice at most (the first three questions, which rule an absent unit out, are asked once, so that stays cheap). Only exceptions 1, 2 and 3 say plainly that a register is not there; the planned model's register that merely missed an answer makes the page say it is not sure and to look again, never that the model is different. `discovery.spec` (shared and box), `setup.service.spec`. |
| 106 | The platform filled in more than a person had pressed a button for. A unit found at another number than the kit's (it may be a meter of the customer's own that happens to share the cable) was written onto the site's device on the box's say-so, and so was a switch of a meter to the other model, which changes what is read from it, with no audit line for the change of model. | High | Fixed. On the box's answer only an **exact** match (the kit's number), on a device with **no address yet**, as the **model that was planned**, is filled in. Everything else is offered ("Use this address") and applied only when a person presses it, as them. A model switch is all-or-nothing (every register is checked before any is changed), renames a device that carried its model's own name, is in the audit trail with the old and the new profile, and stays on the page as "Greecon reads it as a single-phase SDM230; the site's plan had a three-phase SDM630." `setup.service.spec`, `setup.postgres.spec` (across a restart). |
| 107 | A converter in a mode that fixes the unit number answers every number as the one device behind it. Ten units that said exactly the same words would have been offered as the grid meter, the solar meter and the load meter: one meter's readings under three names, every figure right-looking and wrong. | High | Fixed. Units that said exactly the same words are not believed to be different devices; none is matched, and the page says the converter must be in gateway mode. A single meter alone behind such a converter cannot be told from a meter at that number (open 39). `discovery.spec`. |
| 108 | The box could be pointed at itself (127.x, 169.254.x), which is not the customer's network, and an address written `010.1.1.1` (octal 8.1.1.1 to the system's resolver, a public address) passed the "private" check. The platform wrote an address a box reported to a device without asking whether it was a private one. | Medium | Fixed. The box refuses itself and says so, unless a desk or a test allows it (`GREECON_DISCOVERY_ALLOW_LOOPBACK=1`; the installer never sets it); leading zeros are refused with a sentence that says what to write; a result with a public address is refused at the door and, as a second line, never written to a device. `discovery.spec` (shared, box), `setup.service.spec`, `principal.guard.edge.spec` (the box's credential opens none of the four routes a person uses for this). |
| 109 | The box's answer could be wrong about how it ended. A box stopped in the middle of looking sent its half-answer as if it were all; a search that raised an error left the person waiting and started again at every heartbeat; a result the platform refused was sent again for ever. | Medium | Fixed. A stopping box ends the search at once and sends nothing; a failed search is reported once, as the answer, with a note in words; a result the platform refuses (a 4xx other than 401, 408, 429) is not sent again, and a busy or unreachable platform is. `runtime.spec` (30 tests), on a real socket. |
| 110 | An answer that came after the page had said "the box did not pick this up" (ten minutes) could still fill addresses in behind the back of someone who had stopped looking; a failure to fill them in was swallowed without a word; and pressing Find equipment left no trace of who sent a box to look at a customer's network. | Medium | Fixed. A late answer is not taken; a failure is kept and logged, with "Use these addresses" still there; "Find equipment requested" is in the audit trail with who, which box, and the address or port if one was given. `setup.service.spec`. |
| 111 | Smaller things, each seen in a browser or in the code. The ranges were applied in the order given, so a failure part way could leave a reading removed for nothing, and the same transmitter could be given twice; a level transmitter labelled in bar (a pressure sensor at the bottom of the tank) could not be entered; "2,5", as typed on a phone set to Albanian, was not a number; "Not fitted at this site" took a reading and its history away without a question; "Do next" was shown on a commissioned site; the Find equipment button dropped the keyboard focus the moment it was pressed; an empty port was sent as 0; two boxes of one name shared a key; a map invented positions for the devices whose real position nobody had recorded; the install card's sentence about the network said "local addresses" and not "private". Two tests could not fail: one only listed the kinds of register the box asks about, and one asserted that a made-up id was not empty. | Low | Fixed. All answers are checked first, settings are made before removals, and a transmitter given twice is refused; a level's label can be metres or bar (10.197 m of water to the bar, shown before saving); a decimal comma is a decimal point; the removal is asked first; the box's buttons keep the focus and ignore a second press; the map draws only what was surveyed and lists the rest. The tests were replaced by one that counts, on the converter's side of the wire, the function codes it saw: 2, 3 and 4, and no other. `guided-setup.cjs`, `a11y-audit.cjs` (0 findings), `typed-number.spec`. |

### The interface compared with its own definition (added 2026-11-29)

The running platform was looked at screen by screen, as Greecon's team and as a client, on a desk and on a phone, in the light, the dark and
"increase contrast", and set beside `docs/28`. These are the places where it fell short of what that document says, or showed something that was
true and not helpful. What changed is in `docs/28`, section 9, last paragraph.

| # | Finding | Severity | Status and evidence |
|---|---|---|---|
| 112 | A reading that is on or off was shown as a number and the word "state": a pump that was running read "Pump status 1.0 state", and a pump's on/off history was offered as a line between 0 and 1. | Low | Fixed. The word for each side is in one place (Running and Stopped, Online and Offline, On and Off); a value that is neither clearly on nor clearly off is shown as it came, never as a word it cannot stand behind; an on/off reading is not drawn as a line. `reading-words.spec` (shared). |
| 113 | The prices form was drawn open on every site page that had no prices yet. A form of nine fields sat between the answer and the readings, and the page was twice as long as it needed to be. `docs/28` says the prices sit behind a disclosure. | Low | Fixed. Closed on the site's page, open in the setup list while none are set; its name did not change, because the guides print it. Seen in a browser: the page went from 4,033 px to 2,250 px high at 1,440 px wide. |
| 114 | A new site's Trends showed six cards, each a lone dot on an axis whose two ends read the same time. It looked broken, and a line drawn through two points says nothing about a trend. | Low | Fixed. With fewer than three readings, one sentence says how many have arrived and that the charts appear as more do; on a chart with two readings the card says so. Seen in a browser. |
| 115 | The list of sites carried no numbers, though `docs/28` says each card has "the three numbers that matter for its kind". A client with several sites had to open each to see its solar power or its tank. | Medium | Fixed. Each site in a list carries up to three current readings (abnormal first); an out-of-date reading is left off, because a card has no room to show its age. `site-highlights.spec` (shared), `platform.highlights.spec` (API, including that an out-of-date or bad reading is never offered). |
| 116 | The energy picture was drawn on a canvas made for four spokes, whatever the site had, and blown up to the width of the card: a site with solar and a grid connection sat in one corner of a card about 700 px tall. | Low | Fixed. Cropped to the spokes the site has, drawn at one scale, with its words beside it when there is room. Seen in a browser. |
| 117 | Today (Greecon's team) put what the team needs to decide whether to call into one sentence ("Day 1. Online, version … Heard 20 seconds ago. Last reading just now. Open: 1 Act now."), and said nothing of how the sites divide between the four answers. | Low | Fixed. The facts are named pairs (Live, Box, Last reading, Open), and with more than one live site a line says how they divide. `pm-e2e.cjs` (106 checks, which read the same words). |
| 118 | The person's menu (on every page) has a name that does not contain the words a person sees on it: the initials were text, and the name and the role ran together. WCAG 2.5.3 (Label in Name) asks that they do, and a speech-control user who says what they see would not reach it. axe-core 4.14.1 reports it as serious on every page a person is signed in to (175 combinations of page and appearance in the tour). | Medium | Fixed. The initials are drawn from an attribute, not from text, and the name and the role are two words. `a11y-audit.cjs`, 0 findings. |
| 119 | A reading in words ("Running") was set at the size of a number, and at 200 % text it ran out of its card and over the label of the next. Found by the audit on the first pass of finding 112. | Low | Fixed. A reading that is a word is set smaller, a card is as wide as the text it holds (in rem, not pixels), and a name is never broken to make room for a badge. `a11y-audit.cjs`. |
| 120 | `npm audit` reported 11 advisories, three of them high: Next.js (several, among them cache disclosure and response injection in self-hosted apps), the file-upload middleware under the API (multer, by way of `@nestjs/platform-express`), and the development server of vite. The web app's build also stopped the first build of every run with a message about the Next.js one. | High | Mostly fixed. Next.js 16.4.3 to 16.4.6, `@nestjs/platform-express` 11.2.8 to 11.2.12 (multer 2.4.0 to 2.5.0), `@nestjs/swagger` 11.4.7 to 11.4.8, `js-yaml` 5.3.0 to 5.5.0: all inside the ranges the packages already declared, so no version was chosen by hand. **Left, and why:** vite, vitest and esbuild are development tools, and vite's advisories are about its development server, which a test run never opens; `uuid` sits under Google's authentication library, which the web app uses only on Cloud Run (`K_SERVICE`, so not at all on Railway) and calls only for `v4`, not the `v3`, `v5` and `v6` the advisory names, and the fix is a new major version of that library. `npm audit fix` cannot run on this tree (npm 10.9.9 stops with "Cannot read properties of null (reading 'edgesOut')" while resolving vitest's peers), so the packages were updated one at a time. `npm audit` now reports 6 (1 low, 4 moderate, 1 high: vite). On the new versions: the build and the typecheck of every package, the whole test suite (API 948, edge agent 181, edge simulator 1, GAIA core 117, shared 188), the project manager's journey in a browser (106 checks), the screenshot tour and the accessibility audit (neither found anything). |

## 3. Mistakes in our own first pass, caught by testing

A short list, because they are the kind a reader should expect more of:

- The first alert engine would have closed a critical tank alert the moment its reading went quiet
  (the state disappeared, so the alert looked cleared). Caught by a test written for "no news is not
  good news"; alerts now close only when their condition can actually be seen.
- A first draft checked every reading's device against the message. The edge simulator batches
  readings from several devices in one message, so that would have rejected valid data. Only tenant
  and site are enforced.
- Existing tests asserted the stop-blocking bug (a routine "off" refused under pressure). They were
  wrong, not the code under test, and were rewritten.
- A cross-tenant test first "failed" for the wrong reason (the fixture tenant did not exist). It was
  repaired until it failed for the right one, and proved with the fix removed.
- A test of the surplus rule had been written to expect "Constrained" with no limit configured, which
  encoded the invented 1.5 kW. It was the test that was dishonest, and it now expects silence.
- The whole-service isolation test was written to confirm that the Overview fix held everywhere. It
  found a second leak (finding 27) that no earlier test had looked for. Checking a fix in one place is
  not the same as checking the property everywhere.
- Two documents overstated what was built: the edge buffer as holding "a day or two" (it is about a
  day for a small site, and roughly an hour and a half at fifty devices), and the audit log as
  append-only (it is a record kept in the database, not a tamper-evident one). Both were corrected.

Added 2026-10-19, from the work since:

- The first session cut-off was written with the database's clock while the token carried the API's.
  A difference of a few seconds between the two would have ended no session after a reset, or every
  session at once. It is now written from the API's clock (`07201e2`). Found by re-reading the
  change, not by a test, and then given one.
- A test that a temporary-password session may only choose a new password began to fail one run in
  several once the cut-off existed, because it depended on which second the token was issued in. The
  test was rewritten to look at the session *before* the password changes, and to assert that the
  session ends afterwards. The behaviour was right; the test had been timed by luck.
- A download test passed or failed on the order of random identifiers (finding 42). A fix that
  makes an order depend on something nobody chose is a fix for a flaky test and for a flaky file.
- The static demo build failed twice for reasons only building found: a route file with no handler,
  and a route with no pages to build. Neither could be seen by reading.
- The first layout of the privacy page ran its paragraphs together, because of a layout rule meant
  for every other page. Found by looking at the page in a browser, not by any test.
- The first drafts of the launch pages contained statements that were invented or wrong: a web
  address that does not exist, a button that has another name, a pitch that said a text follows any
  low tank (only a critically low tank or a dry pump is texted; a tank that is only getting low is
  one email), the converter's mode named the wrong way round, advice about remote access, updates
  called "signed" when they are checked against a checksum, and a claim about how much memory the
  queue needs. Each was found by reading the page against the code, and corrected. A page that
  tells a project manager what to press has to be as true as the code.

## 4. What is still open

These are known gaps, not surprises. Priority order and proof gates are in
`docs/25-roadmap-and-proof-gates.md`; the decisions about what to leave for later, and the event that
would change each, are in `docs/27-launch-decisions.md`. The numbers are kept from the first version
of this list, so that an earlier reference still points at the same thing.

1. **Alerts are built, and have never reached a real phone or inbox.** Email and text for Act now, an
   email for Check today, the morning message, acknowledgement, escalation and the log are built and
   tested against stand-ins for the providers (findings 29 and 62 to 65). Not known until someone tries: whether
   `alerts@greecon.earth` lands outside spam once the domain is verified, and whether a sender name
   survives each Albanian network. Twilio is the only text provider tried for; none was compared.
   There is no WhatsApp, Viber or voice call.
2. **No command reaches equipment.** Every command is simulated. The conditions for the first real
   write are in `docs/23-safety-and-security-case.md` (release gate).
3. **The box is built and has only met a pretend meter.** The heartbeat, the three-day queue and the
   updates with rollback are tested in software (finding 30). They have not been shown on a real box
   with the internet cut, and the immediate message for a silent box (finding 77) has only met a stand-in
   provider: Greecon's own team is told at once, the customer by the morning message and the alert that readings
   are out of date.
4. **No asset health model.** Sites, devices and readings have computed health; assets do not.
5. **Security hardening, partly done.** Done: one demo login with its own password, staff accounts of
   Greecon's own, sessions that end the moment a person is turned off or changes password, one account
   per address, temporary passwords that only let a person choose their own, an owner who cannot be
   taken over by the team, a read-only demo login (findings 33, 36 to 41 and 44 to 50). Still open:
   **two-factor sign-in** (decided to wait until after the fifth site and before any control), **a
   tamper-evident audit log**, and a **forgot-password email** (a locked-out person is reset by the
   owner of Greecon's account after a phone call). See 16 to 19 and 26 below for the smaller gaps.
6. **Customer data export: built** (finding 31). Deleting a customer's data on their written request is
   a documented statement the founder runs by hand, not a button (`docs/launch/05-runbooks.md`, R11).
7. **Retention and deletion, processor records, a sub-processor register, an incident workflow.** The
   deletion statement and the incident runbook are written (`docs/launch/05-runbooks.md`); nothing
   deletes old readings by itself, and the registers are documents for the lawyer, not features.
   A raw-readings retention rule waits for the database to near its volume, or ten sites.
8. **Backups with a tested restore** have not been confirmed for the Railway database, and no restore
   has been tried. The plan and the drill are written (`docs/launch/01-founder-go-live.md`,
   `docs/launch/05-runbooks.md`).
9. **Single API replica, in-memory working set** (with write-through to Postgres). Fine for a pilot;
   the thresholds for changing it are in `docs/24-architecture-seams.md`.
10. **No Albanian.** The founder decided on English only; nothing Greecon sends is written in Albanian
    until a native editor has read it.
11. **Wastewater evidence** for hotels (lab-result register, operating records) is designed in
    `docs/19-domain-playbook.md` and deliberately not built until a hotel asks and a process engineer
    has reviewed it.
12. **Nothing has been tested with a customer.** The beachhead is a hypothesis with a test plan
    (`docs/25`), not a result.
13. **No real meter has been read by this software.** Every register comes from the maker's published
    tables; the real protocol is tested against a pretend meter. The SDM230's total power register and
    its serial settings vary by version, so the first install checks them on the meter's own display.
14. **Nothing is deployed.** No real Railway project, no verified Resend domain, no Twilio number, no
    DNS record for `api.greecon.earth` and `app.greecon.earth` exists yet; the steps are in
    `docs/launch/01-founder-go-live.md`.
15. **The legal and commercial papers are drafts.** The pilot order form, the data terms and the privacy
    page (`/privacy`) must be read by a lawyer, the accountant must say how to invoice, and an
    electrician must give a written price, before the first signature (`docs/27-launch-decisions.md`,
    L19). Every price in `docs/launch/03-hardware-and-wiring.md` is a planning estimate and the monthly
    fees are hypotheses.
16. **A temporary password does not expire** if nobody uses it. It is a strong one (about 59 bits) behind a
    rate limit, and is shown once; 72 hours would be right and is not built.
17. **A customer's administrator can put any international number in the list and send it test messages.**
    Limits are per account (six test sends an hour; sixty emails and twenty texts an hour for the
    non-urgent kinds); a number is not confirmed by a code first, a premium-rate number is allowed, there is
    no country restriction and no cap across the platform. Confirming each number and restricting
    countries is the fix.
18. **The "Request access" form has limits but no CAPTCHA.** It has field lengths, text without control or hidden
    characters, at most two web addresses in the words, one request an address a day, a hidden field a script
    fills in, a flood cap (past ten requests a day the sales address is no longer emailed about each, and is
    told once a day; every request is still kept) and a hard cap of three hundred kept an hour (findings 79, 87). A person
    who wants to fill the inbox with believable requests, one address each, still can.
19. **A box takes new software on the word of the platform it reports to.** The checksum comes from the same
    platform, so whoever controls the platform controls every box; code signing is not built. A box now
    refuses a plain-http platform address except on a private network.
20. **A restart is calm for ten minutes (finding 76), and no longer.** A box that has not reconnected after
    the wait is called silent, as it should be. The wait is `RESTART_GRACE_MINUTES` (0 to 60); the browser
    journeys set it to one. A platform that restarts again before the ten minutes are over says nothing about
    missing readings for as long as it keeps doing so; the outside check on `/health` is what calls that, and the log
    says the wait at every start (finding 87).
21. **One bad sample from a level sensor opens an Act now alert.** There is deliberately no delay on a tank
    (a delay would lengthen every real alert); the alert resolves itself after fifteen minutes of clear
    readings. To decide with real sites' numbers.
22. **A person who is told by message but has no login can acknowledge with the link in the message**
    (finding 78): it works for 72 hours and only says "I have seen this". Anyone who receives the message can
    use it, as anyone who reads the text on a phone could press Acknowledge; a forwarded text carries it on.
    It changes nothing else.
23. **A box whose clock is more than five minutes wrong has its readings refused**, and the box discards
    what the platform refuses. The installer warns about the clock; the platform's heartbeat reports the
    difference.
24. **The offline queue's memory grows with the readings in each message.** About three days holds for a
    site of up to about thirteen devices (a 25-device site holds about a day and a half); the service may use
    768 MB. A power cut straight after the box writes its queue or its identity file may leave an empty file
    on some disks (no fsync).
25. **The log of messages sent is in no download.** The readings, alerts, audit trail and the account's set-up
    are; a customer who asks for the message log is given it by hand (`docs/launch/05-runbooks.md`, R11).
26. **Signing out does not end the token** (twelve hours); turning a person off, a new password or a
    changed role do.
27. **The second pilot goal is the owner's word, not a measurement:** Greecon does not know whether an
    email was opened (`docs/27`, A1).
28. **A customer suspended part way through an Act now alert, and made active again while it still stands,
    is not told again from where it stood.** What fell due during the suspension was dropped ("The account
    is suspended, so nothing is sent for it"), so the people on the list hear nothing more of that alert
    until it is acknowledged, or clears and comes back. An alert that opened during the suspension is
    messaged normally from the first round after the customer is active again. The runbook says to look
    at **Alerts** when a customer is turned back on (`docs/launch/05-runbooks.md`, R4, point 8).
29. **The log of messages has no clean-up, and two of its queries read all of it** (the check for a message
    taken and never finished, once a round; the count of what went out in the last hour, for each message).
    Measured at 600,000 rows each takes about a seventh of a second; at five customers that is years away.
    Before about fifty customers: a retention rule and two partial indexes.
30. **Small things in the alert messaging that were seen, understood and left as they are:**
    - Boxes that go silent in two waves (two, then two more a few minutes later) are two messages, not one storm
      of four: a storm is boxes that began within two minutes of each other. Nothing is lost.
    - A person with a phone number and no email address is texted the urgent alert and escalations, and is
      never told that a colleague acknowledged it or that it cleared (texts are for Act now only,
      `docs/27`, L11). The manual says to give everyone an email address.
    - The note that someone acknowledged an alert, or that it cleared, is planned once; one database failure at
      that instant loses the note. The alert itself is right on screen, and the people told keep thinking it
      is unacknowledged.
    - A Check today email dropped by the sixty-an-hour limit is shown as **Not sent**, and the line on the
      screen says Greecon keeps trying although it does not. Needs a flood of non-urgent alerts.
    - A person put at the top of the list after the first Check today email went is sent a second one; a person
      moved up the list does not have their steps pulled forward.
    - If the database fails between an Act now message being refused and its next try being saved, the message
      can be sent twice. That was chosen over the loss it prevents.

31. **The limits for each address (sign-in, the request form, the alert link) are kept in the API's memory by a
    library that never forgets an address it has seen.** Someone with tens of thousands of different addresses
    could slow the platform for some seconds; looking at an alert link and pressing its button are counted apart
    (thirty a minute each, not together). Not needed for five sites; a limit at the host's edge is the fix. They also
    rely on the host putting the visitor's address last in `X-Forwarded-For` (Railway does, and the web app reads
    the last entry). Check it on the first deploy: wrong passwords from your phone, on its mobile network, must not
    stop a sign-in from a laptop on another network.

32. **No real Waveshare module has been read.** The channel registers (input 0 to 7), the address register (holding 0x4000) and the digital inputs (function 02, 0 to 7) are from the
    maker's pages (read again on 31 October 2026; the page for the IO module warns that its example frames do not always match their labels). Everything is tested against a pretend kit that
    answers as the pages say, and the real box on a real socket. The first real kit is rehearsed on a desk before any site (`docs/launch/02`, section 13).
33. **No real converter has been looked at.** Some answer a request for an absent unit with an exception and some say nothing (the box handles both); a converter that accepts only one connection
    may drop the box's reading connection for a moment while it looks. Looking is manual, so this costs one round of readings at most.
34. **An SDM630 fitted where an SDM230 was planned** reads phase one's power until the commissioning comparison with the meter's own display finds it: where both power registers answer, the
    planned model is kept. The install card lists the model to fit.
35. **A search and its answer are kept in the platform's memory**, not in the database: a restart in the minute between loses them and the person presses the button again.
36. **The Albanian drafts of the three messages to the customer have not been read by a native speaker** (decision L12).
37. **The box's operating system and the one pasted install line are still a terminal step.** There is no zero-touch first boot.
38. **Equipment Greecon does not know** (a soil probe, a weather sensor, a battery) is still typed by hand from the maker's table; none is approved. A converter whose address changes under the box is found
    again only when someone presses Find equipment.
39. **One meter alone behind a converter in the wrong mode** (one that fixes the unit number) looks like a meter at whichever number it is asked at: the box can tell the mode is wrong only when two
    units give exactly the same words. The install card names the converter's mode, and the first reading is compared with the meter's display.
40. **A converter that is slow or tolerates one connection** may leave a question unanswered on the first try; the box asks again, twice, but an overwhelmed converter can still make a unit look absent.
    The page says what to check, and the next look is one press away.
