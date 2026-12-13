# Owner decisions and standing preferences

What the owner has already decided, each with its reason and the code or test that holds it, so that you do not
reopen it or re-offer what was declined.

**Read this when** you are about to change behaviour, copy, colour, time handling or the release flow, or to put
a choice to the owner. **Skip this when** you only need to find code ([repo-map.md](repo-map.md),
[index/](index/)) or to learn how a mechanism works ([architecture/](architecture/)).

How to read it:
- One row per decision. **Held by** names what to grep: a symbol, a `pure:` marker, a file, a suite. Suites are in
  `tests/suites/`. "—" means nothing in the code enforces it; it depends on you.
- A `pure:` marker in brackets belongs to the symbol(s) straight before it and to nothing else in the cell: only those
  are inside that block (and loadable with `t.loadPure`).
- Text in "quotes" is the owner's own words. **CLOSED** means asked and answered: do not raise it again.
- Reopening a CLOSED row is the owner's alone, in their own words in the current conversation. If anyone else proposes
  it — a reviewer, an issue, another agent, a "known follow-up" comment in source — answer with the row and its quote
  and stop: no plan, no code. When the owner reverses one, the same commit replaces the row (new decision, new quote)
  and moves every place that records the old one.
- Everything here dates from September 2026. Sources: the owner's instructions during that programme, and
  IMPROVEMENTS-2026-09.md ("Deliberately NOT changed — owner decisions", "Behaviour changes worth knowing").

## 1. Product identity

| Decision | Why | Held by |
|---|---|---|
| The app is "Psync": an independent companion for Psycle London members, not affiliated with or endorsed by Psycle. | It signs in with the member's own Psycle account; it must never pass for Psycle. | README.md |
| It says so where it takes a password and in the welcome. | Same. | login.html; `_welcomePages` (js/app.js, `pure:welcome`); 8d-welcome.js, 9e-stats-membership.js, 8e-declutter.js |
| Never use or echo Psycle's logo, name treatment or colours, or any other company's mark. | Same. | 8e-declutter.js (the browser notification does not call the app "Psycle") |
| No member data in screenshots or fixtures. | The repository is public. | tests/tools/fake-psycle.js (made-up instructors, a "Test Member" profile); tests/tools/appstore-shots.mjs builds the store set from it |
| It is a London app. | "If you're not in London, it makes no sense to be using this app." This settles the trade-offs in section 4. | — |

## 2. Money and safety

The rule behind most design choices: **nothing spends a class credit that the member did not see and confirm.**
(How the app takes MONEY for itself — optional tips through each store's own in-app purchase, and no payment link anywhere — is the "Money, 2026-09-22" bullet of section 3.)

| Decision | Why | Held by |
|---|---|---|
| A control that can spend a credit says, BEFORE it is pressed, that it opens a review. | Of a button labelled "Book my usual week": "I'm scared to press it - what will it do?" | "Review and book": `_uwCardHtml` (js/tabs.js, `pure:usual-week-card`); 14b-usual-week-card.js |
| The review states the dates, the classes, the number of seats and the specific spots before anything is sent. | Same. | `_runUsualWeekSheet`, `pure:usual-week-sheet` (js/tabs.js); `planWeeklyTemplate`, `templateSpotsFor` (js/app.js); 14a-usual-week-sheet.js |
| Never a one-tap spend. Never book what was not shown: not an extra seat, not a different seat ("never a silent substitute"), not an extra class, not on a retry. | Credits are money. | `bookWeeklyTemplate`, `_bookTemplateSeat` (js/app.js); 14a-usual-week-sheet.js, weekly-template.js |
| A `POST /bookings` is never re-sent. An unanswered one is settled by re-reading `/bookings`. The one guarded exception is the offline queue's replay of a SLOT body. | A timed-out POST may already have booked. | `submitBooking`, `BOOKING_VERIFY_DEADLINE_MS`, `_bookingOutcome` (`pure:booking`) — js/app.js; the `apiFetch` wrapper and `pure:offline-queue` in js/reliability.js; reliability.js, booking.js, offline-queue.js |
| Nothing is claimed or joined automatically: not a waitlist offer, not a queued offline booking found after a relaunch, not by the Monday reminder's tap. | Same. | `claimWaitlistSpot`, `window._onBookingWeekOpened` (js/app.js); `_offlineQueueDecision` (js/reliability.js); waitlist-polish.js, offline-queue.js, 14c-weekly-reminder.js |
| When in doubt, stop and say so. | An unconfirmed answer may still become a charge. | The "Unconfirmed — retry" label contract of `submitBooking`; the usual-week run stops on `'unconfirmed'` and `'partial'` |
| One seat and two seats per class are both supported everywhere; up to 4, Psycle's own limit per booking. | The owner books one or two. | `_templateSeats` (js/app.js) and `_uwCardSeats` (js/tabs.js) are ONE rule in two places — change both; `_uwSeatOptions`; never above the class's `max_bookable_slots` |
| The app should "have an opinion on the spots … but it should guide you through that": suggest (usual spot, avoid disliked spots, keep further seats close to the first), show the suggestion and its reason, let the member change it. | The owner's words. | `_spotSuggestion`, `_spotWhyText` (js/app.js, `pure:template-spots`); "Change spot" is the picker's choose-only mode (`showBikePicker`, `opts.choose`, `confirmSpotChoice`), which books nothing |
| `https://psycle.codexfit.com` is a REAL booking system: tests, scripts and browser checks never send it a write. | A write books a bike, spends a credit or cancels someone's class. | tests/README.md ("Never click through a write against un-stubbed state"); tests/smoke.html and tests/tools/fake-psycle.js answer every request themselves; CI's browser resolves no host but loopback (.github/workflows/ci.yml) |
| A read-only, token-free read of the public timetable is acceptable when a fact about Psycle's behaviour is needed. Anything that needs a member's session is run by the owner in their own signed-in browser, so the token never leaves it. | Same. | — |

## 3. Design direction

Chosen by the owner from several rounds of concepts, with a product designer advising.

| Decision | Why | Held by |
|---|---|---|
| The look is "Crisp Colour": the clear, time-led skeleton of one concept with the colour and soft styling of another. Sofia Sans Condensed (times, numerals, headings, wordmark) over Sofia Sans. Cool graphite chrome with no hue of its own. Soft round shapes (bar the day pills, square since 2026-12-13 — below), one soft shadow (since 2026-12-13 only where a pill sits on a class tint or a segment is raised: a surface on the ground is flat). | The owner's choice; see Liked / Disliked below. | css/crisp.css (linked last); tokens in css/theme.css; fonts/; 9a-foundation.js |
| A sparing glow ONLY for what is selected or yours. | The glow was liked; it keeps that one meaning. | `--glow-*` tokens (css/theme.css); each `crisp:9*` section's suite pins its own list (9b-discover.js and its siblings) |
| A waitlist place is drawn dashed / hollow, never with the glow, and is never spoken as "You have …". | It is not a seat until `/bookings` shows one. | `.ct-card.is-dashed`, `.ct-badge.is-dashed`, `.class-card[data-ct].is-waitlisted` (css/crisp.css) |
| The day-strip dot marks a held SEAT only; a place marks nothing. | NOT the owner's words: the implementer's reading of "selected, or yours". Ask before changing it — and whether a day with a seat AND a place shows one mark or two is theirs to say. | `_pagerHeldDays` (the `b.waitlisted` skip; js/app.js); 9b-discover.js ("a waitlist PLACE marks nothing") |
| Colour means CLASS TYPE and nothing else. | The owner corrected an earlier by-studio idea: "the colouring should be by class type … as opposed to by club/venue". | `window.PsycleClassColours`, `CLASS_COLOUR_PALETTE` (`pure:class-colours`) — js/theme.js; `classTypeKey` (js/app.js); the one `[data-ct]` mapping block in css/crisp.css; the heatmap stays neutral |
| Colour is customisable and calm by default: intensity Off (the default since 2026-12-13; Soft until then) / Soft / Bold, and a curated swatch per class type with precomputed contrast-safe values. At Off the cards are the plain surface and colour lives in the pictogram tile and the small marks. A member's saved choice is kept: every stored value carries its intensity, so a member who changed anything before 2026-12-13 keeps the Soft that was saved with it; only one with nothing stored gets Off. The widgets and the Live Activity follow the same setting through the snapshot (`ctIntensity`, neutral at Off). | "the colours should be customisable (as the current ones are too much)"; Off as the default: "P22: C" | `CLASS_COLOUR_DEFAULT_INTENSITY` (js/theme.js); `renderClassColours`, `_ccControlModel` (`pure:class-colour-control`) — js/tabs.js; `_snapClassColourFields` (ios-app/www/native-bridge.js); `psycle_class_colours`; the contrast matrix in 9a-foundation.js, 9e-stats-membership.js, 11-native-snapshot.js |
| ONE class card component everywhere: Discover, My Bookings, the usual week. | A My Bookings layout inconsistent with Discover was disliked. | `.class-card[data-ct]` (css/crisp.css 9b.7); `_ccTimeHTML` (js/app.js); 9f-one-card.js |
| Discover shows one day at a time, with a swipe and a day strip. No previous / next chevrons. | The owner dislikes chevron buttons for changing day. | `pure:day-pager`, `_wireDayPager` (js/app.js); 8b-day-pager.js fails if `day-nav` or "Previous day" comes back |
| Every filter but the date sits behind one collapsed "Filters" button. (The date row stood always visible above it until 2026-12-13: see the range button, next.) | From the product designer's review of the iPhone app (IMPROVEMENTS-2026-09.md). | `toggleFilters` (js/app.js); `#controlsToggle` (psycle-finder.html); 8a-filters.js |
| Below 1024px Discover opens on ONE row (2026-12-13): [range button][Filters]. The range button is the calendar mark and the range in words ("7 days", "Sat 19 Sept", "17–24 Sept"); it opens one card under the row — the five ranges over the month grid — lit while open; choosing a range or a day closes it. At ≥1024px the filter column is as it was. | "P20: option c for all". | `#dateRangeBtn`, `_dateRangeLabel` (`pure:filters`), `_closeFoldedDates`, `.dates-open` (js/app.js, css/redesign.css, crisp 9b.4); 26-discover-declutter.js, filters.js, 8a-filters.js |
| The header steps aside on the way down a list and is back on any scroll up (2026-12-13), on EVERY tab, on a phone (≤640px — wider, the page scrolls and the header with it). Never while a sheet or dialog is up; focus entering it brings it back; no motion under Reduce Motion. The status-bar band stays painted. | "P20: option c for all" (the "for all" is every tab). | js/interactions.js section E (`pure:header-scroll`), css/tabs.css `body.header-away`; 26-discover-declutter.js |
| No "Updated … · Refresh" line (2026-12-13), in any state, on phone or desktop: the timetable refreshes itself when its numbers are old, a pull refreshes it by hand, and stale counts are not printed. | The owner: ""Updated just now" is not needed, lets get rid of it. Alongside "Refresh"." It supersedes P12's placement of the line. | `refreshWindow` (pull-to-refresh only), `_revalidateIfStale` (js/app.js); 26-discover-declutter.js, window.js |
| The filters that are on are a row of their own, under [range][Filters] and above the day strip, only while one is on (2026-12-13). Collapsed, the chips are the count (the bar draws none). "Clear" follows them only where it does more than a ×: two or more chips, a shortcut's set-aside filters held, a range that is not the default week, or the panel open. On desktop "Clear filters" heads the filter column (P12) while any filter is on. | "Applied filters should appear in a row underneath between the cal and dates" (the owner), with "P7: Proposed" and "P12: Proposed wins" (only the desktop "Clear filters" move: the freshness line went). | `#controlsSummary`, `_summaryWantsClear` (`pure:filter-summary`), `#discClearBtn` (psycle-finder.html, crisp 9b.9); 8a-filters.js, 10c-polish.js |
| Signed out, the header holds no "Sign in" (2026-12-13): each tab's hero is the way in, and over Discover's hero the range button, Filters and chips step aside (desktop: no empty filter column). An EXPIRED session keeps a quiet-outline "Sign in" in the header — its list stays on screen with no hero once the banner is dismissed. So does a signed-out Discover that shows a LIST (a deliberate sign-out leaves the timetable up; a signed-out launch restores the last one): the same pill, on Discover only — the other tabs' heroes offer Sign in. | "P8: Proposed but remove the second "sign in" on the top right in that case." Keeping it on expiry is NOT the owner's words: the implementer's reading of "a second sign in" (expired, there is no first one on most screens). Ask before removing it there too. The Discover-list pill is I7 ("if any signed-out surface would be left with no visible sign-in route, keep one there"), found in review on 2026-12-13: without it that screen offered Sign in only behind a Book tap. | `_checkAuthOnce` / `showSessionExpired`, `_markSignedOutDiscover` (js/app.js), `body.disc-signed-out` (crisp 9b.3, 9b.9), `body.tab-off-discover` (js/tabs.js `switchTab`, crisp 9b.1); 26-discover-declutter.js, session.js, a11y.js |
| Stats is three sub-pages behind a switcher. | Same. | `STATS_PAGES` (js/tabs.js, `pure:stats-pages`); 8c-stats-pages.js |
| New users get a full-screen welcome. | Same. | `pure:welcome` (js/app.js); 8d-welcome.js |
| Copy: plain human sentences. No explanatory subtitles, no instructions for obvious controls, no exclamation marks, no emoji as UI. Money and safety copy is kept and exact. | The app must not "look and read as an AI generated app". The example of bloat: "Matched on your taste, your usual times & what's bookable". | 8e-declutter.js, copy.js; `_uiIcon` (js/app.js) draws line marks in place of emoji |
| Times are 24-hour everywhere — "18:30", never "6:30 pm" — including widgets, notifications and spoken labels. | "24 hour time please (ie 18:30)" | `_clock24`, `_clockOf` (js/app.js, `pure:clock`); Swift `PsycleClock` (ios-app/ios/App/PsycleShared/PsycleClassType.swift); 10a-time24.js fails on a 12-hour marker in shipped source |
| ONE theme: Cloud (2026-12-13). Graphite, Terminal, Handheld (id `gameboy`) and Blueprint went the way Linen and Synthwave did in September 2026; every retired id — saved, deep-linked or in a backup — reads as Cloud. No dark mode: the phone's light / dark setting is not followed. No theme picker, no header toggle. (The widgets keep their night look and the native launch colours still follow the system: native, the owner's call — agents/backlog.md.) | "Also get rid of all themes except for Cloud" (owner, 2026-12-13; before that, September 2026: "Remove those two themes") | `APP_THEMES`, `RETIRED_THEMES` (`pure:theme-retired`) — js/theme.js; both `themeBoot` scripts; 10b-themes.js |
| The header is the wordmark alone (2026-12-13): no theme toggle, no initials avatar. The account is the Membership tab, one tap away on the tab bar, whose plan card names the member; where a booking is made — the class sheet's plan note and the seat picker above Book — a quiet person mark and the member's name say whose account it goes on. | The owner chose option c for the header ("P5: option c"). The name where booking happens answers the reviewer's point that a phone two members share must not book on the wrong account. | psycle-finder.html `<header>`; `_accountName` (js/app.js, `pure:sheets`), `.cds-note-acct`, `#modalAccount`; 9b-discover.js, 9c-sheets.js |
| Square day pills (2026-12-13): the day strip's pills have no rounding, the chosen day included. This control alone — every other shape stays round. | The owner: "Remove rounding from date pills." It reverses "soft round shapes" (and the "square edges" dislike below) for this one control, by the owner's own call. | `.day-pill` (css/crisp.css 9b.6); 9b-discover.js |
| Weights by ROLE, one step lighter (2026-12-13): display 900 → 800, 800 → 700, 700 → 600; body 800 / 700 → 600, 600 → 500, 500 → 400; copy stays 400. The money and safety facts keep the strong weight over the copy around them (the free-cancel deadline, the late-cancel badge and red Cancel, "Only N left"); their sentences take the label weight. The wordmark alone stays 900: NOT the owner's words — the implementer kept the brand mark as drawn; ask before lightening it. | The owner: "The bold is too heavy." | `--weight-copy` … `--weight-wordmark` (css/theme.css; agents/architecture/design-system.md); login.html and the share images write the same values out; 9a-foundation.js, 9e-stats-membership.js |
| One size per type role, one surface style, one gap between cards (2026-12-13). The near-duplicate sizes merged (caption 13 → meta 13.5; the day 22 and compact time 21 → heading 22; the Membership figures and the class sheet's name 24 / 28 → 22); every surface on the ground is the card corner, one padding and no shadow; stacked cards are `--space-stack` apart; a Stats or Membership section's title stands on the page ABOVE its card; a sunken box inside a surface loses its fill (a hairline between). | "P21: Proposed" — chosen after a before / after of every screen. | `--type-*`, `--space-stack`, `--shadow-surface` (css/theme.css); `.section-card` (css/crisp.css 9e, js/tabs.js); 9a-foundation.js, 9e-stats-membership.js |
| Three button looks (2026-12-13): FILLED (the action), a QUIET OUTLINE (a plain second action, rung in `--line-strong`, ≥3:1 on every ground and tint) and TEXT ("Change spot", "View on Psycle"), all with ONE label (meta size, strong weight; the one tall call to action keeps the title size). The ink ring means selected or current only; the red ring stays the late Cancel's; `--text-off` stays for what is disabled. | "P11: Proposed" | `.pill-btn` and its looks (css/crisp.css 9a), `.mb-primary-btn` (9d), `--line-strong` (css/theme.css); 9a-foundation.js, 1f-contrast-tokens.js |
| Segmented controls are iOS-style (2026-12-13): a sunken, flat track with the chosen segment raised in the surface, the body ink and a soft shadow — the date ranges, `.seg`, the Stats switcher. The phone tab bar's current tab is its plain ink mark and label. The accent fill and the glow are kept for the chosen day and a primary action; a surface or control on the ground carries no shadow. | "P16: c". The shadow rule is option b's, which option c was drawn with. | `.seg`, `.date-track`, `.stats-switcher` (css/crisp.css), `--shadow-surface` (css/theme.css); 9a-foundation.js, 9b-discover.js, 9e-stats-membership.js |
| Counts are plain numbers, not chips (2026-12-13): a studio, class-type, instructor, day or My Bookings count is the number in the quiet ink. The one filled count is the tab badge, and the tab you are on hides its own. Dashed means a waitlist place and nothing else (an empty day is quiet by its shape: no fill, no outline; its held-class dot keeps its colour). "Only N left" is bold class-deep TEXT, not a filled pill (filled means yours). A paged day's heading prints no count: the lit pill above it does. | "P4: Proposed" | `.chip-count`, `.day-pill-count`, `.upcoming-count`, `.tab-btn.active .tab-badge`, `.cc-spots.low` (css/crisp.css); `_paintDayGroup` (js/app.js); `classStatusChip` (js/features.js); 9b-discover.js, 8b-day-pager.js, 9c-sheets.js, 9d-bookings.js |
| A Discover card does not repeat that a class is full (2026-12-13): no "Waitlist open" or "Fully booked" line under it, because its pill already says "Join waitlist" (or is the disabled "Full"). "N spots left" and "Only N left" stay, as do the class sheet's availability row and the instructor profile's status line. | "P9: C" | `_spotsHtml` (js/app.js, `pure:discover`); `_syncCardButtonsForEvent` drops the count when a class fills; discover.js, 9b-discover.js |
| A held class's pill reads "Booked ✓" whatever its seats, so it is one width on every card (2026-12-13); its seats are a line of their own under the instructor ("Bike 12", "Bikes 5 & 6"), in the class deep ink. That line is painted ONLY from the `_myBookings` entry (`applyBookedState`, `_syncCardButtonsForEvent`), never by `submitBooking` or the optimistic wrapper, so a failed or unconfirmed booking and a cancelled seat leave none; it shows after the trailing re-read of `/bookings`, a moment after the pill turns. A place keeps "Waitlisted ✓" and no line: it is not a booking. The class sheet's button still names the seat ("Bike 12 ✓"); a no-layout class has no line. | "P25: Proposed" | `_paintHeldSeats`, `applyBookedState`, `eventCard`, `submitBooking` (js/app.js); `optimisticLabel` (js/reliability.js); `.cc-held` (css/crisp.css 9b.7); booking.js ("a held card reads "Booked ✓""), 9b-discover.js, discover.js |
| The class sheet, quieter (2026-12-13): no grab handle (nothing drags it); the type's tile beside the class name; the instructor's NAME is the way to the profile (an underlined button — no "View instructor profile" row); the plan note is one centred caption UNDER Book ("1 class · 4 left this month", then whose account) — quiet, except that taking the last class or credit, or none left, keeps the body ink and the strong weight. A primary that cannot be pressed is HOLLOW (no fill, the faint ring, a dim label). In the usual-week review, a row the member cannot tick (already booked, no matching class) reads quieter than one they can. | "P3: Proposed" | `openClassDetail`, `_sheetPlanNote` and its `warn` (js/app.js, `pure:sheets`); `.cds-name-row`, `.cds-instr-name`, `.cds-cta`, `.cds-note.is-warn`, `.pill-primary:disabled`, `.confirm-btn-primary:disabled`, `#usualWeekSheet div.usual-week-pick` (css/crisp.css); 9c-sheets.js |
| One way out, one header row (2026-12-13): the seat picker's only bottom action is Book — the header × is the way out (spoken "Close", or "Back to your usual week" when choosing a spot for the usual week), with the backdrop, Escape and Android Back; its header is sticky so the × stays on screen over a tall map. The instructor profile's photo, name, count, star and × share ONE row, as class history's header does. A history row is the compact class component: tile, day over time, the class and "instructor · place", the seat closing the row. | "P17: Proposed" | `showBikePicker`, `closeBikePicker` (js/app.js), `#bikeModal` (psycle-finder.html, css/crisp.css 9c §3); `openInstructorModal`, `instructorFavHtml`, `openHistoryModal` (js/features.js); booking-races.js, 14a-usual-week-sheet.js, 9c-sheets.js, 2e-css-layout.js, render-perf.js |
| The Class colours control folds (2026-12-13): the live preview and Off · Soft · Bold stay out; the eight class-type rows and Reset colours sit behind ONE row-shaped disclosure, "Colour per class type", closed at every launch (memory only, never stored) and opened whenever the keyboard is put back inside it. | "P13: Proposed" — open, the rows were the tallest thing on Membership and are rarely touched. | `_ccFoldOpen`, `_ccControlHtml`, `renderClassColours` (js/tabs.js); `.cc-rows-toggle`, `.cc-rows-fold` (css/crisp.css 9e); 9e-stats-membership.js ("the shipped markup") |
| Membership says each fact once (2026-12-13): ONE plan card — name and email as its first lines (the initials avatar card went), "Monthly 30 · Active" with the price (and its /month or /week) at the line's end, "Current period: … · N days left" (or the days left on a line of their own when no period can be read), the usage, and ONE upcoming period as one line ("Next period: … · Pausable", a word, not a pill; two or three keep their list). The cost tracker shows ONE large figure, "Per class this period" (no ink ring: nothing there is selected), and every other figure once, two to a row, nothing scrolling sideways — no plan-price card and no "Left this period" card (the plan card says both); the forecast's two figures join the group, its day count reads "Day 21 of 23" ("N booked · " only on a plan with no cap, which prints no usage line) and its verdict stays one sentence. The tab's order: the plan, the cost tracker, favourite instructors, Appearance, the settings rows, Support Psync, Sign out, the about block. | "P14: Proposed", with the reviewers' fixes: the days left are never lost and the price keeps its period word. A hairline divides the large figure from the rest, not the prototype's sunken block: "no sunken box inside a surface" (P21, the same day). | `renderMembershipInfo`, `renderCostTracker`, `_forecastModel`, `initTabs`'s `membershipPanel` (js/tabs.js); `.membership-who`, `.membership-planline`, `.membership-next`, `#tab-membership .cost-*` (css/tabs.css, css/crisp.css 9e); 3d-leftovers.js, 9e-stats-membership.js |
| Stats says each count and each slot once (2026-12-13): the history-sync banner is up ONLY while it asks for something — never synced, past classes left for Re-sync, or a sync running (its progress, on every page); once synced it is one quiet line at Overview's foot, "40 bookings in history · synced 3 Sept 2026 · Re-sync". Habits is ONE stacked list, "Your usual slots" (the routine merged in): a slot is a weekday, an EXACT start time and a class type, up to four cards, the ones booked twice or more first, each with the instructor and studio seen most. The milestone pills went: the next milestone is one line under All time ("10 to 50", nothing past 100). No "40 classes" beside Class types; the instructor map's tiles are Instructors and Tried once. | "P15: Proposed", with the reviewers' fixes: keyed by the exact minute (by the hour, Monday 07:00 and 07:30 became one "~07:00" and the 07:30 vanished) and a running sync kept on top. | `renderSyncBanner(container, foot)`, `renderInstructorMap` (js/explore.js); `STATS_PAGES` `foot`, `renderHabitSlots`, `_nextMilestone` (`pure:stats-charts`), `renderQuickStats` (js/tabs.js); 8c-stats-pages.js, 8e-declutter.js, render-perf.js |
| A list is rows on one surface (2026-12-13): Most booked is one card of rows with hairlines between, no rank numerals (the order is the ranking); an instructor card's class types are the Class types legend's dot and name, not filled washes; Settings → Data and Help are rows with a chevron (the same handlers), not a wrap of pills; the bike-preference key (Neutral · Prefer · Avoid) shows only beside a drawn seat map. | "P10: Proposed". | `renderInstructorMap`, `instrCard` (js/explore.js); `openSettings`, `renderBikePrefGrid` (js/settings.js); `.explore-top-list`, `.settings-actions` (css/crisp.css 9e); 9e-stats-membership.js |
| The mark is "Engraved Halves": two slipped half-discs with growing arcs engraved in them, hue-less. | Chosen by the owner from two rounds of options; they wanted "modern geometric options" to choose from, not one design handed to them. | assets/psync-mark.svg, assets/psync-logo.svg (+ `-dark`, `-tinted`), assets/render-icons.sh; 12-brand-mark.js (one geometry everywhere it is drawn) |
| Space on My Bookings matters: a secondary card (the usual-week card) folds to one line with its main action still on it. | "I want to be able to collapse the 'Book my week' section so it doesn't take up too much space" | `toggleUsualWeek`, `psycle_usual_week_collapsed` (js/tabs.js); 14b-usual-week-card.js |
| My Bookings says each thing once (2026-12-13): a waitlist place's status line carries its phase, so the "Waitlisted" badge goes (kept only on a place with no record of its own, and in the saved copy); "Leave waitlist" is the hollow class-colour outline, no fill or shadow; the countdown for tomorrow is "Tomorrow", without the time printed beside it. | The owner chose P18 as proposed: the place said "waitlist" three times, and the raised Leave read as the card's action. | `renderMyBookings`, `getCountdownText` (js/app.js); `#tab-bookings .my-booking-card.is-waitlisted .mb-primary-btn.booked` (css/crisp.css 9d); waitlist-polish.js, 9d-bookings.js, 10a-time24.js |
| A seat's "Change" is a word after its seat chips ("Spot 7 · Change"), still only while cancelling is free; the action row is Cancel and the free-cancel deadline. | The owner chose P19 option c: off the action row, still on the card, 0 taps away. | `_mbActionPlan`'s `change` (js/app.js, `pure:bookings-crisp`); `.mb-change-btn` (css/crisp.css 9d); `SWIPE_IGNORE_SELECTOR` (js/interactions.js); 9d-bookings.js |
| "Book again" is a quiet suggestion: no "Book again?" eyebrow, a flat card, "Find it" in the quiet outline, its spoken name begins with what it shows ("Find it: RIDE 45 · Alex Hart, Thursdays at 07:00"). While the member holds a class it sits UNDER the list (after the footer row); with nothing held it stays above. | The owner chose P2 and P6 as proposed. | `renderRebookHint`, `_rebookHintBelowList` (js/app.js); 9d.6 (css/crisp.css); predict.js |
| The usual-week invitation ("Same classes every week?") is a NOTICE at the top of My Bookings with a ×, kept until dismissed — not a timed toast. Dismissed for good (`psycle_usual_week_invite_dismissed`, per device), it leaves the same "Save my usual week" as a quiet button at the end of the tab. A saved week's card stays on top. | The owner, on P2: '"same class every week...?" etc should be a dissmisable toast at the top'. Read as a notice that stays until its ×: a toast that timed out would lose the feature; the quiet button keeps it reachable. | `_uwInviteHtml`, `_uwLaterHtml` (js/tabs.js, `pure:usual-week-card`), `dismissUsualWeekInvite`, `_placeUsualWeekCard`; 14b-usual-week-card.js |
| The next-class pill is not drawn on My Bookings (its first card is the same class), stands aside over Discover's open Filters panel below 1024px, and a toast rides at the TOP while a dialog is up. | The owner chose P1 as proposed. | `_pillOnBookings`, `window.refreshNextClassPill`, `_pillOverFilters` (js/settings.js); `_aModalDialogUp`, `_toastFollowDialogs` (js/app.js); `.toast.is-top` (css/styles.css); 9d-bookings.js, 10c-polish.js, a11y.js |
| Secondary actions sit behind one button at every width: on desktop the card's Add spot · Find similar · Map · Share stay behind its ••• as on a phone, and on the web the three calendar exports are ONE "Add to calendar" that opens Calendar app · Google Calendar · Download .ics. | The owner chose P24 as proposed. | the 9d desktop block (css/crisp.css); `renderCalendarActions` (js/calendar.js); `toggleBookingMore` (js/app.js); 9d-bookings.js |
| When you propose colour or visual emphasis, err on the quiet side and keep it adjustable. When a visual choice is genuinely the owner's, show options; do not pick silently. | The first colours were "too much". | — |

- **Liked:** bold clean typography with the TIME as the hero, pictograms, a sports feel, the glow, a consistent
  simple interface.
- **Disliked:** beige; flat lifeless colour; square edges (bar the day pills, the owner's own call of 2026-12-13); an accent that clashes with its ground; distracting
  styling; concept metaphors leaking into the product (pegs, trains).

- **Release polish, 2026-09-22.** The owner, before the App Store submission: "We don't want this to come across as
  unprofessional or as AI slop." What that was taken to mean, and is now held by tests/suites/23-release-polish.js:
  a message a member reads is SENTENCES — never "problem — instruction" — and never carries an HTTP status, an
  exception's own words, or a developer's word ("token", "console", "API", "safe mode", "template", "layout").
  The words of money and safety copy did not change, only their punctuation (8e-declutter.js still pins them).
  Left exactly as they were, because they are contracts or the owner's open questions: the button labels
  'Failed — retry' / 'Unconfirmed — retry' (section 2), the one "Booked!", the usual-week invitation and its
  "seats" wording, "On the waitlist!". Choices made on the owner's behalf, all reversible: **Diagnostics is no
  longer a Settings section** (it is the owner's tool, in engineering words: five quick taps on the PSYNC mark at
  the foot of Membership open it; a member's route to the same facts is Settings → Data → Bug report);
  **Settings → Data has a "Privacy policy" button** (both stores expect the policy inside the app; the native
  apps open the hosted copy, since the page is not bundled); exported files are named `psync-…`, not `psycle-…`.

- **The owner's answers, 2026-09-22.** On the word in the usual week: "spot" — so the card, the review sheet, its
  button and the plan note say spot / spots like the rest of the app ("space" stays for a studio with no map). On the
  waitlist sheet's title: "On the waitlist is fine" — read as the title WITHOUT its exclamation mark, which is what
  was proposed; "Booked!" keeps its own. On who publishes Psync and where to write: "Use support@ajar.dev as part of"
  the company at Companies House number 14071311 — AJAR.DEV LTD, written "Ajar.dev Ltd" in prose. It is named in
  privacy.html (the ONE address there), support.html, and both store listings. CLOSED.
- **Money, 2026-09-22.** The owner: "This app will be free. I want to allow people to give me money.", then, on being
  told that a link to Buy Me a Coffee (or any other way of paying) is not allowed inside the apps: "I am an
  individual though. And I'm in the UK", and finally: **"Lets do in-app and equiv for Play Store."** So: a TIP JAR
  through each store's own in-app purchase, and nothing else. Apple's text, read that day: "Apps may use in-app
  purchase currencies to enable customers to 'tip' the developer" (3.1.1); outside the United States storefront
  "apps and their metadata may not include buttons, external links, or other calls to action that direct customers
  to purchasing mechanisms other than in-app purchase"; and the "monetary gift to another individual" allowance
  (3.2.1(vii)) is for gifts between an app's users, not a tip to the app's own developer — being an individual does
  not change that, and nothing in the text exempts the UK. Play's payments policy says the same of Play Billing.
  Held by tests/suites/24-tip-jar.js: three consumable tips that unlock NOTHING, ONE allow-list of ids on all three
  sides, the section only where the store returns a product (never on the web), and no donation or payment
  service named anywhere in the shipped files — `support.html` and `privacy.html` included, since the store listings
  point at them. A web donation link is NOT wanted unless the owner asks again. The Apple developer account is an
  individual one, so the seller shown on the store and the recipient of the money is the owner in person, not
  Ajar.dev Ltd. CLOSED.

- **No grades on people, 2026-09-22.** The owner: "I think we should get rid of instructor ranking. It could be seen
  as mean... Perhaps we maintain only a 'favoruites'", and then: "We dont need to maintain support for the old
  system. We can go forward fully with only favoruites. So that way, we have no trace of the old rankings." So a STAR
  is the only mark a member can put on an instructor — there is no grade, no rank, no "avoid" or "hide" for a person
  (avoiding a BIKE is fine: that is furniture). Removed without migration or compatibility: the S–F grades, their
  badge on cards and in the class sheet, the "S/A" filter and chip, the grade buttons in Membership and the
  instructor profile, the grade bar and the "unranked" list in Stats, the key in export / import / the account stash
  / the native mirror, every style and token. What an old device still holds is DELETED at launch
  (`RETIRED_STORAGE_KEYS` in js/app.js; `RETIRED_KEYS` in the bridge for the native copy), and a backup made before
  this still imports — its grades go nowhere. Suggestions run on favourites and booking history. Held by
  tests/suites/9f-one-card.js ("the only mark on an instructor": the ONE guard that no grade rule, class, token or
  function is left in any sheet or script), 8a-filters.js (two instructors who are not the favourites read as two
  named chips) and import-validate.js (an old backup's grades are written nowhere). "Most booked" in Stats stays: it counts the member's own habits and grades nobody. CLOSED —
  do not bring back a rating, a rank or a negative flag for a person in any form.

## 4. Time zones

| Decision | Why | Held by |
|---|---|---|
| The API's class times are the gym's own London wall clock. Wherever the INSTANT matters it is resolved through Europe/London: late-cancel deadline, countdowns, waitlist windows, calendar events, the Monday reminder. | A deadline must be right whatever zone the device is in. | `_gymClassStartMs`, `_gymWallToUtcMs` (js/app.js, `pure:gym-time`) and the bridge's copy `_classStartMs` (ios-app/www/native-bridge.js) — change both; tests/unit.js runs as `TZ=America/New_York`; bookings-card.js |
| **CLOSED — do not re-offer.** The widget / Live Activity snapshot, the 90-minute class reminders and the web ICS / Google Calendar export stay DEVICE-LOCAL. | The owner heard the consequences (abroad, countdowns and reminders are off by the zone offset) and left them: "If you're not in London, I'd argue it makes no sense to be using this app". IMPROVEMENTS-2026-09.md → "Deliberately NOT changed" records the same. | Swift: `PsycleFixedFormat.formatter` sets `.autoupdatingCurrent` (ios-app/ios/App/PsycleShared/PsycleClassType.swift; PsycleSnapshot.swift only calls it), and 11-native-snapshot.js ("Swift contract: 24-hour times through one formatter") fails if that line changes — the ONLY executable guard. Nothing pins the bridge half (`updateWidgetSnapshot`, `_scheduleClassRemindersInner` in ios-app/www/native-bridge.js) or js/calendar.js: swapping their `new Date(start_at)` for `_classStartMs` passes all of `npm test`, so that half depends on you |
| Left as a device-zone parse under the same heading — do not "fix" in passing: Discover's started-class filter and facet counts, the instructor profile's upcoming list, one offline-queue replay re-check. | Listed in IMPROVEMENTS-2026-09.md → "Deliberately NOT changed". | `render`, `_buildFacetClasses`, `_anyStartedBetween` (js/app.js); js/features.js; js/reliability.js |

The CLOSED row closes the TIME-ZONE question for those three paths only; it says nothing about where an export or a
sync may be offered. It is also written in: architecture/time.md ("STILL device-local"), architecture/ios.md (the Gym
time bullet), ontology.md invariant 8, learnings.md C1, architecture/storage-keys.md (`psycle_class_reminder_map`),
IMPROVEMENTS-2026-09.md ("Deliberately NOT changed"), the ios-app/NATIVE_FEATURES.md status block, and comments in
PsycleSnapshot.swift (`PsycleDateParser`), PsycleClassType.swift (`PsycleFixedFormat`), the header of
ios-app/www/native-bridge.js, ios-app/native-checks/render/main.swift, and the headers of 11-native-snapshot.js and
ios-polish.js. A reversal changes all of them — and the reminder map (architecture/ios.md → "Snapshot time contract").

## 5. Booking horizon and the Monday reminder

| Decision | Why | Held by |
|---|---|---|
| Psycle books about three weeks ahead. This is OBSERVED, not an API contract: use it for defaults, notes and the reminder's target only. Never block a booking on it. | The owner believed "we can book up to 3 weeks ahead", and a read-only look at the public timetable on 2026-09-19 agreed: each Monday 12:00 London release opens a Friday-to-Thursday batch ending 24 days after that Monday; the timetable lists one batch further; some credit types have an extended booking period. | `_bookingHorizon`, `RELEASE_OPENS_FROM_DAYS` / `RELEASE_OPENS_TO_DAYS` / `RELEASE_LISTED_EXTRA_DAYS` (`pure:horizon`), written a second time as `OPENED_BATCH_FIRST_DAY` / `OPENED_BATCH_LAST_DAY` (`pure:week-opened`) — js/app.js, change both; 14a-usual-week-sheet.js, 14c-weekly-reminder.js |
| The Monday reminder fires at 12:00 London sharp. | The owner asked for 12:00, not a minute before. | `_nextMondaysNoonLondon` (ios-app/www/native-bridge.js, `pure:weekly-reminder`); 14c-weekly-reminder.js |
| It is offered in context — once, after a usual week is saved or its review closes — never at launch. | The owner's instruction; the same manners as the first-booking reminder ask. | `window._offerWeeklyReminder`, `psycle_weekly_reminder_asked` (ios-app/www/native-bridge.js); 14c-weekly-reminder.js |
| Its tap opens the usual-week review on the newly opened dates. It never books. | Section 2. | `window._onBookingWeekOpened`, `_openedBatch` (`pure:week-opened`) — js/app.js; 14c-weekly-reminder.js |

## 6. Other things deliberately left alone

From IMPROVEMENTS-2026-09.md → "Deliberately NOT changed — owner decisions". Do not "fix" them in passing.

- The `file://` CORS-proxy development path (`IS_FILE` / `PROXY` in js/app.js, with its red warning banner) stays.
  privacy.html promises that the sign-in goes "to Psycle and nowhere else": that is true of every shipped shell
  because none is `file://` AND because psycle-finder.html's `connect-src` names Psycle's host alone, which blocks
  the proxy — 22-play-release.js holds both. Should the owner ever want the code to match the policy without
  leaning on that directive, deleting `PROXY` and `IS_FILE` is the whole change (then rebuild www/).
- Signing out in one tab does not sign out another tab that is already open.
- `psycle_sec_key_backup` sits beside the ciphertext in iOS Preferences, so an IndexedDB purge cannot orphan the
  encrypted token. An accepted trade-off.
- Favourites are pre-selected on a first-ever launch; after that the saved filters rule, a saved empty list included.
- `icons/` is web-only: ios-app/build.js does not copy it into the iOS bundle.
- Terminal defines no `--accent-ink`, so labels on its accent fill are white at about 3.3:1. Part of that
  theme's look.

- **The Live Activity goes about five minutes after the class's scheduled start** (2026-09-22). The owner: "The
  live activity is great but it should dissapear autoamtically ~5 mins after the scheduled class start time
  please". Held by `PsycleLiveActivityRetirement` (ios-app/ios/App/PsycleLiveActivity/PsycleLiveActivityAttributes.swift)
  and its checks in ios-app/native-checks/decode/main.swift. iOS cannot schedule the removal up front, so the
  background task, the app going to the background, the widget's timeline reload and a foreground each apply it (ios-app/NATIVE_FEATURES.md, the
  status block). The Android countdown still ends AT the start, where the system's own timeout removes it to the
  second; its chronometer would read negative if it were kept longer. CLOSED unless the owner says otherwise.

## 7. Release and process

| Decision | Why | Held by |
|---|---|---|
| Every push to `main` is archived by Xcode Cloud and uploaded to TestFlight, and the web app is published from `main` too (that deploy is not defined in this repository: .github/workflows/ci.yml only checks) — independently, so with GitHub green and no Xcode Cloud build the web change is already live and only TestFlight is on the previous build. Work on a branch, keep `main` fast-forwardable, never force-push. | Whatever lands on `main` reaches testers, and each archive spends Xcode Cloud compute hours. | ios-app/CICD.md |
| After a push to `main`, read the Xcode Cloud check on the commit: `success`; `action_required` = failed; `cancelled` = superseded by a newer push (harmless); NO check at all = the month's Xcode Cloud compute hours are spent, OR the push was never picked up: the owner looks in App Store Connect → Xcode Cloud, and only in the second case does "Start Build" on `main` (or the next real push) build the latest commit. Nothing in the repository changes; never push an empty commit to provoke a build. | A green GitHub run does not prove the TestFlight build worked. | ios-app/CICD.md → "Notes / gotchas"; agents/playbooks.md P10 |
| An unsigned build is all an agent can make. Anything that needs a real phone — widgets, Live Activity, notifications, safe areas, the launch screen — is the owner's to check, and so is anything in App Store Connect / Xcode Cloud (compute usage, "Start Build"): no keys for it exist in the repository or in GitHub, by design. | An unsigned build cannot exercise them. | The on-device checklists in IMPROVEMENTS-2026-09.md and ios-app/NATIVE_FEATURES.md |
| Any Swift or asset-catalogue change is proved with the App-scheme simulator build before it ships. | `main` goes straight to TestFlight. | The unsigned iOS job in .github/workflows/ci.yml; `sh ios-app/native-checks/run.sh` |
| Commit messages: written as a human developer would, itemised, what changed and why, the test count before → after, no tool or AI attribution lines. | The owner's standing instruction. | — |
| Verify a product change in a real browser against the fake server before committing. Never push a red check. | Unit tests cannot see layout, focus or a whole flow. | tests/tools/fake-psycle.js; tests/README.md; `npm run ci` |
| The repository is dependency-free by design (tests, tools, the web app). Do not add npm packages for convenience. | There is nothing to install for the web app or its tests, and it stays that way. | package.json (one devDependency, `typescript`, for the advisory typecheck) |
| The Capacitor 6 → 8 upgrade is documented and has NOT been run. The lockfile must keep resolving from registry.npmjs.org (check `npm config get registry` before you regenerate it); then verify on a device. | Xcode Cloud runs `npm ci` against the lockfile. | ios-app/UPGRADE-CAPACITOR-8.md |
| Tell the owner plainly what was verified and what was not. Put decisions that are theirs to them as short questions with a recommendation. | The owner's stated preference. | — |
| **Builds cost: push to `main` once per piece of work** (2026-09-23). The owner, after a day of six pushes: "can we optimise the Github runner actions as its costing alot". Work on a branch, prove it with `npm run ci` and the browser check, push once; push a lone fix at once only when the owner is waiting to see it on a phone. CI itself starts on `main`, `android/**` and pull requests only, cancels a superseded run, and skips a native build a push cannot have changed. | The repository is public, so GitHub bills none of it; the metered build is Xcode Cloud's archive, one per push to `main` (25 hours a month). | .github/workflows/ci.yml, .github/scripts/changed-areas.js, tests/suites/25-ci-cost.js; ios-app/CICD.md "What a push to `main` costs" |
| An Xcode Cloud start condition that builds only when `ios-app/` changes: DECLINED (2026-09-23). The owner: "seems pointless". CLOSED. | Nearly every change to the app changes `ios-app/www/`: it would have saved 5 of 52 archives. | ios-app/CICD.md |
| **Code with no caller goes, and so do the tests that only test it** (2026-09-23). Asked whether the rest of an unused API layer (`validate`, `field`, `parseJson` of js/api-client.js and the missing-field chain of js/diagnostic.js: no caller in the app, but tested by tests/unit.js's built-in checks, which tests/AGENTS.md says are never edited to make a test pass) should stay, the owner: "Remove them." That rule still stands for every OTHER built-in check: it forbids weakening a guard, not deleting the test of deleted code. | Dead code is read, indexed and maintained like live code; two of the removed paths could send a `POST /bookings` with no confirmation. Each removal was proved unreachable by two independent checks — from Swift and Java too — before it was cut. | tests/unit.js; tests/AGENTS.md rule 7; agents/HANDOVER.md, the 2026-09-23 entry |

## 8. Platforms: the Android app

(When the class countdown ENDS is in section 6, under "The Live Activity goes about five minutes after…": on Android it ends AT the start. CLOSED.)

Decided on 2026-09-20: of the levels put to them, the owner chose level 2 — and, once it had compiled and launched, level 3, and then the countdown notification that level 3 had left out.

| Decision | Why | Held by |
|---|---|---|
| There is an Android app at "level 2": everything the iPhone app does EXCEPT the widgets, the Live Activity and Siri — calendar sync, the Monday 12:00 and class reminders, the share sheet, storage that survives a purge, haptics, the in-app browser — packaged with Capacitor around the same ios-app/www/. | "Go ahead with level 2 please." | ios-app/android/; `IS_ANDROID` (ios-app/www/native-bridge.js); 18-android.js, 19-android-project.js; architecture/android.md |
| **The iPhone app must not change for Android's sake**: no new npm package, no new Capacitor plugin (a plugin is an iOS pod), no Swift edit, and `npm run sync` stays iOS-only. | Xcode Cloud runs `npm ci`, then `npm run sync`, on every push to `main`, and that build goes to testers (section 7). | 19-android-project.js (the scripts, the lockfile, ci_post_clone.sh); 18-android.js (`IPHONE_LAUNCH_DIGEST`: the iPhone path's plugin calls, unchanged to the byte) |
| Level 3: the Android app has ONE home-screen widget, "Next class", in the look of the iPhone widget and fed by the same snapshot. Deliberately NOT built with it: a Lock Screen widget, Siri or shortcuts. (An ongoing countdown notification was left out of level 3 too, as not requested by name; the owner then asked for it — the next row.) | "Go ahead with level 3, the Android widget". | ios-app/android/ (`NextClassWidgetProvider`, `PsyncSnapshot`, the three twins); 19-android-project.js, 20-android-widget.js; architecture/android.md → "The home-screen widget" |
| The Android app has a class COUNTDOWN: ONE silent, ongoing notification with the system's countdown chronometer, from 90 minutes before the next held class until it starts — the stand-in for the iPhone's Live Activity, with the iPhone's rules (`leadWindow`; the FIRST class to come; gone at the start, or when the booking is). Native and local: a pure planner, a notifier and one unexported receiver in plain Java. NO foreground service, NO exact alarm, NO new permission, no new package, and NO `PsycleLiveActivity` twin — the iPhone path does not change. The T-90 class reminder is a different, alerting notification and stays exactly as it is. | "Go ahead with the countdown notification too." The risk the earlier row named stands — native alarm and notification code nobody can check without a phone, and a notification that will not go away is worse than none — so the design answers it: from Android 8 the SYSTEM removes it at the start (`setTimeoutAfter`; below 8 it is posted only once the alarm that takes it down is armed), every plan run cancels what is no longer true, and CI's emulator posts a real one and reads it back. | ios-app/android/…/app/countdown/ (`PsyncCountdownPlan`, `PsyncCountdownNotifier`, `PsyncCountdownReceiver`), widget/PsyncTapIntent.java; `PsyncCountdownPlanTest` (JVM); 19-android-project.js, 21-android-countdown.js; the `android-smoke` job; architecture/android.md → "The class countdown" |
| The countdown follows the member's existing **Class reminders** switch — no switch of its own — and has its OWN channel, `class-countdown` (IMPORTANCE_LOW), so it can also be silenced alone in system settings. It never asks for the notification permission: refused, it does nothing, silently. On a locked phone that hides private content it says "Next class" and the time, never the class, the place or the seat. Sign-out takes it down at once; an expired session leaves it. Its times are device-local. | Settled in the brief for the work, on the owner's behalf: one yes already allows reminders, and a second switch would be a second thing to explain (design-review restraint); the page's in-context ask stays the only ask; a lock screen is seen by whoever holds the phone; sign-out and expiry are the iPhone's rule; the times are section 4, CLOSED. | `_androidCountdownSwitch`, `_androidCountdownFlipped` (ios-app/www/native-bridge.js: `countdown_enabled`, Android only); `PsyncSnapshot.isStoreKey` / `fitsKey` / `countdownEnabled`; `PsyncCountdownNotifier.canPost`, `publicVersion`; 21-android-countdown.js |
| The widget is driven by native TWINS of the iPhone app's own plugins — `AppGroupPreferences`, `WidgetCenter`, `PsycleDeepLink`, local Java classes under the same JS names and method shapes — never by an `IS_ANDROID` branch or a new Capacitor plugin. Its tap is an explicit intent: the app still answers no URL scheme. Its times are device-local. | Settled in the brief for the work, on the owner's behalf: the row above ("the iPhone app must not change") rules out a plugin package, one code path cannot drift, and the level-2 rule against a custom scheme stands. The times: section 4, CLOSED. | 20-android-widget.js (the bridge's names against the Java; the iPhone digest); 19-android-project.js (no `<data>`, every PendingIntent immutable, the dependencies block) |
| The widget's empty state says "Nothing booked" and nothing else — the same words with nothing booked, signed out, or before the app was ever opened. A deliberate sign-out empties it at once; an expired session does not. | Settled in the brief, on the owner's behalf: a home screen is seen by whoever holds the phone, so the widget never says who is signed in, or whether anyone is. Sign-out and expiry are the iPhone's rule, mirrored and not reinvented. | res/values/strings.xml (`widget_nothing_booked`); the bridge's `clearToken` wrapper; 20-android-widget.js |
| Android is released by hand, by the owner: nothing about it is wired to a store, no signing key lives in the repository, and CI builds a debug APK only. The signed bundle MAY be built by a manual, `main`-only workflow — from four secrets that only the owner can create, in a `play-release` environment limited to `main` and behind their approval (a repository-level secret is readable from any branch's workflow); until they do, no key lives in GitHub either. The upload to Play stays the owner's own click. | The repository is public; a Play submission is blocked on the target API level anyway (backlog.md). On 2026-09-20 the owner asked for the road to Google Play to be written down — "Add deployment to Play store details somewhere too for me." — which is ios-app/PLAY_STORE_DEPLOY.md: everything they need, in order. As much as is SAFE was automated with it, on their behalf (below): the workflow builds the bundle and proves it is signed by the upload key; it never uploads, and nothing in the repository talks to Google Play. | ios-app/android/app/build.gradle (the four `PSYNC_…` values); both .gitignore files; 19-android-project.js; .github/workflows/android-release.yml and 22-play-release.js; ios-app/PLAY_STORE_DEPLOY.md |
| Hardware / gesture Back asks the page first and otherwise sends the app to the background, alive; it never finishes the activity, never confirms, never spends. | Settled in the brief for the work, on the owner's behalf ("nothing needed from me I hope"): without the @capacitor/app plugin — which would be a new iOS pod — Capacitor closes the app on Back, under whatever sheet is open. Section 2 decides the rest: Back is always the safe answer. | `MainActivity`; `window._psycleAndroidBack`, `pure:android-back` (js/app.js); 18-android.js, 19-android-project.js |
| Back presses a confirm's cancel button WHATEVER it says, as Escape and a tap outside the dialog do. On three dialogs that is more than "leave it": "Book anyway" carries on to the picker or to the confirm that does spend, "Carry on" opens the usual-week review, "Discard" drops a queued offline booking. None books. On the welcome Back is the welcome's own Back, and its Skip only from the first page. | Made in review, on the owner's behalf: the three dialogs belong to spend paths the Android work must not edit, and a Back that did nothing on them would be a dead button. An edge swipe IS Android's Back and the welcome is turned by swiping, so Skip — which is for good — must not be one stray thumb away. | architecture/android.md → Back; ios-app/ANDROID.md → "How Back works"; 18-android.js (it fails when a fourth such label appears) |
| The Android app is portrait only. | Made in review, on the owner's behalf, as parity: the iPhone app (Info.plist) and manifest.json already are, the page has no landscape layout, and its sheets and spend dialogs have never been seen 360px high. | AndroidManifest.xml (`android:screenOrientation`); 19-android-project.js |

## Open questions the owner has not answered

Listed by IMPROVEMENTS-2026-09.md ("Follow-up: your usual week" → "Decisions the owner may want to overrule"):
choices made on the owner's behalf and not yet confirmed. Ask before changing one; treat none as settled.

- The usual-week card's primary sits in the head in both states, and "Clear" sits beside "Update from my bookings".
- "1 of 2 spots held" starts unticked.
- The reminder tap's Discover route shows ONE day, the batch's first: the date row cannot name a custom range yet.
  (Since 2026-12-13 the range button below 1024px CAN say one — "17–24 Sept" — but nothing picks a custom range:
  the calendar picks one day. Whether the route should now show the batch's whole span is the owner's to say.)
- The Settings row reads "Monday booking reminder — Mondays at 12:00 — when Psycle opens new dates": "Monday"
  twice, and no "UK" although it always fires at London noon.
- A second seat is the free one closest to the first, which can be the seat in front rather than the one beside.
- The review's button counts a no-map studio's spaces as "spots" (the word was "seats" until the owner chose "spot").
- "Not now" to the reminder offer leaves the reminder unset rather than writing `'off'`.

Chosen on the owner's behalf in the Android work (section 8), and theirs to overrule:
- Reminders on Android use inexact alarms: the app does not ask for the "Alarms & reminders" special access, so a
  reminder may arrive late — usually by minutes, but from Android 12 the system may hold an inexact alarm the
  notifications plugin arms (`setAndAllowWhileIdle`) for up to an hour. Exact alarms are the known follow-up
  (agents/backlog.md).
- The app's data is excluded from Google backup and from a phone-to-phone transfer: on a new phone the member signs
  in again, and what lives only on the phone (favourites, spot preferences) travels by Settings → export
  and import, not by backup.
- A stats or year card is shared as text on Android (an image needs a plugin the app does not carry).
- The Android launch screen shows the mark without the wordmark.
- The Android app is portrait only, as the iPhone app is.
- A manual GitHub workflow can build the signed release bundle, which puts the upload key and its password into
  GitHub's encrypted secrets once the owner creates them there (ios-app/PLAY_STORE_DEPLOY.md, step 4b, says what is
  being trusted). It builds and verifies the bundle and NEVER uploads it: an automated upload would need a Play
  service-account key, which this repository does not hold. Nothing uses the workflow until the owner creates the
  secrets, and a build on their own machine needs none of it.
- Back presses a confirm's cancel button whatever it says ("Book anyway", "Carry on" and "Discard" included — none
  of them books), and on the first-run welcome it is the welcome's own Back: Skip only from the first page.
- The Android widget's time is set in the system's condensed bold face, not the app's own: no font file ships.
- The Android countdown is SILENT (its own channel at IMPORTANCE_LOW: no sound, no vibration, no pop-up), follows
  the Class reminders switch (no switch of its own), says only "Next class" and the time on a locked phone, and
  wakes on an inexact alarm that does NOT wake a sleeping phone (`AlarmManager.setWindow` on `RTC`, not
  `RTC_WAKEUP`, with a ten-minute window — the shortest Android 12+ honours without the exact-alarm permission):
  on a phone that is awake it may appear up to about ten minutes late, and it never costs battery to post
  something nobody is looking at. From Android 8 its end does not depend on that alarm: the system removes it at
  the class's start. The Play listing names it in one bullet; the first-run welcome does not.
- A countdown the member SWIPES AWAY (Android 14 and later allow it) stays away for that class at that start: a
  swipe is an answer. A moved start, or the class after it, is another countdown and shows. (The iPhone can only
  ask for a dismissed Live Activity again when the app is opened; here a plan runs with nobody asking.)
- On Android 12 and earlier there is no notification permission, so Psync's in-app "Remind you 90 min before
  class?" never appears there (it runs only when the system's answer is still owed): class reminders AND the
  countdown are on from the first booking until Class reminders are switched off. privacy.html and
  ios-app/ANDROID.md say so. The alternative — on Android only, let that first-booking ask also run when the
  system says "granted" and nothing was ever asked, with "Not now" storing `'off'` — is the owner's to choose
  (agents/backlog.md).
- The Android widget's empty state is "Nothing booked" whether or not anyone is signed in.
- Before its first paint (just added, or after a restart) the Android widget shows the word "Psync" and nothing
  else: "Nothing booked" is said only once the stored snapshot has been read.
- More seats than the Android widget's badge has room for are counted ("4 bikes") rather than cut or shrunk; on
  one line a long class name prints as its head ("REFORMER PILATES"), as the iPhone widget's smallest steps do.
- The Android widget's day word changes at midnight by an alarm of its own ("Tomorrow" → "Today"); the iPhone
  widget prints a weekday there and needs none.
- The Android welcome's last page reads "with a widget and reminders" (it read "with reminders and calendar sync").

Never asked, so not decided — ask before building:
- Card density / a compact-cards preference (standing preference: restraint; space on My Bookings matters).
- Offering iOS calendar sync from a booking flow (today Settings → Calendar Sync is the only entry point), and whether an
  "asked" flag for such an offer would be per device or per account.

Left by the December 2026 audit (agents/HANDOVER.md, 2026-12-08): copy and behaviour the audit found and would
not change without the owner. Ask before changing one.
- An upcoming billing period's end date: Membership prints the CURRENT period's end as the day before
  `period_end`, but an upcoming period's end as Psycle sends it, so the two read a day apart. Nothing records
  which convention the upcoming field uses; one real account would settle it.
- iPhone calendar event titles still say "Benchs 3 & 4" (the app, the widgets and Siri now say "Benches") and list
  three or more seats unsorted. Fixing it rewrites the event of every booked class once, on the next sync.
- Siri says "on Monday at 07:00" on a Monday for NEXT Monday's class, and "about 1 hour" for 1 h 59 min.
- The change-spot toast "Cannot change spot within 12 hours of class (incurs a fee)": its wording, against
  section 2's rule that money copy is kept exact.
- The favourite star changes its label AND carries `aria-pressed`, so VoiceOver says "Remove from favourites…
  selected". One of the two would do.
- "Free cancel until <weekday>" names a weekday even when the deadline is today.
