# Class-type colours — the palette, the one intensity, `PsycleClassColours`
Read this when you touch a swatch, the intensity, `data-ct` or a pictogram. Skip it otherwise.

**Class-type colours (Crisp Colour)**: colour means CLASS TYPE and nothing else.

### Palette and the one intensity
The eight categories of `CATEGORY_MAP` (js/app.js; keys lower-cased: ride, strength, yoga, hiit, pilates, lagree, barre, other) each wear ONE fixed swatch (`CLASS_COLOUR_DEFAULTS`) of ONE curated palette in js/theme.js (`pure:class-colours`: cobalt, sky, teal, jade, moss, sun, ember, rose, orchid, violet, slate — every swatch ships precomputed `tintSoft / tintBold / base / deep / ring / drop` for light AND dark bases; no colour maths at runtime, no `color-mix()` / `oklch()`), at ONE intensity, `off` (`CLASS_COLOUR_DEFAULT_INTENSITY`): cards stay the neutral surface; colour only in the pictogram tile and small marks.

Fixed since 2026-12-14 (the owner: "Class Colours will be set to "Off" by default and not customisable. And colour per class not customisable."): there is no control, nothing is stored — `_ccState()` is the one state — and the `psycle_class_colours` a member saved before then is removed at launch (it is out of the bridge's `SYNC_KEYS`, so no purge can bring it back; an older settings file's is not read). Until then it was a member's choice: Off / Soft / Bold and a swatch per type. What is left of that: css/crisp.css still carries the `soft` / `bold` card rules (only `html[data-ct-intensity="off"]` can match now), `_ccPlan` still answers for any intensity, the palette keeps swatches no default uses (sky, moss, rose), and the bridge's `_snapClassColourFields` still reads whatever state the engine hands it — a dead-CSS sweep (playbooks P16) is a backlog item, not done.

`off` and `soft` write the same `--ct-<key>-*` values (`_ccPlan`); only css/crisp.css's `html[data-ct-intensity="off"]` rules make the card the surface, so css/theme.css's default-map block is the same at either. With no `data-ct-intensity` attribute the rules paint soft, but `apply()` writes it before any class is drawn. The widgets and the Live Activity follow through the snapshot: `_snapClassColourFields` sends `ctIntensity` and, at `off`, the neutral tint (`SNAPSHOT_NEUTRAL_TINT`).

### The PsycleClassColours API
`window.PsycleClassColours = { PALETTE, DEFAULTS, KEYS, DEFAULT_INTENSITY, get(), apply(), resolve(key) }` (`get()` → the defaults at `off`; no `set`, `reset` or `clean` since 2026-12-14): `apply()` writes `--ct-<key>-*` + `--ct-on-base` inline on `<html>` and `html[data-ct-intensity]`, runs from `_applyTheme` (so when the deferred js/theme.js first runs — NOT at first paint: the `themeBoot` script sets the theme only; nothing in the static markup is class-coloured any more: the header's `.brand-mark` is the app icon's two engraved halves in the theme's two inks, `--text-heading` over `--text-ghost`, right from the first paint), skips the DOM when nothing changed, and emits `classcolours:changed`; `resolve(key)` reads the literal colours back for a canvas.

### Stylesheet defaults and the dark side
css/theme.css ENDS with the same values for the default map as plain CSS, on Cloud's light base (tests hold the two together).

The app wears the palette's `light` side only (Cloud is the one theme since 2026-12-13; the mono ladder of Terminal and Handheld went with them). Every swatch keeps its `dark` side because the iPhone and Android widgets read it at night, through the snapshot (`_snapClassColourFields`, native-bridge.js); 9a-foundation.js holds it against the widgets' own night surface and inks (Swift `PsycleChrome`).

### Components and data-ct
Components get their type as `data-ct` (`classTypeKey(typeName)`) and read ONLY `--ct-tint / -wash / -base / -deep / -ring / -drop`, `--ct-card`, `--ct-tile`, `--ct-tile-ink`, `--ct-ink`, `--ct-ink-2` from css/crisp.css's one mapping block; `CATEGORY_MAP[i].color` survives only as a getter (the base colour in effect) for older call sites.

### Pictograms and the contrast test
Pictograms: `classPictogram(key, size)` (`pure:class-type` — eight stroke marks, `currentColor`, aria-hidden, never an emoji).

tests/suites/9a-foundation.js checks every swatch × role × base against the ink it carries: the light side against Cloud, the dark side against the widgets' night inks.

### No control
There is no Class colours control (2026-12-14; it was Membership → Appearance, and Appearance held nothing else, so the section went with it). `.cc-` now names only the class CARD's parts (9b.7).

### The heatmap stays neutral
The heatmap is deliberately NEUTRAL — colour keeps one meaning.
