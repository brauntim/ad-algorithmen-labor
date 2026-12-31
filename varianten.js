/* Fassungen der Sortieralgorithmen: aufsteigend/absteigend und andere Bauweisen aus Übungsblättern, Altklausuren und eigenen Ideen.
   Grundlage ist immer der Folien-Code aus algos.js. Jede Fassung nennt
     art     woher sie kommt: vorlesung (dort nur genannt), uebung, klausur oder eigen (von mir)
     quelle  die Stelle, frage: die Aufgabe dort, fix: was gegenüber der Folie anders ist und was das bewirkt, fixAb: was für absteigend dazukommt
     stabil  true, false oder null (null: Zahlen werden neu geschrieben, keine Elemente bewegt); per Test gegen alle kurzen Folgen geprüft
   Marken wie in algos.js. */
(function (root) {
const basis = id => root.ALGOS.find(a => a.id === id);
/* Wörter und Vergleiche: absteigend ist überall die gespiegelte Fassung */
const W = ab => ab ? { ab, G: 'kleiner', K: 'größer', gt: '<', lt: '>', le: '>=', ge: '<=', Mi: 'Maximum', Ma: 'Minimum', mi: 'max', ma: 'min', LE: '≥', hoechstens: 'mindestens', kleinste: 'größte', groesste: 'kleinste', folge: 'absteigend' }
  : { ab, G: 'größer', K: 'kleiner', gt: '>', lt: '<', le: '<=', ge: '>=', Mi: 'Minimum', Ma: 'Maximum', mi: 'min', ma: 'max', LE: '≤', hoechstens: 'höchstens', kleinste: 'kleinste', groesste: 'größte', folge: 'aufsteigend' };
const S = J => ({ st: J ? 'static ' : '', a: J ? 'int[] a' : 'int a[]', T: (x, y) => J ? `swap(a,${x},${y})` : `swap(a[${x}],a[${y}])`, neu: (n, g) => J ? `int[] ${n}=new int[${g}];` : `int *${n}=new int[${g}];`, weg: n => J ? '' : `\n  delete [] ${n};` });

/* bau: [Schlüssel, Name auf dem Knopf, { code(w, s, J), art, quelle, frage, fix, zeit, stabil, konzept(w), pseudo(w), … }] */
function fassungen(id, stabil, bauten, richtung = ['aufsteigend', 'absteigend']) {
  const B = basis(id); B.bauten = bauten.map(([k, name, o]) => [k, name, k === 'folie' ? 'folie' : o.art]); B.richtung = richtung; B.stabil = stabil; B.fassung = B.fassung || {};
  bauten.forEach(([key, , o]) => [false, true].forEach(ab => {
    if (key === 'folie' && !ab) return;
    const w = W(ab), k = key + (ab ? '-ab' : ''), wert = x => typeof x === 'function' ? x(w) : x;
    const g = J => o.given === undefined ? (J ? B.java.given : B.given) : o.given(J), fahrt = J => i => (o.ruf || (x => x))((J ? B.java : B).driver(i));
    const quelle = wert(o.quelle);
    const a = { ...Object.fromEntries(['name', 'vl', 'src', 'view', 'ptr', 'ptr2', 'range', 'quiet', 'haelften', 'felder', 'tests', 'min', 'rowsArr'].filter(q => B[q] !== undefined).map(q => [q, B[q]])),
      id: `${id}-${k}`, von: id, opt: { bau: key, ab }, art: 'text', herkunft: key === 'folie' ? 'Folien-Code, auf absteigend gedreht' : `${NACH[o.art]} (${quelle}), Code von mir${ab ? ', absteigend' : ''}`,
      marke: key === 'folie' ? 'eigen' : o.art, quelleKurz: key === 'folie' ? '' : quelle, frage: key === 'folie' ? '' : wert(o.frage), stabil: o.stabil === undefined ? stabil : o.stabil,
      zeit: wert(o.zeit) || B.zeit, idee: wert(o.idee) || B.idee, konzept: wert(o.konzept), pseudo: wert(o.pseudo), given: g(false), code: o.code(w, S(false), false), driver: fahrt(false),
      fix: [key === 'folie' ? 'Der größte Wert kommt nach vorne statt des kleinsten.' : wert(o.fix), ab ? o.fixAb !== undefined ? o.fixAb : (key === 'folie' ? 'Dafür drehen sich nur die Vergleiche um, der Aufbau und die Laufzeit bleiben gleich.' : 'Zusätzlich sind die Vergleiche auf absteigend gedreht.') : ''].filter(Boolean).join(' '),
    };
    ['ptr', 'min'].forEach(q => { if (o[q] !== undefined) a[q] = wert(o[q]); });
    if (a.min === 0) a.felder = a.felder.map(f => [f[0], f[1].replace('Werte ab 1', 'Werte ab 0'), f[2]]);
    root.fertig(a); a.java = Object.assign(Object.create(a), { lang: 'java', end: '', given: g(true), code: o.code(w, S(true), true), driver: fahrt(true), jdiff: id === 'bubble-sort' && key === 'stop' ? 'int[] a statt int a[] und boolean statt bool. Der Rest ist gleich.' : id === 'count-sort' ? `int[] bin statt int *bin${key === 'stabil' ? ', ebenso bei b' : ''}, und das delete entfällt. Java füllt neue int-Felder schon mit 0, in C++ muss man das selbst tun.` : B.java.jdiff }); root.fertig(a.java);
    B.fassung[k] = a; neu.push([id, a]);
  }));
}
const neu = [];
/* Unterschied zweier Programme, Zeile für Zeile: [{ alt: [[Nummer, Text]], neu: [[Nummer, Text]] }]. Leerzeichen und Kommentare zählen nicht. */
const kahl = l => l.replace(/\/\/.*$/, '').replace(/\s+/g, '');
function folge(x, y, gleich) {          // längste gemeinsame Teilfolge als Paare [i, j]
  const L = Array.from({ length: x.length + 1 }, () => Array(y.length + 1).fill(0)), P = [];
  for (let i = x.length - 1; i >= 0; i--) for (let j = y.length - 1; j >= 0; j--) L[i][j] = gleich(x[i], y[j]) ? L[i + 1][j + 1] + 1 : Math.max(L[i + 1][j], L[i][j + 1]);
  for (let i = 0, j = 0; i < x.length && j < y.length;) { if (gleich(x[i], y[j])) P.push([i++, j++]); else if (L[i + 1][j] >= L[i][j + 1]) i++; else j++; }
  return P;
}
root.unterschied = (a, b) => {
  const Z = t => t.split('\n').map((l, i) => [i + 1, l.replace(/\s*\/\/.*$/, '')]).filter(z => kahl(z[1])), X = Z(a), Y = Z(b), R = [];
  let i = 0, j = 0, klammern = [];
  [...folge(X, Y, (p, q) => kahl(p[1]) === kahl(q[1])), [X.length, Y.length]].forEach(([p, q]) => {
    if (p > i || q > j) { const h = R[R.length - 1], alt = X.slice(i, p), neu = Y.slice(j, q); if (h && klammern) { klammern.forEach(([m, n]) => { h.alt.push(m); h.neu.push(n); }); h.alt.push(...alt); h.neu.push(...neu); } else R.push({ alt, neu }); klammern = []; }
    if (p < X.length) { if (klammern && /^[{}]+$/.test(kahl(X[p][1]))) klammern.push([X[p], Y[q]]); else klammern = null; }          // Stücke, zwischen denen nur Klammern stehen, gehören zusammen
    i = p + 1; j = q + 1;
  });
  return R;
};
/* Unterschied zweier Zeilen: [[Text, geändert]] für beide */
root.woerter = (a, b) => {
  const T = l => l.match(/[A-Za-z_]\w*|\d+|[<>=!+\-]=|\+\+|--|&&|\|\||\s+|./g) || [], x = T(a), y = T(b), P = folge(x, y, (p, q) => p === q), g = [new Set(P.map(p => p[0])), new Set(P.map(p => p[1]))];
  return [x, y].map((t, k) => t.map((w, i) => [w, !g[k].has(i) && !!w.trim()]));
};
const NACH = { vorlesung: 'Nach der Vorlesung', uebung: 'Nach der Übung', klausur: 'Nach der Klausur', eigen: 'Eigene Idee' };

/* ---------------- Insertion Sort ---------------- */
const einf = ({ gt = w => w.gt, inst = false } = {}) => (w, s) => `${s.st}void InsertionSort(${s.a}, int n)
{
  int i, j, key;
  for (j = ⟦1⟧; j < n; j++)
  {
    key = ⟦a[j]⟧;          //@ {key} wird herausgenommen und soll links einsortiert werden.
    i = ⟦j-1⟧;             //@ Der Vergleich beginnt direkt links davon, bei Index {i}.
    while (⟦i >= 0 && a[i] ${gt(w)} key⟧)   //@ {a[i]} ist ${inst ? `nicht ${w.K} als` : `${w.G} als`} {key}, muss also nach rechts.|Die Einfügestelle ist gefunden.
    {
      a[i+1] = ⟦a[i]⟧;     //@ {a[i]} rückt eins nach rechts.
      i = i-1;
    }
    a[⟦i+1⟧] = key;        //@ {key} landet auf Index i+1. Links davon ist alles sortiert. //#
  }
}`;
const einfText = { konzept: w => `Links von j ist alles ${w.folge} sortiert. Nimm a[j] heraus, schiebe alle Werte, die ${w.G} sind, um eins nach rechts und setze den Wert in die Lücke.`, pseudo: w => ['Für j von 1 bis n−1', '  key = a[j], i = j−1', `  Solange i ≥ 0 und a[i] ${w.gt} key`, '    a[i] um eins nach rechts schieben, i verkleinern', '  key an Stelle i+1 setzen'] };
fassungen('insertion-sort', true, [
  ['folie', 'Wie auf der Folie', { code: einf(), ...einfText }],
  ['min', 'Von rechts', {
    art: 'uebung', quelle: 'Blatt 4, Aufgabe 1.1', frage: 'Drehe die Reihenfolge um: Statt über das Maximum soll über das Minimum einsortiert werden.',
    fix: w => `Alles ist gespiegelt: Der sortierte Teil wächst von rechts nach links statt von links nach rechts, und ${w.K}e Werte rücken nach links. So lese ich die Aufgabe, die Laufzeit bleibt gleich.`,
    fixAb: 'Weil jetzt beides gedreht ist, die Laufrichtung und die Reihenfolge, steht im Vergleich wieder > wie auf der Folie.',
    code: (w, s) => `${s.st}void InsertionSort(${s.a}, int n)
{
  int i, j, key;
  for (j = ⟦n-2⟧; j >= 0; j--)
  {
    key = ⟦a[j]⟧;          //@ {key} wird herausgenommen und soll rechts einsortiert werden.
    i = ⟦j+1⟧;             //@ Der Vergleich beginnt direkt rechts davon, bei Index {i}.
    while (⟦i < n && a[i] ${w.lt} key⟧)   //@ {a[i]} ist ${w.K} als {key}, muss also nach links.|Die Einfügestelle ist gefunden.
    {
      a[i-1] = ⟦a[i]⟧;     //@ {a[i]} rückt eins nach links.
      i = i+1;
    }
    a[⟦i-1⟧] = key;        //@ {key} landet auf Index i-1. Rechts davon ist alles sortiert. //#
  }
}`, konzept: w => `Rechts von j ist alles ${w.folge} sortiert. Nimm a[j] heraus, schiebe alle Werte, die ${w.K} sind, um eins nach links und setze den Wert in die Lücke.`, pseudo: w => ['Für j von n−2 abwärts bis 0', '  key = a[j], i = j+1', `  Solange i < n und a[i] ${w.lt} key`, '    a[i] um eins nach links schieben, i vergrößern', '  key an Stelle i−1 setzen'],
  }],
  ['rek', 'Rekursiv', {
    art: 'uebung', quelle: 'Blatt 4, Aufgabe 4', frage: 'Mach aus dem iterativen Insertion Sort der Vorlesung einen rekursiven und bestimme die Laufzeit.', ptr: 'i',
    fix: 'Die äußere Schleife ist weg. Die Funktion ruft sich selbst auf: Erst werden die ersten n−1 Werte sortiert, dann wird der letzte einsortiert. Laufzeit T(n) = T(n−1) + n, also weiter Θ(n²) im Worst Case.',
    code: (w, s) => `${s.st}void InsertionSort(${s.a}, int n)
{
  if (⟦n > 1⟧) {                      //@ Zuerst die ersten {n-1} Werte sortieren.|Ein einzelner Wert ist schon sortiert.
    InsertionSort(a,⟦n-1⟧);
    int key = ⟦a[n-1]⟧;               //@ {key} wird herausgenommen und soll links einsortiert werden.
    int i = ⟦n-2⟧;                    //@ Der Vergleich beginnt direkt links davon, bei Index {i}.
    while (⟦i >= 0 && a[i] ${w.gt} key⟧)     //@ {a[i]} ist ${w.G} als {key}, muss also nach rechts.|Die Einfügestelle ist gefunden.
    {
      a[i+1] = a[i];                //@ {a[i]} rückt eins nach rechts.
      i = i-1;
    }
    a[⟦i+1⟧] = key;                   //@ {key} landet auf Index i+1. Links davon ist alles sortiert. //#
  }
}`, konzept: () => 'Angenommen, die ersten n−1 Werte sind schon sortiert. Dann musst du nur noch den letzten einsortieren. Genau das macht die Rekursion.', pseudo: w => ['Falls n > 1', '  InsertionSort für die ersten n−1 Werte', '  key = a[n−1], i = n−2', `  Solange i ≥ 0 und a[i] ${w.gt} key: nach rechts schieben`, '  key an Stelle i+1 setzen'],
  }],
  ['instabil', 'Nicht stabil', {
    art: 'eigen', quelle: 'passend zu den Stabilitätsfragen in SS 2025 und WiSe 24/25', frage: w => `Was passiert, wenn man im Vergleich ${w.gt} durch ${w.ge} ersetzt?`, stabil: false,
    fix: w => `Nur ein Zeichen ist anders: ${w.ge} statt ${w.gt}. Dadurch rückt auch ein gleich großer Wert nach rechts, und der spätere Wert landet davor. Die Zahlen sind am Ende richtig sortiert, aber gleiche Werte haben die Plätze getauscht: nicht mehr stabil. Bei lauter gleichen Werten wird es außerdem langsam, Θ(n²) statt Θ(n).`,
    zeit: 'Best Case Θ(n), Average und Worst Case Θ(n²), nicht stabil', code: einf({ gt: w => w.ge, inst: true }), konzept: w => `Wie Insertion Sort, aber auch gleich große Werte rücken nach rechts.`, pseudo: w => einfText.pseudo({ ...w, gt: w.ge }),
  }],
]);

/* ---------------- Bubble Sort ---------------- */
const tausch = (w, t) => `      {
        int h = a[j];
        a[j] = ⟦a[j+1]⟧;
        a[j+1] = ⟦h⟧;        //@ ${t}. //#`;
const bubFrage = w => `      if (⟦a[j] ${w.gt} a[j+1]⟧)   //@ {a[j]} ist ${w.G} als der rechte Nachbar {a[j+1]}: tauschen.|{a[j]} und {a[j+1]} stehen schon richtig.`;
fassungen('bubble-sort', true, [
  ['folie', 'Wie auf der Folie', { code: (w, s) => `${s.st}void BubbleSort(${s.a}, int n)
{
  for (int i = 0; i < n; i++)
  {
    for (int j = ⟦n-2⟧; j >= ⟦i⟧; j--)
    {
${bubFrage(w)}
${tausch(w, `Der ${w.K}e Wert {a[j]} wandert nach vorne`.replace('kleinere', 'kleinere').replace('größere', 'größere'))}
      }
    }
  }
}`, konzept: w => `Von hinten nach vorne benachbarte Werte vergleichen und bei falscher Reihenfolge tauschen. Nach jedem Durchlauf steht vorne das nächste ${w.Mi}.`, pseudo: w => ['Für i von 0 bis n−1', '  Für j von n−2 abwärts bis i', `    falls a[j] ${w.gt} a[j+1]: vertauschen`], idee: w => `Der ${w.kleinste} Wert soll wie eine Blase nach vorne wandern. Von welcher Seite musst du anfangen?` }],
  ['max', 'Nach hinten', {
    art: 'uebung', quelle: 'Blatt 4, Aufgabe 1.2', frage: 'Lass das Maximum nach hinten wandern statt das Minimum nach vorne. (V6 S. 10 erwähnt das in einer Anmerkung.)',
    fix: 'Die innere Schleife läuft von vorne nach hinten statt von hinten nach vorne. Darum ist nach jedem Durchlauf das Ende fertig und nicht der Anfang. Laufzeit und Stabilität bleiben gleich.',
    code: (w, s) => `${s.st}void BubbleSort(${s.a}, int n)
{
  for (int i = ⟦n-1⟧; i > 0; i--)
  {
    for (int j = ⟦0⟧; j < ⟦i⟧; j++)
    {
${bubFrage(w)}
${tausch(w, `Der ${w.G}e Wert {a[j+1]} wandert nach hinten`)}
      }
    }
  }
}`, konzept: w => `Von vorne nach hinten Nachbarn vergleichen und bei falscher Reihenfolge tauschen. Nach jedem Durchlauf steht hinten das nächste ${w.Ma}.`, pseudo: w => ['Für i von n−1 abwärts bis 1', '  Für j von 0 bis i−1', `    falls a[j] ${w.gt} a[j+1]: vertauschen`], idee: w => `Der ${w.groesste} Wert soll nach hinten wandern. Von welcher Seite musst du anfangen?`,
  }],
  ['stop', 'Früher aufhören', {
    art: 'eigen', quelle: 'typische Verbesserungsfrage', frage: 'Wie erkennt Bubble Sort, dass schon alles sortiert ist?', zeit: 'Best Case Θ(n), Average und Worst Case Θ(n²), stabil',
    fix: 'Neu ist die Variable getauscht: Gab es in einem Durchlauf keinen Tausch, ist alles sortiert und die Schleife endet. Bei schon sortierter Eingabe reicht ein Durchlauf, der Best Case sinkt von Θ(n²) auf Θ(n).',
    code: (w, s, J) => `${s.st}void BubbleSort(${s.a}, int n)
{
  ${J ? 'boolean' : 'bool'} getauscht = ⟦true⟧;
  for (int i = 0; i < n && ⟦getauscht⟧; i++) //@ Durchlauf {i+1} beginnt.|Fertig: Im letzten Durchlauf gab es keinen Tausch mehr, oder alle Plätze sind besetzt.
  {
    getauscht = ⟦false⟧;
    for (int j = n-2; j >= i; j--)
    {
${bubFrage(w)}
${tausch(w, `Der ${w.K}e Wert {a[j]} wandert nach vorne`)}
        getauscht = ⟦true⟧;
      }
    }
  }
}`, konzept: () => 'Merk dir, ob im Durchlauf getauscht wurde. Ohne Tausch stehen alle Nachbarn richtig, also ist das ganze Feld sortiert.', pseudo: w => ['getauscht = wahr', 'Für i von 0 bis n−1, solange getauscht', '  getauscht = falsch', '  Für j von n−2 abwärts bis i', `    falls a[j] ${w.gt} a[j+1]: vertauschen, getauscht = wahr`],
  }],
]);

/* ---------------- Selection Sort ---------------- */
const such = (v, vgl, wort, komp, i0, i1, j1) => (w, s) => `${s.st}void SelectionSort(${s.a}, int n)
{
  int i, j, ${v(w)};
  for (i = ${i0}; ${i1})
  {
    ${v(w)} = ⟦i⟧;
    for (j = i; ${j1})
    {
      if (⟦a[j] ${vgl(w)} a[${v(w)}]⟧) ${v(w)} = ⟦j⟧;  //@ {a[j]} ist ${komp(w)} als das bisherige ${wort(w)} {a[${v(w)}]}.|Das ${wort(w)} bleibt {a[${v(w)}]}.
    }
`;
const vorn = such(w => w.mi, w => w.lt, w => w.Mi, w => w.K, '0', 'i < n; i++', 'j < n; j++'), hinten = such(w => w.ma, w => w.gt, w => w.Ma, w => w.G, '⟦n-1⟧', 'i >= 0; i--', 'j >= 0; j--');
const tauschSel = (v, wort) => `    int h = a[i];
    a[i] = ⟦a[${v}]⟧;
    a[${v}] = ⟦h⟧;                      //@ Das ${wort} steht jetzt auf Index {i}. //#
  }
}`;
fassungen('selection-sort', false, [
  ['folie', 'Wie auf der Folie', { fixAb: 'Dafür dreht sich nur der Vergleich um, und min heißt passend dazu max. Der Aufbau und die Laufzeit bleiben gleich.', ptr: w => `i j ${w.mi}`, code: (w, s) => vorn(w, s) + tauschSel(w.mi, w.Mi), konzept: w => `Im noch unsortierten Rest den Index des ${w.Mi}s suchen und es mit der Stelle i vertauschen.`, pseudo: w => ['Für i von 0 bis n−1', `  ${w.mi} = i`, `  Für j von i bis n−1: falls a[j] ${w.lt} a[${w.mi}]: ${w.mi} = j`, `  a[i] und a[${w.mi}] vertauschen`] }],
  ['max', 'Von hinten', {
    art: 'uebung', quelle: 'Blatt 4, Aufgabe 1.3', frage: 'Setze statt des Minimums jeweils das Maximum an die richtige Stelle.', ptr: w => `i j ${w.ma}`,
    fix: w => w.ab ? 'Gesucht wird wie auf der Folie das Minimum. Es kommt aber ans Ende statt an den Anfang, darum laufen beide Schleifen rückwärts, und das Ergebnis ist absteigend. Die Laufzeit bleibt gleich.' : 'Gesucht wird das Maximum statt des Minimums. Es gehört ans Ende, darum wird das Feld von hinten gefüllt, und beide Schleifen laufen rückwärts. Die Laufzeit bleibt gleich.', fixAb: '',
    code: (w, s) => hinten(w, s) + tauschSel(w.ma, w.Ma), konzept: w => `Im unsortierten Rest (Index 0 bis i) das ${w.Ma} suchen und an die letzte freie Stelle i tauschen.`, pseudo: w => ['Für i von n−1 abwärts bis 0', `  ${w.ma} = i`, `  Für j von i abwärts bis 0: falls a[j] ${w.gt} a[${w.ma}]: ${w.ma} = j`, `  a[i] und a[${w.ma}] vertauschen`], idee: () => 'Welcher Wert gehört ganz nach hinten, und wie findest du ihn?',
  }],
  ['stabil', 'Stabil', {
    art: 'eigen', quelle: 'passend zur Klausurfrage in SS 2025', frage: 'Wie müsste man Selection Sort ändern, damit er stabil wird?', ptr: w => `i j ${w.mi}`, zeit: 'Θ(n²) in allen Fällen, stabil', stabil: true,
    fix: 'Auf der Folie wird getauscht, und dabei kann ein Wert über einen gleich großen springen. Hier wird nicht getauscht: Alles dazwischen rückt um eins nach rechts, dann kommt der gefundene Wert in die Lücke. So bleiben gleiche Werte in ihrer Reihenfolge. Der Preis: mehr Verschiebungen.',
    code: (w, s) => vorn(w, s) + `    int h = ⟦a[${w.mi}]⟧;
    for (j = ${w.mi}; j > i; j--) a[j] = ⟦a[j-1]⟧;
    a[⟦i⟧] = h;                        //@ Das ${w.Mi} steht jetzt auf Index {i}. //#
  }
}`, konzept: w => `Das ${w.Mi} suchen wie immer, dann aber einschieben statt tauschen.`, pseudo: w => ['Für i von 0 bis n−1', `  Index ${w.mi} des ${w.Mi}s ab i suchen`, `  h = a[${w.mi}]`, `  alles von i bis ${w.mi}−1 um eins nach rechts schieben`, '  a[i] = h'],
  }],
]);

/* ---------------- Quicksort ---------------- */
const teile = (vor, letztes) => (w, s, J) => {
  const p0 = J ? `int pivot = ⟦a[${letztes ? 'l' : 'f'}]⟧, p = ⟦f-1⟧;` : `int pivot = ⟦a[${letztes ? 'l' : 'f'}]⟧; p = ⟦f-1⟧;`;
  return `${J ? 'static int' : 'void'} PreparePartition(${s.a}, int f, int l${J ? '' : ', int &p'})
{
${vor ? vor(s) + '\n' : ''}  // Pivot-Element
  ${p0}
  for (int i = f; ${letztes ? '⟦i < l⟧' : 'i <= l'}; i++)
  {
    if (⟦a[i] ${w.le} pivot⟧)      //@ {a[i]} ist ${w.hoechstens} so groß wie das Pivot {pivot}: gehört nach links.|{a[i]} ist ${w.G} als das Pivot {pivot}: bleibt rechts.
    {
      p++; ${s.T('⟦i⟧', '⟦p⟧')}; //@ Bis Index p = {p} stehen nur Werte ${w.LE} {pivot}.
    }
  }
  // Pivot an die
  // richtige Stelle
  ${letztes ? '⟦p++⟧; ' : ''}${s.T(letztes ? '⟦l⟧' : '⟦f⟧', '⟦p⟧')};        //@ Das Pivot {pivot} kommt auf Index {p} und bleibt dort für immer. //#${J ? '\n  return ⟦p⟧;' : ''}
}

${s.st}void Quicksort(${s.a}, int f, int l)
{
  int part;
  if (⟦f<l⟧) {                //@ a[{f}..{l}] hat mindestens zwei Werte.|Höchstens ein Wert: nichts zu tun.
    ${J ? 'part = PreparePartition(a,f,l);' : 'PreparePartition(a,f,l,part);'}
    Quicksort(a,f,⟦part-1⟧);
    Quicksort(a,⟦part+1⟧,l);
  }
}`;
};
const qText = (wahl) => ({ konzept: w => `${wahl} Dann läuft PreparePartition einmal durch das Teilfeld: Links landen Werte ${w.LE} Pivot, rechts der Rest. Danach links und rechts rekursiv weiter, ohne das Pivot.`, pseudo: w => ['PreparePartition: Pivot wählen, p = f−1', `  jeder Wert ${w.LE} Pivot: p erhöhen, nach Stelle p tauschen`, '  Pivot an seine Stelle tauschen', 'Quicksort: falls f < l', '  PreparePartition, dann links bis part−1, dann rechts ab part+1'] });
const swapQ = J => (J ? basis('quicksort').java : basis('quicksort')).given;
const auf = J => J ? 'static ' : '', fl = J => J ? 'int[] a' : 'int a[]';
fassungen('quicksort', false, [
  ['folie', 'Erstes Element', { code: teile(), ...qText('Das erste Element ist das Pivot.') }],
  ['letztes', 'Letztes Element', { art: 'klausur', quelle: 'WiSe 24/25, Aufgabe 4.1', frage: 'Quicksort durchführen, aber mit dem letzten Element als Pivot. (V7 S. 16 nennt diese Wahl als Variante.)',
    fix: 'Das Pivot ist a[l] statt a[f]. Dadurch hört die Schleife vor l auf, und am Ende geht p noch eins weiter, bevor das Pivot an seine Stelle getauscht wird.', code: teile(null, true), ...qText('Das letzte Element ist das Pivot.') }],
  ['zufall', 'Zufälliges Element', {
    art: 'uebung', quelle: 'Blatt 4, Aufgabe 1.4', frage: 'Wähle als Pivot ein zufälliges Element. (V7 S. 16 nennt diese Wahl als Variante.)',
    fix: 'Der zufällige Wert wird erst nach vorne getauscht, danach läuft der Folien-Code unverändert. Der Worst Case bleibt Θ(n²). Bei verschiedenen Werten wird er mit echtem Zufall sehr unwahrscheinlich, auch bei sortierten Folgen. Sind alle Werte gleich, hilft auch Zufall nicht: Dann sind es immer Θ(n²). „Zufall“ ist hier nur eine feste Rechnung, damit C++ und Java denselben Ablauf zeigen. In echt steht dort f + rand() % (l-f+1).',
    given: J => `${swapQ(J)}\n${auf(J)}int Zufall(int f, int l) { return f + (7*f+5*l+3) % (l-f+1); }`, quiet: 1,
    code: teile(s => `  // Zufälliges Pivot nach vorne\n  int z = Zufall(f,l); ${s.T('f', '⟦z⟧')}; //@ Zufällig gewählt: Index {z}. Das Pivot {a[f]} kommt nach vorne auf Index {f}.`), ...qText('Ein zufälliges Element wird nach vorne getauscht und ist das Pivot.'),
  }],
  ['median', 'Median aus 3', {
    art: 'vorlesung', quelle: 'V7 S. 16, dort nur genannt', frage: 'Pivot ist der mittlere Wert aus erstem, letztem und i-tem Element.',
    fix: 'Vor dem Teilen wird der mittlere der drei Werte bestimmt und nach vorne getauscht, danach läuft der Folien-Code unverändert. Als i nehme ich die Mitte. Schon sortierte Folgen werden dadurch halbiert statt zum Worst Case zu werden.',
    given: J => `${swapQ(J)}\n${auf(J)}int Median(${fl(J)}, int f, int l)\n{\n  int m=(f+l)/2;\n  if ((a[f]<=a[m] && a[m]<=a[l]) || (a[l]<=a[m] && a[m]<=a[f])) return m;\n  if ((a[m]<=a[f] && a[f]<=a[l]) || (a[l]<=a[f] && a[f]<=a[m])) return f;\n  return l;\n}`, quiet: 1,
    code: teile(s => `  // Median nach vorne\n  int z = Median(a,f,l); ${s.T('f', '⟦z⟧')}; //@ Der Median aus erstem, mittlerem und letztem Wert ist {a[f]}. Er kommt nach vorne auf Index {f}.`), ...qText('Der mittlere Wert aus erstem, mittlerem und letztem Element wird nach vorne getauscht und ist das Pivot.'),
  }],
]);

/* ---------------- Merge Sort ---------------- */
const mische = (a1l, a2f, sort) => (w, s, J) => `${s.st}void Merge(${s.a}, int f, int l, int m) {
  int i, n = l - f + 1;
  int a1f = f, a1l = ⟦${a1l}⟧;       //@ Linke Teilfolge: a[{a1f}..{a1l}].
  int a2f = ⟦${a2f}⟧, a2l = l;         //@ Rechte Teilfolge: a[{a2f}..{a2l}].
  ${J ? 'int[] anew = new int[n];' : 'int *anew = new int[n];'}
  for (i = 0;i < n; i++)
  {   if (⟦a1f <= a1l⟧) {         //@ Links liegen noch Werte.|Links ist alles verbraucht (a1f > a1l).
        if (a2f <= a2l)           //@ Rechts liegen auch noch Werte, also vergleichen.|Rechts ist alles verbraucht (a2f > a2l).
        { if (⟦a[a1f] ${w.le} a[a2f]⟧) anew[i]=a[⟦a1f++⟧]; //@ {a[a1f]} ${w.LE} {a[a2f]}: der linke Wert kommt zuerst (bei Gleichheit auch, daher stabil).|{a[a2f]} ist ${w.K}: der rechte Wert kommt zuerst.
          else anew[i]=a[⟦a2f++⟧]; }
        else anew[i]=a[a1f++]; }  //@ Rechts ist nichts mehr übrig, der Rest kommt von links.
      else anew[i]=a[a2f++]; }    //@ Links ist nichts mehr übrig, der Rest kommt von rechts.
  for (i=0;i<n;i++) a[⟦f+i⟧]=anew[i];${s.weg('anew')}
}

${sort(s)}`;
const rekM = (m, l, r, note) => s => `${s.st}void MergeSort(${s.a}, int f, int l)
{ if (f<l) {                      //@ a[{f}..{l}] wird geteilt.|Ein einzelner Wert ist schon sortiert.
    int m = ⟦${m}⟧;          //@ ${note}
    MergeSort(a,f,⟦${l}⟧);
    MergeSort(a,⟦${r}⟧,l);
    Merge(a,f,l,m); }             //@ a[{f}..{l}] ist jetzt sortiert. //#
}`;
const mText = { konzept: w => `Teilen, bis nur einzelne Werte übrig sind. Beim Mischen immer den ${w.K}en der beiden vorderen Werte in ein neues Feld legen und am Ende zurückkopieren.`, pseudo: w => ['MergeSort: falls f < l', '  m bestimmen, beide Hälften sortieren, mischen', 'Merge: für jede Stelle des neuen Feldes', `  nimm den ${w.K}en vorderen Wert (oder den Rest, wenn eine Seite leer ist)`, '  zurückkopieren ab Stelle f'] };
fassungen('merge-sort', true, [
  ['folie', 'Wie auf der Folie', { code: mische('m-1', 'm', rekM('(f+l+1)/2', 'm-1', 'm', 'Die rechte Hälfte beginnt bei m = {m}.')), ...mText }],
  ['iter', 'Iterativ', {
    art: 'uebung', quelle: 'Blatt 4, Aufgabe 4', frage: 'Mach aus dem rekursiven Merge Sort der Vorlesung einen iterativen und bestimme die Laufzeit.',
    fix: 'Merge bleibt wie auf der Folie. Nur MergeSort ist neu: Das Teilen entfällt, und es wird gleich von unten gemischt, erst Teilfelder der Länge 1, dann 2, dann 4. Es gibt log n Runden mit je n Schritten, also weiter Θ(n log n).',
    ruf: x => x.replace(/MergeSort\(a,0,(\d+)\)/, (_, l) => `MergeSort(a,${+l + 1})`),
    code: mische('m-1', 'm', s => `${s.st}void MergeSort(${s.a}, int n)
{
  for (int w = 1; w < n; w = ⟦2*w⟧) //@ Neue Runde: Teilfelder der Länge {w} werden paarweise gemischt.|Ein Teilfeld umfasst jetzt alles: fertig.
    for (int f = 0; ⟦f+w⟧ < n; f = f+2*w)
    {
      int l = f+2*w-1;
      if (l > n-1) l = ⟦n-1⟧;       //@ Das letzte Teilfeld ist kürzer, es endet bei {n-1}.|Das Teilfeld reicht von {f} bis {l}.
      Merge(a,f,l,⟦f+w⟧);           //@ a[{f}..{l}] ist jetzt sortiert. //#
    }
}`), konzept: () => 'Einzelne Werte sind schon sortiert. Mische erst je zwei Einzelwerte, dann je zwei Zweier, dann je zwei Vierer, bis alles ein Teilfeld ist.', pseudo: () => ['Für w = 1, 2, 4, … solange w < n', '  Für jeden Anfang f = 0, 2w, 4w, … mit rechtem Nachbarn', '    l = Ende des Paares, höchstens n−1', '    Merge(a, f, l, f+w)'], idee: () => 'Was machst du beim rekursiven Merge Sort auf dem Rückweg, und kannst du direkt dort anfangen?',
  }],
  ['mitte', 'm gehört links', {
    art: 'eigen', quelle: 'so schreiben es viele Bücher', frage: 'Was ändert sich, wenn m noch zur linken Hälfte gehört?',
    fix: 'Auf der Folie ist m der Anfang der rechten Hälfte. Hier ist m das Ende der linken Hälfte: m = (f+l)/2, links bis m, rechts ab m+1. Am Ablauf ändert sich nur eins: Bei ungerader Länge ist jetzt die linke Hälfte um einen Wert länger statt der rechten. Alle Stellen müssen zusammenpassen, sonst fehlt ein Wert oder die Rekursion endet nicht.',
    code: mische('m', 'm+1', rekM('(f+l)/2', 'm', 'm+1', 'Die linke Hälfte endet bei m = {m}.')), ...mText,
  }],
]);

/* ---------------- Count Sort ---------------- */
const zaehl = w => `  for (i=0;i<n;i++) ⟦bin[a[i]]++⟧;  //@ {a[i]} kommt jetzt {bin[a[i]]}-mal vor.`;
fassungen('count-sort', null, [
  ['folie', 'Wie auf der Folie', {
    fixAb: 'Verglichen werden die Werte hier nie, gedreht wird die Laufrichtung: j startet bei k statt bei 1 und zählt abwärts. Die Laufzeit bleibt gleich.',
    code: (w, s, J) => `${s.st}void CountSort(${s.a}, int n, int k)
{
  int i,j=⟦k⟧;
  ${s.neu('bin', 'k+1')}

  for (i=1;i<=k;i++) bin[i]=0;
${zaehl(w)}
  for (i=0;i<n;i++)
  {
    while (⟦bin[j]==0⟧) ⟦j--⟧;        //@ Wert {j} kommt nicht (mehr) vor, weiter.|Wert {j} ist noch da.
    a[i]=⟦j⟧; ⟦bin[j]--⟧;           //@ {j} wird zurückgeschrieben. //#
  }${s.weg('bin')}
}`, konzept: () => 'Zählen wie immer, dann bin von groß nach klein durchgehen: j startet bei k und läuft abwärts.', pseudo: () => ['bin mit k+1 Plätzen anlegen und auf 0 setzen', 'Jeden Wert zählen', 'j = k', 'Für jede Stelle i von a', '  j verkleinern, bis bin[j] nicht 0 ist', '  a[i] = j und bin[j] verringern'],
  }],
  ['schnell', 'Schneller, ab 0', {
    art: 'uebung', quelle: 'Blatt 6, Aufgabe 1', frage: 'Verbessere Count Sort auf T(n) = 2k + 3n für ganze Zahlen von 0 bis k. (V9 S. 12 stellt das auch als Übung.)', min: 0, zeit: 'Θ(2k + 3n) = Θ(n), wenn k = O(n)',
    fix: 'Beim Zurückschreiben läuft außen j über die Werte statt i über die Plätze. Damit entfällt ein Durchlauf über n: 2k + 3n statt 2k + 4n. Außerdem zählt der Wert 0 mit, er darf also vorkommen.', fixAb: 'Für absteigend läuft j zusätzlich rückwärts, von k bis 0.',
    code: (w, s) => `${s.st}void CountSort(${s.a}, int n, int k)
{
  int i,j;
  ${s.neu('bin', 'k+1')}

  for (j=⟦0⟧;j<=k;j++) bin[j]=0;
${zaehl(w)}
  i=0;
  for (${w.ab ? 'j=k;j>=0;j--' : 'j=⟦0⟧;j<=k;j++'})
    while (⟦bin[j]>0⟧)              //@ Wert {j} ist noch da.|Wert {j} kommt nicht (mehr) vor, weiter.
    {
      i++; bin[j]--;
      a[⟦i-1⟧]=⟦j⟧;                 //@ {j} wird zurückgeschrieben. //#
    }${s.weg('bin')}
}`, konzept: () => 'Geh die Werte statt der Plätze durch: Für jeden Wert j schreibst du ihn so oft ins Feld, wie er gezählt wurde.', pseudo: w => ['bin mit k+1 Plätzen auf 0 setzen, jeden Wert zählen', 'i = 0', w.ab ? 'Für j von k abwärts bis 0' : 'Für j von 0 bis k', '  Solange bin[j] > 0: a[i] = j, i erhöhen, bin[j] verringern'],
  }],
  ['stabil', 'Stabil mit Summen', {
    art: 'eigen', quelle: 'verbreitete Lehrbuch-Fassung', frage: 'Wie sortiert man mit Count Sort Elemente, an denen noch Daten hängen?', min: 0, ptr: 'i', zeit: 'Θ(n + k), stabil, braucht ein zweites Feld', stabil: true,
    fix: 'Auf der Folie werden nur die Zahlen neu geschrieben. Hängen an ihnen noch Daten (Name zur Note), gehen die verloren. Hier sagt bin nach dem Aufsummieren, wo jeder Wert hingehört, und die Elemente selbst werden in ein zweites Feld kopiert. Weil von hinten gelesen wird, bleibt es stabil.', fixAb: 'Für absteigend wird zusätzlich von hinten aufsummiert: bin[i] zählt dann, wie viele Werte mindestens i sind.',
    code: (w, s) => `${s.st}void CountSort(${s.a}, int n, int k)
{
  int i;
  ${s.neu('bin', 'k+1')}
  ${s.neu('b', 'n')}

  for (i=0;i<=k;i++) bin[i]=0;
${zaehl(w)}
  for (${w.ab ? 'i=k-1;i>=0;i--' : 'i=1;i<=k;i++'}) bin[i]+=⟦bin[i${w.ab ? '+' : '-'}1]⟧; //@ {bin[i]} Werte sind ${w.hoechstens} {i}.
  for (i=⟦n-1⟧;i>=0;i--)
  {
    ⟦bin[a[i]]--⟧;
    b[⟦bin[a[i]]⟧]=a[i];             //@ {a[i]} kommt in b auf Index {bin[a[i]]}. //#
  }
  for (i=0;i<n;i++) a[i]=b[i];${s.weg('b')}${s.weg('bin')}
}`, konzept: w => `Nach dem Aufsummieren steht in bin[x], wie viele Werte ${w.hoechstens} x sind. Der Block für x endet also auf Index bin[x] − 1. Darum wird bin[x] erst verringert und der Wert dann abgelegt.`, pseudo: w => ['Zählen', w.ab ? 'Von hinten aufsummieren: bin[i] += bin[i+1]' : 'Aufsummieren: bin[i] += bin[i−1]', 'Für i von n−1 abwärts: bin[a[i]] verringern, a[i] an diese Stelle in b', 'b nach a kopieren'],
  }],
]);

/* ---------------- Map Sort ---------------- */
(() => {
  const B = basis('map-sort'), dreh = c => { const alt = 'for (i=0;i<newn;i++) if (⟦bin[i]!=-1⟧)'; if (!c.includes(alt)) throw Error('Map Sort: Zeile fehlt'); return c.replace(alt, 'for (i=⟦newn-1⟧;i>=0;i--) if (⟦bin[i]!=-1⟧)'); };
  fassungen('map-sort', false, [['folie', 'Wie auf der Folie', { fixAb: 'Der Rest bleibt gleich, nur die letzte Schleife ist anders: bin wird am Ende von hinten nach vorne ausgelesen.', code: (w, s, J) => dreh((J ? B.java : B).code), konzept: () => B.konzept + ' Für absteigend liest du bin am Ende einfach von hinten aus.', pseudo: () => [...B.pseudo.slice(0, -1), 'bin von hinten nach vorne ohne die leeren Plätze zurückkopieren'] }]]);
})();

/* Zufall und Median laufen ohne eigene Schritte */
neu.forEach(([, a]) => { if (/zufall|median/.test(a.id)) [a, a.java].forEach(x => x.quiet = ['swap', 'Zufall', 'Median']); });
/* Heaps: Max und Min aus heap.js */
const H = basis('heap-sort'), O = basis('heap-ops');
if (H.min) { [[H, ['Max-Heap (aufsteigend)', 'Min-Heap (absteigend)']], [O, ['Max-Heap', 'Min-Heap']]].forEach(([b, r]) => { b.bauten = [['folie', 'Wie auf der Folie', 'folie']]; b.richtung = r; b.fassung = { 'folie-ab': b.min }; Object.assign(b.min, { opt: { bau: 'folie', ab: true }, marke: 'eigen', stabil: b === H ? false : undefined }); delete b.min; }); H.stabil = false; }
neu.forEach(([id, a]) => { const k = root.ALGOS.map(x => x.von || x.id).lastIndexOf(id); root.ALGOS.splice(k + 1, 0, a); });
})(typeof window === 'undefined' ? globalThis : window);
