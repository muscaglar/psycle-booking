'use strict';
// The usual week follows what the member books NOW, and can be chosen by hand:
//   · pure:template (js/app.js): habits read over the last 8 weeks, and what they suggest to a saved week
//   · templateDayClasses (js/app.js): the timetable the editor adds classes from — it reads, and nothing else
//   · pure:usual-week-editor (js/tabs.js): the editor's rows and words
//   · editUsualWeek (js/tabs.js): a draft; only Save stores it, and nothing in it books
// And the page zoom: the native apps cannot zoom in (they could not zoom out again); the web app still can.
module.exports = async function (t) {
  const { ok, eq } = t;
  const app = t.readSource('js/app.js'), tabs = t.readSource('js/tabs.js');
  const p = t.loadPure('js/app.js', 'template');
  const NOW = { date: '2026-12-28', min: 12 * 60 }; // a Monday
  const TYPES = { 'RIDE 45': 201, 'BARRE': 205, 'YOGA': 203 };
  const WHO = { 'Alex Hart': 101, 'Bea Collins': 102, 'Dee Okoro': 104 };
  const WHERE = { 'Oxford Circus': 1, 'Clapham': 3 };
  const ids = { type: (n) => TYPES[n] || null, instructor: (n) => WHO[n] || null, location: (n) => WHERE[n] || null, locationOf: (e) => e._loc };
  let n = 0;
  // Taken `weeks` weeks before NOW's week, on `dow` (days after Monday).
  const took = (weeks, dow, time, typeName, instrName, locName, more) =>
    Object.assign({ eventId: String(++n), date: p._templateAddDays(NOW.date, dow - 7 * weeks) + ' ' + time + ':00', typeName, instrName, locName, slots: [5] }, more);
  const range = (from, to) => Array.from({ length: to - from + 1 }, (_, i) => from + i);
  const habits = (history, bookings, cache) => p._templateHabits(p._templateHabitRecords(history, bookings || {}, cache || {}, NOW, ids), NOW);
  const brief = (h) => [h.dayOfWeek, h.hour + ':' + String(h.minute).padStart(2, '0'), h.label, h.locationId, h.seats];

  t.section('Usual week: habits are what is booked NOW, not the all-time favourite');
  {
    const old = range(20, 60).map((w) => took(w, 2, '19:30', 'BARRE', 'Dee Okoro', 'Clapham'));
    const lately = range(1, 5).map((w) => took(w, 0, '07:30', 'RIDE 45', 'Alex Hart', 'Oxford Circus'));
    eq(habits(old.concat(lately)).map(brief), [[1, '7:30', 'RIDE 45 · Alex Hart', 1, 1]], '41 Barre classes a year ago do not beat 5 rides since: only the rides are a habit');
    eq(habits(range(5, 8).map((w) => took(w, 0, '07:30', 'RIDE 45', 'Alex Hart', 'Oxford Circus'))), [], 'four in the window, but none for 28 days: it is over');
    eq(habits([took(1, 0, '07:30', 'RIDE 45', 'Alex Hart', 'Oxford Circus')]), [], 'once is not a habit');
    eq(habits([took(1, 0, '07:30', 'RIDE 45', 'Alex Hart', 'Oxford Circus'), took(1, 0, '07:30', 'RIDE 45', 'Alex Hart', 'Oxford Circus')]), [], 'twice in ONE week is not either');
    eq(habits(range(1, 3).map((w) => took(w, 0, '07:30', 'RIDE 45', 'Alex Hart', 'Oxford Circus', { cancelledAt: 'x' }))), [], 'cancelled classes are not');
    eq(habits(range(1, 3).map((w) => took(w, 0, '07:30', 'GONE', 'Alex Hart', 'Oxford Circus'))), [], 'a type that is off the lists could never be booked: left out');
    eq([null, undefined, 'junk', [null, 1, {}, { date: 'soon', typeName: 'BARRE' }]].map((h) => habits(h)), [[], [], [], []], 'junk history: no habits, no throw');
  }

  t.section('Usual week: each habit wears what is usual lately — time, instructor, studio, spots');
  {
    const switched = range(4, 7).map((w) => took(w, 0, '07:30', 'RIDE 45', 'Alex Hart', 'Clapham'))
      .concat(range(1, 3).map((w) => took(w, 0, '07:45', 'RIDE 45', 'Bea Collins', 'Oxford Circus', { slots: [5, 6] })));
    eq(habits(switched).map(brief), [[1, '7:45', 'RIDE 45 · Bea Collins', 1, 2]], 'three recent weeks outweigh four older ones, in every part');
    eq(habits(switched).map((h) => [h.past, h.ahead]), [[7, 0]], '…and all seven count as the one slot (15 minutes apart: the matcher would not tell them apart)');
    const mixed = [[1, 'Bea Collins', 'Clapham'], [2, 'Alex Hart', 'Oxford Circus'], [3, 'Dee Okoro', 'Oxford Circus'], [4, 'Bea Collins', 'Clapham'], [5, 'Dee Okoro', 'Oxford Circus']]
      .map(([w, who, at]) => took(w, 0, '18:30', 'RIDE 45', who, at));
    ok(mixed.some((h) => h.locName === habits(mixed)[0].locName && 'RIDE 45 · ' + h.instrName === habits(mixed)[0].label), 'the instructor and the studio are a pair that was really taken: never one\'s name at another\'s studio');
    const two = range(1, 3).map((w) => took(w, 0, '07:30', 'RIDE 45', 'Alex Hart', 'Clapham')).concat(range(1, 3).map((w) => took(w, 0, '18:30', 'RIDE 45', 'Alex Hart', 'Clapham')));
    eq(habits(two).map((h) => h.hour).sort(), [18, 7], 'a morning and an evening class are two habits');
    eq(habits(range(1, 2).map((w) => took(w, 0, '00:00', 'YOGA', '', 'Clapham'))).map(brief), [[1, '0:00', 'YOGA', 3, 1]], 'midnight is a time; no instructor is named when none is known');
    const cache = { 900: { start_at: '2027-01-04 07:30:00', event_type_id: 201, instructor_id: 101, _typeName: 'RIDE 45', _instrName: 'Alex Hart', _locName: 'Oxford Circus', _loc: 1 } };
    const one = [took(1, 0, '07:30', 'RIDE 45', 'Alex Hart', 'Oxford Circus')];
    eq(habits(one, { 900: { bookings: [{ id: 1, slot: 4 }] } }, cache).map((h) => [h.past, h.ahead]), [[1, 1]], 'one taken and one booked ahead make a habit');
    eq(habits(one, { 900: { waitlisted: true } }, cache), [], 'a waitlist place does not');
  }

  t.section('Usual week: what the habits suggest to a saved week — said, never applied');
  const E = (dow, hour, type, who, loc) => ({ dayOfWeek: dow, hour, minute: 30, eventTypeId: type, instructorId: who, locationId: loc, label: 'x', locName: '', seats: 1 });
  {
    const week = [E(1, 7, 201, 101, 1)], frozen = JSON.stringify(week);
    const s = (h, held, passed) => { const r = p._templateSuggestions(week, h, held, passed); return [r.add.length, r.change.length, r.once.length]; };
    eq(s([E(1, 7, 201, 101, 1)]), [0, 0, 0], 'the same class: nothing to say');
    eq(s([E(1, 7, 201, 102, 1)]), [0, 1, 0], 'another instructor: a change');
    eq(s([E(1, 7, 201, 101, 3)]), [0, 1, 0], 'another studio: a change');
    eq(s([E(1, 7, 201, null, 1)]), [0, 0, 0], 'no instructor known: not a different one');
    eq(s([E(4, 18, 205, 104, 3)]), [1, 0, 0], 'a slot the week does not have: an addition');
    eq(s([E(4, 18, 205, 104, 3)], [], [E(4, 18, 205, 104, 3)]), [0, 0, 0], 'already shown and left: not said again');
    eq(s([E(4, 18, 205, 102, 3)], [], [E(4, 18, 205, 104, 3)]), [1, 0, 0], '…unless it has changed since');
    eq(s([], [E(1, 7, 201, 101, 1), E(5, 9, 203, 101, 1)]), [0, 0, 1], 'booked in the next 7 days and not in the week: offered as a one-off');
    eq(s([E(4, 18, 205, 104, 3)], [], [{}, 'x', null, 7]), [1, 0, 0], 'junk among the stored ones is ignored');
    eq(p._templateSuggestions([E(1, 7, 201, 101, null)], [E(1, 7, 201, 101, 1)], [], []).change.length, 0, 'a saved studio that is not known is not a different one');
    eq(JSON.stringify(week), frozen, 'the week itself is never edited');
  }

  t.section('Usual week: "Add a class" reads the timetable, and only reads');
  {
    const from = app.indexOf('async function templateDayClasses('), fn = app.slice(from, app.indexOf('\n}\n', from) + 2);
    ok(from !== -1 && !/apiFetch|method:|submitBooking|bookClass|joinWaitlist/.test(fn), 'it asks through _fetchTemplateDay, the review\'s own reader: no request of its own, no way to book');
    const run = async (events, online) => {
      const asked = [];
      const ctx = t.vm.createContext(Object.assign({}, p, {
        Date, Object, String, Number, navigator: { onLine: online !== false }, _eventCache: {},
        _templateLondonNow: () => NOW, _fetchTemplateDay: async (...a) => { asked.push(a.slice(0, 2)); return events; },
      }));
      t.vm.runInContext(fn, ctx);
      return { asked, at: (d, w) => ctx.templateDayClasses(d, 1, w) };
    };
    const ev = (id, time, type, who) => ({ id, start_at: '2027-01-04 ' + time, event_type_id: type, instructor_id: who, _typeName: 'RIDE 45', _instrName: 'Alex Hart', _locName: 'Oxford Circus' });
    const r = await run([ev(2, '18:30:00', 201, 101), ev(1, '07:30:00', 201, 101), ev(3, '07:30:00', 201, 101), ev(4, '08:00:00', null, 101)]);
    const got = await r.at(1, 0);
    eq([got.date, got.entries.map((e) => e.hour + ':' + e.minute + ' ' + e.locationId)], ['2027-01-04', ['7:30 1', '18:30 1']], 'on a Monday, "Mon" is the next one; earliest first; the same slot once; a class of no known type is not offered');
    eq([(await r.at(2, 0)).date, (await r.at(0, 0)).date, (await r.at(2, 2)).date], ['2026-12-29', '2027-01-03', '2027-01-12'], 'tomorrow, Sunday, and two weeks further on');
    eq(r.asked[0], ['2027-01-04', '1'], 'one day at one studio');
    eq((await (await run(null)).at(1, 0)).entries, null, 'unreadable: null, which is not "no classes"');
    const off = await run([], false);
    eq([(await off.at(1, 0)).entries, off.asked.length], [null, 0], 'offline: the same, and nothing is asked');
  }

  t.section('Usual week: the editor\'s rows and words');
  const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  const u = t.loadPure('js/tabs.js', 'usual-week-editor', {
    UW_DAYS: ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'], escapeHTML: esc,
    _uwTime: (m) => String(Math.floor(m / 60)).padStart(2, '0') + ':' + String(m % 60).padStart(2, '0'), _uwTimeHtml: (m) => '<b>' + m + '</b>',
    _uwMark: () => ({ key: 'ride', tile: '' }), _uwTypeOf: (l) => l.split(' · ')[0],
    _uwCardSeats: (x) => (Number.isInteger(x) && x >= 1 && x <= 4 ? x : 1), _uwPlural: (k, a, b) => k + ' ' + (k === 1 ? a : b),
  });
  {
    const en = { dayOfWeek: 1, hour: 7, minute: 30, label: 'RIDE 45 · Alex Hart', locName: 'Oxford Circus', seats: 2 };
    const row = u._uwEditRowHtml(en, { index: 3, note: 'A note', seats: [1, 2], action: { attr: 'data-uwe-remove', text: '×', label: 'Remove %s', cls: 'c' } });
    ok(/data-uwe-remove="3" aria-label="Remove Mon 07:30 RIDE 45 · Alex Hart">×</.test(row), 'the × says which class it removes');
    ok(/>RIDE 45<\/span><span class="usual-week-edit-sub">Alex Hart · Oxford Circus<\/span>/.test(row), 'the class, then who and where');
    eq((row.match(/aria-pressed="(true|false)" aria-label="[^"]+"/g) || []), ['aria-pressed="false" aria-label="1 spot"', 'aria-pressed="true" aria-label="2 spots"'], 'the spot switch: the saved count is the pressed one, each named in words');
    const four = u._uwEditRowHtml(en, { index: 0, seats: [1, 2, 3, 4], action: { attr: 'a', text: '×', label: 'Remove %s', cls: 'c' } });
    ok(/class="usual-week-edit-row is-wide"/.test(four) && four.indexOf('usual-week-edit-seats') > four.indexOf('Remove Mon') && !/is-wide/.test(row), 'three or four spot choices take a line of their own, clear of the ×');
    const evil = '<img src=x onerror="a">';
    const bad = u._uwEditRowHtml({ dayOfWeek: 'z', hour: 'x', label: evil, locName: evil, seats: evil }, { index: 0, note: evil, action: { attr: 'a', text: 'Add', label: 'Add %s', cls: 'c' } });
    ok(!/<img/.test(bad) && !/onerror="a"/.test(bad), 'stored and API text is escaped wherever it is printed');
    eq([{ past: 6, ahead: 2 }, { past: 1, ahead: 1 }, { past: 0, ahead: 3 }].map(u._uwHabitNote), ['6 times in the last 8 weeks, 2 booked ahead', 'Once in the last 8 weeks, 1 booked ahead', '3 booked ahead'], 'why a habit is offered');
    const was = { instructorId: 101, locationId: 1 }, change = (h) => u._uwChangeNote(was, h);
    eq([change({ label: 'RIDE 45 · Bea Collins', instructorId: 102, locationId: 1, locName: 'Oxford Circus' }), change({ label: 'RIDE 45 · Alex Hart', instructorId: 101, locationId: 3, locName: 'Clapham' })],
      ['Lately with Bea Collins', 'Lately at Clapham'], 'only what changed is said');
    eq(change({ label: 'RIDE 45', instructorId: 102, locationId: 3, locName: '' }), 'Lately with someone else at another studio', 'a change the card counts always has words, so it always has its button');
    eq(Object.keys(u._uwPlainEntry(Object.assign({ past: 3, ahead: 1, score: 9 }, en))), ['dayOfWeek', 'hour', 'minute', 'locationId', 'eventTypeId', 'instructorId', 'label', 'locName', 'seats'], 'only a template entry\'s own fields are stored');
    const now = { habits: [E(1, 7, 201, 101, 1)], held: [E(2, 7, 201, 101, 1), E(3, 7, 201, 101, 1)] };
    eq([u._uwEditorStart([E(5, 7, 201, 101, 1), null, {}], now), u._uwEditorStart([], now), u._uwEditorStart([], { habits: [], held: now.held }), u._uwEditorStart([], { habits: [], held: [] })].map((l) => l.map((e) => e.dayOfWeek)),
      [[5], [1], [2, 3], []], 'it opens on the saved week, else the habits, else what is booked, else empty');
    eq([0, 1, 3].map(u._uwSaveLabel), ['Save', 'Save 1 class', 'Save 3 classes'], 'the button counts what it saves');
  }

  t.section('Usual week: the editor stores on Save alone, and never books');
  {
    const ed = tabs.slice(tabs.indexOf('window.editUsualWeek = function'), tabs.indexOf('// ── pure:usual-week-sheet:start'));
    ok(ed.length > 3000 && !/apiFetch|submitBooking|bookClass|joinWaitlist|bookWeeklyTemplate|bookTemplateWeek/.test(ed), 'nothing in it can book, join or claim');
    eq([(ed.match(/saveWeeklyTemplate\(draft\)/g) || []).length, ed.indexOf('saveWeeklyTemplate(draft)') > ed.indexOf('function save() {')], [1, true], 'one write of the week, in save()');
    ok(/String\(me\.id\) === String\(owner\.id\)/.test(ed) && ed.indexOf('if (!mine)') !== -1 && ed.indexOf('if (!mine)') < ed.indexOf('saveWeeklyTemplate(draft)'), 'another member signed in under the sheet: their week is not overwritten');
    ok(/localStorage\.getItem\(DATA_OWNER_KEY\) === String\(owner\.id\)/.test(ed), '…but a session that only ended does not cost the member their edits');
    ok(/'history:synced'\]\.forEach\(function \(evt\) \{\s*PsycleEvents\.on\(evt, function \(\) \{ try \{ renderUsualWeekCard/.test(tabs), 'the card is read again when a history sync brings new habits');
    ok(/JSON\.stringify\(_usualWeekTemplate\(\)\) !== JSON\.stringify\(draft\)/.test(ed), 'a full or blocked store is reported, not toasted as saved');
    ok(/if \(st\.closed \|\| seq !== st\.seq\) return;/.test(ed), 'a slow timetable answer for a day already left is dropped');
  }

  t.section('Page zoom: locked in the native apps, left to the browser on the web');
  {
    const view = (f) => (t.readSource(f).match(/<meta name="viewport" content="([^"]*)"/) || [])[1] || '';
    ['psycle-finder.html', 'login.html'].forEach((f) => {
      ok(/maximum-scale=1\.0, user-scalable=no/.test(view('ios-app/www/' + f)), 'ios-app/www/' + f + ' cannot be zoomed: Capacitor turns the pinch off as soon as a zoom begins, so there was no way back out');
      ok(view(f) && !/maximum-scale|user-scalable/.test(view(f)), f + ' on the web still can (a reader who needs it larger)');
    });
    ok(/throw new Error\(`\[build\] no viewport tag to lock/.test(t.readSource('ios-app/build.js')), 'the build stops if the tag it locks has gone');
    ok(/^html \{ touch-action: manipulation; \}$/m.test(t.readSource('css/styles.css')), 'a double tap is two taps');
    const stuck = [];
    t.fs.readdirSync(t.path.join(t.REPO_ROOT, 'css')).filter((f) => f.endsWith('.css')).forEach((f) => {
      (t.readSource('css/' + f).replace(/\/\*[\s\S]*?\*\//g, '').match(/touch-action:[^;}]+/g) || []).forEach((d) => { if (/pan-/.test(d) && !/pinch-zoom/.test(d)) stuck.push(f + ' ' + d); });
    });
    eq(stuck, [], 'every pan-only area still lets a zoomed page be pinched back');
  }
};
