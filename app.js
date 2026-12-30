{
const $ = i => document.getElementById(i), esc = s => String(s).replace(/[&<>"']/g, c => '&#' + c.charCodeAt(0) + ';');
const ALL = [...ALGOS.filter(a => !a.von), ...GRAPHS], byId = Object.fromEntries([...ALGOS, ...GRAPHS].map(a => [a.id, a]));
let store = {}; try { store = JSON.parse(localStorage.getItem('ad-labor') || '{}'); } catch { /* ohne Speicher */ }
let A, B, mode = 's', steps = [], fr = [], sicht = [], idx = 0, timer = 0, shown = '', hint = 0, own = false, runErr = null;
const st = id => store[id] || (store[id] = { done: {} });

/* ---------- Sprache: gilt für alle Algorithmen; Graphen gibt es zusätzlich als Pseudocode ---------- */
const NAME = { cpp: 'C++', java: 'Java' };
const ohneCode = b => b.graph && !b.cppCode;     // nur Pseudocode vorhanden
const lang = () => (store.einstellung || {}).lang === 'java' ? 'java' : 'cpp';
const form0 = {}, pseudo = b => b.graph && (ohneCode(b) || form0[b.id] === 'pseudo');
/* Fassungen: Reihenfolge und Bauweise, je Algorithmus gemerkt */
const wahl = b => ((store.einstellung || {}).wahl || {})[b.id] || { bau: 'folie', ab: false }, schl = w => w.bau + (w.ab ? '-ab' : '');
const fassung = b => b.fassung && b.fassung[schl(wahl(b))] || b;
const pick = (b0, m) => { const b = fassung(b0); return pseudo(b) && (m !== 'c' || ohneCode(b)) ? b : b.graph ? (lang() === 'java' ? b.javaCode : b.cppCode) : lang() === 'java' ? b.java : b; };
const keyL = (b, ps) => b.graph ? (ps ? 'l' : lang() === 'java' ? 'lJ' : 'lC') : lang() === 'java' ? 'lJ' : 'l';     // Lernstand je Sprache
const keyC = () => lang() === 'java' ? 'cJ' : 'c', codeKey = () => lang() === 'java' ? 'codeJ' : 'code';
const gapKey = () => ({ l: 'gaps', lJ: 'gapsJ', lC: 'gapsC' })[keyL(B, A.graph)];
const wrap = c => (A.given ? A.given + '\n\n' : '') + c + (A.end ? '\n' + A.end : '');

/* ---------- Speichern: nur in diesem Browser ---------- */
function save(id) {
  st(id).at = Date.now(); try { localStorage.setItem('ad-labor', JSON.stringify(store)); } catch { /* egal */ }
}
const done = k => { k = k === 'l' ? keyL(B, A.graph) : k === 'c' ? keyC() : k; const d = st(A.id).done; if (!d[k]) { d[k] = 1; save(A.id); way(); } };

/* ---------- Eingaben ---------- */
const parseField = (f, v) => {
  if (A.matrix && Array.isArray(f[2])) {
    const M = String(v).split(/[;\n]/).map(z => z.split(/[\s,]+/).filter(Boolean).map(Number)).filter(z => z.length);
    if (!M.length || M.flat().some(x => !Number.isInteger(x) || Math.abs(x) > 99)) throw Error('Bitte ganze Zahlen von −99 bis 99 eingeben, die Zeilen mit ; trennen.');
    if (M.some(z => z.length !== M[0].length)) throw Error(`Alle Zeilen müssen gleich lang sein. Zeile 0 hat ${M[0].length} Werte, Zeile ${M.findIndex(z => z.length !== M[0].length)} hat ${M.find(z => z.length !== M[0].length).length}.`);
    if (M.length > 6 || M[0].length > 8) throw Error('Höchstens 6 Zeilen und 8 Spalten, sonst wird es unübersichtlich.');
    return M;
  }
  if (Array.isArray(f[2])) {
    const a = String(v).split(/[\s,;]+/).filter(Boolean).map(Number);
    if (!a.length || a.some(x => !Number.isInteger(x) || Math.abs(x) > 999)) throw Error('Bitte ganze Zahlen eingeben, getrennt durch Leerzeichen.');
    if (a.length > 14) throw Error('Höchstens 14 Werte, sonst wird es unübersichtlich.');
    if (A.min !== undefined && a.some(x => x < A.min)) throw Error(`Dieser Folien-Code verarbeitet nur Werte ab ${A.min}.`);
    if ((A.von || A.id) === 'map-sort' && new Set(a).size < 2) throw Error('Map Sort braucht mindestens zwei verschiedene Werte.');
    return a;
  }
  if (typeof f[2] === 'number') { const n = Number(v), m = A.max && A.max[f[0]] || (A.id === 'fib-rek' ? 8 : A.id === 'fib' ? 40 : 999); if (!Number.isInteger(n) || n < 1 || n > m) throw Error(`${f[1]}: eine ganze Zahl von 1 bis ${m}.`); return n; }
  if (f[0] === 'ops') {
    const t = String(v).trim().split(/\s+/).filter(Boolean), re = { stapel: /^(\d{1,3}|p|t)$/, schlange: /^(\d{1,3}|d)$/, liste: /^-?\d{1,3}$/, suchbaum: /^\??\d{1,3}$/, 'avl-baum': /^\d{1,3}$/, 'heap-ops': /^(x|m|\+-?\d{1,3}|-\d{1,2}|\d{1,2}=-?\d{1,3})$/ }[A.von || A.id];
    if (!t.length || t.length > 16) throw Error('Bitte 1 bis 16 Befehle eingeben.'); const bad = t.find(x => !re.test(x)); if (bad) throw Error(`„${bad}“ verstehe ich nicht.`); return t.join(' ');
  }
  const s = String(v).toUpperCase().replace(/[^A-Z ,]/g, ''); if (!s) throw Error('Bitte Buchstaben eingeben (A bis Z, Leerzeichen, Komma).'); return s.slice(0, 60);
};
const inputs = () => ({ ...A.start, ...(st(A.id).inp || {}) });

/* ---------- Ausführen ---------- */
const opt = x => ({ lang: A.lang, quiet: A.quiet, notes: A.notes, hilfs: A.hideArr, watch: 1, ...x });
function load(code) {
  stop(); runErr = null; own = code !== undefined; let r0 = null;
  if (A.graph) steps = A.steps;
  else {
    const src = own ? wrap(code) : A.full, n = src.split('\n').length;
    const r = Cpp.run(src + '\n' + A.driver(inputs()), opt({ trace: true, hide: n + 1, notes: own ? null : A.notes }));
    steps = r.steps; runErr = r.error || null; shown = src; r0 = r;
  }
  bilder(r0);
}
/* Zwei Ansichten: „ablauf“ zeigt nur die wichtigen Bilder, „zeilen“ jede Zeile neben dem Code */
const setz = () => store.einstellung || {}, ansicht = () => setz().ansicht === 'zeilen' ? 'zeilen' : 'ablauf';
const TEMPO = [.5, 1, 2, 4, 8], tempo = () => TEMPO.includes(setz().tempo) ? setz().tempo : 1;
const merke = (k, v) => { st('einstellung')[k] = v; save('einstellung'); };
let buehne = null;
function bilder(r) {
  const fein = ansicht() === 'zeilen'; let v = A, st1 = steps, res = r ? r.result.ergebnis : undefined;
  if (!fein && !own && B.graph && !A.graph && mode === 's') { v = B; st1 = B.steps; }                      // Graphen: die Bilder zum Pseudocode, gleicher Ablauf
  if (!fein && !own && A.id === 'avl-baum' && A.lang === 'java') { v = B; const q = Cpp.run(B.full + '\n' + B.driver(inputs()), { lang: 'cpp', quiet: B.quiet, notes: B.notes, watch: 1, trace: true, hide: B.codeLines + 1 }); st1 = q.steps; }
  sicht = st1; fr = Szenen.rahmen(v, st1, { own, fein, res, eingabe: inputs(), satz: s => satz(s, st1) }); fr.v = v; fr.fremd = st1 !== steps;
  if (buehne) buehne.leer(); idx = 0; $('pos').max = Math.max(0, fr.length - 1);
  const f = Szenen.farben(A), g = B.graph ? (/kruskal|prim/.test(A.id) ? [['node hell', 'Knoten'], ['zug', 'Kante wird geprüft'], ['hell', 'gehört zum Baum']] : A.id === 'bellman-ford' ? [['zug', 'Kante wird geprüft'], ['hell', 'Weg über den Vorgänger']] : [['hell', 'weiß: noch offen'], ['grau', 'grau: in Arbeit'], ['schwarz', 'schwarz: fertig'], ['zug', 'gerade dran']]) : f;
  const eigen = (own || fein) && !(['tree', 'list', 'hanoi', 'text'].includes(A.view) || ['heap', 'summe'].includes(A.view) && !own);
  $('legende').innerHTML = (own || fein && !B.graph ? (eigen ? [['cmp', 'wird verglichen'], ['zug', 'wurde geschrieben'], ...(!own && A.haelften ? [['klein', 'linke Hälfte, noch offen'], ['gross', 'rechte Hälfte, noch offen']] : [])] : f) : A.id === 'dijkstra' ? g.filter(x => x[0] !== 'grau') : g).map(x => `<span><i class="${x[0]}"></i>${esc(x[1])}</span>`).join('');
  document.body.classList.toggle('breit', mode === 's' && !fein); draw();
}
const out = r => r.error ? null : JSON.stringify([r.result.ergebnis, r.result.a, r.out]);
let refs = {};
const ref = (a, i) => refs[a.id + a.lang + i] || (refs[a.id + a.lang + i] = Cpp.run(a.full + '\n' + a.driver(a.tests[i]), { lang: a.lang, quiet: a.quiet }));
const trial = (code, i) => Cpp.run(wrap(code) + '\n' + A.driver(A.tests[i]), { lang: A.lang, quiet: A.quiet, maxOps: 60000 });

/* ---------- Bühne ---------- */
const V = (s, n) => { const v = s.vars.filter(x => x.n === n); return v.length ? v[v.length > 1 ? v.findIndex(x => !x.member) : 0].v : undefined; };
const chg = (a, p) => { const q = p && p.arrays.find(x => x.id === a.id); return a.a.map((x, i) => !!q && q.a[i] !== x); };
const ptrs = (s, names, n) => { const o = Array.from({ length: n }, () => []); (names || '').split(' ').filter(Boolean).forEach(k => { const v = V(s, k); if (v !== undefined && /^\d+$/.test(v) && +v < n) o[+v].push(k); }); return o; };
const inRange = (s, i) => { if (!A.range) return true; const a = V(s, A.range[0]), b = V(s, A.range[1]); return a === undefined || b === undefined || a === '?' || b === '?' || +a > +b || (i >= +a && i <= +b); };
function bars(s, p, a) {
  const P = ptrs(s, A.ptr, a.a.length), c = chg(a, p), m = Math.max(1, ...a.a.map(x => Math.abs(+x) || 0));
  return `<div class="bars">${a.a.map((v, i) => `<div class="${c[i] ? 'hot' : ''} ${inRange(s, i) ? '' : 'off'}">${esc(v)}<i style="height:${Math.max(4, Math.round((Math.abs(+v) || 0) / m * 130))}px"></i><small>${i}</small><b>${P[i].join(' ')}</b></div>`).join('')}</div>`;
}
function cells(s, p, a, names, label) {
  const P = ptrs(s, names, a.a.length), c = chg(a, p);
  return `<div>${label ? `<div class="lab">${esc(label)}</div>` : ''}<div class="cells">${a.a.map((v, i) => `<div class="${c[i] ? 'hot' : ''} ${label ? '' : inRange(s, i) ? '' : 'off'}"><span>${v === '?' ? '·' : esc(v)}</span><small>${i}</small><b>${P[i].join(' ')}</b></div>`).join('')}</div></div>`;
}
function treeSvg(root, hot) {
  if (!root) return '<p>Der Baum ist leer.</p>';
  const N = [], E = []; let x = 0, dmax = 0;
  const go = (n, d) => { if (!n) return null; const l = go(n.l, d + 1), me = { n, x: x++, d }; dmax = Math.max(dmax, d); const r = go(n.r, d + 1); N.push(me); [l, r].forEach(k => k && E.push([me, k])); return me; };
  go(root, 0); const w = Math.max(x * 52 + 60, 240), X = k => 24 + (k.x + .5) * (w - 60) / x, Y = k => 26 + k.d * 58;
  return `<svg viewBox="0 0 ${w} ${dmax * 58 + 56}" style="max-width:${Math.min(620, w * 1.25)}px" role="img" aria-label="Baum">${E.map(([a, b]) => `<line x1="${X(a)}" y1="${Y(a)}" x2="${X(b)}" y2="${Y(b)}" stroke="#7fb0ff" stroke-width="2"/>`).join('')}${N.map(k => { const h = hot.has(k.n.id); return `<circle cx="${X(k)}" cy="${Y(k)}" r="20" fill="${h ? '#ff5c8a' : '#0b3d91'}" stroke="${h ? '#ff5c8a' : '#7fb0ff'}" stroke-width="2"/><text x="${X(k)}" y="${Y(k)}" ${h ? 'style="fill:#2a0010"' : ''}>${esc(k.n.v)}</text>${k.n.h !== undefined ? `<text x="${X(k) + 25}" y="${Y(k) - 16}" style="font-size:13px;fill:#a9c0ee">h${k.n.h}</text>` : ''}`; }).join('')}</svg>`;
}
const heapTree = (a, hot) => { const f = i => i < a.length ? { id: i, v: a[i], l: f(2 * i + 1), r: f(2 * i + 2) } : null; return treeSvg(f(0), hot); };
function hanoi(s) {
  const n = inputs().n, P = [Array.from({ length: n }, (_, i) => n - i), [], []];
  s.out.split('\n').filter(Boolean).forEach(l => { const [a, b] = l.split(' ').map(Number); if (P[a - 1] && P[b - 1] && P[a - 1].length) P[b - 1].push(P[a - 1].pop()); });
  return `<svg viewBox="0 0 600 210" role="img" aria-label="Türme">${P.map((p, i) => { const c = 100 + i * 200; return `<rect x="${c - 4}" y="30" width="8" height="140" fill="#7fb0ff"/><rect x="${c - 88}" y="168" width="176" height="8" fill="#7fb0ff"/><text x="${c}" y="194">Stab ${i + 1}</text>${p.map((r, k) => `<rect x="${c - 18 - r * 13}" y="${146 - k * 23}" width="${36 + r * 26}" height="20" rx="6" fill="${r === n ? '#ff5c8a' : '#fff'}"/>`).join('')}`; }).join('')}</svg>`;
}
function textView(s) {
  const T = s.arrays.find(a => a.name === 'Text') || s.arrays.find(a => a.char), M = s.arrays.find(a => a.name === 'Muster') || s.arrays.filter(a => a.char)[1]; if (!T || !M) return '';
  const i = +V(s, 'i'), j = +V(s, 'j'), o = A.off === 'i' ? i : i - j, at = A.off === 'i' ? i + j : i, okO = Number.isInteger(o) && o >= 0 && o < T.a.length;
  const row = (a, off, h) => `<div class="cells" style="margin-left:${off * 24}px">${a.map((c, k) => `<div class="${k === h ? 'hot' : ''}"><span>${c === ' ' ? '&nbsp;' : esc(c)}</span></div>`).join('')}</div>`;
  const sh = s.arrays.find(a => a.name === 'shift'), nm = k => k === 26 ? 'Leerzeichen' : k === 27 ? 'Komma' : String.fromCharCode(65 + k);
  return `<div class="txt" data-x="${okO ? o * 24 : 0}">${row(T.a, 0, okO ? at : -1)}<div style="height:8px"></div>${row(M.a, okO ? o : 0, okO ? j : -1)}</div>` + (sh ? `<div class="vars"><span>shift</span>${sh.a.map((v, k) => v !== '?' && +v !== M.a.length ? `<span>${nm(k)}: ${esc(v)}</span>` : '').join('')}<span>sonst: ${M.a.length}</span></div>` : '');
}
function listView(s) {
  if (!s.list || !s.list.length) return `<p>Die Liste ist leer: head und tail sind ${A.lang === 'java' ? 'null' : 'NULL'}.</p>`;
  const w = Object.fromEntries(s.ptrs.map(([n, id]) => [n, id])), W = 86;
  return `<svg viewBox="0 0 ${Math.max(3, s.list.length + 1) * W} 96" style="max-width:${Math.max(3, s.list.length + 1) * W * 1.1}px;min-width:${(s.list.length + 1) * 56}px" role="img" aria-label="Liste">${s.list.map((e, i) => { const n = Object.keys(w).filter(k => w[k] === e.id).join(' '), h = w.curr === e.id || w.elem === e.id; return `<rect x="${i * W + 4}" y="14" width="52" height="38" rx="6" fill="${h ? '#ff5c8a' : '#0b3d91'}" stroke="#7fb0ff" stroke-width="2"/><text x="${i * W + 30}" y="33" ${h ? 'style="fill:#2a0010"' : ''}>${esc(e.v)}</text><path d="M${i * W + 56} 33h26m-7-6 7 6-7 6" fill="none" stroke="#7fb0ff" stroke-width="2"/><text x="${i * W + 30}" y="${66 + (i % 2) * 16}" style="font-size:13px;fill:#ffb3c8">${n}</text>`; }).join('')}<text x="${s.list.length * W + 26}" y="33" style="fill:#a9c0ee">${A.lang === 'java' ? 'null' : 'NULL'}</text></svg>`;
}
function graphSvg(s) {
  const g = A.g, mx = Math.max(...g.pos.map(p => p[0])), my = Math.max(...g.pos.map(p => p[1])), sx = 500 / mx, sy = my > 1 ? 92 : 130;
  const P = g.pos.map(([x, y]) => [50 + x * sx, 42 + y * sy]), w = 600, h = my * sy + 84, has = new Set(g.E.map(e => e[0] + '>' + e[1]));
  const lines = g.E.map(([u, v, wt]) => {
    let [x1, y1] = P[u], [x2, y2] = P[v]; const L = Math.hypot(x2 - x1, y2 - y1), dx = (x2 - x1) / L, dy = (y2 - y1) / L, two = g.dir && has.has(v + '>' + u) ? 8 : 0;
    x1 += dx * 22 - dy * two; y1 += dy * 22 + dx * two; x2 -= dx * 23 + dy * two; y2 -= dy * 23 - dx * two;
    const k = g.dir ? u + '>' + v : (u < v ? u + '-' + v : v + '-' + u), act = s.e && ((s.e[0] === u && s.e[1] === v) || (!g.dir && s.e[0] === v && s.e[1] === u)), t = s.tree.includes(k), no = s.no && s.no.includes(k);
    const c = act ? '#ff5c8a' : t ? '#fff' : no ? '#4a6fb3' : '#7fb0ff', q = .42, lx = x1 + (x2 - x1) * q - dy * (two ? 13 : 12), ly = y1 + (y2 - y1) * q + dx * (two ? 13 : 12);
    return `<path d="M${x1} ${y1}L${x2} ${y2}" stroke="${c}" stroke-width="${act || t ? 5 : 2}" ${no ? 'stroke-dasharray="3 6"' : ''} fill="none"/>${g.dir ? `<path d="M${x2 - dx * 12 - dy * 6} ${y2 - dy * 12 + dx * 6}L${x2} ${y2}L${x2 - dx * 12 + dy * 6} ${y2 - dy * 12 - dx * 6}" fill="none" stroke="${c}" stroke-width="3"/>` : ''}${wt !== undefined ? `<text x="${lx}" y="${ly}" style="fill:${act ? '#ffb3c8' : '#cfe0ff'}">${wt}</text>` : ''}`;
  }).join('');
  const nodes = P.map(([x, y], i) => { const c = s.col[i], f = s.cur === i ? '#ff5c8a' : ['#fff', '#aeb9cf', '#05070d'][c], ink = s.cur === i ? '#2a0010' : c === 2 ? '#fff' : '#0a1c40'; const up = g.pos[i][1] < my / 2 || (g.pos[i][1] === my / 2 && my > 0); return `<circle cx="${x}" cy="${y}" r="21" fill="${f}" stroke="${c === 2 ? '#7fb0ff' : '#fff'}" stroke-width="2"/><text x="${x}" y="${y}" style="fill:${ink};font-size:${String(s.lab[i]).length > 4 ? 12 : 14}px">${esc(s.lab[i])}</text>${s.own ? '' : `<text x="${x}" y="${y + (up ? -33 : 33)}" style="fill:#cfe0ff">${g.s && !i ? 's = v0' : 'v' + i}</text>`}`; }).join('');
  let x = `<div class="gw"><svg viewBox="0 0 ${w} ${h}" role="img" aria-label="Graph">${lines}${nodes}</svg>`;
  if (s.parent) x += `<div><div class="lab">Verweis nach oben (Wurzeln zeigen auf sich selbst)</div><div class="cells">${s.parent.map((p, i) => `<div class="${p === i ? 'good' : ''}"><span>${p}</span><small>${i}</small></div>`).join('')}</div></div>`;
  if (s.heap && s.heap.length) x += `<div><div class="lab">Min-Heap H: Knoten und Schlüssel</div>${heapTree(s.heap.map(q => q.join(':')), new Set())}</div>`;
  return x + `</div><div class="vars">${s.rows.filter(r => !(r[0] === 'H' && s.heap.length)).map(([k, v]) => `<span>${esc(k)}: ${esc(v)}</span>`).join('')}</div>`;
}
/* Graph aus den Variablen des laufenden Programms zeichnen */
function graphVon(s) {
  const g = A.g, z = x => x === undefined || x === '?' ? '' : x === 'MAX' ? '∞' : x === '-1' ? 'NULL' : x, feld = n => { const a = s.arrays.find(x => x.name === n && x.member); return a && a.a; };
  const col = (feld('color') || []).map(x => +x || 0), pred = feld('pred') || [], o = s.objs || {}, H = o.H, u = V(s, 'u'), v = V(s, 'v'), ok = x => /^\d+$/.test(x || '') && +x < g.n;
  const k = Array.from({ length: g.n }, (_, i) => i), mst = (feld('MST') || []).map(x => (x.match(/\d+/g) || []).map(Number)).filter(x => x.length === 2);
  const heap = H && Array.isArray(H.h) ? H.h.slice(0, +H.size).map(Number) : [], hk = H && H.key || [];
  k.forEach(i => { if (col[i] === undefined) col[i] = H && !heap.includes(i) ? 2 : 0; });
  const kante = (a, b) => g.dir ? a + '>' + b : a < b ? a + '-' + b : b + '-' + a, E = feld('E');
  const tree = mst.length ? mst.map(e => kante(...e)) : A.id === 'kruskal' ? [] : pred.map((q, i) => ok(q) && (A.id !== 'prim' || col[i]) ? kante(+q, i) : null).filter(Boolean);
  const dist = feld('dist'), f = feld('firsttime'), l = feld('lasttime'), par = feld('parent'), anz = V(s, 'i');
  const no = A.id === 'kruskal' && E && ok(u) && ok(v) ? E.slice(0, anz === undefined ? 0 : +anz).map(x => (x.match(/\d+/g) || []).map(Number)).map(e => kante(...e)).filter(x => !tree.includes(x)) : [];
  const rows = s.vars.filter(x => !x.member && !/^(k|elem|Q|H)$/.test(x.n)).map(x => [x.n, x.v === '?' ? '–' : z(x.v)]);
  if (o.Q && Array.isArray(o.Q.o)) { const q = o.Q, n = q.o.length, a = []; if (q.empty === 'false') { let i = +q.first; do { a.push('v' + q.o[i]); i = (i + 1) % n; } while (i !== +q.last && a.length < n); } rows.push(['Q', a.join(', ') || '∅']); }
  if (f) rows.push(['time', z(V(s, 'time')) || '–']);
  if (s.list) rows.push(['Liste', s.list.map(e => 'v' + e.v).join(', ') || '∅']);
  if (H && !heap.length) rows.push(['H', '∅']);
  if (feld('pred') && pred.some(x => x !== '?')) rows.push(['pred', pred.map(x => z(x) || '–').join(', ')]);
  return graphSvg({ col, tree, no, cur: ok(u) && !/kruskal|bellman/.test(A.id) ? +u : -1, e: ok(u) && ok(v) ? [+u, +v] : null, rows, heap: heap.map(i => ['v' + i, z(hk[i])]),
    lab: k.map(i => A.lab === 'dist' ? z((dist || [])[i]) : A.lab === 'zeit' ? (+f[i] ? f[i] + '/' + (+l[i] ? l[i] : '') : '') : 'v' + i), own: A.lab === 'name', parent: par && par.some(x => x !== '?') && s.vars.some(x => /^[uiv]$/.test(x.n)) ? par.map(x => x === '?' ? -1 : +x) : null });
}
function stage(s, p) {
  if (fr.v.graph) return graphSvg(s);
  if (A.view === 'graph') return graphVon(s) + (s.stack.length > 1 ? `<div class="stack" aria-label="Aufrufe">${s.stack.map(x => `<span>${esc(x)}</span>`).join('')}</div>` : '');
  let h = '', used = new Set(); const arr = s.arrays.filter(a => !(A.hideArr || []).includes(a.name)), main = arr.find(a => a.name === 'a' && !a.member);
  if (A.view === 'hanoi') h = hanoi(s);
  else if (A.view === 'text') h = textView(s);
  else if (A.view === 'tree') { const hot = new Set(s.ptrs.filter(x => x[0] !== 'root').map(x => x[1])); h = treeSvg(s.tree && s.tree.root, hot) + (s.lose || []).map(n => `<div class="lose"><div class="lab">Noch nicht eingehängt</div>${treeSvg(n, hot)}</div>`).join(''); }
  else if (A.view === 'list') h = listView(s);
  else {
    if (main && A.view !== 'cells') { h = bars(s, p, main); used.add(main); }
    if (A.view === 'heap' && main) { const r = V(s, 'root'), l = V(s, 'largest'); h += heapTree(main.a, new Set([r, l].filter(x => /^\d+$/.test(x || '')).map(Number))); }
    arr.filter(a => !used.has(a)).forEach(a => { const m = a === main; h += cells(s, p, a, m ? A.ptr : a.member ? (A.ptrMember || {})[a.name] : (A.ptr2 || {})[a.name], m ? '' : a.name); });
  }
  const chars = new Set(s.arrays.map(a => a.name)), hide = n => A.view === 'hanoi' ? !/^(n|stab\d)$/.test(n) : false;
  const vs = s.vars.filter(v => !chars.has(v.n) || !v.member).filter(v => !hide(v.n));
  const old = p && p.depth === s.depth ? Object.fromEntries(p.vars.map(v => [v.n + !!v.member, v.v])) : null;
  h += `<div class="vars ${A.view === 'vars' ? 'big' : ''}">${vs.map(v => `<span class="${old && old[v.n + !!v.member] !== v.v ? 'ch' : ''}">${esc(v.n)} = ${v.v === '?' ? '–' : esc(v.v)}</span>`).join('')}</div>`;
  if (s.stack.length > 1 || A.view === 'vars') h += `<div class="stack" aria-label="Aufrufe">${s.stack.map(x => `<span>${esc(x)}</span>`).join('')}</div>`;
  if (s.out && A.view !== 'hanoi') h += `<div class="stack"><span>Ausgabe: ${esc(s.out.trim().split('\n').slice(-1)[0])}</span></div>`;
  return h;
}
const NAMEN = { MIN: 'die kleinste int-Zahl', MAX: '∞', '?': 'noch leer' };
/* Erklärung für „Zeile für Zeile“: Notiz zur Zeile, sonst aus dem abgeleitet, was sich geändert hat */
const weit = l => l.replace(/=/g, ' = ');
/* Sprünge zwischen Funktionen: Absprung, Rückkehr, sonst die Erklärung der Zeile */
function satz(s, alle) {
  if (!s.kette) return zeilensatz(s, alle);
  const k = alle.indexOf(s), p = alle[k - 1], c = x => `<code>${esc(weit(x))}</code>`, hier = s.kette[s.kette.length - 1];
  const fertig = p && p.kette && p.kette.length > s.kette.length && hier ? p.kette[p.kette.length - 1].label : '';
  const zurueck = fertig ? `<b class="ret">↩ Zurück</b> aus ${c(fertig)}${p.kind === 'return' && p.rv !== undefined ? ` mit dem Ergebnis ${c(p.rv)}` : ''}. ` : '';
  if (s.kind === 'ruf') return `${zurueck}<b class="ruf">↪ Sprung:</b> Zeile ${s.line} ruft ${c(s.ziel)} auf. ${hier ? c(hier.label) + ' wartet so lange hier.' : ''}`;
  if (s.kind === 'call' && s.kette.length > 1) return `<b class="ruf">↪ Angekommen</b> in ${c(hier.label)}.`;
  const t = zeilensatz(s, alle).replace(/^Der Aufruf ist zurück(\. |, weiter geht es hier\.$)/, '');
  return zurueck + (t || `Weiter in ${c(hier ? hier.label : '')}, Zeile ${s.line}.`);
}
function zeilensatz(s, alle) {
  if (s.kind === undefined) return esc(s.note);
  if (s.note) return (s.kind === 'cond' ? `<b class="${s.res ? 'y' : 'n'}">${s.res ? 'Ja.' : 'Nein.'}</b> ` : '') + esc(s.note);
  const zeile = A.full && !own ? A.full.split('\n')[s.line - 1] || '' : shown.split('\n')[s.line - 1] || '', p = alle[s.nr === undefined ? alle.indexOf(s) - 1 : s.nr - 1], c = x => `<code>${esc(x)}</code>`;
  if (s.kind === 'call') { const q = s.stack[s.stack.length - 1] || ''; return `${c(q.split('(')[0])} startet${/\(.+\)/.test(q) ? ' mit ' + c(q.replace(/^[^(]*\(|\)$/g, '').replace(/=/g, ' = ')) : ''}.`; }
  if (s.kind === 'return') return s.rv === undefined ? 'Die Funktion ist fertig, es geht beim Aufrufer weiter.' : `Die Funktion ist fertig und gibt ${c(s.rv)} zurück.`;
  if (s.kind === 'cond') { const schl = /^\s*(\}\s*)?(for|while)\b/.test(zeile) || /\}\s*while/.test(zeile), w = `<b class="${s.res ? 'y' : 'n'}">${s.res ? 'Ja' : 'Nein'}</b>`; return `Gilt ${c(s.src)}? ${w}${schl ? (s.res ? ', die Schleife läuft weiter.' : ', die Schleife ist zu Ende.') : s.res ? ', dieser Teil wird ausgeführt.' : ', dieser Teil wird übersprungen.'}`; }
  // Nach einem Unteraufruf mit dem letzten Schritt derselben Ebene vergleichen, nicht mit den Variablen des Aufrufs
  const zurueck = !!p && p.depth > s.depth; let vor = p; if (zurueck) for (let k = alle.indexOf(p); k >= 0; k--) if (alle[k].depth <= s.depth) { vor = alle[k]; break; }
  const neu = [], alt = vor && vor.depth === s.depth ? Object.fromEntries(vor.vars.map(v => [v.n + !!v.member, v.v])) : {};
  s.vars.forEach(v => { if (alt[v.n + !!v.member] !== v.v && v.v !== '?' && !/^→$/.test(v.v)) neu.push(`${c(v.n)} ist jetzt ${esc(NAMEN[v.v] || v.v.replace('→ ', 'der Knoten mit Wert '))}`); });
  s.arrays.forEach(a => { const q = p && p.arrays.find(x => x.id === a.id); if (!q) { if (p && p.depth === s.depth) neu.push(`das Feld ${c(a.name)} mit ${a.a.length} Plätzen ist angelegt`); } else a.a.forEach((x, i) => { if (q.a[i] !== x && neu.length < 4) neu.push(`${c(a.name + '[' + i + ']')} ist jetzt ${esc(NAMEN[x] || x)}`); }); });
  if (p && s.out !== p.out && !neu.length) return `Ausgabe: ${c(s.out.slice(p.out.length).trim() || 'neue Zeile')}.`;
  if (neu.length) { const t = neu.slice(0, 4).join(', ') + '.'; return (zurueck ? 'Der Aufruf ist zurück. ' : '') + (t[0] === 'd' ? 'D' + t.slice(1) : t); }
  const zu = /^([^=<>!]+?(?:->|\.|\[)[^=<>!]*?)\s*=(?!=)\s*([^=]+?);?$/.exec(s.src);
  if (zu && !zurueck) return `${c(zu[1])} wird auf ${c(zu[2])} gesetzt.`;
  return /^(int|double|bool|boolean|char)\b[^=]*$/.test(s.src) ? 'Die Variablen werden angelegt, noch ohne Wert.' : /\w\s*\(/.test(s.src) ? 'Der Aufruf ist zurück, weiter geht es hier.' : /\bdelete\b/.test(s.src) ? 'Der Speicher wird freigegeben.' : 'Diese Zeile läuft, die Variablen behalten ihre Werte.';
}
const isRow = s => !A.graph && !own && A.rows[s.line] && s.last && s.kind !== 'cond' && s.kind !== 'call' && s.kind !== 'init';
const rowIn = k => !fr.fremd && fr[k] && sicht.slice(k ? fr[k - 1].i + 1 : 0, fr[k].i + 1).some(isRow);
const breite = () => { const c = getComputedStyle($('view')); return Math.max(260, $('view').clientWidth - parseFloat(c.paddingLeft) - parseFloat(c.paddingRight)); };
const ruhig = matchMedia('(prefers-reduced-motion: reduce)');
function zeichne(f, s, p, dur) {
  if (!f.bild) { $('view').innerHTML = stage(s, p); return; }
  if (!buehne) buehne = new Szenen.Buehne($('view'));
  const W = breite(), pic = f.bild(W); let bild = $('view');
  buehne.zeige(pic, ruhig.matches ? 0 : dur, W);
  if ((pic.W || 0) > W + 2 && pic.fokus) bild.scrollTo({ left: Math.max(0, pic.fokus - W / 2), behavior: dur ? 'smooth' : 'auto' });
  const v = $('werte'), alt = p && p.depth === s.depth ? Object.fromEntries(p.vars.map(x => [x.n + !!x.member, x.v])) : {}, zeig = ansicht() === 'zeilen' || own;
  const arr = new Set(s.arrays.map(x => x.name)); v.innerHTML = zeig ? s.vars.filter(x => !arr.has(x.n)).map(x => `<span class="${p && p.depth === s.depth && alt[x.n + !!x.member] !== x.v ? 'ch' : ''}">${esc(x.n)} = ${x.v === '?' ? '–' : esc(x.v)}</span>`).join('') : '';
}
function draw(dur = 0) {
  const f = fr[idx], s = f && sicht[f.i], p = f && sicht[f.i - 1], end = idx >= fr.length - 1; $('werte').innerHTML = '';
  if (!s) { if (buehne) buehne.leer(); $('view').innerHTML = '<p>Noch nichts ausgeführt.</p>'; $('say').innerHTML = runErr ? errText() : ''; $('phase').textContent = ''; }
  else { zeichne(f, s, p, dur); $('say').innerHTML = (f.html ? f.cap : esc(f.cap)) + (end && runErr ? '<br>' + errText() : ''); $('phase').textContent = f.phase || (ansicht() === 'zeilen' && s.kette && s.kette.length ? 'Du bist in ' + weit(s.kette[s.kette.length - 1].label) : ''); }
  $('pos').value = idx; $('cnt').textContent = fr.length ? `${idx + 1} / ${fr.length}` : '';
  $('back').disabled = $('null').disabled = idx <= 0; $('fwd').disabled = $('end').disabled = end;
  let rows = false, noch = false; for (let k = 0; k < fr.length; k++) if (rowIn(k)) { rows = true; if (k > idx) { noch = true; break; } } $('row').hidden = !rows; $('row').disabled = !noch;
  const box = $('panel').querySelector('.code'); if (box && s && !document.body.classList.contains('breit') && (mode === 's' || (mode === 'l' && !A.graph)) && !fr.fremd) { box.querySelectorAll('.on').forEach(x => x.classList.remove('on')); const l = box.querySelector(`[data-n="${s.line}"]`); if (l) { l.classList.add('on'); const y = l.offsetTop; if (y < box.scrollTop + 20 || y > box.scrollTop + box.clientHeight - 60) box.scrollTop = y - box.clientHeight / 2; } }
  springe(box, s);
  if (end && s && !own && !runErr && fr.length > 1) done('s');
  if (!timer) $('play').textContent = end && fr.length > 1 ? 'Nochmal' : 'Abspielen'; $('dauer').textContent = fr.length > 1 ? `Ganzer Durchlauf: etwa ${dauer()}` : '';
  table();
}
/* Zeilen einer Funktion: ab der Kopfzeile bis zur schließenden Klammer */
function block(z, von) {
  let t = 0, auf = false;
  for (let i = von - 1; i < z.length; i++) { for (const c of z[i].replace(/\/\/.*/, '')) { if (c === '{') { t++; auf = true; } else if (c === '}') t--; } if (auf && t <= 0) return [von, i + 1]; }
  return [von, z.length];
}
/* Im Code: laufende Funktion hell, der Rest blass, wartende Aufrufstelle gelb. Darunter die Aufrufkette */
function springe(box, s) {
  const el = $('kette'); if (!el) return;
  const an = box && s && s.kette && s.kette.length && !document.body.classList.contains('breit') && !fr.fremd && (fr.tief = fr.tief === undefined ? steps.some(x => x.kette && x.kette.length > 1) : fr.tief);
  if (box) box.querySelectorAll('.weg,.warte').forEach(x => x.classList.remove('weg', 'warte'));
  el.hidden = !an; if (!an) return;
  const K = s.kette, n = K.length - 1, [a, b] = block(A.full.split('\n'), K[n].fz);
  box.querySelectorAll('[data-n]').forEach(x => { const l = +x.dataset.n; x.classList.toggle('weg', l < a || l > b); if (l === K[n].von && l !== s.line) { x.classList.remove('weg'); x.classList.add('warte'); } });
  el.innerHTML = `<h3>Wer hat wen aufgerufen?</h3><ol>${K.map((x, i) => `<li class="${i === n ? 'jetzt' : ''}" style="--e:${Math.min(i, 6)}"><code>${esc(weit(x.label))}</code> <span>${i === n ? 'läuft gerade' : `wartet in Zeile ${K[i + 1].von || '–'}`}</span></li>`).join('')}</ol>${n ? '<p>Gelb im Code: Hier geht es nach der Rückkehr weiter.</p>' : ''}`;
}
const errText = () => `<b class="n">Zeile ${ownLine(runErr.line)}: ${esc(runErr.msg)}</b>`;
const ownLine = l => { const n = l - (own ? A.givenLines : 0); return n > 0 ? n : 'im vorgegebenen Teil ' + l; };
function table() {
  const el = $('rows'); if (!el) return; const R = [{ a: null }], src = A.rowsArr || 'a';
  const get = s => { const a = s.arrays.find(x => x.name === src); return a && a.a; };
  if (A.graph || fr.fremd || !steps.some(isRow) || !get(steps.find(isRow))) { el.parentNode.hidden = true; return; }
  el.parentNode.hidden = false; const first = inputs().a, list = src === 'a' ? [first.map(String)] : [];
  steps.slice(0, fr[idx] ? fr[idx].i + 1 : 0).filter(isRow).forEach(s => { const a = get(s); if (a) list.push(a); });
  el.innerHTML = `<table>${list.map((r, i) => `<tr>${r.map((v, k) => `<td class="${i && list[i - 1][k] !== v ? 'c' : ''}">${esc(v)}</td>`).join('')}</tr>`).join('')}</table>` + (list.length ? '' : 'Noch keine Zeile fertig.');
}
/* ---------- Abspielen ---------- */
const takt = () => (ansicht() === 'zeilen' ? 1700 : 1800) / tempo();                       // Zeit je Bild
const dauer = () => { const t = Math.round(fr.length * takt() / 1000); return t < 60 ? t + ' s' : `${Math.floor(t / 60)}:${String(t % 60).padStart(2, '0')} min`; };
const move = (d, sanft = true) => { idx = Math.max(0, Math.min(fr.length - 1, idx + d)); draw(sanft && Math.abs(d) === 1 ? Math.min(620, takt() * .55) : 0); };
function stop() { clearTimeout(timer); timer = 0; $('play').textContent = fr.length > 1 && idx >= fr.length - 1 ? 'Nochmal' : 'Abspielen'; }
function weiter() { timer = setTimeout(() => { if (idx >= fr.length - 1) return stop(); move(1); if (idx >= fr.length - 1) return stop(); weiter(); }, takt()); }
const spiel = () => { if (timer) return stop(); if (fr.length < 2) return; if (idx >= fr.length - 1) { idx = 0; draw(); } $('play').textContent = 'Pause'; timer = -1; clearTimeout(timer); move(1); if (idx < fr.length - 1) weiter(); else stop(); };
$('play').onclick = spiel;
$('back').onclick = () => { stop(); move(-1); }; $('fwd').onclick = () => { stop(); move(1); };
$('null').onclick = () => { stop(); idx = 0; draw(); }; $('end').onclick = () => { stop(); idx = Math.max(0, fr.length - 1); draw(); stop(); };
$('row').onclick = () => { stop(); for (let k = idx + 1; k < fr.length; k++) if (rowIn(k)) { idx = k; return draw(); } };
$('pos').oninput = e => { stop(); idx = +e.target.value; draw(); };
$('tempo').innerHTML = TEMPO.map(t => `<button type="button" data-t="${t}">${String(t).replace('.', ',')}×</button>`).join('');
const knoepfe = () => { $('tempo').querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', +b.dataset.t === tempo())); ['ablauf', 'zeilen'].forEach(a => $('v-' + a).setAttribute('aria-pressed', ansicht() === a)); };
$('tempo').onclick = e => { const t = +e.target.dataset.t; if (!t) return; merke('tempo', t); knoepfe(); if (timer) { clearTimeout(timer); weiter(); } $('dauer').textContent = `Ganzer Durchlauf: etwa ${dauer()}`; };
['ablauf', 'zeilen'].forEach(a => $('v-' + a).onclick = () => { if (ansicht() === a) return; const i = fr[idx] && !fr.fremd ? fr[idx].i : -1; merke('ansicht', a); knoepfe(); stop(); load(own && $('edit') ? $('edit').value : undefined); if (i > 0 && !fr.fremd) { const k = fr.findIndex(f => f.i >= i); if (k > 0) { idx = k; draw(); } } });
addEventListener('keydown', e => { if (e.target.closest('input,textarea,select,button,a,summary') && !(e.target.id === 'pos') || e.ctrlKey || e.metaKey || e.altKey) return; if (e.key === ' ') { e.preventDefault(); spiel(); } else if (e.target.id !== 'pos' && e.key === 'ArrowRight') { stop(); move(1); } else if (e.target.id !== 'pos' && e.key === 'ArrowLeft') { stop(); move(-1); } });
let breit0 = innerWidth; addEventListener('resize', () => { if (innerWidth !== breit0) { breit0 = innerWidth; draw(); } });

/* ---------- Code-Seite ---------- */
const paint = l => esc(l).replace(/(\/\/.*$)/, '<em>$1</em>').replace(/\b(int|double|char|void|for|while|do|if|else|return|new|delete|class|public|private|typedef|break|true|false|NULL|null|boolean|String|static|final|const|throw|this|bool|Algorithmus|Solange|Für|Falls|Gib)\b(?![^<]*<\/em>)/g, '<strong>$1</strong>');
const listing = () => `<div class="code" tabindex="0" aria-label="Code">${A.full.split('\n').map((l, i) => `<div data-n="${i + 1}" class="${i < (A.givenLines || 0) || (A.end && i === A.codeLines - 1) ? 'giv' : ''}">${paint(l)}</div>`).join('')}</div>`;
const quelle = () => A.src.map(([v, p]) => `V${v} S. ${p}`).join(', ');
const kind = () => A.herkunft ? `${NAME[A.lang]}: ${A.herkunft}` : B.graph && !A.graph ? `${NAME[A.lang]}, übertragen aus dem Pseudocode` : A.lang === 'java' ? 'Java, übertragen aus dem C++ der Folie' : A.art === 'code' ? 'C++ von der Folie' : A.art === 'pseudo' ? 'Pseudocode von der Folie' : 'Nach der Beschreibung auf der Folie';
const gaps = () => [...A.gapCode.matchAll(/⟦([^⟧]*)⟧/g)].map(m => A.graph && !m[1].startsWith('|') ? m[1].split('|') : [m[1]]);
const norm = s => s.replace(/\s+/g, '').replace(/;$/, '').replace(/−|–/g, '-').toLowerCase();
function gapView() {
  let n = 0; const saved = st(A.id)[gapKey()] || [], g = gaps(), off = A.givenLines || 0;
  const giv = A.given ? (A.given + '\n').split('\n').map((l, i) => `<div data-n="${i + 1}" class="giv">${paint(l)}</div>`).join('') : '';
  return `<div class="code" aria-label="Code mit Lücken">${giv}${A.gapCode.split('\n').map((l, i) => `<div data-n="${off + i + 1}">${l.split(/⟦[^⟧]*⟧/).map(paint).reduce((a, b) => { const k = n++; return `${a}<input class="gap" id="gap-${k}" data-k="${k}" aria-label="Lücke ${k + 1}" autocomplete="off" autocapitalize="off" spellcheck="false" style="width:${Math.max(4, g[k][0].length + 2)}ch" value="${esc(saved[k] || '')}">${b}`; })}</div>`).join('')}${A.end ? `<div class="giv">${A.end}</div>` : ''}</div>
  <div class="act"><button class="go" id="check">Lücken prüfen</button><button id="solve">Lösung einer Lücke zeigen</button><button id="clear">Leeren</button></div><div class="res" id="res" role="status"></div>`;
}
function checkGaps() {
  const g = gaps(), inp = [...document.querySelectorAll('.gap')], parts = A.gapCode.split(/⟦[^⟧]*⟧/); let good = 0; const say = [];
  inp.forEach((e, k) => {
    const v = e.value.trim(); let ok = g[k].some(x => norm(x) === norm(v));
    if (!ok && v && !A.graph) {
      const code = parts.reduce((a, b, i) => a + (i - 1 === k ? v : g[i - 1][0]) + b);
      if (!/[;{}]/.test(v.replace(/;$/, '')) && A.tests.every((_, i) => out(trial(code, i)) === out(ref(A, i)))) { ok = true; say.push(`Lücke ${k + 1}: <code>${esc(v)}</code> besteht alle Tests. ${A.lang === 'java' || B.graph ? 'In der Vorlage' : 'Auf der Folie'} steht <code>${esc(g[k][0])}</code>.`); }
    }
    e.classList.toggle('ok', ok); e.classList.toggle('no', !ok && !!v); if (ok) good++;
  });
  $('res').innerHTML = `<b class="${good === g.length ? 'ok' : 'no'}">${good} von ${g.length} Lücken richtig.</b>${good === g.length ? (ohneCode(B) ? ' Weiter mit dem nächsten Algorithmus.' : ' Weiter mit „Selbst coden“ oder dem nächsten Algorithmus.') : ''}${say.length ? `<ul>${say.map(x => `<li>${x}</li>`).join('')}</ul>` : ''}`;
  if (good === g.length) done('l');
}
const skeleton = () => { // nur die Köpfe der Funktionen
  const L = A.code.replace(/\s*\/\/[@#].*$/gm, '').replace(/[⟦⟧]/g, '').split('\n'), o = []; let d = 0, head = '';
  for (const l of L) { if (d === 0) { if (!l.trim()) continue; head += (head ? '\n' : '') + l; if (l.includes('{')) { const e = head.match(/^ */)[0]; o.push(head.slice(0, head.indexOf('{')).trimEnd() + `\n${e}{\n${e}  \n${e}}`); head = ''; } } for (const c of l) { if (c === '{') d++; if (c === '}') d--; } }
  return o.join('\n\n');
};
const HN = ['Denkanstoß', 'Konzept', 'Ablauf in Worten', 'Ganzer Code'];
const hintHtml = () => !hint ? '' : `<div class="hint"><b>${HN[hint - 1]}</b>${hint === 1 ? `<p>${esc(A.idee)}</p>` : hint === 2 ? `<p>${esc(A.konzept)}</p>` : hint === 3 ? `<pre>${A.pseudo.map(esc).join('\n')}</pre>` : `<pre style="white-space:pre;overflow-x:auto">${esc(A.full.split('\n').slice(A.givenLines, A.end ? -1 : undefined).join('\n'))}</pre>`}</div>`;
function codeView() {
  const kl = A.end ? ' Die Klasse ist darin schon geöffnet. Schreib hier nur die Methoden, die letzte Klammer kommt von selbst dazu.' : '';
  return `${A.given ? `<details class="hint" style="margin-top:14px"><summary>Vorgegebener Teil (${A.givenLines - 1} Zeilen).${kl}</summary><pre style="white-space:pre;overflow-x:auto">${esc(A.given)}</pre></details>` : ''}
  <textarea id="edit" aria-label="Dein Code" spellcheck="false" autocapitalize="off" autocomplete="off">${esc(st(A.id)[codeKey()] || skeleton())}</textarea>
  <div class="act"><button class="go" id="run">Ausführen und testen</button><button id="hint">${hint < 4 ? 'Hinweis: ' + HN[hint] : 'Alle Hinweise gezeigt'}</button><button id="reset">Neu anfangen</button></div><div class="res" id="res" role="status"></div><div id="hints">${hintHtml()}</div>`;
}
const feldText = v => '[' + v.map(x => Array.isArray(x) ? feldText(x) : x).join(', ') + ']';
const show = t => t.name || Object.values(t).map(v => Array.isArray(v) ? feldText(v) : `„${v}“`).join(' und ');
const resText = r => r.result.ergebnis !== undefined ? r.result.ergebnis : r.out ? (B.graph ? r.out.trim().split(/\s*\n/).join(' | ') : r.out.trim().split('\n').slice(-1)[0].trim()) || 'leer' : r.result.a ? '[' + r.result.a.join(', ') + ']' : 'nichts';
function runOwn() {
  const code = $('edit').value; st(A.id)[codeKey()] = code; save(A.id); load(code);
  const T = A.tests.map((t, i) => { const r = trial(code, i), want = ref(A, i); return { t, r, want, ok: out(r) === out(want) }; }), good = T.filter(x => x.ok).length;
  const E = T.find(x => x.r.error);
  $('res').innerHTML = `<b class="${good === T.length ? 'ok' : 'no'}">${good} von ${T.length} Tests bestanden.</b>${good === T.length ? ' Dein Code läuft links auf der Bühne.' : ''}<ul>${T.map(x => `<li class="${x.ok ? 'ok' : 'no'}">Eingabe ${esc(show(x.t))}: ${x.r.error ? `Fehler in Zeile ${ownLine(x.r.error.line)}: ${esc(x.r.error.msg)}` : x.ok ? 'richtig' : `erwartet <code>${esc(resText(x.want))}</code>, bekommen <code>${esc(resText(x.r))}</code>`}</li>`).join('')}</ul>`;
  if (good === T.length && !E) done('c');
}
function panel() {
  const f = ohneCode(B) ? '' : B.graph && mode !== 'c' ? `<div class="form" role="group" aria-label="Darstellung"><button id="f-p" aria-pressed="${!!A.graph}">Pseudocode der Folie</button><button id="f-c" aria-pressed="${!A.graph}">${NAME[lang()]}</button></div>` : '';
  const nur = ohneCode(B) ? '<p class="b11">Hier gibt es bewusst nur den Pseudocode. Den Programmcode zu schreiben ist eine gute Übung.</p>' : '';
  $('panel').innerHTML = f + nur + `<div class="head"><span>${kind()}</span><span>${quelle()}</span></div>` + (mode === 's' ? listing() : mode === 'l' ? gapView() : codeView()) + (mode === 'c' ? '' : '<div class="kette" id="kette" hidden></div>');
  ['s', 'l', 'c'].forEach(m => $('t-' + m).setAttribute('aria-selected', m === mode));
  if (f) { $('f-p').onclick = () => { form0[B.id] = 'pseudo'; neu(); }; $('f-c').onclick = () => { form0[B.id] = 'code'; neu(); }; }
  if ($('check')) {
    const keep = () => { st(A.id)[gapKey()] = [...document.querySelectorAll('.gap')].map(e => e.value); save(A.id); };
    $('panel').querySelectorAll('.gap').forEach(e => { e.oninput = () => { e.classList.remove('ok', 'no'); keep(); }; e.onkeydown = k => { if (k.key === 'Enter') checkGaps(); }; });
    $('check').onclick = checkGaps;
    $('solve').onclick = () => { const g = gaps(), e = [...document.querySelectorAll('.gap')].find((x, k) => !g[k].some(a => norm(a) === norm(x.value))); if (!e) return checkGaps(); e.value = g[e.dataset.k][0]; e.classList.remove('no'); e.focus(); keep(); $('res').innerHTML = `Lücke ${+e.dataset.k + 1}: <code>${esc(e.value)}</code>`; };
    $('clear').onclick = () => { $('panel').querySelectorAll('.gap').forEach(e => { e.value = ''; e.classList.remove('ok', 'no'); }); $('res').textContent = ''; keep(); };
  }
  if ($('edit')) {
    const e = $('edit'); let armed = 0;
    e.oninput = () => { st(A.id)[codeKey()] = e.value; save(A.id); };
    e.onkeydown = k => { if (k.key === 'Tab' && !k.shiftKey) { k.preventDefault(); e.setRangeText('  ', e.selectionStart, e.selectionEnd, 'end'); e.oninput(); } };
    $('run').onclick = runOwn;
    $('hint').onclick = () => { if (hint < 4) hint++; $('hints').innerHTML = hintHtml(); $('hint').textContent = hint < 4 ? 'Hinweis: ' + HN[hint] : 'Alle Hinweise gezeigt'; };
    $('reset').onclick = () => { if (!armed) { armed = 1; $('reset').textContent = 'Wirklich löschen?'; setTimeout(() => { armed = 0; if ($('reset')) $('reset').textContent = 'Neu anfangen'; }, 3000); return; } e.value = skeleton(); e.oninput(); $('res').textContent = ''; };
  }
}
const zeig = v => !Array.isArray(v) ? v : Array.isArray(v[0]) ? v.map(z => z.join(' ')).join(' ; ') : v.join(' ');
function form() {
  const f = $('form'); if (A.graph || !A.felder.length) { f.innerHTML = ''; f.hidden = true; return; } f.hidden = false; const v = inputs();
  f.innerHTML = A.felder.map(x => `<label>${esc(x[1])}<input id="in-${x[0]}" value="${esc(zeig(v[x[0]]))}" autocomplete="off"></label>`).join('') + `<button>Übernehmen</button><button type="button" id="demo">${A.demoText || 'Folienbeispiel'}</button><div id="inerr" role="status"></div>`;
  f.onsubmit = e => { e.preventDefault(); try { const o = {}; A.felder.forEach(x => o[x[0]] = parseField(x, $('in-' + x[0]).value)); if (A.pruefe) A.pruefe(o); st(A.id).inp = o; save(A.id); $('inerr').textContent = ''; load(mode === 'c' && $('edit') && own ? $('edit').value : undefined); } catch (x) { $('inerr').textContent = x.message; } };
  if (A.chips) {
    const C = A.chips(v).map(([t, o, von]) => ({ t, o: typeof o === 'string' ? { ops: o } : o, von })), an = c => Object.keys(c.o).every(k => JSON.stringify(c.o[k]) === JSON.stringify(v[k]));
    const knopf = c => `<button type="button" data-c="${C.indexOf(c)}" aria-pressed="${an(c)}">${esc(c.t)}</button>`, akt = C.find(c => an(c) && c.von === 'klausur'), karte = akt && (KLAUSUREN[B.id] || []).find(k => akt.t.startsWith(k.wo));
    f.insertAdjacentHTML('afterbegin', `<div class="ops"><b>${esc(A.chipsFrage || 'Welche Operation soll ich zeigen?')}</b>${C.some(c => c.von) ? [['vorlesung', 'in der Vorlesung genannt, Code von mir'], ['klausur', 'so in einer alten Klausur'], ['eigen', 'von mir dazu']].map(([k, t]) => { const G = C.filter(c => c.von === k); return G.length ? `<div class="gruppe"><span>${mk(k)} ${t}</span><div>${G.map(knopf).join('')}</div></div>` : ''; }).join('') : C.map(knopf).join('')}</div>`);
    if (karte) f.querySelector('.ops').insertAdjacentHTML('beforeend', `<p class="hilfe"><b>Aufgabe:</b> ${karte.f.map(x => typeof x === 'string' ? fett(x) : '').join(' ')} <a href="#karte-${KLAUSUREN[B.id].indexOf(karte)}" data-karte="${KLAUSUREN[B.id].indexOf(karte)}">Zur Lösung</a></p>`);
    if (A.hilfe) f.insertAdjacentHTML('beforeend', `<p class="hilfe">${esc(A.hilfe)}</p>`);
    f.querySelector('.ops').onclick = e => { const k = e.target.closest('[data-c]'); if (!k) return; st(A.id).inp = { ...inputs(), ...C[k.dataset.c].o }; save(A.id); form(); const q = $('form').querySelector(`[data-c="${k.dataset.c}"]`); if (q) q.focus({ preventScroll: true }); load(mode === 'c' && $('edit') && own ? $('edit').value : undefined); spiel(); };
  }
  $('demo').onclick = () => { delete st(A.id).inp; save(A.id); form(); load(own && $('edit') ? $('edit').value : undefined); };
}
function info() {
  const b = (h, t) => t ? `<div><h3>${h}</h3><p>${esc(t)}</p></div>` : '';
  $('info').innerHTML = b('Die Idee', A.konzept) + b(A.art === 'text' ? 'Was von mir ist' : B.graph && !A.graph ? 'So ist der Pseudocode übertragen' : 'Achtung bei dieser Fassung', A.fix) + b(B.graph ? 'Java statt C++' : 'Unterschied zum C++ der Folie', A.lang === 'java' ? A.jdiff : '') + b('In alten Klausuren', A.klausur) + '<div hidden><h3>Tabelle wie auf der Folie</h3><div class="rows" id="rows"></div></div>';
}
function way() {
  let last = 0; $('way').innerHTML = ALL.map(a => { const d = st(a.id).done, v = a.vl === last ? '' : 'V' + a.vl; last = a.vl; return `<li><b>${v}</b><a href="#${a.id}">${esc(a.name)}</a><div class="dots">${[['s', 'gesehen'], ...(a.graph ? [['l', 'Pseudocode']] : []), ...(ohneCode(a) ? [] : [[keyL(a), 'Lücken'], [keyC(), 'gecodet']])].map(([k, t]) => `<span class="${d[k] ? 'd' : ''}">${t}${d[k] ? ' ✓' : ''}</span>`).join('')}</div></li>`; }).join('');
}
function open(id, m) {
  stop(); B = byId[id] || ALL[0]; if (B.von) { merkWahl(byId[B.von], B.opt); B = byId[B.von]; } mode = m || 's'; if (ohneCode(B)) mode = 's'; $('t-c').hidden = ohneCode(B); A = pick(B, mode); hint = 0; try { localStorage.setItem('ad-labor-zuletzt', A.id); } catch { /* egal */ }
  $('algo').value = B.id; $('name').textContent = A.name; $('zeit').textContent = A.zeit; const i = ALL.indexOf(B); $('prev').disabled = !i; $('next').disabled = i === ALL.length - 1;
  waehler(); info(); form(); panel(); load();
}
// Sprache, Darstellung oder Reiter gewechselt: gleiche Stelle, andere Fassung
function neu() { const n = pick(B, mode); A = n; $('zeit').textContent = A.zeit; waehler(); info(); form(); panel(); load(); }
const merkWahl = (b, w) => { const e = st('einstellung'); e.wahl = { ...(e.wahl || {}), [b.id]: { bau: w.bau, ab: !!w.ab } }; save('einstellung'); };
/* Auswahl der Fassung: Reihenfolge und Bauweise. Der Code daneben, die Lücken und die Tests richten sich danach. */
function waehler() {
  const el = $('fassung'), w = wahl(B); el.hidden = !B.fassung; if (!B.fassung) { el.innerHTML = ''; return; }
  const gruppe = (name, K, an) => K.length < 2 ? '' : `<div class="wahl" role="group" aria-label="${name}"><span>${name}</span><div class="tabs klein">${K.map(([k, t]) => `<button type="button" data-w="${k}" aria-pressed="${k === an}">${esc(t)}</button>`).join('')}</div></div>`;
  el.innerHTML = gruppe(B.view === 'heap' ? 'Heap' : 'Reihenfolge', [['auf', B.richtung[0]], ['ab', B.richtung[1]]], w.ab ? 'ab' : 'auf') + gruppe('Bauweise', B.bauten, w.bau);
  el.onclick = e => {
    const k = e.target.dataset.w; if (!k) return; const v = k === 'auf' || k === 'ab' ? { ...w, ab: k === 'ab' } : { ...w, bau: k }; if (schl(v) === schl(w)) return;
    const alt = st(A.id).inp; merkWahl(B, v); hint = 0; const z = pick(B, mode); // gleiche Zahlen behalten, wenn die neue Fassung sie verarbeiten kann
    if (alt && !(z.min !== undefined && alt.a && alt.a.some(x => x < z.min))) { try { if (z.pruefe) z.pruefe(alt); st(z.id).inp = JSON.parse(JSON.stringify(alt)); } catch { /* passt nicht zu dieser Fassung */ } } else if (!alt) delete st(z.id).inp;
    neu(); const q = $('fassung').querySelector(`[data-w="${k}"]`); if (q) q.focus();
  };
}
function sprache() { ['cpp', 'java'].forEach(l => $('l-' + l).setAttribute('aria-pressed', lang() === l)); }
['cpp', 'java'].forEach(l => $('l-' + l).onclick = () => { if (lang() === l) return; st('einstellung').lang = l; save('einstellung'); hint = 0; sprache(); way(); neu(); });
const go = id => { if (location.hash === '#' + id) open(id); else location.hash = id; };
$('algo').innerHTML = [...new Set(ALL.map(a => a.vl))].map(v => `<optgroup label="Vorlesung ${v}">${ALL.filter(a => a.vl === v).map(a => `<option value="${a.id}">${esc(a.name)}</option>`).join('')}</optgroup>`).join('');
$('algo').onchange = e => go(e.target.value);
$('prev').onclick = () => go(ALL[ALL.indexOf(B) - 1].id); $('next').onclick = () => go(ALL[ALL.indexOf(B) + 1].id);
['s', 'l', 'c'].forEach(m => $('t-' + m).onclick = () => { mode = m; hint = 0; neu(); });
addEventListener('hashchange', () => { open(location.hash.slice(1)); if (scrollY > 500) scrollTo(0, 0); });
let start = location.hash.slice(1); if (!byId[start]) { try { start = localStorage.getItem('ad-labor-zuletzt'); } catch { /* egal */ } } 
sprache(); knoepfe(); way(); open(byId[start] ? start : 'insertion-sort');
}
