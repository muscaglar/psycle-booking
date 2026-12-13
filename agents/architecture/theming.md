# Theming — one theme (Cloud), resolution, first paint, retired themes, the light-base trap
Read this when you change Cloud's tokens, retire or bring back a theme, touch `themeBoot`, or a css/crisp.css rule "does not take" on Cloud. Skip it when no colour or theme is involved.

### Theming
- **The app wears one theme, Cloud** (the owner's call, 2026-12-13: "get rid of all themes except for Cloud").
  There is no dark mode and no theme choice: no picker in Membership, no sun / moon in the header, and the phone's
  light / dark setting is never followed — not by js/theme.js, not by either `themeBoot` script.
- `:root` holds the scales plus a legacy dark colour set that only acts as a fallback. Cloud is a
  `[data-theme="cloud"]` token block; `<html data-theme="cloud">` is in the markup. Its component fixes are written
  `[data-theme="cloud"] .x` — the same one class of specificity as the `:is([data-theme="light"], [data-theme="cloud"])`
  list they replaced. **That prefix is worth one class of specificity — and Cloud is the only theme.**
  A plain selector in css/crisp.css (linked last) wins a TIE against the older sheets, but loses to one of these: four
  such rules outranked the Crisp look (booked and past My Bookings cards lost their tint).
  When a Crisp rule "does not take", look here first; delete the old rule if it is dead, or match its
  specificity. tests/suites/9f-one-card.js guards the class card's root against it.
- Registry: `APP_THEMES` in `js/theme.js` — one entry, `{ id: 'cloud', name: 'Cloud', base: 'light', bg, accent }`.
  It stays a registry so the first-paint scripts, the settings import and the native bridge keep reading one list
  (the bridge takes the status-bar glyph style from `base` and, on Android, the bar's colour from `bg`).
- **Retired themes**: Linen and Synthwave (September 2026), Graphite, Terminal, Handheld (id `gameboy`) and Blueprint
  (2026-12-13) are gone — no token block, no selector in any stylesheet, no picker. Their ids live on in ONE place,
  `RETIRED_THEMES` (js/theme.js, `pure:theme-retired`, `_currentThemeId`), which maps all six to `'cloud'`: a retired
  id that is saved, deep-linked (`?theme=graphite`) or named by a settings backup reads as Cloud.
  `_savedThemeId` rewrites the stored value once (and, in the iOS app, says it again after the Preferences restore so
  the mirror follows); both `themeBoot` scripts carry the same map as `RETIRED`; `_planSettingsImport` gets it as
  `opts.retiredThemes`. privacy.html and support.html carry login.html's `themeBoot`, statement for statement.
  tests/suites/10b-themes.js holds the copies together and holds every stylesheet, module and page to Cloud alone.
- Resolution (`_resolveTheme`): a saved `psycle_theme` that is a registry id wins (a retired id counts as Cloud);
  anything else — nothing saved, a legacy `"dark"` / `"light"`, an unknown id — is `DEFAULT_THEME` (`'cloud'`).
  Nothing emits `theme:changed` any more: no theme can change while the app runs.
- First paint: the inline `themeBoot` script in psycle-finder.html and login.html applies the same rule before any
  CSS paints and sets the `theme-color` meta. Its id → bg map mirrors `APP_THEMES` (tests compare the two); theme.js
  runs afterwards and has the last word. In the iOS app the bridge sets the status-bar glyph style from the theme base.
- **What still has a dark side — natively.** The class-colour palette keeps its `dark` values because the iPhone and
  Android widgets read them at night (the snapshot carries both sides; `SNAPSHOT_NEUTRAL_TINT.dark` and Swift's
  `surfaceDark` / `inkOnDark` / `ink2OnDark` are the retired Graphite surface and inks — 9a-foundation.js holds the
  dark palette against them). The native launch colours still follow the system: Android's `values-night/` ground is
  Graphite's `#12161f`, the iPhone's launch screen and pre-paint web view are the system background colour. Each is a native
  change, the owner's call (agents/backlog.md); 19-android-project.js and 4f-cleanup-pwa.js pin today's values.
- To bring back a theme: a new `[data-theme="id"]` block in css/theme.css + one entry in APP_THEMES + the id → bg pair
  in both `themeBoot` scripts (and privacy.html / support.html), remove its id from `RETIRED_THEMES` and both `RETIRED`
  maps, and give the member a way to choose it. 10b-themes.js says Cloud alone today: it changes with it.

**js/theme.js section A is evaluated whole by two suites** (10b-themes.js, 9a-foundation.js) against a fake page with almost nothing on it — what code added between `// ── A. Themes` and `// ── B. Skeleton Loading Cards` must survive: agents/learnings.md B7.
