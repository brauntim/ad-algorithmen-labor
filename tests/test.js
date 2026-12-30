/* Lässt jede Lektion mit eigenem Interpreter laufen: node tests/test.js
   Geprüft wird: kein Laufzeitfehler, C++ und Java liefern dasselbe, Sortierungen stimmen. */
const path = require('path');
for (const f of ['engine', 'algos', 'algos-java', 'heap', 'varianten', 'graphs', 'graph-code']) require(path.join(__dirname, '..', f + '.js'));
const aus = r => r.error ? 'FEHLER ' + JSON.stringify(r.error) : JSON.stringify([r.result.ergebnis, r.result.a, r.out]);
let laeufe = 0, fehler = 0;
const pruefe = (name, ok, info) => { laeufe++; if (!ok) { fehler++; console.log('FEHLER', name, info); } };
for (const a of ALGOS) [a.start, ...a.tests].forEach((t, i) => {
  const c = Cpp.run(a.full + '\n' + a.driver(t), { quiet: a.quiet }), j = Cpp.run(a.java.full + '\n' + a.java.driver(t), { lang: 'java', quiet: a.quiet });
  pruefe(`${a.id} ${i}: C++ gleich Java`, !c.error && !j.error && aus(c) === aus(j), aus(c) + ' <> ' + aus(j));
  if (/-sort|quicksort/.test(a.id) && t.a) {
    const ab = a.opt && a.opt.ab, soll = [...t.a].sort((x, y) => ab ? y - x : x - y);
    pruefe(`${a.id} ${i}: sortiert`, JSON.stringify((c.result.a || []).map(Number)) === JSON.stringify(soll), JSON.stringify(c.result.a));
  }
});
for (const g of GRAPHS) if (g.cppCode) g.cppCode.tests.forEach((t, i) => {
  const [c, j] = [g.cppCode, g.javaCode].map(v => Cpp.run(v.full + '\n' + v.driver(t), { lang: v.lang, quiet: v.quiet }));
  pruefe(`${g.id} ${i}: C++ gleich Java`, !c.error && !j.error && aus(c) === aus(j), aus(c) + ' <> ' + aus(j));
});
console.log(`${laeufe} Prüfungen, ${fehler} Fehler`); process.exit(fehler ? 1 : 0);
