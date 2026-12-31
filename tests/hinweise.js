/* Jede Lücke jeder Fassung hat einen eigenen Hinweis, und keiner nennt die Lösung wörtlich */
const { pruefe } = require('./hilfe'); require('../hinweise.js');
const L = A => [...A.gapCode.matchAll(/⟦([^⟧]*)⟧/g)].map(m => A.graph && !m[1].startsWith('|') ? m[1].split('|') : [m[1]]);
const glatt = t => ' ' + t.toLowerCase().replace(/−|–/g, '-').replace(/\s+/g, ' ') + ' ', eng = t => t.toLowerCase().replace(/\s+/g, '');
const drin = (h, x) => { const w = x.toLowerCase().replace(/[.*+?^${}()|[\]\\]/g, '\\$&'); return /^\w+$/.test(x) ? new RegExp(`(^|[^\\wäöüß])${w}($|[^\\wäöüß])`).test(glatt(h)) : eng(h).includes(eng(x)); };
for (const A of [...ALGOS.flatMap(a => [a, a.java]), ...GRAPHS.flatMap(g => g.cppCode ? [g, g.cppCode, g.javaCode] : [g])]) {
  const g = L(A), h = hinweiseZu(A), wo = `${A.id} ${A.graph ? 'Pseudocode' : A.lang}`;
  pruefe(`${wo}: ${g.length} Lücken, ${h.length} Hinweise`, g.length === h.length, g);
  g.forEach((x, k) => { const t = h[k]; pruefe(`${wo} Lücke ${k + 1} (${x[0]}): Hinweis da und kurz`, typeof t === 'string' && t.length > 25 && t.length < 330 && !/undefined/.test(t), t); if (t) pruefe(`${wo} Lücke ${k + 1} (${x[0]}): nennt die Lösung nicht`, !x.some(y => drin(t, y)), t); });
}
