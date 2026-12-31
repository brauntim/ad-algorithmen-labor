/* Gemeinsames für alle Prüfungen: lädt die Dateien der Seite in derselben Reihenfolge wie index.html (ohne app.js, das braucht einen Browser). */
const path = require('path');
const DATEIEN = ['engine', 'algos', 'algos-java', 'heap', 'varianten', 'graphs', 'graph-code', 'szenen', 'teilsummen', 'floyd', 'klausuren'];
DATEIEN.forEach(f => require(path.join(__dirname, '..', f + '.js')));

let pruefungen = 0, fehler = 0;
const text = x => typeof x === 'string' ? x : JSON.stringify(x);
/* ok: Bedingung, info: was im Fehlerfall ausgegeben wird */
const pruefe = (name, ok, info = '') => { pruefungen++; if (!ok) { fehler++; console.log('FEHLER', name, text(info).slice(0, 600)); } };
const gleich = (name, ist, soll) => pruefe(name, JSON.stringify(ist) === JSON.stringify(soll), `ist ${JSON.stringify(ist)}, soll ${JSON.stringify(soll)}`);
const stand = () => ({ pruefungen, fehler });

/* Eine Lektion laufen lassen, wahlweise mit allen Schritten */
const lauf = (a, eingabe, mehr = {}) => Cpp.run(a.full + '\n' + a.driver(eingabe), { lang: a.lang, quiet: a.quiet, hilfs: a.hideArr, ...mehr });
const schritte = (a, eingabe, mehr = {}) => lauf(a, eingabe, { trace: true, notes: a.notes, watch: 1, hide: a.codeLines + 1, ...mehr });
const zahlen = r => (r.result.a || []).map(Number);

/* Zufall mit festem Startwert, damit jeder Lauf dieselben Fälle prüft */
let keim = 2026;
const zufall = (von, bis) => { keim = (Math.imul(keim, 1103515245) + 12345) & 0x7fffffff; return von + (keim >> 8) % (bis - von + 1); };
const folge = (laenge, von, bis) => Array.from({ length: laenge }, () => zufall(von, bis));
/* Alle Folgen der Länge n aus den Werten w */
const alleFolgen = (n, w) => n ? alleFolgen(n - 1, w).flatMap(x => w.map(v => [...x, v])) : [[]];

module.exports = { pruefe, gleich, stand, lauf, schritte, zahlen, zufall, folge, alleFolgen };
