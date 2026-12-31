/* Bilder zum MaxTeilSum-Problem: die vier Fassungen der Vorlesung und die Fassung für eine Matrix.
   marke() läuft einmal über alle Schritte des echten Programmlaufs und legt an jeden Schritt den Zustand für das Bild (s.ts).
   Darum zeigen „Ablauf“ und „Zeile für Zeile“ dieselben Bilder. Gerechnet wird hier nichts neu, alles kommt aus den Schritten. */
(function (root) {
const { V, bis, txt, line } = root.Szenen.werkzeug, S = root.Szenen.S;

/* ---------- Schreibweise ---------- */
const z = v => v === undefined || v === null ? '' : String(v).replace('-', '−');
const plus = (a, b) => `${z(a)} ${b < 0 ? '−' : '+'} ${Math.abs(b)}`;
const kette = w => (w.length > 7 ? [...w.slice(0, 3), null, ...w.slice(-2)] : w).map((v, i) => v === null ? '+ …' : i ? `${v < 0 ? '−' : '+'} ${Math.abs(v)}` : z(v)).join(' ');
const tausend = v => String(v).replace(/\B(?=(\d{3})+(?!\d))/g, '.');
const vonBis = (a, b) => a === b ? `Index ${a}` : `Index ${a} bis ${b}`;

/* ---------- Bausteine: alles steht im selben Spaltenraster ---------- */
function raster(n, W, rand, rechts = 10) {
  const sl = Math.max(27, Math.min(74, (W - rand - rechts) / n)), w = Math.max(W, rand + n * sl + rechts), x0 = (w - rand - n * sl - (rechts - 10)) / 2 + rand;
  return { n, w, sl, x0, links: x0 - rand, x: i => x0 + (i + .5) * sl };
}
const kasten = (id, x, y, w, h, t, c) => ({ k: 'box', id, x, y, w, h, r: 5, t, c, fs: Math.max(9, Math.min(15, (w - 3) / (.61 * Math.max(1, String(t === undefined ? '' : t).length)))) });
const rand = (id, r, y, t) => txt('rand-' + id, r.links, y, t, 'winzig links');
/* Balken mit gemeinsamer Nulllinie, darunter Index und Zeiger. Gibt die nächste freie Höhe zurück. */
function werte(items, r, y, a, c, ptr) {
  const hi = Math.max(0, ...a), lo = Math.min(0, ...a), raum = 84, u = raum / Math.max(1, hi - lo), base = y + 22 + hi * u, b = Math.max(16, r.sl - (r.sl > 40 ? 9 : 4));
  a.forEach((v, i) => items.push({ k: 'bar', id: 'w' + i, x: r.x(i), y: base, w: b, h: v * u, t: z(v), c: c[i] || '', fs: Math.min(14, (r.sl - 1) / (.61 * z(v).length)) }));
  if (lo < 0) items.push(line('null', [r.x0, base], [r.x0 + r.n * r.sl, base], 'achse'));
  y += 22 + raum + (lo < 0 ? 34 : 16); items.push(rand('index', r, y, 'Index')); a.forEach((_, i) => items.push(txt('i' + i, r.x(i), y, i, 'idx')));
  y += 17; const an = {}; Object.entries(ptr || {}).forEach(([k, i]) => { if (Number.isInteger(i) && i >= 0 && i < r.n) (an[i] = an[i] || []).push(k); });
  Object.entries(an).forEach(([i, k]) => items.push(txt('zeiger-' + k.join(''), r.x(+i), y, '▲ ' + k.join(', '), 'ptr')));
  return y + 18;
}
/* Grüne Klammer unter der besten Teilfolge */
function klammer(items, r, y, best) {
  if (best) { const [a, b, s] = best, m = (r.x(a) + r.x(b)) / 2, t = `beste bisher: ${z(s)}`, h = t.length * 4.3; items.push(line('best', [r.x(a) - r.sl / 2 + 3, y], [r.x(b) + r.sl / 2 - 3, y], 'best'), txt('best-t', Math.max(h, Math.min(r.w - h, m)), y + 15, t, 'gut')); }
  return y + 34;
}
/* Karten: was zur Wahl steht. Die gewählte ist gefüllt, die andere nur umrandet. */
function karten(items, W, y, K, mitte) {
  const breit = W >= 560; if (breit && K.length) {
    const b = Math.min(250, (W - 20) / K.length - 14), x0 = mitte - (K.length - 1) * (b + 14) / 2;
    K.forEach((k, i) => items.push(txt('kt-' + k.id, x0 + i * (b + 14), y + 8, k.titel, 'klein'), kasten('k-' + k.id, x0 + i * (b + 14), y + 38, b, 36, k.t, k.c))); return y + 66;
  }
  if (!K.length) return y; const b = Math.min(W - 12, 360), l = mitte - b / 2, t = 128;
  K.forEach((k, i) => items.push(txt('kt-' + k.id, l, y + 18 + i * 38, k.titel, 'klein links'), kasten('k-' + k.id, l + t + (b - t) / 2, y + 18 + i * 38, b - t, 32, k.t, k.c))); return y + 8 + K.length * 38;
}
const ergebnis = (o, von) => s => { const b = s.ts.best; return `Fertig: Die größte Teilsumme ist ${z(b[2])} (${vonBis(b[0], b[1])}).`; };

/* ---------- Vergleich der vier Fassungen ---------- */
const add4 = n => n < 2 ? 0 : add4(Math.ceil(n / 2)) + add4(Math.floor(n / 2)) + n - 1;
const additionen = root.ADDITIONEN = { maxteilsum1: n => n * (n + 1) * (n + 2) / 6, maxteilsum2: n => n * (n + 1) / 2, maxteilsum3: n => n, maxteilsum4: add4,
  einzeln: (m, n) => m * (m + 1) * (m + 2) / 6 * (n * (n + 1) * (n + 2) / 6), maxteilsum2d: (m, n) => m * (m + 1) * n };
function vergleichBild(m, W) {
  const b = Math.min(W - 24, 640), l = (W - b) / 2, mx = Math.max(...m.Z.map(q => q.jetzt)), items = []; let y = 16;
  items.push(txt('vk1', l, y, m.kopf[0], 'winzig links'), txt('vk2', l + b, y, m.kopf[1], 'winzig rechts')); y += 28;
  m.Z.forEach((q, i) => {
    const eng = W < 460; items.push(txt('vn' + i, l, y, `${q.name}: ${tausend(q.jetzt)}`, 'links ' + (q.hier ? 'ptr2' : 'klein')), txt('vg' + i, l + b, eng ? y + 42 : y, tausend(q.gross), 'rechts ' + (q.hier ? 'ptr2' : 'klein')));
    const w = Math.max(3, b * q.jetzt / mx); items.push({ k: 'box', id: 'vb' + i, x: l + w / 2, y: y + 20, w, h: 14, r: 4, c: q.hier ? 'cmp' : '' }); y += eng ? 76 : 56;
  });
  return { H: y, items, alt: m.alt };
}
const vergleich = id => (s, c, f) => { const n = c.eingabe.a.length; return { vgl: 1, alt: f.cap, kopf: [`Additionen bei n = ${n}`, 'bei n = 1000'], Z: ['maxteilsum1', 'maxteilsum2', 'maxteilsum3', 'maxteilsum4'].map((k, i) => ({ name: 'MaxTeilSum' + (i + 1), jetzt: additionen[k](n), gross: additionen[k](1000), hier: k === id })) }; };
const danach = { maxteilsum1: 'Im Vergleich: Kein anderer Weg addiert so oft. Dieselben Werte werden immer wieder neu zusammengezählt.', maxteilsum2: 'Im Vergleich: Eine Schleife weniger als MaxTeilSum1, weil die Summe von eben weiterbenutzt wird.', maxteilsum3: 'Im Vergleich: Nur eine Addition je Wert. Weniger geht nicht, denn jeder Wert muss einmal angeschaut werden.', maxteilsum4: 'Im Vergleich: Viel besser als alle Paare, aber MaxTeilSum3 kommt mit noch weniger aus.' };

/* ================= MaxTeilSum1 und 2: jedes Paar aus Anfang i und Ende j ist ein Kästchen ================= */
const paare = (id, neu) => ({
  fein: 1, farben: [['cmp', 'aktuelle Teilfolge'], ['fertig', 'beste bisher'], ['erledigt', 'schon berechnet'], ['offen', 'noch offen'], ...(neu ? [['hell', 'Summe von eben']] : [])],
  start: neu ? 'Wieder alle Paare aus Anfang i und Ende j. Aber die Summe von eben wird weiterbenutzt: Nur der neue Wert kommt dazu.' : 'Jedes Kästchen ist eine Teilfolge: Zeile = Anfang i, Spalte = Ende j. Für jedes wird die Summe komplett neu gerechnet.',
  ende: ergebnis(), danach: () => danach[id],
  phase: s => `Additionen bisher: ${s.ts.add}`,
  marke(steps, o) {
    const a = o.eingabe.a, n = a.length, lese = Array(n).fill(0), fertig = []; let add = 0, best = null, wert, alt, dran = [];
    steps.forEach((s, nr) => {
      const i = V(s, 'i'), j = V(s, 'j'), k = V(s, 'k'), sum = V(s, 'sum'), t = s.src; let art = '';
      if (/^sum\s*=\s*0/.test(t)) { wert = neu ? undefined : 0; dran = []; art = 'null'; }
      else if (/^sum\s*\+=/.test(t)) { const r = neu ? j : k; if (neu) dran = []; lese[r]++; add++; dran.push(r); alt = sum - a[r]; wert = sum; art = 'plus'; }
      else if (/^sum\s*>\s*max/.test(t)) { fertig.push({ i, j, sum, ab: nr }); art = 'vergleich'; }
      else if (/^max\s*=\s*sum/.test(t)) { best = [i, j, sum]; art = 'neu'; }
      else if (s.kind === 'init' && /^(j|int j)/.test(t)) wert = undefined;
      s.ts = { nr, i, j, k, sum, wert, alt, add, best, art, lese: [...lese], dran: [...dran], fertig, a };
    });
  },
  frames(steps) {
    const fr = []; steps.forEach((s, i) => {
      const q = s.ts; if (q.art !== 'vergleich') return; const { a, i: v, j: b, sum } = q, urteil = s.res ? 'Das ist neu das Maximum.' : `Nicht größer als ${z(q.best[2])}.`;
      fr.push({ i: s.res ? i + 1 : i, cap: `${v === b ? (neu ? `Neuer Anfang bei Index ${v}: Summe ${z(sum)}.` : `Nur der Wert an Index ${v}: ${z(sum)}.`) : neu ? `Index ${v} bis ${b}, nur der neue Wert kommt dazu: ${plus(q.alt, a[b])} = ${z(sum)}.` : `Index ${v} bis ${b}, alles neu addiert: ${kette(a.slice(v, b + 1))} = ${z(sum)}.`} ${urteil}` });
    }); return fr;
  },
  modell(s, c, f) {
    if (f.art === 'danach') return vergleich(id)(s, c, f);
    const q = s.ts, n = q.a.length, start = f.art === 'start', ende = f.art === 'ende' || s.kind === 'return', da = !start && !ende && q.i >= 0 && q.j >= q.i && q.j < n;
    return { a: q.a, i: q.i, j: q.j, k: q.k, da, start, ende, neuMax: q.art === 'neu', wert: da ? q.wert : undefined, best: start ? null : q.best, lese: start ? q.a.map(() => 0) : q.lese, dran: da ? q.dran : [], zellen: start ? [] : q.fertig.filter(x => x.ab <= q.nr).map(x => [x.i, x.j, x.sum]), alt: f.cap };
  },
  bild(m, W) {
    if (m.vgl) return vergleichBild(m, W);
    const n = m.a.length, r = raster(n, W, 52), items = [], c = m.a.map(() => ''), hoch = n > 11 ? 24 : 27;
    if (m.da) bis(m.i, neu || m.k === undefined || m.k === null ? m.j : Math.min(m.j, Math.max(m.k, m.i))).forEach(i => c[i] = 'cmp'); if (m.ende && m.best) bis(m.best[0], m.best[1]).forEach(i => c[i] = 'fertig');
    let y = werte(items, r, 0, m.a, c, m.da ? { i: m.i, j: m.j } : {});
    items.push(rand('lese', r, y, 'gelesen')); m.lese.forEach((v, i) => items.push(txt('lese' + i, r.x(i), y, v + '×', m.dran.includes(i) ? 'ptr' : 'idx'))); y += 20;
    y = klammer(items, r, y, m.best) + 12;
    const Z = {}; m.zellen.forEach(([i, j, s]) => Z[i + ',' + j] = s);
    bis(0, n - 1).forEach(i => {
      items.push(txt('z' + i, r.links, y + i * hoch, `i = ${i}`, 'links ' + (m.da && m.i === i ? 'ptr' : 'idx')));
      bis(i, n - 1).forEach(j => {
        const k = i + ',' + j, hier = m.da && i === m.i && j === m.j, best = m.best && m.best[0] === i && m.best[1] === j, w = hier && m.wert !== undefined ? m.wert : Z[k], links = neu && m.da && i === m.i && j === m.j - 1;
        items.push(kasten('p' + k, r.x(j), y + i * hoch, r.sl - 3, hoch - 3, z(w), best ? 'fertig' + (hier ? ' ziel' : '') : hier ? 'cmp' : links ? 'hell' : w === undefined ? 'offen' : 'erledigt'));
      });
    });
    return { W: r.w, H: y + n * hoch, items, alt: m.alt, fokus: m.da ? r.x(m.j) : 0 };
  },
});
S.maxteilsum1 = paare('maxteilsum1', false);
S.maxteilsum2 = paare('maxteilsum2', true);

/* ================= MaxTeilSum3: verlängern oder neu anfangen ================= */
/* Für eine Zeile von Werten: beste Summe, die genau hier endet, und wo sie beginnt */
const wahlText = (wo, alt, w, s, von) => von === 'erst' ? `${wo}: Am Anfang gibt es nur den Wert ${z(w)}.` : s > w ? `${wo}: Verlängern lohnt sich, ${plus(alt, w)} = ${z(s)} ist mehr als ${z(w)} allein.` : s === w ? `${wo}: Gleichstand, ${plus(alt, w)} = ${z(s)}. „Größer“ gilt nicht, also fängt der Code neu an.` : `${wo}: Neu anfangen, ${z(w)} allein ist mehr als ${plus(alt, w)} = ${z(s)}.`;
const wahlKarten = (q, m) => m.start || m.ende ? (m.ende ? [{ id: 'max', titel: 'Ergebnis', t: z(q.max), c: 'fertig' }] : []) : [
  { id: 'weiter', titel: 'verlängern', t: q.s === undefined ? '…' : `${plus(q.alt, q.w)} = ${z(q.s)}`, c: q.gewinnt === 'weiter' ? 'cmp' : 'leise' },
  { id: 'neu', titel: 'neu anfangen', t: q.s === undefined ? '…' : z(q.w), c: q.gewinnt === 'neu' ? 'cmp' : 'leise' },
  { id: 'max', titel: 'beste bisher', t: q.max === undefined ? 'noch keine' : z(q.max), c: q.neuMax ? 'fertig' : 'leise' }];
S.maxteilsum3 = {
  fein: 1, farben: [['cmp', 'aktuelle Folge (aktSum)'], ['fertig', 'beste bisher (max)']],
  start: 'Ein einziger Durchlauf. An jeder Stelle nur eine Frage: die bisherige Folge verlängern oder hier neu anfangen?', ende: ergebnis(), danach: () => danach.maxteilsum3,
  phase: s => s.ts.i === undefined || s.ts.i >= s.ts.a.length ? '' : `Index ${s.ts.i}, Additionen bisher: ${s.ts.add}`,
  marke(steps, o) {
    const a = o.eingabe.a, akt = [], max = []; let von = 0, best = null, add = 0, q = {}, alt = 0;
    steps.forEach((s, nr) => {
      const i = V(s, 'i'), t = s.src; let art = '';
      if (s.kind === 'init') q = {};
      if (/^s\s*=/.test(t)) { alt = V(s, 'aktSum'); add++; q = { alt, w: a[i], s: V(s, 's') }; art = 'plus'; }
      else if (/^aktSum\s*=\s*s/.test(t)) { q = { ...q, gewinnt: 'weiter' }; art = 'wahl'; }
      else if (/^aktSum\s*=\s*a/.test(t)) { q = { ...q, gewinnt: 'neu' }; von = i; art = 'wahl'; }
      else if (/^aktSum\s*>/.test(t)) { art = 'vergleich'; if (!s.res) max[i] = { v: best[2], ab: nr }; }
      else if (/^max\s*=/.test(t)) { q = { ...q, vorher: best && best[2], neuMax: 1 }; best = [von, i, V(s, 'aktSum')]; max[i] = { v: best[2], ab: nr }; art = 'neu'; }
      if (art === 'wahl') akt[i] = { v: V(s, 'aktSum'), von, ab: nr };
      s.ts = { nr, i, von, q, best, add, art, akt, max, a };
    });
  },
  frames(steps) {
    const fr = []; steps.forEach((s, i) => { const { q, art, i: k, best } = s.ts;
      if (art === 'wahl') fr.push({ i, cap: wahlText(`Index ${k}`, q.alt, q.w, q.s, k ? '' : 'erst') });
      if (art === 'neu') fr.push({ i, cap: q.vorher === null ? `${z(best[2])} ist die erste Summe, also vorerst die beste.` : `${z(best[2])} ist neu die beste Summe, vorher war es ${z(q.vorher)}.` }); }); return fr;
  },
  modell(s, c, f) {
    if (f.art === 'danach') return vergleich('maxteilsum3')(s, c, f);
    const q = s.ts, start = f.art === 'start', ende = f.art === 'ende' || s.kind === 'return', nimm = L => L.map(x => x && x.ab <= q.nr ? [x.v, x.von] : null);
    return { a: q.a, i: q.i, von: q.von, start, ende, da: !start && !ende && q.i >= 0 && q.i < q.a.length, q: start || ende ? { max: ende ? q.best[2] : undefined, neuMax: ende } : { ...q.q, max: q.best ? q.best[2] : undefined }, best: start ? null : q.best, akt: start ? [] : nimm(q.akt), max: start ? [] : nimm(q.max), alle: [...q.akt, ...q.max].map(x => x.v), alt: f.cap };
  },
  bild(m, W) {
    if (m.vgl) return vergleichBild(m, W);
    const n = m.a.length, r = raster(n, W, 52), items = [], c = m.a.map(() => ''), fertig = m.da && m.akt[m.i];
    if (m.da) { bis(fertig ? m.von : m.i, m.i).forEach(i => c[i] = 'cmp'); } if (m.ende) bis(m.best[0], m.best[1]).forEach(i => c[i] = 'fertig');
    let y = werte(items, r, 0, m.a, c, m.da ? { i: m.i } : {}); y = klammer(items, r, y - 6, m.best) + 12;
    /* Kurve: aktSum je Stelle. Bei jedem Neuanfang reißt sie ab. Die grüne Treppe ist max. */
    const hi = Math.max(0, ...m.alle), lo = Math.min(0, ...m.alle), hoch = 104, Y = v => y + 16 + (hi - v) * hoch / Math.max(1, hi - lo);
    items.push(line('achse2', [r.x0, Y(0)], [r.x0 + n * r.sl, Y(0)], 'achse'), rand('akt', r, Y(0), 'Summe'));
    m.akt.forEach((q, i) => {
      if (!q) return; const [v, von] = q, x = r.x(i), dran = von === m.von && m.da || m.ende && i >= m.best[0] && i <= m.best[1];
      if (i > von && m.akt[i - 1]) items.push(line('kurve' + i, [r.x(i - 1), Y(m.akt[i - 1][0])], [x, Y(v)], 'kurve' + (dran ? ' an' : '')));
      if (von === i && i) items.push(line('trenn' + i, [x - r.sl / 2, y], [x - r.sl / 2, y + hoch + 30], 'trenner'));
      items.push({ k: 'node', id: 'akt' + i, x, y: Y(v), r: 5, t: '', c: dran ? (m.ende ? 'fertig' : 'cmp') : '' }, txt('akt-t' + i, x, Y(v) + (v < 0 ? 17 : -15), z(v), 'klein'));
    });
    m.max.forEach((q, i) => { if (!q) return; items.push(line('max' + i, [r.x(i) - r.sl / 2, Y(q[0])], [r.x(i) + r.sl / 2, Y(q[0])], 'treppe')); if (i && m.max[i - 1] && m.max[i - 1][0] !== q[0]) items.push(line('stufe' + i, [r.x(i) - r.sl / 2, Y(m.max[i - 1][0])], [r.x(i) - r.sl / 2, Y(q[0])], 'treppe')); });
    y = karten(items, W, y + hoch + 50, wahlKarten(m.q, m), W < r.w ? Math.min(W / 2, r.w / 2) : r.w / 2);
    return { W: r.w, H: y, items, alt: m.alt, fokus: m.da ? r.x(m.i) : 0 };
  },
};

/* ================= MaxTeilSum4: teilen, Randsummen von der Mitte aus, zusammenführen ================= */
S.maxteilsum4 = {
  fein: 1, farben: [['klein', 'linke Hälfte'], ['gross', 'rechte Hälfte'], ['cmp', 'wird gerade berechnet'], ['hell', 'beste Randsumme'], ['fertig', 'Ergebnis']],
  start: 'Das Feld wird halbiert. Die beste Teilfolge liegt ganz links, ganz rechts oder geht über die Mitte. Unten stehen alle Teilfelder, die dabei entstehen.', ende: ergebnis(), danach: () => danach.maxteilsum4,
  phase: s => s.ts.k ? `Teilfeld ${s.ts.k.f} bis ${s.ts.k.l}, Additionen bisher: ${s.ts.add}` : '',
  marke(steps, o) {
    const a = o.eingabe.a, N = [], st = []; let add = 0;
    steps.forEach((s, nr) => {
      const t = s.src; let k = st[st.length - 1], art = '';
      if (s.kind === 'call') { k = { id: N.length, f: V(s, 'f'), l: V(s, 'l'), d: st.length, eltern: st.length ? st[st.length - 1].id : null, auf: nr, zu: 1e9, rand: [], kinder: [] }; if (st.length) st[st.length - 1].kinder.push(k); N.push(k); st.push(k); art = 'auf'; }
      else if (k) {
        const mitte = k.f + k.newn;
        if (/^int newn/.test(t)) { k.newn = V(s, 'newn'); k.teil = nr; art = 'teilen'; }
        else if (/^int MaxBorderSum1/.test(t)) { k.rand.push({ i: mitte - 1, v: a[mitte - 1], ab: nr }); art = 'rand'; }
        else if (/^int MaxBorderSum2/.test(t)) { k.rand.push({ i: mitte, v: a[mitte], ab: nr }); art = 'rand'; }
        else if (/^currVal\s*\+=/.test(t)) { k.rand.push({ i: V(s, 'i'), v: V(s, 'currVal'), ab: nr }); add++; art = 'rand'; }
        else if (/^i\s*>=\s*f/.test(t) && !s.res) { k.m1 = { v: V(s, 'MaxBorderSum1'), ab: nr }; art = 'links'; }
        else if (/^i\s*<=\s*l/.test(t) && !s.res) { k.m2 = { v: V(s, 'MaxBorderSum2'), ab: nr }; art = 'rechts'; }
        else if (s.kind === 'return') {
          k.v = +s.rv; k.zu = nr; art = 'zu';
          if (k.f === k.l) k.best = [k.f, k.l, k.v];
          else { add++; const [L, R] = k.kinder, seite = (x, von) => { const q = k.rand.filter(von), m = q.find(e => e.v === x); return m.i; }; const quer = k.m1.v + k.m2.v; k.sieger = L.v >= Math.max(R.v, quer) ? 'links' : R.v >= quer ? 'rechts' : 'mitte'; k.best = k.sieger === 'links' ? L.best : k.sieger === 'rechts' ? R.best : [seite(k.m1.v, e => e.i < mitte), seite(k.m2.v, e => e.i >= mitte), quer]; }
        }
      }
      s.ts = { nr, k, art, add, N, a, best: k && k.zu === nr ? k.best : null };
      if (art === 'zu') st.pop();
    });
    const letzter = steps[steps.length - 1]; if (N[0] && letzter.ts && N[0].best) letzter.ts.best = N[0].best;
  },
  frames(steps) {
    const fr = []; steps.forEach((s, i) => {
      const { k, art, N, a } = s.ts; if (!k) return; const n = k.l - k.f + 1, m = k.f + k.newn, wo = `Teilfeld ${k.f} bis ${k.l}`;
      if (n > 2 && art === 'teilen') fr.push({ i, cap: `${wo} hat ${n} Werte: in der Mitte teilen, links ${k.f} bis ${m - 1}, rechts ${m === k.l ? 'nur ' + m : m + ' bis ' + k.l}.` });
      if (n > 2 && art === 'links') fr.push({ i, cap: m - 1 === k.f ? `Links von der Mitte steht nur ${z(k.m1.v)}.` : `Von der Mitte nach links aufsummieren. Die beste Randsumme links ist ${z(k.m1.v)}.` });
      if (n > 2 && art === 'rechts') fr.push({ i, cap: `${m === k.l ? `Rechts von der Mitte steht nur ${z(k.m2.v)}.` : `Von der Mitte nach rechts: Die beste Randsumme rechts ist ${z(k.m2.v)}.`} Über die Mitte also ${plus(k.m1.v, k.m2.v)} = ${z(k.m1.v + k.m2.v)}.` });
      if (art === 'zu' && n === 1 && (k.eltern === null || N[k.eltern].l - N[k.eltern].f > 1)) fr.push({ i, cap: `Nur ein Wert: ${z(k.v)}. Da gibt es nichts zu teilen.` });
      if (art === 'zu' && n > 1) { const [L, R] = k.kinder, w = k.sieger; fr.push({ i, cap: `${wo}: links ${z(L.v)}, rechts ${z(R.v)}, über die Mitte ${plus(k.m1.v, k.m2.v)} = ${z(k.m1.v + k.m2.v)}. Das Größte ist ${z(k.v)}${w === 'mitte' ? ', also über die Mitte' : ''}.` }); }
    }); return fr;
  },
  modell(s, c, f) {
    if (f.art === 'danach') return vergleich('maxteilsum4')(s, c, f);
    const q = s.ts, nr = f.art === 'start' ? -1 : q.nr, ende = f.art === 'ende' || q.k && q.k.id === 0 && q.art === 'zu', k = nr >= 0 && f.art !== 'ende' ? q.k : null, da = x => x && x.ab <= nr;
    const kn = x => ({ f: x.f, l: x.l, d: x.d, id: x.id, v: x.zu <= nr ? x.v : undefined, an: x.auf <= nr });
    const m = { a: q.a, ende: !!ende, best: ende ? q.N[0].best : q.art === 'zu' && k && k.zu === nr ? k.best : null, N: q.N.map(kn), alt: f.cap, kinder: [] };
    if (k) { m.k = { id: k.id, f: k.f, l: k.l, mitte: k.teil <= nr ? k.f + k.newn : undefined, fertig: k.zu <= nr }; m.rand = k.rand.filter(da).map(e => [e.i, e.v]); m.m1 = da(k.m1) ? k.m1.v : undefined; m.m2 = da(k.m2) ? k.m2.v : undefined; const [L, R] = k.kinder; m.l = L && L.zu <= nr ? L.v : undefined; m.r = R && R.zu <= nr ? R.v : undefined; m.sieger = m.k.fertig ? k.sieger : undefined; m.ein = k.f === k.l; }
    return m;
  },
  bild(m, W) {
    if (m.vgl) return vergleichBild(m, W);
    const n = m.a.length, r = raster(n, W, 52), items = [], k = m.k, c = m.a.map((_, i) => !k ? '' : i < k.f || i > k.l ? 'aus' : k.mitte === undefined ? 'cmp' : i < k.mitte ? 'klein' : 'gross'); if (m.best) bis(m.best[0], m.best[1]).forEach(i => c[i] = 'fertig');
    let y = werte(items, r, 0, m.a, c, {}) - 12; const oben = 6;
    /* Randsummen: je Spalte die Summe von der Mitte bis hierher */
    y += 12; items.push(rand('rand', r, y - 7, 'von der'), rand('rand2', r, y + 7, 'Mitte'));
    if (k && k.mitte !== undefined) {
      const L = m.rand.filter(e => e[0] < k.mitte), R = m.rand.filter(e => e[0] >= k.mitte), gut = E => { const x = Math.max(...E.map(e => e[1])); return E.find(e => e[1] === x); }, b = [L.length ? gut(L)[0] : -1, R.length ? gut(R)[0] : -1];
      m.rand.forEach(([i, v]) => items.push(kasten('rd' + i, r.x(i), y, r.sl - 4, 25, z(v), b.includes(i) ? 'hell' : 'erledigt'))); const xs = r.x0 + k.mitte * r.sl; items.push(line('schnitt', [xs, oben], [xs, y + 16], 'schnitt'));
    }
    /* Alle Teilfelder, eine Reihe je Rekursionstiefe */
    y += 36; const t = Math.max(...m.N.map(q => q.d)); items.push(rand('tiefe', r, y, 'Aufrufe'));
    m.N.forEach(q => { const w = (q.l - q.f + 1) * r.sl - 4, x = (r.x(q.f) + r.x(q.l)) / 2, hier = k && k.id === q.id; items.push(kasten('n' + q.id, x, y + q.d * 27, w, 23, q.v !== undefined ? z(q.v) : q.an ? '?' : q.f === q.l ? q.f : `${q.f}–${q.l}`, q.v !== undefined ? (hier || m.ende && !q.id ? 'fertig' : 'erledigt') : hier ? 'cmp' : q.an ? 'wartet' : 'offen')); });
    y += t * 27 + 26;
    const w = m.sieger, K = m.ein ? [{ id: 'l', titel: 'nur ein Wert', t: z(m.a[k.f]), c: 'fertig' }] : [{ id: 'l', titel: 'beste links', t: m.l === undefined ? '?' : z(m.l), c: w === 'links' ? 'fertig' : 'leise' }, { id: 'm', titel: 'über die Mitte', t: m.m1 === undefined ? '?' : m.m2 === undefined ? `${z(m.m1)} + ?` : `${plus(m.m1, m.m2)} = ${z(m.m1 + m.m2)}`, c: w === 'mitte' ? 'fertig' : 'leise' }, { id: 'r', titel: 'beste rechts', t: m.r === undefined ? '?' : z(m.r), c: w === 'rechts' ? 'fertig' : 'leise' }];
    const H = W < 560 ? 122 : 66; if (k && (m.ein || k.mitte !== undefined)) karten(items, W, y, K, W < r.w ? W / 2 : r.w / 2);
    return { W: r.w, H: y + H, items, alt: m.alt, fokus: k ? (r.x(k.f) + r.x(k.l)) / 2 : 0 };
  },
};

/* ================= MaxTeilSum2D: Zeilenband zusammenschieben, darauf MaxTeilSum3 ================= */
const zeilen = (a, b) => a === b ? `Zeile ${a}` : `Zeilen ${a} bis ${b}`, spalten = (a, b) => a === b ? `Spalte ${a}` : `Spalten ${a} bis ${b}`;
S.maxteilsum2d = {
  fein: 1, farben: [['cmp', 'aktuelles Rechteck'], ['zug', 'kommt gerade dazu'], ['neu', 'testArray: Summe je Spalte'], ['umriss', 'bestes Rechteck bisher']],
  start: 'Ein Band geht von Zeile j bis Zeile z. Seine Zeilen werden spaltenweise zu einer einzigen Zeile addiert, und darauf läuft MaxTeilSum3.',
  ende: s => { const b = s.ts.best; return `Fertig: Die größte Teilsumme ist ${z(b.v)}, das Rechteck aus ${zeilen(b.j, b.z).replace('Zeilen', 'den Zeilen')} und ${spalten(b.von, b.bis).replace('Spalten', 'den Spalten')}.`; },
  danach: (steps, o) => { const M = o.eingabe.a; return `Im Vergleich: Alle ${M.length * (M.length + 1) / 2 * M[0].length * (M[0].length + 1) / 2} Rechtecke einzeln zu addieren wäre viel mehr Arbeit. Bei n Zeilen und n Spalten sind das Θ(n⁶) statt Θ(n³).`; },
  phase: s => s.ts.j === undefined || s.ts.z === undefined || s.ts.z >= s.ts.M.length ? '' : `${zeilen(s.ts.j, s.ts.z)}, Additionen bisher: ${s.ts.add}`,
  marke(steps, o) {
    const M = o.eingabe.a, n = M[0].length; let add = 0, best = null, von = 0, test = null, lok = [], q = {}, neu = -1, gemerkt = [];
    steps.forEach((s, nr) => {
      const j = V(s, 'j'), i = V(s, 'i'), zz = V(s, 'z'), t = s.src; let art = ''; const T = s.arrays.find(x => x.name === 'testArray');
      if (T && !T.weg) test = T.a.map(v => v === '?' ? undefined : +v); else if (!T) test = null;
      if (/testArray(\[\])?\s*=\s*new/.test(t)) { neu = -1; lok = []; q = {}; art = 'feld'; }
      else if (/^lokalSum\s*=\s*0/.test(t)) { lok = []; q = {}; neu = -1; von = 0; gemerkt = test ? [...test] : []; art = 'band'; }
      else if (/^testArray\[i\]\s*\+=/.test(t)) { add++; neu = i; q = { zuvor: test[i] - M[zz][i], zelle: M[zz][i] }; art = 'zelle'; }
      else if (/^s\s*=/.test(t)) { add++; q = { ...q, alt: V(s, 'lokalSum'), w: test[i], s: V(s, 's') }; art = 'plus'; }
      else if (/^lokalSum\s*=\s*s/.test(t)) { q = { ...q, gewinnt: 'weiter' }; lok[i] = V(s, 'lokalSum'); art = 'wahl'; }
      else if (/^lokalSum\s*=\s*testArray/.test(t)) { q = { ...q, gewinnt: 'neu' }; von = i; lok[i] = V(s, 'lokalSum'); art = 'wahl'; }
      else if (/^lokalSum\s*>/.test(t)) art = 'vergleich';
      else if (/^max\s*=/.test(t)) { q = { ...q, vorher: best && best.v, neuMax: 1 }; best = { j, z: zz, von, bis: i, v: V(s, 'max') }; art = 'neu'; }
      s.ts = { nr, M, j, z: zz, i, neu, von, test: test && [...test], lok: [...lok], q, best, add, art, gemerkt };
    });
  },
  frames(steps) {
    const fr = []; steps.forEach((s, k) => {
      const { art, j, z: zz, i, q, best, lok } = s.ts;
      if (art === 'band') fr.push({ i: k, cap: zz === j ? `Neues Band: nur Zeile ${j}. testArray beginnt mit lauter Nullen.` : `Zeile ${zz} kommt zum Band dazu. In testArray stehen noch die Spaltensummen von ${zeilen(j, zz - 1)}.` });
      if (art === 'vergleich') fr.push({ i: s.res ? k + 1 : k, cap: `Spalte ${i} im Band: ${plus(q.zuvor, q.zelle)} = ${z(q.w)}. ${i === 0 ? 'Hier beginnt die Folge.' : q.gewinnt === 'weiter' ? `Verlängern: ${plus(q.alt, q.w)} = ${z(q.s)}.` : `Neu anfangen, weil ${z(q.w)} ${q.s === q.w ? 'nicht kleiner ist als' : 'mehr ist als'} ${plus(q.alt, q.w)} = ${z(q.s)}.`} ${s.res ? `Summe ${z(lok[i])} ist neu die beste.` : `Nicht besser als ${z(best.v)}.`}` });
    }); return fr;
  },
  modell(s, c, f) {
    const q = s.ts;
    if (f.art === 'danach') { const m = q.M.length, n = q.M[0].length; return { vgl: 1, alt: f.cap, kopf: [`Additionen bei ${m} × ${n}`, 'bei 100 × 100'], Z: [['Jedes Rechteck einzeln', 'einzeln'], ['Dieses Verfahren', 'maxteilsum2d']].map(([name, k]) => ({ name, jetzt: additionen[k](m, n), gross: additionen[k](100, 100), hier: k === 'maxteilsum2d' })) }; }
    const start = f.art === 'start', ende = f.art === 'ende' || s.kind === 'return', m = q.M.length, n = q.M[0].length, band = !start && !ende && q.j >= 0 && q.j < m && q.z >= q.j && q.z < m, da = band && q.i >= 0 && q.i < n && q.art !== 'band' && q.neu >= 0 && q.neu === q.i;
    return { M: q.M, start, ende, band, da, j: q.j, z: q.z, i: q.i, von: q.lok[q.i] === undefined ? q.i : q.von, neu: band ? q.neu : -1, test: start || ende ? null : q.test, lok: band ? q.lok.map(x => x === undefined ? null : x) : [], q: start || ende ? { max: ende ? q.best.v : undefined, neuMax: ende } : { ...(da ? q.q : {}), max: q.best ? q.best.v : undefined, neuMax: da && q.q.neuMax }, best: start ? null : q.best, zelle: q.art === 'zelle' || f.art === 'mitte', alt: f.cap };
  },
  bild(m, W) {
    if (m.vgl) return vergleichBild(m, W);
    const R = m.M.length, n = m.M[0].length, r = raster(n, W, 74, 48), items = [], hoch = R > 4 ? 30 : 36, b = r.sl - 4; let y = 12;
    m.M[0].forEach((_, i) => items.push(txt('i' + i, r.x(i), y, i, m.da && i === m.i ? 'ptr' : 'idx'))); if (m.da) items.push(txt('sp', r.links, y, 'Spalte i', 'winzig links')); else items.push(txt('sp', r.links, y, 'Spalte', 'winzig links')); y += 14 + hoch / 2;
    m.M.forEach((zeile, a) => {
      const inBand = m.band && a >= m.j && a <= m.z, wer = m.band ? [a === m.j ? 'j' : '', a === m.z ? 'z' : ''].filter(Boolean).join(',') : '';
      items.push(txt('z' + a, r.links, y + a * hoch, `Zeile ${a}`, 'links ' + (inBand ? 'klein' : 'idx'))); if (wer) items.push(txt('zz' + wer, r.x0 + n * r.sl + 4, y + a * hoch, '◀ ' + wer, 'links ptr'));
      zeile.forEach((v, i) => { const drin = m.da && inBand && i >= m.von && i <= m.i, gut = m.ende && a >= m.best.j && a <= m.best.z && i >= m.best.von && i <= m.best.bis; items.push(kasten('m' + a + ',' + i, r.x(i), y + a * hoch, b, hoch - 4, z(v), gut ? 'fertig' : m.da && a === m.z && i === m.i ? 'zug' : drin ? 'cmp' : m.band && !inBand ? 'blass' : '')); });
    });
    if (m.best) { const q = m.best; items.push({ k: 'box', id: 'umriss', x: (r.x(q.von) + r.x(q.bis)) / 2, y: y + (q.j + q.z) / 2 * hoch, w: (q.bis - q.von + 1) * r.sl - 1, h: (q.z - q.j + 1) * hoch - 1, r: 7, c: 'umriss' }); }
    y += R * hoch + 14; if (m.ende) return { W: r.w, H: karten(items, W, y - 18, wahlKarten(m.q, m), W < r.w ? W / 2 : r.w / 2), items, alt: m.alt };
    items.push(rand('test', r, y - 8, 'testArray')); if (m.band) items.push(txt('rand-test2', r.links, y + 7, m.j === m.z ? `Zeile ${m.j}` : `Zeilen ${m.j}–${m.z}`, 'winzig links'));
    bis(0, n - 1).forEach(i => items.push(kasten('t' + i, r.x(i), y, b, 32, m.test ? z(m.test[i]) : '', !m.test ? 'offen' : m.da && i === m.i ? 'zug' : m.neu >= 0 && i <= m.neu ? 'neu' : 'blass')));
    y += 40; items.push(rand('lok', r, y, 'lokalSum')); bis(0, n - 1).forEach(i => { const v = m.lok[i], da = v !== undefined && v !== null; items.push(kasten('l' + i, r.x(i), y, b, 28, da ? z(v) : '', !da ? 'offen' : m.da && i === m.i ? (m.q.neuMax ? 'fertig ziel' : 'cmp') : 'erledigt')); });
    y = karten(items, W, y + 24, wahlKarten(m.q, m), W < r.w ? W / 2 : r.w / 2);
    return { W: r.w, H: y, items, alt: m.alt, fokus: m.da ? r.x(m.i) : 0 };
  },
};
})(typeof window === 'undefined' ? globalThis : window);
