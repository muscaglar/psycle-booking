# Design system — tokens, the Crisp Colour layer (css/crisp.css), the colour ladder
Read this when you write or change CSS. Skip it when you touch only JS logic. Related: [theming.md](theming.md) (themes, the light-base specificity trap), [class-type-colours.md](class-type-colours.md), [class-card.md](class-card.md).

## Design System (css/theme.css)

**All visual values are tokenised.** Scales live in the `:root` block of `css/theme.css`; colours live in
Cloud's `[data-theme="cloud"]` block in the same file (the one theme since 2026-12-13). Well over two thousand `var()` references across the 9 CSS
files point back to these tokens. redesign.css is layout + typography only and takes every colour from them.

### Token Groups

| Group | Tokens | Example |
|-------|--------|---------|
| **Spacing** | `--space-1` (4px) through `--space-12` (48px) | `padding: var(--space-5) var(--space-7)` |
| **Radius** | `--radius-xs` (3px) through `--radius-5xl` (18px), then `--radius-6xl` 22 · `--radius-7xl` 24 · `--radius-8xl` 28, `--radius-full` (9999px); shape roles `--radius-tile` / `-chip` / `-card` / `-sheet` alias them | `border-radius: var(--radius-card)` |
| **Font size** | ONE size per ROLE (2026-12-13), `--type-*` (never `--text-*`, which is shared with ink colours): `--type-label` 12 · `-meta` 13.5 · `-body` 15 · `-title` 17 · `-heading` 22 (a section or day heading, the compact time) · `-time` 34 · `-display` 56 · `-time-sheet` 60 · `-numeral` 88. Not roles: `--type-wordmark` 28, `--type-field` 16 (a text field; under 16px iOS zooms), and `--type-mark-xs` … `-xl` (9 / 10 / 18 / 20 / 24 — a character drawn as a mark: a tick, a ×, the ★). The older `--text-2xs` (9px) … `--text-6xl` (28px) steps are left to the older sheets: css/crisp.css never names one (tests/suites/9a-foundation.js) | `font-size: var(--type-time)` |
| **Font weight** | By ROLE (2026-12-13, the owner: "The bold is too heavy" — every role one step lighter than it was). Body face: `--weight-copy` 400 (running copy, meta lines, captions) · `--weight-label` 500 (a label, a chip, a tab name — and a money or safety SENTENCE: a late-cancel or clash warning) · `--weight-strong` 600 (a name, a value, every button label — and the short money and safety FACTS: the free-cancel deadline, a badge such as "Late-cancel window", "Only N left"). Display face: `--weight-strong` 600 · `--weight-heading` 700 (a heading, a day, a seat number, a figure) · `--weight-time` 800 (a class time, a big numeral) · `--weight-wordmark` 900 ("Psync" alone). The steps `--weight-normal` (400) … `--weight-black` (900) are what the roles point at: no stylesheet names a step or a number (9a-foundation.js), so "lighter again" is six lines of css/theme.css. login.html (no theme.css) and the share images' canvas (no `var()`) write the same values out | `font-weight: var(--weight-strong)` |
| **Shadows** | `--shadow-sm`, `--shadow-md`, `--shadow-lg`; Crisp uses ONE soft neutral shadow in two sizes: `--shadow-soft` (a pill on a class tint, the chosen segment raised on a sunken track) and `--shadow-float` (what floats: toast, sheet, tab bar, next-class pill). A surface or control on the GROUND takes `--shadow-surface`, which is `none` (2026-12-13, P16): it is told apart by its fill. `--shadow-surface: var(--shadow-soft)` in :root puts every one back | `box-shadow: var(--shadow-surface)` |
| **Stacking** | `--space-stack` (= `--space-5`, 12px): the ONE gap between stacked cards and surfaces — class cards, a held day's cards, Stats' surfaces, Membership's sections | `gap: var(--space-stack)` |
| **Glow** | Geometry that TAKES a colour where it is used (a `var()` inside a token resolves where it is declared): `--glow-ring`, `--glow-drop`, `--glow-edge`, `--glow-drop-card`; the neutral pick colours `--glow-sel-ring` / `--glow-sel-drop` are Cloud's. Only for what is selected or yours | `box-shadow: var(--glow-ring) var(--ct-ring), var(--glow-drop) var(--ct-drop)` |
| **Sizes** | `--tap-min` (44px), `--tap-lg` (56px), `--hairline` (1.5px), `--tile-sm/md/lg/xl` (24/28/32/48), `--dot`, `--focus-ring` / `--focus-offset` (the body ink: visible on every class tint — but NOT on an accent fill: Cloud's `--accent` IS `--text`. A control that draws the ring INSIDE itself switches it to `--accent-ink` in an accent-filled state; since the segmented controls lost their fill (2026-12-13, P16) the only one left is the desktop tab pill, `.tab-btn.active`; tests/suites/9a-foundation.js finds every such pair) | `min-height: var(--tap-min)` |
| **Transitions** | `--transition-fast` (0.12s) through `--transition-spring` (0.3s cubic-bezier) | `transition: color var(--transition-base)` |
| **Colours** | `--bg` (= `--ground`), `--bg-panel` (= `--surface`), `--bg-deep` (= `--sunken`), `--border`, `--line-strong` (the quiet control line: the ring of an outline pill), `--text`, `--accent`, `--accent-ink` (label on an accent fill), `--accent-soft`, `--danger` / `--danger-ink`, badge / skeleton sets, the toast's own set (`--toast-bg` / `-ink` / `-ok` / `-err` / `-track` — inverse on Cloud — and `--toast-border`, its edge, drawn by crisp.css as an inset hairline), etc. | `color: var(--text-muted)` |
| **Favourite star** | `--fav` — the one colour of a starred instructor's ★ (`.favs-star.is-fav`, `.fav-star.fav-on`). Set in Cloud's block and held to ≥3:1 (a graphic) on its ground, surface, wells and sunken: the class palette's deep "sun" (tests/suites/10b-themes.js) | `color: var(--fav)` |
| **Class-type colours** | `--ct-<key>-tint / -wash / -base / -deep / -ring / -drop` + `--ct-on-base`, written by `PsycleClassColours` (see Key Patterns). Components never read them: css/crisp.css maps them onto `[data-ct]` as `--ct-tint` … `--ct-drop`, plus `--ct-card`, `--ct-tile`, `--ct-tile-ink`, `--ct-ink`, `--ct-ink-2` | `background: var(--ct-card)` |
| **Fonts** | `--font-display` (Sofia Sans Condensed 600–900, 600–800 in use bar the wordmark — wordmark, times, big numerals, headings, seat numbers; tabular numerals; NEVER small UI labels or buttons), `--font-body` (Sofia Sans 400–800, 400–600 in use). `@font-face` lives in css/theme.css ONLY (build.js de-paths `../fonts/` there and nowhere else) | `font-family: var(--font-display)` |

### The Crisp Colour layer (css/crisp.css)
The look the owner chose ("Crisp Colour": Transit's type and clarity, StudioColour's colour — by CLASS TYPE, and
customisable). It is ONE stylesheet, linked LAST in psycle-finder.html, that overrides the older sheets rather than
editing them; login.html never links it (the iOS copy is flat and a test forbids a stylesheet link) and inlines its
tokens instead. ios-app/build.js discovers it and the fonts by itself. Marked sections, in this order:
- `crisp:9a-foundation` — the ONE `[data-ct]` → `--ct-*` mapping block, the intensity block (`--ct-card`, `--ct-tile`,
  `--ct-ink`, `--ct-ink-2`), and the primitives everything reuses: `.ct-tile`, `.ct-card` (+ `.is-dashed`), `.ct-dot`,
  `.glow-mine` / `.glow-mine-card` / `.glow-selected`, `.pill-btn` + its looks, `.chip`, `.seg`, `.ct-badge`, the type
  roles `.t-time` / `.t-title` / `.t-meta` …, the toast.
- `crisp:9b-discover` — header, tab bar, date row (and the range button that stands for it below 1024px), Filters bar, day strip, and THE CLASS CARD (9b.7 — shared with My
  Bookings; see Key Patterns → The class card). `crisp:9c-sheets` — class sheet, seat picker, dialogs, Booked sheet,
  Find similar, instructor / history modals, banners. `crisp:9d-bookings` — what a held class adds, usage bars, More
  menu, usual week, next-class pill. `crisp:9e-stats-membership` — Stats, Membership, the
  ONE neutral rank recipe (9e.5), the panel chrome (Diagnostics) and Membership's settings sections, welcome — and the TAB HERO ("Nothing booked — yet", Sign in, Can't
  reach Psycle), keyed on its host CLASS `.tab-empty` (`#bookingsEmpty`, `#statsEmpty`, `#membershipSignin`), never on
  a host id: scoped by id, Bookings was missed once (tests/suites/9f-one-card.js).
- An id-scoped rule here outranks the older sheets' STATE rules too: the desktop grid on `#tab-bookings
  .mb-period-body` (1,1,0) beat `.mb-period-section.collapsed .mb-period-body { display: none }` (0,3,0), so the fold
  is re-stated beside it. Give any rule that sets `display` on a collapsible part its collapsed twin.
- **One surface** (2026-12-13, P21): a surface on the ground — a Stats or Membership card (`.section-card`), the
  "Book again" card, the usual-week card and its invitation notice — is the surface fill, the card corner (`--radius-card`), ONE padding
  (`--space-7`) and `--shadow-surface`; stacked, they are `--space-stack` apart. A section's TITLE stands on the page
  above its card (the heading role, `role="heading"`); the 13.5 caption is only for a group inside a section. No sunken
  box inside a surface: what it holds sits on it with a hairline between (the cost tracker's group of figures, Most
  booked's rows, Settings' Data and Help rows). The class card
  keeps its own anatomy (9b.7).
- **Three button looks, one label** (2026-12-13, P11): FILLED (`.pill-primary`; `.pill-secondary` is the quiet fill on a
  tint), the QUIET OUTLINE (`.pill-outline`, and a held card's Cancel: `--line-strong`, ≥3:1 on every ground and tint —
  tests/suites/1f-contrast-tokens.js; "Find it" on the "Book again" card) and TEXT (`.pill-quiet`: "Change spot", "View on Psycle",
  the dismissed usual-week invitation's "Save my usual week"; a held seat's underlined "Change" is the same idea in the class ink). The INK ring means
  selected or current (a lit filter, the chosen calendar date); the red ring is the
  late Cancel's alone; `--text-off` is for what is disabled. A look sets colours and lines, never a size or a weight:
  every pill reads `--type-meta` at `--weight-strong`, `.is-lg` the title size. A FILLED primary that cannot be
  pressed (`.pill-primary:disabled`, `.confirm-btn-primary:disabled`; 2026-12-13, P3) goes HOLLOW: no fill, the faint
  `--line` ring, a `--text-dim` label — so it never reads as a quiet outline that works (`--line-strong`) nor as a
  grey fill; a disabled solid red (`.pill-danger.is-solid:disabled`) keeps its own grey fill.
- **Segmented controls** (2026-12-13, P16 option c): a sunken, flat track with the chosen segment RAISED in the
  surface (body ink, `--shadow-soft`) — `.seg`, the date ranges, the Stats switcher. The accent fill and the glow are
  for the chosen day and a primary action only; the phone tab bar's current tab is its plain ink mark and label.
- **Counts are plain numbers** (2026-12-13, P4): a studio, class-type, instructor, day or My Bookings count is the
  number in `--ink-3`, never a chip; the one filled count is the tab badge, hidden on the tab you are on. Dashed means
  a waitlist place and nothing else (an empty day is shape-quiet: no fill, no outline). "Only N left" is the class
  deep ink at the strong weight, not a filled badge (filled = yours).
- **Tokens only**: no hex, no `rgb()`, no px anywhere in the file, and every `var()` must be defined
  (tests/suites/9a-foundation.js) — a missing step is added to css/theme.css `:root`. Keep a `:has()` selector in a rule of its own (iOS 15.4+).
- **Glow = "selected, or yours" — nowhere else**: the chosen day (`.day-pill.active`, the inline calendar's
  `.cal-cell.sel`); your class (the shared card rule); your seat (the picker's SVG seats — an under-fill stroke +
  `drop-shadow`, since SVG takes no box-shadow — and the Booked sheet's seat badge); and the ONE primary action of a
  sheet (`#confirmBookBtn` once enabled). The welcome's illustrations draw the same marks. Each section's suite pins
  its own list.
- **Text on a class tint** is only `--ct-ink`, `--ct-ink-2` (= `--text-muted`) or `--ct-deep` — the three the contrast
  matrix holds for every swatch × intensity; never `--text-dim / -faint / -ghost`.
- It wins a TIE with the older sheets (it is last) but not a higher specificity — see Theming for the light-base trap.
- **A shorthand here can drop a safe-area inset.** The Settings header's `padding` shorthand once replaced the older
  sheet's `padding-top: calc(… + env(safe-area-inset-top))`, and on a phone the title sat under the status bar.
  tests/suites/13-safe-area.js finds every selector + property an older sheet gives an inset and fails if this file sets
  it (or its shorthand) without carrying the inset; a deliberate move to another part is listed in that test.

### Colour Hierarchy
Cloud is the one theme (2026-12-13; agents/architecture/theming.md). Its ladder (the Crisp Colour boards'
cool graphite chrome: ground `#e6e9ee`, surface `#fcfdfe`, sunken `#d9dee6`, hairline `#d3d9e1`):
```
--text-heading  #1b2130     Headings (ink 900)
--text          #1b2130     Body text (ink 900)
--text-muted    #3a4252     Secondary text (ink 700)
--text-dim      #485165     Tertiary text, labels
--text-faint    #515b6e     Subtle text
--text-ghost    #566073     Very subtle (ink 500)
--text-off      #8a93a3     Decorative / disabled only
```
In Cloud, muted → ghost all carry real copy and hold ≥4.5:1 on `--bg`, `--bg-panel` and `--bg-deep`; `--text-off` is for
disabled states only. A live control's outline is `--line-strong` `#6b7486` (≥3:1 on the ground, the surface, the wells
and every class tint; 3.48:1 at its lowest, on the sunken). Cloud has no hue of its own — its `--accent` is the ink (`#1b2130`, white
label): colour means class type. (Graphite, the same system turned over — ground `#12161f`, surface = Cloud's ink 900 —
is retired; its surface and inks live on only in the widgets' night look: Swift `PsycleChrome`, the bridge's
`SNAPSHOT_NEUTRAL_TINT`.)

### Overlays: the z-index ladder, the frames, where the CSS goes
There are no `--z-*` tokens. The ladder, read off the sheets:

| z-index | What |
|---|---|
| 150 | `.next-class-pill` |
| 200 | `.modal-overlay` — the picker, the class sheet's ROOT, the sync prompt |
| 210 | `.class-detail-sheet` (the inner sheet) |
| 250 | `.history-modal`, `.instructor-modal`, `.year-review-modal` |
| 300 | `.settings-overlay` |
| 320 | `.diag-overlay` |
| 998 | `.usual-week-overlay` |
| 999 | `.toast` (at the TOP while a dialog is up: `.toast.is-top`, js/app.js `toast` / `_toastFollowDialogs`) |
| 1000 | `.confirm-overlay`, `.pull-indicator` |
| 1100 | `.booking-confirmation` |
| 9000 | `.onboard-overlay` |

- `_dialogLiveRegion` reads the computed z-index of the `body > *` LAYER, so a new overlay's ROOT needs one. Stay under 998, so toasts and the overlay's own `confirmModal` sit above it.
- **The header steps aside** (2026-12-13, P20; phones, ≤640px, every tab): on the way down a list `body.header-away` slides it up by a negative `margin-top` — its height (`--header-shift`, measured by js/interactions.js section E) LESS the status-bar inset, so that band stays in the header's ground — and gives the scroller the same room back at its foot (`.tab-content::after`). No z-index, no `position: fixed`: nothing is layered over the list, so nothing here joins the ladder. Back on a scroll up of 40px, near the top (56px), on a tab switch and when focus enters it; it goes only after 72px of travel down (2026-12-14: at 24 / 8px it came and went on every flick); it slides on `--transition-spring`; never while an `aria-modal` sheet is up; no motion under Reduce Motion (css/tabs.css). On Discover it carries the Filters bar (discover.md "The Filters bar"). Wider, the document scrolls and the header with it.
- **Frames.** Full screen on a phone: `.settings-overlay` / `.settings-panel` / `.settings-header` / `.settings-body` (css/settings.css); Diagnostics reuses it with `.diag-overlay { z-index: 320 }`. It already has `height: 100dvh`, both safe-area insets (`max(var(--space-7), env(safe-area-inset-*))` on the overlay; at ≤640px the header and body carry `calc(… + env(safe-area-inset-top / -bottom))`, re-stated in css/crisp.css 9e.7) and the pull-to-refresh exemption. The welcome: `.onboard-shell` pads by both insets. `.confirm-overlay` (`confirmModal`, and the usual-week sheet, which can grow to full height) pads by both too: `max(var(--space-6), env(safe-area-inset-*))` in css/styles.css, re-stated in crisp.css 9c §4's `padding` shorthand with `--space-7`. `.modal-overlay` + `.modal` is a CENTRED card (`max-width: 640px; max-height: 90vh`); only `#bikeModal .modal` becomes a bottom sheet.
- **Where a new component's CSS goes.** Layout (position, px sizes, media queries, safe-area insets) → the older sheet that owns the area: css/styles.css, css/features.css or css/settings.css. The look → the matching `crisp:*` section. css/crisp.css may carry `env(safe-area-inset-*)` and a unitless z-index (tokens-only bans hex, `rgb()` and px), but tests/suites/13-safe-area.js only guards insets an OLDER sheet declared: declare the inset there, and re-state it in crisp.css whenever crisp sets `padding` / `padding-block` (or the same property) on that selector — or list the move in the suite's `ALLOWED_MOVES`.
- css/styles.css pins `input, select, textarea { font-size: 16px !important }` below 1024px, to stop iOS focus auto-zoom: a `--type-*` size on a field does not take there. Do not fight it.
