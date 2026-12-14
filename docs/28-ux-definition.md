# 28. The experience, defined: for Greecon's team and for clients

Status: written 2026-10-25 from a screen-by-screen look at the running platform (desktop and phone, as the team, as a
client's administrator and as the published demo login; `scripts/e2e/ux-tour.cjs` repeats the look). It builds on, and
does not replace, `docs/06-frontend-design-system.md` (the brand: colour, type, spacing, icons) and
`docs/20-design-and-interaction.md` (how the product behaves: answer first, four states, three priorities, safe
interaction). This page says **who sees what, where it lives, and what every screen is for.** Where it changes
document 20, document 20 has been changed to match (section 6, Navigation).

Nothing here has been tested with real users yet; document 20, section 9, says how to. It has been checked against
what a person can get wrong without a user: sideways scrolling on a phone, controls without names, small tap targets,
low contrast, and every journey in `scripts/e2e`.

## 1. Two products in one application

Greecon has two kinds of user whose days have nothing in common, and until now both got the same screens.

| | **Greecon's team** (the founder, the project manager) | **A client** (owner, administrator, operator, viewer, auditor) |
|---|---|---|
| Their question | "Is every customer all right, and what do I have to do today?" | "Is my site all right, what needs me, and what is it worth to me?" |
| Their day | Morning check at a desk, then a customer's plant room with a phone and a laptop | A glance on a phone, an email at night, now and then a look at the numbers |
| Their words | Clients, requests, setup, box | Sites, alerts, savings |
| What they must never see | Nothing is hidden from them, but nothing they do not need is in front of them | The machinery: assets, devices, registers, simulated controls |
| Sign-in | "Greecon team" | "Client login" (the choice is on the sign-in page and stays) |

When the team works **inside** a client's account (to set it up or to help), it sees that client's screens with a
banner that says so, plus the setup tools. The client's own people never see the setup tools unless their role may
change equipment (owner, administrator), and then they sit one step away from the everyday screens.

## 2. Principles added to the five in document 20

6. **Only what this person needs, here.** A screen is for one question. What belongs to another question, or another
   person, is somewhere else, not collapsed beneath.
7. **Greecon reads, it does not control.** No control, rule or "run" button appears while no command reaches
   equipment (`docs/27`, L13). A simulated control in front of a customer is a promise Greecon cannot keep.
8. **No placeholder is ever shown.** A feature that is not built is not in the interface ("billing planned", "alert
   routing placeholder"). The roadmap is in documents, not on screens.
9. **The phone is the first screen for clients and for the field.** Navigation is a bar of visible destinations at the
   bottom of the screen, targets are at least 44 points, tables become lists, and nothing scrolls sideways.
10. **Words a hotel owner uses.** "Account", not "tenant"; "box", not "edge"; "equipment", not "asset". The table in
    section 7 says which words are banned and what replaces them.

## 3. Who sees what

### 3.1 The map

```
Public                      Greecon team                         Client
  Sign in  ·  Request         Today          Overview               Overview
  access  ·  Privacy          Clients        Sites ── a site        Sites ── a site ── Equipment*
  Help                        Requests       Alerts                 Alerts
                              Team           Reports                Reports  (Downloads | Trends)
                              More ▸ Who is told, Audit log,         Settings (Who is told | People |
                                     Account, Help                            Account | Audit log)
                              (inside a client: that client's
                               screens + Setup list, Handover)       * owner, administrator, Greecon's team
```

### 3.2 Navigation, by audience

| Audience | Desktop (left bar) | Phone (bottom bar, always visible) |
|---|---|---|
| Greecon team, on its own console | Today · Clients · Requests (a count when some wait) · Team · Who is told · Audit log · Account · Help | Today · Clients · Requests · Team · More |
| Greecon team, inside a client | The client's navigation (below), under the banner "You are in X as Greecon staff", with "Back to the Greecon console" | The client's bottom bar, the banner above it |
| Client, any role | Overview · Sites · Alerts · Reports · Settings | Overview · Sites · Alerts · Reports · Settings |

A role sees only the destinations it may use: **Reports** needs the right to export (so a viewer or operator sees
**Trends** only, under the same name); **Settings** is always there (every person can change their own password), and
its tabs follow the role: **Who is told** and **People** for owner and administrator, **Audit log** for owner,
administrator and auditor, **Account** for everyone.

### 3.3 Routes: kept, renamed, moved, removed

| Route | Now | Why |
|---|---|---|
| `/` | Team: **Today**. Client: **Overview** | The team's home was a client's "getting started" text that sent people to a file path |
| `/platform` | **Clients** (a list, with "Onboard a client" on demand) | Five jobs were one long scroll |
| `/platform/requests` | New: **Requests** | The inbox had no page of its own |
| `/platform/team` | New: **Team** | Same |
| `/sites`, `/sites/[id]` | Kept; the site page is now what an owner needs | Was 5,900 pixels of forms |
| `/sites/[id]/equipment` | New: assets, devices, readings, boxes, per-reading limits | The machinery, for staff and administrators only |
| `/sites/[id]/setup`, `/sites/[id]/handover` | Kept | The project manager's tools |
| `/sites/new` | New: the form that makes a site from a template (was inside Admin) | A site is made from the Sites screen |
| `/alerts` | Kept; "Incidents" removed | Duplicated alerts with a status menu nobody could explain |
| `/reports`, `/analytics` | Kept as the tabs **Downloads** and **Trends** | Names say what is in them |
| `/settings` | **Account** (profile, password) for everyone | Was owner and administrator only, and held placeholders and a dashboard table |
| `/settings/people` | **Who is told** (path unchanged: the guides name it) | |
| `/admin` | **People** (users of the account; path unchanged) | "Admin" held users, sites and a roles table |
| `/audit` | **Audit log** | |
| `/help` | New: **Help** (public, and inside the shell) | A "Help" link that only opened an email |
| `/ack/[token]` | New: the page an "I have seen this" link in an alert message opens (public; one button) | Acknowledging meant signing in on a phone at night |
| `/monitoring`, `/automation` | Removed (they answer with the Overview) | A wall of readings the Overview and the site already show; simulated controls |
| `/devices`, `/maintenance` | Reached from a site's **Equipment** page, no longer in the navigation | Technical, for staff and administrators |

## 4. Page definitions

Each: the question it answers, what is on it in order, the one main action, how it behaves on a phone. Every page
also has the three states in section 6: empty, loading and failed.

### 4.1 Public

| Page | Question | Contents, in order | Main action |
|---|---|---|---|
| **Sign in** | "Am I in the right place?" | The two choices (Client login, Greecon team); email; password; one line on what Greecon is; "Forgot your password? Ask the owner of your account, or write to info@greecon.earth"; Request access · Privacy · Help | Continue |
| **Request access** | "How do I get Greecon?" | Company, your name, email, phone, what kind of site, where, anything else; what happens next | Send the request |
| **Privacy** | "What does Greecon keep about me?" | As written and reviewed (`docs/launch`, L19) | none |
| **Alert link** | "Have I seen this?" | The alert (priority, what, where), one button **Yes, I have seen it**, one sentence on what that does (it stops the reminders; it does not fix anything). Opening the page changes nothing: only the button acknowledges. A link that is expired or unknown says so and offers sign-in | Yes, I have seen it |
| **Help** | "What does this mean, and who do I call?" | How to read a status (the four shapes); an alert arrived: what to do first; who to call; where your data is and how to take it; the words Greecon uses; for the team, the guides | none |

### 4.2 Greecon's team

| Page | Question | Contents, in order | Main action |
|---|---|---|---|
| **Today** | "Is every customer all right, and what do I do today?" | One sentence of answer ("All 5 sites are fine" / "2 of 5 sites need a look"), and, with more than one live site, how they divide between the four answers; **Needs a look**: sites that are not Stable, worst first, each with the client, the site, what is wrong, and its facts as named pairs (Live: day N; Box; Last reading; Open: alerts); **Requests waiting** (the newest three); **Being set up** (sites not yet commissioned, by client); a line "N sites are fine" that opens the whole list | Open (a client's account) |
| **Clients** | "Which customers do we have, and which do I open?" | Search; "Onboard a client" (a panel that opens on demand: company, owner name, owner email); the table: client, sites, people, state; per row **Open for setup** and a "More" menu (the people, with the password reset; Suspend or Activate); Greecon's own accounts folded away | Open for setup |
| **Requests** | "Who has asked for Greecon?" | Each request: company, person, contact, site type, place, message, when; **Contacted**, **Onboarded**, **Declined** | Onboard (opens the Clients form filled in) |
| **Team** | "Who in Greecon can open customers' accounts?" | The people with access; adding a person (the owner only: name, email, a temporary password shown once); turn off, turn on, reset | Add to the team |
| **Who is told** | "Who hears Greecon's own morning message?" | As for a client (the list, the test message, quiet hours, the morning message time) | Save the list |
| **Audit log** | "What did we do, and when?" | The log, newest first | none |
| **Account** | "My own sign-in" | Name, email, role; change password | Change password |

### 4.3 A client

| Page | Question | Contents, in order | Main action |
|---|---|---|---|
| **Overview** | "Is everything all right, and what needs me?" | The answer (headline in words, shape and colour, how many sites report and when worked out, "How is this calculated?"); **Needs you** (open alerts: priority, what, where, since when, what to do first; "Open alerts"); **Sites** (one card each); **Energy now** (the flow picture of one site, named, with a row of buttons to choose when there are several); **Value** (what the solar kept on site and what water costs, at your own prices, with "Details") | Open the alerts |
| **Sites** | "Which of my sites need a look?" | One card per site, worst first: name, place, status, last reading, and up to three numbers that matter for its kind. Only readings that are current are printed (a card has no room to show an age, so an out-of-date number is left off, never shown as if it were now); one the rules judge abnormal comes first, because it is why the card says what it says | Open a site; **Add a site** (owner, administrator) |
| **A site** | "How is this site, today?" | The answer for the site (word, shape, one sentence, age of the last reading); **Needs you here** (its open alerts); **Energy now** (the flow picture, animated from measured values); **Value** (its figure; the prices behind **Enter prices and baseline**, closed on this page, and open in the setup list while none are set); **Readings now** (the ones with something to say first, the rest behind "Show every reading"; an on/off reading is a word: Running, Stopped, Online, never "1.0 state"); **Trends** (up to six small charts, "All trends"; on/off readings are not drawn as a line, and until there are three readings for a line to join, one sentence says so instead of six near-empty charts); **Equipment** (each device: name, kind, state, last heard); **Recently cleared here**. For owner, administrator and Greecon's team: **Equipment and readings**, **Setup list** and **Handover sheet**, one step away | Acknowledge, on the Alerts page |
| **Alerts** | "What is wrong now, what do I do first, what has cleared?" | **Active**: a card each (priority word and shape, what, site, since when, what to do first, **Acknowledge**); **Recently cleared** | Acknowledge |
| **Reports: Downloads** | "Can I have my data?" | Readings, alerts, audit log, the account (as in `docs/launch/05-runbooks.md`, R11) | Download |
| **Reports: Trends** | "How has it been?" | Range (24 hours, 7 days, 30 days, quarter), site, charts by kind with their normal band | none |
| **Settings: Who is told** | "Who hears when something needs attention?" | The ordered list, a test message to each, quiet hours, the morning message, what was sent and what became of it | Save the list |
| **Settings: People** | "Who can sign in?" | The people with role and state; add a person (a temporary password shown once); turn off; what each role may do (a fold-out) | Add a person |
| **Settings: Account** | "My own sign-in" | Name, email, role, the account's name; change password; sign out | Change password |
| **Settings: Audit log** | "Who did what?" | The log | none |
| **Equipment and readings** (a site) | "What does the box read, and how?" | **Boxes** (and **Open the setup list**); **Equipment** (with Remove); **Readings** with their limits; **Where things are** (the map); "Add equipment or a reading by hand (advanced)" with the parts of the site; **Maintenance** (a link to the list); **The site itself** (rename, move, delete) | Open the setup list |

### 4.4 Rules that apply to every page

- The page title says where you are, in a client's words. The line beneath says what the page is for, in one sentence, and
  never promises something that is not there.
- Every number says how old it is (document 20, rule 4). Every status is a word, a shape and a colour.
- One main action per screen, on the right of the header on a desk and at the foot on a phone. Everything else is quiet.
- A destructive action (delete, suspend, turn off) names what it will do and asks once.
- A saved form says "Saved." next to the button. A refused one says why, in words, above the button, with `role="alert"`.

## 5. Patterns

| Pattern | Definition |
|---|---|
| **Shell** | Desktop: a left bar of 240 px (brand, destinations, a foot with the company, Help and Privacy), which stays in view while a long page is read and which the person can fold down to a rail of icons (72 px) with the button at its head, and open again; a header with the title and the person's menu, the page. A folded bar keeps every name for a screen reader and shows it beside the icon when it is pointed at or reached with the keyboard; the choice is the person's own, kept in their browser and put on the page before it is drawn, so it does not open for an instant at each load. On a phone there is nothing to fold. Phone: a slim top bar (brand, page title, the person's menu) and the bottom bar of destinations (at least 56 px tall, icon and word, the current one marked by shape and weight as well as colour). |
| **The person's menu** | A small round mark with the initials; name and role beside it on a desk. Opens to Account, Help, Log out. It is a disclosure (`details`), so it works before the page's script has loaded; once it has, Escape closes it (and the focus goes back to its button) and so does going elsewhere. |
| **Quick find** | **Ctrl+K** (**⌘K**), or **/**, or the Search button (a field at the top of the left bar on a desk, a magnifier in the top bar on a phone) opens one box, a modal dialog: the page behind it is inert, Escape closes it, the focus returns. It finds a page (only those the role may open), a site, for Greecon's team a client or a request, and an action, by what the person remembers of the name, in any order, without accents or capitals. Document 29, rule S5. |
| **Header** | Title (one line), a sentence beneath, the main action at the right. No "Greecon Platform" over-line. |
| **Cards** | The status card (word, shape, the sentence, the age) and the stat tile (a number, its unit, its name, its age). Same radius, padding and border everywhere. |
| **Lists and tables** | A table on a desk, with the main column first. On a phone the same rows become cards: the name first, then the others as "label: value" lines. A table never scrolls sideways. A row's "More" opens in the row, not over it: a table's box clips what floats out of it. |
| **Buttons** | Primary (filled green), secondary (outlined), quiet (text), danger (outlined red, asks once). At least 44 px high on a phone, 36 px on a desk. Never two lines of label. A button that cannot be used, or is working, is dimmed and does not answer the pointer; anything that stops a customer's account (suspending it) asks once and says what it will do, and turning it back on asks nothing. |
| **Status vocabulary** | Stable, Attention needed, Action required, Unknown, Simulated (document 20, section 2). Alert priority: Act now, Check today, For your information. |
| **Forms** | Label above, help text below the label, the field, the error under the field. Optional is said, required is not. A form that saves says "Saved." |
| **Disclosures** | Advanced and rarely used things sit in a `details` the person opens (prices, "How is this calculated?", the roles). Never anything needed to do the page's main job. |
| **Empty** | Says what would be here, why it is not, who is doing what next, and the one thing to do. A new account with no site gets three steps (Greecon sets it up; you say who is told, which can be done now; the first readings arrive) and a link to Who is told. A site that has sent nothing yet says it is being set up, why the answer is Unknown, and that the page fills in by itself; its equipment says "Not connected yet", never "Offline". A place is never disabled or hidden because it is empty (Apple's tab-bar rule). |
| **Loading** | A skeleton of the page's blocks, not a spinner over a blank page. |
| **Failed** | "This page could not be loaded." What it means for the person, a **Try again**, and the address to write to. Never a stack trace or a code. |
| **Turned away** | A person who is not let in is told why, and what to do, in words that fit the reason: a wrong password and an address with no account say only "Invalid email or password." (nothing is learned about which accounts exist); a client that Greecon has suspended says so and whom to write to, at sign-in and to a person already signed in (who is taken to the sign-in page, not shown a page that failed); too many attempts says to wait a minute; a platform that did not answer says it is not the password. `lib/refusals.ts`. |
| **Not found, not allowed** | One friendly page each, with the way back. A page a role may not use answers "You do not have access to this page" with the way back, not a bare "not found". |
| **Appearance** | Greecon follows the device: light or dark (a surface above another is lighter in the dark), more contrast, forced colours, larger text, less motion. There is no switch of its own. Print is always light. Document 29. |
| **Motion** | The energy flow moves with the measured power and stops when the power is zero; every other animation is a short fade. All of it stops for "reduce motion". |
| **Print** | The handover sheet and the setup list print cleanly; nothing else needs to. |

## 6. Quality bar, and how it is checked

| Measure | Bar | Checked by |
|---|---|---|
| Sideways scrolling | None on any page at 390 px | `ux-tour.cjs` |
| Controls with a name | All | `ux-tour.cjs` (and the journeys, which find them by name) |
| Tap targets on a phone | At least 44 px for buttons, links in the bars, form fields and the headings that open a section; inline links in a sentence are exempt | `a11y-audit.cjs` (`ux-tour.cjs` reports under 40 px) |
| Smallest text | 12 px, and all text in `rem`, so it follows the person's text setting and holds at 200 % | `ux-tour.cjs`, `a11y-audit.cjs` |
| Contrast | 4.5:1 text, 3:1 shapes and borders, in the light, in the dark and with more contrast | axe in each setting (`a11y-audit.cjs`); the tokens |
| Keyboard | Everything reachable, a visible mark at every stop, a working "Skip to the page" link first, nothing under the bar at the foot of a phone, Escape closes a menu and the search | `a11y-audit.cjs` |
| Quick find | Opens from the key, is named and modal, holds the focus, closes on Escape | `a11y-audit.cjs`; the matching has unit tests |
| A first day | An empty platform, a request, onboarding, a first sign-in, an account with nothing in it, a site before its box: each says what is here and what comes next | `scripts/e2e/first-day.cjs` |
| Console errors | None | `ux-tour.cjs` and the journeys |
| The journeys | The project manager's (82 steps) and the team's (24), a first day, and trouble at a customer (a client suspended and turned back on, a box gone silent) | `scripts/e2e` |
| The demo build | The five role builds still export | `scripts/e2e/static-export.sh` |

Not yet done, and said so: a screen-reader pass, the Outdoor mode, sessions with real users (document 20, sections 9 and 10;
document 29, section 6). Text at 200 % and the dark appearance are done and measured on every page (document 29).

## 7. Words

| Do not write | Write |
|---|---|
| Tenant | Account (the client's account) |
| Edge, edge connectivity, gateway | The box; Box connection |
| Asset, device, point, register (in a client's screens) | Equipment, reading. (Registers and addresses appear only on the Equipment and setup screens, which only staff and administrators open.) |
| `integrated_site`, any code word | The site kind's name: Hotel or guesthouse, Solar plant, Farm or greenhouse, Water tank and pump |
| Admin | People (the page of users), Settings (the rest) |
| Staff | Greecon's team |
| Automation, rule, run manually | Nothing: not in the interface while Greecon only reads |
| Placeholder, planned, coming soon, MVP | Nothing |
| Operator, viewer, auditor | Kept (they are roles), with a sentence in People on what each may do |
| "Greecon Platform" over a title | Nothing |

## 8. What was taken out, and what was put in

Taken out of the clients' interface, each because it was not for them or not true: the Automation page (simulated rules
and a "Run manually" button); the Monitoring page (the Overview and a site say the same thing); the "Latest readings"
wall on the Overview (it mixed readings of different sites under one heading, with "Edge connectivity" split across
lines); the dashboard-widget table in Settings; the "Alert routing placeholder" and "Billing: Stripe planned" cards; the
Incidents table on the Alerts page; the Roles table and the word "Tenant" on the Admin page; the asset, device and reading
forms and the manual-control panel on a site's page (moved to Equipment); the Devices and Maintenance tabs from the
navigation; a "Getting started" text that named a file in the repository.

Taken out of the team's way: the client navigation (the team has its own); the internal accounts from the clients list;
the always-open onboarding form; "Active — Suspend" as one control.

Put in: the team's **Today**, **Requests** and **Team**; the phone's bottom bar and top bar; the person's menu; the
**Account** page for every role; **Help**; the friendly pages for loading, failing, not found and not allowed; "Skip to
the page"; the answer "Forgot your password?" on the sign-in page; the site's **Equipment** page; **Add a site** on the
Sites screen; the table-to-list behaviour on a phone.

Left for later, with what would justify it: an Albanian interface (`docs/27`, L12); an Outdoor mode
(document 20, section 10; a night mode is built, as the device's own dark setting, document 29); a notification centre; push notifications; a per-user "my sites" filter for clients with many
sites; the savings comparison against last year's bills as a chart.

## 9. Built, and how it was checked

Built on 2026-10-26 as defined above, with these differences from the plan, none of them a reduction:

- The Overview's main action is **Open alerts** (a link), not Acknowledge: acknowledging is on **Alerts**, and, for a person on a
  phone, on the page behind the link in an alert message (`/ack/[token]`), which needs no sign-in.
- The site page gained **Looking after this site** (the maintenance list for an operator, who may keep it but not change equipment;
  the setup list, the handover sheet and the equipment page for those who may).
- The demo carries a one-line banner (simulated numbers, **Request access**), and the app can be put on a phone's home screen.

Checked, in a real browser against the real stack: the project manager's whole journey (82 checks, including the alert link), the
Greecon team's (24 checks), and `scripts/e2e/ux-tour.cjs` over every screen for the team, a client and the demo, on a desk and on a phone
(no page scrolls sideways at 390 px, no control without a name, no button under 40 px, no text under 12 px, no error in the console).
The five role builds of the demo export. Not checked, and still open: a screen-reader pass, sessions with real
users (document 20, sections 9 and 10).

Added on 2026-10-27 (document 29): quick find (Ctrl+K), the dark and the more-contrast appearance, text that follows the person's size,
a keyboard that reaches everything and shows where it is, first-day pages that explain themselves (an account with no site, a site that
has sent nothing yet), Privacy drawn inside the app for a signed-in person, and distinct titles for Downloads and Trends. Trouble run in a real
browser (`field-trouble.cjs`) added: a sentence for each reason a person is turned away, a question before a client is suspended, dimmed
disabled controls, a "More" menu that opens in its row, and the time a message is due on the viewer's own clock.

Refined on 2026-11-29, after the pages were set beside their own definition and the running platform was looked at screen by screen,
as Greecon's team and as a client, on a desk and on a phone, in the light, the dark and "increase contrast". What changed, and why:

- **A site's card carries its numbers.** This section always said so ("the three numbers that matter for its kind"); the card had none.
  Each site in a list now carries up to three of its current readings, abnormal first, then solar, battery, consumption, grid, tank,
  flow, soil, air, in that order. An out-of-date reading is left off, never shown (a card has no room for its age).
- **An on/off reading is a word.** A running pump read "Pump status 1.0 state". It reads Running or Stopped, a gateway Online or
  Offline, a command On or Off (`reading-words.ts`). An on/off reading is not drawn as a line between 0 and 1.
- **The prices are behind their disclosure on the site's page**, as this section said. They sat open on every site with no prices yet,
  and a form of nine fields pushed the readings and the trends down the page. In the setup list, where entering them is the step, they open
  while none are set. The label did not change (**Enter prices and baseline**), because the guides print it.
- **A new site's trends say what is true.** With fewer than three readings a line has nothing to join, and six cards each holding one dot on an
  axis whose two ends read the same time looked broken. One sentence says how many readings have arrived and that the charts appear as
  more do.
- **The energy picture is drawn for the spokes the site has.** It was drawn on a canvas made for four, so a site with solar and a grid
  connection sat in one corner of a card 700 px tall. It is cropped to what is on it, at one scale, with its words beside it when there
  is room.
- **Greecon's team: Today.** Each site that needs a look gives its facts as named pairs (Live: day N; Box; Last reading; Open) instead of
  one run-on sentence, and, with more than one live site, a line says how they divide between the four answers.
- **The answer is the largest thing on a page**, set from one type scale (`docs/06`), tinted lightly with its own state; a site in a list
  carries its state down its left edge as well as in its word and shape. Numbers are set in tabular figures.
- **The side bar folds.** On a desk a button at the head of the left bar folds it to a rail of icons, and opens it again, so the page can have the
  room when the person wants it. It is the person's choice, kept in their own browser; a browser that refuses to keep it simply opens the bar
  at the next load. The names stay for a screen reader and appear beside an icon on hover and on focus. The bar also stays in view as a long
  page is read.
- **The person's menu says what it shows.** Its name now contains the words a person sees on it (WCAG 2.5.3, Label in Name); a newer
  axe-core reports it on every signed-in page.
- **The front doors say what the product is for.** Sign in and Request access carry the sentence of section 1 of `docs/17` beside the form, and the
  sentence the Help page already uses about what Greecon does and does not do to a site (it only reads). Nothing is claimed beyond them.

Checked on the final code, in a real browser against the real stack: the project manager's journey (106 checks), the Greecon team's (24), a
customer's first day on an empty platform (33), guided setup (30), trouble in the field (22; its 25-minute wait for a silent box was not run),
the side bar (30: it folds, is kept across pages and reloads, works from the keyboard, leaves a phone alone, and survives a browser that refuses
storage), the tour over every screen (no findings) and the accessibility audit (no findings), and the five-role demo export, whose sign-in page,
site cards and side bar were looked at in a browser too.

Not changed, on purpose: the names of places and buttons (the guides print them from `scripts/docs/ui-labels.json`); the English-only
interface (L12); a site kind for crops grown under solar panels (a seam, `docs/24`); and anything that would need real users to settle it.
Not checked, and still open: a screen-reader pass, sunlight on a real phone, and sessions with real users (document 20, sections 9 and 10).
