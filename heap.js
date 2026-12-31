/* Heaps: Heap Sort als Min-Fassung und die Heap-Operationen (Insert, Extract, DecreaseKey, IncreaseKey, Remove), je als Max- und Min-Heap.
   Heapify, BuildHeap und HeapSort stehen als Code auf den Folien (V8, V9). Die Operationen nennt die Vorlesung ohne Code: Insert, ExtractMax,
   Remove und IncreaseKey bei der Prioritätswarteschlange (V14 S. 24), ExtractMin und DecreaseKey im Pseudocode von Prim und Dijkstra (V20, V21).
   Ihr Code hier ist von mir und als solcher gekennzeichnet, siehe `woher`. Marken wie in algos.js. */
(function (root) {
const sort = root.ALGOS.find(a => a.id === 'heap-sort'), roh = { cpp: sort, java: sort.java };
const klein = s => s.replace(/largest/g, 'smallest').replace(/>(a\[(root|smallest)\])/g, '<$1').replace(/größer/g, 'kleiner').replace(/größte/g, 'kleinste').replace(/Größeres/g, 'Kleineres').replace(/Maximum/g, 'Minimum').replace(/Max-Heap/g, 'Min-Heap');
const lektion = (a, j) => { root.fertig(a); a.java = Object.assign(Object.create(a), { lang: 'java', end: '' }, j); root.fertig(a.java); return a; };

/* ---------------- Heap Sort mit Min-Heap ---------------- */
const sortMin = lektion({
  ...Object.fromEntries(['name', 'vl', 'src', 'view', 'ptr', 'range', 'quiet', 'zeit', 'given', 'felder', 'driver', 'tests'].map(k => [k, sort[k]])),
  id: 'heap-sort-min', von: 'heap-sort', art: 'text', herkunft: 'Folien-Code, auf Min-Heap umgedreht', code: klein(roh.cpp.code),
  fix: 'V8 S. 13 erklärt beide Heaps, Code gibt es aber nur für den Max-Heap. Für den Min-Heap habe ich in Heapify die zwei Wertvergleiche von > auf < gedreht und largest in smallest umbenannt. Der Rest ist gleich. Weil jetzt immer das Minimum nach hinten kommt, ist das Ergebnis absteigend sortiert.',
  idee: 'Wo steht im Min-Heap immer das kleinste Element, und wohin tauscht HeapSort es?',
  konzept: 'Heapify lässt einen Wert nach unten sickern, bis beide Nachfolger größer oder gleich sind oder es keine mehr gibt. BuildHeap ruft das von unten nach oben auf. Danach immer das Minimum ans Ende tauschen und den kleineren Heap reparieren.',
  pseudo: ['Heapify: kleinsten Wert aus Wurzel, linkem und rechtem Nachfolger bestimmen', '  falls nicht die Wurzel: tauschen und dort weitermachen', 'BuildHeap: ab dem Vorgänger des letzten Wertes rückwärts Heapify', 'HeapSort: BuildHeap, dann für i von l bis f+1', '  a[f] und a[i] tauschen, Heapify auf f..i−1'],
}, { given: roh.java.given, code: klein(roh.java.code), jdiff: roh.java.jdiff, driver: roh.java.driver });

/* ---------------- Rechnen ohne Code: Eingaben prüfen und Beispiele vorschlagen ---------------- */
const besser = (min, x, y) => min ? x < y : x > y, vater = i => (i - 1) >> 1;
const runter = (h, i, n, min) => { for (;;) { let b = i; [2 * i + 1, 2 * i + 2].forEach(k => { if (k < n && besser(min, h[k], h[b])) b = k; }); if (b === i) return; [h[i], h[b]] = [h[b], h[i]]; i = b; } };
const hoch = (h, i, min) => { while (i > 0 && besser(min, h[i], h[vater(i)])) { [h[i], h[vater(i)]] = [h[vater(i)], h[i]]; i = vater(i); } };
const bau = (a, min) => { const h = a.slice(); for (let i = (h.length - 2) >> 1; i >= 0; i--) runter(h, i, h.length, min); return h; };
const NAMEN = min => min ? { ex: 'ExtractMin', top: 'Minimum', hoch: 'DecreaseKey', runter: 'IncreaseKey' } : { ex: 'ExtractMax', top: 'Maximum', hoch: 'IncreaseKey', runter: 'DecreaseKey' };
/* ops: x = Extract, m = Minimum/Maximum, +5 = Insert 5, 3=1 = Index 3 bekommt den Wert 1, -2 = Index 2 entfernen */
function lauf(a, ops, min) {
  const N = NAMEN(min), h = bau(a, min), start = h.slice(), ruf = []; let platz = h.length;
  String(ops).trim().split(/\s+/).forEach(t => {
    const n = h.length, idx = i => { if (i >= n) throw Error(`„${t}“: Index ${i} gibt es nicht, der Heap hat an dieser Stelle nur ${n} Werte (Index 0 bis ${n - 1}).`); };
    if (t[0] !== '+' && !n) throw Error(`„${t}“: Der Heap ist an dieser Stelle schon leer.`);
    if (t === 'm') return void ruf.push([N.top, `h`, 1]);
    if (t === 'x') { [h[0], h[n - 1]] = [h[n - 1], h[0]]; h.pop(); runter(h, 0, n - 1, min); return void ruf.push([N.ex, `h,${n}`, 1]); }
    if (t[0] === '+') { const k = +t.slice(1); h.push(k); hoch(h, n, min); platz = Math.max(platz, n + 1); if (n + 1 > 15) throw Error('Höchstens 15 Werte im Heap, sonst wird der Baum unlesbar.'); return void ruf.push(['Insert', `h,${n},${k}`]); }
    if (t[0] === '-') { const i = +t.slice(1); idx(i); [h[i], h[n - 1]] = [h[n - 1], h[i]]; h.pop(); if (i < n - 1) { hoch(h, i, min); runter(h, i, n - 1, min); } return void ruf.push(['Remove', `h,${n},${i}`]); }
    const [i, k] = t.split('=').map(Number); idx(i); if (h[i] === k) throw Error(`„${t}“: Auf Index ${i} steht schon ${k}.`);
    const auf = besser(min, k, h[i]); h[i] = k; if (auf) hoch(h, i, min); else runter(h, i, n, min); ruf.push([auf ? N.hoch : N.runter, `h,${n},${i},${k}`]);
  });
  return { start, ruf, platz, ende: h };
}
/* Knöpfe nach Herkunft: [Text, Eingabe, Herkunft]. Die Klausuraufgabe zu ExtractMin und DecreaseKey gehört zum Min-Heap, die zum k-größten Wert zum Max-Heap. */
const beispiele = min => v => {
  const N = NAMEN(min), h = bau(v.a, min), n = h.length, s = min ? -1 : 1, letzter = n - 1, W = 'vorlesung', K = 'klausur', I = 'eigen';
  const L = [[N.ex, 'x', W], ['Insert', `+${h[0] + s}`, W], [N.hoch, `${letzter}=${h[0] + s}`, W], ['Remove', '-' + Math.min(1, letzter), W]];
  if (min && n > 4) { const h2 = lauf(v.a, 'x', min).ende; L.push(['WS 25/26, Aufgabe 6.1 und 6.2: ExtractMin, dann 2× DecreaseKey', `x ${h2.length - 1}=${h2[0] - 1} ${h2.length - 2}=${h2[0] - 2}`, K]); }
  if (!min && n > 2) L.push(['WS 25/26, Aufgabe 6.3: den 3-größten Wert finden (3× ExtractMax)', 'x x x', K]);
  L.push([`${N.top} nur ansehen`, 'm', I], [`${N.runter}: Der Wert wird ${min ? 'größer' : 'kleiner'}`, `0=${h[letzter] - s}`, I]); return L;
};

/* ---------------- Heap-Operationen ---------------- */
const HEAPIFY = l => roh[l].code.split(l === 'java' ? '\n\nstatic void BuildHeap' : '\n\nvoid BuildHeap')[0].replace(/[⟦⟧]/g, '');
function code(l, min) {
  const J = l === 'java', N = NAMEN(min), st = J ? 'static ' : '', a = J ? 'int[] a' : 'int a[]', T = (x, y) => J ? `swap(a,${x},${y})` : `swap(a[${x}],a[${y}])`, op = min ? '<' : '>', kl = min ? 'kleiner' : 'größer';
  return `${st}void NachOben(${a}, int i)
{
  while (⟦i>0 && a[i]${op}a[(i-1)/2]⟧) {   //@ {a[i]} ist ${kl} als sein Vorgänger {a[(i-1)/2]}: tauschen.|{a[i]} bleibt auf Index {i}: Wurzel erreicht oder der Vorgänger passt.
    ${T('i', '⟦(i-1)/2⟧')};           //@ {a[(i-1)/2]} steigt auf Index {(i-1)/2} auf.
    i=⟦(i-1)/2⟧;
  }
}

${st}int ${N.top}(${a})
{
  return ⟦a[0]⟧;                 //@ Das ${N.top} steht immer in der Wurzel: {a[0]}. Der Heap bleibt, wie er ist.
}

${st}int ${N.ex}(${a}, int n)
{
  ${T('0', '⟦n-1⟧')};             //@ Wurzel und letzter Wert tauschen. {a[n-1]} gehört jetzt nicht mehr zum Heap.
  Heapify(a,0,⟦n-2⟧,⟦0⟧);
  return a[⟦n-1⟧];               //@ {a[n-1]} wird zurückgegeben. Werte im Heap: {n-1}.
}

${st}void Insert(${a}, int n, int k)
{
  a[⟦n⟧]=k;                      //@ {k} kommt auf den ersten freien Platz unten: Index {n}.
  NachOben(a,⟦n⟧);
}

${st}void ${N.hoch}(${a}, int n, int i, int k)
{
  a[i]=⟦k⟧;                      //@ Index {i} bekommt den neuen Wert {k}. Er ist ${kl}, also kann er nur nach oben.
  ⟦NachOben(a,i)⟧;
}

${st}void ${N.runter}(${a}, int n, int i, int k)
{
  a[i]=k;                      //@ Index {i} bekommt den neuen Wert {k}. Er ist ${min ? 'größer' : 'kleiner'}, also kann er nur nach unten.
  Heapify(a,0,⟦n-1⟧,⟦i⟧);
}

${st}void Remove(${a}, int n, int i)
{
  ${T('i', '⟦n-1⟧')};             //@ Mit dem letzten Wert tauschen. {a[n-1]} gehört jetzt nicht mehr zum Heap.
  if (i<n-1) {                 //@ Auf Index {i} steht jetzt {a[i]}. Er kann nach oben oder nach unten müssen.|Es war der letzte Wert, fertig.
    NachOben(a,i);
    Heapify(a,0,n-2,i); }
}`;
}
const treiber = (l, min) => i => {
  const r = lauf(i.a, i.ops, min), J = l === 'java', feld = [...r.start, ...Array(r.platz - r.start.length).fill(0)].join(','), aus = x => J ? `System.out.print(${x}+" ");` : `cout<<${x}<<" ";`;
  return `${J ? 'static void main(String[] args)' : 'int main()'} { ${J ? 'int[] h = ' : `int h[${r.platz}]=`}{${feld}}; ${r.ruf.map(([n, p, w]) => w ? aus(`${n}(${p})`) : `${n}(${p});`).join(' ')} ${J ? 'System.out.println();' : 'cout<<endl;'} for (int q=0;q<${r.ende.length};q++) { ${aus('h[q]')} } }`;
};
/* Woher kommt was? Je Funktion: Name, was sie tut, Quellen [Art, Text]. Art: folie = Code steht auf der Folie, vorlesung = dort genannt, aber ohne Code. */
const woher = min => {
  const N = NAMEN(min), prim = 'V20 S. 28 (Prim) und V21 S. 11 (Dijkstra), nur als Name im Pseudocode', prio = 'V14 S. 24 (Prioritätswarteschlange), nur als Name', eigen = ['eigen', 'Code von mir'];
  return [
    ['Heapify', `repariert nach unten: Der Wert sinkt, bis er passt${min ? '. Auf der Folie für den Max-Heap, hier umgedreht' : ''}`, [['folie', 'Code auf V8 S. 14'], ['uebung', 'Blatt 5, Aufgabe 1 und 2'], ['klausur', 'SS 2025, Aufgabe 4'], ['klausur', 'SoSe 26, Aufgabe 5.2']]],
    [N.ex, `${N.top} herausnehmen`, [['vorlesung', min ? prim : prio], ...(min ? [['uebung', 'Blatt 11, Aufgabe 4']] : []), ['klausur', `WS 25/26, Aufgabe ${min ? '6.1' : '6.3'}`], eigen]],
    ['Insert', 'neuen Wert einfügen', [['vorlesung', prio], ['klausur', 'SS 2025, Aufgabe 4'], eigen]],
    [N.hoch, `ein Wert wird ${min ? 'kleiner' : 'größer'} und steigt auf`, [['vorlesung', min ? prim : prio], ...(min ? [['uebung', 'Blatt 11, Aufgabe 4'], ['klausur', 'WS 25/26, Aufgabe 6.2']] : [['klausur', 'WiSe 24/25, Aufgabe 6.2 (längste Wege)']]), eigen]],
    ['Remove', 'irgendeinen Wert entfernen', [['vorlesung', prio], eigen]],
    ['NachOben', 'repariert nach oben: Gegenstück zu Heapify', [['eigen', 'Hilfsfunktion von mir']]],
    [N.top, 'nur ansehen, der Heap bleibt gleich', [['eigen', 'Ergänzung von mir']]],
    [N.runter, `ein Wert wird ${min ? 'größer' : 'kleiner'} und sinkt mit Heapify`, [['eigen', `Ergänzung von mir. In der Vorlesung kommt ${N.runter} nur beim ${min ? 'Max' : 'Min'}-Heap vor`]]],
  ];
};
const START = [12, 5, 9, 3, 8, 10, 6, 4];
const ops = min => {
  const N = NAMEN(min), art = min ? 'Min-Heap' : 'Max-Heap', gross = min ? 'kleinste' : 'größte', TT = [[START, 'x'], [START, `+${min ? 1 : 20} +7`], [START, `7=${min ? 1 : 20} 0=${min ? 15 : 1}`], [START, '-1 m -5'], [[4, 4, 2, 4, 1], 'x x -0'], [[5], 'm x'], [[24, 27, 7, 24], '-2 1=9 2=8'], [[5, 5, 21], 'x +21'], [[9, 7, 6, 18, 25, 15, 22, 11], '6=18 x'], [[16, 19, 25, 17, 30, 23, 14, 26], '3=31 x 1=3'], [[22, 4, 24, 9, 8], '1=19 -1']].map(([a, o]) => ({ a, ops: o }));
  const g = l => { const h = HEAPIFY(l); return roh[l].given + '\n\n' + (min ? klein(h) : h); };
  return lektion({
    id: min ? 'heap-ops-min' : 'heap-ops', ...(min ? { von: 'heap-ops' } : {}), name: 'Heap-Operationen', vl: 8, src: [[8, 14], [14, 24], [20, 28], [21, 11]], view: 'heap', ptr: 'i', quiet: ['swap'], art: 'text', herkunft: 'Heapify von der Folie, der Rest von mir',
    zeit: `${N.top} Θ(1), ${N.ex}, Insert, DecreaseKey, IncreaseKey und Remove je O(log n)`, given: g('cpp'), code: code('cpp', min),
    felder: [['a', 'Werte im Heap', START], ['ops', 'Operationen', 'x']], driver: treiber('cpp', min), tests: TT, demoText: 'Zurücksetzen', chips: beispiele(min),
    hilfe: `Eigene Folge von Operationen: x = ${N.ex}, m = ${N.top}, +7 = Insert 7, 3=1 = Index 3 bekommt den Wert 1, -2 = Index 2 entfernen. Aus deinen Werten wird zuerst mit BuildHeap ein ${art}.`,
    pruefe: v => lauf(v.a, v.ops, min),
    fix: `Die Vorlesung nennt die Operationen, zeigt aber keinen Code dazu. Nur Heapify ist der Folien-Code${min ? ', auf Min-Heap umgedreht' : ''}, alles andere hier habe ich darauf aufgebaut. ${N.ex} macht dasselbe wie ein Durchlauf von HeapSort: ersten und letzten Wert tauschen, dann Heapify.`,
    woher: woher(min),
    idee: `Nach dem Entfernen darf der Baum keine Lücke haben. Welcher Wert kann in die Wurzel, ohne dass unten ein Loch entsteht?`,
    konzept: `Im ${art} steht der ${gross} Wert oben. Es gibt nur zwei Reparaturen: Ein Wert, der ${min ? 'zu klein' : 'zu groß'} für seinen Platz ist, steigt auf (NachOben). Ein Wert, der ${min ? 'zu groß' : 'zu klein'} ist, sickert nach unten (Heapify). Jede Operation ändert eine Stelle und ruft dann die passende Reparatur auf.`,
    pseudo: ['NachOben: solange der Wert besser ist als sein Vorgänger (i−1)/2, tauschen', `${N.top}: Wurzel zurückgeben`, `${N.ex}: Wurzel und letzten Wert tauschen, Heapify auf 0..n−2 ab der Wurzel`, 'Insert: hinten anhängen, NachOben', `${N.hoch}: Wert ändern, NachOben`, `${N.runter}: Wert ändern, Heapify`, 'Remove: mit dem letzten Wert tauschen, dann NachOben und Heapify an dieser Stelle'],
  }, { given: g('java'), code: code('java', min), driver: treiber('java', min), jdiff: 'swap bekommt das Feld und zwei Indizes, weil Java int-Werte als Kopie übergibt. Sonst ist alles gleich.' });
};
const opsMax = ops(false), opsMin = ops(true);
sort.min = sortMin; opsMax.min = opsMin;
root.ALGOS.splice(root.ALGOS.indexOf(sort) + 1, 0, sortMin, opsMax, opsMin);
root.HeapHilfe = { bau, lauf };
})(typeof window === 'undefined' ? globalThis : window);
