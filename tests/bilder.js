/* Zeichnet jedes Bild jeder Lektion (ohne Browser, nur die Bildbeschreibung) und sucht nach Lücken: undefined, NaN, doppelte Namen, Dinge außerhalb der Bühne. */
const { pruefe, schritte, zufall } = require('./hilfe');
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
for (const a of ALGOS.filter(Szenen.mitLauf)) for (const v of [a, a.java]) for (const fein of [false, true]) {
  const r = schritte(v, v.start), B = Szenen.rahmen(v, r.steps, { fein, own: false, res: r.result.ergebnis, eingabe: v.start, satz: () => '' }), zahl = an => { Szenen.LAUF.an = an; const n = B.reduce((x, f) => x + f.bild(760).items.filter(d => /^zeiger-/.test(d.id)).length, 0); Szenen.LAUF.an = true; return n; };
  pruefe(`${v.id} ${v.lang} ${fein ? 'Zeile für Zeile' : 'Ablauf'}: Laufvariablen aus`, zahl(false) === 0, zahl(false)); pruefe(`${v.id} ${v.lang} ${fein ? 'Zeile für Zeile' : 'Ablauf'}: Laufvariablen an`, zahl(true) > 0, 'keine Pfeile');
}

/* Beim Umschalten verrutscht nichts: Alles außer den Pfeilen steht an derselben Stelle, die Bühne bleibt gleich groß */
for (const a of ALGOS.filter(Szenen.mitLauf)) for (const fein of [false, true]) for (const w of BREITEN) {
  const r = schritte(a, a.start), B = Szenen.rahmen(a, r.steps, { fein, own: false, res: r.result.ergebnis, eingabe: a.start, satz: () => '' }), bild = (f, an) => { Szenen.LAUF.an = an; const b = f.bild(w); Szenen.LAUF.an = true; return JSON.stringify([b.H, b.W, b.items.filter(d => !/^zeiger-/.test(d.id))]); };
  const k = B.findIndex(f => bild(f, true) !== bild(f, false)); pruefe(`${a.id} ${fein ? 'Zeile für Zeile' : 'Ablauf'} ${w}: Umschalten verschiebt nichts`, k < 0, `Bild ${k}`);
}

/* Stapel und Schlange gegen ein einfaches Modell: Inhalt, Zeiger, gerade Weggenommenes und die Leiste der Operationen */
for (const id of ['stapel', 'schlange']) { const b = ALGOS.find(a => a.id === id); for (const v of [b, b.java]) {
  const E = [v.start.ops, ...v.tests.map(t => t.ops)]; for (let q = 0; q < 40; q++) E.push(Array.from({ length: zufall(3, 16) }, () => zufall(0, 9) < 5 ? zufall(1, 99) : id === 'schlange' ? 'd' : zufall(0, 4) ? 'p' : 't').join(' '));
  for (const ops of E) {
    const r = schritte(v, { ops }), B = Szenen.rahmen(v, r.steps, { fein: false, own: false, res: r.result.ergebnis, eingabe: { ops }, satz: () => '' }), S = [], chips = []; let feld = [], first = 0, last = 0, problem = '';
    ops.split(' ').forEach(o => { const zahl = /\d/.test(o); let weg; if (!zahl && !feld.length) return; if (zahl) { if (feld.length < 5) { feld.push([id === 'stapel' ? feld.length : last, +o]); last = (last + 1) % 5; } chips.push('+' + o); } else if (o === 't') chips.push('top'); else { weg = id === 'stapel' ? feld.pop() : feld.shift(); first = (first + 1) % 5; chips.push('−' + weg[1]); } S.push({ feld: JSON.stringify([...feld].sort((p, q) => p[0] - q[0])), weg: weg ? String(weg[1]) : '', first, last, n: feld.length }); });
    if (B.length !== S.length + 2) problem = `${B.length - 2} Bilder, erwartet ${S.length}`;
    S.forEach((s, k) => { if (problem) return; const I = B[k + 1].bild(760).items, d = n => I.find(x => x.id === n), ist = JSON.stringify(I.filter(x => /^e\d/.test(x.id)).map(x => [+x.id.slice(1), +x.t]).sort((p, q) => p[0] - q[0])), w = I.find(x => /^weg/.test(x.id));
      if (ist !== s.feld) problem = `Bild ${k + 1}: ${ist}, soll ${s.feld}`; if ((w ? String(w.t) : '') !== s.weg) problem = `Bild ${k + 1}: weggenommen`; if (I.filter(x => /^op\d/.test(x.id)).map(x => x.t).join() !== chips.join()) problem = 'Leiste'; if (I.filter(x => /^op\d/.test(x.id) && x.c === 'fertig').map(x => x.id).join() !== 'op' + k) problem = 'laufende Operation';
      if (id === 'schlange' ? d('first').x !== d('i' + s.first).x || d('last').x !== d('i' + s.last).x || /voll|leer/.test(d('belegt').t) !== (s.first === s.last) || s.first === s.last && /voll/.test(d('belegt').t) !== (s.n === 5) : s.n && d('tp').y !== d('e' + (s.n - 1)).y) problem = `Bild ${k + 1}: Zeiger`; });
    pruefe(`${id} ${v.lang} [${ops}] Inhalt und Zeiger`, !problem, problem); const g = B.map(f => [310, 760].map(w => fehlerIm(f.bild(w), w)).find(Boolean)).find(Boolean); pruefe(`${id} ${v.lang} [${ops}] Bild`, !g, g);
  }
} }

/* Textsuche: Die Treppe zeigt jeden früheren Versuch genau einmal, an der richtigen Stelle und mit den wirklich verglichenen Zeichen */
for (const id of ['naive-suche', 'boyer-moore']) for (const a0 of ALGOS.filter(x => x.id === id)) for (const a of [a0, a0.java]) for (const eingabe of [a.start, ...a.tests]) {
  const r = schritte(a, eingabe), B = Szenen.rahmen(a, r.steps, { fein: false, own: false, res: r.result.ergebnis, eingabe, satz: () => '' }), T = eingabe.text || eingabe.Text || eingabe.t, M = eingabe.muster || eingabe.Muster || eingabe.m; if (!T || !M || !B.length) { pruefe(`${id} ${a.lang}: Eingabe für die Treppe lesbar`, false, JSON.stringify(eingabe)); continue; }
  const soll = [], n = T.length, m = M.length, letzte = c => { const k = M.lastIndexOf(c); return k < 0 ? m : m - 1 - k; };
  for (let o = 0; o + m <= n;) { const v = { o, gut: 0, daneben: 0 }; let j = id === 'boyer-moore' ? m - 1 : 0; for (; j >= 0 && j < m && T[o + j] === M[j]; j += id === 'boyer-moore' ? -1 : 1) v.gut++; if (j >= 0 && j < m) v.daneben = 1; soll.push(v); o += id === 'boyer-moore' && v.daneben ? Math.max(1, letzte(T[o + j]) - (m - 1 - j)) : 1; }
  const it = B[B.length - 1].bild(760).items, zeilen = {}; it.filter(d => /^alt\d/.test(d.id)).forEach(d => { const [z, j] = d.id.slice(3).split('-').map(Number); (zeilen[z] = zeilen[z] || [])[j] = d; });
  const x0 = it.find(d => d.id === 'T0'), z = n > 1 ? it.find(d => d.id === 'T1').x - x0.x : 1, ist = Object.keys(zeilen).map(k => ({ o: Math.round((zeilen[k][0].x - x0.x) / z), gut: zeilen[k].filter(d => /passt/.test(d.c)).length, daneben: zeilen[k].filter(d => /daneben/.test(d.c)).length }));
  pruefe(`${id} ${a.lang} „${T}“/„${M}“: Treppe`, JSON.stringify(ist) === JSON.stringify(soll.slice(-5)), JSON.stringify([ist, soll.slice(-5)]));
}

/* Sortieren: Die Balken zeigen in jedem Bild genau das, was in diesem Schritt wirklich im Feld a steht (Kopien stehen also doppelt da) */
for (const a0 of ALGOS.filter(x => ['insertion-sort', 'bubble-sort', 'selection-sort', 'quicksort', 'merge-sort'].includes(x.von || x.id))) for (const a of [a0, a0.java]) for (const fein of [false, true]) for (const eingabe of [a.start, ...a.tests]) {
  const r = schritte(a, eingabe), B = Szenen.rahmen(a, r.steps, { fein, own: false, res: r.result.ergebnis, eingabe, satz: s => s.note || '' }); let problem = '', doppelt = 0;
  B.forEach((f, k) => {
    const feld = r.steps[f.i] && r.steps[f.i].arrays.find(x => x.name === 'a'); if (problem || !f.bild || !feld) return;
    const S = f.bild(760).items.filter(d => d.k === 'bar' && !/hand/.test(d.c)), y = Math.min(...S.map(d => d.y)), ist = S.filter(d => d.y === y).sort((p, q) => p.x - q.x).map(d => String(d.t));
    if (JSON.stringify(ist) !== JSON.stringify(feld.a.map(String))) problem = `Bild ${k}: ${ist} statt ${feld.a}`; if (S.some(d => /alt/.test(d.c))) doppelt++;
  });
  if (!fein && /insertion|merge/.test(a.id) && !problem && eingabe.a.length > 2 && !doppelt) problem = 'keine alte Kopie markiert';
  pruefe(`${a.id} ${a.lang} ${fein ? 'Zeile für Zeile' : 'Ablauf'} [${eingabe.a}]: Balken = Feld`, !problem, problem);
}

/* Textsuche, Zeile für Zeile: Bei jedem Schritt mit i oder j im Feld steht der Pfeil auch genau dort */
for (const a of ALGOS.filter(x => x.id === 'naive-suche' || x.id === 'boyer-moore')) for (const v of [a, a.java]) for (const eingabe of [v.start, ...v.tests]) {
  const r = schritte(v, eingabe), B = Szenen.rahmen(v, r.steps, { fein: true, own: false, eingabe, satz: () => '' }), wert = (s, n) => { const x = s.vars.find(q => q.n === n); return x && /^-?\d+$/.test(x.v) ? +x.v : undefined; };
  let problem = '', bau = 0, pfeile = 0;
  B.forEach((f, k) => {
    const s = r.steps[f.i], i = wert(s, 'i'), j = wert(s, 'j'), feld = n => (s.arrays.find(x => x.name === n) || { a: [] }).a, I = f.bild(760).items, bei = id => I.find(d => d.id === id), pfeil = n => I.find(d => d.t && new RegExp(`(^|\\W)${n}($|\\W)`).test(d.t) && /ptr/.test(d.c)); if (problem) return;
    if (!I.length) problem = `Bild ${k} ist leer`; if (!feld('Text').length) return;
    const muster = bei('M0'); if (j !== undefined && muster && j >= 0 && j < feld('Muster').length) { const p = pfeil('j'); pfeile++; if (!p || Math.abs(p.x - bei('M' + j).x) > 1) problem = `Bild ${k}: j = ${j} steht falsch`; }
    if (i === undefined || i < 0) return; const ziel = !muster ? bei('r0i' + i) : v.id === 'boyer-moore' && j === undefined ? bei('M' + i) : bei('T' + i); if (!muster) bau++;
    const p = pfeil('i'); if (ziel) { pfeile++; if (!p || Math.abs(p.x - ziel.x) > 1) problem = `Bild ${k}: i = ${i} steht falsch`; } else if (p) problem = `Bild ${k}: i = ${i} liegt außerhalb, hat aber einen Pfeil`;
  });
  pruefe(`${v.id} ${v.lang}: Pfeile bei jeder Zeile, Eingabe ${JSON.stringify(eingabe)}`, !problem && pfeile > 0 && (v.id !== 'boyer-moore' || bau > 0), problem || `${pfeile} Pfeile`);
}
