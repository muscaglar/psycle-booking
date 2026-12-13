# Class-type colours — the palette, the three intensities, `PsycleClassColours`, the member's control
Read this when you touch a swatch, an intensity, `data-ct`, a pictogram or Membership → Class colours. Skip it otherwise.

**Class-type colours (Crisp Colour)**: colour means CLASS TYPE and nothing else.

### Palette and the three intensities
The eight categories of `CATEGORY_MAP` (js/app.js; keys lower-cased: ride, strength, yoga, hiit, pilates, lagree, barre, other) each wear one swatch of ONE curated palette in js/theme.js (`pure:class-colours`: cobalt, sky, teal, jade, moss, sun, ember, rose, orchid, violet, slate — every swatch ships precomputed `tintSoft / tintBold / base / deep / ring / drop` for light AND dark bases; no colour maths at runtime, no `color-mix()` / `oklch()`), at one of three intensities — `off` (**default** since 2026-12-13, P22 option c — `CLASS_COLOUR_DEFAULT_INTENSITY`: cards stay the neutral surface; colour only in the pictogram tile and small marks), `soft` (the default until then: a card tint half-way between the boards' tint and the surface, and a calm tile) and `bold` (the boards as drawn).

The default reaches only a member with nothing stored: every stored `psycle_class_colours` value carries its intensity (`_ccMerge`, `_ccStorable` fill it in), so a member who changed a swatch or the intensity before 2026-12-13 keeps the `soft` saved with it, and an explicit choice is never overridden. `off` and `soft` write the same `--ct-<key>-*` values (`_ccPlan`); only css/crisp.css's `html[data-ct-intensity="off"]` rules make the card the surface, so css/theme.css's default-map block is the same at either. With no `data-ct-intensity` attribute the rules paint soft, but `apply()` writes it before any class is drawn. The widgets and the Live Activity follow the setting through the snapshot: `_snapClassColourFields` sends `ctIntensity` and, at `off`, the neutral tint (`SNAPSHOT_NEUTRAL_TINT`), falling back to `DEFAULT_INTENSITY` for an unknown value.

### The PsycleClassColours API
`window.PsycleClassColours = { PALETTE, DEFAULTS, KEYS, INTENSITIES, DEFAULT_INTENSITY, get(), set(partial), reset(opts), apply(), clean(value), resolve(key) }`: `apply()` writes `--ct-<key>-*` + `--ct-on-base` inline on `<html>` and `html[data-ct-intensity]`, runs from `_applyTheme` (so when the deferred js/theme.js first runs — NOT at first paint: the `themeBoot` script sets the theme only; nothing in the static markup is class-coloured any more: the header's `.brand-mark` is the app icon's two engraved halves in the theme's two inks, `--text-heading` over `--text-ghost`, right from the first paint), skips the DOM when nothing changed, and emits `classcolours:changed`; `resolve(key)` reads the literal colours back for a canvas.

### Stylesheet defaults and the dark side
css/theme.css ENDS with the same values for the default map as plain CSS, on Cloud's light base (tests hold the two together).

The app wears the palette's `light` side only (Cloud is the one theme since 2026-12-13; the mono ladder of Terminal and Handheld went with them). Every swatch keeps its `dark` side because the iPhone and Android widgets read it at night, through the snapshot (`_snapClassColourFields`, native-bridge.js); 9a-foundation.js holds it against the widgets' own night surface and inks (Swift `PsycleChrome`).

### Components and data-ct
Components get their type as `data-ct` (`classTypeKey(typeName)`) and read ONLY `--ct-tint / -wash / -base / -deep / -ring / -drop`, `--ct-card`, `--ct-tile`, `--ct-tile-ink`, `--ct-ink`, `--ct-ink-2` from css/crisp.css's one mapping block; `CATEGORY_MAP[i].color` survives only as a getter (the base colour in effect) for older call sites.

### Pictograms and the contrast test
Pictograms: `classPictogram(key, size)` (`pure:class-type` — eight stroke marks, `currentColor`, aria-hidden, never an emoji).

tests/suites/9a-foundation.js checks every swatch × role × base against the ink it carries: the light side against Cloud, the dark side against the widgets' night inks.

### The Class colours control
The member's control is Membership → Appearance → **Class colours** (js/tabs.js `renderClassColours`, `pure:class-colour-control`): a live preview built from the real class component, an Off · Soft · Bold radio group, then ONE disclosure, "Colour per class type" (`.cc-rows-toggle`, `aria-controls="ccRowsFold"`; closed at every launch, held in memory only as `_ccFoldOpen` — 2026-12-13, P13), over the rest: one disclosure row per class type (pictogram tile, name, the chosen swatch's name + dot) that opens that type's swatches as a radio group (arrows move AND choose; the chosen one carries a tick and a ring; ONE row open at a time, so only eleven swatches are ever in the DOM), and Reset colours. `renderClassColours` opens the fold whenever focus is put back on a row, a swatch or Reset; folding it closes any open row. Its parts are named in the control's family (`.cc-rows-*`), apart from the class card's `.cc-*` (learnings D6).

It keeps no copy of the choices: everything goes through `PsycleClassColours.set()` / `reset()`, and it repaints on `classcolours:changed`.

### The heatmap stays neutral
The heatmap is deliberately NEUTRAL — colour keeps one meaning.
