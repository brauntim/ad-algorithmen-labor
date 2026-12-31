/* Strenge Wertung (pruefung.js): Was zählt bei „Lücken“ und „Selbst coden“, was nicht? */
const { pruefe, gleich, schritte } = require('./hilfe'); require('../pruefung.js');
const LEKTIONEN = [...ALGOS.flatMap(a => [a, a.java]), ...GRAPHS.flatMap(g => g.cppCode ? [g.cppCode, g.javaCode] : [])], von = (id, l = 'cpp') => LEKTIONEN.find(a => a.id === id && a.lang === l);
const loes = A => [...A.gapCode.matchAll(/⟦([^⟧]*)⟧/g)].map(m => m[1]), wo = A => `${A.id} ${A.lang}`;
const mit = (A, paare) => { const L = loes(A), V = L.slice(); paare.forEach(([alt, neu, nr = 0]) => { let k = -1; for (let i = 0; i <= nr; i++) k = V.indexOf(alt, k + 1); if (k < 0) throw Error(`${wo(A)}: Lücke „${alt}“ gibt es nicht`); L[k] = neu; }); return Pruefung.luecken(A, L); };
const wrap = (A, c) => (A.given ? A.given + '\n\n' : '') + c + (A.end ? '\n' + A.end : ''), kern = A => A.code.replace(/\s*\/\/[@#].*$/gm, '').replace(/[⟦⟧]/g, '');

/* ---------- Die Vorlage selbst besteht, leere Lücken nicht ---------- */
for (const A of LEKTIONEN) {
  const L = loes(A), r = Pruefung.luecken(A, L), l = Pruefung.luecken(A, L.map(() => '')), e = Pruefung.eigen(A, A.full);
  pruefe(`${wo(A)}: Lösung zählt`, r.ok.every(Boolean) && r.art.every(a => a === 'gleich'), r.art); pruefe(`${wo(A)}: leere Lücken zählen nicht`, l.ok.every(x => !x) && l.art.every(a => a === 'leer'));
  pruefe(`${wo(A)}: Klammern und Leerzeichen sind egal`, Pruefung.luecken(A, L.map(x => ' ' + x.replace(/([-+*<>=!,()])/g, ' $1 ').replace(/([-+<>=!&|]) +(?=[-+=&|])/g, '$1').replace(/ {2}/g, ' ') + ' ;')).ok.filter(x => !x).length === 0, L.map(x => x.replace(/([-+*<>=!,()])/g, ' $1 ')));
  pruefe(`${wo(A)}: Code der Vorlage zählt als eigener Code`, e.ok, e.extra || e.anders);
}
/* ---------- Lücken: gleicher Ablauf zählt, auch anders geschrieben ---------- */
const JA = [['quicksort', [['a[i]', 'a[p]'], ['a[p]', 'a[i]']]], ['quicksort', [['a[f]', 'a[p]', 1], ['a[p]', 'a[f]', 1]]], ['insertion-sort', [['i >= 0 && a[i] > key', '0<=i && key < a[i]']]], ['insertion-sort', [['j-1', '-1 + j'], ['i+1', '1+i']]], ['merge-sort', [['a[a1f] <= a[a2f]', '!(a[a2f] < a[a1f])']]],
  ['maxteilsum2', [['sum=0', 'sum = 1-1']]], ['ggt', [['r != 0', '!(r==0)']]], ['heap-sort', [['f+(root-f)*2+1', '2*root-f+1']]], ['bellman-ford', [['dist[v]>dist[u]+w', 'dist[u]+w < dist[v]']]], ['naive-suche', [['n - m', '-m+n']]], ['suchbaum', [['elem->val <= currRoot->val', 'currRoot->val >= elem->val']]]];
{ const A = von('quicksort', 'java'), L = loes(A), k = L.indexOf('i'), r = Pruefung.luecken(A, L.map((x, i) => i === k ? 'p' : i === k + 1 ? 'i' : x)); pruefe('swap(a, p, i) in Java zählt', L[k + 1] === 'p' && r.ok.every(Boolean), [L, r.art, r.grund]); }
for (const [id, P] of JA) { const r = mit(von(id), P); pruefe(`${id}: ${P.map(p => p[1])} zählt`, r.ok.every(Boolean), [r.art, r.grund]); }
/* ---------- Lücken: Ergebnis richtig, Ablauf anders: zählt nicht, mit Grund und Eingabe ---------- */
const NEIN = [['quicksort', 'part+1', 'f+1'], ['quicksort', 'f<l', 'f<=l'], ['insertion-sort', 'i >= 0 && a[i] > key', 'i >= 0 && a[i] >= key'], ['insertion-sort', '1', '0'], ['bubble-sort', 'a[j] > a[j+1]', 'a[j] >= a[j+1]'], ['bubble-sort', 'i', '0'], ['selection-sort', 'a[j] < a[min]', 'a[j] <= a[min]'], ['merge-sort', 'a[a1f] <= a[a2f]', 'a[a1f] < a[a2f]'],
  ['heap-sort', 'f+(n-2)/2', 'f+n/2-1'], ['heap-sort', 'f+(n-2)/2', 'l'], ['map-sort', '-1', '-2'], ['maxteilsum3', 's > a[i]', 's >= a[i]'], ['prim', 'UNENDLICH', 'UNENDLICH-1'], ['dijkstra', 'UNENDLICH', 'UNENDLICH-1'], ['bellman-ford', 'n-1', 'n'], ['boyer-moore', 'm-j > shift[GetIndex(Text[i])]', 'm-j >= shift[GetIndex(Text[i])]']];
for (const [id, gut, schlecht] of NEIN) for (const l of ['cpp', 'java']) {
  const A = von(id, l); if (!loes(A).includes(gut)) { pruefe(`${wo(A)}: Lücke ${gut} fehlt`, l === 'java', gut); continue; } const r = mit(A, [[gut, schlecht]]), k = r.ok.indexOf(false);
  pruefe(`${wo(A)}: ${schlecht} statt ${gut} zählt nicht`, k >= 0 && r.ok.filter(x => !x).length === 1, r.art); if (r.art[k] === 'anders') pruefe(`${wo(A)}: ${schlecht}: Grund und Eingabe genannt`, r.grund[k] && r.grund[k].t && r.grund[k].text.length > 15, r.grund[k]);
}
/* Randfälle, die mit dem normalen Aufruf nie auffallen */
for (const [id, gut, schlecht] of [['heap-sort', 'f+(root-f)*2+1', 'f+(root+f)*2+1'], ['map-sort', 'newn-1', 'n-1'], ['map-sort', '(double)(max-min)/(double)(newn-1)', '(double)(max-min)/(double)(n-1)'], ['map-sort', 'bin[i]!=-1', 'bin[i]!=-2'], ['prim', 'k->w', 'k->w-1'], ['count-sort', 'k+1', 'k+2']]) { const A = von(id); if (loes(A).includes(gut)) pruefe(`${id}: ${schlecht} statt ${gut}`, mit(A, [[gut, schlecht]]).ok.includes(false)); }
/* Groß und klein, feste Werte, wirkungslose Anweisungen, verklebte Wörter */
gleich('Largest ist nicht largest', mit(von('heap-sort'), [['largest', 'Largest']]).art.filter(a => a !== 'gleich'), ['gross']);
gleich('Variable statt true', mit(von('schlange'), [['true', 'size']]).art.filter(a => a !== 'gleich'), ['fest']);
pruefe('bin[a[i]]+++1 bewirkt nichts', mit(von('count-sort'), [['bin[a[i]]++', 'bin[a[i]]+++1']]).ok.includes(false));
pruefe('Kommentar und Semikolon schmuggeln', ['a[j]; i=0', 'a[j] //', 'a[j]) + (0', 'a[j]}'].every(x => mit(von('insertion-sort'), [['a[j]', x]]).ok.includes(false)));
gleich('Reihenfolge bei &&', mit(von('insertion-sort'), [['i >= 0 && a[i] > key', 'a[i] > key && i >= 0']]).art.filter(a => a !== 'gleich'), ['reihenfolge']);
{ const r = mit(von('quicksort'), [['part+1', 'f+1'], ['part-1', 'l-1'], ['a[f]', 'a[l]']]); gleich('drei falsche Lücken zugleich', r.ok.filter(x => !x).length, 3); }
{ const r = mit(von('quicksort'), [['a[i]', 'a[p]'], ['a[p]', 'a[p]']]); gleich('swap(a[p],a[p]) zählt nicht', r.ok.filter(x => !x).length, 1); }

/* ---------- Selbst coden: anderes Verfahren, gleicher Name ---------- */
const name = A => /\b(\w+)\((?:a|\d)/.exec(A.driver(A.tests[0]).replace(/^.*?main\([^)]*\)/, ''))[1];
const statt = (id, id2, l = 'cpp') => { const A = von(id, l), B = von(id2, l); return Pruefung.eigen(A, B.full.replace(new RegExp(`\\b${name(B)}\\b`, 'g'), name(A))); };
const nurAnders = (was, r) => pruefe(`${was}: Ergebnis richtig, Verfahren anders`, r.T.every(x => x.ok) && !r.extra && !!r.anders && r.anders.text.length > 15 && !r.ok, r.anders || r.extra || r.T.filter(x => !x.ok));
for (const l of ['cpp', 'java']) {
  for (const G of [['insertion-sort', 'bubble-sort', 'selection-sort', 'insertion-sort-min', 'insertion-sort-rek', 'insertion-sort-instabil', 'bubble-sort-max', 'bubble-sort-stop', 'selection-sort-max', 'selection-sort-stabil', 'merge-sort-iter'], ['maxteilsum1', 'maxteilsum2', 'maxteilsum3'], ['quicksort', 'merge-sort', 'heap-sort', 'quicksort-letztes', 'quicksort-median', 'merge-sort-mitte'], ['fib', 'fib-rek']])
    for (const a of G) for (const b of G) if (a !== b && !(a === 'merge-sort' && b === 'merge-sort-mitte' || b === 'merge-sort' && a === 'merge-sort-mitte')) nurAnders(`${a} mit Code von ${b} (${l})`, statt(a, b, l));
}
const eigen = (id, code, l = 'cpp') => { const A = von(id, l); return Pruefung.eigen(A, wrap(A, code)); };
nurAnders('Insertion Sort mit unnötiger dritter Schleife', eigen('insertion-sort', `void InsertionSort(int a[],int n) { for (int r=0;r<n;r++) for (int j=1;j<n;j++) { int key=a[j], i=j-1; while (i>=0 && a[i]>key) { a[i+1]=a[i]; i--; } a[i+1]=key; } }`));
nurAnders('Insertion Sort durch Tauschen', eigen('insertion-sort', `void InsertionSort(int a[],int n) { for (int j=1;j<n;j++) for (int i=j-1;i>=0 && a[i]>a[i+1];i--) swap(a[i],a[i+1]); }`));
nurAnders('Insertion Sort, nicht stabil', eigen('insertion-sort', kern(von('insertion-sort')).replace('a[i] > key', 'a[i] >= key')));
/* Dasselbe Verfahren in anderer Schreibweise besteht */
const GLEICH = [
  ['insertion-sort', `void InsertionSort(int feld[], int anzahl) { int k = 1; while (k < anzahl) { int wert = feld[k]; int links = k - 1; while (links >= 0) { if (feld[links] <= wert) break; feld[links+1] = feld[links]; links--; } feld[links+1] = wert; k++; } }`],
  ['bubble-sort', `void BubbleSort(int a[], int n) { int i = 0; while (i < n) { for (int j = n-1; j > i; j--) { if (a[j] < a[j-1]) swap(a[j], a[j-1]); } i += 1; } }`],
  ['selection-sort', `void SelectionSort(int a[], int n) { for (int i=0;i<n;i++) { int m=i; for (int k=i;k<n;k++) { if (a[m] > a[k]) { m=k; } } swap(a[i],a[m]); } }`],
  ['maxteilsum3', `int MaxTeilsum3(int a[],int n) { int best = int.MinValue; int cur = 0; for (int i=0;i<n;i++) { cur = max(cur + a[i], a[i]); best = max(best, cur); } return best; }`],
  ['maxteilsum1', `int MaxTeilsum1(int a[], int n) { int best = MIN_INT; for (int i=0;i<n;i++) for (int j=i;j<n;j++) { int s=0; int k=i; while (k<=j) { s = s + a[k]; k++; } if (best < s) best = s; } return best; }`],
  ['merge-sort', kern(von('merge-sort')).replace(/\ba1f\b/g, 'li').replace(/\banew\b/g, 'hilf')],
  ['fib', `int fib(int n) { if (n < 3) return 1; int a=1, b=1, c=2; for (int i=3;i<=n;i++) { c=a+b; a=b; b=c; } return c; }`],
  ['fib-rek', `int fib_rek(int n) { if (n==1 || n==2) { return 1; } return fib_rek(n-2)+fib_rek(n-1); }`],
  ['ggt', `int ggT(int a, int b) { while (b != 0) { int h = a % b; a = b; b = h; } return a; }`],
  ['naive-suche', `int NaiveSearch(char T[],int n,char M[],int m) { int c=0; for (int i=0;i+m<=n;i++) { int j=0; while (j<m && T[i+j]==M[j]) j++; if (j==m) c++; } return c; }`],
  ['heap-sort', kern(von('heap-sort')).replace(/\blargest\b/g, 'gr')],
];
for (const [id, c] of GLEICH) { const r = eigen(id, c); pruefe(`${id}: andere Schreibweise besteht`, r.ok, r.anders || r.extra || r.T.map(x => x.r.error)); }
/* Leeres Gerüst und Endlosschleife: Meldung statt Haken */
for (const A of LEKTIONEN) { const L = kern(A).split('\n'); let d = 0, o = ''; for (const c of L.join('\n')) { if (c === '{') { if (!d) o += '{ }'; d++; } else if (c === '}') d--; else if (!d) o += c; } const r = Pruefung.eigen(A, wrap(A, o)); pruefe(`${wo(A)}: leeres Gerüst fällt durch`, !r.ok); }
{ const r = eigen('insertion-sort', 'void InsertionSort(int a[],int n) { int i=0; while (i<n) { } }'); pruefe('Endlosschleife', !r.ok && /Endlosschleife/.test(r.T[0].r.error.msg)); }

/* ---------- Topologische Sortierung: jede gültige Reihenfolge ---------- */
const R = { n: 4, E: [[0, 1], [0, 2], [1, 3], [2, 3]] };
gleich('topoOk', ['0 1 2 3', '0 2 1 3', '0 3 1 2', '0 1 2', '0 1 2 2', '3 2 1 0', '', '0 1 2 4'].map(o => Pruefung.topoOk(R, o)), [true, true, false, false, false, false, false, false]);

/* ---------- Bellman-Ford: beim negativen Zyklus zählt nur, dass er erkannt ist ---------- */
for (const l of ['cpp', 'java']) {
  const A = von('bellman-ford', l), k = kern(A), t = A.tests.find(x => x.name === 'negativer Zyklus'), andere = k.replace('for (int j=0; j<m; j++) {', 'for (int j=m-1; j>=0; j--) {'), r = Pruefung.eigen(A, wrap(A, andere));
  pruefe(`bellman-ford ${l}: andere Kantenreihenfolge, andere Distanzen im Zyklus`, andere !== k && r.T.find(x => x.t === t).gueltig && r.T.every(x => x.ok) && r.ok, r.anders || r.extra || r.T.filter(x => !x.ok).map(x => [x.r.out, x.want.out]));
  const blind = k.replace('return false;', 'return true;'); pruefe(`bellman-ford ${l}: Zyklus nicht erkannt fällt durch`, blind !== k && !Pruefung.eigen(A, wrap(A, blind)).ok);
}
/* ---------- Gleich gute Lösungen bei Gleichstand: anderer Vorgänger, anderer minimaler Spannbaum ---------- */
{ const A = von('prim'), B = von('kruskal'), D = von('dijkstra'), p = Pruefung.eigen(A, wrap(A, kern(A).replace('k->w<key[v]', 'k->w<=key[v]'))), d = Pruefung.eigen(D, wrap(D, kern(D).replace('dist[v]>dist[u]+k->w', 'dist[v]>=dist[u]+k->w')));
  pruefe('prim mit <=: gültiger Spannbaum', p.T.every(x => x.ok) && !p.extra, p.extra || p.T.filter(x => !x.ok).map(x => [x.r.out, x.want.out])); pruefe('dijkstra mit >=: gleich kurze Wege', d.T.every(x => x.ok) && !d.extra, d.extra);
  const t = { n: 3, E: [[0, 1, 2], [0, 2, 2], [1, 2, 2]] }, e = (X, o, w, q = t) => Pruefung.ergebnis(X, q, { out: o, result: {} }, { out: w, result: {} });
  gleich('kruskal', ['(0,1) (1,2) \n', '(0,1) (0,1) \n', '(0,1) \n', '(0,1) (0,2) (1,2) \n'].map(o => e(B, o, '(0,1) (0,2) \n')), ['gueltig', 'falsch', 'falsch', 'falsch']);
  const q = { n: 4, E: [[0, 1, 1], [0, 2, 2], [1, 3, 3], [2, 3, 2]] }, S = 'dist: 0 1 2 4 \npred: -1 0 0 1 \n'; gleich('dijkstra', ['dist: 0 1 2 4 \npred: -1 0 0 2 \n', 'dist: 0 1 2 4 \npred: -1 0 0 0 \n', 'dist: 0 1 2 5 \npred: -1 0 0 1 \n', 'dist: 0 1 2 4 \npred: 0 0 0 1 \n'].map(o => e(D, o, S, q)), ['gueltig', 'falsch', 'falsch', 'falsch']); }
/* ---------- Jede Erklärung im Code erscheint auch einmal (AVL: Bedingung über zwei Zeilen) ---------- */
for (const A of LEKTIONEN) {
  const da = new Set(); for (const t of [A.start, ...Pruefung.alle(A)]) schritte(A, t, { maxSteps: 20000 }).steps.forEach(s => { if (s.note) da.add(s.line + ' ' + s.res); });
  for (const z in A.notes) { const n = A.notes[z], zeilen = [+z, z - 1, z - 2]; n.split('|').forEach((x, i, T) => { if (x.trim()) pruefe(`${wo(A)} Zeile ${z}: Erklärung „${x.trim().slice(0, 50)}“ erscheint`, zeilen.some((q, k) => (k === 0 || T.length > 1) && da.has(q + ' ' + (T.length > 1 ? !i : undefined)))); }); }
}
/* ---------- Gekürzte Aufzeichnung sagt, dass sie gekürzt ist ---------- */
{ const A = von('count-sort'), lang = schritte(A, { a: [797, 1] }), kurz = schritte(A, { a: [7, 1] }), bild = (r, own, fein) => Szenen.rahmen(A, r.steps, { own, fein, res: undefined, eingabe: { a: [797, 1] }, satz: s => s.note, gekuerzt: r.gekuerzt }).pop().cap;
  gleich('gekürzt erkannt', [lang.gekuerzt, kurz.gekuerzt], [true, false]); for (const [o, f] of [[0, 0], [0, 1], [1, 0]]) pruefe(`letztes Bild sagt gekürzt (${o}${f})`, /Gekürzt/.test(bild(lang, !!o, !!f)) && !/Fertig|durchgelaufen/.test(bild(lang, !!o, !!f)) && !/Gekürzt/.test(bild(kurz, !!o, !!f)), bild(lang, !!o, !!f)); }
/* ---------- Fälle, die zuerst falsch gewertet wurden ---------- */
const nein = (was, id, alt, neu, l) => pruefe(`${was}: ${neu} zählt nicht`, mit(von(id, l), [[alt, neu]]).ok.includes(false)), ja = (was, id, alt, neu, l) => { const r = mit(von(id, l), [[alt, neu]]); pruefe(`${was}: ${neu} zählt`, r.ok.every(Boolean), [r.art.find(a => a !== 'gleich'), r.grund.find(Boolean)]); };
for (const [id, a, b] of [['liste', 'curr->next', 'curr.next'], ['avl-baum', 'a->right', 'a.right'], ['avl-baum', 'b->left', 'b.left'], ['prim', 'k->w', 'k.w'], ['dijkstra', 'H.ExtractMin()', 'H->ExtractMin()'], ['bubble-sort-stop', 'getauscht', 'getauscht==1']]) nein('Zeiger und Punkt', id, a, b, id === 'bubble-sort-stop' ? 'java' : 'cpp');
for (const [id, a, b] of [['count-sort', 'bin[j]==0', '!bin[j]'], ['kruskal', 'Menge(u)!=Menge(v)', 'Menge(v)!=Menge(u)'], ['avl-baum', 'GetHeight(elem->right)-GetHeight(elem->left)==2', 'GetHeight(elem->left)-GetHeight(elem->right)==-2'], ['suchbaum', 'NULL', 'nullptr'], ['liste', 'tail->next', 'this->tail->next']]) ja('gleicher Ablauf', id, a, b);
gleich('UNENDLICH-1: Grund mit Eingabe', (r => { const k = r.ok.indexOf(false); return [r.art[k], !!(r.grund[k] && r.grund[k].t)]; })(mit(von('prim'), [['UNENDLICH', 'UNENDLICH-1']])), ['anders', true]);
{ const r = mit(von('insertion-sort'), [['i >= 0 && a[i] > key', 'i>0 && a[i]>key']]), k = r.ok.indexOf(false); pruefe('falsche Lücke nennt Gegenbeispiel', r.art[k] === 'falsch' && r.grund[k].t && r.grund[k].soll); const q = mit(von('insertion-sort'), [['j-1', 'j-1)']]); pruefe('kaputte Klammer', q.grund.some(g => g && g.zeichen)); }
const muss = (was, id, code, gut, l = 'cpp') => { const r = eigen(id, code, l); pruefe(`${was} (${l}): ${gut ? 'besteht' : 'kein Haken'}`, r.ok === gut, r.anders || r.extra && r.extra.r.error || r.T.filter(x => !x.ok).map(x => x.r.error || x.r.out)); return r; };
muss('ggT durch Subtraktion', 'ggt', 'int ggT(int a,int b) { while (a!=b) { if (a>b) a=a-b; else b=b-a; } return a; }', false); muss('ggT alle Teiler', 'ggt', 'int ggT(int a,int b) { int g=1; for (int t=1;t<=a && t<=b;t++) if (a%t==0 && b%t==0) g=t; return g; }', false);
for (const [id, aus, ein] of [['suchbaum', /curr->/g, 'curr.'], ['liste', /curr->/g, 'curr.'], ['avl-baum', /elem->/g, 'elem.'], ['stapel', /this->o/g, 'this.o'], ['liste', /element1 \*elem=/g, 'element1 elem=']]) { const k = kern(von(id)); pruefe(`${id}: Muster da`, aus.test(k)); aus.lastIndex = 0; const r = muss(`${id} mit ${ein}`, id, k.replace(aus, ein), false); pruefe(`${id}: Meldung sagt Zeiger`, r.T.some(x => x.r.error && /Zeiger|Stern/.test(x.r.error.msg)), r.T.map(x => x.r.error)); }
{ const A = von('suchbaum', 'java'), k = kern(A), i = k.search(/(public )?boolean Contains/), j = k.search(/(public )?void Print\(\)/); const r = Pruefung.eigen(A, wrap(A, k.slice(0, i) + 'public boolean Contains(int o) { return Suche(root,o); }\n boolean Suche(tree_element1 e,int o) { if (e==null) return false; if (e.val==o) return true; return Suche(e.left,o)||Suche(e.right,o); }\n' + k.slice(j))); pruefe('Suchbaum: ganzen Baum absuchen gibt keinen Haken', i > 0 && j > i && r.T.every(x => x.ok) && !r.ok, r.T.map(x => x.r.error)); }
muss('Bubble Sort mit x und y', 'bubble-sort', 'public static void BubbleSort(int[] a,int n) { for (int i=0;i<n;i++) for (int j=n-2;j>=i;j--) { int x=a[j], y=a[j+1]; if (x>y) { a[j]=y; a[j+1]=x; } } }', true, 'java');
muss('Count Sort mit !bin[j]', 'count-sort', kern(von('count-sort')).replace('bin[j]==0', '!bin[j]'), true);
muss('MaxTeilSum3 mit x', 'maxteilsum3', 'int MaxTeilsum3(int a[],int n) { int max=int.MinValue, akt=0; for (int i=0;i<n;i++) { int x=a[i]; int s=akt+x; if (s>x) akt=s; else akt=x; if (akt>max) max=akt; } return max; }', true);
muss('MaxTeilSum3 mit for-each', 'maxteilsum3', 'public static int MaxTeilsum3(int[] a,int n) { int max=Integer.MIN_VALUE, akt=0; for (int x : a) { akt=Math.max(akt+x,x); max=Math.max(max,akt); } return max; }', true, 'java');
muss('INT_MIN in Java', 'maxteilsum3', 'public static int MaxTeilsum3(int[] a,int n) { int max=INT_MIN, akt=0; for (int x : a) { akt=Math.max(akt+x,x); max=Math.max(max,akt); } return max; }', false, 'java');
muss('std::swap', 'bubble-sort', 'void BubbleSort(int a[],int n) { for (int i=0;i<n;i++) for (int j=n-2;j>=i;j--) if (a[j]>a[j+1]) std::swap(a[j],a[j+1]); }', true);
{ const r = muss('Dijkstra ohne Heap', 'dijkstra', `void graph::Dijkstra(int s) { for (int v=0;v<n;v++) { dist[v]=UNENDLICH; pred[v]=KEINER; } dist[s]=0; for (int i=0;i<n;i++) for (int u=0;u<n;u++) for (kante *k=AdjList[u];k!=NULL;k=k->next) if (dist[u]!=UNENDLICH && dist[k->v]>dist[u]+k->w) { dist[k->v]=dist[u]+k->w; pred[k->v]=u; } }`, false); pruefe('Dijkstra ohne Heap: Meldung nennt den Heap', r.anders && /Heap/.test(r.anders.text), r.anders); }
/* ---------- gültiger Schülercode, der zuerst abgelehnt wurde ---------- */
muss('Vergleich in Hilfsfunktion', 'insertion-sort', 'bool groesser(int x, int y) { return x > y; } void InsertionSort(int a[],int n) { for (int j=1;j<n;j++) { int key=a[j]; int i=j-1; while (i>=0 && groesser(a[i],key)) { a[i+1]=a[i]; i--; } a[i+1]=key; } }', true);
muss('Vergleich in Hilfsfunktion', 'insertion-sort', 'static boolean groesser(int x, int y) { return x > y; } static void InsertionSort(int[] a,int n) { for (int j=1;j<n;j++) { int key=a[j]; int i=j-1; while (i>=0 && groesser(a[i],key)) { a[i+1]=a[i]; i--; } a[i+1]=key; } }', true, 'java');
muss('Unnötige Vergleiche in Hilfsfunktion', 'insertion-sort', 'bool g(int x, int y) { return x > y; } void InsertionSort(int a[],int n) { for (int j=1;j<n;j++) { int key=a[j]; int i=j-1; while (i>=0 && a[i]>key) { a[i+1]=a[i]; i--; } a[i+1]=key; } for (int q=0;q+1<n;q++) g(a[q],a[q+1]); }', false);
muss('0 als Nullzeiger', 'liste', kern(von('liste')).replace(/NULL/g, '0'), true); muss('0 als Nullzeiger', 'suchbaum', kern(von('suchbaum')).replace(/NULL/g, '0'), true);
muss('Tauschen mit Adressen', 'bubble-sort', 'void tausche(int *x, int *y) { int h=*x; *x=*y; *y=h; } void BubbleSort(int a[],int n) { for (int i=0;i<n;i++) for (int j=n-2;j>=i;j--) if (a[j]>a[j+1]) tausche(&a[j],&a[j+1]); }', true);
muss('Tauschen mit Referenzen', 'bubble-sort', 'void BubbleSort(int a[],int n) { for (int i=0;i<n;i++) for (int j=n-2;j>=i;j--) { int &x=a[j]; int &y=a[j+1]; if (x>y) { int h=x; x=y; y=h; } } }', true);
muss('(*curr).val', 'liste', kern(von('liste')).replace(/curr->/g, '(*curr).'), true);
muss('Liste ohne delete', 'liste', kern(von('liste')).replace('delete h;', ''), false); muss('Stapel ohne delete', 'stapel', kern(von('stapel')).replace('delete[] o;', ''), false);
pruefe('Zeigerrechnung: ehrliche Meldung', /diese Seite kann das nicht/.test(eigen('selection-sort', 'void SelectionSort(int a[],int n) { for (int i=0;i<n;i++) *(a+i)=1; }').T[0].r.error.msg));
