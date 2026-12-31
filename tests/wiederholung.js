/* Fehler-Wiederholung mit simuliertem Datum */
const { pruefe, gleich } = require('./hilfe'); require('../wiederholung.js'); const W = Wiederholung;
const kurz = e => e && [e.s, e.f];
let e = W.falsch(undefined, '2026-12-31', 1, 'x'); gleich('falsch: morgen wieder, über den Jahreswechsel', kurz(e), [1, '2027-01-01']);
gleich('am selben Tag richtig: bleibt eingeplant', W.richtig(e, '2026-12-31', 2), e); gleich('noch einmal falsch am selben Tag: unverändert', W.falsch(e, '2026-12-31', 3, 'x'), e);
pruefe('heute noch nicht fällig', !W.faellig(e, '2026-12-31') && W.faellig(e, '2027-01-01') && W.faellig(e, '2027-01-05'));
let a = W.richtig(e, '2027-01-01', 4); gleich('richtig: Stufe 2 nach 3 Tagen', kurz(a), [2, '2027-01-04']); gleich('vor dem Termin richtig: keine Stufe geschenkt', W.richtig(a, '2027-01-03', 5), a);
let b = W.richtig(a, '2027-01-04', 6); gleich('richtig: Stufe 3 nach 7 Tagen', kurz(b), [3, '2027-01-11']); gleich('danach erledigt', kurz(W.richtig(b, '2027-01-11', 7)), [0, null]);
gleich('zu spät beantwortet: gezählt wird ab dem echten Tag', kurz(W.richtig(a, '2027-01-08', 6)), [3, '2027-01-15']);
gleich('Stufe 3 falsch: zurück auf Stufe 1', kurz(W.falsch(b, '2027-01-11', 7, 'x')), [1, '2027-01-12']); gleich('Stufe 2 vorzeitig falsch: Stufe 1', kurz(W.falsch(a, '2027-01-02', 7, 'x')), [1, '2027-01-03']); gleich('erledigt und wieder falsch: Stufe 1', kurz(W.falsch(W.richtig(b, '2027-01-11', 7), '2027-01-13', 8, 'x')), [1, '2027-01-14']);
/* Tageslimit und Reihenfolge */
const S = { quick: { wdh: {} }, heap: { wdh: {} }, leer: { done: {} }, einstellung: { lang: 'java' } }; for (let i = 0; i < 9; i++) S.quick.wdh['gaps:' + i] = { s: i % 3 + 1, f: '2027-01-0' + (1 + i % 4), t: 'x', at: 1 }; for (let i = 0; i < 9; i++) S.heap.wdh['gaps:' + i] = { s: 1, f: i < 5 ? '2027-01-03' : '2027-01-09', t: 'x', at: 1 };
let L = W.heute(S, '2027-01-05'); gleich('höchstens 10 am Tag', L.length, 10); pruefe('niedrige Stufe zuerst, dann die ältesten', L.every((x, i) => !i || x.e.s > L[i - 1].e.s || x.e.s === L[i - 1].e.s && x.e.f >= L[i - 1].e.f), L.map(x => kurz(x.e)));
for (let i = 0; i < 4; i++) { const { id, k, e } = W.heute(S, '2027-01-05')[0]; S[id].wdh[k] = i % 2 ? W.richtig(e, '2027-01-05', 9) : W.falsch(e, '2027-01-05', 9, 'x'); } gleich('4 erledigt: noch höchstens 6', W.heute(S, '2027-01-05').length, 6);
for (let i = 0; i < 6; i++) { const { id, k, e } = W.heute(S, '2027-01-05')[0]; S[id].wdh[k] = W.richtig(e, '2027-01-05', 9); } gleich('10 erledigt: heute nichts mehr', W.heute(S, '2027-01-05').length, 0); pruefe('der Rest rutscht auf morgen', W.heute(S, '2027-01-06').length > 0);
gleich('alter Stand ohne Wiederholungen', W.heute({ 'heap-sort': { done: { s: 1, l: 1 }, gaps: ['a'] } }, '2027-01-05'), []);
gleich('lokaler Tag kurz nach Mitternacht', W.tag(new Date(2027, 0, 5, 0, 30)), '2027-01-05'); gleich('Monatswechsel', [W.plus('2026-12-31', 1), W.plus('2027-02-28', 1)], ['2027-01-01', '2027-03-01']);
