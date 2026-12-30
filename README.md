# AD Algorithmen-Labor

Interaktive Lernseite zu Algorithmen und Datenstrukturen. Sie zeigt Schritt für Schritt, was ein Algorithmus tut, und lässt dich den Code danach selbst schreiben, in **C++ oder Java**.

## Was die Seite kann

- **Ansehen:** Der Ablauf läuft als Animation durch, auf Wunsch Zeile für Zeile mit Code, Erklärung und Aufrufkette.
- **Lücken:** Wichtige Stellen im Code selbst ausfüllen.
- **Selbst coden:** Code im Browser schreiben und gegen Tests laufen lassen, mit Hinweisen in vier Stufen.
- **Fassungen:** Sortierverfahren auf- oder absteigend und in verschiedenen Bauweisen, Max-Heap oder Min-Heap.

Enthalten sind Sortierverfahren, Heap-Operationen, Rekursion, Stapel, Schlange, Liste, Suchbaum, AVL-Baum, Textsuche und Graphalgorithmen. BFS, DFS und topologische Sortierung gibt es bewusst nur als Pseudocode.

## Lokal starten

`index.html` im Browser öffnen. Es gibt keinen Build-Schritt und keine Abhängigkeiten.

## Aufbau

| Datei | Inhalt |
|---|---|
| `engine.js` | Interpreter für die benutzte Teilmenge von C++ und Java, zeichnet jeden Schritt auf |
| `algos.js`, `algos-java.js` | Lektionen in C++ und Java |
| `heap.js`, `varianten.js` | Heap-Operationen und weitere Fassungen der Sortierverfahren |
| `graphs.js`, `graph-code.js` | Graphalgorithmen als Pseudocode und als Code |
| `szenen.js` | Grafiken (SVG) |
| `app.js`, `index.html` | Oberfläche |

## Tests

```
node tests/test.js
```

Prüft für jede Lektion, dass sie ohne Fehler läuft, dass C++ und Java dasselbe liefern und dass die Sortierverfahren richtig sortieren.

## Datenschutz

Lernstand und eigener Code bleiben im `localStorage` des Browsers. Die Seite lädt nichts von fremden Servern, auch die Schriften liegen im Repository.

## Herkunft

Die Beispiele und der Basiscode folgen einer Vorlesung „Algorithmen und Datenstrukturen“. Die Rechte daran liegen bei den Dozenten, deshalb steht das Repository unter keiner offenen Lizenz. Die Seite ist mit Unterstützung von Claude (Anthropic) entstanden. Schriften: Red Hat Display, Text und Mono, SIL Open Font License 1.1 (siehe `fonts/`).
