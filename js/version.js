/* =====================================================================
   version.js – Versionsnummer und Versionsverlauf (in den Einstellungen)
   Bei jedem Update: neuen Eintrag OBEN anfügen und die Nummer um 1 erhöhen.
   ===================================================================== */
window.VERSIONS = [
  { v: 5, date: '18.12.2026', items: [
    'Konsole mit Eingabezeile wie das Interaktionsfenster von DrRacket: Nach ▶ Ausführen kannst du unten Funktionen aufrufen, z. B. (fakultaet 5), und neue Definitionen ausprobieren.',
    'Enter wertet aus (bei offenen Klammern gibt es eine neue Zeile), Umschalt+Enter erzeugt eine neue Zeile, mit ↑/↓ holst du frühere Eingaben zurück.',
    'Hinweis, wenn der Editor-Code seit dem letzten Ausführen geändert wurde. ▶ Ausführen leert die Eingaben wie in DrRacket.',
    'Handy: Die Seite wird nicht mehr zu breit dargestellt, und die Konsolen-Reiter lassen sich seitlich wischen.',
  ] },
  { v: 4, date: '18.12.2026', items: [
    'Lernmodus: Jede der 29 Lektionen beginnt jetzt mit „Einfach erklärt“: Was ist das? Warum braucht man das? Wofür nutzt man das? Alltagsbeispiel.',
    'Zu jedem Thema ein fester Bauplan („So ist es aufgebaut“) mit kurzen Regeln und Beispielen, bei denen jeder Code-Bestandteil einzeln erklärt wird.',
    'Neu: „Kurz checken“ mit über 130 einfachen Aufwärmaufgaben (z. B. „Was macht cons?“) vor der Erklärung auf Vorlesungsniveau. Sie geben ein paar XP und zählen nicht für Abschluss oder Ampel.',
    'Die bisherige Erklärung heißt jetzt „Genauer erklärt (Vorlesungsniveau)“.',
    'Editor: Schalter „Klammern automatisch schließen“ (standardmäßig an). Tippst du ( [ { oder ", wird das Gegenstück gleich mit eingefügt.',
  ] },
  { v: 3, date: '18.12.2026', items: [
    'Gespeicherte .rkt-Dateien bekommen den Metadaten-Kopf von DrRacket („Zwischenstufe mit lambda“) – DrRacket erkennt die Sprache jetzt automatisch.',
    'Ampel-Karte: XP lassen sich mit Rückfrage auf 0 zurücksetzen (Lernfortschritt und Abzeichen bleiben).',
    'Einstellungen: Versionsnummer ganz unten, ein Klick zeigt diesen Versionsverlauf.',
  ] },
  { v: 2, date: '18.12.2026', items: [
    'Navigation: Logo führt zum Editor, erneuter Klick auf den aktiven Menüpunkt öffnet dessen Übersicht, Browser-Zurück funktioniert.',
    'Lernen: Kapitelübersicht je Lernpfad, Zurück-Button und Brotkrumen in Lektionen, Escape Rooms und Wiederholung.',
    'Editor: farbige Klammerpaare, fehlende oder falsche Klammern rot markiert.',
    'Editor: Auto-Vervollständigung (standardmäßig aus, Schalter über dem Editor).',
    'Editor: .rkt-Dateien speichern und öffnen mit Strg/Cmd+S und Strg/Cmd+O, Dateiname und „nicht gespeichert“-Hinweis.',
    'Ersetzungsmodell wie in Foliensatz 4: alle Schritte untereinander wie auf Papier, Schritt für Schritt aufdeckbar.',
    'Klausur-Ampel lässt sich zurücksetzen, ohne XP oder Fortschritt zu löschen.',
    'XP in Test und Probeklausur anteilig zu den erreichten Punkten; Anzeige von richtig, teilweise richtig und falsch.',
  ] },
  { v: 1, date: 'Erstveröffentlichung', items: [
    'Editor mit Interpreter für „Zwischenstufe mit lambda“, Ersetzungsmodell-Stepper, Aufruf- und Listenvisualisierung.',
    'Lernpfad mit Lektionen, Quiz, Übungen, Escape Rooms, Test und Probeklausur.',
    'XP, Level, Abzeichen, Lernserie, Klausur-Ampel, heller und dunkler Modus.',
  ] },
];
window.VERSION = window.VERSIONS[0].v;
