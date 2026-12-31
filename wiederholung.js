/* Fehler-Wiederholung: Was beim Prüfen falsch war, kommt nach 1 Tag wieder, richtig beantwortet nach weiteren 3 und dann 7 Tagen, danach ist es erledigt.
   Falsch oder aufgedeckt: zurück auf Stufe 1. Höchstens 10 am Tag.
   Gespeichert je Algorithmus in store[id].wdh: { Schlüssel: { s: Stufe 1 bis 3 oder 0 = erledigt, f: fällig am, t: Text der Lücke, r: zuletzt wiederholt am, at } }.
   Ohne Browser benutzbar, das Datum kommt von außen (tests/wiederholung.js). */
(function (root) {
const ABSTAND = [0, 1, 3, 7], LIMIT = 10;
const tag = d => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;      // der Kalendertag vor Ort, nicht UTC
const plus = (t, n) => { const [j, m, d] = t.split('-').map(Number); return tag(new Date(j, m - 1, d + n, 12)); };
const setze = (alt, s, heute, at, text, mehr) => { const f = s ? plus(heute, ABSTAND[s]) : null; return { ...(alt && alt.r ? { r: alt.r } : {}), ...mehr, s, f, t: text, at }; };
const faellig = (e, heute) => !!(e && e.s && e.f && e.f <= heute);
/* falsch: neu einplanen, immer auf Stufe 1. Schon für morgen eingeplant: nichts ändern */
function falsch(e, heute, at, text) { const dran = faellig(e, heute); if (e && e.s === 1 && !dran && e.t === text) return e; return setze(e, 1, heute, at, text, dran ? { r: heute } : {}); }
/* richtig zählt nur, wenn die Wiederholung fällig ist */
function richtig(e, heute, at) { return faellig(e, heute) ? setze(e, e.s < 3 ? e.s + 1 : 0, heute, at, e.t, { r: heute }) : e; }
const alle = store => Object.keys(store).flatMap(id => Object.entries(store[id] && store[id].wdh || {}).map(([k, e]) => ({ id, k, e })));
/* Heute dran: niedrigste Stufe zuerst, dann am längsten fällig; was heute schon wiederholt wurde, zählt aufs Limit */
function heute(store, t) { const A = alle(store), fertig = A.filter(x => x.e.r === t).length; return A.filter(x => faellig(x.e, t)).sort((a, b) => a.e.s - b.e.s || (a.e.f < b.e.f ? -1 : a.e.f > b.e.f ? 1 : 0) || (a.id + a.k < b.id + b.k ? -1 : 1)).slice(0, Math.max(0, LIMIT - fertig)); }
root.Wiederholung = { tag, plus, falsch, richtig, faellig, heute, LIMIT, ABSTAND };
})(typeof window === 'undefined' ? globalThis : window);
