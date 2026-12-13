# My Bookings — the commit and minute tick, the card, the More menu, the next-class pill
Read this when you change `renderMyBookings`, a held class's buttons, the More menu, Find similar's popup or the floating next-class pill. Skip it for the card's shared surface ([class-card.md](class-card.md)) and for cancel logic ([booking.md](booking.md)).

### _commitBookingsHtml and the minute tick

**My Bookings commit + minute tick**: `renderMyBookings` ends in `_commitBookingsHtml(list, html, now)`, which skips the DOM write when the list on screen is already this HTML (state on the node: `_mbKey/_mbFirst/_mbAt`; countdown text is excluded from the key; every rendered button must be untouched or busy, else it rebuilds) — it must stay the LAST statement.

One 60s timer in app.js (`_minuteTick`, stopped while hidden) updates `.mb-countdown[data-start]` and Discover's "Updated" label in place and re-renders My Bookings only when `_bookingsFlipDue` and the list is not in use; neither target may become an aria-live region.

### explore.js setHtml and sync banner, tabs.js getFullHistory memo

explore.js: every section write goes through `setHtml(el, html)`, and the sync banner is DRAWN from `_syncing/_syncLabel` (never a captured button; a silent top-up never paints it busy).

tabs.js `getFullHistory` is memoised on the raw string (and coerced once through `_cleanStoredHistory`) — callers must not mutate the array.

### My Bookings card markup and look

**My Bookings card + More menu (Crisp Colour)**: the card keeps the class names the booking flows, the swipe and the suites read (`.book-btn.booked.mb-primary-btn`, `.booking-action-btn`, `.find-similar-btn`, `.up-seat-chip`, `class="mb-countdown"` + `data-start`, `.my-booking-card` LAST in the class list with `data-id` first) — a flow may rewrite a button's `className`, so css/crisp.css keys the buttons' look on WHERE they sit and on the card's state (`.is-late`, `.is-waitlisted`, `.glow-mine-card`), through the `.pill-btn` recipe's `--pill-fill / --pill-ink / --pill-line`.

Its surface, glow, dashed place and meta line are the shared class card's (see The class card). "Leave waitlist" is the hollow class-colour outline (2026-12-13, P18: no fill, no shadow, a `--ct-base` ring in `--ct-deep` ink — it gives up a place), which shows at every intensity, `off` included, with no rule of its own.

What the card says once (2026-12-13, P18): an upcoming place's status line ("On the waitlist · …", "A spot has opened up…", "Waitlist closed. …") carries its phase, so the dashed `.badge.waitlist` prints only on a place with no line — no `booking.waitlist` record — and in the saved copy (`_savedBookingsHTML`); the countdown chip for tomorrow is the day alone, "Tomorrow" (`getCountdownText`: the class's own time is printed beside it).

A seat's **Change** (P19 option c) is a word on the seat-chip line, after the chips and before the countdown ("Spot 7 · Change"): `.mb-change-btn`, a `.booking-action-btn` named "Change spot", its "·" an aria-hidden `.mb-change-sep`; it is there while cancelling is free (`_mbActionPlan`'s `change`) and opens the swap picker (`changeSpot` → `executeSpotSwap`, whose confirm is what spends). `SWIPE_IGNORE_SELECTOR` (js/interactions.js) names it, so a touch on it never starts a swipe-to-cancel.

The primary Cancel is the QUIET OUTLINE (2026-12-13, P11: the surface, the ink label, a `--line-strong` ring); inside the late-cancel window (`.is-late`) its ring and label are `--danger`. The heading's count (`#upcomingCount`, "4 + 1 waitlist") is a plain number in `--ink-3` beside "My Bookings"; its "· " is drawn by `::before` (the saved copy and the offline paths read the element's text), and the tab bar hides its own badge while you are on the tab (P4). Held cards and day groups are `--space-stack` apart.

### pure:bookings-crisp decisions

Decisions are `pure:bookings-crisp` (nested inside a third `pure:bookings-card` region, so suites that load either get them; it must stay ABOVE `renderMyBookings` — nothing may sit between that function and `pure:render-perf`): `_mbShortDay` ("Thu 24", off the digits), `_mbActionPlan` (`{ primary, secondary, change, inline, more }`: the primary on the action row and, on a place, ONE companion; a seat's `change` — true while cancelling is free and a seat is held — is drawn by the seat chips, never on the row; Add spot · Find similar · Map · Share behind More; nothing that spends or gives up a seat is ever in the menu; a lone overflow action goes on the card instead of a one-item menu), `_mbMoreName`, `_mbMoreKeyStep`, `_mbUsageModel` / `_mbUsageHtml` (a 27.5–31.5 day period is a "month", 6.5–7.5 a "week", anything else a "period"; ≤16 classes = one segment each), `_mbSpotsHeld` (what a held class uses of the plan: one booking PER SPOT — two bikes are 2, a studio with no spot map counts its records, a waitlist place 0; the rule of `_templateSeatsHeld`).

### Plan usage this period and next

THIS period's number is Psycle's own `bookings_made`; /profile says nothing about the NEXT period, so `renderMyBookings` adds up `_mbSpotsHeld` over the classes from `period_end` on (`inNextPeriod`, the one test behind both the split and the buckets) — counting classes there read "15 of 30 next month" over fifteen two-spot classes, a full month.

### The More menu

The More menu is a DISCLOSURE, not an ARIA menu (a few plain buttons), at every width — at ≥1024px it was a fourth row of buttons on every card until 2026-12-13 (P24); the desktop block in css/crisp.css now only lays the cards out in columns: `toggleBookingMore(btn)` flips `aria-expanded` — the ONLY thing the stylesheet shows the menu off — and sets `data-more-open` on the card (it rides over the next card); no class and no label changes, so `_commitBookingsHtml`'s "every button as we left it" check holds with a menu open.

Focus moves to the first enabled item; Escape hands it back; arrows / Home / End step; a tap elsewhere on a card closes it and does nothing else; focus leaving closes it.

One capture-phase click listener closes the menu BEFORE the chosen item's handler runs — except "Add spot" (`data-more-keep`: `bookClass` shows its "…" on that button, and the picker taking focus closes the menu).

`_bookingsListBusy` and `_bookingsRepaintSafe` treat an open menu like the Similar popup.

The web footer's **Add to calendar** is the same kind of disclosure through the same code (js/calendar.js `renderCalendarActions`, 2026-12-13 P24): `.cal-menu-btn` (`aria-expanded` / `aria-controls="calExportMenu"`, `onclick` → `toggleBookingMore(this)`; no card, so no `data-more-open`) over `.cal-menu`, a labelled group of the three exports (Calendar app → `openICSInCalendar`, Google Calendar → `addToGoogleCalendar`, Download .ics → `downloadICS`) that opens UPWARD (the row ends the list); an open one holds the repaints off too (`.cal-menu-btn[aria-expanded="true"]`). In the apps the row is still the one "Calendar sync settings".

The More button is a quiet icon button (2026-12-13, with the header's P5 look): a bare glyph in the card's ink at rest, and while its menu is open a hairline ring drawn by `::before` inside its fingertip box — never a filled disc. (Handheld's hairline rings on the open menu and the Find similar popup went with Handheld.)

`.mb-more` comes LAST in the card's markup (pinned to the corner by CSS) so the card's own actions are reached first, and is a `.booking-actions` block so a touch on it never starts a swipe.

### Find similar popup

`findSimilar` hangs its popup off the card's `.mb-actions` row (its own button may sit in a closed menu); the popup is a labelled group (`role="group"`, "Find similar") that TAKES focus on its first option — it lands before the More button in the markup, so Tab used to skip it — Escape closes it, and focus then goes to the card's visible trigger (the More button; Similar itself only where it sits on the card, a place with no map); "Same class next week" hands focus back the same way before it searches.

### Focus back from Add spot

**Focus back from "Add spot"**: by the time the picker (or the last-seat / no-layout confirm) closes, the menu that holds "Add spot" has closed too (`display: none`), so `focus()` on the opener is a no-op; `_visibleOpener(el)` (`pure:sheets`, beside `confirmModal`) answers the menu's own More button instead, and both `_syncOverlayStack` and `confirmModal` restore through it. (It also stands in for a disabled opener inside a class card, Book mid-booking: that card's `.cc-name`.)

### Next-class pill: updatePill, hidden and emptied

The next-class pill (settings.js `updatePill`) carries the class tile + seat badge. It is NOT drawn on My Bookings (2026-12-13, P1): the first card there is the same class, and its tap opens the tab already open. `_pillOnBookings` (`#tab-bookings.active`) hides it the way "no class" does (`.hidden`, `_pillA11y(null)`: aria-hidden, no `body.has-next-pill`) but keeps its words, written fresh, so another tab shows it again with nothing to empty; `switchTab` asks again through `window.refreshNextClassPill` once the panels have changed (a switch by hash or by code is no tap it hears). Its countdown is rounded ONCE on the total, through app.js's `_hoursMinsLeft` (the same arithmetic inline when app.js is absent), as the card's countdown chip under it is: "2h 15m", "2h" (never "2h 0m"), "45m", "1d 3h", and never "0m" (the last half minute reads "1m"). With no next class it is `.hidden` (a fade — it stays in the page), and a hidden pill is emptied: at once on `auth:changed` (it held the previous member's class), otherwise on the `updatePill` pass after the one that hid it (the 30 s tick at the latest), so the words are never seen to go.

### Next-class pill scroll tuck

It steps aside while a list is read: `_pillScrollStep` (`pure:pill-scroll`) tucks it (`.is-tucked`: faded, slid down, `pointer-events: none` — a tap reaches the card under it) after 24px of travel DOWN, and brings it back after 8px UP, within 24px of the top or of the END of the list, and never changes it while a dialog is up (`_pillDialogUp` reads inline `display` off `[aria-modal]` ancestors — no layout).

ONE capture-phase passive `scroll` listener, installed with the pill, counts only `.tab-content` (≤640px) or the document; one rAF per frame, one class write.

Tucked it is still the same button — role, tabindex and name are `_pillA11y`'s alone — and focus un-tucks it (`_pillUntuck`, plus a `:focus-visible` rule as the net); reduced motion drops the slide and the fade.

### Next-class pill never covers Book

**At rest it never sits on a Book button either**: on a phone the top of a Discover day put the fourth card's Book under the pill's seat badge, and a tap there opened My Bookings (handing the tap on was rejected — the badge is what is drawn there, and a tap on it would have started a booking).

Where the scroll always shows it (`dir` 0: the top, the end, a short list) it also stands aside while Discover's Filters panel is OPEN below 1024px (`_pillOverFilters`: `#controlsPanel` without `.filters-collapsed`, `innerWidth <= 1023`, Discover on screen — it rested on the Instructor row), and otherwise `_pillRestCheck` measures the pill's resting box (`_pillBox`: layout size about the used `left` / `top`, so a tucked or hovered pill measures the same) against every enabled `.book-btn`, and while a button really OVERLAPS it, by more than `PILL_OVERLAP_MIN` (8px) on both axes (`_pillCoversBook`, `pure:pill-rest`; a centre-only test left up to half a button under the pill, and a sliver of an edge is left alone), it is drawn tucked — `_pillDraw`: scroll-tucked OR at rest on a button.

### Next-class pill rest timing

The look is never taken in a scroll frame: the frame, a render (one `MutationObserver` on `body` → `_pillRendered`), a click, `animationend`, `resize` and the pill's `blur` all re-arm ONE 150ms timer (`_pillRestQueue`), and `updatePill` looks at once when it shows the pill (so it is never painted first) — every 30s, the net under the triggers.

Standing aside is believed at once; coming BACK takes two clear looks 400ms apart (`_pillRestStep`; a render starts the count over) because cards and tab panels slide 8px into place and a look mid-slide blinked the pill on top of the button; arriving at the top / the end from a scroll-tuck it waits for the ONE look that follows.

A scroll UP that calls it back (`_pillCalledBack`) keeps it whatever it lands on, and a pill under keyboard focus (`:focus-visible`; any focus where the engine lacks it) is never asked to stand aside.

### Last card clear of the pill

Nothing to keep clear any more: the pill is not drawn on My Bookings (above), so the tab's old "ends a pill higher" padding went with it (tests/suites/9d-bookings.js holds that no `#tab-bookings` rule hangs off `has-next-pill`). Above 640px css/settings.css still pads every panel while it shows — on My Bookings it never does.

### A toast while a dialog is up

`toast()` adds `.is-top` while an aria-modal dialog is on screen (`_aModalDialogUp`: rendered and not `_psycleClosing`, the test `_dialogLiveRegion` uses), and `_toastFollowDialogs` — run by the overlay observer after `_syncOverlayStack` — moves a toast already showing up with a dialog that opens over it and back down when the last one closes (2026-12-13, P1: at the foot it lay on the sheet's Book / spend button). css/styles.css `.toast.is-top`: below the safe-area inset (the status bar, the Dynamic Island), its foot released, dropping in from above.
