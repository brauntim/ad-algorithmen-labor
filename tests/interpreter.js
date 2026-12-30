/* Prüft den Interpreter an kleinen Programmen: Matrizen, Marken, gezählte Vergleiche und verständliche Fehlermeldungen. */
const { pruefe, gleich } = require('./hilfe');
const cpp = (rumpf, davor = '', mehr = {}) => Cpp.run(`${davor}\nint main() { ${rumpf} return 0; }`, mehr);
const java = (rumpf, davor = '', mehr = {}) => Cpp.run(`${davor}\nstatic void main(String[] args) { ${rumpf} }`, { lang: 'java', ...mehr });
const wert = (name, r, feld, soll) => gleich(name, r.error ? r.error.msg : r.result[feld], soll);
const meldet = (name, r, muster) => pruefe(name, !!r.error && muster.test(r.error.msg), r.error ? r.error.msg : 'keine Meldung');

/* Matrizen in C++ */
wert('C++: feste Matrix, Rest ist 0', cpp('int a[3][4] = {{1,2},{5}}; int s = a[1][0]*10 + a[2][3];'), 's', '50');
wert('C++: Matrix als Parameter', cpp('int a[2][3] = {{1,2,3},{4,5,6}}; int s = f(a, 2);', 'int f(int a[][3], int m) { return a[m-1][2]; }'), 's', '6');
wert('C++: Zeiger auf Zeilen', cpp('int z0[3]={1,2,3}; int z1[3]={4,5,6}; int *a[2]={z0,z1}; int s = f(a, 2);', 'int f(int **a, int m) { return a[m-1][2]; }'), 's', '6');
meldet('C++: feste Matrix passt nicht zu int **', cpp('int a[2][3] = {{1,2,3},{4,5,6}}; int s = f(a, 2);', 'int f(int **a, int m) { return a[m-1][2]; }'), /passt in C\+\+ nicht zu int \*\*/);
meldet('C++: int a[][] geht nicht', cpp('int s = 0;', 'int f(int a[][], int m) { return a[m-1][2]; }'), /nur die erste Klammer leer/);
meldet('C++: new int[2][3] erklärt den richtigen Weg', cpp('int **a = new int[2][3];'), /erst die Zeilen/);

/* Matrizen in Java */
wert('Java: Matrix aus Liste', java('int[][] a = {{1,2,3},{4,5,6}}; int s = a[1][2]*100 + a.length*10 + a[0].length;'), 's', '623');
wert('Java: new int[2][3] ist mit 0 gefüllt', java('int[][] a = new int[2][3]; a[1][2] = 7;'), 'a', [['0', '0', '0'], ['0', '0', '7']]);
wert('Java: Zeilen verschieden lang', java('int a[][] = new int[2][]; a[0] = new int[4]; int k = a[0].length;'), 'k', '4');
meldet('Java: Typ passt nicht', java('int[] a = new int[2][3];'), /erwartet int\[\], bekommen int\[\]\[\]/);
meldet('Java: Index außerhalb', java('int[][] a = {{1,2},{3,4}}; int z = a[1][2];'), /ArrayIndexOutOfBoundsException/);

/* Marken: Kopien nehmen den Startplatz mit, gerechnete Werte nicht */
gleich('Marke wandert beim Dreieckstausch', java('int[] a = {3,1,2}; int h = a[0]; a[0] = a[1]; a[1] = h;').marken.a, [1, 0, 2]);
gleich('Marke wandert bei swap', cpp('int a[3] = {3,1,2}; swap(a[0], a[2]);').marken.a, [2, 1, 0]);
gleich('Gerechneter Wert verliert die Marke', JSON.stringify(cpp('int a[2] = {3,1}; a[1] = a[0] + 1;').marken.a), '[0,null]');

/* Vergleiche: nur mit Werten der Eingabe, nicht mit Hilfsfeldern */
const zaehl = 'int a[2] = {1,2}; int shift[2] = {5,6}; int n = 0; if (a[0] < a[1]) n++; if (shift[0] > 3) n++; if (n < 5) n++;';
gleich('Vergleiche mit Hilfsfeld', cpp(zaehl).cmp, 2);
gleich('Vergleiche ohne Hilfsfeld', cpp(zaehl, '', { hilfs: ['shift'] }).cmp, 1);

/* Meldungen, die beim Selbstcoden helfen sollen */
meldet('return vergessen', cpp('int x = f(1);', 'int f(int n) { n = n + 1; }'), /liefert keinen Wert\. Fehlt dort ein return/);
meldet('Endlosschleife', cpp('int i = 0; while (i < 1) { i = 0; }', '', { maxOps: 5000 }), /Endlosschleife/);
meldet('Variable ohne Wert', cpp('int x; int y = x + 1;'), /hat noch keinen Wert/);
