/* Prüft jede Lektion mit dem Interpreter der Seite: läuft sie, stimmt das Ergebnis, stimmen die Aussagen darüber? */
const { pruefe, gleich, lauf, zahlen, zufall, folge, alleFolgen } = require('./hilfe');
const nach = Object.fromEntries(ALGOS.map(a => [a.id, a])), beide = a => [a, a.java];
const aus = r => r.error ? 'FEHLER ' + JSON.stringify(r.error) : JSON.stringify([r.result.ergebnis, r.result.a, r.out]);
const istSort = a => /-sort|quicksort/.test(a.id);

/* ---------- Jede Lektion läuft, C++ und Java liefern dasselbe, Sortierungen stimmen ---------- */
for (const a of ALGOS) [a.start, ...a.tests].forEach((t, i) => {
  const c = lauf(a, t), j = lauf(a.java, t);
  pruefe(`${a.id} ${i}: C++ gleich Java`, !c.error && !j.error && aus(c) === aus(j), aus(c) + ' <> ' + aus(j));
  if (istSort(a) && t.a) gleich(`${a.id} ${i}: sortiert`, zahlen(c), [...t.a].sort((x, y) => a.opt && a.opt.ab ? y - x : x - y));
});
for (const g of GRAPHS) if (g.cppCode) g.cppCode.tests.forEach((t, i) => {
  const c = lauf(g.cppCode, t), j = lauf(g.javaCode, t);
  pruefe(`${g.id} ${i}: C++ gleich Java`, !c.error && !j.error && aus(c) === aus(j), aus(c) + ' <> ' + aus(j));
});

/* ---------- MaxTeilSum: gegen „alle Teilfolgen ausprobieren“ ---------- */
const besteFolge = a => { let b = -Infinity; a.forEach((_, i) => { let s = 0; for (let j = i; j < a.length; j++) b = Math.max(b, s += a[j]); }); return b; };
const besteFlaeche = M => {
  let b = -Infinity;
  for (let o = 0; o < M.length; o++) for (let l = 0; l < M[0].length; l++) for (let u = o; u < M.length; u++) for (let r = l; r < M[0].length; r++) {
    let s = 0; for (let z = o; z <= u; z++) for (let i = l; i <= r; i++) s += M[z][i];
    b = Math.max(b, s);
  }
  return b;
};
for (let q = 0; q < 40; q++) {
  const a = folge(zufall(1, 9), -9, 9), M = Array.from({ length: zufall(1, 4) }, () => 0), n = zufall(1, 5); M.forEach((_, z) => M[z] = folge(n, -9, 9));
  for (const id of ['maxteilsum1', 'maxteilsum2', 'maxteilsum3', 'maxteilsum4']) beide(nach[id]).forEach(v => gleich(`${id} ${v.lang} [${a}]`, +lauf(v, { a }).result.ergebnis, besteFolge(a)));
  beide(nach.maxteilsum2d).forEach(v => gleich(`maxteilsum2d ${v.lang} ${JSON.stringify(M)}`, +lauf(v, { a: M }).result.ergebnis, besteFlaeche(M)));
}

/* ---------- Stabil oder nicht: Der Interpreter verfolgt, wo jeder Wert am Anfang stand ---------- */
const FOLGEN = [2, 3, 4, 5].flatMap(n => alleFolgen(n, [1, 2, 3])).filter(a => new Set(a).size > 1 && new Set(a).size < a.length);
const vertauscht = r => { const w = zahlen(r), m = r.marken.a || []; return w.some((v, i) => w.some((x, k) => k > i && x === v && m[i] > m[k])); };
for (const a of ALGOS.filter(a => istSort(a) && a.stabil !== undefined)) beide(a).forEach(v => {
  const L = FOLGEN.map(f => [f, lauf(v, { a: f })]), schlecht = L.filter(([, r]) => vertauscht(r));
  if (a.stabil === null) return pruefe(`${a.id} ${v.lang}: bewegt keine Werte`, L.every(([, r]) => (r.marken.a || [undefined]).every(m => m === undefined)));
  if (a.stabil) pruefe(`${a.id} ${v.lang}: stabil`, !schlecht.length, schlecht[0] && schlecht[0][0]);
  else pruefe(`${a.id} ${v.lang}: es gibt ein Gegenbeispiel`, schlecht.length > 0);
});

/* ---------- „Diese Zeilen sind anders“: Folie minus alte plus neue Zeilen ergibt genau die Fassung ---------- */
const kahl = t => t.split('\n').map(l => l.replace(/\s*\/\/.*$/, '').replace(/\s+/g, '')).filter(Boolean);
for (const a of ALGOS.filter(a => a.von && !a.woher)) beide(a).forEach(v => {
  const folie = a.java === v ? nach[a.von].java : nach[a.von], H = unterschied(folie.full, v.full), weg = new Set(H.flatMap(h => h.alt.map(z => z[0]))), neu = new Set(H.flatMap(h => h.neu.map(z => z[0])));
  const rest = (t, ohne) => kahl(t.split('\n').map((l, i) => ohne.has(i + 1) ? '' : l).join('\n'));
  gleich(`${a.id} ${v.lang}: unveränderte Zeilen`, rest(folie.full, weg), rest(v.full, neu));
  pruefe(`${a.id} ${v.lang}: es gibt einen Unterschied und einen Text dazu`, H.length > 0 && a.fix && a.marke && a.herkunft);
});

/* ---------- Vergleiche zählen ---------- */
const auf28 = Array.from({ length: 28 }, (_, i) => i + 1), ab28 = [...auf28].reverse();
gleich('Insertion Sort, 28 Werte absteigend', lauf(nach['insertion-sort'], { a: ab28 }).cmp, 378);
gleich('Insertion Sort, 28 Werte aufsteigend', lauf(nach['insertion-sort'], { a: auf28 }).cmp, 27);
gleich('Selection Sort, 9 Werte', lauf(nach['selection-sort'], { a: [9, 8, 7, 6, 5, 4, 3, 2, 1] }).cmp, 45);
