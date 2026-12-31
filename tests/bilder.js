/* Zeichnet jedes Bild jeder Lektion (ohne Browser, nur die Bildbeschreibung) und sucht nach Lücken: undefined, NaN, doppelte Namen, Dinge außerhalb der Bühne. */
const { pruefe, schritte } = require('./hilfe');
const KAPUTT = /undefined|NaN|\[object|Infinity/, BREITEN = [310, 760];

function fehlerIm(bild, breite) {
  const namen = new Set(), rand = Math.max(breite, bild.W || 0) + 1;
  if (!Number.isFinite(bild.H)) return 'Höhe fehlt';
  for (const d of bild.items) {
    if (namen.has(d.id)) return `„${d.id}“ kommt doppelt vor`;
    namen.add(d.id);
    if (KAPUTT.test([d.t, d.sub, d.c, d.z].join(' '))) return `Text oder Klasse in „${d.id}“: ${[d.t, d.sub, d.c, d.z]}`;
    const Z = d.k === 'line' ? [d.x, d.y, d.x2, d.y2] : [d.x, d.y];
    if (!Z.every(Number.isFinite)) return `Koordinaten von „${d.id}“: ${Z}`;
    if (d.k !== 'line' && (d.x < -1 || d.x > rand || d.y < -1 || d.y > bild.H + 1)) return `„${d.id}“ liegt außerhalb: ${Z} bei ${rand} × ${bild.H}`;
  }
  return '';
}

for (const a of ALGOS) for (const v of [a, a.java]) for (const eingabe of [v.start, v.tests[v.tests.length - 1]]) {
  if (v.id === 'avl-baum' && v.lang === 'java') continue;       // die Oberfläche zeigt hier die Bilder des C++-Laufs
  const r = schritte(v, eingabe);
  for (const fein of [false, true]) {
    const name = `${v.id} ${v.lang} ${fein ? 'Zeile für Zeile' : 'Ablauf'}`;
    let problem = r.error ? r.error.msg : '', bilder = [];
    if (!problem) bilder = Szenen.rahmen(v, r.steps, { fein, own: false, res: r.result.ergebnis, eingabe, satz: s => s.note || '' });
    if (!problem && !bilder.length) problem = 'keine Bilder';
    bilder.forEach((f, i) => {
      if (problem) return;
      if (KAPUTT.test(f.cap) || KAPUTT.test(f.phase || '')) problem = `Bild ${i}, Satz: ${f.cap}`;
      if (!fein && !f.cap) problem = `Bild ${i} hat keinen Satz`;
      if (f.bild) for (const w of BREITEN) { const p = fehlerIm(f.bild(w), w); if (p && !problem) problem = `Bild ${i} bei Breite ${w}: ${p}`; }
    });
    pruefe(name, !problem, problem);
  }
}

/* Quicksort, Zeile für Zeile: Ein leeres Teilfeld (f > l) leuchtet nicht, und nach der Rückkehr bleibt markiert, was endgültig steht */
for (const a of ALGOS.filter(x => (x.von || x.id) === 'quicksort')) for (const v of [a, a.java]) for (const eingabe of [v.start, ...v.tests]) {
  const r = schritte(v, eingabe), B = Szenen.rahmen(v, r.steps, { fein: true, own: false, eingabe, satz: () => '' }), wert = (s, n) => { const x = s.vars.find(q => q.n === n); return x && x.v !== '?' ? +x.v : undefined; };
  const soll = r.result.a.map(String); let problem = '';
  B.forEach((f, k) => {
    const s = r.steps[f.i], von = wert(s, 'f'), bis = wert(s, 'l'), S = f.bild(760).items.filter(d => d.k === 'bar').sort((p, q) => p.x - q.x);
    if (problem || von === undefined || bis === undefined) return;
    if (von > bis && S.some(d => !/aus|fertig/.test(d.c))) problem = `Bild ${k}: leeres Teilfeld leuchtet`;
    S.forEach((d, i) => { if (/fertig/.test(d.c) && String(d.t) !== soll[i]) problem = `Bild ${k}: Index ${i} ist zu früh als fertig markiert`; });
    if (k === B.length - 1 && S.some(d => !/fertig|zug/.test(d.c))) problem = 'Am Ende ist nicht alles fertig';
  });
  pruefe(`${v.id} ${v.lang} [${eingabe.a}]: leere Teilfelder und fertige Werte`, !problem, problem);
}

/* Schalter „Laufvariablen“: an zeigt beschriftete Pfeile, aus keinen, in beiden Ansichten und beiden Sprachen */
for (const a of ALGOS.filter(Szenen.mitLauf)) for (const v of [a, a.java]) for (const fein of v.view === 'text' ? [false] : [false, true]) {
  const r = schritte(v, v.start), B = Szenen.rahmen(v, r.steps, { fein, own: false, res: r.result.ergebnis, eingabe: v.start, satz: () => '' }), zahl = an => { Szenen.LAUF.an = an; const n = B.reduce((x, f) => x + f.bild(760).items.filter(d => /^zeiger-/.test(d.id)).length, 0); Szenen.LAUF.an = true; return n; };
  pruefe(`${v.id} ${v.lang} ${fein ? 'Zeile für Zeile' : 'Ablauf'}: Laufvariablen aus`, zahl(false) === 0, zahl(false)); pruefe(`${v.id} ${v.lang} ${fein ? 'Zeile für Zeile' : 'Ablauf'}: Laufvariablen an`, zahl(true) > 0, 'keine Pfeile');
}

/* Beim Umschalten verrutscht nichts: Alles außer den Pfeilen steht an derselben Stelle, die Bühne bleibt gleich groß */
for (const a of ALGOS.filter(Szenen.mitLauf)) for (const fein of [false, true]) for (const w of BREITEN) {
  const r = schritte(a, a.start), B = Szenen.rahmen(a, r.steps, { fein, own: false, res: r.result.ergebnis, eingabe: a.start, satz: () => '' }), bild = (f, an) => { Szenen.LAUF.an = an; const b = f.bild(w); Szenen.LAUF.an = true; return JSON.stringify([b.H, b.W, b.items.filter(d => !/^zeiger-/.test(d.id))]); };
  const k = B.findIndex(f => bild(f, true) !== bild(f, false)); pruefe(`${a.id} ${fein ? 'Zeile für Zeile' : 'Ablauf'} ${w}: Umschalten verschiebt nichts`, k < 0, `Bild ${k}`);
}
