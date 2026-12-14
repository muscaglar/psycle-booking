# Discover — live filters, the Filters bar and its chips, the timetable window cache, focused searches
Read this when you change search, filtering, the filter panel, desktop Discover or timetable caching. Skip it for the day strip and swipe ([day-pager.md](day-pager.md)) and the release model ([monday-release.md](monday-release.md)). The instant restore of the last results is "Session persistence" in [session-and-accounts.md](session-and-accounts.md).

### Live filters

**Live filters**: every filter change calls `triggerAutoSearch()`. When the loaded window already covers the
selected dates it re-filters in memory at once (no debounce, no network); otherwise a search runs after a 600ms
debounce. Overlapping searches are superseded via `_searchSeq` — stale loops stop fetching/rendering. Filtering and
the cascading chip counts go through `PsycleFacets.run()` (facets.js). A count never promises a class the list will not
show: `discoverFacets`' `dateFilter` applies render()'s own tests (the selected days, the Time row, "Available only",
and the Strength / Reformer sub-pills, read from the `type` name `_buildFacetClasses` keeps on each lite entry).

### The Filters bar

**Filters bar + chips** (js/app.js, css/redesign.css "Discover: the Filters bar", `#controlsPanel` in psycle-finder.html). Below 1024px the bar, `#controlsBar` = [range button][Filters][Clear] (2026-12-13, P20 option c), is IN THE HEADER, right of the wordmark (2026-12-14, the owner: "make use of the header"): `#dateRangeBtn` (a calendar mark + the range in words, "Range button" below), `#controlsToggle` and `#controlsClear`. css/redesign.css draws it on Discover only (`body.tab-off-discover`, set by js/tabs.js `switchTab`) and never over the signed-out hero (`body.disc-signed-out`); it never wraps — the range's words shorten first. On a phone (≤640px) Filters is its sliders mark alone (the markup gives it `aria-label="Filters"`, `updateFiltersSummary` the count). Discover itself opens with, only while a filter is on, the row of chips (`#controlsSummary`); then the day strip. Time / Location / Class Type / Instructor live in `#controlsBody` behind `#controlsToggle` — a real `<button aria-expanded aria-controls="controlsBody">` whose spoken name carries the count (`_filtersBarName`: "Filters, 3 active"). The order is the header's bar, then in `#controlsPanel` `#discClearBtn` · the date row (`#dateGroup`) · `#controlsSummary` · `#controlsBody`: the reading and focus order, so what a bar button opens is the head of Discover. Opened from further down the list, that head is brought into view (js/interactions.js section E, a header click listener, a frame after the button's own onclick); at the top nothing moves.

Collapsed = class `filters-collapsed` on `#controlsPanel` (in the markup, so the first paint is already collapsed) + `let _filtersCollapsed = true`; NOT persisted — it stays as the member left it for the page session only. `toggleFilters()` flips the class and `aria-expanded` and nothing else: no search, no scroll, no inline display, no focus call.

The collapse rule exists only inside `@media (max-width: 1023px)`; at ≥1024px the panel is always open and css/styles.css hides the bar and the row of chips (the date row is the column's first row again, under "Clear filters").

### Range button

Below 1024px the date row folds into `#dateRangeBtn` (P20 option c, the owner 2026-12-13). It says the range in words — `_dateRangeLabel` (`pure:filters`): the preset's own word ("7 days"), a picked day as the calendar button prints it ("Sat 19 Sept"), or a span no pill names (Find similar's start + 7: "17–24 Sept", "28 Sept – 6 Oct"); "Dates" for what it cannot read — written by `_syncDatePills` into `#dateRangeLabel`, and its `aria-label` starts with the same words (", date range"). It calls `toggleDatePicker()` like `#pickDateBtn`, so ONE calendar serves both: `_mirrorDatePillAria` (every open and close ends there) puts `aria-expanded` on both buttons and `.dates-open` on `#controlsPanel`, and css/redesign.css shows `#dateGroup` below 1024px only while `.dates-open` — a card (crisp 9b.4: one surface, the five ranges on their track over the month grid) with its own `#pickDateBtn` hidden. A range tapped in the card closes it (`setDateQuick` → `_closeFoldedDates`, as `pickCalDate` does for a day), and focus that was in the card — Escape, a picked day, Android Back — goes back to `_datePickerTrigger()`: the range button where it has boxes, else `#pickDateBtn`. Lit while open, as the open Filters button is (the sunken well, an ink ring). decisions.md §3 has what is still open (a custom range).

### Filter summary chips

Chips: `_filterSummaryChips(state, maps)` (`pure:filter-summary`) → `[{kind, id, label}]` in panel order — studios ("Psycle " dropped) · class types (a narrowed sub-type row reads on its parent, "Strength · Upper") · time bands · "Available only" · instructors; when the selected instructors ARE the starred set and there are 2+, they read as ONE chip ("Favourites"). The count on the bar = the number of chips.

`updateFiltersSummary()` paints them as buttons (`data-kind` / `data-id`, "Remove filter: …") into their own row at the head of Discover (a wrapping flex row, `display: none` while `:empty`), skips the DOM write when nothing changed and hands focus on after a removal. Clear (`#controlsClear` → `clearFilters()`, which also resets the date row) sits in the bar, in line with Filters (2026-12-14), shown only where it does more than a chip's × (P7, 2026-12-13 — `_summaryWantsClear`, `pure:filter-summary`): two or more chips; a shortcut's set-aside filters held (`window._focusStash` — × on the last instructor chip would bring them back); a range that is not the default week (`_dateQuickMode !== 'week'`); or the panel open. `toggleFilters()` repaints both ways for that last reason. Hidden while it holds the focus (Enter on it), it hands the focus to Filters. Collapsed, the bar's count is not drawn — the chips ARE the count; it stays in the bar's spoken name and on the bar while the panel is open (`.controls-toggle[aria-expanded="false"] .controls-count` is not drawn).

`removeFilterChip` → `_removeFilter(kind, id)` calls the SAME global the panel's own control calls (`toggleLocation` / `toggleCategory` / `toggleTimeBand` / `toggleAvailableOnly` / `removeInstructor` — the copies interactions.js wraps with `saveFilters`), only while that filter is really on (a stale chip never switches a filter ON), so the `_focusStash` release, the save, the facet counts and the live re-filter are that function's own.

While the panel is open the whole row of chips is not drawn (`.controls:not(.filters-collapsed) > .controls-summary`: its own pills show the state, and no empty band sits over "Time"); the count and Clear stay, in the bar.

### Header Clear filters button

"Clear filters" (`#discClearBtn.disc-clear-btn`) is the FIRST child of `#controlsPanel` in psycle-finder.html — the head of the desktop filter column, at its end (crisp 9b.9 `align-self: flex-end`; P12, 2026-12-13: it sat over the timetable, on the old freshness line). Hidden below 1024px — the bar's `#controlsClear` is Clear there — and at ≥1024px there while ANY filter is on (`updateFiltersSummary` sets `hidden = !chips.length` BEFORE its early return): the panel is always open there, which is when the row's own Clear is always there too. Being in the markup, the launch-time paint always finds it (tabs.js used to build it after that paint, and had to ask for a repaint). Its hit area (redesign.css) grows up and sideways only as far as the column's padding, never down into the date row.

When the hide takes the button that holds the focus (Enter on it), the focus is handed to the lit date range (`#controlsPanel .date-quick-btn.active`) — never left to fall to `<body>`.

### Desktop Discover

**Desktop Discover** (css/crisp.css 9b.9, all inside `@media (min-width: 1024px)`): `#tab-discover.active` is a two-column grid — `#controlsPanel` a 352px filter column pinned under the sticky tab bar, scrolling by itself when taller than the window (so the instructor matches open UPWARD there; NO `overscroll-behavior: contain` — at the top of the page the column sits below its pinned place with its foot under the window's edge, and only the chained page scroll brings its last control up), and `#travelNotice` / `#results` (day strip + cards, ~590–650px) on the right.

The rows are explicit — `grid-template-rows: auto 1fr`, the column spanning both: left to `auto`, OCCUPIED rows share the taller filter column's height equally (a blank band under the travel notice over a short list); only a flexible track takes a spanning item's space alone. Signed out over the hero (`body.disc-signed-out`, "Signed out" below) the column is hidden and the grid is ONE column: no empty rail beside the hero.

Pinning needs `.tab-content` to be `overflow: clip` while Discover is up — a `:has()` rule of its own in css/tabs.css beside Stats' (9b may hold no `:has()`); without it the column scrolls with the page. tests/suites/10c-polish.js holds it, and that none of it exists below 1024px.

### Filters summary updates and Enter in the Filters bar

The summary follows stars through `PsycleState.subscribe('favouriteInstructors')`; `switchTab('discover')` re-reads the chips too (no DOM write when nothing changed). Enter inside `#controlsBar`, `#controlsSummary` or on `#discClearBtn` never also runs `search()`.

### Signed out

Signed out, the hero ("Find your next class" + Sign in) is all Discover can show, and the range button, Filters and the chips act on nothing: `_markSignedOutDiscover` (from `updateDiscoverEmptyState`, and again from `restoreLastResults` once a list is up) puts `disc-signed-out` on `<body>` — a body class, not `:has()` — only while there is no token, the session-expired banner is not showing and `#results` holds the hero; crisp 9b.3 then hides `#controlsPanel` (P8, 2026-12-13), and css/redesign.css the header's Filters bar. Saved filters are untouched, only out of sight. An expired session keeps its list AND its controls; session-and-accounts.md has the header's Sign in. A signed-out LIST (a deliberate sign-out leaves the timetable up — `clearToken` does not touch `#results` — and a signed-out launch restores the last one) has no hero, so `_markSignedOutDiscover` writes a quiet Sign in into `#authPill` with `data-route="discover"`, empty it once a token is back; tabs.js `switchTab` puts `tab-off-discover` on `<body>` away from Discover and crisp 9b.1 hides that pill there (those tabs' heroes offer Sign in). I7, 2026-12-13: no signed-out screen is left without a visible Sign in.

### Crisp Colour on the Filters bar

Crisp Colour (css/crisp.css `crisp:9b-discover`): the bar carries NO chevron — it leads with a sliders mark and, while the panel is open, is LIT (the sunken well with an ink ring; its count keeps the accent disc); colour means class type, so only a `category` chip gets `data-ct` (its key lower-cased) and wears its class wash, as do the panel's class-type pills (`data-ct` + a pictogram tile) and the two sub-pill rows (`#strengthSubPills data-ct="strength"`, `#reformerSubPills data-ct="pilates"`); studios, time bands and instructors stay neutral (lit = the sunken well with an ink ring).

### Date track and pill rows

The five date ranges share one segmented track (`.date-track`, a plain wrapper inside `.date-presets`, which still scrolls when the track cannot fit). At ≥1024px the row is the filter column's first row; below, it is the range button's card ("Range button" above).

The calendar (`renderCalendar`, behind `#pickDateBtn`) dots a day only inside the loaded window (`_calDotSpan`: `window._windowKey` from today on, cut at `window._windowHeldEnd` while an adopted cache is provisional), and its legend names that span ("Days with classes, 23–29 Sept"); a one-day window, or nothing loaded, draws no dots and no legend, so a day never fetched never reads as empty.

Every pill row in the panel is one side-scrolling line below 1024px. The Time row's four controls in 24-hour words were wider than a phone at the panel's pill size ("Available only" sat off the edge, then — wrapped — alone on a second line), so since 2026-12-14 (the owner: "in the same line as all the times") its pills are a size smaller (`--type-label`), with a slimmer padding and gap, and share the line evenly: about 330px, inside a 375 phone (css/discover-layout-fix.css `#tab-discover #timePills`, two ids to outrank crisp.css's `.cat-pill`).

### Discover window cache

**Discover window cache**: one all-studios timetable window is kept in memory (`window._windowKey` =
`'start|end'`, `_windowEvents`, `_windowRelations`, `_windowFetchedAt`) and in `psycle_window_cache`
(read back for up to 24h). Rules (`pure:window`, tests/suites/window.js):
- *Instant in-window dates*: Today, Tomorrow or any picked day inside the loaded range re-renders from memory
  (`_windowCovers` → `renderFromWindow`). At launch `_cachePlan` adopts a cache that `covers` the range, or shows
  the still-valid first days of an `overlap` at once while the real range loads.
- *15-minute freshness*: `_windowIsFresh` (`WINDOW_FRESH_MS`). Older numbers still render immediately, then
  `_revalidateIfStale` refreshes silently and re-renders in place, keeping the scroll offset and never under an
  open dialog or a busy Book button. "Spots left" counts are printed only while the data is under 30 minutes old
  (`_countsFresh`). A failed background refresh backs off for 60s.
- *Never commit a partial window*: `_runRevalidate` commits and persists only when every studio answered and the
  view has not moved to a range the fetch does not hold (a latched `gone()` that ignores `_searchSeq`). An
  all-empty 200 commits nothing. A window flagged `partial` is never persisted and never counts as fresh.
  `_revalRange` refreshes a covering window as a whole, so refreshing "Today" cannot shrink the loaded week.
- *Roll-forward on resume*: `_discoverResumed` (visibilitychange, and `online`) → `_rollDiscoverForward`
  re-derives the date row when the day has changed (Today stays today; a range now in the past falls back to the
  week); same day: drops classes that have started and revalidates if stale.
- *Monday 12:00 London release*: see "Monday-noon release" in [monday-release.md](monday-release.md) — a timetable fetched before the latest release is
  never fresh.
- *Pull-to-refresh* (interactions.js) calls `refreshWindow()` — the one manual refresh: the "Updated … · Refresh"
  line went on 2026-12-13 (the owner: "not needed"), with its painter and its minute tick.
  On My Bookings the pull re-reads `/bookings`.

`_persistWindow` removes the cache again if 64K more would not fit beside it — a cache must never be what fills
the bucket.

### Focused searches

**Focused searches**: every "find it" shortcut (Find similar's same-instructor / same-time, the "Book again?" hint, instructor modal "View schedule", Explore "View classes", Stats "Find this week") goes through `_focusSearch({instructorId, locationId, categoryKey | typeName, mode | startDate+daysAhead, keepTimeRow})` in app.js (typeof-guarded from features.js / tabs.js): it clears ALL filters — the Time row and "Available only" included (only same-time passes `keepTimeRow`, after `_admitTimeBands` admitted the class's own band) — applies only what was passed, shows Discover and searches.

The Filters bar stays collapsed; its chips show what the shortcut set. Same-time shows the held class's OWN day while it is still ahead (else the next occurrence of its weekday).

### Focused searches and _focusStash

Deliberately NOT saved (`saveFilters`), so a shortcut never replaces the filters the next launch restores — and so the member's NEXT tap doesn't save them for it, what stood before is stashed per dimension in `window._focusStash` (`loc` / `cat`+subs / `time`): `saveFilters` writes a held dimension instead of the live set, a dimension changed by hand is released (`_dropFocusStash(dim)` in toggleLocation / toggleCategory / the Time-row controls), × on the last instructor chip puts the rest back on screen (`_restoreFocusStash`), and Clear filters / a recent-search pill / sign-out forget it.
