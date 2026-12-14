'use strict';
// The Discover declutter (the owner's choices of 2026-12-13, agents/decisions.md §3):
//   • P20 option c — below 1024px the date row folds into ONE range button at the head of the Filters
//     bar, whose card (the five ranges over the month grid) opens under it; and the header steps aside on
//     the way down a list, on every tab (js/interactions.js section E, pure:header-scroll);
//   • I1 — no "Updated … · Refresh" line: pull-to-refresh and the automatic refresh stay;
//   • P8 — signed out, the Filters bar steps aside over the hero, and the header holds no Sign in
//     (an EXPIRED session keeps one: tests/suites/a11y.js; so does a signed-out Discover LIST, on Discover
//     only — I7: no signed-out screen without a visible Sign in).
// The Filters row and its "Clear" are tests/suites/8a-filters.js; the desktop column, 10c-polish.js.
module.exports = async function (t) {
  const { ok, eq } = t;
  const app = t.readSource('js/app.js');
  const inter = t.readSource('js/interactions.js');
  const page = t.readSource('psycle-finder.html');
  const noComments = (css) => css.replace(/\/\*[\s\S]*?\*\//g, '');
  const crisp = noComments(t.readSource('css/crisp.css'));
  const redesign = noComments(t.readSource('css/redesign.css'));
  const tabsCss = noComments(t.readSource('css/tabs.css'));
  // A top-level function of js/app.js, from its opener line to the first `}` line.
  const grab = (src, opener) => {
    const lines = src.split('\n');
    const from = lines.findIndex((l) => l.startsWith(opener));
    if (from === -1) throw new Error('26-discover-declutter suite: cannot find "' + opener + '" (anchor moved?)');
    const to = lines.findIndex((l, i) => i > from && l === '}');
    return lines.slice(from, to + 1).join('\n');
  };
  const media = (css, query) => {
    const out = [];
    let from = 0;
    for (;;) {
      const a = css.indexOf('@media ' + query + ' {', from);
      if (a === -1) break;
      let depth = 0, i = css.indexOf('{', a);
      const start = i + 1;
      for (; i < css.length; i++) { if (css[i] === '{') depth++; else if (css[i] === '}' && --depth === 0) break; }
      out.push(css.slice(start, i));
      from = i;
    }
    return out.join('\n');
  };

  // ── The header steps aside: the rule ─────────────────────────────────────
  t.section('Header: steps aside on the way down, back on the way up (pure:header-scroll)');
  const H = t.loadPure('js/interactions.js', 'header-scroll');
  {
    const step = H._headerScrollStep;
    // Walk a list of scroll positions from the top; the header's state after each.
    const walk = (ys, max, dialogAt) => {
      let s = { y: 0, anchor: 0, dir: 0, away: false };
      return ys.map((y, i) => { s = step(s, { y, max: max == null ? 2000 : max, dialogOpen: dialogAt === i }); return s.away; });
    };
    eq([H.HEADER_HIDE_AFTER, H.HEADER_SHOW_AFTER, H.HEADER_EDGE], [72, 40, 56], 'calmer than the next-class pill (the owner, 2026-12-14: "too responsive"): 72px down to go, 40px up to come back, 56px from the top it is always there');
    eq(walk([10, 30, 56]), [false, false, false], 'within 56px of the top it is always there');
    eq(walk([50, 100, 121, 122]), [false, false, false, true], 'down: it goes after 72px of travel in one run (50 → 122) — not on a flick past the top');
    eq(walk([100, 200, 161, 160]), [true, true, true, false], '…then 39px up keeps it away, the 40th brings it back');
    eq(walk([100, 300, 250, 300, 322]), [true, true, false, false, true], 'a turn starts the run over: back after 50px up, away again only after 72px of the new run down');
    eq(walk([100, 300, 20]), [true, true, false], 'back near the top: there, however it got there');
    eq(walk([30, 100], 100), [false, false], 'a list that scrolls by 112px or less never moves it (the header would leave a gap as big as the list\'s travel)');
    eq(walk([100, 300, 100, 60], 2000, 2), [true, true, true, false], 'a dialog up: the state is held whatever the scroll does behind it (200px up did not bring it back); after, the next run counts from where it was left');
    eq(walk([100, 300, 600], 2000, 0), [false, true, true], '…and it does not hide behind one either');
    eq(walk([100, 300, 2500]), [true, true, true], 'past the end (iOS rubber band): read as the end, never as a turn');
    eq(walk([100, -40]), [true, false], 'above the top (the rubber band at the top): read as 0 — there');
    eq(walk([100, 100, 100]), [true, true, true], 'no movement: nothing changes');
    const s = step(undefined, undefined);
    eq([s.away, s.y], [false, 0], 'no state and no input: there, at the top (never a throw)');
  }

  // ── The header steps aside: the wiring, shipped lines over a fake page ──
  t.section('Header: the wiring — one class on <body>, the scroller only, focus brings it back');
  {
    const a = inter.indexOf('  // ── pure:header-scroll:start');
    const b = inter.indexOf('\n})();', inter.indexOf('(function wireHeaderSlide() {'));
    ok(a !== -1 && b > a, 'section E can be sliced (pure block through wireHeaderSlide — anchors moved? update this suite)');
    const sectionE = inter.slice(a, b);
    const world = (o) => {
      o = o || {};
      const w = { frames: [], listeners: [], headerListeners: {}, mqListeners: [], props: {}, cls: new Set(), modals: o.modals || [] };
      const scroller = { classList: { contains: (c) => c === 'tab-content' }, scrollTop: 0, scrollHeight: 2800, clientHeight: 700 };
      const header = { offsetHeight: 72, addEventListener: (type, fn) => { w.headerListeners[type] = fn; } };
      const body = {
        classList: { contains: (c) => w.cls.has(c), toggle: (c, on) => { if (on) w.cls.add(c); else w.cls.delete(c); } },
        style: { setProperty: (k, v) => { w.props[k] = v; } },
      };
      const mq = { matches: o.wide ? false : true, addEventListener: (type, fn) => w.mqListeners.push(fn) };
      const doc = {
        body,
        querySelector: (sel) => (sel === 'header' ? header : sel === '.tab-content' ? scroller : null),
        querySelectorAll: (sel) => (sel === '[aria-modal="true"]' ? w.modals : []),
        getElementById: (id) => (id === 'controlsPanel' ? o.panel || null : null),
        addEventListener: (type, fn, opts) => w.listeners.push({ type, fn, opts }),
      };
      const ctx = t.vm.createContext({
        document: doc, Number,
        window: { matchMedia: (q) => { w.query = q; return mq; } },
        requestAnimationFrame: (fn) => { w.frames.push(fn); return w.frames.length; },
      });
      t.vm.runInContext(sectionE, ctx, { filename: 'js/interactions.js[E]' });
      w.scroller = scroller; w.header = header; w.mq = mq;
      w.scrollTo = (y, target) => {
        scroller.scrollTop = y;
        w.listeners.filter((l) => l.type === 'scroll').forEach((l) => l.fn({ target: target === undefined ? scroller : target }));
      };
      w.frame = () => { const f = w.frames.splice(0); f.forEach((fn) => fn()); };
      w.away = () => w.cls.has('header-away');
      return w;
    };
    let w = world();
    const scroll = w.listeners.find((l) => l.type === 'scroll');
    eq([w.query, !!scroll, scroll && scroll.opts], ['(max-width: 640px)', true, { capture: true, passive: true }],
      'phones only (the phone shell, <= 640px); ONE scroll listener on the document, in the capture phase (scroll does not bubble), passive');
    w.scrollTo(100); w.scrollTo(160);
    eq(w.frames.length, 1, 'two scroll events, one frame: the work is done once per frame at most');
    w.frame();
    eq([w.away(), w.props['--header-shift']], [true, '72px'], 'down the list: body.header-away, and --header-shift = the header\'s own height (measured as it goes: the safe area differs, an expired session adds a pill)');
    w.scrollTo(120); w.frame();
    eq(w.away(), false, 'up again: back');
    w.scrollTo(400); w.frame();
    w.header.offsetHeight = 0; // nothing may be measured on the way back
    w.headerListeners.focusin();
    eq(w.away(), false, 'focus entering the header (Tab, a screen reader) brings it back at once');
    w.scrollTo(700, { classList: { contains: () => false } });
    eq(w.frames.length, 0, 'a row scrolling sideways, a sheet\'s own scroll: not the list — ignored');
    w.scrollTo(700, null);
    eq(w.frames.length, 0, '…as is an event with no element target');

    w = world({ modals: [{ style: { display: '' }, parentElement: null }] });
    w.scrollTo(100); w.frame(); w.scrollTo(400); w.frame();
    eq(w.away(), false, 'a sheet or dialog up (aria-modal, on screen): it stays where it is');
    w = world({ modals: [{ style: { display: '' }, parentElement: { style: { display: 'none' }, parentElement: null } }] });
    w.scrollTo(100); w.frame(); w.scrollTo(400); w.frame();
    eq(w.away(), true, 'an aria-modal inside a hidden wrapper (the seat picker, closed) is not up');

    w = world({ wide: true });
    w.scrollTo(100); w.frame(); w.scrollTo(400); w.frame();
    eq(w.away(), false, 'wider than a phone: never (the document scrolls there, and the header with it)');
    w = world();
    w.scrollTo(100); w.frame(); w.scrollTo(400); w.frame();
    w.mq.matches = false;
    w.mqListeners.forEach((fn) => fn());
    eq(w.away(), false, 'a phone turned to a width where the document scrolls: drawn again at once');

    const wire = inter.slice(inter.indexOf('(function wireHeaderSlide() {'), b);
    ok(!/scrollTop\s*=|scrollTo\(|\.focus\(|setAttribute\('aria-hidden'|inert/.test(wire),
      'it sets no scroll position and no focus, and hides nothing from a screen reader or the keyboard: only what is drawn changes');

    // Discover's range button and Filters are in the header (2026-12-14): what they open is the head of
    // Discover, brought into view when it is above the fold — a frame after the button's own onclick.
    const tapped = (expanded, panelTop, onButton) => {
      const seen = [];
      const panel = { getBoundingClientRect: () => ({ top: panelTop }), scrollIntoView: (opt) => seen.push(JSON.parse(JSON.stringify(opt))) };
      const v = world({ panel });
      v.header.getBoundingClientRect = () => ({ bottom: 72 });
      const btn = { getAttribute: (n) => (n === 'aria-expanded' ? String(expanded) : null) };
      v.headerListeners.click({ target: { closest: (sel) => (onButton !== false && sel === '#controlsToggle, #dateRangeBtn' ? btn : null) } });
      v.frame();
      return seen;
    };
    eq(tapped(true, -300), [{ block: 'start', behavior: 'auto' }], 'Filters or the range opened from further down the list: the head of Discover (what they open) is brought into view — a frame after the button\'s own onclick, so it reads the state that set (no smooth scroll under Reduce Motion)');
    eq(tapped(true, 90), [], '…at the top of Discover, nothing moves');
    eq(tapped(false, -300), [], '…closing it, nothing moves');
    eq(tapped(true, -300, false), [], '…and a tap elsewhere in the header is not theirs');
  }

  t.section('Header: the CSS — slid by its height less the status bar, the room given back, no motion when asked');
  {
    const phone = media(tabsCss, '(max-width: 640px)');
    ok(/body\.header-away header \{ margin-top: calc\(env\(safe-area-inset-top\) - var\(--header-shift\)\); \}/.test(phone),
      'away, the header slides up by its height LESS the status-bar inset: that band stays painted in the header\'s ground, so nothing scrolls under the clock or the Dynamic Island');
    ok(/body\.header-away header > \* \{ opacity: 0; pointer-events: none; \}/.test(phone), '…its content fades and takes no taps');
    ok(/body\.header-away \.tab-content::after \{\s*content: '';\s*display: block;\s*height: calc\(var\(--header-shift\) - env\(safe-area-inset-top\)\);\s*\}/.test(phone),
      'the scroller is given the same room back at its foot: the end of a list never clamps (a clamp would read as a scroll up and bring it straight back)');
    ok(/header \{ transition: margin-top var\(--transition-spring\); \}/.test(phone) && /header > \* \{ transition: opacity var\(--transition-spring\); \}/.test(phone), 'it slides on the theme\'s own transition token — the slower, eased one: the whole list moves with it (the owner, 2026-12-14: "too drastic" at the 0.15s step)');
    ok(/@media \(max-width: 640px\) and \(prefers-reduced-motion: reduce\) \{\s*header, header > \* \{ transition: none; \}\s*\}/.test(tabsCss), 'Reduce Motion: no slide, no fade — it is simply there or not');
    const outside = tabsCss.replace(/@media \(max-width: 640px\)[^{]*\{(?:[^{}]*\{[^{}]*\})*[^{}]*\}/g, '');
    ok(!/header-away/.test(outside) && !/header-away/.test(crisp + redesign), 'none of it outside the phone shell');
    ok(/padding-block: calc\(var\(--space-3\) \+ env\(safe-area-inset-top\)\) var\(--space-2\);/.test(crisp), 'the header holds the status-bar inset in its own padding (crisp 9b.1) — which is what the slide leaves on screen');
  }

  // ── P20 option c: the range button ───────────────────────────────────────
  t.section('Range button: the date row folded into one button (below 1024px)');
  {
    // The shipped date-row helpers over a fake page.
    const src = ['function _mirrorDatePillAria() {', 'function _datePickerTrigger() {', 'function _closeFoldedDates() {'].map((o) => grab(app, o)).join('\n');
    const world = (o) => {
      o = o || {};
      const w = { focused: [], synced: 0, cls: new Set() };
      const attrs = () => ({ a: {}, setAttribute(k, v) { this.a[k] = v; }, getAttribute(k) { return this.a[k]; } });
      const picker = { style: { display: o.open ? '' : 'none' } };
      const range = Object.assign(attrs(), { id: 'dateRangeBtn', getClientRects: () => (o.desktop ? [] : [{}]), focus() { w.focused.push('range'); } });
      const pick = Object.assign(attrs(), { id: 'pickDateBtn', classList: { contains: () => false }, focus() { w.focused.push('pick'); } });
      const today = Object.assign(attrs(), { id: '', classList: { contains: (c) => c === 'active' && !!o.todayLit } });
      const inCard = { name: 'a range in the card' };
      const group = { contains: (n) => n === inCard };
      const panel = { classList: { toggle: (c, on) => { if (on) w.cls.add(c); else w.cls.delete(c); } } };
      const els = { datePicker: picker, dateRangeBtn: o.noRange ? null : range, pickDateBtn: pick, dateGroup: group, controlsPanel: panel };
      const doc = { activeElement: o.focusIn ? inCard : null, getElementById: (id) => els[id] || null, querySelectorAll: () => [pick, today] };
      const ctx = t.vm.createContext({ document: doc, String });
      t.vm.runInContext(src + '\nfunction _syncDatePills() { __synced(); _mirrorDatePillAria(); }', ctx, { filename: 'js/app.js[range button]' });
      ctx.__synced = () => { w.synced++; };
      Object.assign(w, { ctx, picker, range, pick, today });
      return w;
    };
    let w = world({ open: true, todayLit: true });
    w.ctx._mirrorDatePillAria();
    eq([w.range.a['aria-expanded'], w.pick.a['aria-expanded'], w.today.a['aria-pressed'], [...w.cls]], ['true', 'true', 'true', ['dates-open']],
      'open: BOTH buttons say aria-expanded="true", the ranges keep aria-pressed, and #controlsPanel is .dates-open (what shows the card below 1024px)');
    w.picker.style.display = 'none';
    w.ctx._mirrorDatePillAria();
    eq([w.range.a['aria-expanded'], [...w.cls]], ['false', []], 'closed: both false, the class off');
    eq(world().ctx._datePickerTrigger().id, 'dateRangeBtn', 'below 1024px the range button is drawn: it is the trigger focus goes back to');
    eq(world({ desktop: true }).ctx._datePickerTrigger().id, 'pickDateBtn', 'wider, it has no boxes (display: none): the calendar button beside the ranges');
    eq(world({ noRange: true }).ctx._datePickerTrigger().id, 'pickDateBtn', 'an older page with no range button: the calendar button');

    w = world({ open: true, focusIn: true });
    w.ctx._closeFoldedDates();
    eq([w.picker.style.display, w.synced, w.focused, [...w.cls]], ['none', 1, ['range'], []], 'a range chosen in the card: the card closes (as a picked day closes it), and the focus that was in it goes back to the range button');
    w = world({ open: true });
    w.ctx._closeFoldedDates();
    eq([w.picker.style.display, w.focused], ['none', []], '…a tap (no focus in the card): closed, no focus moved');
    w = world({ open: true, desktop: true, focusIn: true });
    w.ctx._closeFoldedDates();
    eq([w.picker.style.display, w.synced, w.focused], ['', 0, []], 'at >= 1024px the ranges are their own row: the calendar is left as it was');
    w = world({ open: false });
    w.ctx._closeFoldedDates();
    eq([w.picker.style.display, w.synced], ['none', 0], 'already closed: nothing');
    let threw = false;
    try { world({ open: true, noRange: true }).ctx._closeFoldedDates(); } catch (e) { threw = true; }
    ok(!threw, 'no range button in the page: nothing, and no throw');

    ok(/_applyDateQuick\(mode\);\n  if \(typeof _closeFoldedDates === 'function'\) _closeFoldedDates\(\);\n\}/.test(grab(app, 'function setDateQuick(')), 'setDateQuick (a range tapped) closes the folded card — after the range is applied');
    const sync = grab(app, 'function _syncDatePills() {');
    ok(/const text = _dateRangeLabel\(st, /.test(sync) && /words\.textContent = text;/.test(sync) && /range\.setAttribute\('aria-label', text \+ ', date range'\);/.test(sync),
      '_syncDatePills writes the range in words on the button, and its name STARTS with them ("7 days, date range": what a voice-control user says)');
    ok(sync.indexOf('_dateRangeLabel(') < sync.indexOf('_mirrorDatePillAria();'), '…before the aria mirror runs');
    const keys = grab(app, 'function _wireDatePickerKeys(');
    ok(/const to = \(typeof _datePickerTrigger === 'function' && _datePickerTrigger\(\)\) \|\| btn;/.test(keys) && /const card = to !== btn \? document\.getElementById\('dateGroup'\) : null;/.test(keys) &&
      /if \(card && card\.contains\(at\)\)/.test(keys) && /to\.focus\(\)/.test(keys),
      'Escape: in the folded card (a range, an arrow, a day) it closes the calendar and hands the focus to the range button');
    ok(/const btn = typeof _datePickerTrigger === 'function' \? _datePickerTrigger\(\) : document\.getElementById\('pickDateBtn'\);/.test(grab(app, 'function pickCalDate(')),
      'a day picked: the focus goes back to whichever button opened the calendar');
    ok(/if \(typeof _revealActiveDatePill === 'function'\) _revealActiveDatePill\(\);/.test(grab(app, 'function toggleDatePicker() {')), 'opened: the lit range is brought into its row (it scrolls at 320px)');

    // Escape, the shipped handler, with the range button as the trigger (tests/suites/7a-final-polish.js runs
    // it with the calendar button alone).
    const keysSrc = grab(app, 'function _wireDatePickerKeys(') + '\n' + grab(app, 'function toggleDatePicker() {');
    const kw = () => {
      const k = { listeners: [], focused: [] };
      const day = { name: 'a day cell' }, rangePill = { name: '"14 days", in the card' }, elsewhere = { name: 'the instructor search box' };
      const el = { style: { display: 'none' }, contains: (n) => n === day };
      const btn = { classList: { add() {} }, focus: () => k.focused.push('pick') };
      const range = { focus: () => { k.focused.push('range'); doc.activeElement = range; } };
      const group = { contains: (n) => n === rangePill || n === day };
      const doc = {
        body: {}, activeElement: null,
        getElementById: (id) => ({ datePicker: el, pickDateBtn: btn, dateGroup: group })[id] || null,
        addEventListener: (type, fn) => k.listeners.push(fn),
      };
      const ctx = t.vm.createContext({ document: doc, Date, _ownKeysOverlayUp: () => false, renderCalendar() {}, _mirrorDatePillAria() {}, _syncDatePills() {}, _datePickerTrigger: () => range });
      t.vm.runInContext('var _calMonth = null; var _datePickerKeysWired = false;\n' + keysSrc, ctx, { filename: 'js/app.js[date picker keys]' });
      Object.assign(k, { ctx, el, doc, day, rangePill, elsewhere, range });
      k.key = () => { const e = { key: 'Escape', defaultPrevented: false, preventDefault() { this.defaultPrevented = true; } }; k.listeners.forEach((fn) => fn(e)); return e.defaultPrevented; };
      return k;
    };
    let k = kw();
    k.ctx.toggleDatePicker();
    k.doc.activeElement = k.rangePill;
    eq([k.key(), k.el.style.display, k.focused], [true, 'none', ['range']], 'Escape on a range in the folded card (outside the month grid): closed, focus on the range button');
    k = kw(); k.ctx.toggleDatePicker(); k.doc.activeElement = k.day;
    eq([k.key(), k.focused], [true, ['range']], 'Escape on a day: the same — back to the button that opened it');
    k = kw(); k.ctx.toggleDatePicker(); k.doc.activeElement = k.range;
    eq([k.key(), k.el.style.display], [true, 'none'], 'Escape with the focus still on the range button (a keyboard open): closed');
    k = kw(); k.ctx.toggleDatePicker(); k.doc.activeElement = k.elsewhere;
    eq([k.key(), k.el.style.display], [false, ''], 'focus in another control: its Escape is not taken');
  }

  t.section('Range button: the look — the Filters button\'s twin, lit while open; the card one surface');
  {
    const rule = (sel) => { const m = new RegExp('(?:^|[}\\s])' + sel.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '\\s*\\{([^}]*)\\}').exec(crisp); return m ? m[1] : ''; };
    const btn = rule('.date-range-btn');
    ok(/height: var\(--tap-min\);/.test(btn) && /background: var\(--surface\);/.test(btn) && /box-shadow: var\(--shadow-surface\);/.test(btn) && /font-weight: var\(--weight-strong\);/.test(btn) && /border-radius: var\(--radius-full\);/.test(btn),
      'a --tap-min surface pill, as the Filters button beside it');
    ok(/\.date-range-btn\[aria-expanded="true"\] \{ background: var\(--sunken\); color: var\(--ink\); box-shadow: inset 0 0 0 var\(--hairline\) var\(--ink\); \}/.test(crisp),
      'open, it is LIT as the open Filters button is: the sunken well, an ink ring (never the accent fill)');
    ok(/\.date-range-btn:focus-visible \{ outline: var\(--focus-ring\); outline-offset: var\(--focus-offset\); \}/.test(crisp), 'a keyboard focus ring');
    const small = media(crisp, '(max-width: 1023px)');
    const card = (/#controlsPanel > \.controls-dates \{([^}]*)\}/.exec(small) || [])[1] || '';
    ok(/background: var\(--surface\);/.test(card) && /border-radius: var\(--radius-card\);/.test(card) && /#controlsPanel > \.controls-dates > \.date-picker \{[^}]*background: transparent;[^}]*box-shadow: none;/.test(small),
      'below 1024px the card is ONE surface: the ranges, then the month grid, which gives up its own card inside it');
    ok(/\.date-range-btn/.test(media(crisp, '(prefers-reduced-motion: reduce)')), 'Reduce Motion stills it with the other controls');
    ok(/<svg class="date-range-icon" [^>]*aria-hidden="true"[^>]*>/.test(page), 'its calendar mark is drawn, and decorative');
  }

  // ── I1: no freshness line ────────────────────────────────────────────────
  t.section('Discover: no "Updated … · Refresh" line — the pull and the automatic refresh stay');
  {
    ok(!/Updated '|'Updated |Refreshing…/.test(app) && !/last-updated|disc-actions/.test(crisp + redesign + noComments(t.readSource('css/styles.css'))),
      'nothing prints "Updated …" or "Refreshing…", and no stylesheet dresses the line');
    ok(/typeof refreshWindow === 'function'/.test(inter) && /return refreshWindow\(\);/.test(inter), 'pull-to-refresh on Discover still calls refreshWindow');
    ok(/function _revalidateIfStale\(/.test(app) && /addEventListener\('visibilitychange'/.test(app), 'the automatic refresh of old numbers (on resume) is untouched');
    ok(/\.stale-results-banner \.refresh-link \{ color: inherit; \}/.test(redesign) && /retry\.className = 'refresh-link';/.test(app),
      '"Try again" in the saved-results banner keeps its .refresh-link look (only the line went)');
  }

  // ── P8: signed out ───────────────────────────────────────────────────────
  t.section('Signed out: the Filters bar steps aside over the hero; the header holds no Sign in while a hero offers one');
  {
    const src = grab(app, 'function _markSignedOutDiscover(');
    const world = (o) => {
      const cls = new Set(o.had ? ['disc-signed-out'] : []);
      const pillEl = { innerHTML: o.pill || '' };
      const doc = {
        body: { classList: { toggle: (c, on) => { if (on) cls.add(c); else cls.delete(c); } } },
        getElementById: (id) => (id === 'sessionBanner' ? { style: { display: o.banner ? 'flex' : 'none' } } : id === 'authPill' ? pillEl : null),
        querySelector: (sel) => (sel === '#results .discover-empty-state' && o.hero ? {} : null),
      };
      const ctx = t.vm.createContext({ document: doc });
      t.vm.runInContext(src, ctx, { filename: 'js/app.js[_markSignedOutDiscover]' });
      ctx._markSignedOutDiscover(!!o.signedIn);
      if (o.wantPill) return pillEl.innerHTML;
      return cls.has('disc-signed-out');
    };
    eq(world({ hero: true }), true, 'no token, no expired-session banner, the hero in #results: the controls step aside');
    eq(world({ hero: true, banner: true, had: true }), false, 'an EXPIRED session (the banner is up): the controls stay — its list is still the member\'s');
    eq(world({ hero: false, had: true }), false, 'a list painted (last session\'s results, restored at a signed-out launch): the chips that say it is filtered stay');
    eq(world({ hero: true, signedIn: true, had: true }), false, 'signed in (or a stored token being checked): never');
    let threw = false;
    try { const c = t.vm.createContext({ document: {} }); t.vm.runInContext(src, c); c._markSignedOutDiscover(false); } catch (e) { threw = true; }
    ok(!threw, 'no <body> yet: nothing, and no throw');
    ok(/_markSignedOutDiscover\(signedIn\);\n\}/.test(grab(app, 'function updateDiscoverEmptyState() {')), 'updateDiscoverEmptyState (every sign-in, sign-out and expiry) asks it last');
    const restore = app.slice(app.indexOf('function restoreLastResults() {'), app.indexOf('// ── Instructor multi-select widget'));
    ok(/render\(saved\.events, saved\.relations, filters, true\);\n[^\n]*\n[^\n]*\n\s*_markSignedOutDiscover\(!!currentUser \|\| !!getBearerToken\(\)\);\n\s*return true;/.test(restore),
      'restoreLastResults asks again once its list is up (it runs AFTER updateDiscoverEmptyState at a signed-out launch)');
    ok(/body\.disc-signed-out #controlsPanel \{ display: none; \}/.test(crisp) && !/disc-signed-out[^{]*:has\(/.test(crisp), 'a body class hides #controlsPanel (no :has(): an engine without it would hide nothing — or everything)');
    const auth = app.slice(app.indexOf('async function _checkAuthOnce('), app.indexOf('const PROFILE_REFRESH_MIN_GAP_MS'));
    const noToken = auth.slice(auth.indexOf('if (!token) {'), auth.indexOf('return;', auth.indexOf('if (!token) {')));
    ok(/pill\.innerHTML = '';/.test(noToken) && !/signin-pill/.test(noToken), 'no token: #authPill is emptied — each tab\'s hero offers Sign in, with the words that say why');
    // I7: a signed-out surface is never left with no visible Sign in. A deliberate sign-out leaves Discover's
    // list up (clearToken does not touch #results), and a signed-out launch restores the last one: no hero.
    const DISC_PILL = '<a href="#" onclick="event.preventDefault();openLoginPopup()" class="signin-pill" data-route="discover">Sign in</a>';
    eq(world({ hero: false, wantPill: true }), DISC_PILL, 'signed out over a LIST (no hero, no banner): the header gets Discover\'s quiet Sign in back — the one route left on that screen');
    eq(world({ hero: true, wantPill: true }), '', 'signed out over the HERO: the header stays empty (the hero offers Sign in)');
    eq(world({ hero: false, pill: 'EXPIRED', wantPill: true }), 'EXPIRED', 'a pill already there (showSessionExpired\'s, for every tab) is left as it is');
    eq(world({ hero: false, signedIn: true, pill: DISC_PILL, wantPill: true }), '', 'a token is back (signed in, or one being checked): the header pill goes');
    const pills = app.match(/<a href="#" onclick="event\.preventDefault\(\);openLoginPopup\(\)" class="signin-pill"[^>]*>Sign in<\/a>/g) || [];
    eq([(app.match(/class="signin-pill"/g) || []).length, pills.length], [2, 2],
      'the header pill is written in TWO places, one look: showSessionExpired (every tab) and _markSignedOutDiscover (Discover\'s, data-route="discover")');
    ok(/body\.tab-off-discover \.auth-pill a\.signin-pill\[data-route="discover"\] \{ display: none; \}/.test(crisp),
      'Discover\'s pill is Discover\'s alone: off Discover it goes (those tabs\' heroes offer Sign in, P8) — the expired pill has no data-route and stays on every tab');
    {
      const tabsJs = t.readSource('js/tabs.js');
      const sw = tabsJs.slice(tabsJs.indexOf('  window.switchTab = function (tab, noHash) {'), tabsJs.indexOf('  // Deep links and back/forward'));
      const bodyCls = new Set();
      const w2 = { scrollTo() {} };
      const tctx = t.vm.createContext({
        window: w2, history: { replaceState() {} },
        document: { querySelectorAll: () => [], querySelector: () => null,
          body: { classList: { toggle: (c, on) => { if (on) bodyCls.add(c); else bodyCls.delete(c); } } } },
        renderWeekView() {}, renderInsights() {}, renderMembershipInfo() {}, renderCostTracker() {},
      });
      t.vm.runInContext('var _currentTab = "discover";\n' + sw, tctx, { filename: 'js/tabs.js[switchTab]' });
      const seen = [];
      ['bookings', 'stats', 'membership', 'discover'].forEach((tab) => { w2.switchTab(tab, true); seen.push(bodyCls.has('tab-off-discover')); });
      eq(seen, [true, true, true, false], 'switchTab marks <body> tab-off-discover on My Bookings, Stats and Membership, and clears it on Discover (no class at launch = Discover, the default tab)');
    }
    ok(/<div class="auth-pill" id="authPill"><\/div>/.test(page), 'the markup starts empty: no Sign in flashes in the header at launch');
    ['discoverSignin'].forEach((id) => ok(new RegExp('id="' + id + '"[^>]*>').test(page), 'Discover\'s hero keeps its own Sign in (#' + id + ')'));
    const pill = /\.auth-pill a\.signin-pill,\s*\.auth-pill a\.signin-pill:hover \{([^}]*)\}/.exec(crisp);
    ok(!!pill && /background: var\(--surface\);/.test(pill[1]) && /box-shadow: inset 0 0 0 var\(--hairline\) var\(--line-strong\);/.test(pill[1]) && /color: var\(--text\);/.test(pill[1]),
      'the expired-session pill is the QUIET OUTLINE (a hero\'s filled Sign in stays the one primary) — and keeps it under the pointer: one rule for the pill and its :hover, against styles.css\'s accent :hover');
  }
};
