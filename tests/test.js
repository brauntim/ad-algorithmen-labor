/* Alle Prüfungen: node tests/test.js
   Es braucht nur Node.js, keine Pakete. */
const { stand } = require('./hilfe');
for (const [datei, was] of [['interpreter', 'Interpreter'], ['lektionen', 'Lektionen'], ['bilder', 'Bilder'], ['aufgaben', 'Aufgaben'], ['streng', 'Strenge Wertung'], ['hinweise', 'Hinweise'], ['wiederholung', 'Wiederholung']]) {
  const vor = stand(), t = Date.now(); require('./' + datei);
  const { pruefungen, fehler } = stand();
  console.log(`${was.padEnd(12)} ${String(pruefungen - vor.pruefungen).padStart(5)} Prüfungen, ${fehler - vor.fehler} Fehler (${((Date.now() - t) / 1000).toFixed(1)} s)`);
}
const { pruefungen, fehler } = stand();
console.log(`${pruefungen} Prüfungen, ${fehler} Fehler`); process.exit(fehler ? 1 : 0);
