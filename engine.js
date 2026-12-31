/* Kleiner Interpreter für das C++, das in den AD-Folien vorkommt, und für dieselben Algorithmen in Java (opt.lang = 'java').
   Er führt den Folien-Code (und eigenen Code) wirklich aus und schreibt jeden Schritt mit. */
(function (root) {
  class CodeFehler extends Error {
    constructor(msg, line) { super(msg); this.line = line; }
  }
  class Dbl { constructor(v) { this.v = v; } }              // double, damit 5/2 und 5.0/2 verschieden sind
  const num = x => x instanceof Dbl ? x.v : x === true ? 1 : x === false ? 0 : x;
  const COUT = { cout: true };
  const KEYWORDS = ['int', 'double', 'float', 'bool', 'char', 'void', 'long'];
  const OPS = ['<<=', '>>=', '->', '++', '--', '<=', '>=', '==', '!=', '&&', '||', '+=', '-=', '*=', '/=', '%=', '::', '<<', '>>'];

  function tokenize(src) {
    const t = []; let i = 0, line = 1;
    const push = (k, v, s) => t.push({ k, v, line, s, e: i });
    while (i < src.length) {
      const c = src[i], s = i;
      if (c === '\n') { line++; i++; continue; }
      if (/\s/.test(c)) { i++; continue; }
      if (src.startsWith('//', i)) { while (i < src.length && src[i] !== '\n') i++; continue; }
      if (src.startsWith('/*', i)) { while (i < src.length && !src.startsWith('*/', i)) { if (src[i] === '\n') line++; i++; } i += 2; continue; }
      if (c === '#') { while (i < src.length && src[i] !== '\n') i++; continue; }
      if (/[A-Za-z_]/.test(c)) { while (/\w/.test(src[i] || '')) i++; push('id', src.slice(s, i), s); continue; }
      if (/\d/.test(c)) {
        while (/\d/.test(src[i] || '')) i++;
        let d = false;
        if (src[i] === '.' && /\d/.test(src[i + 1] || '')) { d = true; i++; while (/\d/.test(src[i] || '')) i++; }
        const v = Number(src.slice(s, i)); push('num', d ? new Dbl(v) : v, s); continue;
      }
      if (c === '"' || c === "'") {
        i++; let v = '';
        while (i < src.length && src[i] !== c && src[i] !== '\n') { if (src[i] === '\\') { i++; v += src[i] === 'n' ? '\n' : src[i]; } else v += src[i]; i++; }
        if (src[i] !== c) throw new CodeFehler('Anführungszeichen nicht geschlossen', line);
        i++; push(c === '"' ? 'str' : 'chr', c === '"' ? v : v.charCodeAt(0), s); continue;
      }
      const op = OPS.find(o => src.startsWith(o, i));
      if (op) { i += op.length; push('op', op, s); continue; }
      if ('+-*/%=<>!&|(){}[];,.?:~'.includes(c)) { i++; push('op', c, s); continue; }
      throw new CodeFehler('Unbekanntes Zeichen „' + c + '“', line);
    }
    t.push({ k: 'eof', v: 'Ende des Codes', line, s: i, e: i });
    return t;
  }

  // Wörter der jeweils anderen Sprache: lieber gleich sagen, wie es hier heißt
  const FREMD = {
    java: { bool: 'boolean', cout: 'System.out.print(…)', endl: 'System.out.println()', NULL: 'null', nullptr: 'null', '->': '.' },
    cpp: { boolean: 'bool', System: 'cout << …', null: 'NULL', Integer: 'int.MinValue / int.MaxValue (Schreibweise der Folien)', Math: 'max(…) direkt' },
  };
  const NURCPP = { delete: 'In Java gibt es kein „delete“: Nicht mehr benutzte Objekte räumt Java selbst weg.', typedef: 'In Java gibt es kein „typedef“.' };
  const MODS = ['public', 'private', 'protected', 'static', 'final'];

  function parse(src, J) {
    const T = tokenize(src), KW = J ? ['int', 'double', 'float', 'boolean', 'char', 'void', 'long', 'String'] : KEYWORDS, prog = { fns: [], classes: {}, typedefs: {}, globals: [] };
    T.forEach(t => {
      if (t.k !== 'id' && t.k !== 'op') return;
      const f = FREMD[J ? 'java' : 'cpp']; if (Object.hasOwn(f, t.v)) throw new CodeFehler(`„${t.v}“ gibt es in ${J ? 'Java' : 'C++'} nicht. Hier schreibt man: ${f[t.v]}`, t.line);
      if (J && Object.hasOwn(NURCPP, t.v)) throw new CodeFehler(NURCPP[t.v], t.line);
    });
    if (!J) for (let i = T.length - 2; i >= 0; i--) if (T[i].v === 'std' && T[i + 1].v === '::') T.splice(i, 2);       // std::swap wie swap
    let p = 0;
    const cur = () => T[p], at = n => T[Math.min(p + n, T.length - 1)];
    const is = v => cur().v === v && cur().k !== 'str' && cur().k !== 'chr';
    const isAt = (n, v) => at(n).v === v && at(n).k !== 'str';
    const eat = v => is(v) ? T[p++] : null;
    const need = v => {
      if (is(v)) return T[p++];
      const vor = T[Math.max(0, p - 1)];
      throw new CodeFehler(`Hier fehlt „${v}“ (gefunden: „${cur().v instanceof Dbl ? cur().v.v : cur().v}“)`, v === ';' || v === ')' ? vor.line : cur().line);
    };
    const ident = () => { if (cur().k !== 'id') throw new CodeFehler(`Name erwartet, gefunden: „${cur().v}“`, cur().line); return T[p++].v; };
    const isTypeName = n => at(n).k === 'id' && (KW.includes(at(n).v) || at(n).v in prog.classes || at(n).v in prog.typedefs);
    const known = {}; T.forEach((t, i) => { if ((t.v === 'class' || t.v === 'struct') && T[i + 1].k === 'id') known[T[i + 1].v] = 1; });
    Object.keys(known).forEach(k => prog.classes[k] = { name: k, fields: [] });
    const base = () => { const n = ident(); return prog.typedefs[n] || (n === 'float' ? 'double' : n === 'long' ? 'int' : n === 'boolean' ? 'bool' : n); };
    const mods = () => { const m = []; while (cur().k === 'id' && (J ? MODS.includes(cur().v) : cur().v === 'const')) m.push(T[p++].v); return m; };
    const dims = () => { let c = 0; while (is('[') && isAt(1, ']')) { p += 2; c++; } return c; };
    const zeiger = () => { throw new CodeFehler('In Java gibt es keine Zeiger mit * oder &. Objekte und Felder sind dort immer schon Referenzen.', cur().line); };
    // Java: int[] a statt int *a; Variablen vom Typ einer Klasse sind immer Referenzen
    const stars = b => { let c = 0; if (J) { if (is('*') || is('&')) zeiger(); return dims() + (prog.classes[b] ? 1 : 0); } while (eat('*')) c++; return c; };

    function params() {
      need('('); const ps = [];
      while (!is(')')) {
        mods(); if (!isTypeName(0)) throw new CodeFehler(`Parameter ohne Typ bei „${cur().v}“`, cur().line);
        const b = base(); let ptr = stars(b); const ref = !!eat('&');
        const name = cur().k === 'id' ? ident() : '';
        let n = 0, fest = false;
        while (eat('[')) {
          if (!is(']')) { expr(); if (n) fest = true; }
          else if (n && !J) throw new CodeFehler(`In C++ darf nur die erste Klammer leer sein: ${b} ${name}[][4]. Mit beliebiger Größe geht es so: ${b} **${name}, int m, int n`, cur().line);
          need(']'); n++;
        }
        ps.push({ name, t: { base: b, ptr: ptr + n }, ref, fest });
        if (!eat(',')) break;
      }
      need(')'); return ps;
    }
    // { 1, 2, 3 } oder { {1, 2}, {3, 4} }
    function klammer() {
      const xs = []; need('{');
      while (!is('}')) { xs.push(is('{') ? { k: 'liste', line: cur().line, xs: klammer() } : assign()); if (!eat(',')) break; }
      need('}'); return xs;
    }
    function declarators(b, line) {
      const ds = [], jp = J ? stars(b) : 0;
      do {
        const ptr = J ? jp : stars(b), ref = !J && !!eat('&'), name = ident(), d = { name, t: { base: b, ptr }, line, ref };
        if (J && is('[')) { if (!isAt(1, ']')) throw new CodeFehler(`In Java steht die Größe bei new: int[] ${name} = new int[…];`, cur().line); d.t.ptr += dims(); }
        else if (is('[')) {                                              // C++: int a[5] oder int a[3][4]
          d.sizes = []; d.array = true;
          while (eat('[')) {
            if (is(']') && d.sizes.length) throw new CodeFehler(`In C++ darf nur die erste Klammer leer sein: ${b} ${name}[][4] = …`, cur().line);
            d.sizes.push(is(']') ? null : expr()); need(']');
          }
          d.t = { base: b, ptr: ptr + d.sizes.length };
        }
        if (eat('=')) {
          if (is('{')) { d.list = klammer(); d.array = true; }
          else { d.init = assign(); if (d.sizes && !(d.init.k === 'lit' && typeof d.init.v === 'string')) throw new CodeFehler(`So legt man in C++ kein Feld an. Schreib ${b} *${name} = new ${b}[n]; oder ${b} ${name}[] = { … };`, line); }
        }
        else if (is('(') && prog.classes[b] && !ptr) d.args = args();
        ds.push(d);
      } while (eat(','));
      return ds;
    }
    function classDef() {
      p++; const kopf = cur().line, name = ident(), c = prog.classes[name]; c.fields = []; need('{');
      while (!is('}')) {
        if (cur().k === 'eof') throw new CodeFehler('Eine schließende Klammer „}“ fehlt', Math.max(kopf, ...prog.fns.filter(f => f.cls === name).map(f => f.line)));
        const m = mods();
        if ((is('public') || is('private') || is('protected')) && isAt(1, ':')) { p += 2; continue; }
        if (eat('~')) { ident(); params(); if (is('{')) prog.fns.push({ cls: name, name: '~' + name, params: [], body: block(), line: cur().line }); else need(';'); continue; }
        if (is(name) && isAt(1, '(')) { const line = cur().line; p++; const ps = params(); if (is('{')) prog.fns.push({ cls: name, name, params: ps, body: block(), line }); else need(';'); continue; }
        if (!isTypeName(0)) throw new CodeFehler(`Unbekannter Typ „${cur().v}“`, cur().line);
        const line = cur().line, b = base(), save = p, ptr = stars(b); eat('&'); const n = ident();
        if (is('(')) { const ps = params(); if (is('{')) prog.fns.push({ cls: m.includes('static') ? null : name, name: n, params: ps, body: block(), line, ret: { base: b, ptr } }); else need(';'); continue; }
        p = save; c.fields.push(...declarators(b, line)); need(';');
      }
      need('}'); if (J) eat(';'); else need(';');
    }
    function top() {
      if (J && eat('import')) { while (!eat(';')) { if (cur().k === 'eof') need(';'); p++; } return; }
      mods(); const line = cur().line;
      if (eat('using')) { while (!eat(';')) p++; return; }
      if (eat('typedef')) { const b = base(); const n = ident(); need(';'); prog.typedefs[n] = b; return; }
      if (is('class') || is('struct')) return classDef();
      if (cur().k === 'id' && isAt(1, '::')) {                         // Konstruktor / Destruktor
        const cls = ident(); p++; const d = !!eat('~'); const n = ident(); const ps = params();
        prog.fns.push({ cls, name: (d ? '~' : '') + n, params: ps, body: block(), line }); return;
      }
      if (!isTypeName(0)) throw new CodeFehler(`Hier wird ein Typ oder eine Funktion erwartet, gefunden: „${cur().v}“`, line);
      const b = base(), save = p, ptr = stars(b); eat('&'); let n = ident(), cls = null;
      if (eat('::')) { cls = n; n = ident(); }
      if (is('(')) {
        const ps = params(); if (eat(';')) return;
        if (!is('{')) need('{');
        prog.fns.push({ cls, name: n, params: ps, body: block(), line, ret: { base: b, ptr } }); return;
      }
      p = save; prog.globals.push(...declarators(b, line)); need(';');
    }
    function block() { const line = need('{').line, body = []; while (!is('}')) { if (cur().k === 'eof') throw new CodeFehler('Eine schließende Klammer „}“ fehlt', line); body.push(stmt()); } p++; return { k: 'block', body, line }; }
    const span = (n, s) => { n.s = s.s; n.e = T[p - 1].e; n.line = s.line; return n; };
    function stmt() {
      const s = cur();
      if (is('{')) return block();
      if (eat(';')) return { k: 'empty', line: s.line };
      if (eat('if')) { need('('); const c0 = cur(), c = span({ x: expr() }, c0); need(')'); const a = stmt(); const b = eat('else') ? stmt() : null; return { k: 'if', c, a, b, line: s.line }; }
      if (s.v === 'else') throw new CodeFehler('„else“ ohne passendes „if“ (fehlen Klammern { } um den if-Teil?)', s.line);
      if (eat('while')) { need('('); const c0 = cur(), c = span({ x: expr() }, c0); need(')'); return { k: 'while', c, a: stmt(), line: s.line }; }
      if (eat('do')) { const a = stmt(); need('while'); need('('); const c0 = cur(), c = span({ x: expr() }, c0); need(')'); need(';'); return { k: 'do', c, a, line: s.line }; }
      if (eat('for')) {
        need('(');
        if (J) { const p0 = p; mods(); if (isTypeName(0)) { const b = base(), ptr = stars(b); if (cur().k === 'id' && isAt(1, ':')) { const name = ident(); p++; const x = expr(); need(')'); return { k: 'each', name, t: { base: b, ptr }, x, a: stmt(), line: s.line }; } } p = p0; }
        let i = null, c = null, u = null; const s0 = cur();
        if (!is(';')) i = isTypeName(0) ? decl() : { k: 'expr', x: comma() };
        if (i) span(i, s0); need(';');
        const c0 = cur(); if (!is(';')) c = span({ x: expr() }, c0); need(';');
        const u0 = cur(); if (!is(')')) u = span({ x: comma() }, u0); need(')');
        return { k: 'for', i, c, u, a: stmt(), line: s.line };
      }
      if (eat('return')) { const x = is(';') ? null : expr(); need(';'); return span({ k: 'return', x }, s); }
      if (J && eat('throw')) { const x = expr(); need(';'); return span({ k: 'throw', x }, s); }
      if (is(J ? 'final' : 'const')) mods();
      if (is('break') || is('continue')) { p++; need(';'); return span({ k: s.v }, s); }
      if (eat('delete')) { let arr = false; if (eat('[')) { need(']'); arr = true; } const x = expr(); need(';'); return span({ k: 'delete', x, arr }, s); }
      if (isTypeName(0) && !isAt(1, '.') && !isAt(1, '(')) { const d = decl(); need(';'); return span(d, s); }
      const x = comma(); need(';'); return span({ k: 'expr', x }, s);
    }
    const decl = () => { const line = cur().line, b = base(); return { k: 'decl', ds: declarators(b, line), line }; };
    const comma = () => { let x = expr(); while (is(',')) { p++; x = { k: 'comma', a: x, b: expr() }; } return x; };
    const args = () => { need('('); const a = []; while (!is(')')) { a.push(assign()); if (!eat(',')) break; } need(')'); return a; };
    const expr = () => assign();
    function assign() {
      const l = ternary(), t = cur();
      if (t.k === 'op' && ['=', '+=', '-=', '*=', '/=', '%='].includes(t.v)) { p++; return { k: 'assign', op: t.v, l, r: assign(), line: t.line }; }
      return l;
    }
    function ternary() { const c = bin(0); if (eat('?')) { const a = assign(); need(':'); return { k: 'cond', c, a, b: assign() }; } return c; }
    const PREC = [['||'], ['&&'], ['==', '!='], ['<', '>', '<=', '>='], ['<<'], ['+', '-'], ['*', '/', '%']];
    function bin(l) {
      if (l === PREC.length) return unary();
      let a = bin(l + 1);
      while (cur().k === 'op' && PREC[l].includes(cur().v)) { const t = T[p++]; a = { k: 'bin', op: t.v, a, b: bin(l + 1), line: t.line }; }
      return a;
    }
    function unary() {
      const t = cur();
      if (J && (is('*') || is('&'))) zeiger();
      if (t.k === 'op' && ['!', '-', '+', '++', '--', '*', '&'].includes(t.v)) { p++; return { k: 'un', op: t.v, a: unary(), line: t.line }; }
      if (is('(') && isTypeName(1) && KW.includes(at(1).v) && isAt(2, ')')) { p++; const b = base(); p++; return { k: 'cast', b, a: unary(), line: t.line }; }
      if (eat('new')) {
        const b = base(), ptr = J ? 0 : stars();
        if (J) {
          const kl = prog.classes[b] ? 1 : 0;
          if (is('[') && isAt(1, ']')) { const d = dims(); return { k: 'newarr', b, ptr: d - 1 + kl, list: klammer(), line: t.line }; }
          if (is('[')) { const ns = []; while (is('[') && !isAt(1, ']')) { p++; ns.push(expr()); need(']'); } return { k: 'newarr', b, ptr: ns.length - 1 + dims() + kl, ns, line: t.line }; }
          if (!is('(')) throw new CodeFehler(`In Java gehören Klammern dazu: new ${b}()`, t.line);
        }
        if (eat('[')) {
          const n = expr(); need(']');
          if (is('[')) throw new CodeFehler(`In C++ legt man erst die Zeilen an: ${b} **a = new ${b}*[m]; und dann in einer Schleife a[i] = new ${b}[n];`, t.line);
          let nullen = false; if (is('(') && isAt(1, ')') || is('{') && isAt(1, '}')) { p += 2; nullen = true; }      // new int[n]() füllt mit 0
          return { k: 'newarr', b, ptr, ns: [n], nullen, line: t.line };
        }
        return { k: 'new', b, args: is('(') ? args() : [], line: t.line };
      }
      return postfix();
    }
    function postfix() {
      let x = primary();
      for (;;) {
        const t = cur();
        if (eat('[')) { const i = expr(); need(']'); x = { k: 'index', a: x, i, line: t.line }; }
        else if (is('->') || is('.')) { p++; const n = ident(); x = is('(') ? { k: 'call', obj: x, op: t.v, name: n, args: args(), line: t.line } : { k: 'field', a: x, op: t.v, name: n, line: t.line }; }
        else if (is('++') || is('--')) { p++; x = { k: 'post', op: t.v, a: x, line: t.line }; }
        else return x;
      }
    }
    function primary() {
      const t = cur();
      if (t.k === 'num' || t.k === 'chr') { p++; return { k: 'lit', v: t.v, chr: t.k === 'chr' }; }
      if (t.k === 'str') { p++; return { k: 'lit', v: t.v }; }
      if (eat('(')) { const x = comma(); need(')'); return x; }
      if (t.k !== 'id') throw new CodeFehler(`Ausdruck erwartet, gefunden: „${t.v}“`, t.line);
      if (KW.includes(t.v)) {
        if (J) throw new CodeFehler(/^(Min|Max)Value$/.test(at(2).v) ? 'In Java schreibt man Integer.MIN_VALUE oder Integer.MAX_VALUE' : `„${t.v}“ steht hier an einer falschen Stelle`, t.line);
        if (isAt(1, '.') && /^(Min|Max)Value$/.test(at(2).v)) { const v = at(2).v; p += 3; return { k: 'lit', v: v === 'MinValue' ? -2147483648 : 2147483647 }; }
        throw new CodeFehler(`„${t.v}“ steht hier an einer falschen Stelle`, t.line);
      }
      p++;
      if (t.v === 'true' || t.v === 'false') return { k: 'lit', v: t.v === 'true' };
      if (t.v === 'NULL' || t.v === 'nullptr' || (J && t.v === 'null')) return { k: 'lit', v: null };
      if (t.v === 'this') return { k: 'this', line: t.line };
      if (is('(')) return { k: 'call', name: t.v, args: args(), line: t.line };
      return { k: 'var', name: t.v, line: t.line };
    }
    while (cur().k !== 'eof') top();
    if (J) prog.fns.forEach(f => { if (f.ret && (f.ret.base !== 'void' || f.ret.ptr) && !ends(f.body)) throw new CodeFehler(`Java verlangt, dass ${f.name} auf jedem Weg etwas zurückgibt. Hier fehlt ein return.`, f.line); });
    return prog;
  }

  // Endet diese Anweisung sicher mit return oder throw? (Regel von Java)
  function ends(n) {
    const immer = n.c && n.c.x.k === 'lit' && n.c.x.v === true;
    switch (n.k) {
      case 'return': case 'throw': return true;
      case 'block': return n.body.some(ends);
      case 'if': return !!n.b && ends(n.a) && ends(n.b);
      case 'while': return immer && !hatBreak(n.a);
      case 'do': return (immer || ends(n.a)) && !hatBreak(n.a);
      case 'for': return (immer || !n.c) && !hatBreak(n.a);
    }
    return false;
  }
  const hatBreak = n => n.k === 'break' || (n.k === 'block' && n.body.some(hatBreak)) || (n.k === 'if' && (hatBreak(n.a) || (!!n.b && hatBreak(n.b))));

  const CONST = { MIN_INT: -2147483648, INT_MIN: -2147483648, MAX_INT: 2147483647, INT_MAX: 2147483647 };
  const BRK = { b: 1 }, CNT = { c: 1 };
  class Ret { constructor(v) { this.v = v; } }

  /* run(src, opt): führt main() aus.  opt.trace: Schritte mitschreiben, opt.quiet: Funktionen ohne Schritte,
     opt.notes: Erklärtexte je Zeile, opt.hilfs: Hilfsfelder, deren Vergleiche nicht zählen, opt.hide: ab dieser Zeile keine Schritte (Treiber-Code),
     opt.spur: Ablaufspur mitschreiben (Zeile, Entscheidung, gelesene und geschriebene Werte je Schritt), damit sich zwei Fassungen Schritt für Schritt vergleichen lassen.
     Zurück kommen auch stat (Rechenschritte, Lese- und Schreibzugriffe auf Felder, Rekursion) und gekuerzt (die Aufzeichnung war nach maxSteps zu Ende) */
  function run(src, opt = {}) {
    const J = opt.lang === 'java', prog = parse(src, J), steps = [], quiet = new Set(opt.quiet || []);
    const maxOps = opt.maxOps || 400000, maxSteps = opt.maxSteps || 4000;
    let gekuerzt = false; const spur = opt.spur ? [] : null, stat = { ops: 0, lesen: 0, schreiben: 0, rek: false, vgl: 0, knoten: 0, rufe: {}, frei: 0, paare: '' }, spFeld = new Map(); let vglBasis = 0, spZu = 0, spW = [], spR = new Set(), zellen = 0;
    let acc = [], wr = [], ops = 0, ids = 0, jetzt = 1, out = '', mute = 0, counter = { vergleiche: 0 };
    const frames = [];
    const fail = (m, l) => { throw new CodeFehler(m, l); };
    const F = () => frames[frames.length - 1];
    /* C++: Zeiger brauchen ->, Objekte den Punkt. Typ eines Ausdrucks ohne ihn auszuführen, undefined = unbekannt */
    const styp = x => {
      switch (x.k) {
        case 'var': { const c = lookup(x.name); return c && c.t; }
        case 'this': return F().self && { base: F().self.cls, ptr: 1 };
        case 'new': return { base: x.b, ptr: 1 };
        case 'index': { const t = styp(x.a); return t && t.ptr ? { base: t.base, ptr: t.ptr - 1 } : undefined; }
        case 'field': { const t = styp(x.a), c = t && prog.classes[t.base], d = c && c.fields.find(q => q.name === x.name); return d && d.t; }
        case 'call': { if (!x.obj && prog.classes[x.name]) return { base: x.name, ptr: 0 }; const t = x.obj ? styp(x.obj) : F().self && { base: F().self.cls }, f = findFn(x.name, x.args.length, t && t.base); return f && f.ret; }
        case 'assign': return styp(x.l);
        case 'cond': return styp(x.a) || styp(x.b);
        case 'un': { if (x.op !== '*' && x.op !== '&') return undefined; const t = styp(x.a); return t && { base: t.base, ptr: t.ptr + (x.op === '*' ? -1 : 1) }; }
      }
    };
    const pfeil = (x, a) => {
      if (J || x.gut) return; const t = styp(a); if (!t || !prog.classes[t.base]) return; const n = a.k === 'var' ? a.name : a.k === 'this' ? 'this' : 'Das';
      if (t.ptr === 1 && x.op === '.') fail(`${n === 'Das' ? 'Das' : `„${n}“`} ist ein Zeiger: In C++ gehört hier ->${x.name} hin, nicht .${x.name}`, x.line);
      if (t.ptr === 0 && x.op === '->') fail(`${n === 'Das' ? 'Das' : `„${n}“`} ist kein Zeiger, sondern ein Objekt: Hier gehört .${x.name} hin, nicht ->${x.name}`, x.line);
      x.gut = true;
    };
    // Java wandelt nicht stillschweigend um; ein Cast darf es (cast = true)
    const typname = v => typeof v === 'boolean' ? 'boolean' : v instanceof Dbl ? 'double' : typeof v === 'number' ? 'int' : typeof v === 'string' ? 'String' : v === null ? 'null' : v && v.arr ? jt({ base: v.t.base, ptr: v.t.ptr + 1 }) : 'ein Objekt';
    const JT = { bool: 'boolean' };
    const jt = t => (JT[t.base] || t.base) + '[]'.repeat(t.ptr - (prog.classes[t.base] ? 1 : 0));
    const passt = (t, v) => t.ptr ? v === null || !!v.arr && v.t.base === t.base && v.t.ptr + 1 === t.ptr || !!v.f && v.cls === t.base && t.ptr === 1 : t.base === 'int' || t.base === 'char' ? typeof v === 'number' : t.base === 'double' ? typeof v === 'number' || v instanceof Dbl : t.base === 'bool' ? typeof v === 'boolean' : t.base === 'String' ? typeof v === 'string' || v === null : true;
    const conv = (t, v, cast) => {
      if (J && v !== undefined && !cast && !passt(t, v)) fail(`Der Typ passt nicht: erwartet ${jt(t)}, bekommen ${typname(v)}${t.base === 'int' && v instanceof Dbl ? '. In Java brauchst du dafür einen Cast: (int)' : ''}`, jetzt);
      if (!J && t.ptr && typeof v === 'number' && v !== 0) fail(`Der Typ passt nicht: Hier wird ein Zeiger erwartet, bekommen ${v}`, jetzt);
      if (!J && t.ptr && v === 0) return null;       // C++: 0 ist auch der Nullzeiger
      if (v === undefined || t.ptr) return v;
      if (!J && (t.base === 'int' || t.base === 'char' || t.base === 'double') && (v === null || typeof v === 'object' && !(v instanceof Dbl))) fail(`Der Typ passt nicht: erwartet ${t.base}, bekommen ${v === null ? 'NULL (ein Zeiger)' : v.arr ? 'ein Feld' : 'ein Objekt'}`, jetzt);
      if (t.base === 'int' || t.base === 'char') return typeof v === 'string' ? v : Math.trunc(num(v)) | 0;
      if (t.base === 'double') return v instanceof Dbl ? v : new Dbl(num(v));
      if (t.base === 'bool') return v === null ? false : !!num(v);
      return v;
    };
    /* Marken: Jeder Wert einer Startliste merkt sich seinen Platz. Bei reinen Kopien (a[i+1] = a[i], key = a[j], swap) wandert die Marke mit.
       So lässt sich bei gleichen Werten sagen, welcher welcher ist, und damit, ob das Verfahren stabil war. */
    let marke, ausFeld;       // ausFeld: Der letzte Wert ist die reine Kopie eines Feldelements, auch über Hilfsvariablen
    // Schlüssel eines Werts für die Ablaufspur: Objekte und Felder nach ihrer Nummer, Kommazahlen getrennt von ganzen Zahlen
    const spKey = v => v === undefined ? '?' : v === null ? 'NULL' : v instanceof Dbl ? v.v + 'd' : typeof v === 'object' ? '#' + v.id : String(v);
    let basis = 0; const nrName = nr => nr > basis ? 'r' + (nr - basis) : nr;      // in Hilfsfunktionen relativ, damit die Reihenfolge zweier Aufrufe egal ist
    const cell = (t, v, n) => ({ t, n, nr: ++zellen, v: conv(t, v), get() { marke = this.m; ausFeld = this.vf; return this.v; }, set(x, m, vf) { this.v = conv(this.t, x); this.m = m; this.vf = vf; if (spur) spW.push(`${this.n || ''}\u0002${nrName(this.nr)}\u0002${spKey(this.v)}`); } });
    const elem = (arr, i, line, name) => {
      if (arr === null) fail(J ? 'Zugriff auf ein Feld, aber die Referenz ist null (NullPointerException)' : 'Zugriff auf ein Feld, aber der Zeiger ist NULL', line);
      if (arr === undefined) fail('Dieses Feld wurde noch nicht angelegt', line);
      if (!arr.arr) fail('Das ist kein Feld, [ ] geht hier nicht', line);
      if (arr.freed) fail('Dieses Feld wurde schon mit delete freigegeben', line);
      i = num(i);
      if (i === undefined) fail('Der Index hat noch keinen Wert', line);
      if (i < 0 || i >= arr.arr.length) fail(`Index ${i} liegt außerhalb des Feldes (erlaubt: 0 bis ${arr.arr.length - 1})${J ? ' (ArrayIndexOutOfBoundsException)' : ''}`, line);
      return { t: arr.t, arr, i, get: () => { stat.lesen++; if (spur) { if (name && !spFeld.has(arr.id)) spFeld.set(arr.id, name); spR.add(arr.id + '\u0002' + i); } acc.push([arr.id, i]); marke = arr.m && arr.m[i]; ausFeld = !(name && opt.hilfs && opt.hilfs.includes(name)); return arr.arr[i]; }, set: (v, m) => { wr.push([arr.id, i]); arr.arr[i] = conv(arr.t, v); stat.schreiben++; if (spur) { if (name && !spFeld.has(arr.id)) spFeld.set(arr.id, name); spW.push(`\u0003${arr.id}\u0002${i}\u0002${spKey(arr.arr[i])}`); } if (m !== undefined || arr.m) (arr.m || (arr.m = []))[i] = m; } };
    };
    const lookup = n => {
      const f = F();
      for (let i = f.scopes.length - 1; i >= 0; i--) if (f.scopes[i].has(n)) return f.scopes[i].get(n);
      if (f.self && f.self.f[n]) return f.self.f[n];
      return globals.get(n);
    };
    const declare = (n, c, line) => { const s = F().scopes[F().scopes.length - 1]; if (s.has(n) || (J && F().scopes.some(q => q.has(n)))) fail(`„${n}“ wurde ${J ? 'hier' : 'in diesem Block'} schon deklariert`, line); s.set(n, c); };
    const globals = new Map();

    const leer = t => !J ? undefined : t.ptr || t.base === 'String' ? null : t.base === 'double' ? new Dbl(0) : t.base === 'bool' ? false : 0;   // Java belegt Felder und Attribute vor
    function newObj(cls, argv, line) {
      const c = prog.classes[cls]; if (!c) fail(`Klasse „${cls}“ gibt es nicht`, line);
      const o = { cls, id: ++ids, f: {} };
      c.fields.forEach(d => { let v = leer(d.t); if (J && d.init) v = val(d.init); else if (J && d.list) v = liste({ base: d.t.base, ptr: d.t.ptr - 1 }, d.list, line); o.f[d.name] = cell(d.t, v, d.name); });
      const k = prog.fns.find(f => f.cls === cls && f.name === cls && f.params.length === argv.length);
      if (k) call(k, argv, o, line);
      else if (J && (argv.length || prog.fns.some(f => f.cls === cls && f.name === cls))) fail(`${cls} hat keinen Konstruktor mit ${argv.length} Argument(en)`, line);
      return o;
    }
    const newArr = (t, n, line) => { n = num(n); if (!(n >= 0)) fail('Die Feldgröße muss eine Zahl ≥ 0 sein', line); if (n > 100000) fail('Das Feld ist zu groß', line); if (spur) spW.push(`\u0003${ids + 1}\u0002Größe\u0002${n}`); return { arr: new Array(n).fill(leer(t)), t, id: ++ids }; };
    const liste = (t, xs, line) => {
      const v = newArr(t, xs.length, line);
      xs.forEach((e, i) => {
        if (e.k === 'liste' && !t.ptr) fail('Hier ist eine geschweifte Klammer zu viel', e.line);
        elem(v, i, line).set(e.k === 'liste' ? liste({ base: t.base, ptr: t.ptr - 1 }, e.xs, e.line) : val(e), i);
      });
      return v;
    };
    // Java: new int[m][n] legt m Zeilen mit je n Werten an
    const neu = (t, ns, line, nullen) => {
      const v = newArr(t, ns[0], line); if (nullen) v.arr.fill(t.ptr ? null : t.base === 'double' ? new Dbl(0) : 0);
      if (ns.length > 1) v.arr.forEach((_, i) => v.arr[i] = neu({ base: t.base, ptr: t.ptr - 1 }, ns.slice(1), line));
      return v;
    };
    // C++: int a[3][4] = {{…}, …}. Was in der Liste fehlt, ist 0. Ohne Liste haben die Werte noch keinen Inhalt.
    const fest = (t, ns, xs, line) => {
      const n = ns[0] === null ? (xs || []).length : ns[0], v = newArr(t, n, line);
      if (xs && xs.length > n) fail(`In der Liste stehen ${xs.length} Werte, das Feld hat aber nur ${n} Plätze`, line);
      if (ns.length > 1) { v.fest = true; for (let i = 0; i < n; i++) { const e = xs && xs[i]; if (e && e.k !== 'liste') fail('Jede Zeile braucht eigene geschweifte Klammern', line); v.arr[i] = fest({ base: t.base, ptr: t.ptr - 1 }, ns.slice(1), xs ? (e ? e.xs : []) : null, line); } return v; }
      if (xs) { v.arr.fill(t.ptr ? null : t.base === 'double' ? new Dbl(0) : t.base === 'bool' ? false : 0); xs.forEach((e, i) => { if (e.k === 'liste') fail('Hier ist eine geschweifte Klammer zu viel', line); elem(v, i, line).set(val(e), i); }); }
      return v;
    };

    /* ---------- Schritte mitschreiben ---------- */
    const show = (v, t) => v === undefined ? '?' : v === null ? (J ? 'null' : 'NULL') : v instanceof Dbl ? String(Math.round(v.v * 1000) / 1000) : v === true ? 'true' : v === false ? 'false' :
      typeof v === 'object' ? (v.freed ? 'gelöscht' : v.f && v.f.val ? '→ ' + show(v.f.val.v) : v.f && v.f.u ? `(${v.f.u.v},${v.f.v.v})` : '→') : t && t.base === 'char' && !t.ptr ? (typeof v === 'string' ? v : String.fromCharCode(v)) :
        v === -2147483648 ? 'MIN' : v === 2147483647 ? 'MAX' : String(v);
    const snapNode = (o, d) => !o || d > 40 ? null : { id: o.id, v: o.f.val ? show(o.f.val.v) : '?', h: o.f.height ? o.f.height.v : undefined, gone: !!o.freed, l: o.f.left ? snapNode(o.f.left.v, d + 1) : null, r: o.f.right ? snapNode(o.f.right.v, d + 1) : null };
    const feld = (n, v, member) => {
      const o = { name: n, id: v.id, member, char: v.t.base === 'char', a: v.arr.map(x => show(x, v.t)) };
      if (v.m) o.m = v.arr.map((_, i) => v.m[i]);
      if (v.arr.some(x => x && x.arr)) { o.rows = v.arr.map(x => x && x.arr ? x.arr.map(y => show(y, x.t)) : []); o.rid = v.arr.map(x => x && x.id); }     // Matrix
      if (v.freed) o.weg = true;
      return o;
    };
    function snap() {
      const f = F(), vars = [], arrays = [], ptrs = [], objs = {};
      const add = (n, c, member) => {
        const v = c.get();
        if (v && v.arr) { if (!arrays.some(a => a.id === v.id)) arrays.push(feld(n, v, member)); return; }
        if (v && v.f && (J ? !v.f.val : !c.t.ptr)) { const o = objs[n] = {}; Object.entries(v.f).forEach(([k, q]) => { const w = q.get(); o[k] = w && w.arr ? w.arr.map(x => show(x, w.t)) : show(w, q.t); }); return; }
        if (v && v.f) ptrs.push([n, v.id]);
        vars.push({ n, v: show(v, c.t), member });
      };
      f.scopes.forEach(s => s.forEach((c, n) => add(n, c)));
      let tree = null, list = null, lose = [];
      const self = f.self || (opt.watch && watchObj());
      if (self) {
        Object.entries(self.f).forEach(([n, c]) => add(n, c, true));
        if (self.f.root) tree = { root: snapNode(self.f.root.v, 0) };
        if (J && self.f.root) {                            // Teilbäume, die erst mit dem return eingehängt werden
          const drin = new Set(), sammle = (n, z) => { if (n && !z.has(n.id)) { z.add(n.id); sammle(n.l, z); sammle(n.r, z); } }; sammle(tree.root, drin);
          const k = new Map(); frames.forEach(q => q.scopes.forEach(m => m.forEach(c => { const v = c.get(); if (v && v.f && v.f.val && !drin.has(v.id)) k.set(v.id, v); })));
          const T = [...k.values()].map(v => { const z = new Set(), n = snapNode(v, 0); sammle(n, z); return { n, z }; });
          lose = T.filter(a => !T.some(b => b !== a && b.z.has(a.n.id))).map(a => a.n);
        }
        if (self.f.head) { list = []; let e = self.f.head.v; while (e && list.length < 40) { list.push({ id: e.id, v: show(e.f.val.v), gone: !!e.freed }); e = e.f.next.v; } }
      }
      return { vars, arrays, ptrs, tree, list, lose, objs, stack: frames.filter(x => x.fn.name !== 'main').map(x => x.label), depth: frames.length, kette: frames.filter(x => x.fn.name !== 'main').map(x => ({ label: x.label, von: x.von, fz: x.fn.line })) };
    }
    const watchObj = () => {
      if (J) { for (const c of frames[0].scopes[0].values()) { const v = c.get(); if (v && v.f && !v.f.val) return v; } return null; }
      for (const f of frames) for (const s of f.scopes) for (const c of s.values()) { const v = c.get(); if (v && v.f && !c.t.ptr) return v; } return null; };
    // letzte Anweisung einer Zeile? Nur dort passt die Erklärung zum erreichten Zustand
    // Als Anweisung zählt nur, was etwas bewirkt: Zuweisung, Aufruf, ++, --, Ausgabe. „p+++1;“ rechnet und wirft das Ergebnis weg
    const wirkt = x => x.k === 'assign' || x.k === 'call' || x.k === 'post' || x.k === 'new' || x.k === 'un' && (x.op === '++' || x.op === '--') || x.k === 'comma' && wirkt(x.a) && wirkt(x.b) || !J && x.k === 'bin' && x.op === '<<';
    const nurWirkung = (x, l) => { if (!wirkt(x)) fail('Diese Anweisung bewirkt nichts: Das Ergebnis der Rechnung wird nirgends gespeichert', l); };
    const lastOf = n => n.e !== undefined && !/[\w]/.test(src.slice(n.e, (src.indexOf('\n', n.e) + 1 || src.length + 1) - 1).replace(/\/\/.*/, ''));
    const note = (line, res, last, ende) => {
      let t = opt.notes && (opt.notes[line] || res !== undefined && ende && opt.notes[src.slice(0, ende).split('\n').length]); if (!t) return '';
      if (t.includes('|') ? res === undefined : (res !== undefined || !last)) return '';
      const [a, b] = t.split('|'); t = res === false ? (b || '') : a;
      return t.trim().replace(/\{([^}]+)\}/g, (_, x) => { try { mute++; const e = exprOf(x); const v = ev(e); mute--; return show(v, e.k === 'index' ? lv(e).t : (e.k === 'var' && lookup(e.name) || {}).t); } catch (_e) { mute--; return '?'; } });
    };
    // paare: welche zwei Werte der Reihe nach verglichen wurden, egal welcher links stand. Daran erkennt man das Verfahren
    const zaehle = (a, b, nurStat) => { if (!nurStat) counter.vergleiche++; stat.vgl++; const p = spKey(a), q = spKey(b); if (stat.paare.length < 60000) stat.paare += (p < q ? p + ':' + q : q + ':' + p) + ' '; };
    const wert = x => x.k === 'index' && !(opt.hilfs && x.a.k === 'var' && opt.hilfs.includes(x.a.name));      // gezählt werden Vergleiche mit Werten der Eingabe, nicht mit Hilfsfeldern
    const cacheX = {};
    const exprOf = s => cacheX[s] || (cacheX[s] = parse((J ? 'int' : 'void') + ' x(){return ' + s + ';}', J).fns[0].body.body[0].x);
    function rec(node, kind, res, rv) {
      if (node.line) jetzt = node.line;
      if (++ops > maxOps) fail('Zu viele Schritte. Vermutlich eine Endlosschleife: Wird die Schleifenvariable verändert?', node.line || jetzt);
      if (spur && !spZu) { spur.push({ line: node.line, kind, res, W: spW.sort(), R: [...spR].sort(), cmp: stat.vgl - vglBasis, aus: out.length, rv }); spW = []; spR = new Set(); }
      if (!opt.trace || mute || (opt.hide && node.line >= opt.hide)) return;
      if (steps.length >= maxSteps) { gekuerzt = true; return; }
      const zugriff = acc, geschrieben = wr; acc = []; wr = [];
      steps.push({ acc: zugriff, wr: geschrieben, rv, line: node.line, src: node.s !== undefined ? src.slice(node.s, node.e).replace(/\s+/g, ' ') : '', kind, res, note: kind === 'init' || kind === 'call' ? '' : note(node.line, res, lastOf(node), node.e), last: lastOf(node), out, cmp: counter.vergleiche, ...snap() }); acc = [];
    }

    /* ---------- Funktionen ---------- */
    function findFn(name, n, cls) {
      return cls && prog.fns.find(f => f.cls === cls && f.name === name && f.params.length === n) || prog.fns.find(f => !f.cls && f.name === name && f.params.length === n);
    }
    function call(fn, argv, self, line, her = []) {
      if (frames.length > 300) fail(`Zu viele verschachtelte Aufrufe von ${(() => { const z = {}; frames.forEach(f => z[f.fn.name] = (z[f.fn.name] || 0) + 1); return Object.keys(z).sort((a, b) => z[b] - z[a])[0]; })()}. Fehlt die Abbruchbedingung der Rekursion?`, line);
      const scope = new Map();
      fn.params.forEach((q, i) => {
        const a = argv[i], v = a && a.get ? a.get() : a;
        if (!J && v && v.arr && q.t.ptr > 1 && !!v.fest !== !!q.fest) fail(v.fest ? `Eine feste Matrix wie int a[3][4] passt in C++ nicht zu int **${q.name}. Entweder int ${q.name}[][4] als Parameter oder ein Feld aus Zeigern auf die Zeilen.` : `„${q.name}“ ist hier ein Feld aus Zeigern (int **). Schreib den Parameter als int **${q.name}.`, line);
        const c = q.ref ? a : cell(q.t, v, q.name); if (!q.ref && her[i]) [c.m, c.vf] = her[i]; scope.set(q.name, c);
      });
      // swap zählt als ein Schritt: swap(x, y) und swap(y, x) tauschen dasselbe, nur das Ergebnis im Feld kommt in die Spur
      const tausch = spur && fn.name === 'swap' && !spZu, vorW = spW; if (tausch) { spZu++; spW = []; }
      else if (spur && !spZu) spW.push(`\u0004${fn.name}\u0002${fn.params.map(q => { const c = scope.get(q.name); return q.name + '\u0005' + spKey(c.v === undefined && c.get ? c.get() : c.v); }).join('\u0006')}`);
      stat.rufe[fn.name] = (stat.rufe[fn.name] || 0) + 1;
      if (!stat.rek && fn.line > (opt.ab || 0) && frames.some(f => f.fn === fn)) stat.rek = true;
      const hilf = spur && !tausch && !spZu && quiet.has(fn.name), n0 = hilf && spur.length, merk = [basis, vglBasis], hW = hilf && [spW.slice(0, -1), spW[spW.length - 1]]; if (hilf) { spW = []; basis = zellen - fn.params.filter(q => !q.ref).length; vglBasis = stat.vgl; }
      const lab = fn.params.map((q, i) => { const c = scope.get(q.name), v = c.get(); return v && v.arr ? null : q.name + '=' + show(v, c.t); }).filter(Boolean).join(', ');
      const q = quiet.has(fn.name), von = line && !(opt.hide && line >= opt.hide) ? line : 0, label = `${fn.name}(${lab})`;
      // Der Absprung als eigener Schritt: noch in der alten Funktion, auf der Zeile mit dem Aufruf
      if (von && !q && opt.trace && !mute && steps.length < maxSteps) steps.push({ acc: [], wr: [], line, src: '', kind: 'ruf', ziel: label, note: '', last: false, out, cmp: counter.vergleiche, ...snap() });
      frames.push({ fn, self, scopes: [scope], label, von });
      if (q) mute++;
      rec({ line: fn.line }, 'call');
      const r = block(fn.body.body, false);
      if (q) mute--;
      frames.pop(); if (line) jetzt = line;
      if (hilf) { const T = spur.splice(n0).map(x => [x.line, x.kind, x.res, x.W.join('\u0007'), x.R.join('\u0007'), x.cmp, x.rv].join('\u0008')); [basis, vglBasis] = merk; spW = [...hW[0], hW[1] + '\u0002' + T.join('\u000e') + '\u000e' + spW.sort().join('\u0007')]; }
      if (tausch) { const letzte = new Map(); spW.filter(w => w[0] === '\u0003').forEach(w => letzte.set(w.slice(0, w.lastIndexOf('\u0002')), w)); spZu--; spW = [...vorW, ...letzte.values()]; }
      return r instanceof Ret ? (fn.ret && r.v !== undefined ? conv(fn.ret, r.v) : r.v) : undefined;
    }
    const typ = x => { try { return x.k === 'lit' && x.chr ? { base: 'char' } : x.k === 'var' || x.k === 'index' || x.k === 'field' ? lv(x).t : x.k === 'cast' ? { base: x.b } : x.k === 'call' && x.name === 'charAt' ? { base: 'char' } : null; } catch { return null; } };
    const txt = x => { const v = val(x); return v instanceof Dbl && Number.isInteger(v.v) ? v.v + '.0' : show(v, typ(x)); };
    /* Das Wenige aus der Java-Bibliothek, das man hier braucht */
    function java(x) {
      const o = x.obj, n = x.name, k = x.args.length;
      if (!o) return;
      if (o.k === 'field' && o.a.k === 'var' && o.a.name === 'System' && o.name === 'out') {
        if (n !== 'print' && n !== 'println') fail(`System.out.${n} kennt diese Seite nicht, nur print und println`, x.line);
        out += (k ? txt(x.args[0]) : '') + (n === 'println' ? '\n' : ''); return [undefined];
      }
      if (o.k === 'var' && !lookup(o.name)) {
        if (o.name === 'Math') {
          const a = x.args.map(val), d = a.some(v => v instanceof Dbl), z = a.map(num), w = v => [d ? new Dbl(v) : v];
          if ((n === 'max' || n === 'min') && k === 2) return w(Math[n](...z));
          if (n === 'abs' && k === 1) return w(Math.abs(z[0]));
          if (['floor', 'ceil', 'log', 'sqrt'].includes(n) && k === 1) return [new Dbl(Math[n](z[0]))];
          if (n === 'pow' && k === 2) return [new Dbl(Math.pow(...z))];
          fail(`Math.${n} kennt diese Seite nicht`, x.line);
        }
        if (o.name === 'System' && n === 'arraycopy' && k === 5) { const [q, qi, z, zi, c] = x.args.map(val); const h = Array.from({ length: c }, (_, i) => elem(q, qi + i, x.line).get()); h.forEach((v, i) => elem(z, zi + i, x.line).set(v)); return [undefined]; }
        if (prog.classes[o.name]) { const f = prog.fns.find(q => !q.cls && q.name === n && q.params.length === k); if (f) return [call(f, x.args.map(val), null, x.line)]; }
        if (/^[A-Z]/.test(o.name)) fail(`„${o.name}“ kennt diese Seite nicht. Schreib den Algorithmus bitte ohne die Java-Bibliothek.`, x.line);
      }
      const s = ev(o);
      if (s && s.arr) { if (n === 'clone' && !k) return [{ arr: s.arr.slice(), t: s.t, id: ++ids }]; fail(n === 'length' ? 'Bei Feldern heißt es a.length, ohne Klammern' : `Felder haben keine Methode „${n}“`, x.line); }
      if (typeof s === 'string') {
        const a = x.args.map(val);
        if (n === 'length' && !k) return [s.length];
        if (n === 'charAt' && k === 1) { if (a[0] < 0 || a[0] >= s.length) fail(`Position ${a[0]} liegt außerhalb des Strings`, x.line); return [s.charCodeAt(a[0])]; }
        if (n === 'toCharArray' && !k) return [{ arr: [...s].map(c => c.charCodeAt(0)), t: { base: 'char', ptr: 0 }, id: ++ids }];
        if (n === 'equals' && k === 1) return [s === a[0]];
        fail(`String.${n} kennt diese Seite nicht`, x.line);
      }
    }
    function doCall(x) {
      let self = null, cls = null;
      if (J) { const r = java(x); if (r) return r[0]; }
      if (x.obj) { pfeil(x, x.obj); self = ev(x.obj); if (self === null) fail(`Aufruf ${x.name}(…) auf ${J ? 'null (NullPointerException)' : 'NULL'}`, x.line); if (!self || !self.f) fail('Vor dem Punkt steht kein Objekt', x.line); cls = self.cls; }
      else if (F().self) { self = F().self; cls = self.cls; }
      if (!x.obj && !J && prog.classes[x.name] && !(F().self && F().self.cls === x.name)) return newObj(x.name, x.args.map(ev), x.line);
      const fn = findFn(x.name, x.args.length, cls);
      if (fn) {
        const her = [], argv = fn.params.map((q, i) => { if (q.ref) return lv(x.args[i]); const v = ev(x.args[i]); her[i] = [marke, ausFeld]; if (v === undefined) fail(`Das Argument „${q.name}“ hat noch keinen Wert`, x.line); return v; });
        return call(fn, argv, fn.cls ? self : null, x.line, her);
      }
      if (!x.obj && !J) {
        if (x.name === 'swap' && x.args.length === 2) { const a = lv(x.args[0]), b = lv(x.args[1]), h = a.get(), m = marke; a.set(b.get(), marke); b.set(h, m); return undefined; }
        if ((x.name === 'max' || x.name === 'min') && x.args.length === 2) { const a = ev(x.args[0]), b = ev(x.args[1]); return (x.name === 'max') === (num(a) >= num(b)) ? a : b; }
        if (x.name === 'floor') return Math.floor(num(ev(x.args[0])));
        if (x.name === 'log') return new Dbl(Math.log(num(ev(x.args[0]))));
        if (x.name === 'abs') return Math.abs(num(ev(x.args[0])));
      }
      if (J && !x.obj && ['max', 'min', 'abs', 'floor'].includes(x.name)) fail(`In Java heißt es Math.${x.name}(…)`, x.line);
      const other = prog.fns.find(f => f.name.toLowerCase() === x.name.toLowerCase());
      fail(other ? (other.name !== x.name ? `„${x.name}“ gibt es nicht, aber „${other.name}“ (Groß-/Kleinschreibung!)` : `„${x.name}“ braucht ${other.params.length} Argument(e), nicht ${x.args.length}`) : `Funktion „${x.name}“ gibt es nicht`, x.line);
    }

    /* ---------- Ausdrücke ---------- */
    function lv(x) {
      switch (x.k) {
        case 'var': { const c = lookup(x.name); if (!c) { if (x.name in CONST) fail('Eine Konstante kann man nicht ändern', x.line); fail(`Variable „${x.name}“ ist nicht deklariert`, x.line); } return c; }
        case 'index': return elem(ev(x.a), ev(x.i), x.line, x.a.k === 'var' ? x.a.name : x.a.k === 'field' ? x.a.name : '');
        case 'field': {
          pfeil(x, x.a); const o = ev(x.a);
          if (o === null) fail(J ? `Zugriff auf .${x.name}, aber die Referenz ist null (NullPointerException)` : `Zugriff auf ->${x.name}, aber der Zeiger ist NULL`, x.line);
          if (o === undefined) fail(J ? `Zugriff auf .${x.name}, aber die Variable hat noch keinen Wert` : `Zugriff auf ->${x.name}, aber der Zeiger hat noch keinen Wert`, x.line);
          if (J && x.name === 'length') { if (o.arr) fail('Die Länge eines Feldes kann man nicht ändern', x.line); if (typeof o === 'string') fail('Bei Strings heißt es s.length() mit Klammern', x.line); }
          if (!o.f) fail(`„${x.name}“ gibt es hier nicht`, x.line);
          if (o.freed) fail('Zugriff auf ein Element, das schon mit delete gelöscht wurde', x.line);
          if (!o.f[x.name]) fail(`Die Klasse ${o.cls} hat kein Feld „${x.name}“`, x.line);
          return o.f[x.name];
        }
        case 'un': if (x.op === '++' || x.op === '--') { ev(x); return lv(x.a); } if (x.op === '*') { const a = ev(x.a); if (a && a.zs) return a.zs; if (a && a.f) return { t: { base: a.cls, ptr: 0 }, v: a, get: () => a, set: () => fail('Ein ganzes Objekt zuzuweisen kann diese Seite nicht. Schreib die Felder einzeln', x.line) }; if (a === null) fail('* auf einen Zeiger, der NULL ist', x.line); return elem(a, 0, x.line); }
      }
      fail('Links vom Gleichheitszeichen muss eine Variable oder ein Feldelement stehen', x.line);
    }
    function val(x) { const v = ev(x); if (v === undefined) fail(x.k === 'var' ? `Variable „${x.name}“ hat noch keinen Wert` : x.k === 'call' ? `„${x.name}(…)“ liefert keinen Wert. Fehlt dort ein return?` : 'Hier wird ein Wert benutzt, der noch nicht gesetzt ist', x.line); return v; }
    function arith(op, a, b, line) {
      const d = a instanceof Dbl || b instanceof Dbl, x = num(a), y = num(b);
      if (typeof x !== 'number' || typeof y !== 'number') fail(`Mit „${op}“ kann man hier nicht rechnen`, line);
      if ((op === '/' || op === '%') && y === 0 && !d) fail('Division durch 0', line);
      const r = op === '+' ? x + y : op === '-' ? x - y : op === '*' ? x * y : op === '/' ? x / y : x % y;
      return d ? new Dbl(r) : Math.trunc(r) | 0;
    }
    const KOPIE = { var: 1, index: 1, field: 1, cond: 1, cast: 1, assign: 1 };
    function ev(x) { const v = ev1(x); if (!KOPIE[x.k] && !(x.k === 'un' && x.op === '*')) { marke = undefined; ausFeld = false; } return v; }
    function ev1(x) {
      if (++ops > maxOps) fail('Zu viele Schritte. Vermutlich eine Endlosschleife: Wird die Schleifenvariable verändert?', x.line || jetzt);
      if (x.line) jetzt = x.line;
      switch (x.k) {
        case 'lit': return x.v;
        case 'var': {
          if (x.name === 'cout') return COUT; if (x.name === 'endl') return '\n';
          const c = lookup(x.name); if (c) return c.get();
          if (!J && x.name in CONST) return CONST[x.name];
          return lv(x).get();
        }
        case 'this': return F().self;
        case 'field':
          if (J && x.a.k === 'var' && x.a.name === 'Integer' && (x.name === 'MIN_VALUE' || x.name === 'MAX_VALUE')) return x.name === 'MIN_VALUE' ? -2147483648 : 2147483647;
          if (J && x.name === 'length') { const o = ev(x.a); if (o && o.arr) return o.arr.length; }
          return lv(x).get();
        case 'index': return lv(x).get();
        case 'comma': ev(x.a); return ev(x.b);
        case 'cond': return wahr(x.c) ? ev(x.a) : ev(x.b);
        case 'cast': return conv({ base: x.b, ptr: 0 }, val(x.a), true);
        case 'newarr': return x.list ? liste({ base: x.b, ptr: x.ptr }, x.list, x.line) : neu({ base: x.b, ptr: x.ptr }, x.ns.map(val), x.line, x.nullen);
        case 'new': return newObj(x.b, x.args.map(ev), x.line);
        case 'call': return doCall(x);
        case 'assign': { let r = val(x.r); const m = x.op === '=' ? marke : undefined, vf = x.op === '=' && ausFeld, l = lv(x.l); if (x.op !== '=') { if (l.get() === undefined) fail('Die Variable hat noch keinen Startwert', x.line); r = J && x.op === '+=' && typeof l.get() === 'string' ? l.get() + txt(x.r) : arith(x.op[0], l.get(), r, x.line); if (J && r instanceof Dbl && l.t.base === 'int') r = conv(l.t, r, true); } jetzt = x.line; l.set(r, m, vf); return l.get(); }
        case 'post': { const l = lv(x.a), v = l.get(); if (v === undefined) fail('Die Variable hat noch keinen Startwert', x.line); l.set(arith(x.op[0], v, 1, x.line)); return v; }
        case 'un': {
          if (x.op === '++' || x.op === '--') { const l = lv(x.a); if (l.get() === undefined) fail('Die Variable hat noch keinen Startwert', x.line); l.set(arith(x.op[0], l.get(), 1, x.line)); return l.get(); }
          if (x.op === '&') { const l = lv(x.a), t = styp(x.a) || l.t; return prog.classes[t.base] && !t.ptr ? l.get() : { zs: l, id: 'z' + (l.arr ? l.arr.id + '.' + l.i : l.nr) }; } if (x.op === '*') return lv(x).get();
          if (x.op === '!' && !J) return !wahr(x.a); const v = val(x.a); if (x.op === '!' && J) return !truth(v);
          return x.op === '-' ? (v instanceof Dbl ? new Dbl(-v.v) : -num(v)) : v;
        }
        case 'bin': {
          if (x.op === '&&') return wahr(x.a) && wahr(x.b);
          if (x.op === '||') return wahr(x.a) || wahr(x.b);
          let a = val(x.a); const fa = ausFeld; let b = val(x.b); const fb = ausFeld;
          if (!J && (x.op === '==' || x.op === '!=')) { const zg = v => v === null || typeof v === 'object' && !(v instanceof Dbl); if (a === 0 && x.a.k === 'lit' && zg(b)) a = null; else if (b === 0 && x.b.k === 'lit' && zg(a)) b = null; }
          if (!J && (x.op === '+' || x.op === '-') && (a && (a.arr || a.zs) || b && (b.arr || b.zs))) fail('Mit Zeigern zu rechnen ist gültiges C++, aber diese Seite kann das nicht. Schreib a[i] statt *(a+i)', x.line);
          if (a === COUT && x.op === '<<') { const c = x.b.k === 'var' && lookup(x.b.name); out += b === '\n' ? '\n' : typeof b === 'string' ? b : show(b, c ? c.t : null); return COUT; }
          if (x.op === '==' || x.op === '!=') { const same = (a && a.f) || a === null || b === null ? a === b : num(a) === num(b); if (J && (typeof a === 'boolean') !== (typeof b === 'boolean')) fail('In Java kann man boolean nicht mit einer Zahl vergleichen', x.line); if (!mute && (wert(x.a) || wert(x.b))) zaehle(a, b); else if (!mute && (fa || fb)) zaehle(a, b, 1); return x.op === '==' ? same : !same; }
          if (['<', '>', '<=', '>='].includes(x.op)) {
            const m = num(a), n = num(b); if (typeof m !== 'number' || typeof n !== 'number') fail(`„${x.op}“ vergleicht hier keine Zahlen`, x.line);
            if (!mute && (wert(x.a) || wert(x.b))) zaehle(m, n); else if (!mute && (fa || fb)) zaehle(m, n, 1);
            return x.op === '<' ? m < n : x.op === '>' ? m > n : x.op === '<=' ? m <= n : m >= n;
          }
          if (J && x.op === '+' && (typeof a === 'string' || typeof b === 'string')) { const z = (v, n) => typeof v === 'string' ? v : v instanceof Dbl && Number.isInteger(v.v) ? v.v + '.0' : show(v, n.k === 'var' || n.k === 'lit' || n.k === 'cast' || n.k === 'index' && n.i.k !== 'post' ? typ(n) : null); return z(a, x.a) + z(b, x.b); }
          return arith(x.op, a, b, x.line);
        }
      }
      fail('Diesen Ausdruck kennt der Interpreter nicht', x.line);
    }
    const truth = v => J && typeof v !== 'boolean' ? fail(`In Java muss hier ein boolean stehen (wahr oder falsch), nicht ${typname(v)}`, jetzt) : v === null ? false : typeof v === 'object' && !(v instanceof Dbl) ? true : !!num(v);

    // C++: while (bin[j]) ist ein Vergleich mit 0
    const wahr = x => { const v = val(x); if (!J && ausFeld && typeof v === 'number' && !mute) zaehle(v, 0, 1); return truth(v); };

    /* ---------- Anweisungen ---------- */
    function block(list, scope = true) {
      if (scope) F().scopes.push(new Map());
      try { for (const s of list) { const r = exec(s); if (r) return r; } } finally { if (scope) F().scopes.pop(); }
    }
    const test = (c, node) => { const r = wahr(c.x); rec({ ...c, line: c.line || node.line }, 'cond', r); return r; };
    function exec(n) {
      switch (n.k) {
        case 'block': return block(n.body);
        case 'empty': return;
        case 'decl':
          for (const d of n.ds) {
            if (d.ref) { if (!d.init) fail(`Eine Referenz braucht sofort ein Ziel: ${d.t.base} &${d.name} = …`, d.line); const l = lv(d.init); if (spur) spW.push(`${d.name}\u0002ref\u0002${spKey(l.get())}`); declare(d.name, l, d.line); continue; }
            let v;
            let m, vf; const t = { base: d.t.base, ptr: d.t.ptr - 1 };
            if (d.array && d.init) { v = newArr(t, d.init.v.length, d.line); v.arr = [...d.init.v].map(c => c.charCodeAt(0)); }
            else if (d.array) v = d.sizes ? fest(t, d.sizes.map(x => x && num(val(x))), d.list, d.line) : liste(t, d.list, d.line);
            else if (d.init) { if (!J && prog.classes[d.t.base] && !d.t.ptr) { const q = styp(d.init); if (q && q.ptr) fail(`Rechts steht ein Zeiger, „${d.name}“ ist aber keiner. Es fehlt der Stern: ${d.t.base} *${d.name}`, d.line); } v = val(d.init); m = marke; vf = ausFeld; }
            else if (prog.classes[d.t.base] && !d.t.ptr) v = newObj(d.t.base, (d.args || []).map(ev), d.line);
            if (!J && v && v.f && !d.t.ptr && d.init && d.init.k !== 'call') { const o = { cls: v.cls, id: ++ids, f: {} }; Object.entries(v.f).forEach(([k, q]) => { o.f[k] = cell(q.t, q.v, k); }); v = o; }       // C++: kante e = *k kopiert das Objekt
            const c = cell(d.t, v, d.name); c.m = m; c.vf = vf; if (spur) spW.push(`${d.name}\u0002${nrName(c.nr)}\u0002${spKey(c.v)}`); declare(d.name, c, d.line);
          }
          rec(n, 'stmt'); return;
        case 'expr': nurWirkung(n.x, n.line); ev(n.x); rec(n, 'stmt'); return;
        case 'delete': { const v = val(n.x); if (v) { if (v.freed) fail('Doppelt mit delete freigegeben', n.line); const d = v.f && prog.fns.find(f => f.name === '~' + v.cls); if (d) call(d, [], v, n.line); v.freed = true; stat.frei++; } rec(n, 'stmt'); return; }
        case 'return': { const v = n.x ? ev(n.x) : undefined; rec(n, 'return', undefined, n.x ? show(v) : undefined); return new Ret(v); }
        case 'throw': rec(n, 'stmt'); fail('Dein Code wirft eine Ausnahme' + (n.x.k === 'new' && n.x.args[0] ? ': ' + show(val(n.x.args[0])) : ''), n.line); break;
        case 'each': {
          const a = val(n.x); if (!a || !a.arr) fail('Nach dem Doppelpunkt muss ein Feld stehen', n.line);
          for (let i = 0; i < a.arr.length; i++) {
            F().scopes.push(new Map());
            try { stat.lesen++; if (spur) spR.add(a.id + '\u0002' + i); const c = cell(n.t, a.arr[i], n.name); c.vf = true; c.m = a.m && a.m[i]; declare(n.name, c, n.line); rec({ line: n.line }, 'init'); const r = exec1(n.a); if (r === BRK) break; if (r instanceof Ret) return r; } finally { F().scopes.pop(); }
          }
          return;
        }
        case 'break': rec(n, 'stmt'); return BRK;
        case 'continue': rec(n, 'stmt'); return CNT;
        case 'if': return test(n.c, n) ? exec1(n.a) : n.b ? exec1(n.b) : undefined;
        case 'while': while (test(n.c, n)) { const r = exec1(n.a); if (r === BRK) break; if (r instanceof Ret) return r; } return;
        case 'do': do { const r = exec1(n.a); if (r === BRK) break; if (r instanceof Ret) return r; } while (test(n.c, n)); return;
        case 'for': {
          F().scopes.push(new Map());
          try {
            if (n.i) { mute++; try { exec(n.i); } finally { mute--; } rec({ ...n.i, line: n.line }, 'init'); }
            while (n.c ? test(n.c, n) : true) { const r = exec1(n.a); if (r === BRK) break; if (r instanceof Ret) return r; if (n.u) { nurWirkung(n.u.x, n.line); ev(n.u.x); rec(n.u, 'init'); } }
          } finally { F().scopes.pop(); }
        }
      }
    }
    const exec1 = s => s.k === 'block' ? exec(s) : block([s]);

    const main = prog.fns.findLast(f => f.name === 'main' && !f.cls);
    if (!main) fail('main fehlt', 1);
    const result = {}, marken = {};
    try {
      frames.push({ fn: main, self: null, scopes: [new Map()], label: 'main' });
      prog.globals.forEach(d => globals.set(d.name, cell(d.t, d.init ? ev(d.init) : undefined)));
      for (const s of main.body.body) exec(s);
      frames[0].scopes[0].forEach((c, n) => { const v = c.get(); if (v && v.arr) { result[n] = v.arr.map(x => x && x.arr ? x.arr.map(y => show(y, x.t)) : show(x, v.t)); if (v.m) marken[n] = v.arr.map((_, i) => v.m[i]); } else if (!(v && v.f)) result[n] = show(v, c.t); });
    } catch (e) {
      if (e instanceof RangeError) e = new CodeFehler('Zu tiefe Rekursion. Fehlt die Abbruchbedingung?', 1);
      if (!(e instanceof CodeFehler)) throw e;
      return { steps, out, result, error: { msg: e.message, line: e.line }, cmp: counter.vergleiche, gekuerzt, spur, stat: { ...stat, ops } };
    }
    return { steps, out, result, marken, cmp: counter.vergleiche, gekuerzt, spur, felder: spFeld, stat: { ...stat, ops }, fns: prog.fns.map(f => f.name) };
  }
  const safeRun = (src, opt) => { try { return run(src, opt); } catch (e) { if (e instanceof CodeFehler) return { steps: [], out: '', result: {}, error: { msg: e.message, line: e.line } }; throw e; } };
  root.Cpp = { run: safeRun };
})(typeof window === 'undefined' ? globalThis : window);
