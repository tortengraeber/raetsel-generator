# Rätsel Generator – Electron App für macOS

Druckfertige Sudoku-Rätsel (mit Lösung auf Seite 2) und Wortsuchrätsel als PDF exportieren.

## Schnellstart

```bash
# 1. Ins Projektverzeichnis wechseln
cd raetsel-generator

# 2. Abhängigkeiten installieren
npm install

# 3. App starten (Entwicklungsmodus)
npm start
```

## App als macOS-App bauen (`.app` / `.dmg`)

```bash
npm run build
```

Die fertige `.dmg`-Datei findest du danach im Ordner `dist/`.

## Funktionen

- **4 Schwierigkeitsstufen:** Einfach (38 Vorgaben), Mittel (30), Schwer (25), Experte (22)
- **1–6 Rätsel** pro PDF-Export
- **Live-Vorschau** im Dark-Mode, umschaltbar zwischen Rätsel & Lösung
- **PDF-Export:** Seite 1 = Rätsel, Seite 2 = Lösung (rote Ziffern = eingetragene Antworten)
- **macOS-nativ:** Vibrancy-Sidebar, Traffic-Light-Titlebar, Finder-Integration

## Nonogramm

Im Modus **Nonogramm** wird pro PDF ein Rätsel mit Lösungsseite erzeugt. Die sechs Stufen entsprechen den Gittergrößen 10×10, 20×20, 30×30, 35×35, 40×40 und 45×45. Jedes Rätsel ist eindeutig lösbar, und zwar allein durch Schlussfolgern, ohne Raten.

Unter **Motiv** wählst du, was entsteht:
- **Smileys (zufällig)**: Das Rätsel ergibt beim Lösen einen zufällig gewählten Smiley oder Emoji (Lächeln, Zwinkern, Herzaugen, Katze, Geist, Roboter und viele mehr, 22 Motive). Bei 10×10 gibt es 8 einfache Motive, komplexere kommen ab 20×20 dazu. Die Motive sind selbst gezeichnet (`src/emoji.js`) und unabhängig von der Emoji-Schrift des Systems. Falls ein Bild nicht eindeutig lösbar wäre, werden einzelne Felder minimal angepasst (höchstens etwa 2 %). Auf der Lösungsseite in der App steht der Name des Motivs.
- **Zufallsmuster (schwerer)**: wie bisher, gezielt verschärft (siehe unten).

Smiley-Rätsel sind bei gleicher Größe leichter als Zufallsmuster (etwa 5 statt 13–43 Lösungsrunden), weil Bilder große zusammenhängende Flächen haben.

Bei den Zufallsmustern werden die Rätsel ab „Mittel“ gezielt verschärft: Der Generator dreht einzelne Felder so um, dass das Rätsel lösbar bleibt, aber möglichst lange Schlussfolgerungsketten braucht und am Anfang kaum Felder verrät. Als Anhaltspunkt: Bei „Sehr leicht“ und „Leicht“ ist nach etwa 2 Lösungsrunden alles klar, bei „Mittel“ nach etwa 7, „Schwer“ etwa 14, „Experte“ etwa 24 und „Superschwer“ etwa 50. Bei Experte und Superschwer dauert das Erzeugen ein bis wenige Sekunden.

## Zahlenpyramide

Jeder Stein ist die Summe der beiden Steine darunter. Pro PDF gibt es 4 Pyramiden (Seite 1) mit Lösungen (Seite 2). Die sechs Stufen haben 4 bis 9 Reihen, in den höheren Stufen sind immer weniger Zahlen vorgegeben. Jedes Rätsel ist eindeutig lösbar, allein durch Addieren und Subtrahieren.

## Wortsuche

Die Stufen haben 10×10 bis 22×22 Felder mit 8, 11, 15, 19, 23 und 27 gesuchten Wörtern. Es gibt 15 Themen (Tiere, Natur, Essen, Berufe, Sport, Haushalt, Kleidung, Garten, Verkehr, Reisen, Feste, Musik, Schule, Körper, Weltraum) sowie **Gemischt** mit Wörtern aus allen Themen und **Eigene Wörter**; ausgewählt wird in der Liste **Thema**. Der Wortschatz ist groß: pro Thema und Sprache stehen etwa 230 bis 300 Wörter zur Verfügung (zusätzliche Wörter in `src/vocab.js`), damit die Rätsel abwechslungsreich bleiben.

Oben in der Seitenleiste in der Auswahlliste **Rätselart** zwischen **Sudoku**, **Wortsuche**, **Nonogramm** und **Zahlenpyramide** wechseln.

- **6 Schwierigkeitsstufen** wie beim Sudoku. Sie steuern Gittergröße (10 × 10 bis 20 × 20), Wortanzahl, Wortlänge und die erlaubten Richtungen:
  Stufe 1 nur → ↓, Stufe 4 zusätzlich rückwärts, Stufe 5–6 in allen 8 Richtungen. Ab Stufe 4 enthält das Gitter mehr Füllbuchstaben aus den gesuchten Wörtern.
- **Sprache der Wörter:** Deutsch oder Englisch (Umschalter in der Seitenleiste, wird gemerkt). Die Oberfläche bleibt Deutsch; Überschriften, Stufenbezeichnung und alle Texte im PDF folgen der gewählten Wortsprache (z. B. „Puzzle 1 · Sports“, „Word Search - Solutions“).
- **Themen:** Tiere, Natur, Essen, Berufe, Sport – oder **Eigene Wörter** (ein Wort pro Zeile oder mit Komma getrennt; Umlaute erlaubt, ß wird zu SS). Das Gitter wächst bei eigenen Wörtern automatisch mit.
- **Füllbuchstaben** nach deutscher Buchstabenhäufigkeit. Kein gesuchtes Wort kommt ein zweites Mal zufällig im Gitter vor (soweit möglich).
- **PDF-Export:** ein Rätsel pro Seite mit Wortliste und Ankreuzkästchen, danach die Lösungsseiten (rot markiert, zwei pro Seite).
- Bei mehreren Rätseln werden Wörter möglichst nicht wiederholt.

## Projektstruktur

```
raetsel-generator/
├── package.json
├── src/
│   ├── main.js       ← Electron Main Process
│   ├── preload.js    ← Context Bridge (IPC)
│   ├── index.html    ← UI (Renderer)
│   ├── sudoku.js     ← Sudoku-Engine
│   ├── wordsearch.js ← Wortsuche-Engine (deutsche und englische Wortlisten)
│   ├── nonogram.js   ← Nonogramm-Engine (eindeutig lösbare Rätsel)
│   ├── pyramid.js    ← Zahlenpyramiden-Engine (eindeutig lösbar)
│   ├── i18n.js       ← Texte (Oberfläche Deutsch, Überschriften/PDF der Wortsuche auch Englisch)
│   └── pdfgen.js     ← PDF-Generator Sudoku + Wortsuche + Nonogramm (jsPDF + Canvas)
└── assets/
    └── icon.icns     ← App-Icon (optional, für Build)
```

## Voraussetzungen

- **Node.js** ≥ 18
- **npm** ≥ 9
- **macOS** 12 Monterey oder neuer (für Vibrancy-Effekte)

## Icon erstellen (optional)

Lege eine `icon.png` (1024×1024 px) in `assets/` ab und erstelle daraus ein `.icns`:

```bash
mkdir icon.iconset
sips -z 512 512 assets/icon.png --out icon.iconset/icon_512x512.png
iconutil -c icns icon.iconset -o assets/icon.icns
```

## Lizenz

MIT © Gerd
