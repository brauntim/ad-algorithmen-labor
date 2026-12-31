# AD Algorithmen-Labor

Interaktive Lernseite zu Algorithmen und Datenstrukturen. Sie zeigt Schritt für Schritt, was ein Algorithmus tut, und lässt dich den Code danach selbst schreiben, in **C++ oder Java**.

Zum Ausprobieren: https://brauntim.github.io/ad-algorithmen-labor/

## Was die Seite kann

- **Ansehen:** Der Ablauf läuft als Animation durch, ganz ohne Code. „Zeile für Zeile“ zeigt den Code daneben, mit Erklärung und Aufrufkette. Die Bilder zeigen immer, was gerade wirklich im Feld steht, und folgen der Zeichenweise der Folien. Bei der maximalen Teilsumme zeigt jede der vier Fassungen ihre eigene Grafik, dazu kommt die Suche nach dem besten Rechteck in einer Matrix.
- **Laufvariablen:** Bei den Sortierverfahren und der Textsuche zeigen Pfeile, wo `i`, `j` und die anderen gerade stehen. Bei „Zeile für Zeile“ sind sie immer zu sehen, im „Ablauf“ schaltet ein Knopf sie an und aus.
- **Lücken:** Wichtige Stellen im Code selbst ausfüllen, mit einem Hinweis zu jeder Lücke.
- **Selbst coden:** Code im Browser schreiben und gegen Tests laufen lassen, mit Hinweisen in vier Stufen.
- **Strenge Wertung:** Ein richtiges Ergebnis reicht nicht, der Ablauf muss dem gezeigten Verfahren entsprechen. Andere Schreibweisen zählen, wenn sie dasselbe tun. Wenn etwas nicht zählt, steht der Grund dabei.
- **Wiederholung:** Was falsch war, kommt nach 1, 3 und 7 Tagen wieder, höchstens zehn Aufgaben am Tag.
- **Hell und dunkel:** Folgt dem Gerät oder der eigenen Wahl.
- **Fassungen:** Sortierverfahren auf- oder absteigend und in verschiedenen Bauweisen, Max-Heap oder Min-Heap. Neben der Grafik steht, welche Zeilen anders sind als auf der Folie, was das bewirkt und ob das Verfahren stabil bleibt.
- **Aufgaben mit Lösung:** Über 60 Aufgaben aus alten Klausuren und Übungsblättern, ein Teil davon lässt sich direkt im Labor abspielen.
- **Lernweg:** Fortschritt je Algorithmus, automatisch oder von Hand abgehakt.

Enthalten sind maximale Teilsumme, Sortierverfahren, Heap-Operationen, Rekursion, Stapel, Schlange, Liste, Suchbaum, AVL-Baum, Textsuche und Graphalgorithmen. Floyd-Warshall ist eine Ergänzung, der Code dazu stammt nicht aus der Vorlesung. BFS, DFS und topologische Sortierung gibt es bewusst nur als Pseudocode.

## Was die Kennzeichen bedeuten

| Kennzeichen | Bedeutung |
|---|---|
| Folie | Der Code steht so in den Vorlesungsfolien (C++), die Java-Fassung ist Zeile für Zeile übertragen |
| Vorlesung | In der Vorlesung genannt, dort aber ohne Code |
| Übung | Aufgabe von einem Übungsblatt |
| Klausur | Kam in einer alten Klausur dran |
| Ergänzung | Steht nicht in der Vorlesung, für die Seite dazu ausgedacht |

## Lokal starten

`index.html` im Browser öffnen. Es gibt keinen Build-Schritt und keine Abhängigkeiten.

## Aufbau

| Datei | Inhalt |
|---|---|
| `engine.js` | Interpreter für die benutzte Teilmenge von C++ und Java, zeichnet jeden Schritt auf |
| `algos.js`, `algos-java.js` | Lektionen in C++ und Java |
| `heap.js`, `varianten.js` | Heap-Operationen und weitere Fassungen der Sortierverfahren, jeweils mit Herkunft |
| `graphs.js`, `graph-code.js` | Graphalgorithmen als Pseudocode und als Code |
| `floyd.js` | Floyd-Warshall (Ergänzung) |
| `szenen.js`, `teilsummen.js` | Grafiken (SVG), `teilsummen.js` für die maximale Teilsumme in 1D und 2D |
| `klausuren.js` | Aufgaben aus Klausur und Übung mit Lösung |
| `pruefung.js` | Wertung von Lücken und eigenem Code: vergleicht den Ablauf, nicht nur das Ergebnis |
| `hinweise.js` | Hinweis zu jeder Lücke |
| `wiederholung.js` | Termine für die Wiederholung |
| `app.js`, `index.html` | Oberfläche |
| `tests/` | Automatische Prüfungen |

## Tests

```
node tests/test.js
node tests/echt.js   # Gegenprobe mit g++ und Java
```

`test.js` braucht nur Node.js und dauert etwa eine Minute, `echt.js` braucht zusätzlich `g++` und `java`. Geprüft wird unter anderem:

- **Interpreter:** Ergebnisse, Fehlermeldungen und das Zählen der Vergleiche.
- **Lektionen:** Jede Fassung läuft ohne Fehler, C++ und Java liefern dasselbe, Sortierverfahren sortieren richtig, und die Angabe „stabil“ oder „nicht stabil“ stimmt für alle kurzen Folgen.
- **Bilder:** Alle Bilder lassen sich in Computer- und Handybreite zeichnen, und nichts liegt außerhalb der Bühne.
- **Aufgaben:** Die Zahlen in den Lösungen werden nachgerechnet, abgedruckte Funktionen laufen gegen Zufallsfälle.
- **Strenge Wertung:** Falsche und nur zufällig passende Eingaben fallen durch, gleichwertige Schreibweisen zählen.

## Datenschutz

Lernstand und eigener Code bleiben im `localStorage` des Browsers. Die Seite lädt nichts von fremden Servern, auch die Schriften liegen im Repository.

## Herkunft

Die Beispiele und der Basiscode folgen einer Vorlesung „Algorithmen und Datenstrukturen“. Die Rechte daran liegen bei den Dozenten, deshalb steht das Repository unter keiner offenen Lizenz. Die Klausuraufgaben stammen aus Gedächtnisprotokollen von Studierenden und sind in eigenen Worten wiedergegeben, der Wortlaut ist also nicht original. Die Seite ist mit Unterstützung von Claude (Anthropic) entstanden. Schriften: Red Hat Display, Text und Mono, SIL Open Font License 1.1 (siehe `fonts/`).
