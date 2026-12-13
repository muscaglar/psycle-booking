# Stats — the three sub-pages (Overview · Habits · Instructors)
Read this when you add, move or repaint a Stats section, or touch the switcher, its pinning or its swipe. Skip it otherwise. The swipe rules themselves are in [day-pager.md](day-pager.md).

### STATS_PAGES section grouping
**Stats sub-pages** (js/tabs.js, css/tabs.css last block): the grouping lives ONCE, in `STATS_PAGES` inside `pure:stats-pages` — Overview `#statsPageOverview` (statsBar, streakSection, heatmapSection, classTypeSection, yearReviewSection, shareSection — the approved Stats board, in its order) · Habits `#statsPageHabits` (habitSection) · Instructors `#statsPageInstructors` (exploreMapSection, varietySection, lapsedSection, exploreLikeSection, exploreNewSection); initTabs builds the wrappers from it and every section keeps its id, so moving a section is an edit to that table. A page may also have a `foot` — Overview's is `historySyncSection`, the synced-history line: drawn after the page's sections and its empty line, never one of its sections, so it never counts towards "is this page empty" and is not watched.

### Your usual slots (Habits)
`renderHabitSlots` is Habits' ONE list (2026-12-13, P15: "Your routine", a second carousel about the same slots with a section of its own, was merged into it). A slot is a weekday, an EXACT start time and a class type — Monday 07:00 and 07:30 Rides are two slots ("Mondays at 07:30", printed through `_clock24`). Up to four cards, stacked, strongest first (booked twice or more before slots taken once; between equals, the most recent); each names the instructor and the studio seen most in that slot (`instrLink`, with the id history kept), "Nx in your history" and **Find this week**. Nothing shows with fewer than two classes in history.

### Each count once
The next milestone (10 · 25 · 50 · 100, `_nextMilestone` in `pure:stats-charts`) is one line under All time — "10 to 50", `.stat-detail.streak-hint`, nothing past 100 (P15: the four milestone pills under the streak went). Class types prints no "40 classes" beside its title, and the instructor map's tiles are Instructors and Tried once only: the classes in all are All time, Solo / With a friend are Overview's tiles. Most booked is ONE surface of rows with hairlines (no rank numerals); an instructor card's class types are the legend's dot + name (`.ctd-item`), not filled tags (P10).

### Selecting a page with showStatsPage
`window.showStatsPage(id)` selects, builds, announces the page name, logs `stats:page to=<id>` and stores `sessionStorage psycle_stats_page` (anything else stored = Overview, so a fresh launch opens Overview); `window._statsPageStep(dir)` gives the neighbour (no wrap — the arrow keys do wrap).

### Painting only the open page
`renderInsights` no longer calls the section renderers: `_syncStatsPages(heroOnly)` invalidates `_statsPainted` and builds ONLY the page on screen (`_paintStatsPage`, `_STATS_SECTION_PAINT`); the others are built when first opened and not again until the next `renderInsights`.

explore.js's `renderExplore` keeps `_exploreDirty` and returns while all three of its sections sit on a hidden `.stats-page`; `_paintStatsPage` asks it again EVERY time Instructors opens — outside the built-already guard, because explore.js can go dirty while that page is closed (`/instructors` landing, a booking made from a sheet) and "Loading instructors…" would otherwise stay up until the member left Stats; `renderExplore` returns at once when nothing changed.

### The history-sync banner and its foot line
explore.js `renderSyncBanner(container, foot)` draws `#exploreSyncSection` — global, above the switcher, whichever page is open — ONLY while it asks for something (2026-12-13, P15): never synced ("Sync your booking history" · Sync now), past classes a top-up left for Re-sync (`_topUpTooBig().count`), or a sync running (its progress, the button drawn busy). Otherwise it is emptied and hidden, and `#historySyncSection` at Overview's foot says it once: "40 bookings in history · synced 3 Sept 2026 · Re-sync" (a text button calling `window._explore_syncHistory`, drawn busy too while a sync runs). `renderExplore` and the sync's own repaint pass both elements.

### Empty page message
A page whose sections are all hidden shows ONE line ("Nothing here yet.", plus "Sync my history" only when the global banner is not already offering it) — re-evaluated by a MutationObserver on the sections' `style` attribute, because explore.js shows / hides its three after `renderInsights` has run. The foot line is never "the banner offering it" (`bannerUp` reads `#exploreSyncSection` alone).

### A section's title and its card
Each section's title (`.insights-title`, `.heatmap-title`, `.cost-title` — the heading role, `role="heading"`) stands on the page ABOVE its content, and the content sits in ONE `.section-card` (css/crisp.css 9e: the surface fill, `--radius-card`, `--space-7`, `--shadow-surface`): the section boxes `#heatmapSection`, `#classTypeSection`, `#varietySection`, `#lapsedSection` are transparent wrappers, `--space-stack` apart (2026-12-13, P21). The Membership tab's cost tracker and favourite instructors are drawn the same way. Inside the cost tracker (P14): ONE large figure, "Per class this period" (no ink edge — nothing there is selected), then every other figure once in a two-column group under a hairline (Best possible, Per week needed while a week or more is left, the forecast's Projected classes and Projected per class), then "Day 21 of 23" and the one-line verdict; nothing scrolls sideways. The switcher is the segmented control of P16 option c: a sunken track, the chosen page raised in the surface.

### Switcher pinning and scroll
Switching keeps the pinned switcher under the thumb (`_statsScrollTarget`): scrolled past the pin point the scroller returns to exactly that point, above it nothing moves.

Pinning: `.stats-switcher-bar` is `position: sticky` — top 0 inside `.tab-content` on phones; wider, `.tab-content:has(> #tab-stats.active) { overflow: clip }` + `--stats-pin-top` (the sticky tab bar's height, `_syncStatsPin`).

### Swipe between pages
Swipe: `_wireStatsSwipe` binds the shared helper to the panel — a touch must start on a `.stats-page` with Stats up and nothing modal open (`_statsSwipeMayStart`); nothing follows the finger (one page is laid out at a time), the release opens the neighbour through `showStatsPage`; the pages are `touch-action: pan-y pinch-zoom`.

### Switcher is a tab list, not an overlay
It is a tab list, not an overlay — no `_OVERLAYS` entry.
