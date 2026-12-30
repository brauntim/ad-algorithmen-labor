/* Inhalte: Code aus den Vorlesungsfolien.
   ⟦…⟧ = Lücke im Lückenmodus,  //@ Text = Erklärung zum Schritt (nach | : Text, wenn die Bedingung falsch ist),
   //# = hier entsteht eine Zeile der Folien-Tabelle.  Seiten = Seite im PDF (nicht die gedruckte Foliennummer). */
(function (root) {
const FOLGE = [34, 45, 12, 34, 23, 18, 38, 17, 43, 7];
const arr = (n, a) => `int ${n}[${a.length}]={${a.join(',')}};`;
const sorter = (call) => (i) => `int main() { ${arr('a', i.a)} ${call(i.a)} }`;
const T5 = [[5, 1, 6, 2, 3, 7], [1, 2, 3, 4], [9, 7, 5, 3, 1], [4, 4, 2, 4, 1], [8]].map(a => ({ a }));

const A = [];

/* ---------------- Vorlesung 1 bis 4 ---------------- */
A.push({
  id: 'ggt', name: 'Euklidischer Algorithmus', vl: 1, art: 'text', src: [[1, 17]], view: 'vars',
  zeit: 'Terminiert, weil b in jeder Runde kleiner wird',
  code: `int ggT(int a, int b) {
  int r;
  do {
    r = ⟦a % b⟧;      //@ Rest der ganzzahligen Division: r = {r}.
    a = ⟦b⟧;          //@ a übernimmt den alten Wert von b: {a}.
    b = ⟦r⟧;          //@ b übernimmt den Rest: {b}.
  } while (⟦r != 0⟧); //@ r ist noch nicht 0, also noch eine Runde.|r ist 0: fertig.
  return a;           //@ Der ggT steht in a: {a}.
}`,
  felder: [['a', 'a', 36], ['b', 'b', 21]],
  driver: i => `int main() { int ergebnis = ggT(${i.a},${i.b}); }`,
  tests: [{ a: 36, b: 21 }, { a: 21, b: 36 }, { a: 17, b: 5 }, { a: 12, b: 12 }, { a: 100, b: 10 }],
  fix: 'Die Folie beschreibt den Algorithmus nur in Worten („Wiederhole … Bis r = 0“). Die Umsetzung als do-while ist meine Übertragung.',
  idee: 'Was bleibt gleich, wenn du (a, b) durch (b, a mod b) ersetzt?',
  konzept: 'Alle Teiler von a und b sind genau die Teiler von b und a mod b. Der Rest wird immer kleiner, also endet die Schleife.',
  pseudo: ['Wiederhole', '  r = Rest der ganzzahligen Division von a/b', '  a = b', '  b = r', 'Bis r = 0 ist', 'Gib a aus'],
});

const MTS = [-13, 25, 34, 12, -3, 7, -87, 28, -77, 11];
const mts = f => i => `int main() { ${arr('a', i.a)} int ergebnis = ${f}(a,${i.a.length}); }`;
const mtsT = [[-13, 25, 34, 12], [-5, -2, -9], [1, 2, 3], [4, -10, 6, 1], [7]].map(a => ({ a }));
const mtsB = [['Folge der Folie', MTS], ['Kurze Folge', MTS.slice(0, 6)], ['Nur negative Werte', [-8, -3, -6, -2, -5]], ['Beste Folge ganz rechts', [7, -87, 28, -77, 11, -13, 25, 34, 12, -3]]].map(([t, a]) => [t, { a }]);
const mtsF = 'Welche Folge soll ich zeigen?';
A.push({
  id: 'maxteilsum1', name: 'MaxTeilSum1 (naiv)', vl: 3, src: [[3, 20], [4, 5]], view: 'summe', chips: () => mtsB, chipsFrage: mtsF, ptr: 'i j k', range: ['i', 'j'], zeit: 'Worst Case Θ(n³), kubisch',
  code: `int MaxTeilsum1(int a[],int n) {
  int i, j, k, sum, max = int.MinValue;
  for (i=0; i<n; i++) {
    for (j=⟦i⟧; j<n; j++) {
      sum=0;
      for (k=⟦i⟧; k<=⟦j⟧; k++) sum += ⟦a[k]⟧; //@ Summe von a[{i}] bis a[{k}] ist jetzt {sum}.
      if (⟦sum > max⟧) max = sum;  //@ {sum} ist neu das Maximum.|{sum} ist nicht größer als {max}.
    }
  }
  return max;
}`,
  felder: [['a', 'Folge', MTS.slice(0, 6)]], driver: mts('MaxTeilsum1'), tests: mtsT,
  idee: 'Welche Teilfolgen gibt es überhaupt? Wodurch ist eine Teilfolge eindeutig festgelegt?',
  konzept: 'Durchlaufe alle Varianten: jeden Anfang i, jedes Ende j ≥ i, und summiere von i bis j.',
  pseudo: ['Für jeden Anfang i', '  Für jedes Ende j ab i', '    summiere a[i] bis a[j]', '    falls Summe > max: max = Summe'],
});
A.push({
  id: 'maxteilsum2', name: 'MaxTeilSum2', vl: 3, src: [[3, 23], [4, 7]], view: 'summe', chips: () => mtsB, chipsFrage: mtsF, ptr: 'i j', range: ['i', 'j'], zeit: 'Worst Case Θ(n²), quadratisch',
  code: `int MaxTeilsum2(int a[],int n) {
  int i, j, sum, max = int.MinValue;
  for (i=0; i<n; i++) {
    ⟦sum=0⟧;
    for (j=⟦i⟧; j<n; j++) {
      sum += ⟦a[j]⟧;               //@ Nur den neuen Summanden addieren: Summe {sum}.
      if (⟦sum > max⟧) max = sum;  //@ {sum} ist neu das Maximum.|{sum} ist nicht größer als {max}.
    }
  }
  return max;
}`,
  felder: [['a', 'Folge', MTS]], driver: mts('MaxTeilsum2'), tests: mtsT,
  idee: 'Was rechnet MaxTeilSum1 immer wieder doppelt aus?',
  konzept: 'Statt immer wieder die vollständige Summe zu berechnen: die Summe um den aktuellen Summanden erweitern. Eine Schleife fällt weg.',
  pseudo: ['Für jeden Anfang i', '  sum = 0', '  Für jedes Ende j ab i', '    addiere a[j] auf sum', '    falls sum > max: max = sum'],
});
A.push({
  id: 'maxteilsum3', name: 'MaxTeilSum3 (linear)', vl: 3, src: [[3, 24], [3, 25], [4, 8]], view: 'summe', chips: () => mtsB, chipsFrage: mtsF, ptr: 'i', zeit: 'Worst Case Θ(n), linear',
  rowsVars: ['i', 'aktSum', 'max'],
  code: `int MaxTeilsum3(int a[],int n) {
  int i, s, max = int.MinValue, aktSum = ⟦0⟧;
  for (i=0; i<n; i++) {
    s = ⟦aktSum + a[i]⟧;               //@ Verlängern würde {s} ergeben.
    if (⟦s > a[i]⟧) aktSum = s;        //@ Verlängern lohnt sich: {s} statt {a[i]}.|Neu anfangen ist besser: {a[i]} statt {s}.
    else aktSum = ⟦a[i]⟧;
    if (aktSum > max) max = aktSum;    //@ Neues globales Maximum: {aktSum}.|Das globale Maximum bleibt {max}.
  } 
  return max;
}`,
  felder: [['a', 'Folge', MTS]], driver: mts('MaxTeilsum3'), tests: mtsT,
  idee: 'Angenommen, du kennst die beste Summe, die genau an Position i−1 endet. Was ist dann die beste, die an i endet?',
  konzept: 'Lokales Maximum an Position i: entweder der Wert allein oder der Wert plus die Werte „von links“. Das globale Maximum ist das Maximum über alle lokalen.',
  pseudo: ['Für jede Position i', '  s = aktSum + a[i]', '  aktSum = größerer Wert von s und a[i]', '  falls aktSum > max: max = aktSum'],
});
A.push({
  id: 'fib', name: 'Fibonacci iterativ', vl: 4, src: [[4, 16]], view: 'vars', zeit: 'Laufzeit Θ(n), Speicher Θ(1)',
  code: `int fib(int n) {
  int i=2,result=1,f1=1,f2=1;
  while (⟦i<n⟧)          //@ i = {i} ist kleiner als n = {n}, weiter.|i = {i} hat n erreicht.
  {
    i=i+1;
    result=⟦f1+f2⟧;      //@ Die {i}. Fibonacci-Zahl ist {result}.
    f1 = ⟦f2⟧;           //@ f1 rückt auf: {f1}.
    f2 = ⟦result⟧;       //@ f2 rückt auf: {f2}.
  }
  return result;
}`,
  felder: [['n', 'n', 8]], driver: i => `int main() { int ergebnis = fib(${i.n}); }`, tests: [1, 2, 3, 7, 12].map(n => ({ n })),
  idee: 'Wie viele alte Werte brauchst du, um den nächsten zu berechnen?',
  konzept: 'Nur die letzten beiden Werte merken und mitziehen. Darum reicht konstanter Speicher.',
  pseudo: ['Starte bei i = 2 mit f1 = f2 = 1', 'Solange i < n', '  i erhöhen, result = f1 + f2', '  f1 und f2 um eins weiterschieben'],
});
A.push({
  id: 'fib-rek', name: 'Fibonacci rekursiv', vl: 4, src: [[4, 17], [4, 19]], view: 'vars', zeit: 'T(n) = T(n−1) + T(n−2), O(2ⁿ)',
  code: `int fib_rek(int n) {
  if (⟦n<3⟧) return 1;   //@ Trivialfall: n = {n}.|n = {n} ist zu groß, also zerlegen.
  else return ⟦fib_rek(n-1)⟧ + ⟦fib_rek(n-2)⟧; //@ Beide Teile sind berechnet.
}`,
  felder: [['n', 'n', 5]], driver: i => `int main() { int ergebnis = fib_rek(${i.n}); }`, tests: [1, 2, 3, 7, 12].map(n => ({ n })),
  idee: 'Für welche n kennst du das Ergebnis ohne Rechnen?',
  konzept: 'Trivialfall n < 3 direkt beantworten, sonst fib(n−1) + fib(n−2). Beobachte im Stapel der Aufrufe, wie oft dasselbe berechnet wird.',
  pseudo: ['Falls n < 3: gib 1 zurück', 'Sonst: gib fib(n−1) + fib(n−2) zurück'],
});
A.push({
  id: 'hanoi', name: 'Türme von Hanoi', vl: 4, src: [[4, 29], [4, 31]], view: 'hanoi', zeit: '2ⁿ − 1 Züge, also O(2ⁿ)',
  code: `void hanoi(int n, char stab1[], char stab2[], char stab3[])
{
  if (n==1)
    cout<<stab1<<" "<<stab2<<endl;       //@ Oberster Ring wandert.
  else
  {
    hanoi(⟦n-1⟧,⟦stab1⟧,⟦stab3⟧,⟦stab2⟧);
    cout<<stab1<<" "<<stab2<<endl;       //@ Der größte Ring dieser Ebene wandert.
    hanoi(⟦n-1⟧,⟦stab3⟧,⟦stab2⟧,⟦stab1⟧);
  }
}`,
  felder: [['n', 'Ringe', 3]], max: { n: 5 }, driver: i => `int main() { hanoi(${i.n},"1","2","3"); }`, tests: [1, 2, 3, 4].map(n => ({ n })),
  fix: 'Auf der Folie steht an den zwei Stellen mit cout nur der Kommentar „Bewege den obersten Ring von Stab 1 auf Stab 2“. Die Ausgabe (von, nach) habe ich ergänzt, damit man den Zug sieht.',
  idee: 'Stell dir vor, n−1 Ringe kannst du schon. Wie bekommst du den untersten Ring auf Stab 2?',
  konzept: 'n−1 Ringe auf den Hilfsstab, den größten auf das Ziel, die n−1 Ringe hinterher. Achte darauf, welcher Stab jeweils als Hilfe dient.',
  pseudo: ['Falls n = 1: Ring von Stab 1 auf Stab 2', 'Sonst', '  n−1 Ringe von Stab 1 auf Stab 3 (Stab 2 hilft)', '  Ring von Stab 1 auf Stab 2', '  n−1 Ringe von Stab 3 auf Stab 2 (Stab 1 hilft)'],
});
A.push({
  id: 'maxteilsum4', name: 'MaxTeilSum4 (Divide & Conquer)', vl: 4, src: [[4, 33], [5, 3]], view: 'summe', chips: () => mtsB, chipsFrage: mtsF, ptr: 'i', range: ['f', 'l'], zeit: 'T(n) = 2T(n/2) + n, also Θ(n log n)',
  code: `int MaxTeilsum4(int a[],int f, int l) {
  int n = l - f + 1;
  if (n == 1) return a[f];                      //@ Trivialproblem: nur a[{f}].|Teilfeld a[{f}..{l}] hat {n} Werte, also teilen.
  else {
    int newn = (n % 2 == 0 ? n / 2 : n / 2 + 1);  //@ Die linke Hälfte bekommt {newn} Werte.

    int MaxBorderSum1=⟦a[f+newn-1]⟧,i=⟦f+newn-2⟧,currVal=MaxBorderSum1;
    while (⟦i>=f⟧) { currVal+=a[i];
      if (currVal>MaxBorderSum1) MaxBorderSum1=currVal; //@ Beste Randsumme links: {currVal}.|{currVal} ist nicht besser als {MaxBorderSum1}.
      i--; }

    int MaxBorderSum2=⟦a[f+newn]⟧; i=f+newn+1; currVal=MaxBorderSum2;
    while (⟦i<=l⟧) { currVal+=a[i];
      if (currVal>MaxBorderSum2) MaxBorderSum2=currVal; //@ Beste Randsumme rechts: {currVal}.|{currVal} ist nicht besser als {MaxBorderSum2}.
      i++; }

    return max(MaxTeilsum4(a,f,⟦f+newn-1⟧),
               max(MaxTeilsum4(a,⟦f+newn⟧,l),MaxBorderSum1+MaxBorderSum2));
  }
}`,
  felder: [['a', 'Folge', MTS]], driver: i => `int main() { ${arr('a', i.a)} int ergebnis = MaxTeilsum4(a,0,${i.a.length - 1}); }`, tests: mtsT,
  fix: 'Auf der Folie werden i und currVal im selben Block zweimal mit int deklariert. Das würde ein C++-Compiler ablehnen, deshalb steht beim zweiten Mal hier nur eine Zuweisung.',
  idee: 'Das Feld ist halbiert. Wo kann die beste Teilfolge liegen? Es gibt drei Möglichkeiten.',
  konzept: 'Ganz links, ganz rechts oder über die Mitte. Für „über die Mitte“ läufst du von der Mitte aus nach links und nach rechts und merkst dir jeweils die beste Randsumme.',
  pseudo: ['Falls nur ein Wert: gib ihn zurück', 'Divide: teile in zwei Teile', 'beste Randsumme links (von der Mitte nach links)', 'beste Randsumme rechts (von der Mitte nach rechts)', 'Conquer und Merge: Maximum aus links, rechts, Randsumme1 + Randsumme2'],
});
/* Matrix: Eingabe a = Feld von Zeilen */
const matT = [[[5, -2, -1, -3], [-1, 4, 2, 2], [-5, 4, -3, 4]], [[-2, -3], [-1, -4]], [[1, 2], [3, 4]], [[3, -7, 2]], [[-4], [6], [-1], [2]], [[1, 2, -1, -4, -20], [-8, -3, 4, 2, 1], [3, 8, 10, 1, 3], [-4, -1, 1, 7, -6]]].map(a => ({ a }));
A.push({
  id: 'maxteilsum2d', name: 'MaxTeilSum2D (Matrix)', vl: 4, src: [], quelle: 'Übungsblatt 2, Aufgabe 3', herkunft: 'eigener Code zur Übungsaufgabe, nicht von der Folie', view: 'summe', matrix: 1, zeit: 'Θ(m² · n) bei m Zeilen und n Spalten, bei n × n also Θ(n³)',
  code: `int getMax(int **a, int m, int n) {
  int i, j, z;
  int s;               // Summe, wenn man verlängert
  int max = int.MinValue;
  int lokalSum = 0;

  for (j=0; j < m; j++) {   // erste Zeile des Bandes
    int *testArray = new int[⟦n⟧];
    for (i = 0; i < n; i++) testArray[i] = ⟦0⟧;   //@ Ein neues Band beginnt leer: testArray[{i}] = 0.

    for (z = ⟦j⟧; z < m; z++) {   // letzte Zeile des Bandes

      lokalSum = ⟦0⟧;              //@ MaxTeilSum3 fängt für das Band von Zeile {j} bis {z} vorne an.

      for (i = 0; i < n; i++) {   // alle Spalten

        testArray[i]+=⟦a[z][i]⟧;                  //@ Nur Zeile {z} kommt dazu: Spalte {i} hat im Band jetzt die Summe {testArray[i]}.

        s = ⟦lokalSum + testArray[i]⟧;            //@ Verlängern würde {s} ergeben.
        if (⟦s > testArray[i]⟧) lokalSum = s;     //@ Verlängern lohnt sich: {s} statt {testArray[i]}.|Neu anfangen: {testArray[i]} statt {s}.
        else lokalSum = ⟦testArray[i]⟧;
        if (⟦lokalSum > max⟧) max = lokalSum;     //@ Neues Maximum: {lokalSum}.|Das Maximum bleibt {max}.

      }
    }
    delete [] testArray;   // in C++ selbst aufräumen
  }
  return max;
}`,
  felder: [['a', 'Matrix, Zeilen mit ; trennen', matT[0].a]], tests: matT, demoText: 'Beispiel laden',
  chips: () => [['3 × 4', matT[0].a], ['4 × 5', [[2, 2, -5, -1, 1], [-1, 2, -1, 2, 2], [-5, 3, 3, -3, 4], [1, -4, -4, 6, -5]]], ['Alle negativ', matT[1].a], ['Alle positiv', matT[2].a]].map(([t, a]) => [t, { a }]), chipsFrage: 'Welche Matrix soll ich zeigen?',
  driver: i => `int main() { ${i.a.map((z, k) => arr('z' + k, z)).join(' ')} int *a[${i.a.length}]={${i.a.map((_, k) => 'z' + k).join(',')}}; int ergebnis = getMax(a,${i.a.length},${i.a[0].length}); }`,
  fix: 'Auf den Folien gibt es dazu keinen Code, die Aufgabe steht auf Übungsblatt 2. Die Java-Fassung ist eine eigene Lösung, diese C++-Fassung ist daraus übertragen. In C++ kennt ein Feld seine Länge nicht, darum kommen m und n als Parameter dazu. testArray muss man selbst mit 0 füllen und am Ende mit delete [] freigeben.',
  idee: 'Halte die erste und die letzte Zeile des Rechtecks fest. Welches Problem bleibt dann übrig?',
  konzept: 'Zwei Zeilen j und z festhalten und alles dazwischen spaltenweise zu einer einzigen Zeile addieren (testArray). Die beste Teilfolge dieser Zeile ist das beste Rechteck mit genau diesen Zeilen, und die findet MaxTeilSum3 in einem Durchlauf. Rückt z um eins weiter, muss nur die neue Zeile dazu addiert werden. Darum reicht Θ(m² · n) statt aller Rechtecke einzeln.',
  pseudo: ['Für jede erste Zeile j', '  testArray = lauter Nullen', '  Für jede letzte Zeile z ab j', '    lokalSum = 0', '    Für jede Spalte i', '      addiere a[z][i] auf testArray[i]', '      MaxTeilSum3-Schritt mit testArray[i]', '      falls lokalSum > max: max = lokalSum'],
});

/* ---------------- Vorlesung 6 bis 9: Sortieren ---------------- */
A.push({
  id: 'insertion-sort', name: 'Insertion Sort', vl: 6, src: [[6, 5], [6, 6]], view: 'bars', ptr: 'i j', zeit: 'Best Case Θ(n), Average und Worst Case Θ(n²), stabil',
  code: `void InsertionSort(int a[],int n)
{
  int i, j, key;
  for (j = ⟦1⟧; j < n; j++)
  {
    key = ⟦a[j]⟧;          //@ {key} wird herausgenommen und soll links einsortiert werden.
    i = ⟦j-1⟧;             //@ Der Vergleich beginnt direkt links davon, bei Index {i}.
    while (⟦i >= 0 && a[i] > key⟧)   //@ {a[i]} ist größer als {key}, muss also nach rechts.|Die Einfügestelle ist gefunden.
    {
      a[i+1] = ⟦a[i]⟧;     //@ {a[i]} rückt eins nach rechts.
      i = i-1;
    }
    a[⟦i+1⟧] = key;        //@ {key} landet auf Index i+1. Links davon ist alles sortiert. //#
  }
}`,
  felder: [['a', 'Folge', [34, 45, 12, 34, 23, 18, 38, 17, 43, 51]]], driver: sorter(a => `InsertionSort(a,${a.length});`), tests: T5,
  klausur: 'SS 2025: Insertion Sort an [5, 1, 6, 2, 3, 7] durchführen. SoSe 26: Vergleiche bei n = 28 im besten und schlechtesten Fall.',
  idee: 'Wie sortierst du Spielkarten auf der Hand ein, eine nach der anderen?',
  konzept: 'Links von j ist alles sortiert. Nimm a[j] heraus, schiebe alle größeren Werte um eins nach rechts und setze den Wert in die Lücke.',
  pseudo: ['Für j von 1 bis n−1', '  key = a[j], i = j−1', '  Solange i ≥ 0 und a[i] > key', '    a[i] um eins nach rechts schieben, i verkleinern', '  key an Stelle i+1 setzen'],
});
A.push({
  id: 'bubble-sort', name: 'Bubble Sort', vl: 6, src: [[6, 10], [6, 11]], view: 'bars', ptr: 'i j', zeit: 'Θ(n²) in allen Fällen, stabil',
  code: `void BubbleSort(int a[],int n)
{
  for (int i = 0; i < n; i++)
  {
    for (int j = ⟦n-2⟧; j >= ⟦i⟧; j--)
    {
      if (⟦a[j] > a[j+1]⟧)   //@ {a[j]} ist größer als der rechte Nachbar {a[j+1]}: tauschen.|{a[j]} und {a[j+1]} stehen schon richtig.
      {
        int h = a[j];
        a[j] = ⟦a[j+1]⟧;
        a[j+1] = ⟦h⟧;        //@ Der kleinere Wert {a[j]} wandert nach vorne. //#
      }
    }
  }
}`,
  felder: [['a', 'Folge', FOLGE]], driver: sorter(a => `BubbleSort(a,${a.length});`), tests: T5,
  fix: 'In dieser Vorlesung läuft die innere Schleife von hinten nach vorne: Das Minimum wandert nach links. Im Internet wandert meistens das Maximum nach rechts.',
  idee: 'Der kleinste Wert soll wie eine Blase nach vorne wandern. Von welcher Seite musst du anfangen?',
  konzept: 'Von hinten nach vorne benachbarte Werte vergleichen und bei falscher Reihenfolge tauschen. Nach Durchlauf i steht der i-kleinste Wert richtig.',
  pseudo: ['Für i von 0 bis n−1', '  Für j von n−2 abwärts bis i', '    falls a[j] > a[j+1]: vertauschen'],
});
A.push({
  id: 'selection-sort', name: 'Selection Sort', vl: 6, src: [[6, 15], [6, 16]], view: 'bars', ptr: 'i j min', zeit: 'Θ(n²) in allen Fällen, nicht stabil',
  code: `void SelectionSort(int a[],int n)
{
  int i, j, min;
  for (i = 0; i < n; i++)
  {
    min = ⟦i⟧;
    for (j = i; j < n; j++)
    {
      if (⟦a[j] < a[min]⟧) min = ⟦j⟧;  //@ {a[j]} ist kleiner als das bisherige Minimum {a[min]}.|Das Minimum bleibt {a[min]}.
    }
    int h = a[i];
    a[i] = ⟦a[min]⟧;
    a[min] = ⟦h⟧;                      //@ Das Minimum steht jetzt auf Index {i}. //#
  }
}`,
  felder: [['a', 'Folge', FOLGE]], driver: sorter(a => `SelectionSort(a,${a.length});`), tests: T5,
  klausur: 'WS 25/26: genaue Anzahl der Vergleiche bei 9 Werten. SS 2025: zeigen, dass Selection Sort nicht stabil ist. Aufpassen: Auf der Folie startet j bei i, das sind n(n+1)/2 Vergleiche. Mit Start bei i+1 wären es n(n−1)/2.',
  idee: 'Welcher Wert gehört ganz nach vorne, und wie findest du ihn?',
  konzept: 'Im noch unsortierten Rest den Index des Minimums suchen und es mit der Stelle i vertauschen. Getauscht wird erst nach der inneren Schleife.',
  pseudo: ['Für i von 0 bis n−1', '  min = i', '  Für j von i bis n−1: falls a[j] < a[min]: min = j', '  a[i] und a[min] vertauschen'],
});
A.push({
  id: 'quicksort', name: 'Quicksort', vl: 6, src: [[6, 18], [7, 4], [6, 19]], view: 'bars', ptr: 'i p', range: ['f', 'l'], quiet: ['swap'], zeit: 'Best und Average Case Θ(n log n), Worst Case Θ(n²), nicht stabil',
  given: `void swap(int &a,int &b)
{
  int h=b;
  b=a;
  a=h;
}`,
  code: `void PreparePartition(int a[],int f,int l,int &p)
{
  // Pivot-Element
  int pivot = ⟦a[f]⟧; p = ⟦f-1⟧;
  for (int i = f; i <= l; i++)
  {
    if (⟦a[i] <= pivot⟧)      //@ {a[i]} ist höchstens so groß wie das Pivot {pivot}: gehört nach links.|{a[i]} ist größer als das Pivot {pivot}: bleibt rechts.
    {
      p++; swap(⟦a[i]⟧,⟦a[p]⟧); //@ Bis Index p = {p} stehen nur Werte ≤ {pivot}.
    }
  }
  // Pivot an die
  // richtige Stelle
  swap(⟦a[f]⟧,⟦a[p]⟧);        //@ Das Pivot {pivot} kommt auf Index {p} und bleibt dort für immer. //#
}

void Quicksort(int a[],int f,int l)
{
  int part;
  if (⟦f<l⟧) {                //@ a[{f}..{l}] hat mindestens zwei Werte.|Höchstens ein Wert: nichts zu tun.
    PreparePartition(a,f,l,part);
    Quicksort(a,f,⟦part-1⟧);
    Quicksort(a,⟦part+1⟧,l);
  }
}`,
  felder: [['a', 'Folge', FOLGE]], driver: sorter(a => `Quicksort(a,0,${a.length - 1});`), tests: T5,
  fix: 'Pivot ist in dieser Vorlesung das erste Element a[f]. Viele Seiten im Internet nehmen das letzte.',
  klausur: 'SS 24 (WH): Quicksort mit Ausgabe vor PreparePartition. WS 24/25: Quicksort mit dem letzten Element als Pivot. Lern also zuerst die Folienversion und überlege dann, was sich bei a[l] ändert.',
  idee: 'Wenn links nur kleine und rechts nur große Werte stehen: Was weißt du dann über das Pivot?',
  konzept: 'PreparePartition läuft einmal durch das Teilfeld. p zeigt immer auf den letzten Wert, der ≤ Pivot ist. Am Ende tauscht das Pivot auf Stelle p. Danach links und rechts rekursiv weiter, ohne das Pivot.',
  pseudo: ['PreparePartition: pivot = a[f], p = f−1', '  Für i von f bis l: falls a[i] ≤ pivot: p erhöhen, a[i] und a[p] tauschen', '  a[f] und a[p] tauschen', 'Quicksort: falls f < l', '  PreparePartition, dann links bis part−1, dann rechts ab part+1'],
});
A.push({
  id: 'merge-sort', name: 'Merge Sort', vl: 7, src: [[7, 17], [7, 18], [7, 20]], view: 'bars', ptr: 'a1f a2f', ptr2: { anew: 'i' }, range: ['f', 'l'], haelften: 1, zeit: 'Θ(n log n) in allen Fällen, stabil, braucht ein zweites Feld',
  code: `void Merge(int a[],int f,int l,int m) {
  int i, n = l - f + 1;
  int a1f = f, a1l = ⟦m-1⟧;       //@ Linke Teilfolge: a[{a1f}..{a1l}].
  int a2f = ⟦m⟧, a2l = l;         //@ Rechte Teilfolge: a[{a2f}..{a2l}].
  int *anew = new int[n];
  for (i = 0;i < n; i++)
  {   if (⟦a1f <= a1l⟧) {         //@ Links liegen noch Werte.|Links ist alles verbraucht (a1f > a1l).
        if (a2f <= a2l)           //@ Rechts liegen auch noch Werte, also vergleichen.|Rechts ist alles verbraucht (a2f > a2l).
        { if (⟦a[a1f] <= a[a2f]⟧) anew[i]=a[⟦a1f++⟧]; //@ {a[a1f]} ≤ {a[a2f]}: der linke Wert kommt zuerst (bei Gleichheit auch, daher stabil).|{a[a2f]} ist kleiner: der rechte Wert kommt zuerst.
          else anew[i]=a[⟦a2f++⟧]; }
        else anew[i]=a[a1f++]; }  //@ Rechts ist nichts mehr übrig, der Rest kommt von links.
      else anew[i]=a[a2f++]; }    //@ Links ist nichts mehr übrig, der Rest kommt von rechts.
  for (i=0;i<n;i++) a[⟦f+i⟧]=anew[i];
  delete [] anew;                 //@ a[{f}..{l}] ist jetzt sortiert. //#
}

void MergeSort(int a[],int f,int l)
{ if (f<l) {                      //@ a[{f}..{l}] wird geteilt.|Ein einzelner Wert ist schon sortiert.
    int m = ⟦(f+l+1)/2⟧;          //@ Die rechte Hälfte beginnt bei m = {m}.
    MergeSort(a,f,⟦m-1⟧);
    MergeSort(a,⟦m⟧,l);
    Merge(a,f,l,m); }
}`,
  felder: [['a', 'Folge', FOLGE]], driver: sorter(a => `MergeSort(a,0,${a.length - 1});`), tests: T5,
  fix: 'm ist hier der Anfang der rechten Hälfte: m = (f+l+1)/2, links geht bis m−1. Im Internet gehört m meistens noch zur linken Hälfte. Achtung auch bei der Reihenfolge der Parameter: Merge(a, f, l, m). Merkhilfe für die Namen (steht nicht auf der Folie): Die Zahl ist der Stapel, 1 = links, 2 = rechts. Der Buchstabe ist f = first oder l = last. a1f ist also der erste noch offene Wert links, a1l der letzte links. Nur a1f und a2f wandern, a1l und a2l bleiben stehen.',
  idee: 'Zwei sortierte Stapel liegen offen vor dir. Wie machst du daraus einen?',
  konzept: 'Teilen, bis nur einzelne Werte übrig sind. Beim Mischen immer den kleineren der beiden vorderen Werte in ein neues Feld legen und am Ende zurückkopieren.',
  pseudo: ['MergeSort: falls f < l', '  m = Anfang der rechten Hälfte', '  links sortieren, rechts sortieren, mischen', 'Merge: für jede Stelle des neuen Feldes', '  nimm den kleineren vorderen Wert (oder den Rest, wenn eine Seite leer ist)', '  zurückkopieren ab Stelle f'],
});
A.push({
  id: 'heap-sort', name: 'Heap Sort', vl: 8, src: [[8, 13], [8, 14], [9, 5]], view: 'heap', ptr: 'i', range: ['f', 'l'], quiet: ['swap'], zeit: 'Heapify O(log n), BuildHeap Θ(n), Heap Sort Θ(n log n), nicht stabil',
  given: `void swap(int &a,int &b) { int h=b; b=a; a=h; }`,
  code: `void Heapify(int a[],int f,int l,int root)
{
  int largest, left=⟦f+(root-f)*2+1⟧, right=⟦f+(root-f)*2+2⟧; //@ Knoten {root}: linker Nachfolger {left}, rechter Nachfolger {right}.
  if (⟦left<=l && a[left]>a[root]⟧) largest=left;  //@ Der linke Nachfolger ist größer.|Links gibt es nichts Größeres.
  else largest=root;
  if (⟦right<=l && a[right]>a[largest]⟧) largest=right; //@ Der rechte Nachfolger ist noch größer.|Rechts gibt es nichts Größeres.
  if (⟦largest!=root⟧) {                           //@ Die Heap-Eigenschaft ist verletzt: tauschen.|Heap-Eigenschaft erfüllt, fertig.
    swap(a[root],a[largest]);                      //@ {a[root]} steigt auf, {a[largest]} sickert nach unten.
    Heapify(a,f,l,⟦largest⟧); }
}

void BuildHeap(int a[],int f,int l)
{
  int n=l-f+1;                //@ {n} Werte. Der letzte steht auf Index {l}. Gestartet wird bei seinem Vorgänger: f+(n-2)/2 = {f+(n-2)/2}.
  for (int i=⟦f+(n-2)/2⟧;i>=f;i--) //@ Knoten {i} ist als Nächstes dran.|Alle Knoten sind durch: Das Feld ist jetzt ein Max-Heap.
    Heapify(a,f,l,i);         //#
}

void HeapSort(int a[],int f,int l)
{
  BuildHeap(a,f,l);           //@ Das Maximum steht jetzt vorne: {a[f]}.
  for (int i=l;i>f;i--)
  {
    swap(⟦a[f]⟧,⟦a[i]⟧);      //@ Das Maximum {a[i]} kommt an seine endgültige Stelle {i}.
    Heapify(a,f,⟦i-1⟧,f);     //@ Der Rest bis Index i−1 ist wieder ein Heap. //#
  }
}`,
  felder: [['a', 'Folge', FOLGE]], driver: sorter(a => `HeapSort(a,0,${a.length - 1});`), tests: T5,
  fix: 'Der Heap startet bei Index 0: Nachfolger von i sind 2i+1 und 2i+2. Bücher, die bei 1 anfangen, rechnen mit 2i und 2i+1. BuildHeap beginnt beim Vorgänger des letzten Wertes, f+(n−2)/2.',
  klausur: 'SS 2025: Fehler in Insert und Heapify finden, Max-Heaps erkennen. SoSe 26: BuildMaxHeap an [12, 7, 25, 3, 9, 30, 1], den Heap nach jedem Heapify zeichnen (gib die Folge oben ein). WS 25/26: ExtractMin und DecreaseKey.',
  idee: 'Wo steht im Max-Heap immer das größte Element, und wo gehört es im sortierten Feld hin?',
  konzept: 'Heapify lässt einen Wert nach unten sickern, bis beide Nachfolger kleiner sind. BuildHeap ruft das von unten nach oben auf. Danach immer das Maximum ans Ende tauschen und den kleineren Heap reparieren.',
  pseudo: ['Heapify: größten Wert aus Wurzel, linkem und rechtem Nachfolger bestimmen', '  falls nicht die Wurzel: tauschen und dort weitermachen', 'BuildHeap: ab dem Vorgänger des letzten Wertes rückwärts Heapify', 'HeapSort: BuildHeap, dann für i von l bis f+1', '  a[f] und a[i] tauschen, Heapify auf f..i−1'],
});
A.push({
  id: 'count-sort', name: 'Count Sort', vl: 9, src: [[9, 12], [9, 13]], view: 'bars', ptr: 'i', ptr2: { bin: 'j' }, zeit: 'Θ(2k + 4n) = Θ(n), wenn k = O(n)',
  code: `void CountSort(int a[],int n, int k)
{
  int i,j=1,*bin=new int[⟦k+1⟧];

  for (i=1;i<=k;i++) bin[i]=0;
  for (i=0;i<n;i++) ⟦bin[a[i]]++⟧;  //@ {a[i]} kommt jetzt {bin[a[i]]}-mal vor.
  for (i=0;i<n;i++)
  {
    while (⟦bin[j]==0⟧) j++;        //@ Wert {j} kommt nicht (mehr) vor, weiter.|Wert {j} ist noch da.
    a[i]=⟦j⟧; ⟦bin[j]--⟧;           //@ {j} wird zurückgeschrieben. //#
  }

  delete [] bin;
}`,
  felder: [['a', 'Folge (Werte ab 1)', [3, 1, 4, 1, 5, 3]]], min: 1, driver: sorter(a => `CountSort(a,${a.length},${Math.max(...a)});`), tests: T5,
  fix: 'Der Folien-Code zählt nur Werte von 1 bis k: j und die Initialisierung starten bei 1. Mit einer 0 in der Folge funktioniert er nicht.',
  idee: 'Wenn du weißt, wie oft jeder Wert vorkommt: Musst du dann überhaupt noch vergleichen?',
  konzept: 'Der Wert ist der Index in bin, der Inhalt ist die Anzahl. Danach bin von klein nach groß durchgehen und jeden Wert so oft zurückschreiben, wie er vorkam.',
  pseudo: ['bin mit k+1 Plätzen anlegen und auf 0 setzen', 'Jeden Wert zählen', 'Für jede Stelle i von a', '  j weiterschieben, bis bin[j] nicht 0 ist', '  a[i] = j und bin[j] verringern'],
});
A.push({
  id: 'map-sort', name: 'Map Sort', vl: 9, src: [[9, 14], [9, 15], [9, 16]], view: 'bars', ptr: 'i', ptr2: { bin: 't' }, quiet: ['swap'], zeit: 'Θ(n) bei fast gleichverteilten Zahlen, Θ(n²) im Worst Case',
  given: `void swap(int &a,int &b) { int h=b; b=a; a=h; }`,
  code: `void MapSort(int a[],int n, double c) {
  int newn=(int)((double)n*c), i, j=0;
  int *bin=new int[newn], max=MIN_INT, min=MAX_INT;

  for (i=0;i<newn;i++) bin[i]=⟦-1⟧;
  for (i=0;i<n;i++) { if (a[i]<min) min=a[i];
                      if (a[i]>max) max=a[i]; }
  double dist=⟦(double)(max-min)/(double)(newn-1)⟧;   //@ Mittlerer Abstand der Werte: {dist}.
  for (i=0;i<n;i++) {
    int t=⟦(int)((double)(a[i]-min)/dist)⟧, insert=a[i], left=0; //@ {insert} gehört ungefähr auf Position {t}.
    if (bin[t]!=-1 && insert<=bin[t]) left=1;         //@ Besetzt, und {insert} ist nicht größer: nach links ausweichen.|Kein Ausweichen nach links nötig.

    while (⟦bin[t]!=-1⟧) {                            //@ Position {t} ist besetzt.|Position {t} ist frei.
      if (left == 1) { if (insert>bin[t]) swap(bin[t],insert);
        if (t>0) t--; else left=0; }
      else { if (insert<=bin[t]) swap(bin[t],insert);
        if (t<newn-1) t++; else left=1; } }
    bin[t]=⟦insert⟧; }                                //@ {insert} steht jetzt auf Position {t}. //#
  for (i=0;i<newn;i++) if (⟦bin[i]!=-1⟧) a[j++]=bin[i];
  delete [] bin; }`,
  felder: [['a', 'Folge (Werte ab 0)', FOLGE]], min: 0, rowsArr: 'bin', driver: sorter(a => `MapSort(a,${a.length},1.0);`), tests: [[5, 1, 6, 2, 3, 7], [1, 2, 3, 4], [9, 7, 5, 3, 1], [40, 2, 38, 1, 39]].map(a => ({ a })),
  fix: 'Hier läuft es mit c = 1,0 wie im Folienbeispiel. −1 bedeutet „nicht belegt“, also keine negativen Werte eingeben. Sind alle Werte gleich, wird dist zu 0 und der Folien-Code scheitert.',
  idee: 'Bei gleichverteilten Zahlen kannst du ausrechnen, wo ein Wert ungefähr landet. Wie?',
  konzept: 'Position = (Wert − Minimum) / mittlerer Abstand. Ist sie besetzt, schiebst du wie bei Insertion Sort nach links oder rechts bis zur nächsten freien Stelle.',
  pseudo: ['bin mit n·c Plätzen anlegen, alles „leer“', 'min, max und dist bestimmen', 'Für jeden Wert: Position t berechnen', '  solange besetzt: nach links oder rechts ausweichen, dabei die Ordnung halten', '  einsetzen', 'bin ohne die leeren Plätze zurückkopieren'],
});

/* ---------------- Vorlesung 10: Stapel, Schlange, Liste ---------------- */
const ops = (cls, obj, ctor, m) => i => `int main() { ${cls} ${obj}${ctor}; ${i.ops.trim().split(/\s+/).map(o => m(o)).join(' ')} }`;
A.push({
  id: 'stapel', name: 'Stapel (Stack)', vl: 10, src: [[10, 5], [10, 6], [2, 10]], view: 'cells', ptrMember: { o: 'tp' }, zeit: 'Alle Operationen Θ(1)',
  given: `typedef int object;
class stack1 {
  private:
    object *o; // Zeiger auf ein dynamisches Feld
    int size;  // Groesse des Stapels
    int tp;    // Oberstes Element
  public:
    stack1(int n);
    ~stack1();
    void push(object o);
    object pop();
    object top();
    bool IsEmpty();
    bool IsFull();
};`,
  code: `stack1::stack1(int n) {
  size=n;
  tp=⟦-1⟧;                          //@ Leerer Stapel: tp steht auf −1.
  o=new object[size]; }

stack1::~stack1() {
  delete[] o; }

void stack1::push(object o) {
  if (!IsFull()) this->o[⟦++tp⟧]=o; } //@ Erst tp erhöhen, dann ablegen: Index {tp}.

object stack1::pop() {
  if (!IsEmpty()) return(o[⟦tp--⟧]);  //@ Erst lesen, dann tp verringern.
}

object stack1::top() {
  if (!IsEmpty()) return(o[⟦tp⟧]);
}

bool stack1::IsEmpty() {
  return (tp > -1 ? ⟦false⟧ : ⟦true⟧); }

bool stack1::IsFull() {
  return (⟦tp >= size-1⟧ ? true : false);
}`,
  felder: [['ops', 'Ablauf (Zahl = push, p = pop, t = top)', '7 17 34 p t 5 p p']], quiet: ['IsEmpty', 'IsFull'],
  driver: ops('stack1', 's', '(5)', o => o === 'p' ? 'if (!s.IsEmpty()) cout<<s.pop()<<" ";' : o === 't' ? 'if (!s.IsEmpty()) cout<<s.top()<<" ";' : `s.push(${o | 0});`),
  tests: ['1 2 3 p p p', '4 p 5 t p', '1 2 3 4 5 6 p', '9 t t p p', '1 2 p 3 p p 4 t'].map(ops => ({ ops })),
  fix: 'Die else-Zweige („… Fehlerbehandlung …“) lässt die Folie offen, ich auch.',
  klausur: 'SoSe 26: Eine Funktion mit Stack lesen und sagen, was sie prüft (Palindrom).',
  idee: 'Was bedeutet tp, wenn der Stapel leer ist? Und was passiert zuerst: zählen oder ablegen?',
  konzept: 'tp zeigt auf das oberste belegte Element. push: erst erhöhen (Präinkrement), dann schreiben. pop: erst lesen, dann verringern (Postdekrement).',
  pseudo: ['Konstruktor: tp = −1, Feld anlegen', 'push: falls nicht voll: tp erhöhen, Wert ablegen', 'pop: falls nicht leer: Wert liefern, tp verringern', 'leer, wenn tp = −1; voll, wenn tp ≥ size−1'],
});
A.push({
  id: 'schlange', name: 'Schlange (Queue)', vl: 10, src: [[10, 8], [10, 9]], view: 'cells', ptrMember: { o: 'first last' }, zeit: 'Alle Operationen Θ(1)', quiet: ['IsEmpty', 'IsFull'],
  given: `typedef int object;
class queue1
{
  private:
    object *o;
    int size, first, last;
    bool empty, full;
  public:
    queue1(int n);
    ~queue1();
    void enqueue(object o);
    object dequeue();
    object first_objekt();
    bool IsEmpty();
    bool IsFull();
};
queue1::~queue1()
{ delete[] o; }
bool queue1::IsEmpty()
{ return empty; }
bool queue1::IsFull()
{ return full; }`,
  code: `queue1::queue1(int n) {
  size=n; first=last=0;
  empty=⟦true⟧; full=⟦false⟧;
  o=new object[size]; }

void queue1::enqueue(object o) {
  if (!IsFull()) {
    empty=false; this->o[⟦last⟧]=o;
    last=⟦(last+1)%size⟧;               //@ last rückt weiter auf {last}, am Ende wieder auf 0 (Ring).
    if (⟦first==last⟧) full=true; } }   //@ last hat first eingeholt: voll.|Es ist noch Platz.

object queue1::dequeue()
{ if (!IsEmpty()) { full=false;
    object ret=⟦o[first]⟧;              //@ Vorne steht {ret}.
    first=⟦(first+1)%size⟧;             //@ first rückt weiter auf {first}.
    if (first==last) ⟦empty=true⟧;      //@ first hat last eingeholt: leer.|Es sind noch Werte da.
    return ret; }
}

object queue1::first_objekt() {
  if (!IsEmpty()) return o[first];
}`,
  felder: [['ops', 'Ablauf (Zahl = enqueue, d = dequeue)', '7 17 34 d 5 8 9 d d']],
  driver: ops('queue1', 'q', '(5)', o => o === 'd' ? 'if (!q.IsEmpty()) cout<<q.dequeue()<<" ";' : `q.enqueue(${o | 0});`),
  tests: ['1 2 3 d d d', '1 2 3 4 5 6 d d', '1 d 2 d 3 d 4 d 5 d 6 d', '1 2 3 4 5 d 6 d d d d d', '9 d d 8 d'].map(ops => ({ ops })),
  fix: 'Die Fehlerbehandlung im else-Zweig lässt die Folie offen.',
  idee: 'first == last kann „leer“ oder „voll“ heißen. Wie unterscheidet die Klasse das?',
  konzept: 'Das Feld ist ein Ring: Mit % size springt der Zeiger vom Ende zurück auf 0. Zwei Merker (empty, full) klären, was first == last bedeutet.',
  pseudo: ['enqueue: falls nicht voll: an last schreiben, last im Ring weiter', '  falls first = last: voll', 'dequeue: falls nicht leer: Wert an first merken, first im Ring weiter', '  falls first = last: leer'],
});
A.push({
  id: 'liste', name: 'Verkettete Liste', vl: 10, src: [[10, 12], [10, 13], [10, 14], [10, 15]], view: 'list', zeit: 'Append Θ(1), DeleteValue und Print Θ(n)', quiet: ['DeleteList', '~list1', 'Print'],
  given: `typedef int object;
class element1
{
  public: object val;
          element1 *next;
};
class list1
{
  private: element1 *head; // Zeiger auf den Anfang
           element1 *tail; // Zeiger auf das Ende
  public: list1();
          ~list1();
          void Append(object o);
          void DeleteList(element1 *first);
          void DeleteValue(object o);
          void Print();
};
list1::list1() {
  head=NULL; tail=NULL; }
list1::~list1() {
  DeleteList(head);
  head=NULL; tail=NULL; }
void list1::DeleteList(element1 *first)
{ if (first != NULL) {
    if (first->next != NULL)
      DeleteList(first->next);
    delete first; }
}`,
  code: `void list1::Append(object o) {
  element1 *elem=new element1;
  elem->val=o;
  elem->next=⟦NULL⟧;

  if (⟦tail==NULL⟧) { head=⟦elem⟧; tail=elem; }  //@ Die Liste war leer: head und tail zeigen beide auf das neue Element.|Es gibt schon ein letztes Element.
  else { ⟦tail->next⟧=elem; tail=⟦elem⟧; }       //@ Hinten anhängen, tail zieht um.
}

void list1::Print()
{ element1 *curr=head;
  while (curr!=NULL) {
    cout<<curr->val<<" ";
    curr=⟦curr->next⟧; }
  cout<<endl;
}

void list1::DeleteValue(object o) {
  element1 *curr=head, *prev=NULL;
  while (curr!=NULL) {
    if (⟦curr->val==o⟧) {                        //@ Treffer: {curr->val} wird ausgehängt.|{curr->val} bleibt, weiter.
      if (prev==NULL) head=⟦curr->next⟧;         //@ Es ist das erste Element: head zieht um.|Der Vorgänger überbrückt die Lücke.
      else ⟦prev->next⟧=curr->next;
      if (curr==tail) tail=⟦prev⟧;               //@ Es war auch das letzte: tail zieht um.|Es war nicht das letzte.
      element1 *h=curr; curr=curr->next;
      delete h; }
    else {
      prev=curr; curr=curr->next; } } }`,
  felder: [['ops', 'Ablauf (Zahl = Append, -Zahl = DeleteValue)', '7 17 34 -34 7 -34 -7 -17 -5']],
  driver: ops('list1', 'MyList', '', o => o[0] === '-' ? `MyList.DeleteValue(${o.slice(1) | 0}); MyList.Print();` : `MyList.Append(${o | 0}); MyList.Print();`),
  tests: ['1 2 3 -2', '1 2 3 -1 4', '1 2 3 -3 4', '5 5 5 -5 6', '-1 8 -8 9'].map(ops => ({ ops })),
  fix: 'In Append fehlen auf der Folie die Klammern { } um head=elem; tail=elem; und so lässt es sich nicht übersetzen, weil das else dann allein steht. Ich habe sie ergänzt.',
  idee: 'Welche Zeiger ändern sich, wenn du das erste, ein mittleres oder das letzte Element löschst?',
  konzept: 'Beim Löschen läuft prev immer eins hinter curr her. prev->next überspringt das gelöschte Element. Sonderfälle: erstes Element (head) und letztes Element (tail).',
  pseudo: ['Append: neues Element, falls Liste leer: head und tail, sonst hinter tail hängen', 'DeleteValue: curr = head, prev = NULL', '  Treffer: head oder prev->next umhängen, ggf. tail anpassen, Element löschen', '  kein Treffer: prev und curr weiterschieben'],
});

/* ---------------- Vorlesung 11 und 12: Bäume ---------------- */
A.push({
  id: 'suchbaum', name: 'Binärer verketteter Suchbaum', vl: 11, src: [[11, 3], [11, 5], [11, 8], [11, 9]], view: 'tree', zeit: 'Suchen und Einfügen: Best Case Θ(1), Average Case Θ(log n), Worst Case Θ(n)', quiet: ['Print'],
  given: `typedef int object;
class tree_element1 {
  public: object val;           // Wert des Knotens
          tree_element1 *left;  // linker NF
          tree_element1 *right; // rechter NF
};
class searchtree1 {
  private: tree_element1 *root; // Wurzel des Baums
           void Insert(tree_element1 *currRoot, tree_element1 *elem);
           void Print(tree_element1 *root);
  public:  searchtree1();
           void Insert(object o);
           bool Contains(object o);
           void Print();
};
searchtree1::searchtree1()
{
  root=NULL;
}`,
  code: `void searchtree1::Insert(object o) {
  tree_element1 *elem=new tree_element1;
  elem->val=o; elem->left=⟦NULL⟧; elem->right=⟦NULL⟧;
  if (⟦root==NULL⟧) root=elem;                 //@ Der Baum ist leer: das neue Element wird die Wurzel.|Der Baum ist nicht leer: Einfügestelle suchen.
  else Insert(root,elem);
}

void searchtree1::Insert(tree_element1 *currRoot,
                         tree_element1 *elem) {
  if (⟦elem->val <= currRoot->val⟧) {          //@ {elem->val} ≤ {currRoot->val}: nach links.|{elem->val} > {currRoot->val}: nach rechts.
    if (currRoot->left==NULL) currRoot->left=⟦elem⟧;   //@ Links ist frei: einhängen.|Links geht es weiter.
    else Insert(⟦currRoot->left⟧,elem); }
  else {
    if (currRoot->right==NULL) currRoot->right=⟦elem⟧; //@ Rechts ist frei: einhängen.|Rechts geht es weiter.
    else Insert(⟦currRoot->right⟧,elem); } }

bool searchtree1::Contains(object o) {
  tree_element1 *curr=root;
  while (⟦curr!=NULL⟧) {
    if (curr->val==o) return true;             //@ Gefunden: {curr->val}.|{curr->val} ist nicht {o}.
    else {
      if (o<=curr->val) curr=⟦curr->left⟧;     //@ {o} kann nur links liegen.|{o} kann nur rechts liegen.
      else curr=⟦curr->right⟧;
    }
  }
  return false;                                //@ Unten angekommen: {o} ist nicht im Baum.
}

void searchtree1::Print() {
  Print(root); cout<<endl;
}

void searchtree1::Print(tree_element1 *root) {
  if (root!=NULL) {
    cout<<"(";
    ⟦Print(root->left)⟧;
    cout<<","<<root->val<<",";
    ⟦Print(root->right)⟧;
    cout<<")"; }
  else { cout<<"n"; }
}`,
  felder: [['ops', 'Ablauf (Zahl = Insert, ?Zahl = Contains)', '6 3 8 1 7 9 ?7 ?4']],
  driver: ops('searchtree1', 't', '', o => o[0] === '?' ? `if (t.Contains(${o.slice(1) | 0})) cout<<"ja"<<endl; else cout<<"nein"<<endl;` : `t.Insert(${o | 0}); t.Print();`),
  tests: ['45 23 57 12', '1 2 3 4 ?4 ?5', '5 5 3 ?3', '9 4 7 5 ?5 ?6', '?1 2 ?2'].map(ops => ({ ops })),
  fix: 'Ohne Destruktor und DeleteTree (V11 S. 4), damit es übersichtlich bleibt. DeleteValue lässt die Folie als Übung offen (V11 S. 15 und Blatt 7), deshalb fehlt es hier auch.',
  klausur: 'WS 25/26: Baum aus Post- und Inorder zeichnen. WS 24/25: Suchbaum aus der Postorder aufstellen.',
  idee: 'An welcher Stelle hört die Suche auf, wenn der Wert fehlt? Was hat das mit dem Einfügen zu tun?',
  konzept: 'Kleiner oder gleich geht nach links, größer nach rechts. Eingefügt wird immer dort, wo der Suchweg auf NULL trifft. Print läuft Inorder: links, Knoten, rechts, und gibt darum sortiert aus.',
  pseudo: ['Insert: Knoten anlegen; leerer Baum: Wurzel, sonst rekursiv absteigen', '  Wert ≤ Knoten: links einhängen oder links weiter; sonst rechts', 'Contains: von der Wurzel absteigen, bis gefunden oder NULL', 'Print: links ausgeben, Knoten, rechts'],
});
A.push({
  id: 'avl-baum', name: 'AVL-Baum mit Rotationen', vl: 12, src: [[12, 15], [12, 23], [12, 24], [12, 25], [12, 26], [12, 27]], view: 'tree', zeit: 'Rotation Θ(1), Einfügen Θ(log n)', quiet: ['Print', 'Max', 'GetHeight', 'UpdateHeight'],
  given: `typedef int object;
class avlelem1 { public: int height; object val;
                 avlelem1 *left, *right; };
class avltree1 {
  private: avlelem1 *root;
           int Max(int a, int b);
           int GetHeight(avlelem1 *elem);
           void UpdateHeight(avlelem1 *elem);
           void Insert(avlelem1* &elem,object o);
           void CheckRotationRight(avlelem1* &elem);
           void CheckRotationLeft(avlelem1* &elem);
           void Print(avlelem1 *curr);
           void RotateLeft(avlelem1* &a);
           void DoubleRotationLeft(avlelem1* &a);
           void RotateRight(avlelem1* &a);
           void DoubleRotationRight(avlelem1* &a);
  public:  avltree1();
           void Insert(object o);
           void Print(); };
avltree1::avltree1() {
  root=NULL; }
int avltree1::Max(int a, int b) {
  if (a<b) return b; else return a; }
void avltree1::Print() { Print(root); cout<<endl; }
void avltree1::Print(avlelem1 *curr) {
  if (curr!=NULL) { cout<<"("; Print(curr->left); cout<<","<<curr->val<<","; Print(curr->right); cout<<")"; }
  else { cout<<"n"; }
}
void avltree1::Insert(object o)
{
  Insert(root,o);
}`,
  code: `int avltree1::GetHeight(avlelem1 *elem) {
  if (elem==NULL) return ⟦-1⟧;
  else return elem->height; }

void avltree1::UpdateHeight(avlelem1 *elem) {
  elem->height = ⟦1+⟧ Max(GetHeight(elem->left),
                          GetHeight(elem->right)); }

void avltree1::RotateLeft(avlelem1* &a) {
  avlelem1 *b=⟦a->right⟧;                 //@ {b->val} wird die neue Wurzel dieses Teilbaums.
  a->right=⟦b->left⟧; b->left=⟦a⟧; a=⟦b⟧; //@ Der mittlere Teilbaum wechselt die Seite, dann rückt b nach oben.
  UpdateHeight(a->left); UpdateHeight(a); }

void avltree1::RotateRight(avlelem1* &a) {
  avlelem1 *b=⟦a->left⟧;                  //@ {b->val} wird die neue Wurzel dieses Teilbaums.
  a->left=⟦b->right⟧; b->right=⟦a⟧; a=⟦b⟧; //@ Der mittlere Teilbaum wechselt die Seite, dann rückt b nach oben.
  UpdateHeight(a->right); UpdateHeight(a); }

void avltree1::DoubleRotationLeft(avlelem1* &a)
{
  ⟦RotateRight(a->right)⟧;
  ⟦RotateLeft(a)⟧;
}

void avltree1::DoubleRotationRight(avlelem1* &a)
{
  ⟦RotateLeft(a->left)⟧;
  ⟦RotateRight(a)⟧;
}

void avltree1::CheckRotationRight(avlelem1* &elem) {
  if (elem!=NULL)
  {
    if (elem->left!=NULL)
    {
      if (⟦GetHeight(elem->left)-GetHeight(elem->right)==2⟧) //@ Knoten {elem->val}: links ist um 2 höher, also rotieren.|Knoten {elem->val} ist noch im Gleichgewicht.
      {
        if (GetHeight(elem->left->right) >
            GetHeight(elem->left->left))  //@ Der innere Teilbaum ist zu hoch: Doppelrotation.|Der äußere Teilbaum ist zu hoch: einfache Rechtsrotation.
        { ⟦DoubleRotationRight(elem)⟧; }
        else ⟦RotateRight(elem)⟧;
      } else UpdateHeight(elem);
    } else UpdateHeight(elem);
  }
}

void avltree1::CheckRotationLeft(avlelem1* &elem) {
  if (elem!=NULL)
  {
    if (elem->right!=NULL)
    {
      if (⟦GetHeight(elem->right)-GetHeight(elem->left)==2⟧) //@ Knoten {elem->val}: rechts ist um 2 höher, also rotieren.|Knoten {elem->val} ist noch im Gleichgewicht.
      {
        if (GetHeight(elem->right->left)>
            GetHeight(elem->right->right)) //@ Der innere Teilbaum ist zu hoch: Doppelrotation.|Der äußere Teilbaum ist zu hoch: einfache Linksrotation.
        { ⟦DoubleRotationLeft(elem)⟧; }
        else ⟦RotateLeft(elem)⟧;
      } else UpdateHeight(elem);
    } else UpdateHeight(elem);
  }
}

void avltree1::Insert(avlelem1* &elem,object o) {
  if (elem==NULL) {                       //@ Einfügestelle gefunden.|Weiter absteigen.
    elem=new avlelem1;
    elem->height=⟦0⟧; elem->val=o;
    elem->left=NULL;
    elem->right=NULL;
  } else {
    if (o <= elem->val) {                 //@ {o} ≤ {elem->val}: nach links.|{o} > {elem->val}: nach rechts.
      Insert(elem->left,o);
      ⟦CheckRotationRight(elem)⟧; }       //@ Rückweg: Knoten {elem->val} ist geprüft.
    else {
      Insert(elem->right,o);
      ⟦CheckRotationLeft(elem)⟧; } }      //@ Rückweg: Knoten {elem->val} ist geprüft.
}`,
  felder: [['ops', 'Werte einfügen', '7 12 15 18 23 27 34']],
  driver: ops('avltree1', 't', '', o => `t.Insert(${o | 0}); t.Print();`),
  tests: ['1 2 3', '3 2 1', '3 1 2', '1 3 2', '50 30 70 20 40 60 80 10 25 45', '7 6 5 4 3 2 1'].map(ops => ({ ops })),
  fix: 'Print steht für den AVL-Baum nicht auf den Folien; ich habe es vom Suchbaum (V11) übernommen. Löschen ist dort als Übungsaufgabe offen gelassen (V12 S. 29) und fehlt deshalb.',
  klausur: 'In vier der fünf Protokolle: Wert einfügen oder löschen und rotieren. WS 24/25: 25 und 23 einfügen mit Doppelrotation. Der Name der Rotation richtet sich nach der Richtung, in die gedreht wird.',
  idee: 'Links ist zu hoch. In welche Richtung musst du drehen? Und was, wenn der innere Enkel schuld ist?',
  konzept: 'Nach dem Einfügen jeden Knoten auf dem Rückweg prüfen. Außen zu hoch: einfache Rotation. Innen zu hoch: erst das Kind drehen, dann den Knoten selbst. NULL hat Höhe −1.',
  pseudo: ['RotateLeft(a): b = rechter Nachfolger von a', '  linker Teilbaum von b wird rechter von a', '  a wird linker Nachfolger von b, b nimmt den Platz von a ein', '  Höhen von unten nach oben aktualisieren', 'Insert: absteigen, anlegen, auf dem Rückweg CheckRotation'],
});

/* ---------------- Vorlesung 17: Textsuche ---------------- */
const text = f => i => `int main() { char T[]="${clean(i.t)}"; char M[]="${clean(i.m)}"; int ergebnis = ${f}(T,${clean(i.t).length},M,${clean(i.m).length}); }`;
const clean = s => String(s).toUpperCase().replace(/[^A-Z ,]/g, '');
const tT = [{ t: 'ANANAS', m: 'ANA' }, { t: 'ENDE GUT, ALLES GUT', m: 'GUT' }, { t: 'AAAA', m: 'AA' }, { t: 'BAAA', m: 'CAA' }, { t: 'ABC', m: 'XYZ' }, { t: 'WAS IST DAS, WAS', m: 'WAS' }];
A.push({
  id: 'naive-suche', name: 'Naive Textsuche', vl: 17, src: [[17, 5], [17, 6]], view: 'text', off: 'i', zeit: 'Best und Average Case Θ(n), Worst Case Θ(n·m)',
  code: `int NaiveSearch(char Text[],int n, char Muster[],int m)
{
  int count = 0;
  for (int i = 0; i <= ⟦n - m⟧; i++)
  {
    bool match = true;
    for (int j = 0; j < m; j++)
    {
      if (⟦Text[i+j] != Muster[j]⟧) { match = ⟦false⟧; ⟦break⟧; } //@ „{Text[i+j]}“ passt nicht zu „{Muster[j]}“: abbrechen, eins weiter.|„{Text[i+j]}“ passt.
    }
    if (match) count++;   //@ Alle Zeichen passen: Treffer Nummer {count+1}.|Kein Treffer an Position {i}.
  }
  return count;
}`,
  felder: [['t', 'Text', 'EIN KEIM IST KEIN KEKS'], ['m', 'Muster', 'KEIN']], driver: text('NaiveSearch'), tests: tT,
  idee: 'Bis zu welcher Position kann das Muster höchstens anfangen?',
  konzept: 'Muster an jede Position legen und von links nach rechts vergleichen. Beim ersten falschen Zeichen abbrechen und um 1 weiterschieben.',
  pseudo: ['Für jede Position i von 0 bis n−m', '  Für jedes Zeichen j des Musters', '    ungleich: kein Treffer, abbrechen', '  falls alles passt: zählen'],
});
A.push({
  id: 'boyer-moore', name: 'Boyer-Moore', vl: 17, src: [[17, 7], [17, 9], [17, 10]], view: 'text', off: 'i-j', ptr2: { shift: '' }, quiet: ['GetIndex'], zeit: 'Best und Average Case Θ(n/m), Worst Case Θ(n·m), dazu Θ(|Σ| + m) für die shift-Tabelle', hideArr: ['shift'],
  given: `int GetIndex(char a) {
  if (a == ' ') return 26;
  if (a == ',') return 27;
  return ((int)a - 65); }`,
  code: `int BoyerMooreSearch(char Text[],int n, char Muster[],int m) {
  int i, j, sizeOfAlphabet=28, *shift=new int[sizeOfAlphabet];

  for (i=0; i<sizeOfAlphabet; i++) shift[i]=⟦m⟧;
  for (i=0; i<m; i++) shift[GetIndex(Muster[i])]=⟦m-i-1⟧; //@ Shift von „{Muster[i]}“ ist {m-i-1}.

  int count=0;
  j = i = ⟦m-1⟧;                    //@ Verglichen wird ab dem letzten Zeichen des Musters.
  while (i<n) {
    if (⟦Text[i]==Muster[j]⟧)       //@ „{Text[i]}“ passt, weiter nach links.|„{Text[i]}“ passt nicht zu „{Muster[j]}“. Shift von „{Text[i]}“ ist {shift[GetIndex(Text[i])]}.
    { if (j==0) { count++; i+=⟦m⟧; j=m-1; } else { i--; j--; } //@ Das ganze Muster passt: Treffer.|
    }
    else
    { if (⟦m-j > shift[GetIndex(Text[i])]⟧)      //@ m−j = {m-j} ist größer als der Shift, sonst ginge es rückwärts.|Der Shift ist groß genug.
      { i=i+⟦m-j⟧; } else { i=i+shift[GetIndex(Text[i])];}
      j=m-1;
    }
  }
  return count;
}`,
  felder: [['t', 'Text', 'EIN MUSTER P WIRD IN KEINEM TEXT GESUCHT, KEIN'], ['m', 'Muster', 'KEIN']], driver: text('BoyerMooreSearch'), tests: tT,
  fix: 'Die Folie ruft getIndex auf, definiert aber GetIndex. C++ unterscheidet das, darum steht hier überall GetIndex. Nach einem Treffer springt i um m weiter: Das Muster rückt nur um 1, überlappende Treffer werden also gefunden.',
  klausur: 'Von dir auf der Folie als Klausurfrage markiert: ein Muster angeben, bei dem m−j > shift eintritt (probier Text BAAA, Muster CAA). SoSe 26 nutzt statt shift die Tabelle last[c] und verschiebt um max(1, j − last[c]).',
  idee: 'Das Textzeichen kommt im Muster gar nicht vor. Wie weit darfst du dann schieben?',
  konzept: 'Vergleiche das Muster von rechts nach links. shift(c) ist der Abstand des rechtesten c zum Musterende, oder m, wenn c fehlt. Würde der Shift das Muster nicht vorwärts bringen, nimm m−j.',
  pseudo: ['shift: überall m, dann für jedes Musterzeichen m−i−1', 'i und j auf das Ende des Musters', 'Solange i < n', '  gleich: ganzes Muster erkannt? zählen, sonst i und j nach links', '  ungleich: i um max(m−j, shift) weiter, j wieder ans Musterende'],
});

const strip = c => c.replace(/\s*\/\/[@#].*$/gm, '').replace(/[⟦⟧]/g, '');
const fertig = root.fertig = a => {
  a.given = a.given || ''; a.end = a.end || '';
  const full = (a.given ? a.given + '\n\n' : '') + a.code + (a.end ? '\n' + a.end : ''), lines = full.split('\n');
  a.full = strip(full); a.givenLines = a.given ? a.given.split('\n').length + 1 : 0;
  a.notes = {}; a.rows = {};
  lines.forEach((l, i) => { const m = l.match(/\/\/@\s*(.*?)\s*(\/\/#)?$/); if (m) a.notes[i + 1] = m[1]; if (/\/\/#/.test(l)) a.rows[i + 1] = 1; });
  a.codeLines = lines.length;
  a.gapCode = a.code.replace(/\s*\/\/[@#].*$/gm, '');
  a.start = Object.fromEntries(a.felder.map(f => [f[0], f[2]]));
  a.art = a.art || 'code'; a.lang = a.lang || 'cpp';
};
A.forEach(fertig);
root.ALGOS = A;
})(typeof window === 'undefined' ? globalThis : window);
