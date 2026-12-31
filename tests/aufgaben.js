/* Rechnet jede Zahl in klausuren.js nach. Wo es geht, mit einem zweiten, einfachen Weg statt mit dem Code der Seite. */
const { pruefe, gleich, lauf, schritte, zahlen, zufall, folge, alleFolgen } = require('./hilfe');
const nach = Object.fromEntries([...ALGOS, ...GRAPHS].map(a => [a.id, a]));
const karte = (id, wo) => KLAUSUREN[id].find(k => k.wo.startsWith(wo));
const alle = (k, was) => k.l.filter(x => x[was]).map(x => x[was]), tabelle = (k, i = 0) => alle(k, 'tab')[i];
const code = k => [...k.f, ...k.l].find(x => x.code).code;
const ohneFett = v => +String(v).replace(/\*/g, ''), feld = (s, n = 'a') => s.arrays.find(x => x.name === n).a.map(Number), variable = (s, n) => +s.vars.find(v => v.n === n).v;
const KOPF = '#include <iostream>\nusing namespace std;\nvoid swap(int &x, int &y) { int h = x; x = y; y = h; }\n';
const cpp = (quelle, rumpf) => Cpp.run(`${KOPF}${quelle}\nint main() { ${rumpf} }`, { quiet: ['swap'] });
const auf = a => [...a].sort((x, y) => x - y), texte = k => [...k.f, ...(k.l || [])].flatMap(x => typeof x === 'string' ? [x] : x.ol || []).join(' ');
const nennt = (k, zahlen) => gleich(`${k.wo}: Die Zahlen stehen auch im Text`, texte(k).includes(zahlen.join(', ')), true);

/* ---------- Form: Jede Karte ist vollständig ---------- */
for (const [id, K] of Object.entries(KLAUSUREN)) for (const k of K) {
  pruefe(`${id}, ${k.wo}: vollständig`, nach[id] && ['klausur', 'uebung', 'eigen'].includes(k.q) && k.f.length && (k.offen ? !k.l : k.l.length), k);
  if (k.gehe) pruefe(`${id}, ${k.wo}: Verweis`, !!KLAUSUREN[k.gehe], k.gehe);
  if (k.zeig) pruefe(`${id}, ${k.wo}: Eingabe passt zur Lektion`, Object.keys(k.zeig).every(s => nach[id].felder.some(f => f[0] === s)), k.zeig);
  if (k.fassung) pruefe(`${id}, ${k.wo}: Fassung gibt es`, nach[id].bauten.some(b => b[0] === k.fassung.bau), k.fassung);
  [...k.f, ...(k.l || [])].filter(x => x.code && /[;{]/.test(x.code)).forEach(x => pruefe(`${id}, ${k.wo}: Code auch in Java`, !!x.java));
}

/* ---------- Rekursion ---------- */
{
  const fib = [0, 1, 1]; for (let i = 3; i <= 30; i++) fib[i] = fib[i - 1] + fib[i - 2];
  const w = Math.sqrt(5), phi = (1 + w) / 2, psi = (1 - w) / 2, rufe = n => n < 3 ? 1 : 1 + rufe(n - 1) + rufe(n - 2);
  pruefe('Formel für Fibonacci', fib.slice(1).every((f, i) => Math.round((phi ** (i + 1) - psi ** (i + 1)) / w) === f));
  gleich('Aufrufe: 2f(n) − 1', [1, 2, 3, 5, 8, 12, 20].map(rufe), [1, 2, 3, 5, 8, 12, 20].map(n => 2 * fib[n] - 1));
  const ggt = code(karte('ggt', 'Blatt 1')); let ok = true;
  for (let a = 30; a <= 40; a++) for (let b = 30; b <= 40; b++) { const r = cpp(ggt, `int g = ggT(${a},${b}); int k = kgV(${a},${b});`).result; if (r.g * r.k !== a * b || a % r.g || b % r.g) ok = false; }
  pruefe('ggT · kgV = a · b', ok); gleich('ggT und kgV von 36 und 30', cpp(ggt, 'int g = ggT(36,30); int k = kgV(36,30);').result, { g: '6', k: '180' });
}

/* ---------- MaxTeilSum: verwandte Aufgaben ---------- */
{
  const k = karte('maxteilsum3', 'WiSe 24/25'), [a, L] = tabelle(k).map(z => z.slice(1)), eigen = [];
  a.forEach((v, j) => { eigen[j] = 1 + Math.max(0, ...a.slice(0, j).map((x, i) => x < v ? eigen[i] : 0)); });
  gleich('Längste aufsteigende Teilfolge: Tabelle', L, eigen); gleich('Längste aufsteigende Teilfolge: Code', cpp(code(k), `int a[] = {${a}}; int e = LIS(a, ${a.length});`).result.e, '4');
  const drei = a => { const g = [...a].sort((x, y) => y - x), n = g.length; return Math.max(g[0] * g[1] * g[2], g[0] * g[n - 1] * g[n - 2]); };
  const roh = a => { let b = -Infinity; for (let i = 0; i < a.length; i++) for (let j = i + 1; j < a.length; j++) for (let m = j + 1; m < a.length; m++) b = Math.max(b, a[i] * a[j] * a[m]); return b; };
  gleich('Produkt aus drei Zahlen: Beispiel', drei([-10, -8, 1, 5, 4]), 400);
  pruefe('Produkt aus drei Zahlen: Zufall', Array.from({ length: 2000 }, () => folge(zufall(3, 8), -10, 10)).every(a => drei(a) === roh(a)));
}

/* ---------- Insertion, Bubble, Selection ---------- */
{
  nennt(karte('insertion-sort', 'SS 2025'), karte('insertion-sort', 'SS 2025').zeig.a); gleich('Insertion Sort: Beschriftung der Zeilen', tabelle(karte('insertion-sort', 'SS 2025')).map(z => z[0]), ['Start', 'j = 1', 'j = 2', 'j = 3', 'j = 4', 'j = 5']);
  const a = nach['insertion-sort'], S = schritte(a, karte('insertion-sort', 'SS 2025').zeig).steps.filter(s => a.rows[s.line] && s.last && !['cond', 'call', 'init'].includes(s.kind));
  gleich('Insertion Sort, SS 2025', tabelle(karte('insertion-sort', 'SS 2025')).map(z => z.slice(1)), [[5, 1, 6, 2, 3, 7], ...S.map(s => feld(s))]);
  // Vergleichsbaum: für jede Reihenfolge den Weg gehen und unten ablesen
  const Z = code(karte('insertion-sort', 'WiSe')).split('\n').map(l => [l.match(/^ */)[0].length, l.trim()]);
  const weg = v => { for (let i = 0; ;) { const inhalt = Z[i][1].replace(/^(ja|nein):\s*/, ''), m = /^a(\d) <= a(\d) \?$/.exec(inhalt); if (!m) return inhalt.split(', ').map(x => v[+x[1] - 1]); const wort = v[m[1] - 1] <= v[m[2] - 1] ? 'ja' : 'nein', tief = Z.find((z, k) => k > i && z[0] > Z[i][0])[0]; i = Z.findIndex((z, k) => k > i && z[0] === tief && z[1].startsWith(wort)); } };
  alleFolgen(3, [1, 2, 3]).filter(v => new Set(v).size === 3).forEach(v => gleich(`Vergleichsbaum ${v}`, weg(v), [1, 2, 3])); gleich('Vergleichsbaum: Blätter', Z.filter(z => !/\?$/.test(z[1])).length, 6);

  const stooge = code(karte('bubble-sort', 'WS 25/26')), sortiere = x => cpp(stooge, `int a[] = {${x}}; sort(a, 0, ${x.length - 1});`);
  pruefe('Stooge Sort sortiert', [1, 2, 3, 4, 5].flatMap(n => alleFolgen(n, [1, 2, 3])).every(x => JSON.stringify(zahlen(sortiere(x))) === JSON.stringify(auf(x))));
  gleich('Stooge Sort: 2a, 2b, 1 wird 1, 2b, 2a', sortiere([2, 2, 1]).marken.a, [2, 1, 0]); gleich('Stooge Sort: Exponent', (Math.log(3) / Math.log(1.5)).toFixed(2), '2.71');
  const s1 = lauf(nach['selection-sort'], karte('selection-sort', 'SS 2025').zeig), s2 = karte('selection-sort', 'WS 25/26').zeig;
  gleich('Selection Sort: 2a, 2b, 1 wird 1, 2b, 2a', [zahlen(s1), s1.marken.a], [[1, 2, 2], [2, 1, 0]]); gleich('Selection Sort: 9 Werte, 45 Vergleiche', [s2.a, lauf(nach['selection-sort'], s2).cmp], [[9, 8, 7, 6, 5, 4, 3, 2, 1], 45]);
}

/* ---------- Quicksort und Merge Sort ---------- */
{
  const zeilen = (id, a, amEnde) => schritte(nach[id], { a }).steps.filter(s => s.kind === 'call' && /^PreparePartition/.test(s.stack[s.stack.length - 1])).map(s => { const [f, l] = [variable(s, 'f'), variable(s, 'l')], F = feld(s); return [`${f} bis ${l}`, F[amEnde ? l : f], ...F]; });
  gleich('Quicksort, letztes Element', tabelle(karte('quicksort', 'WiSe')), zeilen('quicksort-letztes', karte('quicksort', 'WiSe').zeig.a, true));
  nennt(karte('quicksort', 'WiSe'), karte('quicksort', 'WiSe').zeig.a); gleich('Quicksort: Folge der Vorlesung', karte('quicksort', 'SS 24').zeig.a, nach.quicksort.start.a);
  gleich('Quicksort, vor PreparePartition', tabelle(karte('quicksort', 'SS 24')), zeilen('quicksort', karte('quicksort', 'SS 24').zeig.a, false));
  const S = schritte(nach['merge-sort'], { a: karte('merge-sort', 'Blatt 5').zeig.a }).steps.filter(s => s.kind === 'call' && /^Merge\(/.test(s.stack[s.stack.length - 1])), F = feld(S[S.length - 1]);
  gleich('Merge Sort: oberste Ebene', [F.slice(0, 5), F.slice(5)], [[-32, -5, -3, 7, 13], [-35, 12, 17, 19, 23]]);
  const schrift = a => a.map(v => String(v).replace('-', '−')); nennt(karte('merge-sort', 'Blatt 5'), schrift(karte('merge-sort', 'Blatt 5').zeig.a)); nennt(karte('merge-sort', 'Blatt 5'), schrift(auf(F))); nennt(karte('heap-sort', 'Blatt 5, Aufgabe 1'), schrift(karte('heap-sort', 'Blatt 5, Aufgabe 1').zeig.a));
  const zwei = code(karte('merge-sort', 'Blatt 4, Aufgabe 3')), misch = nach['merge-sort'].full;
  pruefe('Zwei Werte mit Summe s', Array.from({ length: 150 }, () => [folge(zufall(1, 8), -9, 9), zufall(-15, 15)]).every(([a, s]) => Cpp.run(`${misch}\n${zwei}\nint main() { int a[] = {${a}}; bool e = ZweiSumme(a, ${a.length}, ${s}); }`, {}).result.e === String(a.some((x, i) => a.some((y, k) => k > i && x + y === s)))));
}

/* ---------- Heaps ---------- */
{
  const sinken = (h, i, n) => { for (; ;) { let g = i; [2 * i + 1, 2 * i + 2].forEach(k => { if (k < n && h[k] > h[g]) g = k; }); if (g === i) return; [h[i], h[g]] = [h[g], h[i]]; i = g; } }, istHeap = h => h.every((v, i) => !i || h[(i - 1) >> 1] >= v);
  const so = karte('heap-sort', 'SoSe 26'), h = [...so.zeig.a]; nennt(so, h); const bilder = [2, 1, 0].map(i => { sinken(h, i, 7); return [...h]; }); gleich('BuildMaxHeap, SoSe 26', alle(karte('heap-sort', 'SoSe 26'), 'heap'), bilder);
  const k9 = karte('heap-sort', 'SS 2025, Aufgabe 9'), falsch = k9.l.find(x => x.heap), S9 = falsch.heap.map((v, i) => i && falsch.heap[(i - 1) >> 1] < v ? i : 0).filter(Boolean); nennt(k9, falsch.heap); gleich('Kein Max-Heap: falsche Stellen', [S9, falsch.hot], [[5, 6], [2, 5, 6]]);
  gleich('Blatt 5: nach BuildHeap', HeapHilfe.bau(karte('heap-sort', 'Blatt 5, Aufgabe 1').zeig.a, false), [23, 19, 17, 12, 13, -5, -32, 7, -35, -3]);
  const u = [1, 2, 3, 4]; gleich('BuildHeap von oben nach unten', [0, 1].map(i => { sinken(u, i, 4); return [...u]; }), [[3, 2, 1, 4], [3, 4, 1, 2]]);
  gleich('Heap Sort: 2a, 2b, 1 wird 1, 2b, 2a', lauf(nach['heap-sort'], karte('heap-sort', 'WiSe 24/25, Aufgabe 1').zeig).marken.a, [2, 1, 0]); gleich('Höhe bei 61 bis 64 Werten', [61, 62, 63, 64].map(n => Math.floor(Math.log2(n))), [5, 5, 5, 6]);

  const mitFehler = code(karte('heap-sort', 'SS 2025, Aufgabe 4')), richtig = mitFehler.replace('i = i-1;', 'i = (i-1)/2;').replace('a[right] > a[root]', 'a[right] > a[g]');
  const f1 = (c, a, k) => zahlen(cpp(c, `int a[] = {${[...a, 0]}}; f1(a, ${a.length}, ${k});`)), f2 = (c, a) => zahlen(cpp(c, `int a[] = {${a}}; f2(a, ${a.length - 1}, 0);`));
  gleich('f1 mit Fehler', f1(mitFehler, [9, 8, 7], 10), [9, 10, 7, 8]); gleich('f2 mit Fehler', f2(mitFehler, [1, 5, 3]), [3, 5, 1]); pruefe('Beide Fehler stehen im Code', richtig !== mitFehler);
  pruefe('f1 und f2 berichtigt', Array.from({ length: 200 }, () => HeapHilfe.bau(folge(zufall(1, 9), 0, 20), false)).every(a => istHeap(f1(richtig, a, zufall(0, 20))) && istHeap(f2(richtig, [zufall(0, 20), ...a.slice(1)]))));

  const k = karte('heap-ops', 'WS 25/26, Aufgabe 6.1'), a = k.zeig.a; gleich('ExtractMin und 2× DecreaseKey', alle(k, 'heap'), [HeapHilfe.bau(a, true), ...['x', 'x 6=3', 'x 6=3 5=2'].map(o => HeapHilfe.lauf(a, o, true).ende)]);
  gleich('ExtractMin und 2× DecreaseKey: Eingabe fürs Labor', k.zeig.ops, 'x 6=3 5=2'); const max = karte('heap-ops', 'WS 25/26, Aufgabe 6.3').zeig; gleich('k-größter Wert: Eingabe fürs Labor', [max.ops, max.a], ['x x x', nach['heap-ops'].start.a]);
  const ops = nach['heap-ops'].full, kg = code(karte('heap-ops', 'WS 25/26, Aufgabe 6.3')), bauen = nach['heap-sort'].full.match(/void BuildHeap[\s\S]*?\n}/)[0];
  pruefe('k-größter Wert', Array.from({ length: 80 }, () => folge(zufall(1, 10), 0, 30)).every(a => { const q = zufall(1, a.length), r = Cpp.run(`${ops}\n${bauen}\n${kg}\nint main() { int a[] = {${a}}; int e = KGroesster(a, ${a.length}, ${q}); }`, { quiet: ['swap'] }); return +r.result.e === auf(a)[a.length - q]; }));
}

/* ---------- Bäume: [Wert, links, rechts] ---------- */
{
  const ast = t => Array.isArray(t) ? t : [t, null, null], post = t => t === null || t === undefined ? [] : [...post(ast(t)[1]), ...post(ast(t)[2]), ast(t)[0]], ino = t => t === null || t === undefined ? [] : [...ino(ast(t)[1]), ast(t)[0], ...ino(ast(t)[2])], pre = t => t === null || t === undefined ? [] : [ast(t)[0], ...pre(ast(t)[1]), ...pre(ast(t)[2])];
  const knapp = t => !t ? null : t.l || t.r ? [+t.v, knapp(t.l), knapp(t.r)] : +t.v, imLabor = (id, ops) => knapp([...schritte(nach[id], { ops }).steps].reverse().find(s => s.tree && s.tree.root).tree.root);
  const b = alle(karte('suchbaum', 'WS 25/26'), 'baum')[0], c = alle(karte('suchbaum', 'WiSe'), 'baum')[0];
  gleich('Baum aus Post- und Inorder', [post(b), ino(b)], [[4, 5, 2, 6, 3, 1], [4, 2, 5, 1, 3, 6]]); nennt(karte('suchbaum', 'WS 25/26'), post(b)); nennt(karte('suchbaum', 'WS 25/26'), ino(b));
  gleich('Suchbaum aus Postorder', ino(c), auf(post(c))); nennt(karte('suchbaum', 'WiSe'), post(c));
  gleich('Postorder rückwärts einfügen', imLabor('suchbaum', karte('suchbaum', 'WiSe').zeig.ops), c); gleich('Preorder einfügen', [imLabor('suchbaum', karte('suchbaum', 'Blatt 7, Aufgabe 2').zeig.ops), pre(c).join(' ')], [c, karte('suchbaum', 'Blatt 7, Aufgabe 2').zeig.ops]);

  // Eigene, knappe AVL-Umsetzung mit Protokoll der Rotationen. Gelöscht wird nach V12 S. 28.
  let rot = []; const H = t => t ? 1 + Math.max(H(t.l), H(t.r)) : -1, baue = t => t === null || t === undefined ? null : { v: ast(t)[0], l: baue(ast(t)[1]), r: baue(ast(t)[2]) };
  const rechts = t => { rot.push('rechts ' + t.v); const k = t.l; t.l = k.r; k.r = t; return k; }, links = t => { rot.push('links ' + t.v); const k = t.r; t.r = k.l; k.l = t; return k; };
  const ordne = t => { const d = H(t.l) - H(t.r); if (d > 1) { if (H(t.l.l) < H(t.l.r)) t.l = links(t.l); return rechts(t); } if (d < -1) { if (H(t.r.r) < H(t.r.l)) t.r = rechts(t.r); return links(t); } return t; };
  const ein = (t, v) => { if (!t) return { v, l: null, r: null }; if (v <= t.v) t.l = ein(t.l, v); else t.r = ein(t.r, v); return ordne(t); }, kleinster = t => t.l ? kleinster(t.l) : t.v;
  const weg = (t, v) => { if (v < t.v) t.l = weg(t.l, v); else if (v > t.v) t.r = weg(t.r, v); else if (t.l && t.r) { t.v = kleinster(t.r); t.r = weg(t.r, t.v); } else return t.l || t.r; return ordne(t); };
  const avl = (id, vorher, wert, nachher, soll) => { rot = []; gleich(id, knapp(weg(baue(vorher), wert)), nachher); gleich(id + ': Rotationen', rot, soll); };
  const w = karte('avl-baum', 'WiSe 24/25'); gleich('AVL: 25 und 23', [imLabor('suchbaum', w.zeig.ops), imLabor('avl-baum', w.zeig.ops)], alle(w, 'baum')); gleich('AVL: 25 und 23, Eingabe', w.zeig.ops, '20 25 23');
  const s = karte('avl-baum', 'SoSe 26, Aufgabe 5.1'); avl('AVL: 40 löschen', s.f.find(x => x.baum).baum, 40, alle(s, 'baum')[0], ['rechts 30']);
  const [vor, danach] = alle(karte('avl-baum', 'WS 25/26, Aufgabe 7'), 'baum'); avl('AVL: 60 löschen', vor, 60, danach, ['links 45', 'rechts 55', 'rechts 40']);
  const blatt = karte('avl-baum', 'Blatt 7, Aufgabe 3'), [rein, raus] = blatt.f[0].match(/\d+(, \d+)+/g).map(x => x.split(', ').map(Number)), [b1, b2] = alle(blatt, 'baum'); let t = null; rein.forEach(v => { t = ein(t, v); });
  gleich('Blatt 7 A3: eingefügt', [knapp(t), imLabor('avl-baum', blatt.zeig.ops)], [b1, b1]); const P = []; raus.forEach(v => { rot = []; t = weg(t, v); rot.forEach(x => P.push(`nach ${v} ${x}`)); }); gleich('Blatt 7 A3: entfernt', [knapp(t), P], [b2, ['nach 8 rechts 6', 'nach 6 rechts 9']]);

  // Anzahl der Formen: bis Höhe 3 alle aufzählen, danach mit der Formel
  const F = [[null]], formen = h => F[h + 1] || (F[h + 1] = [[h - 1, h - 1], [h - 1, h - 2], [h - 2, h - 1]].filter(p => Math.min(...p) >= -1).flatMap(([x, y]) => formen(x).flatMap(l => formen(y).map(r => ({ l, r }))))), groesse = t => t ? 1 + groesse(t.l) + groesse(t.r) : 0;
  const an = [0, 1, 2, 3].map(h => { const G = formen(h).map(groesse), m = Math.min(...G); return [G.length, G.filter(x => x === m).length, m]; }), M = [1, 2], N = [1, 2]; for (let h = 2; h <= 9; h++) { M[h] = 2 * M[h - 1] * M[h - 2]; N[h] = 1 + N[h - 1] + N[h - 2]; }
  gleich('AVL-Bäume bis Höhe 3', tabelle(karte('avl-baum', 'WS 25/26, Aufgabe 1.1')).map(z => z.slice(1).map(ohneFett)), [an.map(x => x[0]), an.map(x => x[1])]); gleich('Formeln gegen Aufzählung', [M.slice(0, 4), N.slice(0, 4)], [an.map(x => x[1]), an.map(x => x[2])]);
  gleich('Minimale AVL-Bäume bis Höhe 5', tabelle(karte('avl-baum', 'Blatt 7, Aufgabe 4')).map(z => z.slice(1).map(ohneFett)), [N.slice(0, 6), M.slice(0, 6)]);
  const fib = [0, 1, 1]; for (let i = 3; i < 13; i++) fib[i] = fib[i - 1] + fib[i - 2]; gleich('N(h) = F(h+3) − 1', N, N.map((_, h) => fib[h + 3] - 1)); gleich('N(h) und F(h+3): Tabelle', tabelle(karte('avl-baum', 'WS 25/26, Aufgabe 2.3')).map(z => z.slice(1)), [N.slice(0, 6), fib.slice(3, 9)]);
  pruefe('N(h) ≥ 2^(h/2)', N.every((n, h) => n >= 2 ** (h / 2))); gleich('Höhe 7 und Höhe 8 mindestens', [N[7], N[8]], [54, 88]); gleich('Mögliche Höhen bei 61 und 62 Werten', [61, 62].map(n => N.map((_, h) => h).filter(h => N[h] <= n && n <= 2 ** (h + 1) - 1)), [[5, 6, 7], [5, 6, 7]]);
}

/* ---------- Textsuche ---------- */
{
  const naiv = (t, p) => { let c = 0; const T = []; for (let i = 0; i + p.length <= t.length; i++) { let j = 0; while (j < p.length) { c++; if (t[i + j] !== p[j]) break; j++; } if (j === p.length) T.push(i); } return [T, c]; };
  const boyer = (t, p) => { // Fassung der Klausur mit last[c]
    const last = {}, Z = []; let s = 0, c = 0; [...p].forEach((x, i) => { last[x] = i; });
    while (s + p.length <= t.length) { let j = p.length - 1; while (j >= 0) { c++; if (t[s + j] !== p[j]) break; j--; } if (j < 0) { Z.push([s, 'Treffer', '', 1]); s++; } else { const l = last[t[s + j]] === undefined ? -1 : last[t[s + j]], w = Math.max(1, j - l); Z.push([s, `T[${s + j}] = ${t[s + j]}, P[${j}] = ${p[j]}`, `${j} − ${l < 0 ? `(${l})`.replace('-', '−') : l}`, w]); s += w; } }
    return [Z, c, last];
  };
  const t = 'ALGORITHMEN UND DATENSTRUKTUREN', m = 'DATEN';
  gleich('DATEN: Treffer und Vergleiche', [...naiv(t, m), boyer(t, m)[1], lauf(nach['naive-suche'], { t, m }).cmp, lauf(nach['boyer-moore'], { t, m }).cmp], [[16], 32, 16, 32, 16]);
  const k = karte('boyer-moore', 'SoSe'), [Z, , last] = boyer('cabdabcabdabcab', 'abcab'); Z[Z.length - 1][3] = ''; gleich('Boyer-Moore: last', tabelle(k, 0)[0].slice(1), ['a', 'b', 'c', 'd'].map(c => last[c] === undefined ? -1 : last[c])); gleich('Boyer-Moore: Lagen', tabelle(k, 1), Z);
  const a = nach['boyer-moore'], q = { t: 'BAAA', m: 'CAA' }, fall = schritte(a, q).steps.filter(s => s.kind === 'cond' && /^m-j/.test(s.src) && s.res);
  gleich('BAAA und CAA: m−j > shift tritt einmal ein', fall.map(s => [variable(s, 'i'), variable(s, 'j')]), [[1, 0]]);
  const ohne = { ...a, full: a.full.replace(/if \(m-j > shift\[GetIndex\(Text\[i\]\)\]\)/, 'if (1==2)'), driver: a.driver }, r = schritte(ohne, q, { maxOps: 20000 }), L = r.steps.filter(s => s.kind === 'cond' && /^Text\[i\]/.test(s.src)).map(s => [variable(s, 'i'), variable(s, 'j')]), i = L.findIndex(x => x[0] === 1 && x[1] === 0);
  pruefe('Ohne den Vergleich: Endlosschleife', !!r.error && /Endlosschleife/.test(r.error.msg)); gleich('Ohne den Vergleich: Muster rutscht zwei nach links', [L[i][0] - L[i][1], L[i + 1][0] - L[i + 1][1]], [1, -1]);
  // Verbessertes NaiveSearch, wenn alle Zeichen im Muster verschieden sind
  pruefe('NaiveSearch in O(n)', Array.from({ length: 2000 }, (_, z) => ['ABCD'.slice(0, 1 + z % 4), folge(1 + z % 15, 0, 3).map(x => 'ABCD'[x]).join('')]).every(([p, t]) => { let i = 0, c = 0; const T = []; while (i + p.length <= t.length) { let j = 0; while (j < p.length) { c++; if (t[i + j] !== p[j]) break; j++; } if (j === p.length) T.push(i); i += Math.max(1, j); } return c <= 2 * t.length && JSON.stringify(T) === JSON.stringify(naiv(t, p)[0]); }));
}

/* ---------- Graphen ---------- */
{
  const nachbarn = g => { const A = Array.from({ length: g.n }, () => []); g.E.forEach(([u, v, w]) => { A[u].push([v, w]); if (!g.dir) A[v].push([u, w]); }); A.forEach(l => l.sort((x, y) => x[0] - y[0])); return A; };
  const A = nachbarn(nach.bfs.g), Q = [0], da = new Set([0]), breit = [], tief = []; while (Q.length) { const u = Q.shift(); breit.push('v' + u); A[u].forEach(([v]) => { if (!da.has(v)) { da.add(v); Q.push(v); } }); }
  (function geh(u) { tief.push('v' + u); A[u].forEach(([v]) => { if (!tief.includes('v' + v)) geh(v); }); })(0);
  pruefe('Breitensuche', karte('bfs', 'WiSe').l[1].includes(breit.join(', ') + '.'), breit); pruefe('Tiefensuche', karte('dfs', 'WiSe 24/25, Aufgabe 7.2').l[1].includes(tief.join(', ') + '.'), tief);

  const T = karte('topo', 'WiSe'), g = alle(T, 'graph')[0], reihen = []; (function geh(p) { if (p.length === g.n) reihen.push(p.map(q => q + 1).join(', ')); for (let v = 0; v < g.n; v++) if (!p.includes(v) && g.E.every(([a, b]) => b !== v || p.includes(a))) geh([...p, v]); })([]); gleich('Alle topologischen Sortierungen', alle(T, 'ol')[0], reihen);

  const K = karte('kruskal', 'SS 2025, Aufgabe 12'), k = alle(K, 'graph')[0]; gleich('Kruskal andersherum: gleicher Graph', K.f.find(x => x.graph).graph, k);
  const haengt = E => { const S = new Set([0]); for (let mehr = true; mehr;) { mehr = false; E.forEach(([u, v]) => { if (S.has(u) !== S.has(v)) { S.add(u); S.add(v); mehr = true; } }); } return S.size === k.n; }; let E = [...k.E];
  const R = [...k.E].sort((a, b) => b[2] - a[2]).map(e => { const ohne = E.filter(x => x !== e), raus = haengt(ohne); if (raus) E = ohne; return [e[2], `${e[0] + 1}–${e[1] + 1}`, raus ? 'gestrichen' : 'bleibt']; });
  gleich('Kruskal andersherum: Tabelle', tabelle(K).map(z => [z[0], z[1], /bleibt/.test(z[2]) ? 'bleibt' : z[2]]), R); tabelle(K).filter(z => /sonst/.test(z[2])).forEach(z => { // Was hängt ohne diese Kante allein? Zu diesem Zeitpunkt sind die schwereren Kanten schon gestrichen.
    const [u, v] = z[1].split('–').map(x => x - 1), rest = k.E.filter(e => (e[2] < z[0] || E.includes(e)) && !(e[0] === u && e[1] === v)), S = new Set([u]); for (let q = 0; q < k.n; q++) rest.forEach(([a, b]) => { if (S.has(a) !== S.has(b)) { S.add(a); S.add(b); } });
    const teil = [...S].map(x => x + 1).sort(), andere = [1, 2, 3, 4, 5, 6, 7].filter(x => !teil.includes(x)); gleich(`Kruskal andersherum: Begründung zu ${z[1]}`, z[2].match(/\d/g).map(Number), teil.length < andere.length ? teil : andere);
  }); gleich('Kruskal andersherum: Ergebnis', [[...K.l.find(x => x.graph).bleibt].sort(), E.reduce((s, e) => s + e[2], 0)], [E.map(e => e[0] + '-' + e[1]).sort(), 31]);

  const D = karte('dijkstra', 'SoSe 26'), d = D.f.find(x => x.graph).graph, W = nachbarn(d), dist = Array(5).fill(Infinity), pred = Array(5).fill(null), fertig = []; dist[0] = 0;
  const zeile = (kopf, neu) => [kopf, ...dist.map((q, i) => { const s = q === Infinity ? '∞' : `${q} / ${pred[i] === null ? '–' : pred[i] + 1}`; return neu.includes(i) ? `**${s}**` : s; })], Zd = [zeile('Start', [])];
  while (fertig.length < 5) { const u = [0, 1, 2, 3, 4].filter(i => !fertig.includes(i)).reduce((x, y) => dist[y] < dist[x] ? y : x), neu = []; fertig.push(u); W[u].forEach(([v, w]) => { if (dist[u] + w < dist[v]) { dist[v] = dist[u] + w; pred[v] = u; neu.push(v); } }); Zd.push(zeile(u + 1, neu)); }
  gleich('Dijkstra: Tabelle', tabelle(D), Zd); gleich('Dijkstra: Reihenfolge', fertig.map(u => u + 1), [1, 4, 2, 3, 5]);

  const lang = alle(karte('dijkstra', 'WiSe 24/25'), 'graph')[0], kante = (u, v) => lang.E.find(e => e[0] === u && e[1] === v)[2], text = texte(karte('dijkstra', 'WiSe 24/25'));
  pruefe('Längste Wege: Gegenbeispiel', kante(0, 1) > kante(0, 2) && kante(0, 2) + kante(2, 1) > kante(0, 1) && text.includes(`a = ${kante(0, 1)}, b = ${kante(0, 2)}`) && text.includes(`${kante(0, 2)} + ${kante(2, 1)} = ${kante(0, 2) + kante(2, 1)}`));

  const FW = karte('floyd-warshall', 'SoSe 26'), n = 5, X = Array.from({ length: n }, (_, i) => Array.from({ length: n }, (_, j) => i === j ? 0 : Infinity)), Y = Array.from({ length: n }, () => Array(n).fill(null)); d.E.forEach(([u, v, w]) => { X[u][v] = w; Y[u][v] = u + 1; });
  const stufe = m => { const vor = X.map(z => [...z]), vorY = Y.map(z => [...z]); for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) if (vor[i][m] + vor[m][j] < vor[i][j]) { X[i][j] = vor[i][m] + vor[m][j]; Y[i][j] = vorY[m][j]; } const f = (N, V, t) => N.map((z, i) => [i + 1, ...z.map((v, j) => v !== V[i][j] ? `**${t(v)}**` : t(v))]); return [f(X, vor, v => v === Infinity ? '∞' : v), f(Y, vorY, v => v === null ? '–' : v)]; };
  gleich('Floyd-Warshall: D(1)', FW.f.find(x => x.tab).tab.map(z => z.map(String)), stufe(0)[0].map(z => z.map(v => String(v).replace(/\*/g, '')))); gleich('Floyd-Warshall: D(2), Π(2), D(3), Π(3)', alle(FW, 'tab').map(t => t.map(z => z.map(String))), [...stufe(1), ...stufe(2)].map(t => t.map(z => z.map(String))));
}

/* ---------- Der Code auf den Karten: C++ und Java gegen eine einfache Lösung ---------- */
{
  const SWAP = 'static void swap(int[] a, int i, int j) { int h = a[i]; a[i] = a[j]; a[j] = h; }\n', faelle = Array.from({ length: 60 }, () => folge(zufall(1, 7), -9, 9));
  const laufe = (k, java, ruf, davor = ['', '']) => { const x = [...k.f, ...k.l].find(y => y.code); return Cpp.run(java ? `${SWAP}${davor[1]}\n${x.java}\nstatic void main(String[] args) { ${ruf} }` : `${KOPF}${davor[0]}\n${x.code}\nint main() { ${ruf} }`, { lang: java ? 'java' : 'cpp', quiet: ['swap'] }); };
  const teste = (name, k, ruf, soll, davor) => [false, true].forEach(java => {
    const falsch = faelle.map(a => { const s = zufall(-9, 9), r = laufe(k, java, `${java ? 'int[] a = ' : 'int a[] = '}{${a}}; ${ruf(a, s, java)}`, davor), ist = r.error ? r.error.msg : r.result.e === undefined ? zahlen(r) : r.result.e; return JSON.stringify(ist) === JSON.stringify(soll(a, s)) ? null : { a, s, ist, soll: soll(a, s) }; }).filter(Boolean);
    pruefe(`${name}, ${java ? 'Java' : 'C++'}`, !falsch.length, falsch[0]);
  });
  const reihe = a => { let b = 0; for (let m = 1; m < 1 << a.length; m++) { const t = a.filter((_, i) => m >> i & 1); if (t.every((v, i) => !i || t[i - 1] < v)) b = Math.max(b, t.length); } return String(b); }, voll = id => [nach[id].full, nach[id].java.full.replace(/static void swap[\s\S]*?\n}/, '')];
  teste('Längste aufsteigende Teilfolge', karte('maxteilsum3', 'WiSe 24/25'), a => `int e = LIS(a, ${a.length});`, reihe);
  teste('Stooge Sort', karte('bubble-sort', 'WS 25/26'), a => `sort(a, 0, ${a.length - 1});`, auf);
  teste('Zwei Werte mit Summe s', karte('merge-sort', 'Blatt 4, Aufgabe 3'), (a, s, java) => `${java ? 'boolean' : 'bool'} e = ZweiSumme(a, ${a.length}, ${s});`, (a, s) => String(a.some((x, i) => a.some((y, j) => j > i && x + y === s))), voll('merge-sort'));

  // Löschen im Suchbaum: danach muss die Inorder die übrigen Werte sortiert ausgeben
  const baum = [`typedef int object;
class tree_element1 { public: object val; tree_element1 *left; tree_element1 *right; };
void Ein(tree_element1* &e, object o) { if (e == NULL) { e = new tree_element1; e->val = o; e->left = NULL; e->right = NULL; } else if (o <= e->val) Ein(e->left, o); else Ein(e->right, o); }
void Aus(tree_element1 *e) { if (e != NULL) { Aus(e->left); cout << e->val << " "; Aus(e->right); } }`, `class tree_element1 { public int val; public tree_element1 left, right; }
static tree_element1 Ein(tree_element1 e, int o) { if (e == null) { e = new tree_element1(); e.val = o; } else if (o <= e.val) e.left = Ein(e.left, o); else e.right = Ein(e.right, o); return e; }
static void Aus(tree_element1 e) { if (e != null) { Aus(e.left); System.out.print(e.val + " "); Aus(e.right); } }`], k = karte('suchbaum', 'Blatt 7, Aufgabe 1');
  [false, true].forEach(java => {
    const falsch = Array.from({ length: 150 }, () => [folge(zufall(1, 9), 1, 9), folge(zufall(1, 5), 1, 9)]).map(([rein, raus]) => {
      const ruf = (n, v) => java ? `r = ${n}(r, ${v});` : `${n}(r, ${v});`, r = laufe(k, java, `${java ? 'tree_element1 r = null;' : 'tree_element1 *r = NULL;'} ${rein.map(v => ruf('Ein', v)).join(' ')} ${raus.map(v => ruf('Delete', v)).join(' ')} Aus(r);`, baum);
      const rest = auf(rein); raus.forEach(v => { const i = rest.indexOf(v); if (i >= 0) rest.splice(i, 1); }); return r.error || r.out.trim() !== rest.join(' ') ? { rein, raus, ist: r.error ? r.error.msg : r.out, soll: rest } : null;
    }).filter(Boolean);
    pruefe(`Löschen im Suchbaum, ${java ? 'Java' : 'C++'}`, !falsch.length, falsch[0]);
  });
}
