/* Gegenprobe mit echten Compilern: node tests/echt.js
   Übersetzt jede Lektion mit g++ (samt Prüfung auf Speicherfehler) und javac, führt alle Testeingaben aus
   und vergleicht mit dem Interpreter der Seite. Braucht g++ und ein JDK. */
const fs = require('fs'), os = require('os'), path = require('path'), { spawn } = require('child_process');
const { pruefe, stand, lauf } = require('./hilfe');
const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'labor-')), nur = process.argv[2] && new RegExp(process.argv[2]);
const los = (cmd, args, ms = 120000) => new Promise(ok => { let o = '', e = ''; const p = spawn(cmd, args, { cwd: dir, timeout: ms, env: { ...process.env, JAVA_TOOL_OPTIONS: '', ASAN_OPTIONS: 'detect_leaks=0' } }); p.stdout.on('data', d => o += d); p.stderr.on('data', d => e += d); p.on('error', x => ok({ code: -1, o, e: String(x) })); p.on('close', code => ok({ code, o, e })); });
const parallel = async (xs, f, n = os.cpus().length) => { const q = [...xs]; await Promise.all(Array.from({ length: n }, async () => { while (q.length) await f(q.shift()); })); };

const L = [];
ALGOS.forEach(a => L.push([a.id, a], [a.id, a.java]));
GRAPHS.forEach(g => g.cppCode && L.push([g.id, g.cppCode], [g.id, g.javaCode]));
/* Auf der Folie steht int.MinValue (C#-Schreibweise), bei Map Sort MIN_INT und MAX_INT: in echtem C++ heißt das INT_MIN und INT_MAX. Java: Klassen liegen hier in einer Hauptklasse, deshalb static.
   Nach jedem Lauf: Feld a und ergebnis ausgeben, so wie die Seite sie vergleicht */
const quelle = ([id, a], nr) => {
  const J = a.lang === 'java', T = [a.start, ...a.tests], K = `L${nr}`;
  const teile = T.map((t, i) => {
    const d = a.driver(t), r = lauf(a, t), kopf = J ? /static void main\(String\[\] args\)/ : /int main\(\)/, ende = [];
    if (!kopf.test(d)) throw new Error(id + ': Kopf von main nicht erkannt');
    if (r.result.a && !Array.isArray(r.result.a[0])) ende.push(J ? 'System.out.print("|a"); for (int x_ : a) System.out.print(" "+x_);' : 'cout<<"|a"; for (int x_ : a) cout<<" "<<x_;');
    if (r.result.ergebnis !== undefined) ende.push(J ? 'System.out.print("|e "+ergebnis);' : 'cout<<boolalpha<<"|e "<<ergebnis<<noboolalpha;');
    ende.push(J ? 'System.out.println("\\n#####");' : 'cout<<"\\n#####"<<endl;' + ' return 0;');
    return d.replace(kopf, J ? `static void lauf${i}()` : `int lauf${i}()`).replace(/\}\s*$/, ende.join(' ') + ' }');
  });
  const text = J ? `public class ${K} {\n${a.full.replace(/^(?:static )?class /gm, 'static class ')}\n${teile.join('\n')}\npublic static void main(String[] args) { ${teile.map((_, i) => `lauf${i}();`).join(' ')} }\n}\n`
    : `#include <iostream>\n#include <climits>\n#include <cstring>\n#include <cmath>\n#define MIN_INT INT_MIN\n#define MAX_INT INT_MAX\nusing namespace std;\n${a.full.replace(/\bint\.MinValue\b/g, 'INT_MIN').replace(/\bint\.MaxValue\b/g, 'INT_MAX')}\n${teile.join('\n')}\nint main() { ${teile.map((_, i) => `lauf${i}();`).join(' ')} }\n`;
  return { id, a, T, J, K, text, name: `${id} ${a.lang}` };
};
const glatt = s => String(s).replace(/\s+/g, ' ').trim();
const soll = (a, t) => { const r = lauf(a, t); if (r.error) return 'FEHLER ' + r.error.msg; return glatt(r.out + (r.result.a && !Array.isArray(r.result.a[0]) ? '|a ' + r.result.a.join(' ') : '') + (r.result.ergebnis !== undefined ? '|e ' + r.result.ergebnis : '')); };
(async () => {
  const Q = L.filter(([id]) => !nur || nur.test(id)).map(quelle), t0 = Date.now(), CP = Q.filter(q => !q.J), JA = Q.filter(q => q.J);
  Q.forEach(q => { fs.mkdirSync(path.join(dir, q.K)); fs.writeFileSync(path.join(dir, q.K, q.J ? q.K + '.java' : 'x.cpp'), q.text); });
  const vergleiche = (q, r) => {
    const o = r.o.split('#####').map(glatt);
    q.T.forEach((t, i) => { const s = soll(q.a, t); pruefe(`${q.name} Eingabe ${i} ${JSON.stringify(t).slice(0, 80)}`, o[i] === s, `echt „${o[i]}“, Seite „${s}“`); });
    pruefe(`${q.name} läuft sauber`, r.code === 0, r.e.split('\n').filter(z => !/JAVA_TOOL/.test(z)).slice(0, 8).join('\n'));
  };
  const cpp = parallel(CP, async q => {
    const b = await los('g++', ['-std=c++17', '-O0', '-fsanitize=address,undefined', '-fno-sanitize-recover=undefined', '-o', `${q.K}/x`, `${q.K}/x.cpp`]);
    pruefe(`${q.name} lässt sich übersetzen`, b.code === 0, b.e); if (b.code === 0) vergleiche(q, await los(`./${q.K}/x`, [], 20000));
  }, Math.max(1, os.cpus().length - 1));
  const java = (async () => {
    await parallel(JA.length ? [0, 1] : [], async h => { const X = JA.filter((_, i) => i % 2 === h); if (X.length) { const b = await los('javac', ['-encoding', 'UTF-8', '-Xmaxerrs', '1000', '-d', 'klassen' + h, ...X.map(q => `${q.K}/${q.K}.java`)]); X.forEach(q => { q.h = h; q.gut = !b.e.includes(`${q.K}.java:`); pruefe(`${q.name} lässt sich übersetzen`, q.gut, b.e.split('\n').filter((_, i, z) => z.slice(Math.max(0, i - 3), i + 1).some(y => y.includes(`${q.K}.java:`))).slice(0, 8).join('\n')); }); } }, 1);
    await parallel(JA, async q => { if (q.gut) vergleiche(q, await los('java', ['-Dstdout.encoding=UTF-8', '-Xshare:auto', '-cp', 'klassen' + q.h, q.K], 20000)); }, 2);
  })();
  await Promise.all([cpp, java]);
  const { pruefungen, fehler } = stand(); console.log(`Echte Compiler: ${CP.length} C++- und ${JA.length} Java-Fassungen, ${pruefungen} Prüfungen, ${fehler} Fehler (${((Date.now() - t0) / 1000).toFixed(0)} s)`);
  if (!process.env.BEHALTEN) fs.rmSync(dir, { recursive: true, force: true }); else console.log(dir);
  process.exit(fehler ? 1 : 0);
})();
