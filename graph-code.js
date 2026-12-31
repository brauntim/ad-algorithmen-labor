/* Der Pseudocode der Graphalgorithmen (V19 bis V21) als C++ und Java, Zeile für Zeile übertragen.
   Auf den Folien steht dafür kein Programmcode: Klassen, Heap und Kantenliste (given) sind Ergänzungen,
   soweit möglich aus V6 (Insertion Sort), V8 (Heapify) und V10 (Schlange, Liste). */
(function (root) {
const byId = Object.fromEntries(root.ALGOS.map(a => [a.id, a])), G = Object.fromEntries(root.GRAPHS.map(b => [b.id, b]));
const Q = { cpp: byId.schlange.full, java: byId.schlange.java.full };

const KONST = { cpp: `const int WEISS=0, GRAU=1, SCHWARZ=2;
const int UNENDLICH=INT_MAX, KEINER=-1; // KEINER: kein Vorgaenger (NULL)`,
  java: `  static final int WEISS=0, GRAU=1, SCHWARZ=2;
  static final int UNENDLICH=Integer.MAX_VALUE, KEINER=-1; // KEINER: kein Vorgaenger (NULL)` };
const ELEM = { cpp: `class kante {      // Element einer Adjazenzliste
  public: int v, w; // Nachbar und Gewicht
          kante *next;
};`, java: `class kante {      // Element einer Adjazenzliste
  public int v, w; // Nachbar und Gewicht
  public kante next;
}` };
const PAAR = { cpp: `class kante {
  public: int u, v, w; // Kante (u, v) mit Gewicht w
};`, java: `class kante {
  public int u, v, w; // Kante (u, v) mit Gewicht w
}` };
const HEAP = { cpp: `// Min-Heap: Heapify wie in V8, nur mit umgedrehtem Vergleich
class minheap {
  private: int *h, *pos, *key, size; // h: Knoten, pos: Stelle des Knotens in h
           void Tausche(int i, int j);
           void Heapify(int root);
  public:  minheap(int n, int *key);
           bool IsEmpty();
           bool Contains(int v);
           int ExtractMin();
           void DecreaseKey(int v, int k);
};
minheap::minheap(int n, int *key) { // BuildHeap(V)
  this->key=key; size=n; h=new int[n]; pos=new int[n];
  for (int i=0;i<n;i++) { h[i]=i; pos[i]=i; }
  for (int i=(n-2)/2;i>=0;i--) Heapify(i); }
void minheap::Tausche(int i, int j) {
  int x=h[i]; h[i]=h[j]; h[j]=x; pos[h[i]]=i; pos[h[j]]=j; }
void minheap::Heapify(int root) {
  int smallest=root, left=root*2+1, right=root*2+2;
  if (left<size && key[h[left]]<key[h[smallest]]) smallest=left;
  if (right<size && key[h[right]]<key[h[smallest]]) smallest=right;
  if (smallest!=root) { Tausche(root,smallest); Heapify(smallest); } }
bool minheap::IsEmpty() { return size==0; }
bool minheap::Contains(int v) { return pos[v]<size; }
int minheap::ExtractMin() {
  int v=h[0]; Tausche(0,size-1); size--; Heapify(0); return v; }
void minheap::DecreaseKey(int v, int k) {
  key[v]=k; int i=pos[v];
  while (i>0 && key[h[i]]<key[h[(i-1)/2]]) { Tausche(i,(i-1)/2); i=(i-1)/2; } }`,
java: `// Min-Heap: Heapify wie in V8, nur mit umgedrehtem Vergleich
class minheap {
  private int[] h, pos, key; // h: Knoten, pos: Stelle des Knotens in h
  private int size;
  public minheap(int n, int[] key) { // BuildHeap(V)
    this.key=key; size=n; h=new int[n]; pos=new int[n];
    for (int i=0;i<n;i++) { h[i]=i; pos[i]=i; }
    for (int i=(n-2)/2;i>=0;i--) Heapify(i); }
  private void Tausche(int i, int j) {
    int x=h[i]; h[i]=h[j]; h[j]=x; pos[h[i]]=i; pos[h[j]]=j; }
  private void Heapify(int root) {
    int smallest=root, left=root*2+1, right=root*2+2;
    if (left<size && key[h[left]]<key[h[smallest]]) smallest=left;
    if (right<size && key[h[right]]<key[h[smallest]]) smallest=right;
    if (smallest!=root) { Tausche(root,smallest); Heapify(smallest); } }
  public boolean IsEmpty() { return size==0; }
  public boolean Contains(int v) { return pos[v]<size; }
  public int ExtractMin() {
    int v=h[0]; Tausche(0,size-1); size--; Heapify(0); return v; }
  public void DecreaseKey(int v, int k) {
    key[v]=k; int i=pos[v];
    while (i>0 && key[h[i]]<key[h[(i-1)/2]]) { Tausche(i,(i-1)/2); i=(i-1)/2; } }
}` };

/* Klasse graph mit Adjazenzlisten (adj) oder Kantenliste. felder: Attribute je Knoten, m: Köpfe der Methoden, die gelernt werden */
function klasse(l, { adj, felder, extra, m, zeigen }) {
  const J = l === 'java', f = felder.map(x => J ? x : '*' + x).join(', ');
  const zeile = x => `for (int v=0;v<n;v++) ${zahl(x)}`;
  const zahl = x => J ? `System.out.print((${x}[v]==UNENDLICH ? "oo" : ""+${x}[v])+" ");` : `if (${x}[v]==UNENDLICH) cout<<"oo "; else cout<<${x}[v]<<" ";`;
  const nl = J ? 'System.out.println();' : 'cout<<endl;', aus = zeigen.map(x => x === 'liste' ?
    (J ? `for (element1 e=head;e!=null;e=e.next) System.out.print(e.val+" "); ${nl}` : `for (element1 *e=head;e!=NULL;e=e->next) cout<<e->val<<" "; ${nl}`)
    : x === 'mst' ? (J ? `for (int i=0;i<anzahl;i++) System.out.print("("+MST[i].u+","+MST[i].v+") "); ${nl}` : `for (int i=0;i<anzahl;i++) cout<<"("<<MST[i]->u<<","<<MST[i]->v<<") "; ${nl}`)
    : `${J ? 'System.out.print' : 'cout<<'}${J ? `("${x}: ");` : `"${x}: ";`} ${zeile(x)} ${nl}`);
  const neu = felder.map(x => `${x}=new int[n];`).join(' ');
  if (J) return `class graph {
${KONST.java}
  int n;            // Knoten 0 bis n-1
${adj ? '  kante[] AdjList;  // AdjList[u]: Liste der Nachbarn von u' : `  int m;            // Anzahl der Kanten
  kante[] E;        // alle Kanten`}
  int[] ${f};${extra ? '\n  ' + extra.java : ''}

  graph(int n${adj ? '' : ', int m'}) {
    this.n=n; ${adj ? 'AdjList=new kante[n];' : 'this.m=0; E=new kante[m];'}
    ${neu}${extra && extra.neu ? ' ' + extra.neu.java : ''} }
${adj ? `  void Verbinde(int u, int v, int w) {
    kante k=new kante(); k.v=v; k.w=w; k.next=AdjList[u]; AdjList[u]=k; }` : `  void NeueKante(int u, int v, int w) {
    kante k=new kante(); k.u=u; k.v=v; k.w=w; E[m++]=k; }`}${extra && extra.hilf ? '\n' + extra.hilf.java : ''}
  void Ausgabe() {
    ${aus.join('\n    ')} }
`;
  return `class graph {
  public: int n;           // Knoten 0 bis n-1
${adj ? '          kante **AdjList; // AdjList[u]: Liste der Nachbarn von u' : `          int m;           // Anzahl der Kanten
          kante **E;       // alle Kanten`}
          int ${f};${extra ? '\n          ' + extra.cpp : ''}
          graph(int n${adj ? '' : ', int m'});
          void ${adj ? 'Verbinde' : 'NeueKante'}(int u, int v, int w);${extra && extra.kopf ? '\n          ' + extra.kopf : ''}
          void Ausgabe();
          ${m.join('\n          ')}
};
graph::graph(int n${adj ? '' : ', int m'}) {
  this->n=n; ${adj ? 'AdjList=new kante*[n]; for (int i=0;i<n;i++) AdjList[i]=NULL;' : 'this->m=0; E=new kante*[m];'}
  ${neu}${extra && extra.neu ? ' ' + extra.neu.cpp : ''} }
${adj ? `void graph::Verbinde(int u, int v, int w) {
  kante *k=new kante; k->v=v; k->w=w; k->next=AdjList[u]; AdjList[u]=k; }` : `void graph::NeueKante(int u, int v, int w) {
  kante *k=new kante; k->u=u; k->v=v; k->w=w; E[m++]=k; }`}${extra && extra.hilf ? '\n' + extra.hilf.cpp : ''}
void graph::Ausgabe() {
  ${aus.join('\n  ')} }`;
}

/* Testgraphen */
const kn = (n, E) => ({ n, E }), folie = id => ({ name: 'Foliengraph', n: G[id].g.n, E: G[id].g.E });
const UG = [{ name: 'Weg mit 4 Knoten', ...kn(4, [[0, 1, 2], [1, 2, 3], [2, 3, 1]]) }, { name: 'Dreieck mit Anhang', ...kn(4, [[0, 1, 5], [0, 2, 1], [1, 2, 2], [2, 3, 7]]) }, { name: 'Stern', ...kn(5, [[0, 1, 4], [0, 2, 3], [0, 3, 2], [0, 4, 1]]) }, { name: 'vollständiger Graph mit 5 Knoten', ...kn(5, [[0, 1, 7], [0, 2, 3], [0, 3, 9], [0, 4, 5], [1, 2, 4], [1, 3, 1], [1, 4, 8], [2, 3, 6], [2, 4, 2], [3, 4, 10]]) }];
const LOSE = { name: 'zwei getrennte Teile', ...kn(5, [[0, 1, 1], [2, 3, 1], [3, 4, 1]]) };
const DAG = [{ name: 'Raute', ...kn(4, [[0, 1], [0, 2], [1, 3], [2, 3]]) }, { name: 'Kette rückwärts', ...kn(4, [[3, 2], [2, 1], [1, 0]]) }, { name: 'ohne Kanten', ...kn(3, []) }];
const WG = [{ name: 'Umweg ist kürzer', ...kn(4, [[0, 1, 10], [0, 2, 1], [2, 3, 2], [3, 1, 3]]) }, { name: 'ein Knoten nicht erreichbar', ...kn(4, [[0, 1, 4], [1, 2, 1], [3, 0, 2]]) }, { name: 'Kette', ...kn(3, [[0, 1, 2], [1, 2, 5]]) }];
const NEG = [{ name: 'negative Kante', ...kn(3, [[0, 1, 5], [0, 2, 3], [1, 2, -4]]) }, { name: 'negativer Zyklus', ...kn(3, [[0, 1, 1], [1, 2, -3], [2, 1, 2]]) }, { name: 'Kette, Kanten von hinten', ...kn(4, [[2, 3, 1], [1, 2, 1], [0, 1, 1]]) }];

const treiber = (l, adj, dir, ruf) => i => {
  const J = l === 'java', groesse = adj ? i.n : i.n + ',' + i.E.length;
  let e = i.E.map(([u, v, w]) => [u, v, w === undefined ? 1 : w]);
  if (adj) { if (!dir) e = e.flatMap(([u, v, w]) => [[u, v, w], [v, u, w]]); e.sort((a, b) => b[1] - a[1]); }   // vorne eingefügt, also am Ende aufsteigend
  return `${J ? 'static void main(String[] args)' : 'int main()'} { graph G${J ? ' = new graph' : ''}(${groesse}); ${e.map(k => `G.${adj ? 'Verbinde' : 'NeueKante'}(${k});`).join(' ')} ${ruf[l] || ruf} G.Ausgabe(); }`;
};

const DEFS = {
'kruskal': { adj: false, felder: ['parent', 'hoehe'], extra: { cpp: 'kante **MST; int anzahl; // gewaehlte Kanten', java: 'kante[] MST; int anzahl; // gewaehlte Kanten', neu: { cpp: 'MST=new kante*[n]; anzahl=0;', java: 'MST=new kante[n]; anzahl=0;' }, kopf: 'void SortiereKanten();',
    hilf: { cpp: `void graph::SortiereKanten() { // Insertion Sort aus V6, Schluessel ist das Gewicht
  for (int j=1;j<m;j++) {
    kante *key=E[j]; int i=j-1;
    while (i>=0 && E[i]->w>key->w) { E[i+1]=E[i]; i=i-1; }
    E[i+1]=key; } }`, java: `  void SortiereKanten() { // Insertion Sort aus V6, Schluessel ist das Gewicht
    for (int j=1;j<m;j++) {
      kante key=E[j]; int i=j-1;
      while (i>=0 && E[i].w>key.w) { E[i+1]=E[i]; i=i-1; }
      E[i+1]=key; } }` } }, zeigen: ['mst'], m: ['void ErzeugeMenge(int v);', 'int Menge(int u);', 'void Vereinige(int u, int v);', 'void MST_Kruskal();'], vor: [PAAR], lab: 'name', ruf: 'G.MST_Kruskal();', tests: UG, quiet: ['ErzeugeMenge', 'Menge', 'Vereinige', 'SortiereKanten'],
  cpp: `void graph::ErzeugeMenge(int v) {
  parent[v]=⟦v⟧; hoehe[v]=0; }

int graph::Menge(int u) {
  while (⟦parent[u]!=u⟧) u=⟦parent[u]⟧;
  return u; }

void graph::Vereinige(int u, int v) {
  int a=Menge(u), b=Menge(v);
  if (hoehe[a]>=hoehe[b]) {
    parent[b]=⟦a⟧;
    if (hoehe[a]==hoehe[b]) hoehe[a]++; }
  else parent[a]=⟦b⟧; }

void graph::MST_Kruskal() {
  anzahl=0;                                   //@ MST ist noch leer.
  for (int v=0; v<n; v++) ⟦ErzeugeMenge(v)⟧;  //@ v{v} ist ein eigener Baum und zeigt auf sich selbst.
  ⟦SortiereKanten()⟧;                         //@ Die Kanten sind aufsteigend nach Gewicht sortiert.
  for (int i=0; i<m; i++) {
    int u=E[i]->u, v=E[i]->v;                 //@ Nächste Kante: (v{u}, v{v}) mit Gewicht {E[i]->w}.
    if (⟦Menge(u)!=Menge(v)⟧) {               //@ Verschiedene Mengen (Wurzeln {Menge(u)} und {Menge(v)}): Kante nehmen.|Gleiche Menge (Wurzel {Menge(u)}): Die Kante gäbe einen Kreis.
      MST[anzahl++]=⟦E[i]⟧;                   //@ Kante (v{u}, v{v}) gehört zum MST.
      ⟦Vereinige(u,v)⟧; }                     //@ Der niedrigere Baum hängt jetzt an der Wurzel des höheren.
  }
}`,
  fix: 'ErzeugeMenge, Menge und Vereinige beschreibt die Folie in Worten (V20 S. 10 bis 12: Baum mit Verweisen nach oben, geordnete Vereinigung), der Code dazu ist meine Übertragung. Sortiert wird mit Insertion Sort aus V6. Das ist einfach, aber langsamer als die Θ(|E| log |E|) der Folie. Dafür bräuchtest du zum Beispiel Merge Sort.' },
'prim': { adj: true, felder: ['key', 'pred'], zeigen: ['pred', 'key'], m: ['void MST_Prim(int v0);'], vor: [HEAP, ELEM], lab: 'name', ruf: 'G.MST_Prim(0);', tests: UG,
  cpp: `void graph::MST_Prim(int v0) {
  for (int u=0; u<n; u++) {
    key[u]=⟦UNENDLICH⟧; pred[u]=KEINER; }     //@ v{u}: Key ∞, kein Vorgänger.
  key[v0]=⟦0⟧;                                //@ Start bei v{v0} mit Key 0.
  minheap H(n,key);                           //@ BuildHeap(V): Der Min-Heap über die Keys ist gebaut.
  while (⟦!H.IsEmpty()⟧) {                    //@ Es sind noch Knoten im Heap.|Der Heap ist leer: Der Baum ist fertig.
    int u=⟦H.ExtractMin()⟧;                   //@ v{u} hat den kleinsten Key ({key[u]}) und kommt in den Baum.
    for (kante *k=AdjList[u]; k!=NULL; k=k->next) {
      int v=⟦k->v⟧;
      if (⟦H.Contains(v)⟧ && ⟦k->w⟧<key[v]) { //@ v{v}: Gewicht {k->w} ist kleiner als der bisherige Key.|v{v} ist schon im Baum oder Gewicht {k->w} ist nicht besser.
        H.⟦DecreaseKey(v,k->w)⟧;              //@ v{v} hat jetzt Key {key[v]}.
        pred[v]=⟦u⟧; }                        //@ Vorgänger von v{v} ist v{u}.
    }
  }
}`,
  fix: 'Den Min-Heap habe ich nach V8 gebaut und den Vergleich umgedreht. pos merkt sich, wo ein Knoten im Heap steht, damit DecreaseKey ihn sofort findet. „v ∈ H“ heißt hier H.Contains(v).' },
'dijkstra': { adj: true, dir: true, felder: ['dist', 'pred'], zeigen: ['dist', 'pred'], m: ['void Dijkstra(int s);'], vor: [HEAP, ELEM], lab: 'dist', ruf: 'G.Dijkstra(0);', tests: WG,
  cpp: `void graph::Dijkstra(int s) {
  for (int v=0; v<n; v++) {
    dist[v]=⟦UNENDLICH⟧; pred[v]=KEINER; }    //@ v{v}: Distanz ∞, kein Vorgänger.
  dist[s]=⟦0⟧;                                //@ Start v{s} hat Distanz 0.
  minheap H(n,dist);                          //@ BuildHeap(V): Der Min-Heap über die Distanzen ist gebaut.
  while (⟦!H.IsEmpty()⟧) {                    //@ Es sind noch Knoten im Heap.|Der Heap ist leer: Alle Distanzen sind endgültig.
    int u=⟦H.ExtractMin()⟧;                   //@ v{u} hat die kleinste Distanz. Sie ist jetzt endgültig.
    for (kante *k=AdjList[u]; k!=NULL; k=k->next) {
      int v=⟦k->v⟧;
      if (dist[u]!=UNENDLICH && dist[v]>⟦dist[u]+k->w⟧) { //@ v{v}: {dist[u]} + {k->w} = {dist[u]+k->w} ist besser, also relaxieren.|v{v}: Der Weg über v{u} ist nicht besser.
        dist[v]=⟦dist[u]+k->w⟧; pred[v]=⟦u⟧;  //@ v{v} hat jetzt Distanz {dist[v]} und Vorgänger v{u}.
        H.⟦DecreaseKey(v,dist[v])⟧; }         //@ v{v} rückt im Heap nach oben, wenn nötig.
    }
  }
}`,
  fix: 'Zusätzlich zur Folie steht hier dist[u]!=UNENDLICH. Im Rechner gibt es kein echtes ∞: UNENDLICH ist die größte int-Zahl, und UNENDLICH + 1 läuft über und wird negativ. Den Min-Heap habe ich nach V8 gebaut, mit umgedrehtem Vergleich.' },
'bellman-ford': { adj: false, dir: true, felder: ['dist', 'pred'], zeigen: ['dist', 'pred'], m: ['bool BellmannFord(int s);'], vor: [PAAR], lab: 'dist', tests: [...WG, ...NEG],
  ruf: { cpp: 'if (G.BellmannFord(0)) cout<<"kein negativer Zyklus"<<endl; else cout<<"negativer Zyklus"<<endl;', java: 'if (G.BellmannFord(0)) System.out.println("kein negativer Zyklus"); else System.out.println("negativer Zyklus");' },
  cpp: `bool graph::BellmannFord(int s) {
  for (int v=0; v<n; v++) {
    dist[v]=UNENDLICH; pred[v]=KEINER; }      //@ v{v}: Distanz ∞, kein Vorgänger.
  dist[s]=⟦0⟧;                                //@ Start v{s} hat Distanz 0.
  for (int i=1; i<=⟦n-1⟧; i++) {
    for (int j=0; j<⟦m⟧; j++) {
      int u=E[j]->u, v=E[j]->v, w=E[j]->w;
      if (dist[u]!=UNENDLICH && dist[v]>⟦dist[u]+w⟧) { //@ Kante (v{u}, v{v}): {dist[u]} + ({w}) = {dist[u]+w} ist besser, also relaxieren.|Kante (v{u}, v{v}) bringt nichts.
        dist[v]=⟦dist[u]+w⟧;
        pred[v]=⟦u⟧; }                        //@ v{v} hat jetzt Distanz {dist[v]} und Vorgänger v{u}.
    }
  }
  for (int j=0; j<m; j++) {                   // Negativer Zyklus?
    int u=E[j]->u, v=E[j]->v, w=E[j]->w;
    if (dist[u]!=UNENDLICH && ⟦dist[v]>dist[u]+w⟧)     //@ Kante (v{u}, v{v}) ließe sich immer noch verbessern: negativer Zyklus.|Kante (v{u}, v{v}) lässt sich nicht mehr verbessern.
      return ⟦false⟧;
  }
  return true;                                //@ Kein negativer Zyklus, der von v{s} aus erreichbar ist. Alle Wege sind berechnet.
}`,
  fix: 'Die Folie gibt bei einem negativen Zyklus einen Text zurück, hier ist es false (sonst true). Zusätzlich steht hier dist[u]!=UNENDLICH, weil UNENDLICH + w bei int überläuft und bei negativem w kleiner als UNENDLICH wäre.' },
};

/* C++ nach Java: Methoden ohne graph::, Punkt statt ->, Referenzen statt Zeiger */
const nachJava = c => c.replace(/^(void|int|bool) graph::/gm, '$1 ').replace(/\bbool\b/g, 'boolean').replace(/->/g, '.').replace(/\bNULL\b/g, 'null')
  .replace(/(kante|element1) \*(\w+)/g, '$1 $2').replace(/new element1\b(?!\()/g, 'new element1()').replace(/(queue1|minheap) (\w)\(([^)]*)\)/g, '$1 $2 = new $1($3)')
  .replace(/^(?=.)/gm, '  ');
const STILL = ['graph', 'Verbinde', 'NeueKante', 'Ausgabe', 'queue1', 'enqueue', 'dequeue', 'IsEmpty', 'IsFull', 'minheap', 'Heapify', 'Tausche', 'Contains', 'ExtractMin', 'DecreaseKey'];
const SPRACHE = { prim: 'minheap H = new minheap(n,key) statt minheap H(n,key), ', dijkstra: 'minheap H = new minheap(n,dist) statt minheap H(n,dist), ' };

root.GRAPHS.forEach(b => {
  const d = DEFS[b.id]; if (!d) return; // BFS, DFS, Topologische Sortierung: nur Pseudocode
  for (const l of ['cpp', 'java']) {
    const v = b[l === 'cpp' ? 'cppCode' : 'javaCode'] = Object.create(b);
    Object.assign(v, { lang: l, graph: false, view: 'graph', art: 'code', code: l === 'cpp' ? d.cpp : nachJava(d.cpp), end: l === 'java' ? '}' : '', felder: [], quiet: [...STILL, ...(d.quiet || [])], lab: d.lab, fix: d.fix, pseudo: b.full.split('\n'),
      given: [...(l === 'cpp' ? [KONST] : []), ...d.vor].map(x => x[l]).join('\n') + '\n' + klasse(l, d), driver: treiber(l, d.adj, d.dir, d.ruf), tests: [folie(b.id), ...d.tests],
      jdiff: l === 'java' ? `Die Methoden stehen direkt in der Klasse statt als graph::… darunter. ${SPRACHE[b.id] || ''}Punkt statt ->, null statt NULL. Der Ablauf ist gleich.` : '' });
    root.fertig(v); v.start = v.tests[0];
  }
});
})(typeof window === 'undefined' ? globalThis : window);
