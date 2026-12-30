/* Graphalgorithmen: Pseudocode Zeile für Zeile aus den Folien, Beispielgraphen von den Folien.
   ⟦a|b⟧ = Lücke mit erlaubten Antworten. */
(function (root) {
const INF = Infinity, z = x => x === INF ? '∞' : String(x), N = x => x === null ? 'NULL' : String(x);
const adj = (n, E, dir) => { const a = Array.from({ length: n }, () => []); E.forEach(([u, v, w]) => { a[u].push([v, w]); if (!dir) a[v].push([u, w]); }); a.forEach(l => l.sort((x, y) => x[0] - y[0])); return a; };
const key = (u, v) => u < v ? u + '-' + v : v + '-' + u;

/* Min-Heap wie Heapify in V8, nur mit umgedrehtem Vergleich */
function minHeap(n, k) {
  const h = [...Array(n).keys()], sw = (i, j) => { [h[i], h[j]] = [h[j], h[i]]; };
  const down = r => { const l = 2 * r + 1, q = 2 * r + 2; let s = r; if (l < h.length && k(h[l]) < k(h[s])) s = l; if (q < h.length && k(h[q]) < k(h[s])) s = q; if (s !== r) { sw(r, s); down(s); } };
  for (let i = (n - 2) >> 1; i >= 0; i--) down(i);
  return { h, extract() { const m = h[0], x = h.pop(); if (h.length) { h[0] = x; down(0); } return m; }, decrease(v) { let i = h.indexOf(v); while (i > 0 && k(h[i]) < k(h[(i - 1) >> 1])) { sw(i, (i - 1) >> 1); i = (i - 1) >> 1; } } };
}

const G1 = { n: 8, dir: false, pos: [[0, 0], [1, 0], [2, 0], [3, 0], [0, 1], [1, 1], [2, 1], [3, 1]], E: [[0, 1], [0, 4], [1, 5], [2, 3], [2, 5], [2, 6], [3, 6], [3, 7], [5, 6], [6, 7]] };
const G2 = { n: 9, dir: true, pos: [[0, 0], [1, 0], [2, 0], [0, 1], [1, 1], [2, 1], [0, 2], [1, 2], [2, 2]], E: [[0, 4], [1, 0], [1, 6], [1, 8], [2, 1], [4, 3], [5, 4], [6, 7], [7, 3]] };
const G3 = { n: 9, dir: false, pos: [[0, 1], [.7, 0], [1.2, 1], [1.7, 0], [2.7, 0], [3.4, 1], [2.7, 2], [1.7, 2], [.7, 2]],
  E: [[7, 8, 1], [2, 3, 2], [6, 7, 2], [0, 1, 4], [3, 6, 4], [2, 7, 6], [3, 4, 7], [2, 8, 7], [1, 3, 8], [0, 8, 8], [4, 5, 9], [5, 6, 10], [1, 8, 11], [4, 6, 14]] };
const G4 = { n: 5, dir: true, s: true, pos: [[0, 1], [1, 0], [2.4, 0], [1, 2], [2.4, 2]], E: [[0, 1, 3], [0, 3, 5], [1, 2, 6], [1, 3, 1], [3, 1, 1], [3, 2, 4], [3, 4, 6], [2, 4, 1], [4, 2, 7], [4, 0, 3]] };
const G5 = { n: 5, dir: true, s: true, pos: [[0, 1], [1, 0], [2.4, 0], [1, 2], [2.4, 2]], E: [[1, 2, 5], [1, 3, 8], [1, 4, -4], [2, 1, -2], [3, 2, -3], [3, 4, 9], [4, 2, 7], [4, 0, 2], [0, 1, 6], [0, 3, 7]] };

const B = [];
B.push({
  id: 'bfs', name: 'Breitensuche (BFS)', vl: 19, src: [[19, 3], [19, 4], [19, 6]], g: G1, zeit: 'Θ(|V| + |E|)',
  code: `Algorithmus BFS(G, v0)
  Für jeden Knoten u ∈ V \\ {v0}
    u.color = ⟦weiß⟧   u.dist = ⟦∞|unendlich⟧   u.pred = NULL
  v0.color = ⟦grau⟧   v0.dist = ⟦0⟧   v0.pred = NULL
  Schlange Q = ∅
  Q.enqueue(⟦v0⟧)
  Solange Q ≠ ∅
    u = ⟦Q.dequeue()|Q.dequeue⟧
    Für jeden Knoten v ∈ AdjList[u]
      Falls v.color == ⟦weiß⟧
        v.color = ⟦grau⟧   v.dist = ⟦u.dist + 1⟧   v.pred = ⟦u⟧
        ⟦Q.enqueue(v)⟧
    u.color = ⟦schwarz⟧`,
  run(g, st) {
    const A = adj(g.n, g.E, g.dir), col = Array(g.n).fill(0), dist = Array(g.n).fill(INF), pred = Array(g.n).fill(null), Q = [], tree = [], order = [];
    const s = (line, note, x) => st({ line, note, col: [...col], lab: dist.map(z), tree: [...tree], rows: [['Q', Q.map(v => 'v' + v).join(', ') || '∅'], ['fertig', order.map(v => 'v' + v).join(', ') || '–']], ...x });
    s(3, 'Alle Knoten sind weiß mit Abstand ∞.'); col[0] = 1; dist[0] = 0; s(4, 'Startknoten v0: grau, Abstand 0.'); Q.push(0); s(6, 'v0 kommt in die Schlange.');
    while (Q.length) {
      const u = Q.shift(); s(8, `v${u} wird vorne entnommen.`, { cur: u });
      for (const [v] of A[u]) {
        if (col[v]) { s(10, `v${v} ist nicht mehr weiß: überspringen.`, { cur: u, e: [u, v] }); continue; }
        col[v] = 1; dist[v] = dist[u] + 1; pred[v] = u; tree.push(key(u, v)); Q.push(v); s(12, `v${v} ist weiß: Abstand ${dist[v]}, Vorgänger v${u}, ab in die Schlange.`, { cur: u, e: [u, v], row: 0 });
      }
      col[u] = 2; order.push(u); s(13, `Alle Nachbarn von v${u} sind gesehen: schwarz.`, { row: 1 });
    }
    return { dist, pred, order };
  },
  klausur: 'WS 24/25 und SS 24: Reihenfolge der Knoten bei Breiten- und Tiefensuche angeben. SoSe 26: Welche Datenstruktur braucht BFS, welche DFS, und warum?',
  idee: 'Warum eine Schlange und kein Stapel?',
  konzept: 'Erst alle Nachbarn, dann deren Nachbarn. Weiß: nicht erfasst, grau: gesehen und in der Schlange, schwarz: verarbeitet. Bei mehreren Möglichkeiten zuerst der Knoten mit der kleinsten Nummer.',
});
const dfs = (g, st, topo) => {
  const A = adj(g.n, g.E, g.dir), col = Array(g.n).fill(0), a = Array(g.n).fill(0), b = Array(g.n).fill(0), pred = Array(g.n).fill(null), tree = [], order = [], list = []; let time = 0;
  const s = (line, note, x) => st({ line, note, col: [...col], lab: a.map((t, i) => t ? t + '/' + (b[i] || '') : ''), tree: [...tree], rows: [['time', time], topo ? ['Liste', list.map(v => 'v' + v).join(', ') || '∅'] : ['besucht', order.map(v => 'v' + v).join(', ') || '–']], ...x });
  const o = topo ? 1 : 0;
  const visit = u => {
    time++; a[u] = time; col[u] = 1; order.push(u); s(8, `v${u} wird zum ersten Mal gesehen: firsttime ${time}, grau.`, { cur: u });
    for (const [v] of A[u]) {
      if (col[v]) { s(10, `v${v} ist nicht weiß${col[v] === 1 && g.dir ? ', sondern grau: Hier wäre ein Kreis' : ''}: überspringen.`, { cur: u, e: [u, v] }); continue; }
      pred[v] = u; tree.push(g.dir ? u + '>' + v : key(u, v)); s(11, `v${v} ist weiß: sofort dorthin weiter in die Tiefe.`, { cur: u, e: [u, v] }); visit(v);
    }
    col[u] = 2; time++; b[u] = time; s(14, `Von v${u} geht es nicht mehr weiter: lasttime ${time}, schwarz.`, { cur: u });
    if (topo) { list.unshift(u); s(15, `v${u} ist schwarz geworden: vorne in die Liste.`, { cur: u, row: 1 }); }
  };
  s(2, 'Alle Knoten sind weiß.');
  for (let u = 0; u < g.n; u++) if (!col[u]) { s(5, `v${u} ist noch weiß: hier startet DFSVisit.`, { cur: u }); visit(u); }
  if (topo) s(16, 'Die Liste ist eine topologische Sortierung: Alle Kanten zeigen von links nach rechts.', { row: 1 });
  return { a, b, order, list };
};
B.push({
  id: 'dfs', name: 'Tiefensuche (DFS)', vl: 19, src: [[19, 12], [19, 13], [19, 14]], g: G1, zeit: 'Θ(|V| + |E|), wie die Breitensuche',
  code: `Algorithmus DFS(G)
  Für jeden Knoten u ∈ V:   u.color = ⟦weiß⟧   u.pred = NULL
  time = 0
  Für jeden Knoten u ∈ V:
    Falls u.color == ⟦weiß⟧:   DFSVisit(G, u)

Algorithmus DFSVisit(G, u)
  time = time + 1   u.⟦firsttime⟧ = time   u.color = ⟦grau⟧
  Für jeden Knoten v ∈ AdjList[u]
    Falls v.color == ⟦weiß⟧
      v.pred = ⟦u⟧   ⟦DFSVisit(G, v)⟧
  u.color = ⟦schwarz⟧
  time = time + 1
  u.⟦lasttime⟧ = time`,
  run: (g, st) => dfs(g, st, false),
  klausur: 'WS 24/25: Welcher Status zeigt bei der Tiefensuche einen Zyklus an, und warum? (Grau: Der Knoten liegt noch auf dem aktuellen Pfad. Im ungerichteten Graphen zählt der direkte Vorgänger nicht.)',
  idee: 'Wo steckt der Stapel, obwohl im Pseudocode keiner vorkommt?',
  konzept: 'Vom aktuellen Knoten sofort zum ersten weißen Nachbarn weiter. Erst wenn es keinen mehr gibt, wird der Knoten schwarz und es geht zurück. Der Stapel sind die rekursiven Aufrufe.',
});
B.push({
  id: 'topo', name: 'Topologische Sortierung', vl: 19, src: [[19, 51], [19, 52], [19, 53]], g: G2, zeit: 'Θ(|V| + |E|)',
  code: `Algorithmus TopologicalSort(G): benutze DFS(G)
  Für jeden Knoten u ∈ V:   u.color = weiß   u.pred = NULL
  time = 0
  Für jeden Knoten u ∈ V:
    Falls u.color == ⟦weiß⟧:   DFSVisit(G, u)

Algorithmus DFSVisit(G, u)
  time = time + 1   u.firsttime = time   u.color = ⟦grau⟧
  Für jeden Knoten v ∈ AdjList[u]
    Falls v.color == ⟦weiß⟧
      v.pred = u   ⟦DFSVisit(G, v)⟧
  u.color = ⟦schwarz⟧
  time = time + 1
  u.lasttime = time
  ⟦u⟧ ⟦vorne|am Anfang⟧ an die lineare, verkettete Liste einfügen
Gib die Liste zurück`,
  run: (g, st) => dfs(g, st, true),
  fix: 'Die Folie sagt nur „Benutze DFS(G) mit folgender Änderung“. Ich habe die Änderung direkt in den DFS-Pseudocode eingesetzt.',
  klausur: 'WS 24/25: alle möglichen topologischen Sortierungen angeben. Der Algorithmus liefert nur eine davon.',
  idee: 'Welcher Knoten wird zuerst schwarz: einer, von dem noch viel abhängt, oder eine Sackgasse?',
  konzept: 'Wird ein Knoten schwarz, sind alle seine Nachfolger schon fertig. Darum kommt er vor sie, also vorne in die Liste. Geht nur ohne Kreise (dag).',
});
B.push({
  id: 'kruskal', name: 'Kruskal (MST)', vl: 20, src: [[20, 9], [20, 12], [20, 15], [20, 18]], g: G3, zeit: 'Θ(|E| log |E|) = Θ(|E| log |V|)',
  code: `Algorithmus MST_Kruskal(G, w)
  MST = ⟦∅|leer⟧
  Für jeden Knoten v ∈ V
    ⟦ErzeugeMenge(v)⟧
  Sortiere die Kanten ⟦aufsteigend⟧ entsprechend ihres Gewichts w
  Für jede Kante (u, v) ∈ E nach aufsteigendem Gewicht
    Falls Menge(u) ⟦≠|!=⟧ Menge(v)
      MST = MST ∪ ⟦(u, v)|{(u, v)}⟧
      ⟦Vereinige(u, v)⟧`,
  run(g, st) {
    const p = [...Array(g.n).keys()], h = Array(g.n).fill(0), tree = [], no = []; let sum = 0;
    const find = v => p[v] === v ? v : find(p[v]);
    const s = (line, note, x) => st({ line, note, col: Array(g.n).fill(0), lab: p.map((_, i) => 'v' + i), own: true, tree: [...tree], no: [...no], parent: [...p], rows: [['Gewicht', sum]], ...x });
    s(4, 'Jeder Knoten ist ein eigener Baum und zeigt auf sich selbst.'); s(5, 'Kanten nach Gewicht: ' + g.E.map(e => e[2]).join(', ') + '.');
    for (const [u, v, w] of g.E) {
      const a = find(u), b = find(v);
      if (a === b) { no.push(key(u, v)); s(7, `Kante (v${u}, v${v}) mit Gewicht ${w}: gleiche Menge (Wurzel ${a}), das gäbe einen Kreis.`, { e: [u, v] }); continue; }
      tree.push(key(u, v)); sum += w; if (h[a] >= h[b]) { p[b] = a; if (h[a] === h[b]) h[a]++; } else p[a] = b;
      s(9, `Kante (v${u}, v${v}) mit Gewicht ${w}: verschiedene Mengen (Wurzeln ${a} und ${b}). Kante nehmen, niedrigeren Baum an die Wurzel des höheren hängen.`, { e: [u, v] });
    }
    return { p, sum, tree };
  },
  fix: 'Bei gleichen Gewichten ist die Reihenfolge frei. Hier läuft sie so, dass dieselben Bäume wie auf den Folien entstehen.',
  klausur: 'SS 2025 und WS 25/26: Algorithmus wie Kruskal, nur andersherum (teuerste Kanten streichen). Am Ende die übrigen Kanten und den Namen des Ergebnisses angeben.',
  idee: 'Woran erkennst du ohne Zeichnung, ob eine Kante einen Kreis schließt?',
  konzept: 'Haben beide Endknoten dieselbe Wurzel, sind sie schon verbunden, und die Kante gäbe einen Kreis. Sonst nehmen und die Bäume vereinigen, den niedrigeren an den höheren.',
});
const heapRow = (H, k) => ['H', H.h.map(v => `v${v}(${z(k[v])})`).join(', ') || '∅'];
B.push({
  id: 'prim', name: 'Prim (MST)', vl: 20, src: [[20, 27], [20, 28], [20, 29]], g: G3, zeit: 'O(|E| log |V|) mit Min-Heap',
  code: `Algorithmus MST_Prim(G, w, v0)
  Für jeden Knoten u ∈ V
    u.key = ⟦∞|unendlich⟧   u.pred = NULL
  v0.key = ⟦0⟧
  H = BuildHeap(V)   // Min-Heap über Key
  Solange (H nicht leer)
    u = ⟦H.ExtractMin()|H.ExtractMin⟧   // Knoten mit leichtester Kante
    Für jeden Knoten v ∈ AdjList[u]
      Falls ⟦v ∈ H|v in H⟧ und ⟦w(u, v)⟧ < v.key
        H.⟦DecreaseKey(v, w(u, v))⟧
        v.pred = ⟦u⟧`,
  run(g, st) {
    const A = adj(g.n, g.E, false), k = Array(g.n).fill(INF), pred = Array(g.n).fill(null), col = Array(g.n).fill(0), heaps = []; k[0] = 0; const H = minHeap(g.n, v => k[v]);
    const tree = () => pred.map((q, v) => q === null || !col[v] ? null : key(q, v)).filter(Boolean);
    const s = (line, note, x) => st({ line, note, col: [...col], lab: k.map((_, i) => 'v' + i), own: true, tree: tree(), heap: H.h.map(v => ['v' + v, z(k[v])]), rows: [heapRow(H, k), ['pred', pred.map(N).join(', ')]], ...x });
    s(5, 'Start bei v0 mit Key 0, alle anderen ∞. Der Min-Heap ist gebaut.'); heaps.push([...H.h]);
    while (H.h.length) {
      const u = H.extract(); col[u] = 2; s(7, `v${u} hat den kleinsten Key (${k[u]})${pred[u] === null ? '' : ` und kommt über v${pred[u]} in den Baum`}.`, { cur: u });
      for (const [v, w] of A[u]) {
        if (!H.h.includes(v)) { s(9, `v${v} ist schon im Baum.`, { cur: u, e: [u, v] }); continue; }
        if (w >= k[v]) { s(9, `v${v}: Gewicht ${w} ist nicht kleiner als der Key ${k[v]}.`, { cur: u, e: [u, v] }); continue; }
        k[v] = w; H.decrease(v); pred[v] = u; s(11, `v${v}: neuer Key ${w}, Vorgänger v${u}.`, { cur: u, e: [u, v] });
      }
      heaps.push([...H.h]);
    }
    return { pred, heaps, sum: k.reduce((a, b) => a + b) };
  },
  klausur: 'WS 25/26: ExtractMin und zweimal DecreaseKey an einem Heap vorführen. Schreib hier den Heap nach jedem Schritt selbst auf und vergleiche.',
  idee: 'Was bedeutet der Key eines Knotens, der noch nicht im Baum ist?',
  konzept: 'Der Key ist das Gewicht der leichtesten Kante vom aktuellen Baum zu diesem Knoten. Immer den Knoten mit kleinstem Key aufnehmen und dann die Keys seiner Nachbarn verbessern. Es zählt nur die eine Kante, nicht der ganze Weg.',
});
B.push({
  id: 'dijkstra', name: 'Dijkstra', vl: 21, src: [[21, 10], [21, 11], [21, 12]], g: G4, zeit: 'O(|V| log |V| + |E| log |V|) mit Min-Heap, O(|V|²) mit Feld',
  code: `Algorithmus Dijkstra(G, w, s)
  Für jeden Knoten v ∈ V:   v.dist = ⟦∞|unendlich⟧   v.pred = NULL
  s.dist = ⟦0⟧
  H = BuildHeap(V)   // Min-Heap über Distanzen
  Solange (H nicht leer)
    u = ⟦H.ExtractMin()|H.ExtractMin⟧   // Knoten mit kleinster Distanz
    Für jeden Knoten v ∈ AdjList[u]
      Falls v.dist > ⟦u.dist + w(u, v)⟧   // Ggf. relaxieren
        v.dist = ⟦u.dist + w(u, v)⟧   v.pred = ⟦u⟧
        H.⟦DecreaseKey(v, v.dist)⟧`,
  run(g, st) {
    const A = adj(g.n, g.E, true), d = Array(g.n).fill(INF), pred = Array(g.n).fill(null), col = Array(g.n).fill(0), order = []; d[0] = 0; const H = minHeap(g.n, v => d[v]);
    const tree = () => pred.map((q, v) => q === null ? null : q + '>' + v).filter(Boolean);
    const s = (line, note, x) => st({ line, note, col: [...col], lab: d.map(z), tree: tree(), heap: H.h.map(v => ['v' + v, z(d[v])]), rows: [heapRow(H, d), ['pred', pred.map(N).join(', ')]], ...x });
    s(4, 'Start s = v0 hat Distanz 0, alle anderen ∞. Der Min-Heap ist gebaut.');
    while (H.h.length) {
      const u = H.extract(); col[u] = 2; order.push(u); s(6, `v${u} hat die kleinste Distanz (${z(d[u])}). Sie ist jetzt endgültig.`, { cur: u });
      for (const [v, w] of A[u]) {
        if (!(d[v] > d[u] + w)) { s(8, `v${v}: ${d[u]} + ${w} = ${d[u] + w} ist nicht besser als ${z(d[v])}.`, { cur: u, e: [u, v] }); continue; }
        const alt = z(d[v]); d[v] = d[u] + w; pred[v] = u; H.decrease(v); s(10, `v${v} relaxieren: ${d[u]} + ${w} = ${d[v]} statt ${alt}, Vorgänger v${u}.`, { cur: u, e: [u, v] });
      }
    }
    return { d, pred, order };
  },
  klausur: 'SS 24 und WS 24/25: Dijkstra für längste Wege umbauen, mit Heaps und Vorgängern, und begründen, warum das nicht funktioniert. SoSe 26: Entnahmereihenfolge, d und π nach jeder Entnahme.',
  idee: 'Warum kann die Distanz des entnommenen Knotens später nicht mehr kleiner werden?',
  konzept: 'Ohne negative Kanten ist jeder andere Weg mindestens so lang wie der kleinste Wert im Heap. Relaxieren heißt: Ist der Weg über u kürzer, dann Distanz und Vorgänger ersetzen.',
});
B.push({
  id: 'bellman-ford', name: 'Bellman-Ford', vl: 21, src: [[21, 21], [21, 22], [21, 24]], g: G5, zeit: 'Θ(|V| · |E|)',
  code: `Algorithmus BellmannFord(G, w, s)
  Für jeden Knoten v ∈ V:   v.dist = ∞   v.pred = NULL
  s.dist = ⟦0⟧
  Für i = 1 bis ⟦|V| - 1⟧
    Für jede ⟦Kante⟧ (u, v) ∈ E
      Falls v.dist > ⟦u.dist + w(u, v)⟧   // Ggf. relaxieren
        v.dist = ⟦u.dist + w(u, v)⟧
        v.pred = ⟦u⟧
  Für jede Kante (u, v) ∈ E   // Negativer Zyklus?
    Falls ⟦v.dist > u.dist + w(u, v)⟧
      return „negativer Zyklus“`,
  run(g, st) {
    const d = Array(g.n).fill(INF), pred = Array(g.n).fill(null), snaps = []; d[0] = 0; let it = 0;
    const tree = () => pred.map((q, v) => q === null ? null : q + '>' + v).filter(Boolean);
    const s = (line, note, x) => st({ line, note, col: Array(g.n).fill(0), lab: d.map(z), tree: tree(), rows: [['Iteration', it || '–'], ['pred', pred.map(N).join(', ')]], ...x });
    s(3, 's = v0 hat Distanz 0, alle anderen ∞.');
    for (it = 1; it < g.n; it++) {
      g.E.forEach(([u, v, w], n) => {
        if (d[v] > d[u] + w) { const alt = z(d[v]); d[v] = d[u] + w; pred[v] = u; s(8, `Kante ${n + 1}: (v${u}, v${v}) relaxieren: ${d[u]} + (${w}) = ${d[v]} statt ${alt}.`, { e: [u, v], row: 1 }); }
        else s(6, `Kante ${n + 1}: (v${u}, v${v}) bringt nichts: ${z(d[u])} + (${w}) ist nicht kleiner als ${z(d[v])}.`, { e: [u, v] });
      });
      snaps.push([d.map(z).join(','), pred.map(N).join(',')]);
    }
    it = g.n - 1; g.E.forEach(([u, v, w]) => { if (d[v] > d[u] + w) s(11, 'Negativer Zyklus!', { e: [u, v] }); });
    s(10, 'Keine Kante lässt sich noch verbessern: kein negativer Zyklus, alle Wege sind berechnet.');
    return { d, pred, snaps };
  },
  fix: 'Die Kantenreihenfolge ist die von der Folie. Mit einer anderen Reihenfolge sehen die Zwischenstände anders aus, das Endergebnis bleibt gleich.',
  klausur: 'Floyd-Warshall kam in SS 2025, WS 25/26 und SoSe 26 dran, steht aber nicht in den hochgeladenen Folien. V21 endet genau davor (All-Pairs-Shortest-Paths).',
  idee: 'Wie viele Kanten kann ein kürzester Weg höchstens haben, wenn es keine negativen Zyklen gibt?',
  konzept: 'Höchstens |V|−1. Also relaxierst du |V|−1 mal jede Kante. Geht es danach immer noch besser, gibt es einen negativen Zyklus.',
});
B.forEach(b => {
  b.graph = true; b.art = 'pseudo';
  b.full = b.code.replace(/⟦([^|⟧]*)(\|[^⟧]*)?⟧/g, (_, a, r) => /^\|V\| - 1/.test(_.slice(1)) ? '|V| - 1' : a);
  b.gapCode = b.code; b.steps = []; b.result = b.run(b.g, s => b.steps.push(s));
});
root.GRAPHS = B;
})(typeof window === 'undefined' ? globalThis : window);
