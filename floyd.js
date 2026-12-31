/* Floyd-Warshall: kürzeste Wege zwischen allen Knotenpaaren, als Lektion mit Matrizen.
   Die Vorlesung dazu (V23, 14.01.) lag beim Schreiben noch nicht vor: Code, Texte und Bilder sind Ergänzungen und so gekennzeichnet.
   Knoten zählen hier ab 0 wie die Feldindizes, in den Klausuraufgaben ab 1. x in der Eingabe steht für ∞. */
(function (root) {
const kl = [[0, 8, 'x', 3, 'x'], ['x', 0, 1, 'x', 5], [4, 'x', 0, 'x', 'x'], ['x', 4, 'x', 0, 7], ['x', 'x', 2, 'x', 0]];
const wert = x => x === 'x' ? 'UNENDLICH' : x, zeile = z => `{${z.map(wert).join(',')}}`;
const KERN = J => `${J ? 'public static void FloydWarshall(int[][] D, int[][] P, int n)' : 'void FloydWarshall(int **D, int **P, int n)'} {
  for (int i=0; i<n; i++)          // Vorgaenger der direkten Kanten
    for (int j=0; j<n; j++)
      if (i!=j && ⟦D[i][j]!=UNENDLICH⟧) P[i][j]=⟦i⟧;  //@ Es gibt eine Kante von {i} nach {j}: Vorgänger ist {i}.|Keine Kante von {i} nach {j}, also kein Vorgänger.
      else P[i][j]=KEINER;

  for (int k=0; k<n; k++)          // Umweg ueber k erlaubt
    for (int i=0; i<n; i++)
      for (int j=0; j<n; j++)
        if (D[i][k]!=UNENDLICH && D[k][j]!=UNENDLICH
            && ⟦D[i][k]+D[k][j] < D[i][j]⟧) {         //@ Von {i} nach {j} über {k}: {D[i][k]} + ({D[k][j]}) = {D[i][k]+D[k][j]} ist kürzer als {D[i][j]}.|Von {i} nach {j}: Der Umweg über {k} bringt nichts.
          D[i][j]=⟦D[i][k]+D[k][j]⟧;                  //@ Neue Weglänge von {i} nach {j}: {D[i][j]}.
          P[i][j]=⟦P[k][j]⟧; }                        //@ Der Vorgänger von {j} ist jetzt derselbe wie auf dem Weg von {k}: {P[i][j]}.
}`;
const GIVEN = { cpp: `const int UNENDLICH=INT_MAX, KEINER=-1; // KEINER: kein Vorgaenger
void Zeige(int **M, int n) {
  for (int i=0; i<n; i++) {
    for (int j=0; j<n; j++) { if (M[i][j]==UNENDLICH) cout<<"oo "; else cout<<M[i][j]<<" "; }
    cout<<"/ "; }
  cout<<endl; }`, java: `static final int UNENDLICH=Integer.MAX_VALUE, KEINER=-1; // KEINER: kein Vorgaenger
static void Zeige(int[][] M, int n) {
  for (int i=0; i<n; i++) {
    for (int j=0; j<n; j++) { if (M[i][j]==UNENDLICH) System.out.print("oo "); else System.out.print(M[i][j]+" "); }
    System.out.print("/ "); }
  System.out.println(); }` };
const fahrt = J => i => { const a = i.a, n = a.length; return J
  ? `static void main(String[] args) { int[][] D = {${a.map(zeile).join(',')}}; int[][] P = new int[${n}][${n}]; FloydWarshall(D,P,${n}); Zeige(D,${n}); Zeige(P,${n}); }`
  : `int main() { ${a.map((z, k) => `int d${k}[${n}]=${zeile(z)}; int p${k}[${n}];`).join(' ')} int *D[${n}]={${a.map((_, k) => 'd' + k).join(',')}}; int *P[${n}]={${a.map((_, k) => 'p' + k).join(',')}}; FloydWarshall(D,P,${n}); Zeige(D,${n}); Zeige(P,${n}); }`; };
const T = [kl, [[0, 3, 8, 'x'], ['x', 0, 'x', 1], ['x', 4, 0, 'x'], [2, 'x', -5, 0]], [[0, 5, 'x'], ['x', 0, -2], ['x', 'x', 0]], [[0, 10, 1, 'x'], ['x', 0, 'x', 'x'], ['x', 'x', 0, 2], ['x', 3, 'x', 0]], [[0, 'x'], ['x', 0]], [[0, 1, 'x'], ['x', 0, -3], ['x', 2, 0]], [[0]], [[0, 'x', 'x', 1], [2, 0, 'x', 'x'], ['x', 3, 0, 'x'], ['x', 'x', 4, 0]]].map(a => ({ a }));
const A = {
  id: 'floyd-warshall', name: 'Floyd-Warshall', vl: 23, src: [], quelle: 'Folien zu V23 lagen noch nicht vor', art: 'text', herkunft: 'eigener Code, nicht aus der Vorlesung', view: 'matrizen', matrix: 1, gewichte: 1, rowsArr: '-',
  zeit: 'Θ(n³) bei n Knoten, unabhängig von der Zahl der Kanten', given: GIVEN.cpp, code: KERN(false), driver: fahrt(false), quiet: ['Zeige'], tests: T,
  felder: [['a', 'Gewichtsmatrix: Zeilen mit ; trennen, x für ∞', kl]], demoText: 'Klausurbeispiel', chipsFrage: 'Welchen Graphen soll ich zeigen?',
  chips: () => [['SoSe 26, Aufgabe 6.2', kl, 'klausur'], ['Mit negativen Kanten', T[1].a, 'eigen'], ['Ein Knoten nicht erreichbar', T[3].a, 'eigen'], ['Negativer Zyklus', T[5].a, 'eigen']].map(([t, a, von]) => [t, { a }, von]),
  hilfe: 'Zeile = von, Spalte = nach. Auf der Diagonale steht 0. Höchstens 6 Knoten, Gewichte von −99 bis 99.',
  pruefe(o) { const a = o.a; if (a.some(z => z.length !== a.length)) throw Error('Die Matrix muss quadratisch sein: gleich viele Zeilen wie Spalten.'); if (a.length > 6) throw Error('Höchstens 6 Knoten, sonst wird es unübersichtlich.'); const i = a.findIndex((z, k) => z[k] !== 0); if (i >= 0) throw Error(`Auf der Diagonale muss 0 stehen (Zeile ${i}, Spalte ${i}).`); },
  fix: 'Code und Schreibweise sind von mir, bitte mit den Folien vom 14.01. abgleichen. Das kann dort anders sein: (1) Die Knoten zählen ab 1, wie in den Klausuraufgaben. Dann ist D(k) die Matrix nach der Runde mit dem Zwischenknoten k. Hier zählt k ab 0, darum ist D(1) die Matrix nach der Runde k = 0. (2) Statt einer Matrix, die überschrieben wird, kann es je Runde eine neue geben. Das Ergebnis ist gleich, weil sich Zeile k und Spalte k in Runde k nicht ändern (ohne negativen Zyklus). (3) Bei Gleichstand bleibt der alte Weg, also < und nicht ≤. Mit ≤ ginge P kaputt: Für j = k würde der Vorgänger durch P[k][k] ersetzt, und das ist „keiner“. (4) Statt −1 steht oft NULL oder ein Strich für „kein Vorgänger“. Die Abfrage auf UNENDLICH braucht nur der Rechner, weil ∞ + 1 bei int überläuft.',
  idee: 'Angenommen, du kennst alle kürzesten Wege, die nur über die ersten Knoten laufen. Jetzt darf ein Knoten k dazukommen. Welche zwei Möglichkeiten gibt es für den Weg von i nach j?',
  konzept: 'Entweder der Weg benutzt k nicht, dann bleibt alles, wie es war. Oder er geht über k, dann besteht er aus dem besten Weg von i nach k und dem besten Weg von k nach j. Der kleinere Wert gewinnt. Das ist dynamische Programmierung. Negative Kanten sind erlaubt. Steht am Ende auf der Diagonale eine negative Zahl, gibt es einen negativen Zyklus, und die Werte der betroffenen Paare bedeuten nichts mehr.',
  pseudo: ['D = Gewichtsmatrix, P[i][j] = i bei jeder Kante, sonst NULL', 'Für jeden Zwischenknoten k', '  Für jeden Start i', '    Für jedes Ziel j', '      falls D[i][k] + D[k][j] < D[i][j]', '        D[i][j] = D[i][k] + D[k][j]', '        P[i][j] = P[k][j]'],
};
A.schoen = t => t.replace(/\((\d+|MAX)\)/, '$1').replace(/\bMAX\b/g, '∞').replace(/(^|[ (])-(\d)/g, '$1−$2').replace(/(derselbe wie auf dem Weg von \d+): −1\.$/, '$1: keiner.');
root.fertig(A);
A.java = Object.assign(Object.create(A), { lang: 'java', end: '', given: GIVEN.java, code: KERN(true), driver: fahrt(true), jdiff: 'int[][] D statt int **D. In C++ ist D ein Feld aus Zeigern auf die Zeilen, in Java ein Feld aus Feldern. Der Rest ist gleich.' }); root.fertig(A.java);
root.ALGOS.push(A);

/* ---------- Bild: D und P nebeneinander, am Handy untereinander ---------- */
if (!root.Szenen) return;
const { S, werkzeug: { V, txt, mitLeiste } } = root.Szenen, z = v => v === 'MAX' ? '∞' : v === '?' ? '' : String(v).replace('-', '−'), kein = v => v === '-1' ? '–' : v === '?' ? '' : v;
const M = (s, n) => { const a = s.arrays.find(x => x.name === n); return a && a.rows && a.rows.map(r => [...r]); };
const imLauf = s => V(s, 'k') !== undefined, neg = D => D && D.some((r, i) => +r[i] < 0);
S['floyd-warshall'] = {
  fein: 1, farben: [['cmp', 'dieser Weg wird geprüft'], ['neu', 'die zwei Teile des Umwegs über k'], ['fertig', 'gerade verbessert'], ['chip', 'Zeile und Spalte k']],
  start: 'D ist die Gewichtsmatrix: 0 auf der Diagonale, ∞ wo keine Kante ist. P merkt sich zu jedem Weg den Vorgänger des Ziels. Zeile = von, Spalte = nach.',
  ende: s => neg(M(s, 'D')) ? 'Fertig, aber auf der Diagonale steht eine negative Zahl: Es gibt einen negativen Zyklus, die Werte der betroffenen Paare bedeuten nichts.' : 'Fertig: In D stehen alle kürzesten Weglängen, in P die Vorgänger.',
  phase: s => { const k = V(s, 'k'), n = V(s, 'n'); return k === undefined ? 'Vorgänger der Kanten' : k < n ? `Runde k = ${k}` : 'Alle Runden fertig'; },
  still: s => s.kind === 'cond' && /^k\s*<\s*n$/.test(s.src),
  capStill: s => { const k = V(s, 'k'), n = V(s, 'n'); return (k ? `Runde k = ${k - 1} ist fertig, das ist D(${k}). ` : 'Alle direkten Kanten sind eingetragen, das ist D(0). ') + (k < n ? `Jetzt darf jeder Weg auch über Knoten ${k} laufen.` : ''); },
  cap: (s, t) => /ist kürzer als|^Der Vorgänger von/.test(t) ? A.schoen(t) : '',
  modell(s, c, f) {
    const D = M(s, 'D') || c.D, P = M(s, 'P') || c.P; c.D = D; c.P = P; const n = D.length, leer = () => D.map(r => r.map(() => '')), m = { D, P, d: leer(), p: leer(), text: '', L: D.map((_, k) => ({ l: 'k=' + k })), nr: f.art === 'ende' ? n + 1 : f.art === 'start' || V(s, 'k') === undefined ? 0 : V(s, 'k') + 1 }; if (f.art === 'start' || f.art === 'ende') return m;
    const [k, i, j] = ['k', 'i', 'j'].map(x => V(s, x)), da = [i, j].every(x => x >= 0 && x < n);
    if (k === undefined) { if (da) { m.d[i][j] = 'cmp'; if (s.wr.length) m.p[i][j] = 'fertig'; } return m; }
    if (k >= n) return m; m.k = k; for (let q = 0; q < n; q++) m.d[k][q] = m.d[q][k] = 'chip';
    if (!da) return m; const w = s.wr.length > 0, x = z(D[i][k]), y = z(D[k][j]);
    m.d[i][k] = m.d[k][j] = 'neu'; m.d[i][j] = w ? 'fertig' : 'cmp'; if (w && /^P/.test(s.src)) { m.p[k][j] = 'neu'; m.p[i][j] = 'fertig'; m.d[i][j] = 'fertig'; }
    m.text = w ? `über ${k}: ${x} + ${y[0] === '−' ? `(${y})` : y}` : `${i} → ${k} → ${j}: ${x === '∞' || y === '∞' ? 'kein Weg' : `${x} + ${y[0] === '−' ? `(${y})` : y} = ${z(+D[i][k] + +D[k][j])}`}, bisher ${z(D[i][j])}`; return m;
  },
  bild(m, W) {
    const n = m.D.length, neben = W >= 560, B = neben ? (W - 24) / 2 : W, sl = Math.min(58, (B - 40) / n), h = Math.min(36, sl), items = []; let H = 0;
    [['D', m.D, m.d, z, 'Weglängen D'], ['P', m.P, m.p, kein, 'Vorgänger P']].forEach(([id, X, c, t, titel], q) => {
      const x0 = (neben ? q * (B + 24) : 0) + (B - sl * n) / 2 + 13, y0 = neben ? 0 : q * (n * h + 66), sp = i => x0 + (i + .5) * sl, ze = i => y0 + 58 + i * h;
      items.push(txt(id + 'n', x0 + sl * n / 2, y0 + 11, titel, 'klein'));
      X.forEach((r, i) => { items.push(txt(id + 's' + i, sp(i), y0 + 33, i, m.k === i ? 'ptr' : 'idx'), txt(id + 'z' + i, x0 - 13, ze(i), i, m.k === i ? 'ptr' : 'idx')); r.forEach((v, j) => items.push({ k: 'box', id: id + i + ',' + j, x: sp(j), y: ze(i), w: sl - 4, h: h - 4, t: t(v), c: c[i][j] || 'leise' })); });
      H = Math.max(H, y0 + 58 + (n - .5) * h + 6);
    });
    items.push(txt('rechnung', W / 2, H + 12, m.text, 'klein')); return mitLeiste(m, W, { H: H + 26, items });
  },
};
})(typeof window === 'undefined' ? globalThis : window);
