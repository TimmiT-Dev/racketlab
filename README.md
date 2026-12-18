# λ RacketLab

Interaktiver Lerntrainer für die DrRacket-Lehrsprache **„Zwischenstufe mit lambda“** – komplett im Browser, ohne Installation und ohne Server.

## Funktionen

- **Editor mit Interpreter**: Racket-Code schreiben und mit <kbd>Strg</kbd>/<kbd>Cmd</kbd> + <kbd>Enter</kbd> ausführen, inkl. `check-expect`-Tests und verständlicher Fehlermeldungen
- **Eingabezeile in der Konsole** wie das Interaktionsfenster von DrRacket: nach dem Ausführen Funktionen aufrufen, z. B. `(fakultaet 5)`, mit Verlauf über ↑/↓
- **Klammern automatisch schließen** (Schalter über dem Editor, standardmäßig an): `(` tippen ergibt `()`, der Cursor steht dazwischen
- **Farbige Klammerpaare**: zusammengehörige `()`, `[]`, `{}` in derselben Farbe, fehlende, überzählige oder falsch geschlossene Klammern rot markiert (auch in der Zeilennummer)
- **Auto-Vervollständigung** (standardmäßig aus, Schalter über dem Editor): Vorschläge für Sprachelemente, eingebaute und eigene Funktionen; <kbd>↑</kbd>/<kbd>↓</kbd>, <kbd>Enter</kbd>/<kbd>Tab</kbd>, <kbd>Esc</kbd>, <kbd>Strg</kbd> + <kbd>Leertaste</kbd>
- **`.rkt`-Dateien speichern und öffnen**: <kbd>Strg</kbd>/<kbd>Cmd</kbd> + <kbd>S</kbd> speichert (beim ersten Mal mit Speichern-Dialog, danach in dieselbe Datei; in Browsern ohne File System Access API als Download), <kbd>Strg</kbd>/<kbd>Cmd</kbd> + <kbd>O</kbd> öffnet; Dateiname und „nicht gespeichert“-Hinweis im Editor
- **Ersetzungsmodell wie in Foliensatz 4**: Ausgangsausdruck und jede Umformung mit „=“ untereinander, der zu ersetzende Teilausdruck fett – Schritt für Schritt aufdeckbar, alle Schritte bleiben stehen
- **Aufrufstapel-Animation** für Rekursion und **Box-Diagramme** für Listen und Strukturen
- **Einfach erklärt** am Anfang jeder Lektion: Was ist das? Warum? Wofür? Alltagsbeispiel, fester Bauplan mit kurzen Regeln, jeder Code-Bestandteil einzeln erklärt; danach einfache Aufwärmaufgaben (`js/content/easy-*.js`)
- **Lernpfad** mit Kapiteln zu Listen, Rekursion, akkumulierenden Parametern und Funktionen höherer Ordnung
- **Quiz, Programmieraufgaben und Escape Rooms**
- **Probeklausur** mit Zeitlimit
- **Nachschlagewerk** und Beispielsammlung
- XP, Level, Abzeichen und Lernserie; XP in Test und Probeklausur leistungsabhängig (anteilig zu den erreichten Punkten)
- Klausur-Ampel, die sich jederzeit neutral zurücksetzen lässt, ohne XP oder Fortschritt zu löschen
- Heller und dunkler Modus

Der Fortschritt wird nur lokal im Browser gespeichert (localStorage, zusätzlich Cookies). Über *Einstellungen* lässt er sich als Code exportieren und auf einem anderen Gerät importieren.

## Lokal starten

Es gibt keinen Build-Schritt. Einen beliebigen statischen Webserver im Projektordner starten, z. B.:

```bash
python3 -m http.server 8000
```

und dann <http://localhost:8000> öffnen. (Direktes Öffnen von `index.html` per Doppelklick funktioniert in den meisten Browsern ebenfalls.)

## Veröffentlichen auf GitHub Pages

Live: <https://timmit-dev.github.io/racketlab/>

Die Seite wird direkt aus dem Branch `main` (Ordner `/`) veröffentlicht – eingestellt unter **Settings → Pages → Deploy from a branch**. Jeder Push auf `main` aktualisiert sie automatisch; einen Build-Schritt gibt es nicht. Die Datei `.nojekyll` sorgt dafür, dass GitHub die Dateien unverändert ausliefert.

## Projektstruktur

```
index.html            Einstiegsseite und Grundgerüst
css/app.css           Gestaltung (hell/dunkel)
fonts/                Selbst gehostete Schriften (Inter, JetBrains Mono; SIL OFL 1.1)
js/racket.js          Interpreter (Parser, Auswertung, Ersetzungsmodell)
js/editor.js          Code-Editor mit Syntaxhervorhebung
js/viz.js             Box-Diagramme und Aufruf-Visualisierung
js/store.js           Fortschritt, XP, Abzeichen, Speicherung
js/learn.js           Lernpfad, Quiz, Aufgaben, Escape Rooms
js/exam-view.js       Test- und Klausuransicht
js/app.js             Navigation, Editor-Ansicht, Einstellungen
js/content/           Lerninhalte (Kapitel, Beispiele, Nachschlagewerk, Klausur)
```

## Versionen

Die aktuelle Versionsnummer steht in den *Einstellungen* ganz unten; ein Klick zeigt den Versionsverlauf. Bei jedem Update wird in `js/version.js` oben ein neuer Eintrag mit der um 1 erhöhten Nummer und einer kurzen Beschreibung ergänzt.

## DrRacket-Kompatibilität

Beim Speichern als `.rkt` ergänzt RacketLab den dreizeiligen Metadaten-Kopf, den DrRacket selbst schreibt (`#reader(lib "htdp-intermediate-lambda-reader.ss" "lang")…`). Dadurch öffnet DrRacket die Datei direkt in der Sprache „Zwischenstufe mit lambda“. Dateien, die bereits einen solchen Kopf haben, werden unverändert gespeichert.

## Datenschutz

RacketLab lädt keine externen Ressourcen, nutzt keine Tracker und sendet keine Daten an Server. Alles läuft im Browser.
