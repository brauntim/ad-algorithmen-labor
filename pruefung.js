/* Strenge Wertung für „Lücken“ und „Selbst coden“.
   Lücke:        Eine andere Schreibweise zählt nur, wenn der Ablauf Schritt für Schritt gleich ist (Zeilen, Entscheidungen, gelesene und
                 geschriebene Werte, Vergleiche). Ein richtiges Ergebnis allein reicht nicht.
   Selbst coden: Das Ergebnis muss stimmen UND es muss dasselbe Verfahren sein (Vergleiche, gleiche Werte, Zugriffe, Rekursion, Wachstum).
   Ohne Browser benutzbar, damit tests/streng.js alles prüfen kann. */
(function (root) {
const Cpp = root.Cpp;
/* ---------- Eingaben: die sichtbaren Tests, dazu Randfälle, die nur im Hintergrund laufen ---------- */
const F = L => L.map(a => ({ a })), O = L => L.map(ops => ({ ops }));
const SORT = F([[1], [2, 2], [2, 1, 2], [1, 2, 2, 1], [2, 2, 1], [1, 1, 2, 2, 3], [3, 3, 1, 2], [3, 3, 3, 3, 3], [1, 2, 3, 4, 5, 6, 7, 8], [8, 7, 6, 5, 4, 3, 2, 1], [5, 3, 5, 1, 5, 2, 4, 5, 3], [2, 9, 4, 7, 1, 8, 3, 6, 5, 10, 12, 11, 2]]);
const NEGATIV = F([[0, -3, 5, -3, 0, 2], [-1, -2, -3]]);
const SUMME = F([[0], [-1], [0, 0], [-1, 0, -2], [2, -2, 3], [-3, 4, -1, 4, -9, 6], [5, -5, 5, -5, 5], [-2, 1, -3, 4, -1, 2, 1, -5, 4], [3, 1, -9, 2, 2, 2], [1, 2, 3, 4, 5], [6, -7, 8, 9, -20, 3, 14]]);
const MATRIX = F([[[0]], [[-3]], [[1, -1], [-1, 1]], [[-1, -2], [-3, 0]], [[2, 2, 2]], [[1], [2], [-9], [4]], [[-1, 5, -2], [3, -9, 4], [2, 2, 2], [-7, 1, 6]]]);
const N = L => L.map(n => ({ n })), kn = (name, n, E) => ({ name, n, E });
const TEXT = [['A', 'A'], ['AAAAAA', 'AAA'], ['ABABABAB', 'ABAB'], ['ABCABCABC', 'CAB'], ['BANANE', 'NE'], ['BBBBA', 'A'], ['ABBBB', 'AB'], ['XYZ', 'XYZ'], ['EIN, ZWEI, EIN', 'EIN'], ['AB', 'ABC'], ['CABAB ABBAB', 'ABBAB'], ['TESTTEXT', 'TT']].map(([t, m]) => ({ t, m }));
const UNGERICHTET = [kn('ein Knoten', 1, []), kn('zwei Knoten', 2, [[0, 1, 3]]), kn('Kreis mit 6 Knoten', 6, [[0, 1, 4], [1, 2, 8], [2, 3, 3], [3, 4, 6], [4, 5, 1], [0, 5, 7]]), kn('Gitter 2 mal 3', 6, [[0, 1, 5], [1, 2, 9], [3, 4, 2], [4, 5, 11], [0, 3, 1], [1, 4, 7], [2, 5, 3]]), kn('gleiche Gewichte', 4, [[0, 1, 2], [0, 2, 2], [1, 2, 2], [1, 3, 2], [2, 3, 2]])];
const GEWICHTET = [kn('ein Knoten', 1, []), kn('zwei Wege gleich lang', 4, [[0, 1, 1], [0, 2, 2], [1, 3, 3], [2, 3, 2]]), kn('Gewicht 0', 3, [[0, 1, 0], [1, 2, 0], [0, 2, 1]]), kn('spätere Verbesserung', 5, [[0, 1, 9], [0, 2, 2], [2, 1, 3], [1, 3, 1], [2, 3, 7], [3, 4, 2], [2, 4, 9]])];
const ZUSATZ = {
  ggt: [[1, 1], [1, 9], [9, 1], [48, 36], [89, 55], [35, 64], [7, 49]].map(([a, b]) => ({ a, b })), fib: N([4, 5, 6, 10]), 'fib-rek': N([4, 5, 6, 9]), hanoi: N([5]),
  maxteilsum1: SUMME, maxteilsum2: SUMME, maxteilsum3: SUMME, maxteilsum4: SUMME, maxteilsum2d: MATRIX,
  stapel: O(['p t 1', '1 2 3 4 5 t 6 t p p p p p p', '1 1 p 1 p p', '5 6 p 7 t 8 t p p p']), schlange: O(['1 2 3 4 5 d d d d d d', '1 d d 2 3 d 4 5 6 d 7 8 d d', '1 1 1 1 1 1 d 2 d']),
  liste: O(['1 -1 2', '1 1 -1', '1 2 -2 3', '4 5 6 -5 -4 -6 7', '1 2 1 3 1 -1 4', '3 -4 3 -3 -3']), suchbaum: O(['5', '5 5 5 ?5', '3 1 2 ?0 ?1 ?2 ?3 ?4', '8 4 12 2 6 10 14 1 3 ?6 ?7 ?14 ?15', '1 3 2 ?2']),
  'avl-baum': O(['1', '2 1 3', '1 2 3 4 5 6 7 8 9', '5 5 5 5', '50 20 70 10 30 25', '50 30 80 70 90 60', '10 20 15 5 7 6', '9 3 12 1 5 4 11 14 13 6 2']),
  'naive-suche': TEXT, 'boyer-moore': TEXT,
  'floyd-warshall': F([[[0, 1], ['x', 0]], [[0, 2, 'x'], ['x', 0, 2], [4, 'x', 0]], [[0, 1, 4], ['x', 0, 3], ['x', 'x', 0]], [[0, 'x', 'x', 'x', 1], [1, 0, 'x', 'x', 'x'], ['x', 1, 0, 'x', 'x'], ['x', 'x', 1, 0, 'x'], ['x', 'x', 'x', 1, 0]], [[0, 4, -1], [-2, 0, 'x'], ['x', 3, 0]], [[0, 0, 1], [0, 0, 'x'], ['x', -1, 0]]]),
  bfs: UNGERICHTET, dfs: UNGERICHTET, kruskal: UNGERICHTET, prim: UNGERICHTET, dijkstra: GEWICHTET, 'bellman-ford': [...GEWICHTET, kn('Zyklus, nicht erreichbar', 4, [[0, 1, 2], [2, 3, -3], [3, 2, 1]]), kn('Zyklus der Länge 0', 3, [[0, 1, 1], [1, 2, -2], [2, 1, 2]])],
  topo: [kn('ein Knoten', 1, []), kn('zwei Teile', 5, [[4, 0], [1, 2], [1, 3], [3, 2]]), kn('Kette vorwärts', 5, [[0, 1], [1, 2], [2, 3], [3, 4]])],
};
const HEAPOPS = [[[5], 'x'], [[5], '+3 x x'], [[3, 3, 3], 'x x'], [[1, 2, 3, 4, 5, 6, 7], 'x +9 x'], [[7, 6, 5, 4, 3, 2, 1], '0=0 3=9 x'], [[2, 8, 4, 8, 1], '+8 x -1'], [[9, 1, 8, 2, 7], '-0 -1 +5'], [[12, 5, 9, 3, 8, 10, 6, 4], '-3 -0 2=1 7=13'], [[1], 'm +2 m'], [[4, 9, 2, 6], 'm -3'], [[4, 4], '+4 +3 +5 x'], [[3, 3, 3], '+3 +3 x']].map(([a, ops]) => ({ a, ops }));
/* Randfälle, die der Treiber von selbst nicht erreicht: Teilfeld ab Index von, anderer Startknoten, anderer Faktor c bei Map Sort */
const treiber = (A, t) => { let d = A.driver(t); if (t.von) d = d.replace(/\(a, ?0, ?/, `(a,${t.von},`); if (t.start) d = d.replace(/(G\.(?:BFS|MST_Prim|Dijkstra|BellmannFord)\()0\)/, `$1${t.start})`); if (t.c) d = d.replace(/1\.0\)/, t.c + ')'); return d; };
const lauf = (A, src, t, mehr) => Cpp.run(src + '\n' + treiber(A, t), { lang: A.lang, quiet: A.quiet, hilfs: A.hideArr, ab: A.givenLines, ...mehr });
const B0 = /^(bfs|prim|dijkstra|bellman-ford)$/, wurzel = A => A.von || A.id, zusatzCache = new Map();
function zusatz(A) {
  const k = A.id + A.lang; if (zusatzCache.has(k)) return zusatzCache.get(k);
  let L = ZUSATZ[wurzel(A)] || (wurzel(A) === 'heap-ops' ? HEAPOPS : A.view === 'bars' || A.view === 'heap' ? [...SORT, ...NEGATIV] : []);
  if (/\(a, ?0, ?/.test(A.driver(A.tests[0])) && (A.view === 'bars' || A.view === 'heap') && wurzel(A) !== 'heap-ops') L = [...L, { a: [9, 1, 5, 2, 7, 2, 6, 3], von: 2 }, { a: [4, 8, 1, 1, 3], von: 1 }, { a: [1, 9, 9, 6, 4, 7, 5, 8, 3, 2], von: 3 }];
  if (wurzel(A) === 'map-sort') L = [...L, ...F([[0, 3, 1], [0, 0, 9, 4], [7, 0]]), { a: [5, 1, 6, 2, 3, 7], c: '1.5' }, { a: [0, 40, 3, 39, 2, 2], c: '2.0' }];
  if (B0.test(A.id)) L = [...L, ...A.tests.slice(0, 3).map(t => ({ ...t, start: 2 })), ...L.filter(t => t.n > 2).map(t => ({ ...t, start: 1 }))];
  L = L.filter(t => { if (t.a && A.min !== undefined && t.a.flat().some(x => x < A.min)) return false; if (wurzel(A) === 'map-sort' && new Set(t.a).size < 2) return false; try { if (A.pruefe) A.pruefe(t); } catch { return false; } return !lauf(A, A.full, t).error; });
  zusatzCache.set(k, L); return L;
}
const alle = A => [...A.tests, ...zusatz(A)];

/* ---------- Ergebnisse vergleichen ---------- */
const roh = r => r.error ? null : JSON.stringify([r.result.ergebnis, r.result.a, r.out]);
/* Topologische Sortierung: jede Reihenfolge zählt, in der alle Kanten nach rechts zeigen */
function topoOk(t, out) {
  const L = out.trim().split(/\s+/).filter(Boolean).map(Number); if (L.length !== t.n || new Set(L).size !== t.n || L.some(x => !(x >= 0 && x < t.n))) return false;
  const an = []; L.forEach((v, i) => an[v] = i); return t.E.every(([u, v]) => an[u] < an[v]);
}
/* gleich: dasselbe wie die Vorlage. gueltig: anders, aber auch richtig */
function ergebnis(A, t, r, soll) {
  if (r.error || soll.error) return 'falsch'; if (roh(r) === roh(soll)) return 'gleich';
  if (A.id === 'topo') return topoOk(t, r.out) ? 'gueltig' : 'falsch';
  // Negativer Zyklus: Distanzen und Vorgänger bedeuten dann nichts, gewertet wird nur, dass er erkannt ist
  if (A.id === 'bellman-ford') { const [a, b] = [r, soll].map(x => x.out.split('\n')[0].trim()); if (b === 'negativer Zyklus') return a === b ? 'gueltig' : 'falsch'; }
  // Gleich gute Alternativen: anderer Vorgänger bei gleicher Distanz, anderer minimaler Spannbaum bei gleichen Gewichten
  if (['bfs', 'dijkstra', 'bellman-ford'].includes(A.id)) return wegeOk(A, t, r.out, soll.out) ? 'gueltig' : 'falsch';
  if (['prim', 'kruskal'].includes(A.id)) return mstOk(A, t, r.out, soll.out) ? 'gueltig' : 'falsch';
  return 'falsch';
}
const zeile = (out, n) => { const z = out.split('\n').find(l => l.startsWith(n + ': ')); return z ? z.slice(n.length + 2).trim().split(/\s+/) : null; };
function wegeOk(A, t, out, soll) {
  const d = zeile(out, 'dist'), p = zeile(out, 'pred'), ds = zeile(soll, 'dist'), kopf = o => o.split('\n').filter(l => !/^(dist|pred): /.test(l)).join('\n'); if (!d || !p || !ds || d.join() !== ds.join() || p.length !== t.n || kopf(out) !== kopf(soll)) return false;
  const s = t.start || 0, w = (u, v) => t.E.some(([a, b, g]) => (a === u && b === v || A.id === 'bfs' && a === v && b === u) && +d[u] + (A.id === 'bfs' ? 1 : g) === +d[v]);
  return p.every((x, v) => { if (v === s || d[v] === 'oo') return x === '-1'; let q = v, k = 0; while (q !== s) { const u = +p[q]; if (!(u >= 0) || d[u] === 'oo' || !w(u, q) || ++k > t.n) return false; q = u; } return true; });
}
function mstOk(A, t, out, soll) {
  const kanten = o => A.id === 'kruskal' ? (o.match(/\(\d+,\d+\)/g) || []).map(k => k.match(/\d+/g).map(Number)) : (zeile(o, 'pred') || []).flatMap((u, v) => +u >= 0 ? [[+u, v]] : []);
  const g = K => K.reduce((s, [u, v]) => { const e = t.E.find(([a, b]) => a === u && b === v || a === v && b === u); return e ? s + e[2] : NaN; }, 0), K = kanten(out), S = kanten(soll), m = Array.from({ length: t.n }, (_, i) => i), f = x => m[x] === x ? x : f(m[x]);
  if (K.length !== S.length || g(K) !== g(S)) return false; if (A.id === 'prim') { const k = zeile(out, 'key'); if (!k || k.some((x, v) => x !== 'oo' && +x !== (+zeile(out, 'pred')[v] >= 0 ? g([[+zeile(out, 'pred')[v], v]]) : 0))) return false; }
  return K.every(([u, v]) => { const a = f(u), b = f(v); m[a] = b; return a !== b; });
}
const refCache = new Map();
const ref = (A, t, spur) => { const k = (spur ? 's' : 'r') + A.id + A.lang + JSON.stringify(t); if (!refCache.has(k)) refCache.set(k, lauf(A, A.full, t, { spur })); return refCache.get(k); };
const eingabe = t => eingabe0(t) + (t.von ? ` (sortiert ab Index ${t.von})` : '') + (t.start ? `, Start bei v${t.start}` : '') + (t.c ? ` mit c = ${t.c.replace('.', ',')}` : '');
const eingabe0 = ({ von, start, c, ...t }) => t.name ? `„${t.name}“` : Object.values(t).map(v => Array.isArray(v) ? JSON.stringify(v).replace(/"x"/g, '∞').replace(/,/g, ', ') : `„${v}“`).join(' und ');

/* ---------- Ablauf Schritt für Schritt vergleichen ---------- */
const kern = s => [s.line, s.kind, s.res, s.W.join('\u0007'), s.R.join('\u0007'), s.cmp, s.aus, s.rv].join('\u0008');
const wert = v => v === undefined ? 'nichts' : v === '-2147483648' ? 'die kleinste int-Zahl' : v === '2147483647' ? '∞ (größte int-Zahl)' : /^#/.test(v) ? 'ein Objekt' : v === '?' ? 'nichts' : v.replace(/^(-?\d+)d$/, '$1.0').replace(/d$/, '').replace('.', ',');
const vgl = n => n === 1 ? '1 Vergleich mit einem Wert aus dem Feld' : `${n} Vergleiche mit Werten aus dem Feld`;
const jn = x => x ? 'wahr' : 'falsch';
function unterschied(a, b, feldA, feldB) {      // a: Vorlage, b: eigene Fassung
  const n = Math.min(a.length, b.length); let i = 0; while (i < n && kern(a[i]) === kern(b[i])) i++;
  if (i === a.length && i === b.length) return null;
  const x = a[i], y = b[i]; if (!x) return 'Dein Ablauf hat mehr Schritte.'; if (!y) return 'Dein Ablauf ist früher zu Ende.';
  const wo = `Zeile ${x.line}: `; if (x.line !== y.line) return `Statt in Zeile ${x.line} geht es bei dir in Zeile ${y.line} weiter.`;
  if (x.kind === 'cond' && x.res !== y.res) return `${wo}Die Bedingung ist in der Vorlage ${jn(x.res)}, bei dir ${jn(y.res)}.`;
  const nurA = x.W.filter(w => !y.W.includes(w)), nurB = y.W.filter(w => !x.W.includes(w)), ruf = w => { const [f, p] = w.slice(1).split('\u0002'); return `${f}(${p.split('\u0006').map(q => q.split('\u0005')).filter(q => q[1] && !/^#/.test(q[1])).map(q => q[0] + ' = ' + wert(q[1])).join(', ')})`; };
  const ra = nurA.find(w => w[0] === '\u0004'), rb = nurB.find(w => w[0] === '\u0004'); if (ra && rb && ruf(ra) !== ruf(rb)) return `Aufruf in der Vorlage: ${ruf(ra)}, bei dir: ${ruf(rb)}.`;
  const name = (w, feld) => { const p = w.split('\u0002'); return w[0] === '\u0003' ? [p[1] === 'Größe' ? `Größe von ${feld.get(+p[0].slice(1)) || 'einem Feld'}` : `${feld.get(+p[0].slice(1)) || 'Feld'}[${p[1]}]`, wert(p[2])] : [p[0] || 'eine Variable', wert(p[2])]; };
  const A1 = nurA.filter(w => w[0] !== '\u0004').map(w => name(w, feldA)), B1 = nurB.filter(w => w[0] !== '\u0004').map(w => name(w, feldB));
  if (A1.length || B1.length) { const t = L => L.length ? L.slice(0, 2).map(([n, v]) => `${n} = ${v}`).join(', ') : 'keine Änderung'; if (t(A1) !== t(B1)) return `${wo}In der Vorlage ${t(A1)}, bei dir ${t(B1)}.`; }
  if (x.cmp !== y.cmp) return `${wo}Bis hier ${vgl(x.cmp)} in der Vorlage, bei dir ${y.cmp}.`;
  const L = (R, feld) => R.map(q => { const [f, k] = q.split('\u0002'); return `${feld.get(+f) || 'Feld'}[${k}]`; }), la = L(x.R, feldA), lb = L(y.R, feldB); if (la.join() !== lb.join()) { const nurA = la.filter(q => !lb.includes(q)).join(', '), nurB = lb.filter(q => !la.includes(q)).join(', '); return `${wo}${nurA && nurB ? `Die Vorlage liest ${nurA}, dein Code ${nurB}` : nurA ? `Die Vorlage liest auch ${nurA}, dein Code nicht` : `Dein Code liest auch ${nurB}, die Vorlage nicht`}.`; }
  return `${wo}Hier läuft dein Code anders.`;
}
/* ablauf: null = Schritt für Schritt gleich, sonst { t, text } mit der ersten Eingabe, bei der es abweicht */
function ablauf(A, src) {
  for (const t of alle(A)) { const s = ref(A, t, true), r = lauf(A, src, t, { spur: true, maxOps: Math.max(4000, s.stat.ops * 6) }); if (r.error) return { t, text: r.error.msg }; const u = unterschied(s.spur, r.spur, s.felder, r.felder); if (u) return { t, text: u }; if (roh(s) !== roh(r)) return { t, text: 'Das Ergebnis ist anders.' }; }
  return null;
}

/* ---------- Lücken ---------- */
// Leerzeichen sind egal, außer zwischen zwei Wörtern („int x“ ist nicht „intx“). Groß und klein zählt.
const knapp = s => s.trim().replace(/;$/, '').replace(/−|–/g, '-').replace(/\s+/g, ' ').replace(/ ?([^\w ]) ?/g, '$1').trim();
const sauber = x => { const v = x.replace(/;\s*$/, ''); if (!v.trim() || /[;{}\n]|\/\/|\/\*/.test(v)) return false; let t = 0; for (const c of v) { if (c === '(' || c === '[') t++; else if (c === ')' || c === ']') { if (--t < 0) return false; } } return t === 0; };
/* Steht in der Vorlage ein fester Wert (true, 0, NULL, WEISS), zählt keine Variable, die an dieser Stelle zufällig genauso viel wert ist */
const FEST = /^-?(\d+(\.\d+)?|true|false|NULL|null|[A-Z]{3,}(_[A-Z]+)*)$/, istWert = x => FEST.test(knapp(x)) || /^[-\d+*/() .]+$/.test(x) || /^!?(true|false)$/.test(knapp(x)) || /^(nullptr|INT_MAX|MAX_INT|Integer\.MAX_VALUE)$/.test(knapp(x)) || /^[-\d+*/()A-Z_]+$/.test(knapp(x)) && /[A-Z]{3}/.test(x);
function festOk(soll, ist) { const a = knapp(soll), b = knapp(ist); if (FEST.test(a)) return /^(true|false)$/.test(a) ? /^!?(true|false)$/.test(b) : istWert(b); const m = /^(\w+)=(true|false)$/.exec(a); return !m || new RegExp('^' + m[1] + '=!?(true|false)$').test(b); }
/* Ergebnis: { ok: [je Lücke], art: [...], grund: [...] }.  art: leer, gleich, ablauf, paar, gross, fest, anders, reihenfolge, falsch (mit Gegenbeispiel in grund) */
function luecken(A, werte) {
  const L = [...A.gapCode.matchAll(/⟦([^⟧]*)⟧/g)].map(m => m[1]), parts = A.gapCode.split(/⟦[^⟧]*⟧/), n = L.length, V = L.map((_, k) => (werte[k] || '').trim()), art = Array(n).fill('falsch'), grund = Array(n).fill(null);
  const voll = c => (A.given ? A.given + '\n\n' : '') + c + (A.end ? '\n' + A.end : ''), baue = f => voll(parts.reduce((a, b, i) => a + f(i - 1) + b)), roh1 = k => V[k].replace(/;\s*$/, '');
  const mit = K => baue(i => K.includes(i) ? roh1(i) : L[i]);
  V.forEach((v, k) => { if (!v) art[k] = 'leer'; else if (knapp(v) === knapp(L[k])) art[k] = 'gleich'; });
  const zeilen = []; parts.slice(0, -1).reduce((m, p, k) => zeilen[k] = m + p.split('\n').length - 1, 0);
  // Einzeln, alle anderen Lücken wie in der Vorlage
  const einzeln = [];
  V.forEach((v, k) => { if (art[k] !== 'falsch' || !sauber(v)) return; if (knapp(v).toLowerCase() === knapp(L[k]).toLowerCase()) { art[k] = 'gross'; return; } if (!festOk(L[k], v)) { art[k] = 'fest'; return; } const u = einzeln[k] = ablauf(A, mit([k])); if (!u) art[k] = 'ablauf'; });
  // Lücken einer Zeile gehören zusammen: swap(a, p, i) tauscht dasselbe wie swap(a, i, p)
  const zusammen = {};
  new Set(zeilen).forEach(z => { const K = zeilen.flatMap((x, k) => x === z ? [k] : []), anders = K.filter(k => art[k] === 'falsch'); if (!anders.length || K.length < 2 || !K.every(k => art[k] === 'gleich' || sauber(V[k]))) return; const u = ablauf(A, mit(K)); if (!u) K.forEach(k => { if (art[k] !== 'gleich') art[k] = 'paar'; }); else zusammen[z] = { K, u }; });
  const ergebnisOk = src => alle(A).every(t => ergebnis(A, t, lauf(A, src, t, { maxOps: 60000 }), ref(A, t)) !== 'falsch');
  V.forEach((v, k) => {
    if (art[k] !== 'falsch' || !sauber(v)) return; const teile = roh1(k).split('&&');
    if (ergebnisOk(mit([k]))) { art[k] = 'anders'; grund[k] = einzeln[k]; return; }
    const z = zusammen[zeilen[k]]; if (z && z.K.filter(q => art[q] !== 'gleich').length > 1 && ergebnisOk(mit(z.K))) { art[k] = 'anders'; grund[k] = z.u; return; }
    if (teile.length === 2 && !ablauf(A, baue(i => i === k ? teile[1] + '&&' + teile[0] : L[i]))) { art[k] = 'reihenfolge'; grund[k] = { teile, fehler: alle(A).map(t => lauf(A, mit([k]), t, { maxOps: 60000 }).error).find(Boolean) }; }
  });
  // Falsch: ein Gegenbeispiel mit Soll und Ist, das verrät die Lösung nicht
  V.forEach((v, k) => { if (art[k] !== 'falsch') return; if (!sauber(v)) { grund[k] = { zeichen: 1 }; return; } for (const t of alle(A)) { const r = lauf(A, mit([k]), t, { maxOps: 60000 }), soll = ref(A, t); if (ergebnis(A, t, r, soll) === 'falsch') { grund[k] = { t, r, soll }; return; } } });
  const ok = art.map(a => a === 'gleich' || a === 'ablauf' || a === 'paar');
  // Zum Schluss alles zusammen: Was einzeln passt, muss auch gemeinsam denselben Ablauf haben
  if (ok.every(Boolean) && art.some(a => a !== 'gleich')) { const u = ablauf(A, baue(i => roh1(i))); if (u) art.forEach((a, k) => { if (a !== 'gleich') { ok[k] = false; art[k] = 'anders'; grund[k] = u; } }); }
  return { ok, art, grund, loesung: L, werte: V };
}

/* ---------- Selbst coden ---------- */
/* Aufrufe, die zum Verfahren gehören: gleich oft wie in der Vorlage */
const RUFE = { bfs: ['enqueue', 'dequeue'], dfs: ['DFSVisit'], topo: ['DFSVisit'], prim: ['ExtractMin'], dijkstra: ['ExtractMin'], kruskal: ['SortiereKanten', 'Vereinige'] }, WAS = { enqueue: 'die Schlange', dequeue: 'die Schlange', ExtractMin: 'den Heap' };
const ohneText = c => c.replace(/\/\/.*$/gm, '').replace(/\/\*[^]*?\*\//g, '');
const marken = r => JSON.stringify((r.marken && r.marken.a || []).map(x => x === undefined ? null : x));
const LANG = { summe: n => ({ a: Array.from({ length: n }, (_, i) => (i * 7 + 3) % 11 - 5) }), sort: n => ({ a: Array.from({ length: n }, (_, i) => (i * 17 + 5) % 23 + 1) }), ab: n => ({ a: Array.from({ length: n }, (_, i) => n - i) }) };
const paarText = (a, b, A) => { const x = a.trim().split(' '), y = b.trim().split(' '), k = x.findIndex((p, i) => p !== y[i]), z = p => (p || '?').split(':').map(c => A.view === 'text' ? `„${String.fromCharCode(c)}“` : c).join(' mit '); return `Vergleich Nummer ${k + 1} ist dort ${z(x[k])}, bei dir ${z(y[k])}.`; };
/* Selbes Verfahren? null oder { text } */
function verfahren(A, src) {
  const w = wurzel(A), sort = /-sort|quicksort/.test(w), genau = sort || w === 'heap-ops' || A.view === 'text';
  if (A.lang === 'cpp' && /\bdelete\b/.test(ohneText(A.code)) && !/\bdelete\b/.test(ohneText(src.slice(A.given.length)))) return { text: 'In der Vorlage wird der Speicher mit delete wieder freigegeben. Das fehlt bei dir.' };
  let R0 = false, R1 = false, L0 = 0, L1 = 0, S0 = 0, S1 = 0;
  for (const t of alle(A)) {
    const s = ref(A, t), r = lauf(A, src, t, { maxOps: 200000 }), bei = `Bei Eingabe ${eingabe(t)}`; if (r.error) return { t, text: r.error.msg };
    if (genau && s.stat.vgl !== r.stat.vgl) return { t, text: `${bei} braucht die Vorlage ${vgl(s.stat.vgl)}, dein Code ${r.stat.vgl}.${w === 'selection-sort' && r.stat.vgl < s.stat.vgl ? ' In vielen Büchern beginnt j bei i+1, das spart den Vergleich eines Werts mit sich selbst. In der Vorlesung beginnt j bei i.' : ''}` };
    for (const f of RUFE[w] || []) { const a = s.stat.rufe[f] || 0, b = r.stat.rufe[f] || 0; if (a !== b) return { t, text: `${bei} ruft die Vorlage ${f} ${a}-mal auf, dein Code ${b}-mal.${b ? '' : ` Dein Code benutzt ${WAS[f] || 'diese Funktion'} also nicht.`}` }; }
    if (genau && w !== 'heap-ops' && s.stat.paare !== r.stat.paare) return { t, text: `${bei} vergleicht dein Code die Werte in einer anderen Reihenfolge als die Vorlage: ${paarText(s.stat.paare, r.stat.paare, A)}` };
    if (sort && marken(s) !== marken(r)) return { t, text: `${bei} landen gleiche Werte in einer anderen Reihenfolge als bei der Vorlage. ${A.stabil ? 'Die Vorlage ist stabil, dein Code nicht.' : 'Die Werte werden also anders bewegt.'}` };
    if (s.stat.frei !== r.stat.frei) return { t, text: `${bei} gibt die Vorlage ${s.stat.frei}-mal Speicher mit delete frei, dein Code ${r.stat.frei}-mal.` };
    L0 += s.stat.lesen; L1 += r.stat.lesen; S0 += s.stat.schreiben; S1 += r.stat.schreiben;
    R0 = R0 || s.stat.rek; R1 = R1 || r.stat.rek;
  }
  if (R0 !== R1) return { text: R0 ? 'Die Vorlage arbeitet rekursiv (die Funktion ruft sich selbst auf), dein Code nicht.' : 'Dein Code arbeitet rekursiv, die Vorlage mit einer Schleife.' };
  const v = (a, b) => (b + 6) / (a + 6);
  if (v(S0, S1) > 1.5 || v(S0, S1) < .6) return { text: `Über alle Tests schreibt die Vorlage ${S0}-mal in ein Feld, dein Code ${S1}-mal.` };
  if (v(L0, L1) > 3.2 || v(L0, L1) < .3) return { text: `Über alle Tests liest die Vorlage ${L0}-mal aus einem Feld, dein Code ${L1}-mal.` };
  // Lange Eingaben: Wächst der Aufwand gleich schnell?
  const lang = sort ? [[LANG.sort, 12, 36], [LANG.ab, 12, 36]] : /^maxteilsum[1-4]$/.test(w) ? [[LANG.summe, 8, 24]] : w === 'fib-rek' ? [[n => ({ n }), 8, 14]] : w === 'fib' ? [[n => ({ n }), 10, 40]] : w === 'floyd-warshall' ? [[n => ({ a: Array.from({ length: n }, (_, i) => Array.from({ length: n }, (_, k) => i === k ? 0 : (i * 7 + k * 3) % 5 ? (i * 5 + k * 11) % 17 + 1 : 'x')) }), 3, 9]] : w === 'maxteilsum2d' ? [[n => ({ a: Array.from({ length: n }, (_, i) => Array.from({ length: n }, (_, k) => (i * 5 + k * 7) % 9 - 4)) }), 3, 9]] : [];
  if (w === 'ggt') for (const t of [{ a: 1000, b: 1 }, { a: 999, b: 2 }, { a: 610, b: 377 }, { a: 720, b: 480 }]) { const s = lauf(A, A.full, t), r = lauf(A, src, t, { maxOps: 200000 }); if (r.error) return { t, text: r.error.msg }; const g = r.stat.ops / s.stat.ops; if (g > 2.5 || g < .4) return { t, text: `Bei Eingabe ${t.a} und ${t.b} macht die Vorlage ${s.stat.ops} Rechenschritte, dein Code ${r.stat.ops}. Das ist ein anderes Verfahren.` }; }
  if (w === 'suchbaum') { const X = Array.from({ length: 30 }, (_, i) => (i * 17 + 11) % 31 + 1), ein = X.join(' '), such = ein + ' ' + X.map(x => '?' + x).join(' '), kosten = c => { const [a, b] = [ein, such].map(ops => lauf(A, c, { ops }, { maxOps: 400000 })); return a.error || b.error ? Infinity : b.stat.ops - a.stat.ops; }, s = kosten(A.full), r = kosten(src); if (r > 2.5 * s) return { text: `30 Suchen in einem Baum mit 30 Knoten kosten in der Vorlage ${s} Rechenschritte, bei dir ${r}. Deine Suche nutzt die Ordnung im Baum nicht aus.` }; }
  for (const [f, a, b] of lang) {
    const [s0, s1, r0, r1] = [[A.full, a], [A.full, b], [src, a], [src, b]].map(([c, n]) => lauf(A, c, f(n), { maxOps: 400000 })); if (s0.error || s1.error) continue;
    const zu = `Bei ${b} ${w.startsWith('fib') ? 'als Eingabe' : 'Werten'} macht die Vorlage ${s1.stat.ops} Rechenschritte`; if (r0.error || r1.error) return { text: `${zu}, dein Code bricht ab: ${(r0.error || r1.error).msg}` };
    if (v(s1.stat.schreiben, r1.stat.schreiben) > 1.5) return { text: `Bei ${b} Werten schreibt die Vorlage ${s1.stat.schreiben}-mal ins Feld, dein Code ${r1.stat.schreiben}-mal.` };
    const q = (r1.stat.ops / r0.stat.ops) / (s1.stat.ops / s0.stat.ops), g = r1.stat.ops / s1.stat.ops; if (q > 1.35 || q < .74 || g > 2.5 || g < .4) return { text: `${zu}, dein Code ${r1.stat.ops}. Der Aufwand ist also ${g > 1 ? 'deutlich größer' : 'deutlich kleiner'}, das ist ein anderes Verfahren.` };
  }
  return null;
}
/* Ergebnis: T = sichtbare Tests, extra = erster Randfall mit falschem Ergebnis, anders = Ergebnis richtig, aber anderes Verfahren */
function eigen(A, src) {
  const probe = t => { const r = lauf(A, src, t, { maxOps: 60000 }), soll = ref(A, t), e = ergebnis(A, t, r, soll); return { t, r, want: soll, ok: e !== 'falsch', gueltig: e === 'gueltig' }; };
  const T = A.tests.map(probe); if (!T.every(x => x.ok)) return { T, extra: null, anders: null, ok: false };
  const extra = zusatz(A).map(probe).find(x => !x.ok) || null, anders = extra ? null : verfahren(A, src);
  return { T, extra, anders, ok: !extra && !anders };
}
root.Pruefung = { luecken, eigen, ablauf, ergebnis, topoOk, zusatz, alle, knapp, sauber, eingabe };
})(typeof window === 'undefined' ? globalThis : window);
