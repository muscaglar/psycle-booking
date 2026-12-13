'use strict';
// Wave 10b — the themes. Cloud is the ONE theme (the owner's call, 2026-12-13).
//
//   1. Graphite, Terminal, Handheld (id gameboy) and Blueprint are GONE, as
//      Linen and Synthwave were in September 2026: no registry entry, no token
//      block, no selector in any stylesheet, no first-paint entry, no picker.
//      Their ids still mean something where a member left them — a saved
//      psycle_theme, a ?theme= link, a settings backup — and read as Cloud,
//      the stored value rewritten once.
//   2. There is no dark mode: the phone's light / dark setting is never
//      followed, by theme.js or by any first-paint script.
//   3. The header is the wordmark: no sun / moon toggle, no initials avatar.
//   4. The favourite star reads --fav, set in Cloud's block, >= 3:1 as a graphic.
//
// DOM-free: the real pure block, the real theme.js sections A–A2 against a fake
// page, the real first-paint scripts, the real import planner, and the shipped
// CSS read as text.
module.exports = async function (t) {
  const { ok, eq } = t;
  const themeJs = t.readSource('js/theme.js');
  const settingsJs = t.readSource('js/settings.js');
  const tabsJs = t.readSource('js/tabs.js');
  const themeCss = t.readSource('css/theme.css');
  const finder = t.readSource('psycle-finder.html');
  const login = t.readSource('login.html');
  const noComments = (css) => css.replace(/\/\*[\s\S]*?\*\//g, '');
  const CSS_FILES = t.fs.readdirSync(t.path.join(t.REPO_ROOT, 'css')).filter((f) => /\.css$/.test(f)).sort();
  const JS_FILES = t.fs.readdirSync(t.JS_DIR).filter((f) => /\.js$/.test(f)).sort();
  const RETIRED = { linen: 'cloud', synthwave: 'cloud', graphite: 'cloud', terminal: 'cloud', gameboy: 'cloud', blueprint: 'cloud' };
  const OLD_IDS = Object.keys(RETIRED);

  const registry = [];
  themeJs.replace(/\{\s*id:\s*'([a-z]+)',\s*name:\s*'([^']+)',\s*base:\s*'(light|dark)',\s*bg:\s*'(#[0-9a-f]{6})'([^}]*)\}/g,
    (m, id, name, base, bg, rest) => { registry.push({ id, name, base, bg, mono: /mono:\s*true/.test(rest) }); return m; });
  const ids = registry.map((x) => x.id);
  const byId = (id) => registry.filter((x) => x.id === id)[0];

  // ── 1. The registry ──────────────────────────────────────────────────────
  t.section('10b themes: one theme — Cloud; the other four retired with Linen and Synthwave');
  eq(registry.map((x) => [x.id, x.name, x.base, x.bg]), [['cloud', 'Cloud', 'light', '#e6e9ee']], 'APP_THEMES = Cloud alone, light, on its #e6e9ee ground');
  eq(registry.filter((x) => x.mono).length, 0, 'no mono theme is left (the `mono` flag has no reader)');
  ok(/const DEFAULT_THEME = 'cloud';/.test(themeJs), 'Cloud is the default');

  // ── 2. The retired map (pure) ────────────────────────────────────────────
  t.section('10b themes: every retired id reads as Cloud (pure:theme-retired)');
  {
    const pure = t.loadPure('js/theme.js', 'theme-retired');
    eq(JSON.parse(JSON.stringify(pure.RETIRED_THEMES)), RETIRED, 'RETIRED_THEMES = Linen, Synthwave, Graphite, Terminal, Handheld (gameboy) and Blueprint → cloud');
    eq(OLD_IDS.map(pure._currentThemeId), OLD_IDS.map(() => 'cloud'), 'each of the six reads as Cloud');
    OLD_IDS.forEach((old) => ok(ids.indexOf(old) === -1, old + ' is not a registry id any more'));
    eq(ids.map(pure._currentThemeId), ids, 'the current id passes through unchanged');
    eq([pure._currentThemeId('dark'), pure._currentThemeId('light'), pure._currentThemeId(''), pure._currentThemeId('GRAPHITE'), pure._currentThemeId(' terminal')], ['dark', 'light', '', 'GRAPHITE', ' terminal'],
      'legacy "dark" / "light", an empty value and near-misses are left alone (they are no theme: the default applies)');
    eq([pure._currentThemeId(null), pure._currentThemeId(undefined), pure._currentThemeId(7)], [null, undefined, 7], 'a non-string comes back as it was — never a throw');
    eq(['constructor', '__proto__', 'toString', 'hasOwnProperty'].map(pure._currentThemeId), ['constructor', '__proto__', 'toString', 'hasOwnProperty'],
      'only an OWN key of the map counts (an id is untrusted text)');
    ok(/window\.RETIRED_THEMES = RETIRED_THEMES;/.test(themeJs), 'the map is exposed once, for the settings import');
  }

  // ── 3. theme.js against a fake page ──────────────────────────────────────
  const from = themeJs.indexOf('// ── A. Themes'), to = themeJs.indexOf('// ── B. Skeleton Loading Cards');
  t.section('10b themes: Cloud at every launch — a retired id migrated and rewritten once, the system scheme never asked');
  {
    ok(from !== -1 && to > from, 'theme.js sections A–A2 found');
    const boot = (opts) => {
      opts = opts || {};
      const store = Object.assign({}, opts.store || {});
      const log = { sets: [], listeners: [], events: [], asked: 0 };
      const attrs = { 'data-theme': 'cloud' };
      const meta = { content: '#e6e9ee', setAttribute(k, v) { if (k === 'content') this.content = v; } };
      const style = { setProperty() {}, removeProperty() {} };
      const localStorage = {
        getItem: (k) => (k in store ? store[k] : null),
        setItem: (k, v) => { if (opts.readOnly) throw new Error('SecurityError'); log.sets.push([k, String(v)]); store[k] = String(v); },
        removeItem: (k) => { delete store[k]; },
      };
      const window = { matchMedia: (q) => { log.asked++; return { matches: /dark/.test(q) ? !!opts.systemDark : !opts.systemDark, addEventListener: (n, fn) => log.listeners.push(fn) }; } };
      const ctx = t.vm.createContext({
        window, localStorage, console, JSON, Object, String, Array, Promise,
        document: { documentElement: { style, getAttribute: (k) => (k in attrs ? attrs[k] : null), setAttribute: (k, v) => { attrs[k] = String(v); } },
          querySelector: (sel) => (sel === 'meta[name="theme-color"]' ? meta : null), getElementById: () => null, createElement: () => ({}) },
        PsycleEvents: { emit: (name, v) => log.events.push([name, v]) }, getComputedStyle: () => ({ getPropertyValue: () => '' }),
        haptic() {}, URLSearchParams, location: { search: opts.search || '' },
      });
      t.vm.runInContext(themeJs.slice(from, to), ctx, { filename: 'js/theme.js[A–A2]' });
      t.vm.runInContext('initTheme()', ctx);
      return { window, ctx, store, attrs, meta, log };
    };
    const themeSets = (w) => w.log.sets.filter((s) => s[0] === 'psycle_theme').map((s) => s[1]);

    OLD_IDS.forEach((old) => {
      const w = boot({ store: { psycle_theme: old }, systemDark: true });
      eq([w.attrs['data-theme'], w.meta.content, w.store.psycle_theme, themeSets(w)], ['cloud', byId('cloud').bg, 'cloud', ['cloud']],
        'saved "' + old + '" on a DARK-mode phone → Cloud, Cloud\'s status-area colour, the stored value rewritten exactly once');
    });
    let w = boot({ store: { psycle_theme: 'graphite' } });
    t.vm.runInContext('_resolveTheme(); _resolveTheme();', w.ctx);
    eq(themeSets(w).length, 1, '…and resolving again writes nothing more');

    w = boot({ store: {}, systemDark: true });
    eq([w.attrs['data-theme'], 'psycle_theme' in w.store, w.log.asked, w.log.listeners.length], ['cloud', false, 0, 0],
      'nothing saved on a DARK-mode phone → Cloud, nothing saved, and the system scheme is neither asked nor listened to');
    w = boot({ store: { psycle_theme: 'dark' }, systemDark: true });
    eq([w.attrs['data-theme'], w.store.psycle_theme], ['cloud', 'dark'], 'a legacy "dark" → Cloud (it is no theme), and it is not rewritten');
    w = boot({ store: { psycle_theme: 'cloud' }, systemDark: true });
    eq([w.attrs['data-theme'], themeSets(w)], ['cloud', []], 'saved "cloud": worn as is, nothing written');

    w = boot({ store: {}, search: '?theme=graphite' });
    eq([w.attrs['data-theme'], w.store.psycle_theme], ['cloud', 'cloud'], '?theme=graphite opens — and saves — Cloud');
    w = boot({ store: {}, search: '?theme=vaporwave' });
    eq([w.attrs['data-theme'], themeSets(w)], ['cloud', []], 'an unknown ?theme= is ignored');

    let threw = false;
    try { w = boot({ store: { psycle_theme: 'terminal' }, readOnly: true }); } catch (e) { threw = true; }
    eq([threw, w.attrs['data-theme'], w.store.psycle_theme], [false, 'cloud', 'terminal'], 'storage that refuses the rewrite: no throw, and the member still gets Cloud');
    eq(w.log.events.filter((e) => e[0] === 'theme:changed'), [], 'nothing announces a theme change: there is nothing to change to');

    ['setAppTheme', 'getAppTheme', 'toggleTheme'].forEach((name) => eq(typeof w.window[name] + '/' + t.vm.runInContext('typeof ' + name, w.ctx), 'undefined/undefined', name + ' is gone (it had no caller left)'));
    ok(!/matchMedia|prefers-color-scheme/.test(themeJs.slice(from, to)), 'section A never reads the system colour scheme');
  }

  t.section('10b themes: iOS — the Preferences mirror follows the rewrite');
  {
    // native-bridge.js (the LAST script) patches localStorage.setItem to mirror
    // SYNC_KEYS. theme.js rewrites a retired id before that patch exists, so
    // the mirror would keep the old id and hand it back after a storage purge.
    const run = async (store, afterLaunch) => {
      const mirrored = [];
      const attrs = { 'data-theme': 'cloud' };
      const localStorage = { getItem: (k) => (k in store ? store[k] : null), setItem: (k, v) => { store[k] = String(v); }, removeItem: (k) => { delete store[k]; } };
      let settle = null;
      const window = { matchMedia: () => ({ matches: true, addEventListener() {} }), _psycleNativeRestoreReady: new Promise((r) => { settle = r; }) };
      const ctx = t.vm.createContext({
        window, localStorage, console, JSON, Object, String, Array, Promise,
        document: { documentElement: { style: { setProperty() {}, removeProperty() {} }, getAttribute: (k) => (k in attrs ? attrs[k] : null), setAttribute: (k, v) => { attrs[k] = String(v); } },
          querySelector: () => null, getElementById: () => null },
        PsycleEvents: { emit() {} }, getComputedStyle: () => ({ getPropertyValue: () => '' }), haptic() {}, URLSearchParams, location: { search: '' },
      });
      t.vm.runInContext(themeJs.slice(from, to), ctx, { filename: 'js/theme.js[A–A2]' });
      t.vm.runInContext('initTheme()', ctx);
      const atLaunch = attrs['data-theme'];
      // …the bridge loads: from here on a write is mirrored.
      const raw = localStorage.setItem;
      localStorage.setItem = (k, v) => { raw(k, v); mirrored.push([k, String(v)]); };
      if (afterLaunch) afterLaunch(store);
      settle();
      await new Promise((r) => setTimeout(r, 0));
      return { atLaunch, attr: attrs['data-theme'], store, mirrored: mirrored.filter((m) => m[0] === 'psycle_theme').map((m) => m[1]) };
    };
    const a = await run({ psycle_theme: 'graphite' });
    eq([a.atLaunch, a.store.psycle_theme, a.mirrored], ['cloud', 'cloud', ['cloud']], 'a launch that rewrote "graphite" says "cloud" again once the bridge mirrors writes');
    const b = await run({ psycle_theme: 'cloud' });
    eq([b.attr, b.mirrored], ['cloud', []], 'an ordinary launch writes nothing after the handshake');
    // A purge: localStorage empty at launch, the restore brings the OLD id back.
    const c = await run({}, (store) => { store.psycle_theme = 'blueprint'; });
    eq([c.atLaunch, c.attr, c.store.psycle_theme, c.mirrored], ['cloud', 'cloud', 'cloud', ['cloud']],
      'after a purge the restored "blueprint" is rewritten through the patched setter — the mirror is corrected there and then');
  }

  // ── 4. First paint ─────────────────────────────────────────────────────
  t.section('10b themes: both first-paint scripts carry Cloud alone and the same retired map');
  {
    const bootOf = (html) => (/<script id="themeBoot">([\s\S]*?)<\/script>/.exec(html) || [])[1] || '';
    const mapOf = (src, name) => {
      const out = {};
      ((new RegExp('var ' + name + ' = \\{([^}]*)\\}').exec(src) || [])[1] || '').replace(/([a-z]+):\s*'([^']+)'/g, (m, k, v) => { out[k] = v; return m; });
      return out;
    };
    [['psycle-finder.html', finder], ['login.html', login]].forEach((pg) => {
      const src = bootOf(pg[1]);
      const bg = {};
      registry.forEach((x) => { bg[x.id] = x.bg; });
      eq(mapOf(src, 'BG'), bg, pg[0] + ': BG = the registry, id → ground');
      eq(mapOf(src, 'RETIRED'), RETIRED, pg[0] + ': RETIRED = theme.js\'s RETIRED_THEMES');
      ok(!/matchMedia|prefers-color-scheme/.test(src), pg[0] + ': the first paint never reads the system colour scheme');
      const run = (saved, systemDark) => {
        const out = { attr: null, meta: null };
        const ctx = t.vm.createContext({
          localStorage: { getItem: (k) => (k === 'psycle_theme' ? saved : null) },
          window: { matchMedia: (q) => ({ matches: /dark/.test(q) ? !!systemDark : !systemDark }) },
          document: { documentElement: { setAttribute: (k, v) => { if (k === 'data-theme') out.attr = v; } },
            querySelector: () => ({ setAttribute: (k, v) => { if (k === 'content') out.meta = v; } }) },
          Object,
        });
        t.vm.runInContext(src, ctx, { filename: pg[0] + '[themeBoot]' });
        return [out.attr, out.meta];
      };
      eq(OLD_IDS.map((old) => run(old, true)), OLD_IDS.map(() => ['cloud', bg.cloud]), pg[0] + ': a saved retired id paints Cloud from the FIRST frame');
      eq([run(null, true), run('dark', true), run('hasOwnProperty', true), run('constructor', false)].map((x) => x[0]), ['cloud', 'cloud', 'cloud', 'cloud'],
        pg[0] + ': nothing saved on a dark phone, a legacy "dark", an inherited key — Cloud every time');
    });
  }

  // ── 5. Settings import ─────────────────────────────────────────────────
  t.section('10b themes: a settings backup that names a retired theme is accepted as Cloud');
  {
    const clean = t.loadPure('js/app.js', 'stored-data');
    const imp = t.loadPure('js/settings.js', 'import-validate');
    const device = (obj) => (key) => (Object.prototype.hasOwnProperty.call(obj || {}, key) ? obj[key] : null);
    const OPTS = { clean: { history: clean._cleanStoredHistory, idList: clean._cleanStoredIdList, bikePrefs: clean._cleanStoredBikePrefs }, themes: ids, retiredThemes: RETIRED, historyMax: 2000 };
    const plan = (file, dev, opts) => imp._planSettingsImport(file, device(dev), Object.assign({}, OPTS, opts || {}));
    OLD_IDS.forEach((old) => {
      const pl = plan({ psycle_theme: old }, {});
      eq([pl.writes.psycle_theme, pl.accepted, pl.skipped, pl.added.theme], ['cloud', 1, [], 1], 'a backup saved on "' + old + '" imports as Cloud — accepted, nothing skipped');
    });
    let pl = plan({ psycle_theme: 'cloud' }, {});
    eq(pl.writes.psycle_theme, 'cloud', 'Cloud imports as itself');
    pl = plan({ psycle_theme: 'graphite' }, { psycle_theme: 'cloud' });
    eq([pl.writes.psycle_theme, pl.accepted], [undefined, 1], 'the device\'s own theme is still never replaced');
    pl = plan({ psycle_theme: 'cloud' }, { psycle_theme: 'terminal' });
    eq(pl.writes.psycle_theme, undefined, 'a device still holding a retired id HAS a theme (its Cloud): the file does not override it');
    pl = plan({ psycle_theme: 'vaporwave' }, {});
    eq([pl.writes.psycle_theme, pl.skipped.map((s) => s.key + ':' + s.reason)], [undefined, ['psycle_theme:unknown theme']], 'an id that was never a theme is still refused');
    pl = plan({ psycle_theme: 'graphite' }, {}, { retiredThemes: null });
    eq(pl.skipped.map((s) => s.reason), ['unknown theme'], 'without the map the planner refuses it (so the wiring below matters)');
    pl = plan({ psycle_theme: 'constructor' }, {}, { retiredThemes: RETIRED });
    eq(pl.writes.psycle_theme, undefined, 'an inherited key of the map is not a retired theme');
    pl = plan({ psycle_theme: 'graphite' }, {}, { retiredThemes: { graphite: 'neon' } });
    eq([pl.writes.psycle_theme, pl.skipped.length], [undefined, 1], 'what the map answers is still held to the registry');
    ok(/themes: \(window\.APP_THEMES \|\| \[\]\)\.map\(function \(t\) \{ return t\.id; \}\),\s*retiredThemes: window\.RETIRED_THEMES \|\| null,/.test(settingsJs),
      'importSettings hands the planner js/theme.js\'s map');
  }

  // ── 6. The stylesheets, scripts and pages ──────────────────────────────
  t.section('10b themes: no stylesheet, script or page keeps a retired theme');
  {
    const blocks = [];
    noComments(themeCss).replace(/(^|\n)\[data-theme="([a-z]+)"\] \{/g, (m, a, id) => { blocks.push(id); return m; });
    eq(blocks, ['cloud'], 'css/theme.css has exactly one theme token block: Cloud\'s');
    const named = new Set();
    CSS_FILES.forEach((f) => noComments(t.readSource('css/' + f)).replace(/\[data-theme="([^"]+)"\]/g, (m, id) => { named.add(id); return m; }));
    eq(Array.from(named), ['cloud'], 'every [data-theme="…"] in every stylesheet is "cloud" (the legacy "light" of the old light-base list went with it)');
    eq(CSS_FILES.filter((f) => /:is\(\[data-theme=/.test(noComments(t.readSource('css/' + f)))), [], 'no :is([data-theme=…]) list is left: the light-base rules name Cloud — the same (0,1,0) the list was worth');
    eq(CSS_FILES.filter((f) => /--ct-mono-|body::after/.test(noComments(t.readSource('css/' + f)))), [], 'the mono class-colour ladder and the page textures (Terminal\'s scanlines, Blueprint\'s grid) are gone');
    eq(CSS_FILES.filter((f) => /prefers-color-scheme/.test(t.readSource('css/' + f))), [], 'no stylesheet follows the system colour scheme');
    eq(CSS_FILES.filter((f) => /linen|synthwave/i.test(t.readSource('css/' + f))), [], 'css/: no Linen or Synthwave anywhere, comments included');
    // Scripts and pages: a retired id, quoted, survives in ONE code line each — the map.
    const QUOTED = new RegExp("['\"](" + OLD_IDS.join('|') + ")['\"]");
    const MAP_JS = "var RETIRED_THEMES = { linen: 'cloud', synthwave: 'cloud', graphite: 'cloud', terminal: 'cloud', gameboy: 'cloud', blueprint: 'cloud' };";
    const elsewhere = [];
    JS_FILES.forEach((f) => {
      const lines = t.readSource('js/' + f).split('\n').filter((l) => !/^\s*(\/\/|\*)/.test(l) && (QUOTED.test(l) || /\blinen\b|synthwave/i.test(l)));
      if (f === 'theme.js') eq(lines.map((l) => l.trim()), [MAP_JS], 'js/' + f + ': only the retired map names them');
      else lines.forEach((l) => elsewhere.push('js/' + f + ': ' + l.trim()));
    });
    eq(elsewhere, [], 'js/: no other module names a retired theme');
    eq(JS_FILES.filter((f) => /prefers-color-scheme/.test(t.readSource('js/' + f))), [], 'js/: no module follows the system colour scheme');
    [['psycle-finder.html', finder], ['login.html', login]].forEach((pg) => {
      const lines = pg[1].split('\n').filter((l) => /linen|synthwave|graphite|gameboy|blueprint|terminal/i.test(l));
      eq(lines.map((l) => l.trim()), ["var RETIRED = { linen: 'cloud', synthwave: 'cloud', graphite: 'cloud', terminal: 'cloud', gameboy: 'cloud', blueprint: 'cloud' };"],
        pg[0] + ': only the first-paint script\'s retired map names them');
    });
  }

  // ── 7. The picker and the header toggle are gone ───────────────────────
  t.section('10b themes: no theme picker, no header toggle — Appearance keeps the class colours');
  {
    const allJs = JS_FILES.map((f) => t.readSource('js/' + f)).join('\n');
    const allCss = CSS_FILES.map((f) => noComments(t.readSource('css/' + f))).join('\n');
    eq(['renderThemePicker', '_pickTheme', 'themePicker', 'theme-chip', 'theme-swatch', 'injectThemeToggle', 'updateThemeIcon', 'themeToggleBtn', 'theme-toggle', 'theme:changed'].filter((n) => allJs.indexOf(n) !== -1), [],
      'js/: no picker, no toggle, no theme:changed (nothing emits or hears it)');
    eq(['.theme-chip', '.theme-swatch', '.theme-toggle'].filter((n) => allCss.indexOf(n) !== -1), [], 'css/: their rules went with them');
    ok(!/toggleTheme|theme_toggle/.test(t.readSource('js/reliability.js')), 'reliability.js: the action-log wrapper of toggleTheme went with the function it wrapped');
    const panel = (/membershipPanel\.innerHTML =([\s\S]*?);\n/.exec(tabsJs) || [])[1] || '';
    ok(/<div class="ms-section-title" role="heading" aria-level="3">Appearance<\/div>' \+[\s\S]*?id="classColoursTitle"[\s\S]*?<div id="classColours" class="cc-control" role="group" aria-labelledby="classColoursTitle"><\/div>/.test(panel),
      'Membership → Appearance still holds the Class colours control');
    ok(/function renderMembershipInfo\(\) \{[\s\S]*?if \(typeof renderClassColours === 'function'\) renderClassColours\(\);/.test(tabsJs), 'renderMembershipInfo draws the class colours (the picker used to, on its way)');
  }

  {
    const lum = (hex) => {
      const c = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255).map((v) => (v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4)));
      return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2];
    };
    const contrast = (a, b) => (Math.max(lum(a), lum(b)) + 0.05) / (Math.min(lum(a), lum(b)) + 0.05);
    const tokens = (id) => {
      const at = themeCss.indexOf('\n[data-theme="' + id + '"] {');
      const out = {};
      noComments(themeCss.slice(themeCss.indexOf('{', at) + 1, themeCss.indexOf('\n}', at))).replace(/(--[a-z0-9-]+)\s*:\s*([^;]+);/g, (m, k, v) => { out[k] = v.trim(); return m; });
      return out;
    };
    // ── 8. The favourite star ──────────────────────────────────────────────
    t.section('10b themes: the favourite star is a token — --fav, in Cloud\'s block, >= 3:1 as a graphic');
    {
      const rootFav = (/\n  --fav:\s*(#[0-9a-f]{6});/.exec(themeCss.slice(0, themeCss.indexOf('\n[data-theme="cloud"] {'))) || [])[1];
      ok(/^#[0-9a-f]{6}$/.test(rootFav || ''), ':root carries a fallback --fav (' + rootFav + ') for the legacy dark set');
      ids.forEach((id) => {
        const tk = tokens(id);
        ok(/^#[0-9a-f]{6}$/i.test(tk['--fav'] || ''), id + ': --fav is set in the theme\'s own block (' + tk['--fav'] + ')');
        ['--bg', '--bg-panel', '--bg-input', '--bg-deep'].forEach((ground) => {
          const r = contrast(tk['--fav'], tk[ground]);
          ok(r >= 3, id + ': --fav ' + tk['--fav'] + ' on ' + ground + ' ' + tk[ground] + ' is ' + r.toFixed(2) + ':1 (>= 3 — a graphic)');
        });
      });
      const cloud = tokens('cloud');
      ok(contrast('#f5c518', cloud['--bg-panel']) < 2, 'the old fixed gold was ' + contrast('#f5c518', cloud['--bg-panel']).toFixed(2) + ':1 on Cloud\'s surface — why it became a token');
      // Everywhere a favourite star is drawn.
      const settingsCss = noComments(t.readSource('css/settings.css')), stylesCss = noComments(t.readSource('css/styles.css'));
      ok(/\.favs-star\.is-fav::before \{ color: var\(--fav, #[0-9a-f]{6}\); \}/.test(settingsCss), 'Membership rows + the instructor profile (.favs-star.is-fav) read --fav');
      ok(/\.fav-star:hover, \.fav-star\.fav-on \{ color: var\(--fav, #[0-9a-f]{6}\); \}/.test(stylesCss), 'the instructor dropdown\'s star (.fav-star.fav-on) reads --fav');
      const starRules = [];
      CSS_FILES.forEach((f) => noComments(t.readSource('css/' + f)).replace(/([^{}]*)\{([^{}]*)\}/g, (m, sel, body) => {
        if (/\.favs-star\.is-fav|\.fav-star\.fav-on|\.fav-star:hover/.test(sel) && /(^|[;\s])color\s*:/.test(body)) starRules.push([f, sel.trim().replace(/\s+/g, ' '), (/(^|[;\s])color\s*:\s*([^;]+)/.exec(body) || [])[2].trim()]);
        return m;
      }));
      eq(starRules.filter((r) => r[2].indexOf('var(--fav') !== 0), [], 'no rule colours a lit star with anything but --fav (' + starRules.length + ' rules)');
      ok(/class="favs-star' \+ \(isFav \? ' is-fav' : ''\)/.test(settingsJs) && /class="favs-star\$\{isFav \? ' is-fav' : ''\}"/.test(t.readSource('js/features.js')) && /class="fav-star\$\{fav \? ' fav-on' : ''\}"/.test(t.readSource('js/app.js')),
        'the three places that print a star still print those classes');
    }
  }
};
