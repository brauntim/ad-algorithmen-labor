{
const $ = i => document.getElementById(i), esc = s => String(s).replace(/[&<>"']/g, c => '&#' + c.charCodeAt(0) + ';');
const ALL = [...ALGOS.filter(a => !a.von), ...GRAPHS].sort((a, b) => a.vl - b.vl), byId = Object.fromEntries([...ALGOS, ...GRAPHS].map(a => [a.id, a]));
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
  if (A.gewichte) {
    const M = String(v).split(/[;\n]/).map(z => z.split(/[\s,]+/).filter(Boolean).map(x => /^(x|∞|oo|inf)$/i.test(x) ? 'x' : Number(x.replace('−', '-')))).filter(z => z.length);
    if (!M.length || M.flat().some(x => x !== 'x' && (!Number.isInteger(x) || Math.abs(x) > 99))) throw Error('Bitte ganze Zahlen von −99 bis 99 oder x für ∞ eingeben, die Zeilen mit ; trennen.');
    if (M.some(z => z.length !== M[0].length)) throw Error('Alle Zeilen müssen gleich lang sein.'); return M;
  }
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
    if ((A.von || A.id) === 'count-sort' && a.some(x => x > 99)) throw Error('Bei Count Sort bitte Werte bis 99: Für jeden Wert gibt es ein eigenes Fach, sonst passt das Bild nicht mehr.');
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
  if (!own) anders(r0);          // zuerst: Der Kasten daneben bestimmt, wie breit die Bühne ist
  bilder(r0);
}
/* Zwei Ansichten: „ablauf“ zeigt nur die wichtigen Bilder, „zeilen“ jede Zeile neben dem Code */
const setz = () => store.einstellung || {}, ansicht = () => mode !== 's' || setz().ansicht === 'zeilen' ? 'zeilen' : 'ablauf';      // „Ablauf“ gibt es nur ohne Code, neben Lücken und Editor läuft „Zeile für Zeile“
const TEMPO = [.5, 1, 2, 4, 8], tempo = () => TEMPO.includes(setz().tempo) ? setz().tempo : 1;
const merke = (k, v) => { st('einstellung')[k] = v; save('einstellung'); };
let buehne = null;
function bilder(r) {
  const fein = ansicht() === 'zeilen'; let v = A, st1 = steps, kurz = !!(r && r.gekuerzt), res = r ? r.result.ergebnis : undefined;
  if (!fein && !own && B.graph && !A.graph && mode === 's') { v = B; st1 = B.steps; }                      // Graphen: die Bilder zum Pseudocode, gleicher Ablauf
  if (!fein && !own && A.id === 'avl-baum' && A.lang === 'java') { v = B; const q = Cpp.run(B.full + '\n' + B.driver(inputs()), { lang: 'cpp', quiet: B.quiet, notes: B.notes, watch: 1, trace: true, hide: B.codeLines + 1 }); st1 = q.steps; kurz = q.gekuerzt; }
  sicht = st1; fr = Szenen.rahmen(v, st1, { own, fein, gekuerzt: !A.graph && kurz, fehler: !!runErr, res, eingabe: inputs(), satz: s => satz(s, st1) }); fr.v = v; fr.fremd = st1 !== steps;
  if (buehne) buehne.leer(); idx = 0; $('pos').max = Math.max(0, fr.length - 1);
  const f = Szenen.farben(A), g = B.graph ? (/kruskal|prim/.test(A.id) ? [...(A.id === 'prim' ? [['schwarz', 'schwarz: schon im Baum']] : []), ['zug', 'Kante wird geprüft'], ['punkt', 'gestrichelt: gehört zum Baum']] : A.id === 'bellman-ford' ? [['hell', 'weiß: noch ∞'], ['grau', 'grau: schon erreicht'], ['zug', 'Kante wird geprüft'], ['dick', 'dick: Weg über den Vorgänger']] : [['hell', 'weiß: noch offen'], ['grau', 'grau: in Arbeit'], ['schwarz', 'schwarz: fertig'], ['zug', 'gerade dran'], A.id === 'dijkstra' ? ['dick', 'dick: Weg über den Vorgänger'] : ['punkt', 'gestrichelt: Weg der Suche']]) : f;
  const eigen = (own || fein) && !(['tree', 'list', 'hanoi', 'text'].includes(A.view) || ['heap', 'summe', 'matrizen'].includes(A.view) && !own);
  const gz = !B.graph ? [] : /^(bfs|dfs|topo)$/.test(A.id) ? [['fertig', 'gerade dazugekommen'], ['geht', 'gerade weggenommen']] : A.id === 'kruskal' ? [['fertig', 'Kante genommen'], ['schief', 'verworfen: gäbe einen Kreis']] : [['fertig', 'gerade geändert']]; $('legende').innerHTML = (own || fein && !B.graph ? (eigen ? [['cmp', 'wird verglichen'], ['zug', 'wurde geschrieben'], ...(!own && (A.von || A.id) === 'quicksort' ? [['fertig', 'steht endgültig']] : []), ...(!own && A.haelften ? [['klein', 'linke Hälfte, noch offen'], ['gross', 'rechte Hälfte, noch offen']] : [])] : f) : [...(A.id === 'dijkstra' ? g.filter(x => x[0] !== 'grau') : g), ...gz]).map(x => `<span><i class="${x[0]}"></i>${esc(x[1])}</span>`).join('');
  document.body.classList.toggle('breit', mode === 's' && !fein); laufZeigen(); knoepfe(); draw();
}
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
  return `<svg viewBox="0 0 ${w} ${dmax * 58 + 56}" style="max-width:${Math.min(620, w * 1.25)}px" role="img" aria-label="Baum">${E.map(([a, b]) => `<line x1="${X(a)}" y1="${Y(a)}" x2="${X(b)}" y2="${Y(b)}" stroke="#7fb0ff" stroke-width="2"/>`).join('')}${N.map(k => { const h = hot.has(k.n.id); return `<circle cx="${X(k)}" cy="${Y(k)}" r="20" fill="${h ? '#ff5c8a' : '#0b3d91'}" stroke="${h ? '#ff5c8a' : '#7fb0ff'}" stroke-width="2"/><text x="${X(k)}" y="${Y(k)}" ${h ? 'style="fill:#2a0010"' : ''}>${esc(k.n.v)}</text>${k.n.k !== undefined ? `<text x="${X(k) + 24}" y="${Y(k) - 16}" style="text-anchor:start;fill:#ffe48a;paint-order:stroke;stroke:var(--s2);stroke-width:4px">${esc(k.n.k)}</text>` : ''}${k.n.h !== undefined ? `<text x="${X(k) + 25}" y="${Y(k) - 16}" style="font-size:13px;fill:#a9c0ee">h${k.n.h}</text>` : ''}`; }).join('')}</svg>`;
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
function graphBild(s, g) {
  const mx = Math.max(...g.pos.map(p => p[0])), my = Math.max(...g.pos.map(p => p[1])), sx = 500 / mx, sy = my > 1 ? 92 : 130;
  const P = g.pos.map(([x, y]) => [50 + x * sx, 42 + y * sy]), w = 600, h = my * sy + 84, has = new Set(g.E.map(e => e[0] + '>' + e[1]));
  const lines = g.E.map(([u, v, wt, stelle]) => {       // stelle: wo auf der Kante die Zahl steht, falls sie sonst eine andere verdeckt
    let [x1, y1] = P[u], [x2, y2] = P[v]; const L = Math.hypot(x2 - x1, y2 - y1), dx = (x2 - x1) / L, dy = (y2 - y1) / L, two = g.dir && has.has(v + '>' + u) ? 8 : 0;
    x1 += dx * 22 - dy * two; y1 += dy * 22 + dx * two; x2 -= dx * 23 + dy * two; y2 -= dy * 23 - dx * two;
    const k = g.dir ? u + '>' + v : (u < v ? u + '-' + v : v + '-' + u), act = s.e && ((s.e[0] === u && s.e[1] === v) || (!g.dir && s.e[0] === v && s.e[1] === u)), t = s.tree.includes(k), no = s.no && s.no.includes(k);
    const punkt = t && /^(bfs|dfs|topo|kruskal|prim)$/.test(A.id);      // wie auf den Folien V19 und V20: Baumkanten gestrichelt, V21: dick
    const c = act ? '#ff5c8a' : t ? '#fff' : no ? '#6a93de' : '#7fb0ff', q = stelle || .42, lx = x1 + (x2 - x1) * q - dy * (two ? 13 : 12), ly = y1 + (y2 - y1) * q + dx * (two ? 13 : 12);
    return `<path d="M${x1} ${y1}L${x2} ${y2}" stroke="${c}" stroke-width="${act || t ? 5 : 2}" ${punkt ? 'stroke-dasharray="5 6"' : no ? 'opacity=".45"' : ''} fill="none"/>${g.dir ? `<path d="M${x2 - dx * 12 - dy * 6} ${y2 - dy * 12 + dx * 6}L${x2} ${y2}L${x2 - dx * 12 + dy * 6} ${y2 - dy * 12 - dx * 6}" fill="none" stroke="${c}" stroke-width="3"/>` : ''}${wt !== undefined ? `<text x="${lx}" y="${ly}" style="fill:${act ? '#ffb3c8' : '#cfe0ff'}">${wt}</text>` : ''}`;
  }).join('');
  const nodes = P.map(([x, y], i) => { const c = A.id === 'bellman-ford' ? +!/^(∞|)$/.test(String(s.lab[i])) : s.col[i], f = s.cur === i ? '#ff5c8a' : ['#fff', '#aeb9cf', '#05070d'][c], ink = s.cur === i ? '#2a0010' : c === 2 ? '#fff' : '#0a1c40'; const up = g.pos[i][1] < my / 2 || (g.pos[i][1] === my / 2 && my > 0); return `<circle cx="${x}" cy="${y}" r="21" fill="${f}" stroke="${c === 2 ? '#7fb0ff' : '#fff'}" stroke-width="2"/><text x="${x}" y="${y}" style="fill:${ink};font-size:${String(s.lab[i]).length > 4 ? 12 : 14}px">${esc(s.lab[i])}</text>${s.own ? '' : `<text x="${x}" y="${y + (up ? -33 : 33)}" style="fill:#cfe0ff">${g.s && !i ? 's = v0' : 'v' + i}</text>`}`; }).join('');
  return `<svg viewBox="0 0 ${w} ${h}" role="img" aria-label="Graph">${lines}${nodes}</svg>`;
}
/* Neben dem Graphen: Schlange, Stapel, Liste, Kantenliste und Tabelle im selben Stil wie die Lektionen Stapel und Schlange.
   Grün: gerade dazugekommen oder geändert (Vergleich mit dem Schritt davor), gestrichelt: gerade weggenommen */
const kz = (t, c = '') => `<span class="kz ${c}">${t}</span>`, wid = (titel, x, c = '') => `<div class="wid ${c}"><div class="lab">${titel}</div>${x}</div>`;
const knotenIn = (s, name) => { const r = s && (s.rows || []).find(q => q[0] === name); return r ? (String(r[1]).match(/v\d+/g) || []) : null; };
const aufStapel = s => s && s.lab ? s.lab.map((t, i) => [parseInt(t), i, /^\d+\/$/.test(t)]).filter(q => q[2]).sort((x, y) => x[0] - y[0]).map(q => 'v' + q[1]) : null;
function folge(jetzt, vor, leer, c = '', stil = '') {
  const V = vor || jetzt, neu = v => !V.includes(v), weg = V.filter(v => !jetzt.includes(v)); const W = weg.map(v => kz(v, 'weg')).join(''), J = jetzt.map(v => kz(v, neu(v) ? 'neu' : '')).join(''); return `<div class="kzr ${c}"${stil}>${c === 'hoch' ? J + W : W + J}${jetzt.length || weg.length ? '' : `<span class="nix">${leer}</span>`}</div>`;
}
function kantenliste(s) {
  const g = A.g, k = (u, v) => g.dir ? u + '>' + v : u < v ? u + '-' + v : v + '-' + u, akt = s.e && k(...s.e), mst = A.id === 'kruskal';
  return `<div class="kzr klein2">${g.E.map(([u, v, w]) => { const x = k(u, v), a = x === akt, ja = mst && s.tree.includes(x), nein = mst && s.no && s.no.includes(x); return kz(`${u}${g.dir ? '→' : '–'}${v}<small>${String(w).replace('-', '−')}</small>`, a ? (mst ? ja ? 'neu' : 'rot' : 'jetzt') : ja ? 'drin' : nein ? 'raus' : ''); }).join('')}</div>`;
}
function wegTabelle(s, p) {
  const r = x => { const q = x && (x.rows || []).find(z => z[0] === 'pred'); return q ? String(q[1]).split(', ').map(z => /^\d+$/.test(z) ? 'v' + z : '–') : null; }, n = A.g.n, d = s.tab || s.lab, d0 = p && (p.tab || p.lab), v = r(s) || Array(n).fill('–'), v0 = r(p), ziel = s.e ? s.e[1] : -1, fest = A.id !== 'bellman-ford';
  const zelle = (x, alt, i) => `<td class="${alt && alt[i] !== x[i] ? 'neu' : i === ziel ? 'jetzt' : fest && s.col[i] === 2 ? 'fest' : ''}">${esc(x[i] || '–')}</td>`, K = Array.from({ length: n }, (_, i) => i);
  return `<div class="tabw"><table class="wegt"><tr><th></th>${K.map(i => `<th class="${s.cur === i ? 'cur' : ''}">v${i}</th>`).join('')}</tr><tr><th>${A.id === 'prim' ? 'key' : 'dist'}</th>${K.map(i => zelle(d, d0, i)).join('')}</tr><tr><th>pred</th>${K.map(i => zelle(v, v0, i)).join('')}</tr></table></div>`;
}
/* größte Tiefe im ganzen Ablauf: Platz dafür von Anfang an, damit die Bühne beim Durchlaufen nicht springt */
const tiefe = () => fr.tiefste || (fr.tiefste = Math.max(2, ...(fr.v.graph ? sicht : sicht.map(graphDaten)).map(q => aufStapel(q).length)));
const heapMitWert = H => { const f = i => i < H.length ? { id: i, v: H[i][0], k: H[i][1], l: f(2 * i + 1), r: f(2 * i + 2) } : null; return treeSvg(f(0), new Set()); };
/* Union-Find wie auf den Folien V20 S. 13 bis 21: jeder Knoten zeigt auf seinen Vorgänger, Wurzeln auf sich selbst */
function mengenBild(par, alt) {
  const je = 46, y = 92, X = i => 26 + i * je, r = 15;
  return `<svg viewBox="0 0 ${par.length * je + 6} 116" style="max-width:${par.length * je + 6}px" role="img" aria-label="${par.map((q, i) => q === i ? `${i} ist Wurzel` : `${i} zeigt auf ${q}`).join(', ')}">${par.map((q, i) => {
    if (q < 0) return ''; const neu = alt && alt[i] !== q, f = neu ? '#5fdc9b' : '#7fb0ff', d = Math.abs(q - i), v = Math.sign(q - i), x = X(i), z = X(q), h = q === i ? 0 : Math.min(76, 22 + d * 9);
    return `<path d="${q === i ? `M${x - 6} ${y - r + 1}C${x - 17} ${y - r - 24} ${x + 17} ${y - r - 24} ${x + 6} ${y - r - 1}` : `M${x + v * 5} ${y - r + 1}C${x + v * 10} ${y - r - h} ${z - v * 16} ${y - r - h} ${z - v * 9} ${y - r + 1}`}" fill="none" stroke="${f}" stroke-width="${neu ? 3 : 2}" marker-end="url(#mz${neu ? 'n' : ''})"/>`;
  }).join('')}${par.map((q, i) => `<circle cx="${X(i)}" cy="${y}" r="${r}" fill="${q === i ? '#0b3d91' : '#0a2f77'}" stroke="${q === i ? '#5fdc9b' : '#7fb0ff'}" stroke-width="2"/><text x="${X(i)}" y="${y}" style="font-size:14px">${i}</text>`).join('')}<defs>${[['mz', '#7fb0ff'], ['mzn', '#5fdc9b']].map(([n, f]) => `<marker id="${n}" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="8" markerHeight="8" markerUnits="userSpaceOnUse" orient="auto"><path d="M0 0L10 5L0 10z" fill="${f}"/></marker>`).join('')}</defs></svg>`;
}
function graphSvg(s, p) {
  const id = A.id, W = [], R = [...s.rows], nimm = n => { const i = R.findIndex(r => r[0] === n); return i >= 0 ? R.splice(i, 1)[0] : null; };
  if (id === 'kruskal' || id === 'bellman-ford') W.push(wid(id === 'kruskal' ? 'Kanten, nach Gewicht sortiert' : 'Kanten in fester Reihenfolge, jede Runde alle', kantenliste(s)));
  if (nimm('Q')) W.push(wid('Schlange Q', `<div class="qz"><small>vorne</small>${folge(knotenIn(s, 'Q'), knotenIn(p, 'Q'), 'leer')}<small>hinten</small></div>`));
  if (id === 'dfs' || id === 'topo') W.push(wid('Stapel der Aufrufe', folge(aufStapel(s), aufStapel(p), 'leer', 'hoch', ` style="min-height:${tiefe() * 30 + 6}px"`), 'schmal'));
  if (nimm('fertig')) W.push(wid('fertig (schwarz)', folge(knotenIn(s, 'fertig'), knotenIn(p, 'fertig'), '–')));
  if (nimm('besucht')) W.push(wid('Reihenfolge der Besuche', folge(knotenIn(s, 'besucht'), knotenIn(p, 'besucht'), '–')));
  if (id === 'topo' && nimm('Liste')) W.push(wid('Liste, neue Knoten kommen vorne dazu', folge(knotenIn(s, 'Liste'), knotenIn(p, 'Liste'), 'leer', 'kette2')));
  if (['prim', 'dijkstra', 'bellman-ford'].includes(id)) { W.push(wid(id === 'prim' ? 'Leichteste Kante zum Baum und Vorgänger' : 'Distanz und Vorgänger', wegTabelle(s, p))); nimm('pred'); }
  if (s.parent) W.push(wid('Verweis nach oben (Wurzeln zeigen auf sich selbst)', mengenBild(s.parent, p && p.parent)));
  if (id === 'prim' || id === 'dijkstra') W.push(wid('Min-Heap H', `<div style="min-height:${(Math.floor(Math.log2(A.g.n)) + 1) * 66 + 10}px">${s.heap && s.heap.length ? heapMitWert(s.heap) : '<span class="nix">leer</span>'}</div>`));
  return `<div class="gw"><div>${graphBild(s, A.g)}</div>${W.length ? `<div class="wids">${W.join('')}</div>` : ''}</div><div class="vars">${R.filter(r => r[0] !== 'H').map(([k, v]) => `<span>${esc(k)}: ${esc(v)}</span>`).join('')}</div>`;
}
/* Graph aus den Variablen des laufenden Programms zeichnen */
function graphDaten(s) {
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
  return { tab: A.id === 'prim' && hk.length ? hk.map(z) : undefined, col, tree, no, cur: ok(u) && !/kruskal|bellman/.test(A.id) ? +u : -1, e: ok(u) && ok(v) ? [+u, +v] : null, rows, heap: heap.map(i => ['v' + i, z(hk[i])]),
    lab: k.map(i => A.lab === 'dist' ? z((dist || [])[i]) : A.lab === 'zeit' ? (+f[i] ? f[i] + '/' + (+l[i] ? l[i] : '') : '') : 'v' + i), own: A.lab === 'name', parent: par && par.some(x => x !== '?') && s.vars.some(x => /^[uiv]$/.test(x.n)) ? par.map(x => x === '?' ? -1 : +x) : null };
}
function stage(s, p) {
  if (fr.v.graph) return graphSvg(s, p);
  if (A.view === 'graph') return graphSvg(graphDaten(s), p ? graphDaten(p) : null) + (s.stack.length > 1 ? `<div class="stack" aria-label="Aufrufe">${s.stack.map(x => `<span>${esc(x)}</span>`).join('')}</div>` : '');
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
  const g = /^Quicksort\(f=(-?\d+), ?l=(-?\d+)\)$/.exec(fertig), stand = g ? (+g[1] > +g[2] ? 'Dort gab es nichts zu tun. ' : `Index ${g[1]}${g[1] === g[2] ? '' : ' bis ' + g[2]} ist jetzt fertig sortiert. `) : '';
  return zurueck + stand + (t || `Weiter in ${c(hier ? hier.label : '')}, Zeile ${s.line}.`);
}
function zeilensatz(s, alle) {
  if (s.kind === undefined) return esc(A.schoen ? A.schoen(s.note) : s.note);
  if (s.kind === 'cond' && !s.res && /Höchstens ein Wert/.test(s.note)) { const f = V(s, 'f'), l = V(s, 'l'); return `<b class="n">Nein.</b> ${+f > +l ? `f = ${f} ist größer als l = ${l}: Das Teilfeld ist leer, es gibt nichts zu tun.` : `f und l sind beide ${f}: Ein einzelner Wert ist schon sortiert.`}`; }
  if (s.note) return (s.kind === 'cond' ? `<b class="${s.res ? 'y' : 'n'}">${s.res ? 'Ja.' : 'Nein.'}</b> ` : '') + esc(A.schoen ? A.schoen(s.note) : s.note);
  const zeile = A.full && !own ? A.full.split('\n')[s.line - 1] || '' : shown.split('\n')[s.line - 1] || '', p = alle[s.nr === undefined ? alle.indexOf(s) - 1 : s.nr - 1], c = x => `<code>${esc(x)}</code>`;
  if (s.kind === 'call') { const q = s.stack[s.stack.length - 1] || ''; return `${c(q.split('(')[0])} startet${/\(.+\)/.test(q) ? ' mit ' + c(q.replace(/^[^(]*\(|\)$/g, '').replace(/=/g, ' = ')) : ''}.`; }
  if (s.kind === 'return') return s.rv === undefined ? 'Die Funktion ist fertig, es geht beim Aufrufer weiter.' : `Die Funktion ist fertig und gibt ${c(s.rv)} zurück.`;
  if (s.kind === 'cond') { const schl = /^\s*(\}\s*)?(for|while)\b/.test(zeile) || /\}\s*while/.test(zeile), w = `<b class="${s.res ? 'y' : 'n'}">${s.res ? 'Ja' : 'Nein'}</b>`; return `Gilt ${c(s.src)}? ${w}${schl ? (s.res ? ', die Schleife läuft weiter.' : ', die Schleife ist zu Ende.') : s.res ? ', dieser Teil wird ausgeführt.' : ', dieser Teil wird übersprungen.'}`; }
  // Nach einem Unteraufruf mit dem letzten Schritt derselben Ebene vergleichen, nicht mit den Variablen des Aufrufs
  const zurueck = !!p && p.depth > s.depth; let vor = p; if (zurueck) for (let k = alle.indexOf(p); k >= 0; k--) if (alle[k].depth <= s.depth) { vor = alle[k]; break; }
  const neu = [], alt = vor && vor.depth === s.depth ? Object.fromEntries(vor.vars.map(v => [v.n + !!v.member, v.v])) : {};
  s.vars.forEach(v => { if (alt[v.n + !!v.member] !== v.v && v.v !== '?' && !/^→$/.test(v.v)) neu.push(`${c(v.n)} ist jetzt ${esc(NAMEN[v.v] || v.v.replace('→ ?', 'ein neuer Knoten, noch ohne Wert').replace('→ ', 'der Knoten mit Wert '))}`); });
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
  if (end && s && !own && !runErr && !f.gekuerzt && fr.length > 1) done('s');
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
  box.querySelectorAll('[data-n]').forEach(x => { const l = +x.dataset.n; x.classList.toggle('weg', mode === 's' && (l < a || l > b)); if (l === K[n].von && l !== s.line) { x.classList.remove('weg'); x.classList.add('warte'); } });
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
/* ---------- Laufvariablen ein und aus ---------- */
const laufAn = () => setz().lauf !== 'aus';
function laufZeigen() { const b = $('lauf'), fein = ansicht() === 'zeilen', an = fein || laufAn(); Szenen.LAUF.an = an; b.hidden = fein || own || !Szenen.mitLauf(A);      // „Zeile für Zeile“: immer an, der Knopf gilt nur für „Ablauf“
  b.setAttribute('aria-pressed', an); b.textContent = `Laufvariablen: ${an ? 'an' : 'aus'}`; }
$('lauf').onclick = () => { merke('lauf', laufAn() ? 'aus' : 'an'); laufZeigen(); draw(); };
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
['ablauf', 'zeilen'].forEach(a => $('v-' + a).onclick = () => { if (ansicht() === a) return; const i = fr[idx] && !fr.fremd && !own ? fr[idx].i : -1; merke('ansicht', a); stop(); if (mode !== 's') { mode = 's'; hint = 0; neu(); } else load(); knoepfe(); if (i > 0 && !fr.fremd) { const k = fr.findIndex(f => f.i >= i); if (k > 0) { idx = k; draw(); } } });
addEventListener('keydown', e => { if (e.target.closest('input,textarea,select,button,a,summary') && !(e.target.id === 'pos') || e.ctrlKey || e.metaKey || e.altKey) return; if (e.key === ' ') { e.preventDefault(); spiel(); } else if (e.target.id !== 'pos' && e.key === 'ArrowRight') { stop(); move(1); } else if (e.target.id !== 'pos' && e.key === 'ArrowLeft') { stop(); move(-1); } });
let breit0 = innerWidth; addEventListener('resize', () => { if (innerWidth !== breit0) { breit0 = innerWidth; draw(); } });

/* ---------- Code-Seite ---------- */
const paint = l => esc(l).replace(/(\/\/.*$)/, '<em>$1</em>').replace(/\b(int|double|char|void|for|while|do|if|else|return|new|delete|class|public|private|typedef|break|true|false|NULL|null|boolean|String|static|final|const|throw|this|bool|Algorithmus|Solange|Für|Falls|Gib)\b(?![^<]*<\/em>)/g, '<strong>$1</strong>');
const listing = () => { const neu = neueZeilen(), kopf = funktionen(); return `${neu.size ? `<p class="codeleg"><i></i> anders als auf der Folie</p>` : ''}<div class="code" tabindex="0" aria-label="Code">${A.full.split('\n').map((l, i) => `<div data-n="${i + 1}" class="${i < (A.givenLines || 0) || (A.end && i === A.codeLines - 1) ? 'giv' : ''}${neu.has(i + 1) ? ' neuz' : ''}">${paint(l)}${kopf[i + 1] || ''}</div>`).join('')}</div>`; };
const seiten = src => [...new Set(src.map(q => q[0]))].map(v => `V${v} S. ${src.filter(q => q[0] === v).map(q => q[1]).join(', ').replace(/, (?=[^,]*$)/, ' und ')}`).join(', ');
const quelle = () => A.quelle || seiten(A.src);
const kind = () => A.herkunft ? `${NAME[A.lang]}: ${A.herkunft}` : B.graph && !A.graph ? `${NAME[A.lang]}, übertragen aus dem Pseudocode` : A.lang === 'java' ? 'Java, übertragen aus dem C++ der Folie' : A.art === 'code' ? 'C++ von der Folie' : A.art === 'pseudo' ? 'Pseudocode von der Folie' : 'Nach der Beschreibung auf der Folie';
const gaps = () => [...A.gapCode.matchAll(/⟦([^⟧]*)⟧/g)].map(m => A.graph && !m[1].startsWith('|') ? m[1].split('|') : [m[1]]);
const norm = s => A.graph ? s.replace(/\s+/g, '').replace(/;$/, '').replace(/−|–/g, '-').toLowerCase() : Pruefung.knapp(s);     // im Code zählt groß und klein, im Pseudocode nicht
function gapView() {
  let n = 0; const saved = st(A.id)[gapKey()] || [], g = gaps(), off = A.givenLines || 0, neu = neueZeilen();
  const giv = A.given ? (A.given + '\n').split('\n').map((l, i) => `<div data-n="${i + 1}" class="giv">${paint(l)}</div>`).join('') : '';
  return `${neu.size ? '<p class="codeleg"><i></i> anders als auf der Folie</p>' : ''}<div class="code" aria-label="Code mit Lücken">${giv}${A.gapCode.split('\n').map((l, i) => `<div data-n="${off + i + 1}" class="${neu.has(off + i + 1) ? 'neuz' : ''}">${l.split(/⟦[^⟧]*⟧/).map(paint).reduce((a, b) => { const k = n++; return `${a}<input class="gap" id="gap-${k}" data-k="${k}" aria-label="Lücke ${k + 1}" autocomplete="off" autocapitalize="off" spellcheck="false" style="width:${Math.max(4, g[k][0].length + 2)}ch" value="${esc(saved[k] || '')}"><span class="ecke"><button type="button" class="tipp" data-tipp="${k}" aria-label="Hinweis zu Lücke ${k + 1}" aria-expanded="false">i</button></span>${b}`; })}</div>`).join('')}${A.end ? `<div class="giv">${A.end}</div>` : ''}</div>
  <div class="act"><button class="go" id="check">Lücken prüfen</button><button id="solve">Lösung einer Lücke zeigen</button><button id="clear">Leeren</button></div><div class="res" id="res" role="status"></div>`;
}
const VORLAGE = () => A.lang === 'java' || B.graph || A.herkunft ? 'In der Vorlage' : 'Auf der Folie';
function checkGaps() {
  const g = gaps(), inp = [...document.querySelectorAll('.gap')], wert = inp.map(e => e.value.trim()), say = [], c = x => `<code>${esc(x)}</code>`, und = L => L.join(', ').replace(/, (?=[^,]*$)/, ' und ');
  let ok;
  if (A.graph) ok = g.map((x, k) => x.some(y => norm(y) === norm(wert[k])));
  else {      // Regeln in pruefung.js: gleicher Ablauf zählt, nur gleiches Ergebnis nicht
    const r = Pruefung.luecken(A, wert), da = new Set(); ok = r.ok; const paar = r.art.flatMap((a, k) => a === 'paar' ? [k] : []);
    if (paar.length) say.push(`Lücken ${und(paar.map(k => k + 1))}: ${paar.map(k => c(wert[k])).join(' und ')} laufen zusammen Schritt für Schritt gleich. ${VORLAGE()} steht ${paar.map(k => c(g[k][0])).join(' und ')}.`);
    let falschGesagt = 0; r.art.forEach((a, k) => {
      const L = `Lücke ${k + 1}: `, G = r.grund[k];
      if (a === 'ablauf') say.push(`${L}${c(wert[k])} läuft Schritt für Schritt gleich. ${VORLAGE()} steht ${c(g[k][0])}.`);
      if (a === 'gross') say.push(`${L}Groß und klein zählt im Code. Vergleiche ${c(wert[k])} Buchstabe für Buchstabe mit den Namen im Code.`);
      if (a === 'fest') say.push(`${L}${/(^|=)(true|false)$/.test(g[k][0].replace(/\s/g, '')) ? `Hier gehört ein Wahrheitswert hin, also ${c('true')} oder ${c('false')}.` : `Hier gehört ein fester Wert hin. ${c(wert[k])} hängt von einer Variablen ab, auch wenn es an dieser Stelle zufällig passt.`}`);
      if (a === 'falsch' && G && falschGesagt++ < 3) say.push(`${L}${G.zeichen ? `${c(wert[k])} lässt sich so nicht einsetzen. Prüfe Klammern und Semikolon.` : `Mit ${c(wert[k])} geht Eingabe ${esc(Pruefung.eingabe(G.t))} schief: ${G.r.error ? esc(G.r.error.msg) : `erwartet ${c(resText(G.soll))}, bekommen ${c(resText(G.r))}`}.`}`);
      if (a === 'anders') { const t = `${esc(Pruefung.eingabe(G.t))}: ${esc(G.text)}`; say.push(`${L}Das Ergebnis stimmt mit ${c(wert[k])}, aber der Ablauf ist anders als ${A.lang === 'java' || B.graph || A.herkunft ? 'in der Vorlage' : 'auf der Folie'}. Darum zählt es nicht.${da.has(t) ? '' : ` Eingabe ${t}`}${hinweisForm(wert[k])}`); da.add(t); }
      if (a === 'reihenfolge') say.push(`${L}Beide Teile stimmen, aber die Reihenfolge ist hier wichtig. <code>&amp;&amp;</code> prüft von links nach rechts und hört beim ersten Nein auf. Bei dir wird ${c(G.teile[0].trim())} vor ${c(G.teile[1].trim())} geprüft${G.fehler ? `, und das führt zum Fehler: ${esc(G.fehler.msg)}` : ''}. Die Grenze muss zuerst stehen, sie schützt den Zugriff auf das Feld.`);
    });
  }
  inp.forEach((e, k) => { e.classList.toggle('ok', ok[k]); e.classList.toggle('no', !ok[k] && !!wert[k]); });
  const good = ok.filter(Boolean).length;
  $('res').innerHTML = `<b class="${good === g.length ? 'ok' : 'no'}">${good} von ${g.length} Lücken richtig.</b>${good === g.length ? (ohneCode(B) ? ' Weiter mit dem nächsten Algorithmus.' : ' Weiter mit „Selbst coden“ oder dem nächsten Algorithmus.') : ''}${say.length ? `<ul>${say.map(x => `<li>${x}</li>`).join('')}</ul>` : ''}`;
  wdhLuecken(ok, wert); if (good === g.length) done('l');
}
/* n/2-1 statt (n-2)/2 steht so in vielen Büchern: sagen, wo der Unterschied liegt */
const hinweisForm = v => /^(f\+)?\(?n\/2\)?-1$/.test(v.replace(/\s+/g, '')) ? ' <code>n/2-1</code> steht so in vielen Büchern und baut denselben Heap. Nur bei einem einzigen Wert unterscheidet es sich: <code>(1-2)/2</code> ist 0, <code>1/2-1</code> ist −1.' : '';
/* ---------- Fehler-Wiederholung (Regeln in wiederholung.js): ein Knopf, nur wenn heute etwas dran ist ---------- */
const heute = () => Wiederholung.tag(new Date()), frisch = new Set(), wdhNr = k => gapKey() + ':' + k;
let nochmal = null;            // „Selbst coden“ aus der Wiederholung heraus: leerer Editor, der alte Code bleibt sichtbar
/* prüft, ob der Eintrag noch zur Lektion passt (Lücke kann sich geändert haben) */
function wdhOrt({ id, k, e }) {
  const b = byId[id]; if (!b) return null; const [art, nr] = k.split(':'), java = /J$/.test(art), v = b.graph ? (art === 'gaps' ? b : java ? b.javaCode : b.cppCode) : java ? b.java : b; if (nr === undefined) return { java, code: 1 };
  const L = [...v.gapCode.matchAll(/⟦([^⟧]*)⟧/g)].map(m => m[1]); return L[nr] === e.t ? { java: java || art === 'gaps' && b.graph && lang() === 'java', art, nr: +nr, pseudo: !!v.graph } : null;
}
const wdhListe = () => Wiederholung.heute(Object.fromEntries(Object.entries(store).map(([id, x]) => [id, x && x.wdh ? { wdh: Object.fromEntries(Object.entries(x.wdh).filter(([k, e]) => wdhOrt({ id, k, e }))) } : {}])), heute());
function wdhKnopf() { const n = wdhListe().length, b = $('wdh'); b.hidden = !n; b.textContent = `Heute wiederholen (${n})`; }
function wdhSetze(k, e) { const x = st(A.id), alt = x.wdh && x.wdh[k]; if (e === alt || !e) return; x.wdh = { ...(x.wdh || {}), [k]: e }; save(A.id); wdhKnopf(); }
const wdhAlt = k => (st(A.id).wdh || {})[k], wdhText = k => [...A.gapCode.matchAll(/⟦([^⟧]*)⟧/g)][k][1];
const wdhFalsch = k => wdhSetze(wdhNr(k), Wiederholung.falsch(wdhAlt(wdhNr(k)), heute(), Date.now(), wdhText(k)));
/* Nach „Lücken prüfen“: falsch plant ein, richtig zählt nur, wenn die Lücke fällig war und gerade neu ausgefüllt wurde. Leere Lücken zählen nicht. */
function wdhLuecken(ok, wert) { ok.forEach((o, k) => { if (!wert[k]) return; if (!o) wdhFalsch(k); else if (frisch.has(k)) wdhSetze(wdhNr(k), Wiederholung.richtig(wdhAlt(wdhNr(k)), heute(), Date.now())); }); }
$('wdh').onclick = () => {
  const L = wdhListe(), x = L[0]; if (!x) return wdhKnopf(); const o = wdhOrt(x), b = byId[x.id]; if ((lang() === 'java') !== o.java) { st('einstellung').lang = o.java ? 'java' : 'cpp'; save('einstellung'); sprache(); way(); }
  if (b.von) merkWahl(byId[b.von], b.opt); else if (b.fassung) merkWahl(b, { bau: 'folie', ab: false }); if (b.graph && !o.code) form0[b.id] = o.pseudo ? 'pseudo' : 'code';
  nochmal = o.code ? x.id : null; if (o.code) { const y = st(x.id), c = y[x.k]; if (c) { y[x.k + 'V'] = c; save(x.id); } } open(x.id, o.code ? 'c' : 'l'); try { history.replaceState(null, '', '#' + B.id); } catch { /* egal */ }
  if (o.code) { $('edit').focus({ preventScroll: true }); $('panel').scrollIntoView({ block: 'start' }); return; }
  // nur die heute fälligen Lücken dieses Algorithmus leeren, die anderen bleiben stehen
  const N = L.filter(y => y.id === x.id && y.k.startsWith(o.art + ':')).map(y => +y.k.split(':')[1]).sort((p, q) => p - q); N.forEach(k => { const e = $('gap-' + k); e.value = ''; e.dispatchEvent(new Event('input')); });
  const e = $('gap-' + N[0]); $('panel').scrollIntoView({ block: 'start' }); e.focus({ preventScroll: true }); $('res').textContent = N.length > 1 ? `Heute dran: Lücken ${N.map(k => k + 1).join(', ').replace(/, (?=[^,]*$)/, ' und ')}.` : `Heute dran: Lücke ${N[0] + 1}.`;
};
/* ---------- Hinweis je Lücke: nur Klick, Antippen oder Enter öffnet (nie bloßes Darüberfahren), Esc oder Klick daneben schließt ---------- */
const tipp = { el: null, fest: false, uhr: 0 };
function tippAuf(b, fest) {
  clearTimeout(tipp.uhr); if (tipp.el && tipp.el !== b) tippZu(); const T = $('tipp'), t = hinweiseZu(A)[b.dataset.tipp]; if (!t) return;
  tipp.el = b; tipp.fest = fest; b.setAttribute('aria-expanded', true); b.setAttribute('aria-describedby', 'tipp'); T.textContent = t; T.hidden = false; tippPlatz();
}
function tippZu() { clearTimeout(tipp.uhr); if (tipp.el) { tipp.el.setAttribute('aria-expanded', false); tipp.el.removeAttribute('aria-describedby'); } tipp.el = null; tipp.fest = false; $('tipp').hidden = true; }
/* Unter der Codezeile, damit sie lesbar bleibt; darüber, wenn unten kein Platz ist */
function tippPlatz() {
  if (!tipp.el) return; const b = $('gap-' + tipp.el.dataset.tipp).getBoundingClientRect(), T = $('tipp'), box = tipp.el.closest('.code').getBoundingClientRect();
  if (!tipp.el.isConnected || b.right < box.left || b.left > box.right || b.bottom < box.top || b.top > box.bottom) return tippZu();
  const w = T.offsetWidth, h = T.offsetHeight, unten = b.bottom + 9; T.style.left = Math.max(12, Math.min(document.documentElement.clientWidth - w - 12, b.left - 20)) + 'px'; T.style.top = (unten + h > innerHeight - 8 && b.top - h - 9 > 0 ? b.top - h - 9 : unten) + 'px';
}
document.addEventListener('mousedown', e => { if (e.target.closest('.tipp')) e.preventDefault(); });      // Cursor bleibt in der Lücke, man kann weiterschreiben
document.addEventListener('click', e => { const b = e.target.closest('.tipp'); if (b) { if (tipp.el === b && tipp.fest) tippZu(); else tippAuf(b, true); } else if (tipp.el && !e.target.closest('#tipp') && !(e.target.matches('.gap') && e.target.dataset.k === tipp.el.dataset.tipp)) tippZu(); });
document.addEventListener('keydown', e => { if (e.key === 'Escape' && tipp.el) { e.preventDefault(); tippZu(); } });
addEventListener('scroll', tippPlatz, true); addEventListener('resize', tippPlatz);
const skeleton = () => { // nur die Köpfe der Funktionen
  const L = A.code.replace(/\s*\/\/[@#].*$/gm, '').replace(/[⟦⟧]/g, '').split('\n'), o = []; let d = 0, head = '';
  for (const l of L) { if (d === 0) { if (!l.trim()) continue; head += (head ? '\n' : '') + l; if (l.includes('{')) { const e = head.match(/^ */)[0]; o.push(head.slice(0, head.indexOf('{')).trimEnd() + `\n${e}{\n${e}  \n${e}}`); head = ''; } } for (const c of l) { if (c === '{') d++; if (c === '}') d--; } }
  return o.join('\n\n');
};
const HN = ['Denkanstoß', 'Konzept', 'Ablauf in Worten', 'Ganzer Code'];
const hintHtml = () => !hint ? '' : `<div class="hint"><b>${HN[hint - 1]}</b>${hint === 1 ? `<p>${esc(A.idee)}</p>` : hint === 2 ? `<p>${esc(A.konzept)}</p>` : hint === 3 ? `<pre>${A.pseudo.map(esc).join('\n')}</pre>` : `<pre style="white-space:pre;overflow-x:auto">${esc(A.full.split('\n').slice(A.givenLines, A.end ? -1 : undefined).join('\n'))}</pre>`}</div>`;
function codeView() {
  const kl = A.end ? ' Die Klasse ist darin schon geöffnet. Schreib hier nur die Methoden, die letzte Klammer kommt von selbst dazu.' : '';
  return `${A.given ? `<details class="hint" style="margin-top:14px"><summary>Vorgegebener Teil (${A.givenLines - 1} ${A.givenLines === 2 ? 'Zeile' : 'Zeilen'}).${kl}</summary><pre style="white-space:pre;overflow-x:auto">${esc(A.given)}</pre></details>` : ''}
  <textarea id="edit" aria-label="Dein Code" spellcheck="false" autocapitalize="off" autocomplete="off">${esc(!nochmal && st(A.id)[codeKey()] || skeleton())}</textarea>${st(A.id)[codeKey() + 'V'] ? `<details class="hint" style="margin-top:14px"><summary>Dein Code vom letzten Mal</summary><pre style="white-space:pre;overflow-x:auto">${esc(st(A.id)[codeKey() + 'V'])}</pre></details>` : ''}
  <div class="act"><button class="go" id="run">Ausführen und testen</button><button id="hint">${hint < 4 ? 'Hinweis: ' + HN[hint] : 'Alle Hinweise gezeigt'}</button><button id="reset">Neu anfangen</button></div><div class="res" id="res" role="status"></div><div id="hints">${hintHtml()}</div>`;
}
const feldText = v => '[' + v.map(x => Array.isArray(x) ? feldText(x) : x).join(', ') + ']';
const show = t => t.name || Object.values(t).map(v => Array.isArray(v) ? feldText(v) : `„${v}“`).join(' und ');
const resText = r => r.result.ergebnis !== undefined ? r.result.ergebnis : r.out ? (B.graph ? r.out.trim().split(/\s*\n/).join(' | ') : r.out.trim().split('\n').slice(-1)[0].trim()) || 'leer' : r.result.a ? '[' + r.result.a.join(', ') + ']' : 'nichts';
const norm0 = c => c.replace(/\s+/g, '');
function runOwn() {
  const code = $('edit').value; st(A.id)[codeKey()] = code; save(A.id); load(code);
  const { T, extra, anders: verf, ok } = Pruefung.eigen(A, wrap(code)), good = T.filter(x => x.ok).length, c = x => `<code>${esc(x)}</code>`;
  const zusatz = extra ? `<li class="no">Randfall, Eingabe ${esc(Pruefung.eingabe(extra.t))}: ${extra.r.error ? `Fehler in Zeile ${ownLine(extra.r.error.line)}: ${esc(extra.r.error.msg)}` : `erwartet ${c(resText(extra.want))}, bekommen ${c(resText(extra.r))}`}</li>` : '';
  const kopf = good < T.length ? `<b class="no">${good} von ${T.length} Tests bestanden.</b>` : extra ? `<b class="no">Alle ${T.length} Tests bestanden, aber ein Randfall geht schief.</b>` : verf ? `<b class="no">Ergebnis richtig, aber anderer Ablauf als ${A.lang === 'java' || B.graph || A.herkunft ? 'in der Vorlage' : 'auf der Folie'}. Darum gibt es noch keinen Haken.</b> ${esc(verf.text)}` : `<b class="ok">${good} von ${T.length} Tests bestanden.</b> Gleiches Verfahren wie ${A.lang === 'java' || B.graph || A.herkunft ? 'in der Vorlage' : 'auf der Folie'}. Dein Code läuft links auf der Bühne.`;
  $('res').innerHTML = `${kopf}<ul>${zusatz}${T.map(x => `<li class="${x.ok ? 'ok' : 'no'}">Eingabe ${esc(show(x.t))}: ${x.r.error ? `Fehler in Zeile ${ownLine(x.r.error.line)}: ${esc(x.r.error.msg)}` : x.gueltig ? `auch richtig: ${c(resText(x.r))}` : x.ok ? 'richtig' : `erwartet ${c(resText(x.want))}, bekommen ${c(resText(x.r))}`}</li>`).join('')}</ul>`;
  if (norm0(code) !== norm0(skeleton())) { if (T.some(x => x.r.error && /diese Seite/.test(x.r.error.msg))) { /* gültiger Code, den nur die Seite nicht kann */ } else if (good < T.length || extra) wdhSetze(codeKey(), Wiederholung.falsch(wdhAlt(codeKey()), heute(), Date.now(), 'code')); else if (ok && nochmal) wdhSetze(codeKey(), Wiederholung.richtig(wdhAlt(codeKey()), heute(), Date.now())); if (ok && st(A.id)[codeKey() + 'V']) { delete st(A.id)[codeKey() + 'V']; save(A.id); } }
  if (ok) done('c');
}
function panel() {
  frisch.clear(); if (nochmal !== A.id || mode !== 'c') nochmal = null;
  tippZu();
  const f = ohneCode(B) ? '' : B.graph && mode !== 'c' ? `<div class="form" role="group" aria-label="Darstellung"><button id="f-p" aria-pressed="${!!A.graph}">Pseudocode der Folie</button><button id="f-c" aria-pressed="${!A.graph}">${NAME[lang()]}</button></div>` : '';
  const nur = ohneCode(B) ? '<p class="b11">Hier gibt es bewusst nur den Pseudocode. Den Programmcode zu schreiben ist eine gute Übung.</p>' : '';
  $('panel').innerHTML = f + nur + `<div class="head"><span>${kind()}</span><span>${quelle()}</span></div>` + (mode === 's' ? listing() : mode === 'l' ? gapView() : codeView()) + (mode === 'c' ? '' : '<div class="kette" id="kette" hidden></div>');
  ['s', 'l', 'c'].forEach(m => $('t-' + m).setAttribute('aria-selected', m === mode));
  if (f) { $('f-p').onclick = () => { form0[B.id] = 'pseudo'; neu(); }; $('f-c').onclick = () => { form0[B.id] = 'code'; neu(); }; }
  if ($('check')) {
    const keep = k => { const alt = st(A.id)[gapKey()] || []; st(A.id)[gapKey()] = [...document.querySelectorAll('.gap')].map((e, i) => k === undefined || i === k ? e.value : alt[i] || ''); save(A.id); };      // nur die geänderte Lücke, sonst gingen Lücken vom anderen Gerät verloren
    $('panel').querySelectorAll('.gap').forEach(e => { e.oninput = () => { frisch.add(+e.dataset.k); e.classList.remove('ok', 'no'); keep(+e.dataset.k); }; e.onkeydown = k => { if (k.key === 'Enter') checkGaps(); }; });
    $('check').onclick = checkGaps;
    $('solve').onclick = () => { const g = gaps(), E = [...document.querySelectorAll('.gap')], gut = A.graph ? [] : Pruefung.luecken(A, E.map(x => x.value)).ok, e = E.find((x, k) => !gut[k] && !g[k].some(a => norm(a) === norm(x.value))); if (!e) return checkGaps(); e.value = g[e.dataset.k][0]; e.classList.remove('no'); e.focus(); keep(+e.dataset.k); frisch.delete(+e.dataset.k); wdhFalsch(+e.dataset.k); $('res').innerHTML = `Lücke ${+e.dataset.k + 1}: <code>${esc(e.value)}</code>`; };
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
  f.onsubmit = e => { e.preventDefault(); try { const o = {}; A.felder.forEach(x => o[x[0]] = parseField(x, $('in-' + x[0]).value)); if (A.pruefe) A.pruefe(o); st(A.id).inp = o; save(A.id); $('inerr').textContent = ''; if (A.chips) { form(); $('in-' + A.felder[0][0]).focus({ preventScroll: true }); } load(mode === 'c' && $('edit') && own ? $('edit').value : undefined); } catch (x) { $('inerr').textContent = x.message; } };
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
  const b = (h, t) => t ? `<div><h3>${h}</h3><p>${esc(t)}</p></div>` : '', andere = B.fassung && A.von;       // was an einer anderen Fassung anders ist, steht schon oben
  $('info').innerHTML = (A.woher ? `<div class="ganz" id="woher"><h3>Woher kommt welche Funktion?</h3>${woher()}</div>` : '') + b('Die Idee', A.konzept) + (andere ? '' : b(A.herkunft || A.art === 'text' ? 'Was von mir ist' : B.graph && !A.graph ? 'So ist der Pseudocode übertragen' : 'Hinweis zum Code der Folie', A.fix)) + b(B.graph || A.herkunft ? 'Java statt C++' : 'Unterschied zum C++ der Folie', A.lang === 'java' ? A.jdiff : '') + '<div hidden><h3>Tabelle wie auf der Folie</h3><div class="rows" id="rows"></div></div>';
}
/* ---------- Woher kommt was, und was ist anders als auf der Folie? ---------- */
const MARKEN = {
  folie: ['Folie', 'Der Code steht genau so in den Vorlesungsfolien.'],
  vorlesung: ['Vorlesung', 'In der Vorlesung genannt, dort aber ohne Code. Der Code ist von mir.'],
  uebung: ['Übung', 'Eine Aufgabe von einem Übungsblatt. Der Code ist von mir.'],
  klausur: ['Klausur', 'Kam in einer alten Klausur dran. Der Code ist von mir.'],
  eigen: ['Ergänzung', 'Steht nicht in der Vorlesung. Von mir dazu ausgedacht.'],
};
const mk = (k, t) => `<span class="mk ${k}">${t || MARKEN[k][0]}</span>`;
const fett = t => esc(t).replace(/`([^`]+)`/g, '<code>$1</code>').replace(/\*\*(.+?)\*\*/g, '<b>$1</b>');
const folie = () => lang() === 'java' ? B.java : B, stellen = () => B.fassung && A.von && !A.woher ? unterschied(folie().full, A.full) : [];
const neueZeilen = () => new Set(stellen().flatMap(h => h.neu.map(z => z[0])));
/* Kopfzeilen der Funktionen mit ihrer Herkunft, wenn sie aus verschiedenen Quellen kommen */
function funktionen() {
  const o = {}; if (A.woher) A.full.split('\n').forEach((l, i) => { const f = A.woher.find(x => new RegExp(`^\\s*(static )?(void|int) ${x[0]}\\(`).test(l)); if (f) o[i + 1] = ` ${f[2].some(q => q[0] === 'folie') ? mk('folie') : f[2].some(q => q[0] === 'vorlesung') ? mk('vorlesung', 'Vorlesung: nur der Name') : mk('eigen')}`; });
  return o;
}
const offen = {}, platz = () => innerWidth >= 1000;       // welche Klappen jemand auf- oder zugemacht hat, bleibt beim Neuzeichnen erhalten
const klappe = (k, titel, inhalt, auf) => `<details data-k="${k}" ${(offen[k] === undefined ? auf : offen[k]) ? 'open' : ''}><summary>${titel}</summary><div class="innen">${inhalt}</div></details>`;
function zeilenVergleich() {
  const H = stellen(); if (!H.length) return '';
  const zeile = (z, w) => `<div data-n="${z[0]}">${w ? w.map(([t, g]) => g ? `<mark>${esc(t)}</mark>` : esc(t)).join('') : esc(z[1])}</div>`;
  const teil = (Z, W, wo) => `<div class="${wo}"><span>${wo === 'alt' ? 'Auf der Folie' : 'Hier'}</span>${Z.length ? `<pre>${Z.map((z, i) => zeile(z, W && W[i])).join('')}</pre>` : '<p>gibt es dort nicht</p>'}</div>`;
  return klappe('zeilen', `Diese Zeilen sind anders (${H.reduce((n, h) => n + Math.max(h.neu.length, h.alt.length), 0)})`, H.map(h => {
    const W = h.alt.length === h.neu.length ? h.alt.map((z, i) => woerter(z[1], h.neu[i][1])) : null;
    return `<div class="paar">${teil(h.alt, W && W.map(w => w[0]), 'alt')}${teil(h.neu, W && W.map(w => w[1]), 'neu')}</div>`;
  }).join(''), mode === 's' && platz() && H.reduce((n, h) => n + h.neu.length, 0) < 4);       // bei Lücken und beim Selbstcoden zu: Der Vergleich verrät die Lösung
}
/* Stabil: gleiche Werte vorher und nachher, mit Buchstaben auseinandergehalten */
const lauf = a => Cpp.run(A.full + '\n' + A.driver({ ...A.start, a }), { lang: A.lang, quiet: A.quiet });
const tauscht = r => { const a = r.result.a || [], m = r.marken && r.marken.a || []; return a.some((v, i) => a.some((w, j) => j > i && v === w && m[i] > m[j])); };
const PROBEN = [[2, 2, 1], [1, 1, 2], [1, 2, 2], [2, 1, 1], [2, 1, 2], [1, 2, 1], [1, 3, 3, 2], [3, 3, 1, 2], [1, 1, 2, 2, 3]], gleiche = a => new Set(a).size < a.length;
function stabil(r) {
  const F = fassung(B), s = F.stabil; if (s === undefined || !r || r.error) return '';
  const a = inputs().a, L = Szenen.werkzeug.buchstaben(a), nach = r.result.a, m = r.marken && r.marken.a || [];
  const reihe = (name, W, B0) => `<div class="reihe"><span>${name}</span>${W.map((v, i) => `<b class="${B0[i] ? 'z' + 'abcd'.indexOf(B0[i]) : ''}">${esc(v)}${B0[i] ? `<i>${B0[i]}</i>` : ''}</b>`).join('')}</div>`, liste = W => W.join(', ');
  let t = '<p><b>Stabil</b> heißt: Gleiche Werte stehen am Ende in derselben Reihenfolge wie am Anfang (V7 S. 24). Bei reinen Zahlen sieht man das nicht. Wichtig wird es, wenn etwas daran hängt: Sortierst du eine Namensliste nach der Note, bleiben bei einem stabilen Verfahren alle mit derselben Note nach Namen geordnet.</p>';
  const titel = s === null ? 'Stabil? Das lässt sich hier nicht sagen' : !A.von ? `${s ? 'Stabil' : 'Nicht stabil'}: Was heißt das?` : s === B.stabil ? `${s ? 'Stabil' : 'Nicht stabil'}, wie auf der Folie` : s ? 'Jetzt stabil, anders als auf der Folie' : 'Nicht mehr stabil: Gleiche Werte tauschen die Plätze';
  if (s === null) t += '<p>Dieser Code bewegt die Zahlen nicht. Er zählt sie und schreibt sie danach neu ins Feld. Welche von zwei gleichen Zahlen vorne stand, geht dabei verloren. Hängen Daten daran, brauchst du die Fassung „Stabil mit Summen“.</p>';
  else {
    const doppelt = gleiche(a), kaputt = tauscht(r), W = [...new Set(a.filter((v, i) => L[i]))];
    if (doppelt) t += reihe('Vorher', a, L) + reihe('Nachher', nach, nach.map((_, i) => L[m[i]] || ''));
    if (s) t += `<p>${doppelt ? `Hier bleibt es bei der Reihenfolge a vor b (${liste(W)}).` : 'In deiner Folge kommt kein Wert doppelt vor, darum ist hier nichts zu sehen.'} Bei diesem Verfahren ist das immer so.</p>`;
    else {
      const p = PROBEN.find(x => (A.min === undefined || x.every(q => q >= A.min)) && tauscht(lauf(x)));
      t += `<p>${kaputt ? 'Hier haben gleiche Werte die Plätze getauscht. Genau das heißt <b>nicht stabil</b>.' : doppelt ? 'Bei dieser Folge ging es gut. Garantiert ist das nicht, darum heißt das Verfahren <b>nicht stabil</b>.' : 'In deiner Folge kommt kein Wert doppelt vor, darum ist hier nichts zu sehen. <b>Nicht stabil</b> heißt: Es kann schiefgehen.'}</p>${p && !(kaputt && a.length < 5) ? `<button type="button" data-folge="${p.join(' ')}">Kurzes Beispiel zeigen: ${liste(p)}</button>` : ''}`;
    }
    if (s && !doppelt) t += '<button type="button" data-folge="3 1 3 2 1">Folge mit gleichen Werten zeigen: 3, 1, 3, 2, 1</button>';
    if (B.id === 'merge-sort') t += '<p class="klein">V7 S. 23 nennt Merge Sort „stabil bzgl. der Laufzeit“. Das meint etwas anderes: Er braucht im besten und im schlechtesten Fall gleich viele Schritte.</p>';
  }
  return klappe('stabil', titel, t, platz() && A.von && s !== B.stabil);
}
const legende = () => klappe('marken', 'Was bedeuten die Kennzeichen?', `<ul class="marken">${Object.keys(MARKEN).map(k => `<li>${mk(k)} ${MARKEN[k][1]}</li>`).join('')}</ul>`);
/* Übersicht je Funktion: eine Spalte je Quelle */
function woher() {
  const S = [['vorlesung', 'Vorlesung'], ['uebung', 'Übung'], ['klausur', 'Klausur'], ['eigen', 'Von mir']], zelle = (Q, k) => Q.filter(q => q[0] === k || k === 'vorlesung' && q[0] === 'folie').map(q => (q[0] === 'folie' ? `<b>${esc(q[1])}</b>` : esc(q[1]))).join('<br>');
  return `<div class="tafel"><table><thead><tr><th>Funktion</th>${S.map(([k, t]) => `<th>${mk(k, t)}</th>`).join('')}</tr></thead><tbody>${A.woher.map(([n, t, Q]) => `<tr><th><code>${esc(n)}</code><small>${esc(t)}</small></th>${S.map(([k, w]) => `<td data-t="${w}">${zelle(Q, k)}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`;
}
/* Der Kasten unter der Auswahl: Bei der Folie steht, was „Folie“ heißt, bei jeder anderen Fassung, was anders ist */
function anders(r) {
  const el = $('anders'); el.hidden = !B.fassung; if (!B.fassung) { el.innerHTML = ''; return; }
  const F = fassung(B), wo = seiten(B.src), java = lang() === 'java' ? ' Hier ist er Zeile für Zeile in Java übertragen.' : '', name = [B.bauten.length > 1 && F.opt && F.opt.bau !== 'folie' ? B.bauten.find(b => b[0] === F.opt.bau)[1] : '', F.opt && F.opt.ab ? B.richtung[1] : ''].filter(Boolean).join(', ');
  const karte = F.quelleKurz && (KLAUSUREN[B.id] || []).findIndex(k => F.quelleKurz === k.wo);
  el.innerHTML = A.woher ? `<p>${mk('folie')} Auf den Folien steht nur <code>Heapify</code> als Code (V8 S. 14). ${mk('vorlesung')} ${A.woher.filter(x => x[2].some(q => q[0] === 'vorlesung')).map(x => `<code>${x[0]}</code>`).join(', ').replace(/, (?=[^,]*$)/, ' und ')} nennt die Vorlesung nur beim Namen, den Code habe ich geschrieben. ${mk('eigen')} ${A.woher.filter(x => x[2].every(q => q[0] === 'eigen')).map(x => `<code>${x[0]}</code>`).join(', ').replace(/, (?=[^,]*$)/, ' und ')} sind ganz von mir. <a href="#woher" data-hin="woher">Übersicht je Funktion</a></p><div class="klappen">${legende()}</div>`
    : F === B ? `<p>${mk('folie')} <b>Wie auf der Folie:</b> Das ist genau der Code aus der Vorlesung (${wo}).${java} Klick oben etwas anderes an, dann steht hier, was sich gegenüber der Folie ändert.</p><div class="klappen">${stabil(r)}${legende()}</div>`
    : `<p class="titel">${mk(F.marke)} <b>Anders als auf der Folie: ${esc(name)}</b>${F.quelleKurz ? ` <span>${esc(F.quelleKurz)}</span>` : ''}</p>${F.frage ? `<p><b>${F.marke === 'eigen' ? 'Frage' : 'Aufgabe'}:</b> ${esc(F.frage)}${karte >= 0 && karte !== false && F.marke !== 'eigen' ? ` <a href="#karte-${karte}" data-karte="${karte}">Zur Aufgabe mit Lösung</a>` : ''}</p>` : ''}<p><b>Was anders ist:</b> ${esc(F.fix)}</p><div class="klappen">${zeilenVergleich()}${stabil(r)}</div>`;
  el.querySelectorAll('summary').forEach(z => z.onclick = () => { offen[z.parentNode.dataset.k] = !z.parentNode.open; });
  el.querySelectorAll('[data-folge]').forEach(b => b.onclick = () => { st(A.id).inp = { ...inputs(), a: b.dataset.folge.split(' ').map(Number) }; save(A.id); offen.stabil = true; form(); load(mode === 'c' && $('edit') && own ? $('edit').value : undefined); spiel(); });
}
/* ---------- Aufgaben aus Klausur und Übung ---------- */
const knoten = t => t === null || t === undefined ? null : Array.isArray(t) ? { id: t[0], v: t[0], l: knoten(t[1]), r: knoten(t[2]) } : { id: t, v: t };
function stueck(x) {
  if (typeof x === 'string') return `<p>${fett(x)}</p>`;
  if (x.ol) return `<ol>${x.ol.map(z => `<li>${fett(z)}</li>`).join('')}</ol>`;
  if (x.code) return `<pre class="kode">${esc(lang() === 'java' && x.java || x.code)}</pre>`;
  const t = x.titel ? `<p class="bt">${fett(x.titel)}</p>` : '';
  if (x.tab) { // Spalten mit Text stehen links, Zahlen rechts
    const zelle = (v, i, art) => `<${art}${x.tab.some(z => /[a-zäöü]{3}|\[/i.test(z[i])) ? ' class="t"' : ''}>${fett(String(v))}</${art}>`;
    return `${t}<div class="rows"><table>${x.kopf ? `<thead><tr>${x.kopf.map((v, i) => zelle(v, i, 'th')).join('')}</tr></thead>` : ''}<tbody>${x.tab.map(z => `<tr>${z.map((v, i) => zelle(v, i, i ? 'td' : 'th')).join('')}</tr>`).join('')}</tbody></table></div>`;
  }
  if (x.baum) return `${t}<div class="bild">${treeSvg(knoten(x.baum), new Set(x.hot || []))}</div>`;
  if (x.heap) return `${t}<div class="bild">${heapTree(x.heap, new Set(x.hot || []))}<div class="cells">${x.heap.map((v, i) => `<div class="${(x.hot || []).includes(i) ? 'hot' : ''}"><span>${v}</span><small>${i}</small></div>`).join('')}</div></div>`;
  const g = x.graph, k = ([u, v]) => g.dir ? u + '>' + v : (u < v ? u + '-' + v : v + '-' + u), b = x.bleibt || [];
  return `${t}<div class="bild">${graphBild({ col: Array(g.n).fill(0), tree: b, no: b.length ? g.E.map(k).filter(q => !b.includes(q)) : [], cur: -1, e: null, lab: x.namen, own: true }, g)}</div>`;
}
function aufgaben(sprache) {
  const K = KLAUSUREN[B.id] || [], el = $('aufgaben'), hin = KLAUSUR_HINWEIS[B.id], auf = sprache ? [...el.querySelectorAll('details')].map(d => d.open) : []; $('klausurteil').hidden = !K.length;
  $('klausurhinweis').innerHTML = `${hin ? esc(hin) + ' ' : ''}Versuch jede Aufgabe erst selbst, dann klapp die Lösung auf.${K.some(k => k.q === 'klausur') ? ' Die Klausuraufgaben stammen aus Gedächtnisprotokollen von Studierenden: Der Wortlaut ist nicht original, und manchmal fehlen die Zahlen.' : ''}`;
  el.innerHTML = K.map((k, i) => {
    const o = byId[k.gehe];
    return `<article id="karte-${i}"><h3>${mk(k.q, k.q === 'eigen' ? 'Frage' : '')} ${esc(k.wo)}${k.punkte ? ` <small>${k.punkte} Punkte</small>` : ''}</h3>${k.f.map(stueck).join('')}${k.fehlt ? `<p class="fehlt">${esc(k.fehlt)}</p>` : ''}${k.offen ? '<p class="fehlt">Abgabe bis 14.01.2027, darum steht hier noch keine Lösung.</p>' : `<details><summary>${o ? 'Wo steht die Lösung?' : 'Lösung zeigen'}</summary><div class="innen">${k.l.map(stueck).join('')}${o ? `<p><a href="#${o.id}">Zu „${esc(o.name)}“</a></p>` : `<p class="klein">${esc(k.von || 'Lösung von mir')}.</p>`}</div></details>`}${k.zeig || k.fassung ? `<button type="button" data-zeig="${i}">${k.zeig ? 'Im Labor abspielen' : 'Diese Fassung im Labor öffnen'}</button>` : ''}</article>`;
  }).join('');
  el.querySelectorAll('details').forEach((d, i) => d.open = !!auf[i]);       // nach dem Sprachwechsel bleibt offen, was offen war
  el.onclick = e => {
    const b = e.target.closest('[data-zeig]'); if (!b) return; const k = K[b.dataset.zeig]; if (B.fassung) merkWahl(B, { bau: 'folie', ab: false, ...(k.fassung || {}) }); mode = 's'; hint = 0; A = pick(B, mode);
    if (k.zeig) { st(A.id).inp = { ...A.start, ...JSON.parse(JSON.stringify(k.zeig)) }; save(A.id); } neu(); $('name').scrollIntoView({ block: 'start' }); if (k.zeig) spiel();
  };
}
document.addEventListener('click', e => { const a = e.target.closest('[data-karte],[data-hin]'); if (!a) return; e.preventDefault(); const k = $(a.dataset.hin || 'karte-' + a.dataset.karte); if (!k) return; const d = k.querySelector('details'); if (d) d.open = true; k.scrollIntoView({ block: 'start', behavior: ruhig.matches ? 'auto' : 'smooth' }); });

/* ---------- Lernweg: hakt sich selbst ab, jeder Punkt lässt sich auch anklicken ---------- */
const PUNKTE = a => [['s', 'Angesehen'], ...(a.graph ? [['l', 'Pseudocode']] : []), ...(ohneCode(a) ? [] : [[keyL(a), 'Lücken'], [keyC(), 'Selbst gecodet']])];
function way() {
  let last = 0; const S = [['s', 'Angesehen'], ['l', 'Lücken gefüllt'], ['c', 'Selbst gecodet']].map(([k, t]) => { const P = ALL.flatMap(a => PUNKTE(a).filter(p => p[0][0] === k).map(p => !!st(a.id).done[p[0]])); return [t, P.filter(Boolean).length, P.length]; });
  $('stand').innerHTML = S.map(([t, n, m]) => `<div><b>${t}</b><span>${n} von ${m}</span><div class="balken" role="img" aria-label="${n} von ${m} ${t}"><i style="width:${m ? n / m * 100 : 0}%"></i></div></div>`).join('');
  $('way').innerHTML = ALL.map(a => { const d = st(a.id).done, v = a.vl === last ? '' : 'V' + a.vl; last = a.vl; return `<li><b>${v}</b><a href="#${a.id}">${esc(a.name)}</a><div class="dots">${PUNKTE(a).map(([k, t]) => `<button type="button" data-a="${a.id}" data-p="${k}" aria-pressed="${!!d[k]}">${t}</button>`).join('')}</div></li>`; }).join('');
}
$('way').onclick = e => { const b = e.target.closest('[data-p]'); if (!b) return; const { a, p } = b.dataset, d = st(a).done; if (d[p]) delete d[p]; else d[p] = 1; save(a); way(); const q = $('way').querySelector(`[data-a="${a}"][data-p="${p}"]`); if (q) q.focus({ preventScroll: true }); };
function open(id, m) {
  stop(); B = byId[id] || ALL[0]; if (B.von) { merkWahl(byId[B.von], B.opt); B = byId[B.von]; } mode = m || 's'; if (ohneCode(B)) mode = 's'; $('t-c').hidden = ohneCode(B); A = pick(B, mode); hint = 0; try { localStorage.setItem('ad-labor-zuletzt', A.id); } catch { /* egal */ }
  $('algo').value = B.id; $('name').textContent = A.name; $('zeit').textContent = A.zeit; const i = ALL.indexOf(B); $('prev').disabled = !i; $('next').disabled = i === ALL.length - 1;
  Object.keys(offen).forEach(k => delete offen[k]); waehler(); info(); aufgaben(); form(); panel(); load();
}
// Sprache, Darstellung oder Reiter gewechselt: gleiche Stelle, andere Fassung
function neu() { const n = pick(B, mode); if (n.id !== A.id) Object.keys(offen).forEach(k => delete offen[k]); A = n; $('zeit').textContent = A.zeit; waehler(); info(); form(); panel(); load(); }
const merkWahl = (b, w) => { const e = st('einstellung'); e.wahl = { ...(e.wahl || {}), [b.id]: { bau: w.bau, ab: !!w.ab } }; save('einstellung'); };
/* Auswahl der Fassung: Reihenfolge und Bauweise. Der Code daneben, die Lücken und die Tests richten sich danach. */
function waehler() {
  const el = $('fassung'), w = wahl(B); el.hidden = !B.fassung; if (!B.fassung) { el.innerHTML = ''; return; }
  const gruppe = (name, K, an) => K.length < 2 ? '' : `<div class="wahl" role="group" aria-label="${name}"><span>${name}</span><div class="tabs klein">${K.map(([k, t, m]) => `<button type="button" data-w="${k}" aria-pressed="${k === an}">${esc(t)}${m && !/Folie/.test(t) ? ' ' + mk(m) : ''}</button>`).join('')}</div></div>`;
  el.innerHTML = gruppe(B.view === 'heap' ? 'Heap' : 'Reihenfolge', [['auf', B.richtung[0]], ['ab', B.richtung[1], B.woher ? '' : 'eigen']], w.ab ? 'ab' : 'auf') + gruppe(B.id === 'quicksort' ? 'Pivot' : 'Bauweise', B.bauten, w.bau);
  el.onclick = e => {
    const kn = e.target.closest('[data-w]'), k = kn && kn.dataset.w; if (!k) return; const v = k === 'auf' || k === 'ab' ? { ...w, ab: k === 'ab' } : { ...w, bau: k }; if (schl(v) === schl(w)) return;
    const alt = st(A.id).inp; merkWahl(B, v); hint = 0; const z = pick(B, mode); // gleiche Zahlen behalten, wenn die neue Fassung sie verarbeiten kann
    if (alt && !(z.min !== undefined && alt.a && alt.a.some(x => x < z.min))) { try { if (z.pruefe) z.pruefe(alt); st(z.id).inp = JSON.parse(JSON.stringify(alt)); } catch { /* passt nicht zu dieser Fassung */ } } else if (!alt) delete st(z.id).inp;
    neu(); const q = $('fassung').querySelector(`[data-w="${k}"]`); if (q) q.focus();
  };
}
/* ---------- Auto, Hell, Dunkel ---------- */
const THEMA = { auto: ['Auto', 'light'], light: ['Hell', 'dark'], dark: ['Dunkel', 'auto'] }, thema = () => THEMA[setz().thema] ? setz().thema : 'auto';
function themaZeigen() { const t = thema(), r = document.documentElement; if (t === 'auto') delete r.dataset.thema; else r.dataset.thema = t; $('thema').innerHTML = `<svg viewBox="0 0 16 16" aria-hidden="true"><circle cx="8" cy="8" r="6.5" fill="${t === 'dark' ? 'currentColor' : 'none'}" stroke="currentColor" stroke-width="2"/>${t === 'auto' ? '<path d="M8 1.5a6.5 6.5 0 0 1 0 13z" fill="currentColor"/>' : ''}</svg><span>${THEMA[t][0]}</span>`; $('thema').setAttribute('aria-label', `Farben: ${THEMA[t][0]}. Umschalten auf ${THEMA[THEMA[t][1]][0]}`); }
$('thema').onclick = () => { merke('thema', THEMA[thema()][1]); themaZeigen(); };
function sprache() { ['cpp', 'java'].forEach(l => $('l-' + l).setAttribute('aria-pressed', lang() === l)); }
['cpp', 'java'].forEach(l => $('l-' + l).onclick = () => { if (lang() === l) return; st('einstellung').lang = l; save('einstellung'); hint = 0; sprache(); way(); neu(); aufgaben(true); });
const go = id => { if (location.hash === '#' + id) open(id); else location.hash = id; };
$('algo').innerHTML = [...new Set(ALL.map(a => a.vl))].map(v => `<optgroup label="Vorlesung ${v}">${ALL.filter(a => a.vl === v).map(a => `<option value="${a.id}">${esc(a.name)}</option>`).join('')}</optgroup>`).join('');
$('algo').onchange = e => go(e.target.value);
$('prev').onclick = () => go(ALL[ALL.indexOf(B) - 1].id); $('next').onclick = () => go(ALL[ALL.indexOf(B) + 1].id);
['s', 'l', 'c'].forEach(m => $('t-' + m).onclick = () => { mode = m; hint = 0; neu(); knoepfe(); });
addEventListener('hashchange', () => { open(location.hash.slice(1)); if (scrollY > 500) scrollTo(0, 0); });
let start = location.hash.slice(1); if (!byId[start]) { try { start = localStorage.getItem('ad-labor-zuletzt'); } catch { /* egal */ } } 
sprache(); knoepfe(); themaZeigen(); way(); wdhKnopf(); open(byId[start] ? start : 'insertion-sort');
}
