/* Java-Fassung der C++-Algorithmen. Keine andere Lösung, sondern der Folien-Code Zeile für Zeile übertragen.
   Marken wie in algos.js: ⟦…⟧ Lücke, //@ Erklärung, //# Tabellenzeile.
   given = vorgegebener Teil, end = vorgegebener Schluss (bei Klassen die letzte Klammer), jdiff = Unterschied zur Folie. */
(function (root) {
const SWAP = `static void swap(int[] a, int i, int j)
{
  int h=a[j];
  a[j]=a[i];
  a[i]=h;
}`;
const SWAPTXT = 'Java übergibt int-Werte als Kopie, ein swap(int &a, int &b) wie auf der Folie geht deshalb nicht. Hier bekommt swap das Feld und die beiden Indizes.';
const J = {
'ggt': { code: `static int ggT(int a, int b) {
  int r;
  do {
    r = ⟦a % b⟧;      //@ Rest der ganzzahligen Division: r = {r}.
    a = ⟦b⟧;          //@ a übernimmt den alten Wert von b: {a}.
    b = ⟦r⟧;          //@ b übernimmt den Rest: {b}.
  } while (⟦r != 0⟧); //@ r ist noch nicht 0, also noch eine Runde.|r ist 0: fertig.
  return a;           //@ Der ggT steht in a: {a}.
}`, jdiff: 'Außer dem Wort static ist alles gleich.' },

'maxteilsum1': { code: `static int MaxTeilsum1(int[] a, int n) {
  int i, j, k, sum, max = Integer.MIN_VALUE;
  for (i=0; i<n; i++) {
    for (j=⟦i⟧; j<n; j++) {
      sum=0;
      for (k=⟦i⟧; k<=⟦j⟧; k++) sum += ⟦a[k]⟧; //@ Summe von a[{i}] bis a[{k}] ist jetzt {sum}.
      if (⟦sum > max⟧) max = sum;  //@ {sum} ist neu das Maximum.|{sum} ist nicht größer als {max}.
    }
  }
  return max;
}`, jdiff: 'int[] a statt int a[] und Integer.MIN_VALUE statt int.MinValue. In Java kennt ein Feld seine Länge (a.length), in C++ muss n mitgegeben werden. Ich habe n behalten, damit die Funktion wie auf der Folie aussieht.' },

'maxteilsum2': { code: `static int MaxTeilsum2(int[] a, int n) {
  int i, j, sum, max = Integer.MIN_VALUE;
  for (i=0; i<n; i++) {
    ⟦sum=0⟧;
    for (j=⟦i⟧; j<n; j++) {
      sum += ⟦a[j]⟧;               //@ Nur den neuen Summanden addieren: Summe {sum}.
      if (⟦sum > max⟧) max = sum;  //@ {sum} ist neu das Maximum.|{sum} ist nicht größer als {max}.
    }
  }
  return max;
}`, jdiff: 'int[] a statt int a[] und Integer.MIN_VALUE statt int.MinValue. Der Rest ist gleich.' },

'maxteilsum3': { code: `static int MaxTeilsum3(int[] a, int n) {
  int i, s, max = Integer.MIN_VALUE, aktSum = ⟦0⟧;
  for (i=0; i<n; i++) {
    s = ⟦aktSum + a[i]⟧;               //@ Verlängern würde {s} ergeben.
    if (⟦s > a[i]⟧) aktSum = s;        //@ Verlängern lohnt sich: {s} statt {a[i]}.|Verlängern bringt nicht mehr ({s}), also neu anfangen mit {a[i]}.
    else aktSum = ⟦a[i]⟧;
    if (aktSum > max) max = aktSum;    //@ Neues globales Maximum: {aktSum}.|Das globale Maximum bleibt {max}.
  }
  return max;
}`, jdiff: 'int[] a statt int a[] und Integer.MIN_VALUE statt int.MinValue. Der Rest ist gleich.' },

'fib': { code: `static int fib(int n) {
  int i=2,result=1,f1=1,f2=1;
  while (⟦i<n⟧)          //@ i = {i} ist kleiner als n = {n}, weiter.|i = {i} ist nicht kleiner als n = {n}: fertig.
  {
    i=i+1;
    result=⟦f1+f2⟧;      //@ Die {i}. Fibonacci-Zahl ist {result}.
    f1 = ⟦f2⟧;           //@ f1 rückt auf: {f1}.
    f2 = ⟦result⟧;       //@ f2 rückt auf: {f2}.
  }
  return result;
}`, jdiff: 'Außer dem Wort static ist alles gleich.' },

'fib-rek': { code: `static int fib_rek(int n) {
  if (⟦n<3⟧) return 1;   //@ Trivialfall: n = {n}.|n = {n} ist zu groß, also zerlegen.
  else return ⟦fib_rek(n-1)⟧ + ⟦fib_rek(n-2)⟧; //@ Beide Teile sind berechnet.
}`, jdiff: 'Außer dem Wort static ist alles gleich.' },

'hanoi': { code: `static void hanoi(int n, String stab1, String stab2, String stab3)
{
  if (n==1)
    System.out.println(stab1+" "+stab2);   //@ Oberster Ring wandert.
  else
  {
    hanoi(⟦n-1⟧,⟦stab1⟧,⟦stab3⟧,⟦stab2⟧);
    System.out.println(stab1+" "+stab2);   //@ Der größte Ring dieser Ebene wandert.
    hanoi(⟦n-1⟧,⟦stab3⟧,⟦stab2⟧,⟦stab1⟧);
  }
}`, jdiff: 'String statt char stab1[] und System.out.println statt cout. Die Rekursion ist gleich.',
  fix: 'Auf der Folie steht an den zwei Stellen mit der Ausgabe nur der Kommentar „Bewege den obersten Ring von Stab 1 auf Stab 2“. Die Ausgabe (von, nach) habe ich ergänzt, damit man den Zug sieht.' },

'maxteilsum4': { code: `static int MaxTeilsum4(int[] a, int f, int l) {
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

    return Math.max(MaxTeilsum4(a,f,⟦f+newn-1⟧),
                    Math.max(MaxTeilsum4(a,⟦f+newn⟧,l),MaxBorderSum1+MaxBorderSum2));
  }
}`, jdiff: 'int[] a statt int a[] und Math.max statt max. Der Rest ist gleich.',
  fix: 'Auf der Folie werden i und currVal im selben Block zweimal mit int deklariert. Das lehnen C++ und Java ab, deshalb steht beim zweiten Mal hier nur eine Zuweisung.' },

'maxteilsum2d': { code: `public static int getMax(int a[][]) {
  int i, j, z;
  int s;               // Summe, wenn man verlängert
  int max = Integer.MIN_VALUE;
  int lokalSum = 0;

  for (j=0; j < a.length; j++) { // 1., dann 2., dann 3.
    int testArray[] = new int[⟦a[0].length⟧];      //@ Ein neues Band beginnt leer. Java füllt testArray mit Nullen.

    for (z = ⟦j⟧; z < a.length; z++) { // 1+2, 1+2+3.Zeile, 2+3 Zeile

      lokalSum = ⟦0⟧;              //@ MaxTeilSum3 fängt für das Band von Zeile {j} bis {z} vorne an.

      for (i = 0; i < a[j].length; i++) { // 1. Zeile fertig machen

        testArray[i]+=⟦a[z][i]⟧;                  //@ Nur Zeile {z} kommt dazu: Spalte {i} hat im Band jetzt die Summe {testArray[i]}.

        s = ⟦lokalSum + testArray[i]⟧;            //@ Verlängern würde {s} ergeben.
        if (⟦s > testArray[i]⟧) lokalSum = s;     //@ Verlängern lohnt sich: {s} statt {testArray[i]}.|Neu anfangen: {testArray[i]} statt {s}.
        else lokalSum = ⟦testArray[i]⟧;
        if (⟦lokalSum > max⟧) max = lokalSum;     //@ Neues Maximum: {lokalSum}.|Das Maximum bleibt {max}.

      }
    }
  }
  return max;
}`, driver: i => `static void main(String[] args) { int[][] a = {${i.a.map(z => '{' + z.join(',') + '}').join(',')}}; int ergebnis = getMax(a); }`,
  herkunft: 'eigene Lösung der Übungsaufgabe, nicht von der Folie',
  jdiff: 'Hier war Java zuerst da. In C++ kommen m und n als Parameter dazu, weil ein Feld dort seine Länge nicht kennt, und testArray wird von Hand mit 0 gefüllt und wieder freigegeben.',
  fix: 'Auf den Folien gibt es dazu keinen Code, die Aufgabe steht auf Übungsblatt 2. Diese Fassung ist eine eigene Lösung. a[j].length und a[0].length sind gleich, weil in einer Matrix alle Zeilen gleich lang sind.' },

'insertion-sort': { code: `static void InsertionSort(int[] a, int n)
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
}`, jdiff: 'int[] a statt int a[]. Das Feld wird wie in C++ direkt verändert, denn Java übergibt eine Referenz darauf.' },

'bubble-sort': { code: `static void BubbleSort(int[] a, int n)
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
}`, jdiff: 'int[] a statt int a[]. Der Rest ist gleich.' },

'selection-sort': { code: `static void SelectionSort(int[] a, int n)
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
}`, jdiff: 'int[] a statt int a[]. Der Rest ist gleich.' },

'quicksort': { given: SWAP, code: `static int PreparePartition(int[] a, int f, int l)
{
  // Pivot-Element
  int pivot = ⟦a[f]⟧, p = ⟦f-1⟧;
  for (int i = f; i <= l; i++)
  {
    if (⟦a[i] <= pivot⟧)      //@ {a[i]} ist höchstens so groß wie das Pivot {pivot}: gehört nach links.|{a[i]} ist größer als das Pivot {pivot}: bleibt rechts.
    {
      p++; swap(a,⟦i⟧,⟦p⟧);   //@ Bis Index p = {p} stehen nur Werte ≤ {pivot}.
    }
  }
  // Pivot an die
  // richtige Stelle
  swap(a,⟦f⟧,⟦p⟧);            //@ Das Pivot {pivot} kommt auf Index {p} und bleibt dort für immer. //#
  return ⟦p⟧;
}

static void Quicksort(int[] a, int f, int l)
{
  int part;
  if (⟦f<l⟧) {                //@ a[{f}..{l}] hat mindestens zwei Werte.|Höchstens ein Wert: nichts zu tun.
    part = PreparePartition(a,f,l);
    Quicksort(a,f,⟦part-1⟧);
    Quicksort(a,⟦part+1⟧,l);
  }
}`, jdiff: 'Auf der Folie kommt p über den Referenzparameter int &p zurück. Den gibt es in Java nicht, deshalb liefert PreparePartition p mit return. ' + SWAPTXT },

'merge-sort': { code: `static void Merge(int[] a, int f, int l, int m) {
  int i, n = l - f + 1;
  int a1f = f, a1l = ⟦m-1⟧;       //@ Linke Teilfolge: a[{a1f}..{a1l}].
  int a2f = ⟦m⟧, a2l = l;         //@ Rechte Teilfolge: a[{a2f}..{a2l}].
  int[] anew = new int[n];
  for (i = 0;i < n; i++)
  {   if (⟦a1f <= a1l⟧) {         //@ Links liegen noch Werte.|Links ist alles verbraucht (a1f > a1l).
        if (a2f <= a2l)           //@ Rechts liegen auch noch Werte, also vergleichen.|Rechts ist alles verbraucht (a2f > a2l).
        { if (⟦a[a1f] <= a[a2f]⟧) anew[i]=a[⟦a1f++⟧]; //@ {a[a1f]} ≤ {a[a2f]}: der linke Wert kommt zuerst (bei Gleichheit auch, daher stabil).|{a[a2f]} ist kleiner: der rechte Wert kommt zuerst.
          else anew[i]=a[⟦a2f++⟧]; }
        else anew[i]=a[a1f++]; }  //@ Rechts ist nichts mehr übrig, der Rest kommt von links.
      else anew[i]=a[a2f++]; }    //@ Links ist nichts mehr übrig, der Rest kommt von rechts.
  for (i=0;i<n;i++) a[⟦f+i⟧]=anew[i];
}

static void MergeSort(int[] a, int f, int l)
{ if (f<l) {                      //@ a[{f}..{l}] wird geteilt.|Ein einzelner Wert ist schon sortiert.
    int m = ⟦(f+l+1)/2⟧;          //@ Die rechte Hälfte beginnt bei m = {m}.
    MergeSort(a,f,⟦m-1⟧);
    MergeSort(a,⟦m⟧,l);
    Merge(a,f,l,m); }             //@ a[{f}..{l}] ist jetzt sortiert. //#
}`, jdiff: 'int[] anew = new int[n] statt int *anew = new int[n]. Das delete [] anew entfällt, weil Java nicht mehr benutzte Felder selbst wegräumt.' },

'heap-sort': { given: SWAP, code: `static void Heapify(int[] a, int f, int l, int root)
{
  int largest, left=⟦f+(root-f)*2+1⟧, right=⟦f+(root-f)*2+2⟧; //@ Knoten {root}: linker Nachfolger {left}, rechter Nachfolger {right}.
  if (⟦left<=l && a[left]>a[root]⟧) largest=left;  //@ Der linke Nachfolger ist größer.|Links gibt es nichts Größeres.
  else largest=root;
  if (⟦right<=l && a[right]>a[largest]⟧) largest=right; //@ Der rechte Nachfolger ist größer als der bisher größte Wert.|Rechts gibt es nichts Größeres.
  if (⟦largest!=root⟧) {                           //@ Die Heap-Eigenschaft ist verletzt: tauschen.|Heap-Eigenschaft erfüllt, fertig.
    swap(a,root,largest);                          //@ {a[root]} steigt auf, {a[largest]} sickert nach unten.
    Heapify(a,f,l,⟦largest⟧); }
}

static void BuildHeap(int[] a, int f, int l)
{
  int n=l-f+1;                //@ {n} Werte, der letzte auf Index {l}. Start bei f+(n-2)/2 = {f+(n-2)/2}, das ist ab zwei Werten der Vorgänger des letzten.
  for (int i=⟦f+(n-2)/2⟧;i>=f;i--) //@ Knoten {i} ist als Nächstes dran.|Alle Knoten sind durch: Das Feld ist jetzt ein Max-Heap.
    Heapify(a,f,l,i);         //#
}

static void HeapSort(int[] a, int f, int l)
{
  BuildHeap(a,f,l);           //@ Das Maximum steht jetzt vorne: {a[f]}.
  for (int i=l;i>f;i--)
  {
    swap(a,⟦f⟧,⟦i⟧);          //@ Das Maximum {a[i]} kommt an seine endgültige Stelle {i}.
    Heapify(a,f,⟦i-1⟧,f);     //@ Der Rest bis Index i−1 ist wieder ein Heap. //#
  }
}`, jdiff: SWAPTXT },

'count-sort': { code: `static void CountSort(int[] a, int n, int k)
{
  int i,j=1;
  int[] bin=new int[⟦k+1⟧];

  for (i=1;i<=k;i++) bin[i]=0;
  for (i=0;i<n;i++) ⟦bin[a[i]]++⟧;  //@ {a[i]} kommt jetzt {bin[a[i]]}-mal vor.
  for (i=0;i<n;i++)
  {
    while (⟦bin[j]==0⟧) j++;        //@ Wert {j} kommt nicht (mehr) vor, weiter.|Wert {j} ist noch da.
    a[i]=⟦j⟧; ⟦bin[j]--⟧;           //@ {j} wird zurückgeschrieben. //#
  }
}`, jdiff: 'int[] bin steht in einer eigenen Zeile statt als *bin zwischen den int-Variablen, und das delete entfällt. Java füllt neue int-Felder schon mit 0. Die Schleife mit bin[i]=0 wäre also nicht nötig, in C++ aber schon.' },

'map-sort': { code: `static void MapSort(int[] a, int n, double c) {
  int newn=(int)((double)n*c), i, j=0;
  int[] bin=new int[newn];
  int max=Integer.MIN_VALUE, min=Integer.MAX_VALUE;

  for (i=0;i<newn;i++) bin[i]=⟦-1⟧;
  for (i=0;i<n;i++) { if (a[i]<min) min=a[i];
                      if (a[i]>max) max=a[i]; }
  double dist=⟦(double)(max-min)/(double)(newn-1)⟧;   //@ Mittlerer Abstand der Werte: {dist}.
  for (i=0;i<n;i++) {
    int t=⟦(int)((double)(a[i]-min)/dist)⟧, insert=a[i], left=0, h; //@ {insert} gehört ungefähr auf Position {t}.
    if (bin[t]!=-1 && insert<=bin[t]) left=1;         //@ Besetzt, und {insert} ist nicht größer: nach links ausweichen.|Kein Ausweichen nach links nötig.

    while (⟦bin[t]!=-1⟧) {                            //@ Position {t} ist besetzt.|Position {t} ist frei.
      if (left == 1) { if (insert>bin[t]) { h=bin[t]; bin[t]=insert; insert=h; }
        if (t>0) t--; else left=0; }
      else { if (insert<=bin[t]) { h=bin[t]; bin[t]=insert; insert=h; }
        if (t<newn-1) t++; else left=1; } }
    bin[t]=⟦insert⟧; }                                //@ {insert} steht jetzt auf Position {t}. //#
  for (i=0;i<newn;i++) if (⟦bin[i]!=-1⟧) a[j++]=bin[i];
}`, given: '', jdiff: 'swap(bin[t],insert) tauscht ein Feldelement mit einer lokalen Variable. Das kann eine Java-Methode nicht, deshalb steht der Tausch über h direkt da. MIN_INT heißt Integer.MIN_VALUE, und das delete entfällt.' },

'stapel': { given: `class stack1 {
  private int[] o;  // Feld mit den Werten
  private int size; // Groesse des Stapels
  private int tp;   // Oberstes Element
`, code: `  public stack1(int n) {
    size=n;
    tp=⟦-1⟧;                            //@ Leerer Stapel: tp steht auf −1.
    o=new int[size]; }

  public void push(int o) {
    if (!IsFull()) this.o[⟦++tp⟧]=o; }  //@ Erst tp erhöhen, dann ablegen: Index {tp}.

  public int pop() {
    if (!IsEmpty()) return(o[⟦tp--⟧]);  //@ Erst lesen, dann tp verringern.
    throw new RuntimeException("Stapel ist leer");
  }

  public int top() {
    if (!IsEmpty()) return(o[⟦tp⟧]);
    throw new RuntimeException("Stapel ist leer");
  }

  public boolean IsEmpty() {
    return (tp > -1 ? ⟦false⟧ : ⟦true⟧); }

  public boolean IsFull() {
    return (⟦tp >= size-1⟧ ? true : false);
  }`, end: '}', fix: 'Die else-Zweige („… Fehlerbehandlung …“) lässt die Folie offen. Java verlangt aber, dass pop und top immer etwas zurückgeben oder eine Ausnahme werfen. Das throw ist deshalb von mir.',
  jdiff: 'Die Methoden stehen in Java direkt in der Klasse, nicht als stack1::push(…) darunter. Kein Destruktor, this.o statt this->o, boolean statt bool. Statt „object“ steht hier int, denn die Folie legt object mit typedef als int fest.' },

'schlange': { given: `class queue1
{
  private int[] o;
  private int size, first, last;
  private boolean empty, full;

  public boolean IsEmpty()
  { return empty; }
  public boolean IsFull()
  { return full; }
`, code: `  public queue1(int n) {
    size=n; first=last=0;
    empty=⟦true⟧; full=⟦false⟧;
    o=new int[size]; }

  public void enqueue(int o) {
    if (!IsFull()) {
      empty=false; this.o[⟦last⟧]=o;
      last=⟦(last+1)%size⟧;               //@ last rückt weiter auf {last}, am Ende wieder auf 0 (Ring).
      if (⟦first==last⟧) full=true; } }   //@ last hat first eingeholt: voll.|Es ist noch Platz.

  public int dequeue()
  { if (!IsEmpty()) { full=false;
      int ret=⟦o[first]⟧;                 //@ Vorne steht {ret}.
      first=⟦(first+1)%size⟧;             //@ first rückt weiter auf {first}.
      if (first==last) ⟦empty=true⟧;      //@ first hat last eingeholt: leer.|Es sind noch Werte da.
      return ret; }
    throw new RuntimeException("Schlange ist leer");
  }

  public int first_objekt() {
    if (!IsEmpty()) return o[first];
    throw new RuntimeException("Schlange ist leer");
  }`, end: '}', fix: 'Die Fehlerbehandlung im else-Zweig lässt die Folie offen. Java verlangt dort aber ein return oder eine Ausnahme, das throw ist deshalb von mir.',
  jdiff: 'Die Methoden stehen direkt in der Klasse. Kein Destruktor, this.o statt this->o, boolean statt bool, int statt object.' },

'liste': { given: `class element1
{
  public int val;
  public element1 next;
}
class list1
{
  private element1 head; // Referenz auf den Anfang
  private element1 tail; // Referenz auf das Ende

  public list1() {
    head=null; tail=null; }
`, code: `  public void Append(int o) {
    element1 elem=new element1();
    elem.val=o;
    elem.next=⟦null⟧;

    if (⟦tail==null⟧) { head=⟦elem⟧; tail=elem; } //@ Die Liste war leer: head und tail zeigen beide auf das neue Element.|Es gibt schon ein letztes Element.
    else { ⟦tail.next⟧=elem; tail=⟦elem⟧; }       //@ Hinten anhängen, tail zieht um.
  }

  public void Print()
  { element1 curr=head;
    while (curr!=null) {
      System.out.print(curr.val+" ");
      curr=⟦curr.next⟧; }
    System.out.println();
  }

  public void DeleteValue(int o) {
    element1 curr=head, prev=null;
    while (curr!=null) {
      if (⟦curr.val==o⟧) {                        //@ Treffer: {curr.val} wird ausgehängt.|{curr.val} bleibt, weiter.
        if (prev==null) head=⟦curr.next⟧;         //@ Es ist das erste Element: head zieht um.|Der Vorgänger überbrückt die Lücke.
        else ⟦prev.next⟧=curr.next;
        if (curr==tail) tail=⟦prev⟧;              //@ Es war auch das letzte: tail zieht um.|Es war nicht das letzte.
        curr=curr.next; }
      else {
        prev=curr; curr=curr.next; } } }`, end: '}',
  jdiff: 'Aus dem Zeiger element1 *next wird die Referenz element1 next, aus -> ein Punkt, aus NULL null. Destruktor, DeleteList und die Hilfsvariable h für delete entfallen: Ein ausgehängtes Element räumt Java selbst weg.' },

'suchbaum': { given: `class tree_element1 {
  public int val;             // Wert des Knotens
  public tree_element1 left;  // linker NF
  public tree_element1 right; // rechter NF
}
class searchtree1 {
  private tree_element1 root; // Wurzel des Baums

  public searchtree1()
  {
    root=null;
  }
`, code: `  public void Insert(int o) {
    tree_element1 elem=new tree_element1();
    elem.val=o; elem.left=⟦null⟧; elem.right=⟦null⟧;
    if (⟦root==null⟧) root=elem;               //@ Der Baum ist leer: das neue Element wird die Wurzel.|Der Baum ist nicht leer: Einfügestelle suchen.
    else Insert(root,elem);
  }

  private void Insert(tree_element1 currRoot,
                      tree_element1 elem) {
    if (⟦elem.val <= currRoot.val⟧) {          //@ {elem.val} ≤ {currRoot.val}: nach links.|{elem.val} > {currRoot.val}: nach rechts.
      if (currRoot.left==null) currRoot.left=⟦elem⟧;   //@ Links ist frei: einhängen.|Links geht es weiter.
      else Insert(⟦currRoot.left⟧,elem); }
    else {
      if (currRoot.right==null) currRoot.right=⟦elem⟧; //@ Rechts ist frei: einhängen.|Rechts geht es weiter.
      else Insert(⟦currRoot.right⟧,elem); } }

  public boolean Contains(int o) {
    tree_element1 curr=root;
    while (⟦curr!=null⟧) {
      if (curr.val==o) return true;            //@ Gefunden: {curr.val}.|{curr.val} ist nicht {o}.
      else {
        if (o<=curr.val) curr=⟦curr.left⟧;     //@ {o} kann nur links liegen.|{o} kann nur rechts liegen.
        else curr=⟦curr.right⟧;
      }
    }
    return false;                              //@ Unten angekommen: {o} ist nicht im Baum.
  }

  public void Print() {
    Print(root); System.out.println();
  }

  private void Print(tree_element1 root) {
    if (root!=null) {
      System.out.print("(");
      ⟦Print(root.left)⟧;
      System.out.print(","+root.val+",");
      ⟦Print(root.right)⟧;
      System.out.print(")"); }
    else { System.out.print("n"); }
  }`, end: '}', fix: 'DeleteValue lässt die Folie als Übung offen (V11 S. 15 und Blatt 7), deshalb fehlt es hier auch.',
  jdiff: 'Zeiger werden zu Referenzen: tree_element1 left statt *left, Punkt statt ->, null statt NULL. Destruktor und DeleteTree braucht Java nicht.' },

'avl-baum': { given: `class avlelem1 { public int height; public int val;
                 public avlelem1 left, right; }
class avltree1 {
  private avlelem1 root;

  public avltree1() {
    root=null; }
  private int Max(int a, int b) {
    if (a<b) return b; else return a; }
  public void Print() { Print(root); System.out.println(); }
  private void Print(avlelem1 curr) {
    if (curr!=null) { System.out.print("("); Print(curr.left); System.out.print(","+curr.val+","); Print(curr.right); System.out.print(")"); }
    else { System.out.print("n"); }
  }
  public void Insert(int o)
  {
    root=Insert(root,o);
  }
`, code: `  private int GetHeight(avlelem1 elem) {
    if (elem==null) return ⟦-1⟧;
    else return elem.height; }

  private void UpdateHeight(avlelem1 elem) {
    elem.height = ⟦1+⟧ Max(GetHeight(elem.left),
                           GetHeight(elem.right)); }

  private avlelem1 RotateLeft(avlelem1 a) {
    avlelem1 b=⟦a.right⟧;                 //@ {b.val} wird die neue Wurzel dieses Teilbaums.
    a.right=⟦b.left⟧; b.left=⟦a⟧; a=⟦b⟧;  //@ Der mittlere Teilbaum wechselt die Seite, a heißt jetzt der neue obere Knoten.
    UpdateHeight(a.left); UpdateHeight(a);
    return a; }                           //@ Wer rotiert hat, bekommt die neue Wurzel {a.val} zurück und hängt sie ein.

  private avlelem1 RotateRight(avlelem1 a) {
    avlelem1 b=⟦a.left⟧;                  //@ {b.val} wird die neue Wurzel dieses Teilbaums.
    a.left=⟦b.right⟧; b.right=⟦a⟧; a=⟦b⟧; //@ Der mittlere Teilbaum wechselt die Seite, a heißt jetzt der neue obere Knoten.
    UpdateHeight(a.right); UpdateHeight(a);
    return a; }                           //@ Wer rotiert hat, bekommt die neue Wurzel {a.val} zurück und hängt sie ein.

  private avlelem1 DoubleRotationLeft(avlelem1 a)
  {
    a.right=⟦RotateRight(a.right)⟧;
    return ⟦RotateLeft(a)⟧;
  }

  private avlelem1 DoubleRotationRight(avlelem1 a)
  {
    a.left=⟦RotateLeft(a.left)⟧;
    return ⟦RotateRight(a)⟧;
  }

  private avlelem1 CheckRotationRight(avlelem1 elem) {
    if (elem!=null)
    {
      if (elem.left!=null)
      {
        if (⟦GetHeight(elem.left)-GetHeight(elem.right)==2⟧) //@ Knoten {elem.val}: links ist um 2 höher, also rotieren.|Knoten {elem.val} ist noch im Gleichgewicht.
        {
          if (GetHeight(elem.left.right) >
              GetHeight(elem.left.left))  //@ Der innere Teilbaum ist zu hoch: Doppelrotation.|Der äußere Teilbaum ist zu hoch: einfache Rechtsrotation.
          { elem=⟦DoubleRotationRight(elem)⟧; }
          else elem=⟦RotateRight(elem)⟧;
        } else UpdateHeight(elem);
      } else UpdateHeight(elem);
    }
    return elem;
  }

  private avlelem1 CheckRotationLeft(avlelem1 elem) {
    if (elem!=null)
    {
      if (elem.right!=null)
      {
        if (⟦GetHeight(elem.right)-GetHeight(elem.left)==2⟧) //@ Knoten {elem.val}: rechts ist um 2 höher, also rotieren.|Knoten {elem.val} ist noch im Gleichgewicht.
        {
          if (GetHeight(elem.right.left)>
              GetHeight(elem.right.right)) //@ Der innere Teilbaum ist zu hoch: Doppelrotation.|Der äußere Teilbaum ist zu hoch: einfache Linksrotation.
          { elem=⟦DoubleRotationLeft(elem)⟧; }
          else elem=⟦RotateLeft(elem)⟧;
        } else UpdateHeight(elem);
      } else UpdateHeight(elem);
    }
    return elem;
  }

  private avlelem1 Insert(avlelem1 elem, int o) {
    if (elem==null) {                     //@ Einfügestelle gefunden.|Weiter absteigen.
      elem=new avlelem1();
      elem.height=⟦0⟧; elem.val=o;
      elem.left=null;
      elem.right=null;
    } else {
      if (o <= elem.val) {                //@ {o} ≤ {elem.val}: nach links.|{o} > {elem.val}: nach rechts.
        elem.left=Insert(elem.left,o);    //@ Der linke Teilbaum ist wieder eingehängt.
        elem=⟦CheckRotationRight(elem)⟧; } //@ Rückweg: Dieser Teilbaum ist geprüft, oben steht {elem.val}.
      else {
        elem.right=Insert(elem.right,o);  //@ Der rechte Teilbaum ist wieder eingehängt.
        elem=⟦CheckRotationLeft(elem)⟧; } } //@ Rückweg: Dieser Teilbaum ist geprüft, oben steht {elem.val}.
    return elem;
  }`, end: '}',
  jdiff: 'Der größte Unterschied im ganzen Labor: Die Folie übergibt den Zeiger selbst als Referenz (avlelem1* &elem), dadurch ändert eine Rotation den Baum sofort. Das kann Java nicht. Deshalb geben Insert, CheckRotation und die Rotationen den neuen oberen Knoten mit return zurück, und der Aufrufer hängt ihn ein (elem.left = Insert(elem.left, o)). Bis dahin zeigt die Bühne ihn als „noch nicht eingehängt“.' },

'naive-suche': { code: `static int NaiveSearch(char[] Text, int n, char[] Muster, int m)
{
  int count = 0;
  for (int i = 0; i <= ⟦n - m⟧; i++)
  {
    boolean match = true;
    for (int j = 0; j < m; j++)
    {
      if (⟦Text[i+j] != Muster[j]⟧) { match = ⟦false⟧; ⟦break⟧; } //@ „{Text[i+j]}“ passt nicht zu „{Muster[j]}“: abbrechen, eins weiter.|„{Text[i+j]}“ passt.
    }
    if (match) count++;   //@ Alle Zeichen passen: Treffer Nummer {count+1}.|Kein Treffer an Position {i}.
  }
  return count;
}`, jdiff: 'char[] Text statt char Text[] und boolean statt bool. Einen String machst du in Java mit toCharArray() zu so einem Feld.' },

'boyer-moore': { given: `static int GetIndex(char a) {
  if (a == ' ') return 26;
  if (a == ',') return 27;
  return ((int)a - 65); }`, code: `static int BoyerMooreSearch(char[] Text, int n, char[] Muster, int m) {
  int i, j, sizeOfAlphabet=28;
  int[] shift=new int[sizeOfAlphabet];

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
}`, jdiff: 'char[] Text statt char Text[]. int[] shift steht in einer eigenen Zeile, weil es in Java kein *shift zwischen den int-Variablen gibt.',
  fix: 'Die Folie ruft getIndex auf, definiert aber GetIndex. C++ und Java unterscheiden das, darum steht hier überall GetIndex. Nach einem Treffer springt i um m weiter: Das Muster rückt nur um 1, überlappende Treffer werden also gefunden.' },
};

// Der unsichtbare Startteil (Eingaben, Aufruf) aus der C++-Fassung
const treiber = s => s.replace('int main()', 'static void main(String[] args)')
  .replace(/int (\w+)\[\d+\]=/g, 'int[] $1 = ').replace(/char (\w+)\[\]=("[^"]*")/g, 'char[] $1 = $2.toCharArray()')
  .replace(/\{ (stack1|queue1|list1|searchtree1|avltree1) (\w+)(\(5\))?;/, (_, c, n, k) => `{ ${c} ${n} = new ${c}${k || '()'};`)
  .replace(/cout<<([^;<]+)<<" ";/g, 'System.out.print($1+" ");').replace(/cout<<("\w+")<<endl;/g, 'System.out.println($1);');
const wort = s => s && s.replace(/->/g, '.').replace(/\bNULL\b/g, 'null');

root.ALGOS.forEach(a => {
  const j = J[a.id]; if (!j) throw Error('Java fehlt: ' + a.id);
  const b = a.java = Object.create(a);
  Object.assign(b, { lang: 'java', given: '', end: '' }, j);
  ['idee', 'konzept'].forEach(k => b[k] = wort(a[k])); b.pseudo = a.pseudo.map(wort);
  if (!j.driver) b.driver = i => treiber(a.driver(i));
  root.fertig(b);
});
})(typeof window === 'undefined' ? globalThis : window);
