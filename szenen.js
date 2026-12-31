/* Macht aus den Schritten eines echten Programmlaufs Bilder: nur die Schritte, auf die es ankommt,
   mit einem Satz dazu. Gezeichnet wird in ein SVG, in dem dieselben Dinge weiterleben und sich bewegen. */
(function (root) {
/* ================= Bühne: Dinge mit Namen, die von Bild zu Bild wandern ================= */
const NS = 'http://www.w3.org/2000/svg', esc = s => String(s).replace(/[&<>"]/g, c => '&#' + c.charCodeAt(0) + ';');
const inner = d => {
  const t = (x, y, s, k = '', z = '') => s === undefined || s === '' ? '' : `<text x="${x}" y="${y}" class="${k}"${d.fs ? ` style="font-size:${d.fs.toFixed(1)}px"` : ''}>${esc(s)}${z ? `<tspan class="ab">${z}</tspan>` : ''}</text>`;
  switch (d.k) {
    case 'bar': { const h = Math.max(5, Math.abs(d.h)), up = d.h >= 0; return `<rect x="${-d.w / 2}" y="${up ? -h : 0}" width="${d.w}" height="${h}" rx="5"/>` + t(0, up ? -h - 12 : h + 13, d.t, 'val', d.z); }
    case 'box': return `<rect x="${-d.w / 2}" y="${-d.h / 2}" width="${d.w}" height="${d.h}" rx="${d.r === undefined ? 6 : d.r}"/>` + (d.zf ? `<path class="zf" d="M${d.w / 2 - d.zf} ${-d.h / 2}V${d.h / 2}"/>` : '') + t(d.zf ? -d.zf / 2 : 0, 1, d.t, 'in', d.z);
    case 'node': return `<circle r="${d.r || 21}"/>` + t(0, 1, d.t, 'in' + (String(d.t).length + (d.z ? 1 : 0) > (d.r < 20 ? 3 : 4) ? ' sm' : ''), d.z) + (d.links ? t(-(d.r || 21) - 3, -(d.r || 21) + 3, d.sub, 'val sm rechts') : t((d.r || 21) + 3, -(d.r || 21) + 3, d.sub, 'val sm links'));
    case 'line': return '';
    default: return t(0, 0, d.t, d.k === 'text' ? '' : 'val');
  }
};
class Buehne {
  constructor(el) { this.el = el; this.M = new Map(); this.raf = 0; }
  leer() { cancelAnimationFrame(this.raf); this.M.clear(); this.svg = null; }
  zeige(pic, dur, W) {
    if (!this.svg || !this.el.contains(this.svg)) {
      this.leer(); this.el.innerHTML = ''; this.svg = document.createElementNS(NS, 'svg'); this.svg.setAttribute('class', 'buehne'); this.svg.setAttribute('role', 'img'); this.svg.innerHTML = '<defs><marker id="pf" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="5" markerHeight="5" orient="auto"><path d="M0 0L10 5L0 10z" fill="#7fb0ff"/></marker></defs>';
      this.L = this.svg.appendChild(document.createElementNS(NS, 'g')); this.G = this.svg.appendChild(document.createElementNS(NS, 'g')); this.el.appendChild(this.svg);
    }
    const w = Math.max(W, pic.W || 0), neu = new Set(); cancelAnimationFrame(this.raf);
    this.svg.setAttribute('viewBox', `0 0 ${w} ${pic.H}`); this.svg.style.width = w + 'px'; this.svg.style.height = pic.H + 'px'; this.svg.setAttribute('aria-label', pic.alt || 'Bild des aktuellen Schritts');
    for (const d of pic.items) {
      if (neu.has(d.id)) throw Error('doppelt: ' + d.id); neu.add(d.id);
      let e = this.M.get(d.id); const p = { x: d.x || 0, y: d.y || 0, x2: d.x2 || 0, y2: d.y2 || 0, o: d.o === undefined ? 1 : d.o };
      if (!e || e.k !== d.k) {
        if (e) e.g.remove(); const g = document.createElementNS(NS, d.k === 'line' ? 'line' : 'g'); (d.k === 'line' ? this.L : this.G).appendChild(g);
        e = { g, k: d.k, cur: { ...p, ...(d.von || {}), o: 0 } }; this.M.set(d.id, e);
      }
      const sig = [d.k, d.w, d.h, d.r, d.t, d.sub, d.fs, d.z, d.links].join('|'); if (e.sig !== sig) { e.sig = sig; if (d.k !== 'line') e.g.innerHTML = inner(d); }
      e.g.setAttribute('class', 'it ' + d.k + ' ' + (d.c || ''));
      e.from = { ...e.cur }; e.to = p; e.arc = d.k !== 'line' && d.arc && Math.abs(p.x - e.cur.x) > 4 ? Math.min(46, 14 + Math.abs(p.x - e.cur.x) * .25) * (d.arc) : 0; e.weg = false;
      if (e.arc) this.G.appendChild(e.g);
    }
    this.M.forEach((e, id) => { if (!neu.has(id)) { e.from = { ...e.cur }; e.to = { ...e.cur, o: 0 }; e.arc = 0; e.weg = true; } });
    const setze = q => this.M.forEach((e, id) => {
      const z = k => e.from[k] + (e.to[k] - e.from[k]) * q, c = e.cur = { x: z('x'), y: z('y'), x2: z('x2'), y2: z('y2'), o: e.weg ? Math.max(0, e.from.o * (1 - q * 2)) : z('o') };
      if (e.k === 'line') { e.g.setAttribute('x1', c.x); e.g.setAttribute('y1', c.y); e.g.setAttribute('x2', c.x2); e.g.setAttribute('y2', c.y2); }
      else e.g.setAttribute('transform', `translate(${c.x.toFixed(1)} ${(c.y - e.arc * Math.sin(Math.PI * q)).toFixed(1)})`);
      e.g.setAttribute('opacity', c.o); if (q >= 1 && e.weg) { e.g.remove(); this.M.delete(id); }
    });
    if (!dur) return setze(1);
    const t0 = performance.now(), tick = t => { const q = Math.min(1, Math.max(0, (t - t0) / dur)); setze(q < .5 ? 2 * q * q : 1 - 2 * (1 - q) * (1 - q)); if (q < 1) this.raf = requestAnimationFrame(tick); };
    setze(0); this.raf = requestAnimationFrame(tick);
  }
}

/* ================= Werkzeug ================= */
const roh = (s, n) => { const v = s.vars.filter(x => x.n === n); return v.length ? (v.find(x => !x.member) || v[0]).v : undefined; };
const V = (s, n) => { const v = roh(s, n); return v === undefined || v === '?' ? undefined : v === 'MIN' ? -Infinity : v === 'MAX' ? Infinity : /^-?[\d.]+$/.test(v) ? +v : v; };
const F = (s, n) => { const a = s.arrays.find(x => x.name === n); return a && a.a; };
const fn = s => (s.stack[s.stack.length - 1] || '').split('(')[0];
const bis = (a, b) => Array.from({ length: Math.max(0, b - a + 1) }, (_, i) => a + i);
const txt = (id, x, y, t, c) => ({ k: 'text', id, x, y, t, c });
const line = (id, a, b, c) => ({ k: 'line', id, x: a[0], y: a[1], x2: b[0], y2: b[1], c });

/* Welcher Wert ist wohin gewandert? alt/neu: Platz -> Wert. Gleiche Werte behalten ihre Identität. */
function wandern(ctx, neu) {
  const alt = ctx.tok || {}, out = {}, frei = []; ctx.n = ctx.n || 0;
  Object.keys(alt).sort((p, q) => (q[0] === 'b') - (p[0] === 'b')).forEach(k => { if (neu[k] === alt[k].v) out[k] = alt[k]; else frei.push(alt[k]); });      // zuerst aus der zweiten Reihe (Zurückkopieren)
  Object.keys(neu).forEach(k => { if (out[k]) return; const i = frei.findIndex(t => t.v === neu[k]); out[k] = i >= 0 ? frei.splice(i, 1)[0] : { id: ++ctx.n, v: neu[k] }; });
  return ctx.tok = out;
}
/* Gleiche Werte auseinanderhalten: a, b, c … je Startplatz, nur für Werte, die mehrfach vorkommen. Der Interpreter merkt sich zu jedem
   Wert, wo er am Anfang stand (Marke); kennt er die Marke, gehört sie zur Identität des Wertes. */
const buchstaben = a => { const L = (Array.isArray(a) ? a : []).map(String), out = {}; L.forEach((v, i) => { const P = L.map((x, k) => x === v ? k : -1).filter(k => k >= 0); if (P.length > 1) out[i] = String.fromCharCode(97 + P.indexOf(i)); }); return out; };
const marken = (s, n) => { const a = s.arrays.find(x => x.name === n); return a && a.m || []; };
const mitMarke = (v, m) => m === undefined ? v : v + '@' + m;
/* Schlusssatz: Ist die Reihenfolge gleicher Werte geblieben? */
function gleicheSatz(A, s, eingabe) {
  const B = buchstaben((eingabe || {}).a), a = F(s, 'a'), M = marken(s, 'a'); if (!a || !Object.keys(B).length || a.some((_, i) => M[i] === undefined)) return '';
  const G = {}; a.forEach((v, i) => { if (B[M[i]]) (G[v] = G[v] || []).push(M[i]); }); const name = (v, m) => v + B[m], schlecht = Object.entries(G).find(([, L]) => L.some((m, k) => k && L[k - 1] > m));
  if (schlecht) { const [v, L] = schlecht, k = L.findIndex((m, q) => q && L[q - 1] > m); return `Aber ${name(v, L[k - 1])} steht jetzt vor ${name(v, L[k])}, am Anfang war es umgekehrt: nicht stabil.`; }
  const [v, L] = Object.entries(G)[0]; return A.stabil === undefined ? `${name(v, L[0])} steht weiter vor ${name(v, L[1])}.` : A.stabil ? `${name(v, L[0])} steht wie am Anfang vor ${name(v, L[1])}: stabil.` : `${name(v, L[0])} steht hier weiter vor ${name(v, L[1])}. Garantiert ist das bei diesem Verfahren aber nicht.`;
}
/* Laufvariablen im Ablauf, in der Seite ein- und ausschaltbar */
const LAUF = { an: true };
const ganz = o => Object.fromEntries(Object.entries(o).filter(([, v]) => Number.isInteger(v)));
/* Zeiger unter den Plätzen */
const zeiger = (ptr, x, y) => { const voll = {}; return Object.entries(ptr || {}).filter(([, i]) => Number.isInteger(i) && x(i) !== null).map(([n, i]) => { voll[i] = (voll[i] || 0) + 1; return txt('zeiger-' + n, x(i), y + (voll[i] - 1) * 17, (voll[i] === 1 ? '▲ ' : '') + n, 'ptr'); }); };

/* Laufvariable neben dem Feld (i = −1 oder i = n): Text am Rand, ohne dafür Platz im Bild zu brauchen */
const amRand = (ptr, n, W, y) => Object.entries(ptr || {}).filter(([, i]) => i < 0 || i >= n).map(([k, i]) => txt('zeiger-' + k, i < 0 ? 38 : W - 38, y, i < 0 ? `◀ ${k} = −${-i}` : `${k} = ${i} ▶`, 'ptr'));

/* Merge: die vier Grenzen a1f, a1l, a2f, a2l unter dem Feld, dazu je Hälfte, was noch offen ist */
const grenzen = (s) => { const [f1, l1, f2, l2] = ['a1f', 'a1l', 'a2f', 'a2l'].map(k => V(s, k)); return [f1, l1, f2, l2].every(Number.isInteger) ? { f1, l1, f2, l2 } : null; };
const GRENZ_H = 114;
function grenzBild(g, n, x, W, y) {
  const items = [], voll = {};
  [['a1f', g.f1, 'halb1'], ['a1l', g.l1, 'halb1'], ['a2f', g.f2, 'halb2'], ['a2l', g.l2, 'halb2']].forEach(([name, i, c]) => {
    if (i < 0 || i >= n) return;
    if (!voll[i]) items.push(txt('spitze' + i, x(i), y, '▲', 'ptr'));
    voll[i] = (voll[i] || 0) + 1; items.push(txt('grenze-' + name, x(i), y + voll[i] * 16, name, c));
  });
  const stand = (wo, nr, f, l) => f > l ? `${wo} leer: a${nr}f = ${f} > a${nr}l = ${l}` : `${wo} offen: Index ${f === l ? f : `${f} bis ${l}`}`;
  items.push(txt('stand1', W / 2, y + 70, stand('links', 1, g.f1, g.l1), 'halb1'), txt('stand2', W / 2, y + 88, stand('rechts', 2, g.f2, g.l2), 'halb2'));
  return items;
}
/* Balkenbild. m: { a:[Werte|null], c:[Klassen], hand, handAt, ptr, range:[f,l,Text], b:[zweite Reihe], bText } */
function balken(m, W) {
  const n = m.a.length, vorne = m.vorne ? .9 : 0, sl = Math.min(74, (W - 12) / (n + vorne)), x0 = (W - sl * (n + vorne)) / 2 + vorne * sl, x = i => i >= -1 && i <= n ? x0 + (i + .5) * sl : null;       // vorne: Platz für einen Zeiger auf Index −1
  const zahlen = [...m.a, ...(m.b || []), m.hand].filter(v => v !== null && v !== undefined).map(Number).filter(Number.isFinite), hi = Math.max(1, ...zahlen, m.max || 0), lo = Math.min(0, ...zahlen);
  const raum = m.b ? 100 : lo < 0 ? 210 : 190, u = raum / (hi - lo), top = m.hebt ? 92 : 52, base = top + hi * u, unten = top + raum, items = [];
  const bar = (id, i, y, v, c, arc, z) => ({ k: 'bar', id: 't' + id, x: x(i), y, w: Math.max(12, sl - (sl > 40 ? 9 : 4)), h: Number.isFinite(+v) ? +v * u : 5, t: v, c, arc, z }), za = m.za || {}, zb = m.zb || {};
  m.a.forEach((v, i) => {
    items.push(txt('i' + i, x(i), unten + (lo < 0 ? 34 : 16), i, 'idx'));
    if (v === null) items.push({ k: 'box', id: 'loch' + i, x: x(i), y: base - 14, w: Math.max(12, sl - 9), h: 28, c: 'loch' });
    else items.push(bar(m.tok['a' + i].id, i, base, v, m.c[i], m.heb && m.heb.includes(i) ? 1 : m.b ? 0 : .5, za[i])); if (m.von && m.von[i] !== undefined) items[items.length - 1].von = { x: x(m.von[i]), y: base };
  });
  if (m.hand !== undefined) {                             // key liegt neben dem Feld: fester Platz über Index j, bis er zurückgeschrieben wird
    const h = m.handAt, li = h > 0; items.push({ ...bar(m.tok.hand.id, h, 50, m.hand, 'hand', 0, m.zh), h: 22, von: { x: x(h), y: base } }, txt('keyname', x(h) + (li ? -1 : 1) * (sl / 2 + 18), 39, 'key', 'ptr'));
  }
  if (lo < 0) items.push(line('null', [x0, base], [x0 + sl * n, base], 'achse'));
  let y = unten + (lo < 0 ? 54 : 38);
  if (m.range) { const [f, l, t, c] = m.range; if (l >= f) { items.push(line('bereich', [x(f) - sl / 2 + 3, y - 10], [x(l) + sl / 2 - 3, y - 10], 'bereich ' + (c || '')), txt('bereich-t', (x(f) + x(l)) / 2, y + 5, t, 'klein')); } y += 22; }
  if (m.range2) { const [f, l, t] = m.range2; items.push(line('best', [x(f) - sl / 2 + 3, y - 4], [x(l) + sl / 2 - 3, y - 4], 'best'), txt('best-t', Math.max(90, Math.min(W - 90, (x(f) + x(l)) / 2)), y + 11, t, 'gut')); }
  if ('range2' in m) y += 28;
  if (m.grenzen) { items.push(...grenzBild(m.grenzen, n, x, W, y + 2)); y += GRENZ_H; }
  else items.push(...zeiger(LAUF.an ? m.ptr : {}, i => m.rand && (i < 0 || i >= n) ? null : x(i), y + 4), ...(LAUF.an && m.rand ? amRand(m.ptr, n, W, y + 21) : [])), y += 28 + (m.ptr && Object.keys(m.ptr).length > 2 ? 24 : 8);
  if (m.b) { const b2 = y + 20 + raum; items.push(txt('reihe2', W / 2, y + 2, m.bText, 'klein')); m.b.forEach((v, i) => { items.push({ k: 'box', id: 'platz' + i, x: x(i), y: b2 + 4, w: Math.max(12, sl - 9), h: 4, r: 2, c: 'boden', o: i >= m.bVon && i <= m.bBis ? 1 : .15 }); if (v !== null) { items.push(bar(m.tok['b' + i].id, i, b2, v, 'neu', 0, zb[i])); if (m.vonB && m.vonB[i] !== undefined) items[items.length - 1].von = { x: x(m.vonB[i]), y: base }; } }); if (LAUF.an) items.push(...zeiger(m.ptrB, x, b2 + 20)); y = b2 + 38; }
  return { H: y + 4, items };
}
/* Sortieren: merkt sich, was fertig ist, und verfolgt die Werte */
const sort = (o) => ({
  bild: balken, farben: o.farben, cap: o.cap, still: o.still, phase: o.phase, start: o.start, ende: o.ende || (() => 'Fertig: Alle Werte sind sortiert.'),
  modell(s, ctx, f) {
    ctx.done = ctx.done || new Set(); ctx.gl = ctx.gl || buchstaben((ctx.eingabe || {}).a); const a = F(s, 'a') || ctx.a; if (F(s, 'a')) ctx.ma = marken(s, 'a'); ctx.a = a; const n = a.length, M = ctx.ma || [], m = { a: [...a], c: Array(n).fill(''), ptr: {} };
    if (f.art === 'mitte') o.male(s, ctx, m, f); if (f.art === 'ende') m.c.fill('fertig'); else ctx.done.forEach(i => { m.c[i] = 'fertig'; });
    if (o.hebt) m.hebt = m.rand = 1; if (o.vorne) m.vorne = 1; if (o.zwei && !m.b) { m.b = Array(n).fill(null); m.bVon = 0; m.bBis = -1; m.bText = ''; }
    const neu = {}, da = new Set(), Mb = m.b ? marken(s, 'anew') : []; m.za = m.a.map((v, i) => { if (v === null) return ''; neu['a' + i] = mitMarke(v, M[i]); da.add(M[i]); return ctx.gl[M[i]] || ''; });
    m.zb = (m.b || []).map((v, i) => { if (v === null) return ''; const q = Mb[i - m.bVon]; neu['b' + i] = mitMarke(v, q); return ctx.gl[q] || ''; });
    if (m.hand !== undefined) { const q = m.handM; neu.hand = mitMarke(m.hand, q); m.zh = ctx.gl[q] || ''; }
    const alt = ctx.tok || {}; m.tok = { ...wandern(ctx, neu) }; m.heb = m.a.map((v, i) => v !== null && alt['a' + i] && m.tok['a' + i].id !== alt['a' + i].id ? i : -1).filter(i => i >= 0);
    m.heb.forEach(i => { if (o.tausch && f.art === 'mitte' && !/fertig/.test(m.c[i])) m.c[i] = 'zug'; });
    m.max = ctx.max = Math.max(ctx.max || 0, ...a.map(Number)); return m;
  },
});
const L = { cmp: ['cmp', 'wird verglichen'], zug: ['zug', 'wird bewegt'], done: ['fertig', 'steht endgültig'], teil: ['neu', 'in sich sortiert, noch nicht endgültig'] };
const S = {}, BAU = {}, konf = A => S[A.id] || (BAU[A.von || A.id] ? S[A.id] = BAU[A.von || A.id](A.opt || { bau: 'folie', ab: false }) : undefined);

BAU['insertion-sort'] = ({ bau }) => { const re = bau === 'min', d = re ? -1 : 1, J = s => { const j = V(s, 'j'), n = V(s, 'n'); return j === undefined && bau === 'rek' && n !== undefined ? n - 1 : j; }; return sort({
  hebt: 1, farben: [['hand', 'key (gemerkter Wert)'], L.cmp, L.zug, L.teil, ['alt', 'alte Kopie, wird noch überschrieben']], start: re ? 'Der letzte Wert allein ist in sich schon sortiert. Los geht es mit dem vorletzten.' : 'Der erste Wert allein ist in sich schon sortiert. Los geht es mit dem zweiten.',
  phase: s => J(s) === undefined || !F(s, 'a') ? '' : re ? `Index ${J(s)} wird einsortiert` : `Wert ${J(s) + 1} von ${F(s, 'a').length}`,
  cap: (s, t) => /^(Der Vergleich beginnt|Zuerst die ersten|Ein einzelner)/.test(t) ? '' : /landet auf/.test(t) ? `key = ${V(s, 'key')} kommt auf Index ${V(s, 'i') + d}. ${J(s) === (re ? 0 : F(s, 'a').length - 1) ? 'Damit ist alles sortiert.' : `Index ${re ? `${J(s)} bis ${F(s, 'a').length - 1}` : `0 bis ${J(s)}`} ist jetzt in sich sortiert.`}` : /herausgenommen/.test(t) ? `${V(s, 'key')} wird in key gemerkt und soll ${re ? 'rechts' : 'links'} einsortiert werden.` : /rückt eins/.test(t) ? `${F(s, 'a')[V(s, 'i')]} wird auf Index ${V(s, 'i') + d} kopiert und steht kurz doppelt da.` : t,
  male(s, c, m, f) {
    const i = V(s, 'i'), j = J(s), n = m.a.length;
    if (/herausgenommen/.test(f.note)) { c.loch = j; c.key = V(s, 'key'); c.keyM = (c.ma || [])[j]; c.keyAt = j; } else if (/rückt eins/.test(f.note)) c.loch = i; else if (/landet/.test(f.note)) c.loch = undefined;
    const zu = c.loch === undefined ? j : j - d; (re ? bis(zu, n - 1) : bis(0, zu)).forEach(k => m.c[k] = 'neu'); if (c.loch !== undefined && (re ? j < c.loch : j > c.loch)) m.c[j] = 'neu';
    if (s.kind === 'cond' && i >= 0 && i < n) m.c[i] = 'cmp'; if (/rückt eins/.test(f.note)) { m.c[i + d] = 'zug'; m.von = { [i + d]: i }; }
    m.ptr = ganz({ i: /herausgenommen/.test(f.note) ? undefined : i, j: V(s, 'j') });
    if (c.loch !== undefined) { m.c[c.loch] = 'alt'; m.hand = String(c.key); m.handM = c.keyM; m.handAt = c.keyAt; }      // Das Feld zeigt immer, was wirklich drinsteht else m.c[i + d] = 'zug';
  },
}); };
BAU['bubble-sort'] = ({ bau, ab }) => { const hi = bau === 'max'; return sort({
  tausch: 1, farben: [L.cmp, L.zug, L.done], start: `Verglichen werden immer zwei Nachbarn, von ${hi ? 'vorne nach hinten' : 'hinten nach vorne'}.`,
  phase: s => V(s, 'i') === undefined ? '' : `Durchlauf ${hi ? F(s, 'a').length - V(s, 'i') : V(s, 'i') + 1} von ${F(s, 'a').length - (hi ? 1 : 0)}`,
  cap: (s, t) => /^Durchlauf/.test(t) ? '' : /^Fertig: Im letzten/.test(t) ? (V(s, 'i') < F(s, 'a').length ? 'Im letzten Durchlauf gab es keinen Tausch: Das Feld ist sortiert, der Rest wird gespart.' : '') : /wandert nach/.test(t) ? (hi ? `${F(s, 'a')[V(s, 'j') + 1]} ist ${ab ? 'kleiner' : 'größer'} und rückt nach hinten.` : `${F(s, 'a')[V(s, 'j')]} ist ${ab ? 'größer' : 'kleiner'} und rückt nach vorne.`) : t,
  male(s, c, m) { const j = V(s, 'j'), i = V(s, 'i'); if (j === undefined) { c.done = new Set(bis(0, m.a.length - 1)); return; } c.done = new Set(hi ? bis(i + 1, m.a.length - 1) : bis(0, i - 1)); m.c[j] = m.c[j + 1] = 'cmp'; m.ptr = { j }; },
}); };
BAU['selection-sort'] = ({ bau, ab }) => { const hi = bau === 'max', name = ab !== hi ? 'max' : 'min', wort = name === 'max' ? 'größte' : 'kleinste'; return sort({
  tausch: 1, farben: [L.cmp, ['pivot', `bisher ${wort}r Wert (${name})`], L.zug, L.done], start: `Gesucht wird immer der ${wort} Wert im noch unsortierten Rest.${hi ? ' Er kommt ans Ende.' : ''}`,
  phase: s => V(s, 'i') === undefined ? '' : `Platz ${V(s, 'i')} wird besetzt`,
  cap: (s, t) => /steht jetzt auf Index/.test(t) ? `Der ${wort} Wert ${F(s, 'a')[V(s, 'i')]} kommt auf Index ${V(s, 'i')}.${bau === 'stabil' ? ' Der Rest rückt eins nach rechts.' : ''}` : s.kind === 'cond' && V(s, 'j') === V(s, 'i') ? '' : t,
  male(s, c, m) { const i = V(s, 'i'), j = V(s, 'j'), k = V(s, name), z = s.kind !== 'cond', n = m.a.length; c.done = new Set(hi ? bis(z ? i : i + 1, n - 1) : bis(0, z ? i : i - 1)); m.ptr = z ? { i } : { i, j, [name]: k }; if (!z) { m.c[k] = 'pivot'; m.c[j] = 'cmp'; } },
}); };
/* Quicksort: Grenzen des Aufrufs, der auf diesen wartet. Der rechte Teil endet dort, wo auch der wartende Aufruf endet. */
const wartend = s => { const K = (s.kette || []).filter(x => /^Quicksort\(/.test(x.label)), g = K.length > 1 && /f=(-?\d+), ?l=(-?\d+)/.exec(K[K.length - 2].label); return g ? { f: +g[1], l: +g[2] } : null; };
const leer = (f, l) => `Leeres Teilfeld: f = ${f} ist größer als l = ${String(l).replace('-', '−')}`;
BAU['quicksort'] = ({ bau, ab }) => { const amEnde = bau === 'letztes', vorab = bau === 'zufall' || bau === 'median', LE = ab ? '≥' : '≤'; return sort({
  tausch: 1, vorne: amEnde, farben: [['pivot', 'Pivot'], L.cmp, ['klein', `${LE} Pivot`], ['gross', `${ab ? '<' : '>'} Pivot`], L.zug, L.done], start: `${amEnde ? 'Das letzte Element wird zum Pivot.' : bau === 'zufall' ? 'Ein zufälliges Element wird zum Pivot.' : bau === 'median' ? 'Der mittlere Wert aus erstem, mittlerem und letztem Element wird zum Pivot.' : 'Das erste Element wird zum Pivot.'} Dann wird das Feld geteilt: links „${ab ? 'mindestens' : 'höchstens'} so groß“, rechts „${ab ? 'kleiner' : 'größer'}“.`,
  phase: s => V(s, 'f') === undefined ? '' : V(s, 'f') > V(s, 'l') ? 'Leeres Teilfeld' : `Teilfeld ${V(s, 'f')} bis ${V(s, 'l')}`,
  cap(s, t) {
    const f = V(s, 'f'), l = V(s, 'l'), i = V(s, 'i'), w = wartend(s), seite = !w ? 'Neues Teilfeld' : l === w.l ? `Links vom Pivot ist alles fertig. Jetzt kommt der rechte Teil von ${w.f} bis ${w.l}:` : `Jetzt kommt der linke Teil von ${w.f} bis ${w.l}:`;
    if (fn(s) === 'Quicksort') return s.kind !== 'cond' ? '' : s.res ? `${seite}${w ? '' : ' von'} Index ${f} bis ${l}. ${vorab ? 'Jetzt wird das Pivot gewählt.' : `Pivot ist das ${amEnde ? 'letzte' : 'erste'} Element, ${F(s, 'a')[amEnde ? l : f]}.`}` : f === l ? `Teilfeld mit nur einem Wert: ${F(s, 'a')[f]} steht schon richtig.` : f > l ? `${leer(f, l)}. ${w && l === w.l ? 'Rechts' : 'Links'} vom Pivot liegt nichts, also ist nichts zu tun.` : '';
    if (s.kind === 'cond') return i === f && !amEnde ? '' : `${F(s, 'a')[i]} ist ${s.res ? `${ab ? 'mindestens' : 'höchstens'} so groß wie` : `${ab ? 'kleiner' : 'größer'} als`} das Pivot ${V(s, 'pivot')}.${s.res ? '' : ' Bleibt rechts.'}`;
    if (/^Bis Index/.test(t)) return i === V(s, 'p') ? '' : `${F(s, 'a')[V(s, 'p')]} kommt nach links zu den ${ab ? 'großen' : 'kleinen'} Werten.`;
    return t.replace(/ und bleibt dort für immer/, ' und steht damit endgültig richtig');
  },
  male(s, c, m, f) {
    const a = V(s, 'f'), l = V(s, 'l'), i = V(s, 'i'), p = V(s, 'p'); m.range = [a, l, 'Teilfeld']; m.a.forEach((_, k) => { if (k < a || k > l) m.c[k] = 'aus'; });
    if (fn(s) === 'Quicksort') { if (a === l) c.done.add(a); else if (a < l && !vorab) m.c[amEnde ? l : a] = 'pivot'; return; }
    if (/endgültig/.test(f.cap)) { c.done.add(p); bis(a, p - 1).forEach(k => m.c[k] = 'klein'); bis(p + 1, l).forEach(k => m.c[k] = 'gross'); return; }
    if (i === undefined) { m.c[a] = 'pivot'; return; }
    m.c[amEnde ? l : a] = 'pivot'; bis(amEnde ? a : a + 1, p).forEach(k => m.c[k] = 'klein'); bis(p + 1, s.kind === 'cond' ? i - 1 : i).forEach(k => m.c[k] = 'gross'); if (s.kind === 'cond') m.c[i] = 'cmp'; m.ptr = { i, p };
  },
}); };
BAU['merge-sort'] = ({ bau }) => { return sort({
  zwei: 1, farben: [['cmp', 'werden verglichen'], ['klein', 'linke Hälfte'], ['gross', 'rechte Hälfte'], ['neu', 'gemischt in anew'], ['alt', 'schon nach anew kopiert']], start: bau === 'iter' ? 'Einzelne Werte sind schon sortiert. Gemischt wird in Runden: erst Länge 1, dann 2, dann 4.' : 'Erst wird halbiert, bis nur einzelne Werte übrig sind. Dann wird gemischt.',
  phase: s => V(s, 'f') === undefined || V(s, 'l') === undefined ? '' : `Teilfeld ${V(s, 'f')} bis ${V(s, 'l')}`,
  still: s => fn(s) === 'Merge' && /^anew\[i\]=/.test(s.src),
  cap(s, t) {
    const f = V(s, 'f'), l = V(s, 'l');
    if (/wird geteilt/.test(t)) return `Teilfeld ${f} bis ${l} wird halbiert.`; if (/^Rechte Teilfolge/.test(t)) return `Jetzt mischen: links Index ${f} bis ${V(s, 'a1l')}, rechts ${V(s, 'a2f')} bis ${l}. Beide sind schon sortiert.`;
    if (/^(Links liegen noch|Links ist alles|Rechts liegen auch|Rechts ist alles|Linke Teilfolge|Ein einzelner|Die rechte Hälfte beginnt|Die linke Hälfte endet|Das letzte Teilfeld|Das Teilfeld reicht|Ein Teilfeld umfasst)/.test(t)) return ''; if (/ist jetzt sortiert/.test(t)) return `Zurückkopieren: Teilfeld ${f} bis ${l} ist jetzt sortiert.`;
    if (fn(s) === 'Merge' && s.kind === 'stmt' && !t && /^anew\[i\]=/.test(s.src)) return `${F(s, 'anew')[V(s, 'i')]} kommt nach unten.`; return t.replace(' (bei Gleichheit auch, daher stabil)', '');
  },
  male(s, c, m, f) {
    const a = V(s, 'f'), l = V(s, 'l'), i1 = V(s, 'a1f'), i2 = V(s, 'a2f'), n = m.a.length, fertig = /Zurückkopieren/.test(f.cap); if (a === undefined || l === undefined) return; m.a.forEach((_, k) => { if (k < a || k > l) m.c[k] = 'aus'; }); m.range = [a, l, 'Teilfeld'];
    const mitte = i1 !== undefined && !fertig ? V(s, 'a1l') + 1 : bau === 'mitte' ? Math.floor((a + l) / 2) + 1 : Math.floor((a + l + 1) / 2);
    if (fertig) { bis(a, l).forEach(k => m.c[k] = 'neu'); return; }
    bis(a, mitte - 1).forEach(k => m.c[k] = 'klein'); bis(mitte, l).forEach(k => m.c[k] = 'gross'); if (i1 === undefined || i2 === undefined) return;
    m.b = Array(n).fill(null); m.bVon = a; m.bBis = l; m.bText = 'neues Feld anew'; { const q = V(s, 'i'); m.ptrB = Number.isInteger(q) && a + q <= l ? { i: a + q } : {}; } m.grenzen = grenzen(s); const w = F(s, 'anew') || [], z = i1 - a + i2 - mitte;
    const weg = bis(a, i1 - 1).concat(bis(mitte, i2 - 1)), Mn = marken(s, 'anew'); weg.forEach(k => m.c[k] = 'alt'); m.vonB = {}; bis(0, z - 1).forEach(k => { m.b[a + k] = w[k]; const q = weg.find(p => String(m.a[p]) === String(w[k]) && (c.ma || [])[p] === Mn[k]); if (q !== undefined) m.vonB[a + k] = q; }); if (s.kind === 'cond') m.c[i1] = m.c[i2] = 'cmp';
  },
}); };
/* Heap: Baum und Feld zeigen dieselben Werte */
const baumXY = (n, W, y0, dy) => i => { const d = Math.floor(Math.log2(i + 1)), k = i + 1 - 2 ** d; return [W * (k + .5) / 2 ** d, y0 + d * dy]; };
/* Satz zu Heapify, gleich für Max und Min */
function heapSatz(s, t, ab) {
  if (!/^(Die Heap-Eigenschaft ist verletzt|Heap-Eigenschaft erfüllt)/.test(t)) return '';
  const a = F(s, 'a'), r = V(s, 'root'), g = V(s, ab ? 'smallest' : 'largest');
  return s.res ? `${a[r]} hat einen ${ab ? 'kleineren' : 'größeren'} Nachfolger (${a[g]}). Das verletzt die Heap-Eigenschaft.` : 2 * r + 1 > V(s, 'l') ? `${a[r]} hat keinen Nachfolger mehr im Heap. Passt.` : `${a[r]} ist ${ab ? 'höchstens' : 'mindestens'} so groß wie seine Nachfolger. Passt.`;
}
function heapRolle(m, s, fein, end) {
  const r = V(s, 'root');
  m.c[r] = 'klein'; m.rolle = { [r]: 'root' }; const von = V(s, 'f'), bis1 = V(s, 'l'), L1 = V(s, 'left'), R1 = V(s, 'right');
  if (Number.isInteger(L1) && Number.isInteger(R1)) { [[L1, 'left'], [R1, 'right']].forEach(([i, n]) => { if (i <= bis1) m.rolle[i] = n; }); const da = i => i > bis1 ? ` (> l = ${bis1}, gibt es nicht)` : ''; m.formel = [`left = ${von}+(${r}-${von})*2+1 = ${L1}${da(L1)}`, `right = ${von}+(${r}-${von})*2+2 = ${R1}${da(R1)}`]; }
  if (s.kind === 'cond') (fein ? s.acc.map(q => q[1]) : [r, 2 * r + 1, 2 * r + 2]).forEach(i => { if (i <= end) m.c[i] = 'cmp'; });
}
function heapBild(m, W) {
  const n = m.a.length, t = Math.floor(Math.log2(n)), B = Math.min(W, 760), P = baumXY(n, B, 36, 76), o = (W - B) / 2, xy = i => { const p = P(i); return [p[0] + o, p[1]]; }, r = Math.max(9, Math.min(21, B / 2 ** t / 2 - 7)), items = [], sl = Math.min(58, (W - 8) / n), x0 = (W - sl * n) / 2, y = 36 + t * 76 + 112;
  (m.formel || []).forEach((z, k) => items.push(txt('formel' + k, W / 2, y - 62 + k * 19, W < 460 ? z.replace(/ \(> l = -?\d+, gibt es nicht\)/, ' > l, fehlt').replace('Index 0 ist die Wurzel und hat keinen Vorgänger', 'Index 0: Wurzel, kein Vorgänger') : z, 'klein')));
  for (let i = 0; i < n; i++) { if (i <= m.end) { if (i) items.push(line('k' + i, xy((i - 1) >> 1), xy(i))); items.push({ k: 'node', id: 'n' + m.tok['a' + i].id, x: xy(i)[0], y: xy(i)[1], r, t: m.a[i], z: m.z && m.z[i], c: m.c[i] }, txt('nr' + i, xy(i)[0] - r - 7, xy(i)[1], i, 'idx')); if (m.rolle && m.rolle[i]) items.push(txt('rolle-' + m.rolle[i], xy(i)[0], xy(i)[1] + r + 10, m.rolle[i], 'ptr rolle')); }
  if (!m.zeig || m.zeig(i)) items.push({ k: 'box', id: 'c' + m.tok['a' + i].id, x: x0 + (i + .5) * sl, y, w: sl - 5, h: 36, t: m.a[i], z: m.z && m.z[i], c: m.c[i], arc: 1 }); items.push(txt('i' + i, x0 + (i + .5) * sl, y + 32, i, 'idx')); }
  if (m.ptr) { if (LAUF.an) items.push(...zeiger(m.ptr, i => i >= 0 && i < n ? x0 + (i + .5) * sl : null, y + 50)); return { H: y + 98, items }; }
  return { H: y + 46, items };
}
BAU['heap-sort'] = ({ ab }) => { const X = ab ? 'Min' : 'Max', Xum = ab ? 'Minimum' : 'Maximum'; return {
  farben: [['klein', 'root: Knoten in Arbeit'], ['cmp', 'wird geprüft'], L.zug, ['heapok', 'hier stimmt der Heap schon'], L.done], start: 'Das Feld als Baum gelesen: Die Nachfolger von Index i stehen auf 2i+1 und 2i+2.', ende: () => 'Fertig: Alle Werte sind sortiert.',
  phase: (s, c) => c.zwei ? `Phase 2: ${Xum} nach hinten tauschen` : `Phase 1: ${X}-Heap aufbauen`,
  cap(s, t) {
    const a = F(s, 'a'), h = heapSatz(s, t, ab); if (h) return h;
    if (/steigt auf/.test(t)) return t; if (/^Das M(ax|in)imum .* kommt/.test(t)) return t; if (/^Das M(ax|in)imum steht jetzt vorne/.test(t)) return `Der ${X}-Heap ist fertig. Das ${Xum} ${a[0]} steht ganz oben.`; return '';
  },
  modell(s, c, f) {
    const a = F(s, 'a') || c.a; if (F(s, 'a')) c.ma = marken(s, 'a'); c.gl = c.gl || buchstaben((c.eingabe || {}).a); c.a = a; c.done = c.done || new Set(); if (c.end === undefined) c.end = a.length - 1; const m = { a, c: Array(a.length).fill(''), z: a.map((_, i) => c.gl[c.ma[i]] || '') };
    if (/M(ax|in)-Heap ist fertig/.test(f.cap)) c.zwei = 1; if (/endgültige Stelle/.test(f.cap)) { c.end = V(s, 'i') - 1; c.done.add(V(s, 'i')); }
    const wo = fn(s), K = s.kette || [], r = V(s, 'root'), fein = f.art === 'fein';
    if (wo === 'HeapSort' && s.kind === 'stmt' && /^BuildHeap/.test(s.src)) c.zwei = 1;
    if (wo === 'HeapSort' && s.kind === 'stmt' && /^swap/.test(s.src)) { c.end = V(s, 'i') - 1; c.done.add(V(s, 'i')); }
    // Phase 1: Alles hinter dem Knoten, den BuildHeap gerade bearbeitet, ist schon ein Heap (auf der Folie grau)
    if (wo === 'BuildHeap' && Number.isInteger(V(s, 'i'))) c.bei = V(s, 'i') + (/^Heapify/.test(s.src) ? -1 : 0); else if (wo === 'Heapify' && K.length > 1 && /^BuildHeap/.test(K[K.length - 2].label)) c.bei = r;
    if (!c.zwei && c.bei !== undefined) m.c.forEach((_, i) => { if (i > c.bei) m.c[i] = 'heapok'; });
    const alt = c.tok || {}; m.tok = { ...wandern(c, Object.fromEntries(a.map((v, i) => ['a' + i, mitMarke(v, c.ma[i])]))) };
    m.ptr = f.art === 'mitte' || fein ? ganz(wo === 'Heapify' ? { root: r, [ab ? 'smallest' : 'largest']: V(s, ab ? 'smallest' : 'largest'), l: V(s, 'l') } : { i: V(s, 'i') }) : {};
    if (f.art !== 'ende' && r !== undefined) heapRolle(m, s, fein, c.end);
    if (f.art === 'mitte' || fein) a.forEach((_, i) => { if (alt['a' + i] && alt['a' + i].id !== m.tok['a' + i].id) m.c[i] = 'zug'; });
    c.done.forEach(i => m.c[i] = 'fertig'); if (f.art === 'ende') m.c.fill('fertig'); m.end = f.art === 'ende' ? -1 : c.end; return m;
  },
  bild: heapBild,
}; };
/* Heap-Operationen: einmal durch alle Schritte gehen und merken, welche Operation läuft und wie weit der Heap reicht */
BAU['heap-ops'] = ({ ab }) => { const X = ab ? 'Min' : 'Max', Xum = ab ? 'Minimum' : 'Maximum'; return {
  farben: [['klein', 'dieser Wert wird bewegt'], ['cmp', 'wird verglichen'], L.zug, ['fertig', 'herausgenommen']], start: `${X}-Heap: Jeder Knoten ist ${ab ? 'höchstens' : 'mindestens'} so groß wie seine Nachfolger. Ganz oben steht das ${Xum}.`,
  marke(steps, o) {
    let k = 0, end = o.eingabe.a.length - 1, weg = -1, name = '';
    steps.forEach(s => {
      const n = V(s, 'n'), wo = fn(s), tief = (s.kette || []).length;
      if (s.kind === 'call' && tief === 1) { k++; name = wo; weg = -1; if (n !== undefined) end = n - 1; if (o.own && wo === 'Insert') end = n; }
      if (tief === 1 && s.kind === 'stmt') { if (wo === 'Insert' && /^a\[n\]=/.test(s.src)) end = n; if (/^(Extract|Remove)/.test(wo) && /^swap/.test(s.src)) { end = n - 2; weg = n - 1; } }
      s.hp = { k, name, end, weg };
    }); steps.forEach(s => s.hp.von = k);
  },
  phase: s => s.hp.name ? `Operation ${s.hp.k} von ${s.hp.von}: ${s.hp.name}` : '',
  still: s => s.kind === 'call' && s.hp.name !== Xum && (s.kette || []).length === 1,
  capStill(s) {
    const a = F(s, 'a'), i = V(s, 'i'), n = V(s, 'n'), w = fn(s);
    return /^Extract/.test(w) ? `${w}: Das ${Xum} ${a[0]} steht in der Wurzel und soll heraus.` : w === 'Insert' ? `Insert: ${V(s, 'k')} soll in den Heap.` : w === 'Remove' ? `Remove: Index ${i} mit dem Wert ${a[i]} soll heraus.` : `${w}: Auf Index ${i} soll aus ${a[i]} der Wert ${V(s, 'k')} werden.`;
  },
  cap: (s, t) => heapSatz(s, t, ab) || (fn(s) === 'Heapify' ? (/steigt auf/.test(t) ? t : '') : t),
  modell(s, c, f) {
    const a = F(s, 'a') || c.a, end = s.hp.end, weg = s.hp.weg, m = { a, c: Array(a.length).fill(''), end, zeig: i => i <= end || i === weg }, wo = fn(s), fein = f.art === 'fein', i = V(s, 'i'); c.a = a;
    if (F(s, 'a')) c.ma = marken(s, 'a'); const alt = c.tok || {}; m.tok = { ...wandern(c, Object.fromEntries(a.map((v, k) => ['a' + k, mitMarke(v, c.ma[k])]))) };
    if (f.art === 'mitte' || fein) {
      if (V(s, 'root') !== undefined) heapRolle(m, s, fein, end);
      else if (wo === 'NachOben' && i <= end) { const p = (i - 1) >> 1; m.c[i] = 'klein'; m.rolle = { [i]: 'i' }; if (i > 0) { m.rolle[p] = 'Vorgänger'; if (s.kind === 'cond') m.c[i] = m.c[p] = 'cmp'; } m.formel = [i > 0 ? `Vorgänger von ${i}: (${i}-1)/2 = ${p}` : 'Index 0 ist die Wurzel und hat keinen Vorgänger']; }
      else if (/^(DecreaseKey|IncreaseKey|Remove)$/.test(wo) && i <= end) { m.c[i] = 'klein'; m.rolle = { [i]: 'i' }; }
      else if (/^(Extract|M(in|ax)imum)/.test(wo) && weg < 0) m.c[0] = 'klein';
      a.forEach((_, k) => { if (alt['a' + k] && alt['a' + k].id !== m.tok['a' + k].id) m.c[k] = 'zug'; });
    }
    if (weg >= 0) m.c[weg] = 'fertig'; return m;
  },
  bild: heapBild, ende: s => s.hp.end < 0 ? 'Fertig: Der Heap ist jetzt leer.' : `Fertig: Der Heap hat ${s.hp.end + 1} ${s.hp.end ? 'Werte' : 'Wert'}. Als Feld: ${(F(s, 'a') || []).slice(0, s.hp.end + 1).join(', ')}.`,
}; };
/* Count Sort mit Summen: drei Felder untereinander */
const summenSzene = ab => ({
  farben: [['cmp', 'wird gelesen'], ['zug', 'wurde geschrieben'], ['fertig', 'fertig']], start: 'Erst zählen, dann aufsummieren. Danach sagt bin für jeden Wert, wo er hingehört.', ende: () => 'Fertig: b wird nach a kopiert, alles ist sortiert.',
  phase: (s, c) => ['Phase 1: Zählen', 'Phase 2: Aufsummieren', 'Phase 3: Einordnen von hinten'][c.teil || 0],
  cap: (s, t) => /kommt jetzt/.test(t) ? t.replace('kommt jetzt', 'gefunden: kommt jetzt') : t,
  modell(s, c, f) {
    const a = F(s, 'a') || c.a, null0 = x => x.map(v => v === '?' ? '0' : v), bin = null0(F(s, 'bin') || c.bin || Array(Math.max(...a) + 1).fill('0')), i = V(s, 'i'), b = F(s, 'b') || c.b || a.map(() => '0'), gl = c.gl = c.gl || buchstaben((c.eingabe || {}).a), Z = (n, x) => x.map((_, k) => gl[marken(s, n)[k]] || ''); c.a = a; c.bin = bin; c.b = b; c.voll = c.voll || new Set();
    const m = { a, bin, ca: a.map(() => ''), cb: bin.map(() => 'neu'), cz: b.map(() => ''), za: Z('a', a), zz: Z('b', b) };
    m.zi = f.art === 'mitte' ? i : undefined; if (f.art === 'mitte') { if (/^gefunden|kommt jetzt/.test(f.note)) { c.teil = 0; m.ca[i] = 'cmp'; m.cb[+a[i]] = 'zug'; } else if (/Werte sind/.test(f.note)) { c.teil = 1; m.cb[i] = 'zug'; m.cb[ab ? i + 1 : i - 1] = 'cmp'; } else { c.teil = 2; m.ca[i] = 'cmp'; m.cb[+a[i]] = 'cmp'; c.voll.add(+bin[+a[i]]); } }
    m.zr = c.teil === 1 ? 'b' : 'a'; m.b = b.map((v, k) => c.voll.has(k) ? v : null); c.voll.forEach(k => m.cz[k] = 'fertig'); if (c.teil === 2 && f.art === 'mitte') m.cz[+bin[+a[i]]] = 'zug'; if (f.art === 'ende') m.ca.fill('fertig'); return m;
  },
  bild(m, W) {
    const items = [], k = m.bin.length, sb = Math.max(30, Math.min(58, (W - 8) / k)), G = Math.max(W, sb * k + 8), an = ['zug', 'cmp'].map(c => m.cb.indexOf(c)).find(i => i >= 0), fokus = G > W ? Math.max(W / 2, Math.min(G - W / 2, an === undefined ? 0 : (G - sb * k) / 2 + (an + .5) * sb)) : W / 2;
    const reihe = (pre, titel, A, C, y, Z = []) => { const n = A.length, sl = pre === 'b' ? sb : Math.min(58, (W - 8) / n), x0 = pre === 'b' ? (G - sb * k) / 2 : fokus - sl * n / 2; items.push(txt(pre + 't', fokus, y, titel, 'klein')); A.forEach((v, i) => { items.push(v === null ? { k: 'box', id: pre + 'l' + i, x: x0 + (i + .5) * sl, y: y + 34, w: sl - 5, h: 36, c: 'loch' } : { k: 'box', id: pre + i, x: x0 + (i + .5) * sl, y: y + 34, w: sl - 5, h: 36, t: v, z: Z[i], c: C[i] }, txt(pre + 'i' + i, x0 + (i + .5) * sl, y + 66, i, 'idx')); }); if (LAUF.an && m.zr === pre) items.push(...zeiger(ganz({ i: m.zi }), i => i >= 0 && i < n ? x0 + (i + .5) * sl : null, y + 82)); };
    reihe('a', 'Feld a', m.a, m.ca, 14, m.za); reihe('b', 'Feld bin (Index = Wert)', m.bin, m.cb, 116); reihe('z', 'Feld b', m.b, m.cz, 218, m.zz); return { H: 300, W: G, fokus, items };
  },
});
BAU['count-sort'] = ({ bau, ab }) => { const ab0 = bau === 'schnell' ? 0 : 1; if (bau === 'stabil') return summenSzene(ab); return {
  farben: [['cmp', 'wird gerade gezählt'], ['neu', 'Anzahl im Feld bin'], L.done], start: 'Zuerst wird gezählt, wie oft jeder Wert vorkommt. Verglichen wird nichts.', ende: () => 'Fertig: Alle Werte stehen sortiert im Feld.',
  phase: (s, c) => c.zwei ? 'Phase 2: Zurückschreiben' : 'Phase 1: Zählen',
  cap: (s, t) => /kommt jetzt/.test(t) ? t.replace('kommt jetzt', 'gefunden: kommt jetzt') : /kommt nicht/.test(t) ? `Von Wert ${V(s, 'j')} ist nichts (mehr) da, weiter.` : /zurückgeschrieben/.test(t) ? `${V(s, 'j')} kommt auf Index ${V(s, 'i') - 1 + ab0}.` : '',
  modell(s, c, f) {
    const a = F(s, 'a') || c.a, bin = F(s, 'bin') || c.bin || Array(Math.max(...a) + 1).fill('0'), i = V(s, 'i'), j = V(s, 'j'); c.a = a; c.bin = bin; const m = { a, c: Array(a.length).fill(''), bin: bin.map(x => x === '?' ? 0 : +x) };
    if (/^\d+ kommt auf|ist nichts/.test(f.cap)) c.zwei = 1; if (f.art === 'mitte') { m.i = i; if (!c.zwei) { m.c[i] = 'cmp'; m.neu = +a[i]; m.aus = i; } else { a.forEach((_, k) => m.c[k] = k < i || (ab0 && k === i && /kommt auf/.test(f.cap)) ? 'fertig' : 'aus'); m.j = j; } } if (f.art === 'ende') { m.c.fill('fertig'); m.bin.fill(0); } return m;
  },
  bild(m, W) {
    const n = m.a.length, sl = Math.min(58, (W - 8) / n), k = m.bin.length - ab0, sb = Math.max(30, Math.min(70, (W - 8) / k)), G = Math.max(W, sb * k + 8), b0 = (G - sb * k) / 2, wo = m.neu !== undefined ? m.neu : m.j, fokus = G > W ? Math.max(W / 2, Math.min(G - W / 2, wo === undefined ? 0 : b0 + (wo - ab0 + .5) * sb)) : W / 2, x0 = fokus - sl * n / 2, hoch = Math.min(24, 130 / Math.max(3, n / 2)), Y = 262, items = [txt('ta', fokus, 14, 'Feld a', 'klein'), txt('tb', fokus, 108, 'Feld bin: ein Stapel je Wert', 'klein')];
    m.a.forEach((v, i) => items.push({ k: 'box', id: 'a' + i, x: x0 + (i + .5) * sl, y: 46, w: sl - 5, h: 36, t: v, c: m.c[i] }, txt('i' + i, x0 + (i + .5) * sl, 78, i, 'idx')));
    for (let w = ab0; w < k + ab0; w++) { const x = b0 + (w - ab0 + .5) * sb; items.push({ k: 'box', id: 'fach' + w, x, y: Y + 3, w: sb - 6, h: 4, r: 2, c: 'boden' }, txt('w' + w, x, Y + 20, sb < 58 ? w : 'Wert ' + w, w === m.j ? 'ptr' : 'idx'), txt('z' + w, x, Y + 40, m.bin[w] + '×', 'klein')); for (let q = 0; q < m.bin[w]; q++) items.push({ k: 'box', id: 'b' + w + '-' + q, x, y: Y - 2 - (q + .5) * hoch, w: sb - 12, h: hoch - 3, r: 4, c: 'neu', von: m.neu === w ? { x: x0 + (m.aus + .5) * sl, y: 46 } : {} }); }
    if (LAUF.an) { items.push(...zeiger(ganz({ i: m.i }), i => i >= 0 && i < n ? x0 + (i + .5) * sl : null, 93), ...zeiger(ganz({ j: m.j }), i => i >= ab0 && i < k + ab0 ? b0 + (i - ab0 + .5) * sb : null, Y + 58)); }
    return { H: Y + 70, W: G, fokus, items };
  },
}; };
BAU['map-sort'] = () => { return {
  farben: [['hand', 'wird einsortiert'], ['cmp', 'geprüfte Position'], ['neu', 'liegt in bin']], start: 'Jeder Wert bekommt einen ausgerechneten Platz im Feld bin.', ende: () => 'Fertig: bin ohne Lücken zurückkopiert ergibt das sortierte Feld.',
  phase: (s, c) => V(s, 'insert') === undefined ? '' : `Wert ${V(s, 'i') + 1} von ${(F(s, 'a') || []).length}`,
  cap: (s, t) => /^Mittlerer/.test(t) ? t : /gehört ungefähr/.test(t) ? t : /^Besetzt/.test(t) ? t : /^Kein Ausweichen|ist frei/.test(t) ? '' : /ist besetzt/.test(t) ? `Position ${V(s, 't')} ist besetzt. ${V(s, 'left') ? 'Links' : 'Rechts'} weitersuchen und dabei die Ordnung halten.` : t,
  modell(s, c, f) {
    const a = F(s, 'a') || c.a, b = F(s, 'bin') || c.b || a.map(() => '-1'), i = V(s, 'i'), t = V(s, 't'), ins = V(s, 'insert'); c.a = a; c.b = b; const gl = c.gl = c.gl || buchstaben((c.eingabe || {}).a), Ma = marken(s, 'a'), Mb = marken(s, 'bin'), m = { a, b, ca: a.map(() => ''), cb: b.map(() => 'neu'), za: a.map((_, k) => gl[Ma[k]] || ''), zb: b.map((_, k) => gl[Mb[k]] || '') }, neu = {};
    b.forEach((v, k) => { if (v !== '-1' && v !== '?') neu['b' + k] = mitMarke(v, Mb[k]); }); if (f.art === 'mitte' && ins !== undefined) { m.ca = a.map((_, k) => k < i ? 'aus' : k === i ? 'cmp' : ''); if (!/steht jetzt/.test(f.cap)) { const q = bis(0, i).find(k => !Mb.includes(k)); neu.hand = mitMarke(String(ins), q); m.zh = gl[q] || ''; m.hand = String(ins); m.t = t; } m.cb[t] = /steht jetzt/.test(f.cap) ? 'zug' : 'cmp'; }
    if (f.art === 'ende') m.ca.fill('fertig'); m.belegt = neu; m.tok = { ...wandern(c, neu) }; m.i = i; m.lauf = f.art === 'mitte' ? { i, t } : {}; return m;
  },
  bild(m, W) {
    const n = m.a.length, k = m.b.length, sl = Math.min(62, (W - 8) / n), x0 = (W - sl * n) / 2, sb = Math.min(62, (W - 8) / k), b0 = (W - sb * k) / 2, xb = i => b0 + (i + .5) * sb, items = [txt('ta', W / 2, 14, 'Feld a', 'klein'), txt('tb', W / 2, 264, 'Feld bin', 'klein')];
    m.a.forEach((v, i) => items.push({ k: 'box', id: 'a' + i, x: x0 + (i + .5) * sl, y: 46, w: sl - 5, h: 36, t: v, z: m.za[i], c: m.ca[i] }));
    m.b.forEach((v, i) => { items.push({ k: 'box', id: 'platz' + i, x: xb(i), y: 196, w: sb - 5, h: 40, c: 'loch' + (m.t === i ? ' ziel' : '') }, txt('i' + i, xb(i), 228, i, 'idx')); if (m.belegt['b' + i] !== undefined) items.push({ k: 'box', id: 't' + m.tok['b' + i].id, x: xb(i), y: 196, w: sb - 9, h: 36, t: v, z: m.zb[i], c: m.cb[i], arc: .6 }); });
    if (m.belegt.hand !== undefined) items.push({ k: 'box', id: 't' + m.tok.hand.id, x: xb(m.t), y: 128, w: sb - 9, h: 36, t: m.hand, z: m.zh, c: 'hand', von: { x: x0 + (m.i + .5) * sl, y: 46 } }); if (LAUF.an) { items.push(...zeiger(ganz({ i: m.lauf.i }), i => i >= 0 && i < n ? x0 + (i + .5) * sl : null, 78), ...zeiger(ganz({ t: m.lauf.t }), i => i >= 0 && i < k ? xb(i) : null, 245)); } return { H: 280, items };
  },
}; };

/* ================= ggT, Fibonacci, Hanoi ================= */
S.ggt = {
  farben: [['klein', 'a'], ['neu', 'b'], ['zug', 'Rest r']], start: 'Wie oft passt b in a, und was bleibt übrig?', ende: (s, r) => `Fertig: Der ggT ist ${r}.`, phase: () => '',
  cap: (s, t, c) => /^Rest der/.test(t) ? `${V(s, 'b')} passt ${Math.floor(V(s, 'a') / V(s, 'b'))}-mal in ${V(s, 'a')}, Rest ${V(s, 'r')}.` : /^r ist noch/.test(t) ? `Weiter mit a = ${V(s, 'a')} und b = ${V(s, 'b')}.` : /^r ist 0/.test(t) ? `Der Rest ist 0. Übrig bleibt a = ${V(s, 'a')}.` : '',
  modell(s, c, f) { const a = V(s, 'a'), b = V(s, 'b'), r = V(s, 'r'); c.max = Math.max(c.max || 0, a || 0, b || 0); return { a, b, r, rest: /passt/.test(f.cap), max: c.max, ende: f.art === 'ende' }; },
  bild(m, W) {
    const u = (Math.min(W, 860) - 60) / m.max, x0 = (W - u * m.max) / 2, items = [], st = (id, von, w, y, t, c) => items.push({ k: 'box', id, x: x0 + (von + w / 2) * u, y, w: Math.max(4, w * u - 3), h: 54, t, c });
    items.push(txt('la', x0 + 24, 20, 'a = ' + m.a, 'klein links')); st('a', 0, m.a, 60, m.a, m.ende ? 'fertig' : 'klein');
    if (!m.ende) items.push(txt('lb', x0 + 24, 118, 'b = ' + m.b, 'klein links'));
    if (m.rest) { const q = Math.floor(m.a / m.b); bis(0, Math.min(q, 40) - 1).forEach(k => st('b' + k, k * m.b, m.b, 158, m.b, 'neu')); if (m.r) st('r', q * m.b, m.r, 158, m.r, 'zug'); } else if (m.b > 0 && !m.ende) st('b0', 0, m.b, 158, m.b, 'neu'); return { H: 206, items };
  },
};
S.fib = {
  farben: [['klein', 'f1'], ['gross', 'f2'], ['zug', 'neues Ergebnis']], start: 'Die ersten beiden Zahlen sind 1 und 1. Jede weitere ist die Summe der letzten beiden.', ende: (s, r) => `Fertig: Das Ergebnis ist ${r}.`, phase: () => '',
  cap: (s, t) => /Fibonacci-Zahl ist/.test(t) ? `${V(s, 'f1')} + ${V(s, 'f2')} = ${V(s, 'result')}. Das ist die ${V(s, 'i')}. Fibonacci-Zahl.` : /^f2 rückt/.test(t) ? 'f1 und f2 rücken um eins weiter.' : '',
  modell(s, c, f) { c.w = c.w || ['1', '1']; const i = V(s, 'i') || 2; if (/Fibonacci-Zahl\.$/.test(f.cap)) { c.w[i - 1] = String(V(s, 'result')); c.f = [i - 3, i - 2, i - 1]; } else if (/rücken/.test(f.cap)) c.f = [i - 2, i - 1]; return { w: [...c.w], f: c.f || [0, 1], ende: f.art === 'ende', n: c.gesamt }; },
  bild(m, W) { const n = m.w.length, je = Math.max(1, Math.floor(W / 74)), items = []; m.w.forEach((v, i) => { const x = W / 2 + ((i % je) - (Math.min(n, je) - 1) / 2) * 74, y = 46 + Math.floor(i / je) * 96, p = m.ende ? -1 : m.f.indexOf(i); items.push({ k: 'box', id: 'z' + i, x, y, w: 64, h: 48, t: v, c: m.ende ? (i === n - 1 ? 'fertig' : '') : ['klein', 'gross', 'zug'][p] || '' }, txt('i' + i, x, y + 38, `${i + 1}.`, 'idx')); }); [0, 1].forEach(p => { if (!m.ende && m.f[p] !== undefined) { const i = m.f[p]; items.push(txt('zeiger-f' + (p + 1), W / 2 + ((i % je) - (Math.min(n, je) - 1) / 2) * 74, 46 + Math.floor(i / je) * 96 + 56, 'f' + (p + 1), 'ptr')); } }); return { H: 46 + Math.floor((n - 1) / je) * 96 + 72, items }; },
};
S['fib-rek'] = {
  farben: [['cmp', 'wird gerade berechnet'], ['klein', 'wartet auf Teilergebnisse'], ['fertig', 'fertig berechnet']], start: 'Jeder Aufruf zerlegt sich in zwei kleinere. Daraus entsteht ein Baum.', ende: (s, r) => `Fertig: fib_rek liefert ${r}. Achte darauf, wie oft dieselben Werte berechnet wurden.`, phase: s => `${s.stack.length} Aufrufe gleichzeitig offen`.replace('1 Aufrufe', '1 Aufruf'),
  cap: (s) => s.kind === 'call' ? `Aufruf fib_rek(${V(s, 'n')}).` : s.kind === 'return' ? `fib_rek(${V(s, 'n')}) ist fertig und liefert ${s.rv}.` : '', still: s => s.kind === 'call' || s.kind === 'return',
  vor(steps) { const N = [], st = []; steps.forEach((s, i) => { if (s.kind === 'call') { const k = { id: N.length, n: V(s, 'n'), auf: i, zu: 1e9, p: st.length ? st[st.length - 1] : null, d: st.length, kd: [] }; if (k.p) k.p.kd.push(k); N.push(k); st.push(k); } else if (s.kind === 'return') { const k = st.pop(); if (k) { k.zu = i; k.rv = s.rv; } } }); let x = 0; const lay = k => { if (!k.kd.length) k.x = x++; else { k.kd.forEach(lay); k.x = k.kd.reduce((a, b) => a + b.x, 0) / k.kd.length; } }; if (N[0]) lay(N[0]); return { N, br: x, t: Math.max(0, ...N.map(k => k.d)) }; },
  modell: (s, c, f) => ({ ...c.vor, i: f.i, ende: f.art === 'ende' }),
  bild(m, W) { const je = Math.max(38, Math.min(110, (W - 20) / m.br)), w = Math.max(W, je * m.br + 20), x0 = (w - je * (m.br - 1)) / 2, xy = k => [x0 + k.x * je, 34 + k.d * 66], items = []; let akt = null; m.N.forEach(k => { if (k.auf <= m.i && k.zu >= m.i) akt = k; }); m.N.forEach(k => { const da = k.auf <= m.i, p = xy(k); if (k.p) items.push({ ...line('l' + k.id, xy(k.p), p, da ? '' : 'geist') }); items.push({ k: 'node', id: 'f' + k.id, x: p[0], y: p[1], r: 18, t: da ? (k.zu <= m.i ? k.rv : `f(${k.n})`) : `f(${k.n})`, c: !da ? 'geist' : k.zu < m.i || m.ende ? 'fertig' : k === akt ? (k.zu === m.i ? 'fertig' : 'cmp') : 'klein' }); }); return { W: w, H: 34 + m.t * 66 + 34, items, fokus: akt ? xy(akt)[0] : 0 }; },
};
S.hanoi = {
  farben: [], start: 'Alle Ringe sollen von Stab 1 auf Stab 2. Nie darf ein größerer auf einem kleineren liegen.', ende: s => { const z = s.out.trim().split('\n').length; return `Fertig nach ${z} ${z === 1 ? 'Zug' : 'Zügen'}.`; },
  phase: s => { const n = s.out.trim() ? s.out.trim().split('\n').length : 0; return n ? `Zug ${n}` : ''; }, still: s => s.kind === 'stmt', cap: (s, t, c) => { if (s.out === (c.o || '')) return ''; c.o = s.out; const z = s.out.trim().split('\n'), [a, b] = z[z.length - 1].split(' '); return `${V(s, 'n') === 1 ? 'Der kleinste Ring' : `Ring ${V(s, 'n')}`} wandert von Stab ${a} auf Stab ${b}.`; },
  modell(s, c, f) { const n = c.eingabe.n, P = [bis(1, n).reverse(), [], []]; let letzter = 0; s.out.trim().split('\n').filter(Boolean).forEach(l => { const [a, b] = l.split(' ').map(Number); if (P[a - 1] && P[b - 1] && P[a - 1].length) P[b - 1].push(letzter = P[a - 1].pop()); }); return { P, n, letzter: f.art === 'mitte' ? letzter : 0 }; },
  bild(m, W) { const B = Math.min(W, 900), H = 90 + m.n * 26, items = []; m.P.forEach((p, i) => { const x = (W - B) / 2 + B * (i + .5) / 3; items.push({ k: 'box', id: 'st' + i, x, y: H - 30 - (m.n * 26 + 24) / 2, w: 8, h: m.n * 26 + 24, c: 'holz' }, { k: 'box', id: 'bo' + i, x, y: H - 26, w: B / 3 - 18, h: 8, c: 'holz' }, txt('s' + i, x, H - 6, 'Stab ' + (i + 1), 'idx')); p.forEach((r, k) => items.push({ k: 'box', id: 'r' + r, x, y: H - 43 - k * 26, w: (B / 3 - 60) * (.3 + .7 * r / m.n), h: 23, t: r, c: r === m.letzter ? 'zug' : 'hell', arc: 1.6 })); }); return { H: H + 6, items }; },
};

/* ================= Stapel, Schlange: ein Bild je Operation ================= */
const proOp = (steps, wort) => { const fr = []; let vor = null; steps.forEach((s, i) => { const o = s.stack[0]; if (!o) return; const neu = s.kind === 'call' && s.stack.length === 1; if (neu) { vor = { i, op: o, s0: s }; fr.push(vor); } if (vor) { vor.bis = i; if (s.rv !== undefined && s.stack.length === 1) vor.rv = s.rv; } }); return fr.filter(f => !/^(stack1|queue1|~|Is)/.test(f.op)).map(f => ({ i: f.bis, cap: wort(f, steps[f.bis]), op: f })); };
/* Stapel und Schlange: oben alle Operationen als Leiste, die laufende hervorgehoben. L: { l: Beschriftung, t: rein | raus | schau | voll | leer, w: Wert, p: Platz } */
function leiste(L, nr, W) {
  const b = 52, je = Math.max(1, Math.min(L.length, Math.floor((W - 8) / b))), z = Math.ceil(L.length / je);
  return { H: z * 36, items: L.map((o, k) => ({ k: 'box', id: 'op' + k, x: W / 2 + (k % je - (Math.min(je, L.length) - 1) / 2) * b, y: 16 + Math.floor(k / je) * 36, w: b - 6, h: 30, r: 7, t: o.l, c: k === nr - 1 ? 'fertig' : k < nr ? 'chip' : 'chip spaeter' })) };
}
/* Dieselbe Leiste für Liste und Bäume: jeder Aufruf aus main ist eine Operation. i: Schritt, bei dem er beginnt */
const RUF = { Append: '+', Insert: '+', DeleteValue: '−', Delete: '−', Contains: '?' };
const aufrufe = st => st.flatMap((s, i) => { if (s.kind !== 'call' || s.stack.length !== 1) return []; const n = fn(s), o = /o=(-?\d+)/.exec(s.stack[0]); return RUF[n] && o ? [{ l: RUF[n] + o[1], i }] : []; });
const stelle = (c, f) => ({ L: c.vor || [], nr: f.art === 'start' ? 0 : (c.vor || []).filter(o => o.i <= f.i).length });
function mitLeiste(m, W, b) {
  if (!m.L.length) return b; const w = Math.max(W, b.W || 0), x = Math.max(0, Math.min(w - W, (b.fokus || 0) - W / 2)), K = leiste(m.L, m.nr, W), h = K.H + 14;
  return { ...b, H: b.H + h, items: [...K.items.map(d => ({ ...d, x: d.x + x })), ...b.items.map(d => ({ ...d, y: d.y + h, ...(d.k === 'line' ? { y2: d.y2 + h } : {}), ...(d.von && d.von.y !== undefined ? { von: { ...d.von, y: d.von.y + h } } : {}) }))] };
}
S.stapel = {
  farben: [['fertig', 'gerade abgelegt'], ['geht', 'wird gerade weggenommen'], ['cmp', 'wird nur gelesen']], start: 'Der Stapel ist leer, tp steht auf −1.', ende: () => 'Fertig. Zuletzt abgelegt, zuerst wieder weg (LIFO).', phase: () => '',
  vor: st => proOp(st, () => '').map(({ op: f, i }) => { const n = f.op.split('(')[0], w = V(f.s0, 'o'), v0 = V(f.s0, 'tp'), v1 = V(st[i], 'tp'); return n === 'push' ? { l: '+' + w, t: v0 === v1 ? 'voll' : 'rein', w, p: v1 } : n === 'pop' ? { l: f.rv === undefined ? 'pop' : '−' + f.rv, t: f.rv === undefined ? 'leer' : 'raus', w: f.rv, p: v0 } : { l: 'top', t: 'schau', w: f.rv, p: v0 }; }),
  frames: st => proOp(st, (f, s) => { const n = f.op.split('(')[0], w = V(f.s0, 'o'), v0 = V(f.s0, 'tp'), v1 = V(s, 'tp'); return n === 'push' ? (v0 === v1 ? `push(${w}): Der Stapel ist voll, ${w} wird nicht abgelegt.` : `push(${w}): ${w} kommt oben drauf, tp = ${v1}.`) : n === 'pop' ? (f.rv === undefined ? 'pop(): Der Stapel ist leer.' : `pop(): ${f.rv} wird oben weggenommen, tp = ${v1}.`) : `top(): Oben liegt ${f.rv}. Es bleibt liegen.`; }).map((f, nr) => ({ ...f, nr: nr + 1 })),
  modell(s, c, f) { const o = F(s, 'o') || [], tp = V(s, 'tp'), t = tp === undefined ? -1 : tp, L = c.vor || [], nr = f.art === 'ende' ? L.length : f.nr || 0, op = f.nr ? L[nr - 1] : null; return { o: o.slice(0, t + 1), n: o.length || 5, tp: t, L, nr, op }; },
  bild(m, W) {
    const K = leiste(m.L, m.nr, W), h = 44, x = W / 2, u = K.H + 30 + m.n * h, Y = i => u - (i + .5) * h, o = m.op, zelle = (id, i, t, c) => ({ k: 'box', id, x, y: Y(i), w: 78, h: h - 8, r: 8, t, c, von: { x, y: Y(i) - 40 } }), items = [...K.items, { k: 'box', id: 'boden', x, y: u + 4, w: 116, h: 5, r: 2, c: 'boden' }];
    m.o.forEach((v, i) => items.push(zelle('e' + i, i, v, i === m.tp && o && o.t === 'rein' ? 'fertig' : i === m.tp && o && o.t === 'schau' ? 'cmp' : 'leise'), txt('i' + i, x + 58, Y(i), i, 'idx')));
    if (o && o.t === 'raus') items.push({ ...zelle('weg' + m.nr, o.p, o.w, 'geht'), von: { x, y: Y(o.p) } });
    items.push(txt('tp', x - 72, m.tp < 0 ? u + 4 : Y(m.tp), m.tp < 0 ? 'tp = −1 ▶' : 'tp ▶', 'ptr')); if (m.tp < 0) items[items.length - 1].x = x - 104;
    return { H: u + 20, items };
  },
};
S.schlange = {
  farben: [['fertig', 'gerade angestellt'], ['geht', 'geht gerade raus']], start: 'Die Schlange ist leer. first und last stehen beide auf 0.', ende: () => 'Fertig. Wer zuerst kommt, geht zuerst (FIFO).', phase: () => '',
  vor: st => proOp(st, () => '').map(({ op: f }) => { const n = f.op.split('(')[0], w = V(f.s0, 'o'), a = V(f.s0, 'first'), l = V(f.s0, 'last'); return n === 'enqueue' ? { l: '+' + w, t: roh(f.s0, 'full') === 'true' ? 'voll' : 'rein', w, p: l } : n === 'dequeue' ? { l: f.rv === undefined ? 'deq' : '−' + f.rv, t: f.rv === undefined ? 'leer' : 'raus', w: f.rv, p: a } : { l: 'first', t: 'schau', w: f.rv, p: a }; }),
  frames: st => proOp(st, (f, s) => { const n = f.op.split('(')[0], w = V(f.s0, 'o'); return n === 'enqueue' ? (roh(f.s0, 'full') === 'true' ? `enqueue(${w}): Die Schlange ist voll, ${w} wird nicht angenommen.` : `enqueue(${w}): ${w} stellt sich hinten an. last rückt auf ${V(s, 'last')}.${roh(s, 'full') === 'true' ? ' Jetzt ist sie voll.' : V(s, 'last') === 0 ? ' Der Ring fängt wieder vorne an.' : ''}`) : `${n}(): ${f.rv} ${n === 'dequeue' ? `geht vorne raus. first rückt auf ${V(s, 'first')}.` : 'steht vorne.'}`; }).map((f, nr) => ({ ...f, nr: nr + 1 })),
  modell(s, c, f) { const o = F(s, 'o') || [], n = o.length || 5, a = V(s, 'first') || 0, l = V(s, 'last') || 0, D = [], L = c.vor || [], nr = f.art === 'ende' ? L.length : f.nr || 0; if (roh(s, 'empty') === 'false') { let i = a; do { D.push([i, o[i]]); i = (i + 1) % n; } while (i !== l && D.length < n); } return { D, n, a, l, L, nr, op: f.nr ? L[nr - 1] : null }; },
  bild(m, W) {
    const K = leiste(m.L, m.nr, W), sl = Math.min(92, (W - 8) / m.n), x0 = (W - sl * m.n) / 2, X = i => x0 + (i + .5) * sl, y = K.H + 58, o = m.op, zelle = (id, i, t, c) => ({ k: 'box', id, x: X(i), y, w: sl - 10, h: 46, r: 8, t, c, von: { x: X(i), y: y - 44 } }), items = [...K.items], da = new Set(m.D.map(q => q[0]));
    bis(0, m.n - 1).forEach(i => { if (!da.has(i) && !(o && o.t === 'raus' && o.p === i)) items.push({ ...zelle('leer' + i, i, '', 'frei'), von: {} }); items.push(txt('i' + i, X(i), y + 38, i, 'idx')); });
    m.D.forEach(([i, v]) => items.push(zelle('e' + i, i, v, o && o.t === 'rein' && o.p === i ? 'fertig' : 'leise')));
    if (o && o.t === 'raus') items.push({ ...zelle('weg' + m.nr, o.p, o.w, 'geht'), von: { x: X(o.p), y } });
    items.push(txt('first', X(m.a), y + 62, '▲ first', 'ptr'), txt('last', X(m.l), y + (m.a === m.l ? 80 : 62), m.a === m.l ? 'last' : '▲ last', 'ptr2'), txt('belegt', W / 2, y + 108, m.a === m.l ? `first = last: Die Schlange ist ${m.D.length ? 'voll' : 'leer'}.` : '', 'klein'));
    return { H: y + 122, items };
  },
};

/* ================= Liste und Bäume: Knoten behalten ihre Identität ================= */
S.liste = {
  vor: aufrufe, farben: [['cmp', 'curr'], ['fertig', 'gerade angehängt'], ['geht', 'gerade ausgehängt']], start: 'Die Liste ist leer: head und tail zeigen auf nichts.', ende: () => 'Fertig.', phase: s => s.stack[0] ? s.stack[0].replace(/o=/, '') : '',
  cap: (s, t) => /^Es gibt schon|^Es ist das erste Element|^Der Vorgänger|^Es war nicht/.test(t) ? '' : /^Die Liste war leer/.test(t) ? '' : /^Hinten anhängen/.test(t) ? `${V(s, 'o')} wird hinten angehängt.` : t, still: s => fn(s) === 'Append' && /^tail=[^=]/.test(s.src) || fn(s) === 'DeleteValue' && /^curr=curr/.test(s.src),
  capStill: (s, c) => fn(s) === 'Append' ? (s.list && s.list.length === 1 ? `Die Liste war leer. ${V(s, 'o')} ist jetzt head und tail.` : `${V(s, 'o')} wird hinten angehängt, tail zieht um.`) : s.list && s.list.length < (c.len || 0) ? `${V(s, 'o')} ist ausgehängt, die Lücke ist überbrückt.` : '',
  modell(s, c, f) { const l = s.list || [], alt = c.alt || []; c.len = l.length; c.alt = l; const k = alt.findIndex(e => !l.some(q => q.id === e.id)), p = Object.fromEntries(s.ptrs.map(([n, id]) => [n, id])); return { ...stelle(c, f), weg: k >= 0 ? { k, v: alt[k].v } : null, l, p, neu: /angehängt|war leer/.test(f.cap) ? p.elem : 0, frei: f.art === 'ende' }; },
  bild(m, W) { const n = m.l.length, je = Math.min(116, Math.max(84, (W - 60) / (n + 1))), w = Math.max(W, je * (n + 1) + 50), x0 = (w - je * (n + 1)) / 2 + je / 2, y = 74, items = []; m.l.forEach((e, i) => { const x = x0 + i * je, wer = Object.keys(m.p).filter(k => m.p[k] === e.id && !(m.frei && !/head|tail/.test(k)) && !/^(elem|h|first)$/.test(k)); items.push(line('l' + e.id, [x + 30, y], [x + je - 31, y], 'pfeil'), { k: 'box', id: 'e' + e.id, x, y, w: 58, h: 42, zf: 17, t: e.v, c: m.neu === e.id ? 'fertig' : m.p.curr === e.id && !m.frei ? 'cmp' : 'leise', von: { x: x + 50, y: y - 40 } }); wer.forEach((k, q) => items.push(txt('zeiger-' + k, x, y + 38 + q * 17, k, /head|tail/.test(k) ? 'ptr' : 'ptr2'))); }); if (m.weg) items.push({ k: 'box', id: 'weg' + m.nr, x: x0 + (m.weg.k - .5) * je + (m.weg.k ? 0 : je / 2), y: 22, w: 58, h: 36, zf: 17, t: m.weg.v, c: 'geht', von: { x: x0 + m.weg.k * je, y } }); items.push(txt('null', x0 + n * je, y, n ? 'NULL' : 'head = tail = NULL', 'klein')); return mitLeiste(m, W, { W: w, H: 160, items }); },
};
const hoehe = n => n ? 1 + Math.max(hoehe(n.l), hoehe(n.r)) : -1;
function baum(m, W) {
  const N = []; let x = 0, t = 0; const go = (n, d, p) => { if (!n) return; go(n.l, d + 1, n); N.push({ n, x: x++, d, p }); t = Math.max(t, d); go(n.r, d + 1, n); }; go(m.root, 0, null); (m.lose || []).forEach(r => { x += .6; go(r, 0, null); });
  const rand = m.avl ? 92 : 30, je = Math.min(86, Math.max(m.avl ? 58 : 44, (W - rand) / Math.max(1, x))), w = Math.max(W, je * x + rand), x0 = (w - je * x) / 2 + je / 2, items = [], P = {}, da = new Set(); N.forEach(k => { P[k.n.id] = [x0 + k.x * je, 66 + k.d * 70]; });
  N.forEach(k => { if (da.has(k.n.id)) return; da.add(k.n.id); const [a, b] = P[k.n.id]; if (k.p) { const [c, e] = P[k.p.id], q = 24 / Math.hypot(a - c, b - e); items.push(line('l' + k.n.id, [c, e], [a - (a - c) * q, b - (b - e) * q], 'pfeil')); } items.push({ k: 'node', id: 'k' + k.n.id, x: a, y: b, t: k.n.v, c: m.c[k.n.id] || (m.avl && Math.abs(hoehe(k.n.l) - hoehe(k.n.r)) > 1 ? 'schief' : 'leise'), sub: m.avl ? (je < 68 ? 'h=' : 'h = ') + hoehe(k.n) : undefined, links: k.p ? k.p.l === k.n : true, von: m.neu === k.n.id ? { x: a, y: b - 60 } : {} }); });
  if (m.root && P[m.root.id]) { const [a, b] = P[m.root.id]; items.push(line('lroot', [a + 46, b - 33], [a + 19, b - 16], 'pfeil'), txt('root', a + 50, b - 36, 'root', 'ptr links')); }
  if (m.hand !== undefined && m.bei && P[m.bei]) items.push({ k: 'box', id: 'such' + m.lauf, x: P[m.bei][0], y: P[m.bei][1] - 42, w: 46, h: 26, r: 13, t: m.hand, c: 'hand' }); if (!N.length) items.push(txt('leer', W / 2, 90, 'Der Baum ist leer.', 'klein'));
  return mitLeiste(m, W, { W: w, H: Math.max(230, 66 + t * 70 + 40), items, fokus: m.bei && P[m.bei] ? P[m.bei][0] : 0 });
}
const astWort = s => (s.stack[0] || '').replace(/\(.*$/, '').replace('Insert', 'Einfügen').replace('Contains', 'Suchen');
S.suchbaum = {
  vor: aufrufe, farben: [['hand', 'einzufügender oder gesuchter Wert'], ['cmp', 'Vergleich'], ['fertig', 'neu eingehängt oder gefunden']], start: 'Der Baum ist leer. Kleinere und gleiche Werte kommen nach links, größere nach rechts.', ende: () => 'Fertig.', phase: s => { const m = /o=(-?\d+)/.exec(s.stack[0] || ''); return m ? `${astWort(s)}: ${m[1]}` : ''; },
  cap: (s, t) => /^(Der Baum ist nicht leer|Links ist frei|Rechts ist frei|Links geht|Rechts geht|Der Baum ist leer)/.test(t) ? '' : t.replace(/: nach links\.$/, ', also nach links.').replace(/: nach rechts\.$/, ', also nach rechts.'), still: s => /(left|right|root)=elem$/.test(s.src.replace(/;$/, '')), capStill: s => /root=/.test(s.src) ? `Der Baum ist leer: ${/o=(-?\d+)/.exec(s.stack[0])[1]} wird die Wurzel.` : `${/left=/.test(s.src) ? 'Links' : 'Rechts'} ist frei: ${/o=(-?\d+)/.exec(s.stack[0])[1]} wird eingehängt.`,
  modell(s, c, f) { const p = Object.fromEntries(s.ptrs.map(([n, id]) => [n, id])), m = { ...stelle(c, f), root: s.tree && s.tree.root, c: {}, lauf: 0 }; if (f.art !== 'mitte') return m; const o = /o=(-?\d+)/.exec(s.stack[0] || ''), bei = p.currRoot || p.curr; const neu = /wird eingehängt|die Wurzel/.test(f.cap); if (neu) { m.neu = p.elem; m.c[p.elem] = 'fertig'; } else if (bei) { m.bei = bei; m.c[bei] = /^Gefunden/.test(f.note) ? 'fertig' : 'cmp'; if (o) m.hand = o[1]; } return m; }, bild: baum,
};
S['avl-baum'] = {
  vor: aufrufe, farben: [['hand', 'einzufügender Wert'], ['cmp', 'Vergleich'], ['fertig', 'neu eingehängt'], ['schief', 'Höhenunterschied 2'], ['zug', 'rückt bei der Rotation nach oben']], start: 'Wie im Suchbaum, aber nach jedem Einfügen wird geprüft, ob ein Knoten schief steht. h ist die Höhe.', ende: () => 'Fertig: Der Baum ist überall im Gleichgewicht.', phase: s => { const m = /o=(-?\d+)/.exec(s.stack[0] || ''); return m ? `Einfügen: ${m[1]}` : ''; },
  cap(s, t, c) {
    if (/^Knoten .* also rotieren/.test(t)) return t.replace(': ', ' steht schief: '); if (/^Der (innere|äußere) Teilbaum/.test(t)) return t; if (/: nach (links|rechts)\.$/.test(t)) return t.replace(/: nach /, ', also nach ');
    if (/^Der mittlere Teilbaum/.test(t)) return `${fn(s) === 'RotateLeft' ? 'Linksrotation' : 'Rechtsrotation'}: ${(/→ (-?\d+)/.exec(roh(s, 'b') || '') || [])[1]} rückt nach oben.`; return '';
  },
  still: s => /^elem(->|\.)right=(NULL|null)/.test(s.src), capStill: s => `Freie Stelle gefunden: ${V(s, 'o')} wird eingehängt.`,
  modell(s, c, f) {
    const p = Object.fromEntries(s.ptrs.map(([n, id]) => [n, id])), m = { ...stelle(c, f), root: s.tree && s.tree.root, lose: s.lose, c: {}, avl: 1, lauf: 0 }; if (f.art !== 'mitte') return m;
    if (/eingehängt/.test(f.cap)) { m.neu = p.elem; m.c[p.elem] = 'fertig'; } else if (/rotation: /.test(f.cap)) { m.c[p.b] = 'zug'; } else if (/also nach/.test(f.cap)) { m.bei = p.elem; m.c[p.elem] = 'cmp'; m.hand = String(V(s, 'o')); } return m;
  }, bild: baum,
};

/* ================= Textsuche ================= */
const suche = o => ({
  farben: [['fertig', 'Zeichen passt'], ['schief', 'passt nicht'], ['cmp', 'Treffer']], start: o.start, ende: (s, r) => `Fertig: ${r} Treffer.`, phase: (s, c) => `Vergleiche: ${s.cmp}, Treffer: ${c.treffer || 0}`, cap: o.cap,
  /* Zeile für Zeile: dasselbe Bild bei jedem Schritt. Das Muster rückt erst, wenn i und j wieder zusammenpassen, also bei der nächsten Bedingung.
     Beim Aufbau der shift-Tabelle zählt i erst die Zeichen des Alphabets (dann null: allgemeines Bild mit shift), danach die Stellen des Musters. */
  jeder(s, c) {
    const T = F(s, 'Text') || c.T || [], M = F(s, 'Muster') || c.M || [], sh = F(s, 'shift'), i = V(s, 'i'), j = V(s, 'j'), t = s.note || '', jj = Number.isInteger(j); c.T = T; c.M = M; c.gut = c.gut || new Set(); c.t = c.t || new Set(); c.alt = c.alt || [];
    if (sh && !c.bau) { if (i === sh.length) c.durch = 1; if (jj || c.durch && i !== sh.length) c.bau = 1; else return null; }
    const off = o.off(i, j); if (Number.isInteger(off) && off !== c.off && (!o.erst || s.kind === 'cond')) { if (c.jetzt) c.alt.push(c.jetzt); c.jetzt = null; c.off = off; c.gut = new Set(); c.falsch = undefined; c.voll = 0; }
    if (/Treffer Nummer|Das ganze Muster/.test(t)) { c.voll = 1; c.t.add(c.off); } else if (jj && s.kind === 'cond' && /passt/.test(t)) { if (/passt nicht/.test(t)) c.falsch = j; else c.gut.add(j); }
    if (c.voll || c.falsch !== undefined || c.gut.size) c.jetzt = { off: c.off, gut: c.voll ? M.map((_, k) => k) : [...c.gut], falsch: c.falsch };
    return { T, M, sh, off: c.off || 0, spalten: c.spalten, lauf: sh && !jj ? { im: i } : ganz({ i, j }), ok: new Set(c.gut), falsch: c.falsch, voll: c.voll, t: new Set(c.t), alt: [...c.alt] };
  },
  spalten(steps) { let n = 0, M = 0; steps.forEach(s => { M = (F(s, 'Muster') || []).length || M; const off = o.off(V(s, 'i'), V(s, 'j')); n = Math.max(n, (F(s, 'Text') || []).length, Number.isInteger(off) && s.kind === 'cond' ? off + M : 0); }); return n; },
  modell(s, c, f) {
    const T = F(s, 'Text') || c.T || [], M = F(s, 'Muster') || c.M || []; c.T = T; c.M = M; c.t = c.t || new Set(); const i = V(s, 'i'), j = V(s, 'j'), m = { T, M, lauf: f.art === 'mitte' ? ganz({ i, j }) : {}, ok: new Set(), t: null, sh: F(s, 'shift') };
    if (f.art === 'mitte') {
      const tr = /Treffer Nummer|Das ganze Muster/.test(f.note); let off = o.off(i, j); if (tr) { off = o.treffer(i, c.off); if (!c.t.has(off)) c.t.add(off); c.treffer = c.t.size; m.voll = 1; }
      else if (Number.isInteger(j)) { if (off !== c.off || s.res === undefined) c.gut = new Set(); if (s.kind === 'cond') { const passt = /passt[.,]/.test(f.note) && !/passt nicht/.test(f.note); if (passt) c.gut.add(j); else m.falsch = j; } m.ok = new Set(c.gut); m.j = j; } if (Number.isInteger(off)) { if (c.jetzt && c.jetzt.off !== off) { (c.alt = c.alt || []).push(c.jetzt); c.jetzt = null; } c.off = off; if (m.voll || Number.isInteger(m.falsch) || m.ok.size) c.jetzt = { off, gut: m.voll ? M.map((_, k) => k) : [...m.ok], falsch: m.falsch }; }
    } m.off = c.off || 0; m.t = new Set(c.t); m.alt = [...(c.alt || []), ...(f.art === 'ende' && c.jetzt ? [c.jetzt] : [])]; m.ende = f.art === 'ende'; return m;
  },
  bild(m, W) {
    const n = m.T.length, sp = Math.max(n, m.spalten || 0), z = Math.max(24, Math.min(40, (W - 10) / sp)), w = Math.max(W, sp * z + 10), x0 = (w - sp * z) / 2 + z / 2, items = [], u = c => c === ' ' ? '␣' : c, tr = i => [...m.t].some(q => i >= q && i < q + m.M.length);
    m.T.forEach((c, i) => { const j = i - m.off; items.push({ k: 'box', id: 'T' + i, x: x0 + i * z, y: 40, w: z - 2, h: 38, r: 4, t: u(c), c: !m.ende && m.falsch === j ? 'schief' : !m.ende && m.ok.has(j) ? 'fertig' : tr(i) ? 'cmp' : 'leise' }, txt('i' + i, x0 + i * z, 12, i % 5 ? '' : i, 'idx')); });
    if (!m.ende) m.M.forEach((c, j) => items.push({ k: 'box', id: 'M' + j, x: x0 + (m.off + j) * z, y: 96, w: z - 2, h: 38, r: 4, t: u(c), c: m.voll ? 'cmp' : m.falsch === j ? 'schief' : m.ok.has(j) ? 'fertig' : 'hell' }));
    if (LAUF.an) items.push(...zeiger(ganz({ i: m.lauf.i }), i => i >= 0 && i < n ? x0 + i * z : null, 68), ...zeiger(ganz({ j: m.lauf.j }), j => j >= 0 && j < m.M.length && m.off + j < sp ? x0 + (m.off + j) * z : null, 124), ...(m.lauf.im === undefined ? [] : zeiger(ganz({ i: m.lauf.im }), k => k >= 0 && k < m.M.length ? x0 + (m.off + k) * z : null, 124)));
    let H = 136; if (m.sh) { const nm = k => k === 26 ? '␣' : k === 27 ? ',' : String.fromCharCode(65 + k), e = m.sh.map((v, k) => [nm(k), v]).filter(q => q[1] !== '?' && +q[1] !== m.M.length); const mitte = Math.min(w - W / 2, Math.max(W / 2, x0 + (m.off + m.M.length / 2) * z)), T = [...e, ['sonst', m.M.length]], sb = 46, je = Math.max(1, Math.min(T.length, Math.floor((W - 10) / sb))), dran = Number.isInteger(m.falsch) ? u(m.T[m.off + m.falsch]) : null, bei = dran === null ? -1 : e.findIndex(q => q[0] === dran), an = dran === null ? -1 : bei < 0 ? T.length - 1 : bei; items.push(txt('sht', mitte, 156, 'shift-Tabelle', 'klein')); T.forEach((q, k) => { const x = mitte + (k % je - (Math.min(je, T.length) - 1) / 2) * sb, y = 180 + Math.floor(k / je) * 62; items.push(txt('shz' + k, x, y, q[0], k === an ? 'ptr' : 'idx'), { k: 'box', id: 'sh' + k, x, y: y + 26, w: sb - 8, h: 30, r: 6, t: q[1], c: k === an ? 'cmp' : 'leise' }); }); H = 236 + Math.floor((T.length - 1) / je) * 62; }
    /* Treppe wie auf den Folien: jeder frühere Versuch eine Zeile, der älteste oben; unterstrichen = verglichen, grün = hat gepasst */
    const zeig = m.alt.slice(-5), nr0 = m.alt.length - zeig.length; if (zeig.length) items.push(txt('alt', Math.min(w - W / 2, Math.max(W / 2, x0 + (m.off + m.M.length / 2) * z)), H + 14, nr0 ? `Die letzten 5 von ${m.alt.length} Versuchen` : 'Bisherige Versuche', 'klein'));
    zeig.forEach((v, r) => m.M.forEach((c, j) => items.push(txt(`alt${nr0 + r}-${j}`, x0 + (v.off + j) * z, H + 38 + r * 20, u(c), 'versuch' + (v.gut.includes(j) ? ' passt' : v.falsch === j ? ' daneben' : '')))));
    H += 38 + 5 * 20; return { W: w, H, items, fokus: x0 + (m.off + m.M.length / 2) * z };
  },
});
S['naive-suche'] = suche({ start: 'Das Muster wird an jede Position gelegt und von links nach rechts verglichen.', off: i => i, treffer: i => i, cap: (s, t) => /^Kein Treffer/.test(t) ? '' : /^Alle Zeichen/.test(t) ? `Alle Zeichen passen: Treffer an Position ${V(s, 'i')}.` : t });
S['boyer-moore'] = suche({ start: 'Verglichen wird von rechts nach links. Bei einem falschen Zeichen sagt die shift-Tabelle, wie weit es weitergeht.', erst: 1, off: (i, j) => Number.isInteger(j) && i !== undefined ? i - j : undefined, treffer: (i, off) => off, cap: (s, t) => /^Der Shift ist groß/.test(t) ? '' : /^(Shift von|Verglichen wird)/.test(t) ? '' : /^Das ganze/.test(t) ? 'Das ganze Muster passt: Treffer!' : t, });

/* ================= Eigener Code und Einzelschritte: allgemeines Bild ================= */
function allgemein(s, c, A, gl = {}) {
  const R = s.arrays.filter(a => !a.char).slice(0, 3), m = { R: [], vars: s.vars.filter(v => !s.arrays.some(a => a.name === v.n)).slice(0, 14) }; c.gen = c.gen || {};
  R.forEach(a => {
    if (a.rows) { const K = a.rows.map(z => z.map(() => '')), mal = (L, f) => L.forEach(([id, i]) => { const z = a.rid.indexOf(id); if (z >= 0) K[z][i] = f; }); if (s.kind === 'cond') mal(s.acc, 'cmp'); else mal(s.acc, 'neu'); mal(s.wr, 'zug'); m.R.push({ id: a.id, name: a.name, rows: a.rows, c: K }); return; }
    const k = c.gen[a.id] = c.gen[a.id] || {}; const mk = a.m || [], neu = Object.fromEntries(a.a.map((v, i) => ['a' + i, mitMarke(v, mk[i])])), tok = { ...wandern(k, neu) }; const cl = a.a.map(() => ''); if (s.kind === 'cond') s.acc.forEach(([id, i]) => { if (id === a.id) cl[i] = 'cmp'; }); s.wr.forEach(([id, i]) => { if (id === a.id) cl[i] = 'zug'; }); m.R.push({ id: a.id, name: a.name, a: a.a, z: a.a.map((_, i) => gl[mk[i]] || ''), tok, c: cl }); });
  if (A && m.R[0] && !m.R[0].rows) { const a = A.range && V(s, A.range[0]), b = A.range && V(s, A.range[1]), n = m.R[0].a.length; m.ptr = {}; (A.ptr || '').split(' ').filter(Boolean).forEach(k => { const v = V(s, k); if (Number.isInteger(v) && v >= 0 && v < n) m.ptr[k] = v; }); 
    if (/^quicksort$/.test(A.von || A.id) && a !== undefined && b !== undefined) {          // was endgültig steht, bleibt auch nach der Rückkehr aus den Aufrufen erkennbar
      const D = c.fest = c.fest || new Set(); if (/für immer/.test(s.note)) D.add(V(s, 'p')); if (fn(s) === 'Quicksort' && s.kind === 'cond' && a === b) D.add(a);
      m.R[0].titel = a > b ? leer(a, b) : `Teilfeld ${a} bis ${b}`; m.R[0].c.forEach((x, i) => { if (!x) m.R[0].c[i] = D.has(i) ? 'fertig' : i < a || i > b ? 'aus' : ''; });
    } else if (A.range && a <= b) m.R[0].c.forEach((x, i) => { if (!x && (i < a || i > b)) m.R[0].c[i] = 'aus'; });
    /* Hilfsfelder: Der Pfeil steht unter dem Feld, das die laufende Zeile mit dieser Variable anspricht, sonst am üblichen Platz (ptr, ptr2) */
    const Z = (A.zeilen = A.zeilen || (A.full || '').split('\n'))[s.line - 1] || '', da = (r, k) => new RegExp(`\\b${r.name}\\[${k}(\\+\\+|--)?\\]`).test(Z), hilf = m.R.slice(1).filter(r => !r.rows), P2 = A.ptr2 || {};
    if (hilf.length) { [...new Set(['i', 'j', ...Object.values(P2).join(' ').split(' ').filter(Boolean)])].forEach(k => { const v = V(s, k), wo = m.R.filter(r => !r.rows && da(r, k)); if (!Number.isInteger(v)) return;
      hilf.forEach(r => { r.ptr = r.ptr || {}; if (v >= 0 && v < r.a.length && (wo.length ? wo.includes(r) : (P2[r.name] || '').split(' ').includes(k))) r.ptr[k] = v; });
      if (wo.length) { if (!wo.includes(m.R[0])) delete m.ptr[k]; else if (v >= 0 && v < n) m.ptr[k] = v; } }); hilf.forEach(r => { r.ptr = r.ptr || {}; }); }
    if (A.haelften && (m.grenzen = grenzen(s))) { const g = m.grenzen, c = m.R[0].c; bis(g.f1, g.l1).forEach(i => c[i] = c[i] || 'klein'); bis(g.f2, g.l2).forEach(i => c[i] = c[i] || 'gross'); } }
  return m;
}
function allgemeinBild(m, W) {
  const items = [], matrix = m.R.some(r => r.rows); let y = 0; m.R.forEach((r, q0) => {
    if (r.rows) {                                          // Matrix: Zeilen untereinander
      const n = Math.max(1, ...r.rows.map(z => z.length)), sl = Math.min(74, (W - 64) / n), x0 = (W - sl * n) / 2 + 14, pre = 'r' + q0; items.push(txt(pre + 'n', W / 2, y + 10, 'Matrix ' + r.name, 'klein')); r.rows[0].forEach((_, i) => items.push(txt(pre + 'i' + i, x0 + (i + .5) * sl, y + 30, i, 'idx')));
      r.rows.forEach((z, k) => { items.push(txt(pre + 'z' + k, x0 - 14, y + 56 + k * 36, k, 'idx')); z.forEach((v, i) => items.push({ k: 'box', id: pre + 't' + k + ',' + i, x: x0 + (i + .5) * sl, y: y + 56 + k * 36, w: sl - 4, h: 32, t: v === '?' ? '–' : v, c: r.c[k][i] })); }); y += 56 + r.rows.length * 36 + 6; return;
    }
    const q = matrix ? q0 + 1 : q0, n = r.a.length || 1, sl = Math.min(q ? 56 : 74, (W - 12) / n), x0 = (W - sl * n) / 2, zahl = r.a.map(Number).filter(Number.isFinite), hi = Math.max(1, ...zahl), lo = Math.min(0, ...zahl), hoch = q ? 0 : 150, pre = 'r' + q; items.push(txt(pre + 'n', W / 2, y + 10, W < 460 && r.titel ? r.titel.replace(/^Leeres Teilfeld: (.*) ist größer als /, 'leer: $1 > ') : r.titel || 'Feld ' + r.name, 'klein'));
    if (!q) { const u = hoch / (hi - lo), base = y + 48 + hi * u; r.a.forEach((v, i) => items.push({ k: 'bar', id: pre + 't' + r.tok['a' + i].id, x: x0 + (i + .5) * sl, y: base, w: Math.max(12, sl - 8), h: Number.isFinite(+v) ? +v * u : 5, t: v === '?' ? '–' : v, z: r.z[i], c: r.c[i], arc: .5 }, txt(pre + 'i' + i, x0 + (i + .5) * sl, y + 48 + hoch + (lo < 0 ? 34 : 16), i, 'idx'))); y += 48 + hoch + 44; if (m.grenzen) { items.push(...grenzBild(m.grenzen, n, i => x0 + (i + .5) * sl, W, y - 4)); y += GRENZ_H; } else if (m.ptr) { items.push(...zeiger(LAUF.an ? m.ptr : {}, i => x0 + (i + .5) * sl, y)); y += 36; } } else { r.a.forEach((v, i) => items.push({ k: 'box', id: pre + 't' + i, x: x0 + (i + .5) * sl, y: y + 40, w: sl - 4, h: 34, t: v === '?' ? '–' : v, z: r.z[i], c: r.c[i] || 'neu' }, txt(pre + 'i' + i, x0 + (i + .5) * sl, y + 68, i, 'idx'))); y += 88; if (r.ptr) { items.push(...zeiger(LAUF.an ? r.ptr : {}, i => x0 + (i + .5) * sl, y).map(z => ({ ...z, id: z.id + '-' + pre }))); y += 36; } } });
  return { H: Math.max(y, 40), items, vars: m.vars };
}

/* ================= Aus den Schritten die Bilder auswählen ================= */
/* o: { own: eigener Code, fein: jede Zeile, res: Ergebnis, eingabe, satz(s): Text für Einzelschritte } */
/* Aufzeichnung zu Ende, bevor der Algorithmus fertig war: Das letzte Bild sagt das, statt „Fertig“ zu behaupten */
const KURZ = 'Gekürzt: Hier endet die Aufzeichnung, der Algorithmus ist noch nicht fertig. Mit kleineren Werten oder weniger Eingaben siehst du ihn ganz.';
function rahmen(A, steps, o) {
  let fr = rahmenGanz(A, steps, o); if (!o.gekuerzt || !fr.length) return fr;
  fr = fr.filter(f => f.art !== 'ende' && f.art !== 'danach'); const l = fr[fr.length - 1]; l.gekuerzt = true; l.cap = (o.own && !o.fein ? '' : l.cap + ' ') + (o.fehler ? 'Gekürzt: Hier endet die Aufzeichnung.' : KURZ); l.phase = 'Gekürzt'; return fr;
}
function rahmenGanz(A, steps, o) {
  if (!steps.length) return []; const id = A.id, cfg = konf(A), heap = A.view === 'heap', struktur = ['tree', 'list', 'hanoi', 'text'].includes(A.view); let fr = []; const c = { eingabe: o.eingabe }, gl = A.stabil === undefined ? {} : buchstaben((o.eingabe || {}).a); if (cfg && cfg.marke && !(o.own && cfg.fein)) cfg.marke(steps, o);
  const amSchluss = () => { if (A.stabil === undefined || A.stabil === null && !o.own) return ''; const s = [...steps].reverse().find(x => F(x, 'a')), t = s && gleicheSatz(o.own ? {} : A, s, o.eingabe); return t ? ' ' + t : ''; };
  if (A.graph || A.view === 'graph') { fr = steps.map((s, i) => ({ i, cap: o.fein ? o.satz(s) : s.note, html: !!o.fein })).filter(f => o.fein || f.cap); return fr.length ? fr : steps.map((s, i) => ({ i, cap: o.satz(s), html: true })); }
  if (o.fein || o.own) {
    let vor = ''; steps.forEach((s, i) => { const z = JSON.stringify([s.arrays.map(a => a.rows || a.a), s.out, s.tree, s.list]), neu = z !== vor, vgl = s.kind === 'cond' && s.acc.length > 0; vor = z; if (o.fein || !i || neu || vgl || i === steps.length - 1) { const a = s.arrays.find(x => !x.char && !x.rows), w = [...new Set((vgl ? s.acc : s.wr).map(q => a && q[0] === a.id ? a.a[q[1]] : s.arrays.filter(x => x.rows).flatMap(x => x.rid.includes(q[0]) ? [x.rows[x.rid.indexOf(q[0])][q[1]]] : [])[0]).filter(x => x !== undefined))]; fr.push({ i, art: 'mitte', note: '', cap: o.fein ? o.satz(s) : vgl ? `Vergleich mit ${w.join(' und ') || 'einem Zeichen'}: ${s.res ? 'wahr' : 'falsch'}.` : i === steps.length - 1 ? (o.fehler ? 'Hier bricht dein Code ab.' : 'Dein Code ist durchgelaufen.' + amSchluss()) : w.length ? `Geschrieben: ${w.join(', ')}.` : 'Weiter.', html: !!o.fein }); } });
    const d = struktur && cfg.vor ? { vor: cfg.vor(steps) } : {}; fr.forEach(f => { const s = steps[f.i]; if (heap && !o.own || cfg && cfg.fein && !o.own || struktur && !(id === 'boyer-moore' || id === 'naive-suche')) { const g = { ...f, cap: '', note: '', art: heap || cfg.fein ? 'fein' : f.art }; const m = cfg.modell(s, Object.assign(d, { eingabe: o.eingabe }), g); const mm = JSON.parse(JSON.stringify(m)); f.bild = W => cfg.bild(mm, W); f.vars = s.vars; } else { const text = cfg && cfg.jeder && !o.own; if (text) { if (d.spalten === undefined) d.spalten = cfg.spalten(steps); const t = cfg.jeder(s, d); if (t) { f.bild = W => cfg.bild(t, W); f.vars = s.vars; return; } }
      const m = allgemein(s, d, o.own ? null : A, gl); if (text && m.R[0]) m.ptr = ganz({ i: V(s, 'i') < m.R[0].a.length ? V(s, 'i') : undefined }); const R = m.R[0]; f.bild = heap && R ? W => heapBild({ a: R.a, z: R.z, c: R.c, tok: R.tok, end: s.hp ? s.hp.end : R.a.length - 1, zeig: k => !s.hp || k <= s.hp.end || k === s.hp.weg }, W) : W => allgemeinBild(m, W); f.vars = m.vars; } }); return fr;
  }
  const doppelt = A.stabil === null ? undefined : Object.keys(gl)[0];
  if (cfg.vor) c.vor = cfg.vor(steps); fr.push({ i: 0, cap: cfg.start + (doppelt === undefined ? '' : ` Die ${o.eingabe.a[doppelt]} kommt mehrfach vor: ${o.eingabe.a[doppelt]}a stand am Anfang weiter links als ${o.eingabe.a[doppelt]}b.`), art: 'start', note: '' });
  if (cfg.frames) cfg.frames(steps).forEach(f => fr.push({ ...f, art: 'mitte', note: '' }));
  else { const cc = {}; steps.forEach((s, i) => { let t = s.note || '', cap = ''; if (t || (cfg.still && cfg.still(s))) { const st = cfg.still && cfg.still(s); cap = st && cfg.capStill ? cfg.capStill(s, cc) : cfg.cap ? cfg.cap(s, t, cc) : t; if (s.list) cc.len = s.list.length; } if (cap) fr.push({ i, cap, note: t, art: 'mitte' }); }); }
  fr.push({ i: steps.length - 1, art: 'ende', note: '', cap: cfg.ende(steps[steps.length - 1], o.res) + amSchluss() }); if (cfg.danach) fr.push({ i: steps.length - 1, art: 'danach', note: '', cap: cfg.danach(steps, o) });
  fr.forEach(f => { const s = steps[f.i], m = cfg.modell(s, c, f); f.phase = f.art === 'mitte' && cfg.phase ? cfg.phase(s, c) : ({ start: 'Ausgangslage', ende: 'Ergebnis', danach: 'Vergleich' })[f.art]; f.bild = W => cfg.bild(m, W); }); return fr;
}
/* Verfahren, bei denen der Schalter etwas ändert */
const MIT_LAUF = new Set(['insertion-sort', 'bubble-sort', 'selection-sort', 'quicksort', 'merge-sort', 'heap-sort', 'count-sort', 'map-sort', 'naive-suche', 'boyer-moore']);
root.Szenen = { LAUF, mitLauf: A => MIT_LAUF.has(A.von || A.id), Buehne, rahmen, farben: A => (konf(A) || {}).farben || [], S, werkzeug: { mitLeiste, V, F, bis, txt, line, buchstaben } };
})(typeof window === 'undefined' ? globalThis : window);
