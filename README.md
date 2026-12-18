# λ RacketLab

Interaktiver Lerntrainer für die DrRacket-Lehrsprache **„Zwischenstufe mit lambda“** – komplett im Browser, ohne Installation und ohne Server.

## Funktionen

- **Editor mit Interpreter**: Racket-Code schreiben und mit <kbd>Strg</kbd>/<kbd>Cmd</kbd> + <kbd>Enter</kbd> ausführen, inkl. `check-expect`-Tests und verständlicher Fehlermeldungen
- **Ersetzungsmodell-Stepper**: Auswertung Schritt für Schritt nachvollziehen
- **Aufrufstapel-Animation** für Rekursion und **Box-Diagramme** für Listen und Strukturen
- **Lernpfad** mit Kapiteln zu Listen, Rekursion, akkumulierenden Parametern und Funktionen höherer Ordnung
- **Quiz, Programmieraufgaben und Escape Rooms**
- **Probeklausur** mit Zeitlimit
- **Nachschlagewerk** und Beispielsammlung
- XP, Level, Abzeichen und Lernserie; heller und dunkler Modus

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

## Datenschutz

RacketLab lädt keine externen Ressourcen, nutzt keine Tracker und sendet keine Daten an Server. Alles läuft im Browser.
