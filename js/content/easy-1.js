/* =====================================================================
   „Einfach erklärt" + Aufwärmaufgaben, Kapitel 1–5
   Aufbau wie im Tutorium: Was? Warum? Wofür? Alltagsbeispiel → Bauplan
   mit kurzen Regeln → Beispiel, jeder Bestandteil erklärt → kleine Aufgaben.
   ===================================================================== */
window.EASY = Object.assign(window.EASY || {}, {

/* ---------------- Kapitel 1 ---------------- */
k1l1: {
  easy: [
    { www: {
      was: 'Ein Programm ist eine <b>Liste von Befehlen</b> für den Computer. Racket ist die <b>Sprache</b>, in der wir diese Befehle aufschreiben. DrRacket (oder dieser Editor) ist das <b>Programmfenster</b>, in dem wir schreiben und starten.',
      warum: 'Der Computer macht <b>genau</b> das, was dasteht – nicht mehr und nicht weniger. Er denkt nicht mit. Deshalb brauchen wir eine Sprache mit klaren Regeln.',
      wofuer: 'Rechnen wie mit einem Taschenrechner, Daten verarbeiten (z. B. Listen von Preisen), Entscheidungen treffen lassen.',
      alltag: 'Ein <b>Koch, der alles wörtlich nimmt</b>: Steht im Rezept „100 g Mehl", nimmt er genau 100 g. Fehlt ein Schritt, fehlt er eben. Das Rezept ist das Programm, der Koch der Computer.' } },
    { h: 'Drei Wörter, die in der Klausur immer vorkommen' },
    { table: { head: ['Wort', 'Einfach gesagt', 'Beispiel'], rows: [
      ['<b>Syntax</b>', 'Die <b>Rechtschreibung</b>: Ist es richtig aufgeschrieben?', '<code>(+ 1 2)</code> ✓ &nbsp; <code>(1 + 2)</code> ✗'],
      ['<b>Semantik</b>', 'Die <b>Bedeutung</b>: Was kommt heraus?', '<code>(+ 1 2)</code> bedeutet „1 plus 2" und ergibt <b>3</b>'],
      ['<b>Pragmatik</b>', 'Die <b>Absicht</b>: Was wollte der Programmierer damit erreichen?', '„Ich will den Gesamtpreis ausrechnen."'],
    ] } },
    { tip: 'Eselsbrücke: <b>S</b>yntax = <b>S</b>chreibweise, Se<b>m</b>antik = <b>M</b>eaning (Bedeutung), <b>P</b>ragmatik = <b>P</b>lan des Programmierers.' },
    { h: 'REPL – so arbeitet DrRacket' },
    { ol: ['<b>R</b>ead – Ausdruck lesen', '<b>E</b>val – auswerten (ausrechnen)', '<b>P</b>rint – Ergebnis anzeigen', '<b>L</b>oop – und wieder von vorn'] },
    { code: `(+ 1 1)\n(* 2 5)`, tt: 'Probier es aus' },
  ],
  warmup: [
    { q: { t: 'tf', q: '<code>(1 + 2)</code> ist in Racket richtig aufgeschrieben.', a: false, why: 'In Racket steht der Operator <b>vorne</b>: <code>(+ 1 2)</code>. Das ist ein <b>Syntax</b>-Fehler.' } },
    { q: { t: 'mc', q: 'Was beschreibt die <b>Semantik</b>?', o: ['Was ein Ausdruck bedeutet bzw. was herauskommt', 'Wie man ihn richtig aufschreibt', 'Was der Programmierer damit vorhatte'], a: 0, fixed: true } },
    { q: { t: 'match', q: 'Ordne zu:', pairs: [['Syntax', 'richtig aufgeschrieben?'], ['Semantik', 'was kommt heraus?'], ['Pragmatik', 'was war die Absicht?']] } },
  ],
},

k1l2: {
  easy: [
    { www: {
      was: 'Ein <b>Ausdruck</b> ist alles, was Racket ausrechnen kann – z. B. <code>(+ 1 1)</code>. Racket schreibt das Rechenzeichen <b>vor</b> die Zahlen („Präfixnotation").',
      warum: 'So gibt es keine Verwechslung bei „Punkt vor Strich": Die Klammern sagen immer genau, was zusammengehört.',
      wofuer: 'Jede Rechnung, jeder Funktionsaufruf in Racket sieht so aus.',
      alltag: '<b>Taschenrechner-App</b>: Eintippen → Start drücken → Ergebnis sehen. Nur dass du zuerst sagst, <i>was</i> gerechnet wird (+), und dann <i>womit</i> (1 und 1).' } },
    { bauplan: '( Operator Operand1 Operand2 )', rules: [
      'Beginnt <b>immer</b> mit einer runden Klammer <code>(</code>',
      'Zuerst kommt die <b>Aktion</b> (Operator, z. B. <code>+</code> oder <code>*</code>)',
      'Dann kommen die <b>Zahlen</b> (Operanden) – mit Leerzeichen getrennt',
      'Endet <b>immer</b> mit <code>)</code>',
      'Verschachtelt? Racket rechnet <b>von innen nach außen</b>',
    ] },
    { anno: `(* 2 5)`, parts: [['(', 'Start: Jetzt kommt eine Rechnung.'], ['*', 'Die Aktion: multiplizieren.'], ['2 5', 'Unsere zwei Zahlen.'], [')', 'Ende der Rechnung. Ergebnis: <b>10</b>']] },
    { h: 'Verschachtelt: von innen nach außen' },
    { anno: `(+ (* 3 3) (* 4 4))`, parts: [['(* 3 3)', 'Innen zuerst: 3 · 3 = <b>9</b>'], ['(* 4 4)', 'Dann: 4 · 4 = <b>16</b>'], ['+', 'Zum Schluss außen: 9 + 16 = <b>25</b>']] },
    { code: `(+ (* 3 3) (* 4 4))`, step: true, tt: 'Schritt für Schritt ansehen' },
    { tip: '<b>So übersetzt du eine Matheaufgabe:</b> Suche die Rechnung, die als <b>letztes</b> passiert – die steht außen. Bei 2 · 3 + 4 passiert „+" zuletzt, also <code>(+ (* 2 3) 4)</code>.' },
  ],
  warmup: [
    { q: { t: 'predict', code: `(+ 1 1)` } },
    { q: { t: 'predict', code: `(* 2 5)` } },
    { q: { t: 'predict', code: `(- 10 2)` } },
    { q: { t: 'mc', q: 'Was ist bei <code>(- 10 2)</code> der Operator?', o: ['<code>-</code>', '<code>10</code>', '<code>2</code>'], a: 0, fixed: true } },
    { q: { t: 'predict', code: `(* (+ 2 3) 4)` } },
    { ex: { title: 'Mini-Aufgabe: 3 mal 4', task: 'Schreibe einen Racket-Ausdruck, der <b>3 mal 4</b> rechnet.', starter: '', tests: [['__last', '12']], mustUse: ['*'], solution: `(* 3 4)` } },
    { ex: { title: 'Mini-Aufgabe: Punkt vor Strich', task: 'Übersetze <b>2 · 3 + 4</b> in Racket.', starter: '', tests: [['__last', '10']], mustUse: ['*', '+'], solution: `(+ (* 2 3) 4)` } },
  ],
},

/* ---------------- Kapitel 2 ---------------- */
k2l1: {
  easy: [
    { www: {
      was: 'Eine <b>Funktion</b> ist ein eigener Befehl, den du selbst erfindest und benennst – z. B. <code>preis-mit-steuer</code>.',
      warum: 'Damit du dieselbe Rechnung nicht immer wieder neu eintippen musst.',
      wofuer: 'Feste Formeln speichern, z. B. Steuern berechnen, Alter in Tage umrechnen, Rabatt abziehen.',
      alltag: '<b>Backrezept</b>: Einmal aufschreiben – und dann immer wieder Kuchen backen. Die Zutaten (z. B. wie viel Mehl) können sich jedes Mal ändern.' } },
    { bauplan: '(define NAME\n  (lambda [PLATZHALTER]\n    (RECHNUNG)))', rules: [
      '<code>define</code> → gibt der Funktion einen <b>Namen</b>',
      '<code>lambda</code> → „Achtung, Rezept startet!" (erstellt die Funktion)',
      '<code>[platzhalter]</code> → die Werte, die sich jedes Mal ändern (Parameter)',
      '<code>(rechnung)</code> → was mit den Platzhaltern passieren soll (Rumpf)',
      'Aufrufen: <code>(NAME wert)</code> – der Wert wird für den Platzhalter eingesetzt',
    ] },
    { h: 'Beispiel: Steuern aufrechnen' },
    { anno: `(define preis-mit-steuer\n  (lambda [netto-preis]\n    (* netto-preis 1.19)))`, parts: [['define', 'Wir geben etwas einen Namen …'], ['preis-mit-steuer', '… nämlich diesen. Damit rufen wir die Funktion später auf.'], ['lambda', 'Hier beginnt das Rezept (die Funktion).'], ['[netto-preis]', 'Platzhalter: der Betrag <b>ohne</b> Steuer. Bei jedem Aufruf ein anderer.'], ['(* netto-preis 1.19)', 'Die Rechnung: Platzhalter mal 1,19.']] },
    { code: `(define preis-mit-steuer\n  (lambda [netto-preis]\n    (* netto-preis 1.19)))\n\n(preis-mit-steuer 100)`, step: true, tt: 'Aufruf: (preis-mit-steuer 100) ergibt 119' },
    { tip: 'Beim Aufruf <code>(preis-mit-steuer 100)</code> wird überall, wo <code>netto-preis</code> steht, <b>100</b> eingesetzt: <code>(* 100 1.19)</code> → <b>119</b>.' },
    { h: 'Zwei Platzhalter? Kein Problem' },
    { code: `(define rechteck-flaeche\n  (lambda [breite hoehe]\n    (* breite hoehe)))\n\n(rechteck-flaeche 3 4)` },
    { p: 'Die Werte werden <b>der Reihe nach</b> eingesetzt: 3 für <code>breite</code>, 4 für <code>hoehe</code>.' },
  ],
  warmup: [
    { q: { t: 'predict', code: `(define verdoppeln\n  (lambda [x]\n    (* x 2)))\n(verdoppeln 7)` } },
    { q: { t: 'mc', q: 'Was ist in <code>(define rabatt (lambda [preis] (- preis 10)))</code> der <b>Platzhalter</b>?', o: ['<code>preis</code>', '<code>rabatt</code>', '<code>10</code>', '<code>lambda</code>'], a: 0, fixed: true } },
    { q: { t: 'fill', q: 'Vervollständige: Die Funktion soll ihr Argument um 1 erhöhen.', code: `(___ plus-eins\n  (lambda [n]\n    (+ n ___)))`, a: [['define'], ['1']], tests: [['(plus-eins 4)', '5']] } },
    { ex: { title: 'Aufgabe 1: Alter in Tagen', task: 'Schreibe eine Funktion <code>alter-in-tagen</code>. Platzhalter: <code>jahre</code>. Rechnung: Jahre mal 365.', starter: `(define alter-in-tagen\n  (lambda [jahre]\n    ...))`, tests: [['(alter-in-tagen 1)', '365'], ['(alter-in-tagen 20)', '7300']], solution: `(define alter-in-tagen\n  (lambda [jahre]\n    (* jahre 365)))` } },
    { ex: { title: 'Aufgabe 2: Rabatt-Aktion', task: 'Schreibe eine Funktion <code>rabatt</code>, die vom Preis immer 10 € abzieht. Platzhalter: <code>preis</code>.', starter: '', tests: [['(rabatt 50)', '40'], ['(rabatt 10)', '0']], solution: `(define rabatt\n  (lambda [preis]\n    (- preis 10)))` } },
  ],
},

k2l2: {
  easy: [
    { www: {
      was: 'Feste <b>Aufschreibregeln</b>, wie man eine Funktion ordentlich aufschreibt – wie ein Formular, das du immer gleich ausfüllst.',
      warum: 'In der Klausur gibt es für jede Regel Punkte. Und dein Code wird für andere (und dich) verständlich.',
      wofuer: 'Für jede Funktion, die du schreibst – besonders in der Klausur.',
      alltag: 'Ein <b>Bauplan</b>: Erst steht drauf, was gebaut wird und was rein- und rauskommt, dann wird geprüft, dann gebaut.' } },
    { h: 'Der Bauplan einer Funktion in 4 Schritten' },
    { ol: [
      '<b>Vertrag</b> (Signatur): Was geht rein, was kommt raus? <code>;; brutto: number -> number</code>',
      '<b>Zweckbestimmung</b>: Ein Satz, was die Funktion liefert. <code>;; berechnet den Bruttopreis zu einem Nettopreis</code>',
      '<b>Tests</b>: Beispiele, die stimmen müssen. <code>(check-expect (brutto 100) 119)</code>',
      '<b>Rumpf</b>: <code>define</code> + <code>lambda</code> – die eigentliche Funktion.',
    ] },
    { anno: `;; berechnet den Bruttopreis zu einem Nettopreis\n;; brutto: number -> number\n(check-expect (brutto 100) 119)\n(define mwst 1.19)\n(define brutto\n  (lambda [netto]\n    (* netto mwst)))`, parts: [[';; berechnet den Bruttopreis zu einem Nettopreis', '<b>Regel 2 – Zweckbestimmung:</b> ein Satz über das Ergebnis.'], [';; brutto: number -> number', '<b>Vertrag:</b> Eine Zahl rein, eine Zahl raus.'], ['(check-expect (brutto 100) 119)', '<b>Regel 3 – Test:</b> Bei 100 muss 119 herauskommen.'], ['(define mwst 1.19)', '<b>Regel 5 – Konstante:</b> Die Zahl 1.19 bekommt einen sprechenden Namen.'], ['brutto\n', '<b>Regel 1 – sprechender Name</b> (nicht <code>f</code> oder <code>x1</code>).']] },
    { table: { head: ['Regel', 'Kurz gesagt'], rows: [
      ['1', 'Sprechende Namen (<code>preis</code> statt <code>p</code>)'],
      ['2', 'Ein Satz: Was liefert die Funktion?'],
      ['3', 'Tests mit <code>check-expect</code>'],
      ['4', 'Für jeden Teilschritt eine eigene kleine Funktion (Hilfsfunktion)'],
      ['5', 'Feste Zahlen mit Bedeutung als Konstante benennen'],
    ] } },
  ],
  warmup: [
    { q: { t: 'mc', q: 'Welche Zeile ist ein <b>Vertrag</b>?', o: ['<code>;; flaeche: number number -> number</code>', '<code>;; berechnet die Fläche eines Rechtecks</code>', '<code>(check-expect (flaeche 2 3) 6)</code>'], a: 0, fixed: true } },
    { q: { t: 'tf', q: 'Nach Regel 5 sollte man <code>(* preis 1.19)</code> besser mit einer Konstante wie <code>mwst</code> schreiben.', a: true } },
    { ex: { title: 'Checkpoint: Stromkosten', task: 'Ein Tarif kostet 4.90 pro Kilowattstunde. Lege eine Konstante <code>preis-pro-kwh</code> an und schreibe die Funktion <code>billig-strom</code>, die zu einer Anzahl kWh die Kosten liefert. Schreibe auch einen Test für 10 kWh (Erwartung: 49.0).', starter: `(define preis-pro-kwh 4.90)\n\n(check-expect (billig-strom 10) ...)\n\n(define billig-strom\n  (lambda [kwh]\n    ...))`, tests: [['(billig-strom 10)', '49'], ['(billig-strom 0)', '0'], ['preis-pro-kwh', '4.9']], mustUse: ['check-expect'], solution: `;; berechnet die Stromkosten für eine Anzahl kWh\n;; billig-strom: number -> number\n(define preis-pro-kwh 4.90)\n(check-expect (billig-strom 10) 49.0)\n(define billig-strom\n  (lambda [kwh]\n    (* kwh preis-pro-kwh)))` } },
  ],
},

/* ---------------- Kapitel 3 ---------------- */
k3l1: {
  easy: [
    { www: {
      was: 'Das <b>Ersetzungsmodell</b> zeigt, wie Racket rechnet: In jedem Schritt wird <b>ein</b> kleiner Teil durch sein Ergebnis ersetzt – bis nur noch ein Wert übrig ist.',
      warum: 'So kannst du jedes Programm im Kopf (und auf Papier) nachrechnen – und Fehler finden.',
      wofuer: 'Klassische Klausuraufgabe: „Werten Sie Schritt für Schritt aus."',
      alltag: '<b>Bruchrechnen an der Tafel</b>: Jede Zeile ist gleich viel wert wie die vorherige – nur einfacher. 3·3 + 4·4 = 9 + 4·4 = 9 + 16 = 25.' } },
    { h: 'Die 3 festen Regeln' },
    { ol: [
      '<b>Innen zuerst, von links nach rechts:</b> Erst die Argumente ausrechnen.',
      '<b>Eigene Funktion aufgerufen?</b> Name durch das <code>lambda</code> ersetzen, dann im Rumpf jeden Platzhalter durch den Wert ersetzen.',
      '<b>Eingebaute Funktion</b> (<code>+ - * /</code> …)? Direkt durch das Ergebnis ersetzen.',
    ] },
    { h: 'Beispiel 1: nur Rechnen' },
    { stepper: `(+ (* 3 3) (* 4 4))`, all: true, title: '(+ (* 3 3) (* 4 4))' },
    { h: 'Beispiel 2: mit eigener Funktion' },
    { anno: `(define quadrat\n  (lambda [x]\n    (* x x)))\n(quadrat 5)`, parts: [['(quadrat 5)', 'Schritt 1: <code>quadrat</code> wird durch <code>(lambda [x] (* x x))</code> ersetzt.'], ['[x]', 'Schritt 2: Platzhalter <code>x</code> bekommt den Wert 5 …'], ['(* x x)', '… also wird daraus <code>(* 5 5)</code>.'], ['*', 'Schritt 3: <code>(* 5 5)</code> = <b>25</b>.']] },
    { stepper: `(define quadrat\n  (lambda [x]\n    (* x x)))\n(quadrat 5)`, all: true, title: '(quadrat 5)' },
    { tip: 'Schreib jede Zeile mit <b>=</b> darunter. Ändere pro Zeile nur <b>eine</b> Stelle – genau wie hier.' },
  ],
  warmup: [
    { q: { t: 'order', q: 'Bringe die Schritte von <code>(* (+ 2 3) 4)</code> in die richtige Reihenfolge:', lines: ['(* (+ 2 3) 4)', '(* 5 4)', '20'] } },
    { q: { t: 'order', q: 'Bringe die Schritte von <code>(+ (* 3 3) (* 4 4))</code> in die richtige Reihenfolge:', lines: ['(+ (* 3 3) (* 4 4))', '(+ 9 (* 4 4))', '(+ 9 16)', '25'] } },
    { q: { t: 'mc', q: 'Was ist bei <code>(- (* 2 5) 3)</code> der <b>erste</b> Ersetzungsschritt?', o: ['<code>(- 10 3)</code>', '<code>(* 2 2)</code>', '<code>7</code>'], a: 0, fixed: true } },
    { q: { t: 'predict', code: `(define doppelt\n  (lambda [n]\n    (* 2 n)))\n(doppelt (+ 1 2))` } },
  ],
},

k3l2: {
  easy: [
    { www: {
      was: '<b>Wert</b> = was herauskommt. <b>Typ</b> = welche Art von Ding das ist (Zahl, Wahrheitswert, Symbol, Liste, Funktion …).',
      warum: 'In der Klausur sollst du für Ausdrücke „Wert und Typ" angeben – auch für knifflige.',
      wofuer: 'Um zu verstehen, was ein Ausdruck wirklich liefert – und um Fehler wie „erwartet Zahl, bekam Symbol" zu verstehen.',
      alltag: '<b>Paket beim Postamt</b>: Der Inhalt ist der Wert (z. B. ein Buch), die Paketart ist der Typ (Brief, Päckchen, Paket).' } },
    { table: { head: ['Ausdruck', 'Wert', 'Typ'], rows: [
      ['<code>(+ 2 3)</code>', '5', 'Zahl (number)'],
      ['<code>(> 3 2)</code>', '#true', 'Wahrheitswert (boolean)'],
      ["<code>'apfel</code>", 'apfel', 'Symbol'],
      ['<code>(list 1 2)</code>', '(list 1 2)', 'Liste'],
      ['<code>(lambda [x] x)</code>', 'eine Funktion', 'number -> number (Vertrag)'],
      ['<code>+</code>', 'primitive Funktion', 'number number -> number'],
    ] } },
    { h: 'Pseudofunktionen – die Sonderlinge' },
    { p: '<code>define</code>, <code>lambda</code>, <code>cond</code>, <code>and</code>, <code>or</code>, <code>let</code> sehen aus wie Funktionen, haben aber <b>eigene Auswertungsregeln</b>. Beispiel: <code>cond</code> rechnet nicht alle Teile aus, sondern nur bis zur ersten passenden Bedingung.' },
    { warn: 'Ein eingebauter Name wie <code>+</code> ohne Klammern ist eine <b>primitive Funktion</b> – kein Fehler! Und mit <code>let</code> kann man ihm kurzzeitig eine andere Bedeutung geben.' },
    { code: `(let [(plus -)]\n  (plus 10 3))` },
  ],
  warmup: [
    { q: { t: 'match', q: 'Ordne den Typ zu:', pairs: [['<code>42</code>', 'Zahl'], ['<code>#false</code>', 'Wahrheitswert'], ["<code>'hallo</code>", 'Symbol'], ['<code>(list 1 2)</code>', 'Liste']] } },
    { q: { t: 'predict', code: `(> 5 3)` } },
    { q: { t: 'mc', q: 'Welchen Typ hat <code>(lambda [x] (* x 2))</code>?', o: ['Funktion: number -> number', 'Zahl', 'Symbol'], a: 0, fixed: true } },
  ],
},

/* ---------------- Kapitel 4 ---------------- */
k4l1: {
  easy: [
    { www: {
      was: 'Ein <b>Vergleich</b> stellt eine Ja/Nein-Frage. Die Antwort ist immer <code>#true</code> (ja) oder <code>#false</code> (nein).',
      warum: 'Ohne Ja/Nein-Fragen kann ein Programm keine Entscheidungen treffen.',
      wofuer: 'Bedingungen wie „Ist das Alter mindestens 18?" oder „Ist der Preis unter 10 €?"',
      alltag: '<b>Türsteher</b>: „Bist du 18?" – ja oder nein. Es gibt keine dritte Antwort.' } },
    { table: { head: ['Zeichen', 'Frage', 'Beispiel', 'Ergebnis'], rows: [
      ['<code>&lt;</code>', 'kleiner?', '<code>(&lt; 3 5)</code>', '#true'],
      ['<code>&gt;</code>', 'größer?', '<code>(&gt; 3 5)</code>', '#false'],
      ['<code>=</code>', 'gleich (Zahlen)?', '<code>(= 4 4)</code>', '#true'],
      ['<code>&lt;=</code> / <code>&gt;=</code>', 'kleiner/größer <b>oder gleich</b>?', '<code>(&gt;= 18 18)</code>', '#true'],
    ] } },
    { h: 'Fragen verknüpfen: and, or, not' },
    { ul: [
      '<code>and</code> → <b>alle</b> müssen stimmen: <code>(and (&gt; 5 3) (&lt; 5 10))</code> → #true',
      '<code>or</code> → <b>mindestens eine</b> muss stimmen: <code>(or (= 1 2) (= 2 2))</code> → #true',
      '<code>not</code> → dreht um: <code>(not #true)</code> → #false',
    ] },
    { anno: `(and (>= alter 13) (<= alter 19))`, parts: [['and', 'Beide Fragen müssen stimmen.'], ['(>= alter 13)', 'Frage 1: mindestens 13?'], ['(<= alter 19)', 'Frage 2: höchstens 19?'], ['(and', 'Zusammen: „Ist die Person ein Teenager?"']] },
  ],
  warmup: [
    { q: { t: 'predict', code: `(< 3 5)` } },
    { q: { t: 'predict', code: `(= 4 5)` } },
    { q: { t: 'predict', code: `(and (> 5 3) (< 5 10))` } },
    { q: { t: 'predict', code: `(or (= 1 2) (> 1 2))` } },
    { q: { t: 'predict', code: `(not (> 2 1))` } },
    { ex: { title: 'Mini-Aufgabe: volljährig?', task: 'Schreibe eine Funktion <code>volljaehrig?</code>, die zu einem Alter <code>#true</code> liefert, wenn es mindestens 18 ist.', starter: `(define volljaehrig?\n  (lambda [alter]\n    ...))`, tests: [['(volljaehrig? 18)', '#true'], ['(volljaehrig? 17)', '#false'], ['(volljaehrig? 40)', '#true']], solution: `(define volljaehrig?\n  (lambda [alter]\n    (>= alter 18)))` } },
  ],
},

k4l2: {
  easy: [
    { www: {
      was: '<code>cond</code> trifft <b>Entscheidungen</b> (Wenn-Dann-Logik): Je nach Fall kommt ein anderes Ergebnis heraus.',
      warum: 'Damit das Programm unterschiedlich auf Eingaben reagiert.',
      wofuer: 'Verschiedene Fälle behandeln: Noten, Preisstufen, Temperaturen, …',
      alltag: '<b>Ampel</b>: Wenn rot → stehen. Wenn grün → gehen. Sonst → warten.' } },
    { bauplan: '(cond\n  [(Bedingung1) Ergebnis1]\n  [(Bedingung2) Ergebnis2]\n  [else Ergebnis3])', rules: [
      'Prüft die Bedingungen <b>nacheinander</b>',
      'Geht streng <b>von oben nach unten</b>',
      'Das <b>erste</b> passende Ergebnis wird genommen – der Rest wird ignoriert',
      '<code>else</code> → „sonst" (wenn nichts anderes gepasst hat), steht immer <b>ganz unten</b>',
      'Jeder Fall steht in eckigen Klammern <code>[Frage Antwort]</code>',
    ] },
    { h: 'Beispiel: Temperatur bewerten' },
    { anno: `(define wetter\n  (lambda [temp]\n    (cond\n      [(< temp 10) 'kalt]\n      [(> temp 25) 'heiss]\n      [else 'warm])))`, parts: [['(< temp 10)', 'Fall 1: unter 10 Grad? Dann …'], ["'kalt", '… ist das Ergebnis <code>kalt</code>.'], ['(> temp 25)', 'Fall 2: über 25 Grad? Dann <code>heiss</code>.'], ["[else 'warm]", 'Sonst (also 10 bis 25 Grad): <code>warm</code>.']] },
    { code: `(define wetter\n  (lambda [temp]\n    (cond\n      [(< temp 10) 'kalt]\n      [(> temp 25) 'heiss]\n      [else 'warm])))\n\n(wetter 5)\n(wetter 30)\n(wetter 18)`, step: true },
    { tip: '<b>Grenzfälle testen!</b> Was passiert bei genau 10 und genau 25? Hier: <code>warm</code>, weil weder „unter 10" noch „über 25" stimmt.' },
  ],
  warmup: [
    { q: { t: 'predict', code: `(cond\n  [(> 3 5) 'a]\n  [(< 3 5) 'b]\n  [else 'c])` } },
    { q: { t: 'predict', code: `(cond\n  [(= 1 2) 'ja]\n  [else 'nein])` } },
    { q: { t: 'tf', q: 'Wenn mehrere Bedingungen in einem <code>cond</code> stimmen, gewinnt die <b>erste</b>.', a: true } },
    { ex: { title: 'Aufgabe: Ampel', task: "Schreibe <code>ampel</code>: Bei <code>'rot</code> soll <code>'stehen</code> herauskommen, bei <code>'gruen</code> <code>'gehen</code>, sonst <code>'warten</code>. Tipp: Symbole vergleichst du mit <code>symbol=?</code>.", starter: `(define ampel\n  (lambda [farbe]\n    (cond\n      [... ...]\n      [... ...]\n      [else ...])))`, tests: [["(ampel 'rot)", "'stehen"], ["(ampel 'gruen)", "'gehen"], ["(ampel 'gelb)", "'warten"]], mustUse: ['cond'], solution: `(define ampel\n  (lambda [farbe]\n    (cond\n      [(symbol=? farbe 'rot) 'stehen]\n      [(symbol=? farbe 'gruen) 'gehen]\n      [else 'warten])))` } },
  ],
},

/* ---------------- Kapitel 5 ---------------- */
k5l1: {
  easy: [
    { www: {
      was: 'Mehrere Werte zu <b>einem Paket schnüren</b> (Datenabstraktion). Mit <code>define-struct</code> baust du dir einen eigenen Datentyp.',
      warum: 'Ordnung statt Chaos: Statt drei loser Werte hast du ein Ding, das alles enthält.',
      wofuer: 'Dinge abbilden, die mehrere Eigenschaften haben: Person (Name, Alter), Auto (Marke, Farbe), Punkt (x, y).',
      alltag: '<b>Auto</b>: Statt drei loser Werte „Audi", „grau", 150 PS hast du <i>ein</i> Auto mit genau diesen Eigenschaften.' } },
    { bauplan: '(define-struct NAME [EIGENSCHAFT1 EIGENSCHAFT2])', rules: [
      'Baut einen neuen Daten-Typ (das <b>Skelett</b>)',
      '<code>make-NAME</code> → erstellt ein Paket (füllt das Skelett mit Werten)',
      '<code>NAME-EIGENSCHAFT</code> → liest einen Wert aus dem Paket aus',
      '<code>NAME?</code> → prüft, ob etwas so ein Paket ist',
      'Diese Funktionen entstehen <b>automatisch</b> – du musst sie nicht selbst schreiben',
    ] },
    { h: 'Beispiel: Ein Auto' },
    { anno: `(define-struct auto [marke farbe])\n(define mein-auto (make-auto "Audi" "grau"))\n(auto-marke mein-auto)`, parts: [['(define-struct auto [marke farbe])', 'Skelett: Ein Auto hat eine Marke und eine Farbe.'], ['(make-auto "Audi" "grau")', '<b>Konstruktor:</b> baut ein konkretes Auto.'], ['(define mein-auto', 'Wir geben dem Auto einen Namen.'], ['(auto-marke mein-auto)', '<b>Selektor:</b> holt die Marke heraus → <code>"Audi"</code>.']] },
    { code: `(define-struct auto [marke farbe])\n(define mein-auto (make-auto "Audi" "grau"))\n(auto-marke mein-auto)\n(auto-farbe mein-auto)\n(auto? mein-auto)\n(auto? 42)`, box: true },
  ],
  warmup: [
    { q: { t: 'predict', code: `(define-struct punkt [x y])\n(punkt-x (make-punkt 3 4))` } },
    { q: { t: 'predict', code: `(define-struct punkt [x y])\n(punkt-y (make-punkt 3 4))` } },
    { q: { t: 'mc', q: 'Welche Funktion erzeugt <code>(define-struct buch [titel jahr])</code> <b>nicht</b> automatisch?', o: ['<code>buch-alter</code>', '<code>make-buch</code>', '<code>buch-titel</code>', '<code>buch?</code>'], a: 0, fixed: true } },
    { ex: { title: 'Aufgabe: Punkt', task: '1. Lege eine Struktur <code>punkt</code> mit <code>x</code> und <code>y</code> an. 2. Erstelle einen Punkt bei x = 3 und y = 4 und nenne ihn <code>p</code>. 3. Lies als letzten Ausdruck die x-Koordinate von <code>p</code> aus.', starter: '', tests: [['(punkt-y p)', '4'], ['__last', '3']], mustUse: ['define-struct', 'make-punkt'], solution: `(define-struct punkt [x y])\n(define p (make-punkt 3 4))\n(punkt-x p)` } },
    { ex: { title: 'Aufgabe: Buch', task: 'Definiere eine Struktur <code>buch</code> mit <code>titel</code>, <code>autor</code>, <code>jahr</code> und schreibe <code>buch-alter</code>, die das Alter eines Buches im Jahr 2024 berechnet.', starter: '', tests: [['(buch-alter (make-buch "Harry Potter" "J.K. Rowling" 1997))', '27'], ['(buch-alter (make-buch "Neu" "X" 2024))', '0']], mustUse: ['define-struct'], solution: `(define-struct buch [titel autor jahr])\n(define buch-alter\n  (lambda [b]\n    (- 2024 (buch-jahr b))))` } },
  ],
},

k5l2: {
  easy: [
    { www: {
      was: 'Ein <b>Test</b> vergleicht das Ergebnis deines Codes mit dem, was herauskommen <b>soll</b>.',
      warum: 'Fehler sofort finden – statt zu raten.',
      wofuer: 'Sicher programmieren: Jede Funktion bekommt ein paar Beispiele, die stimmen müssen (Regel 3).',
      alltag: '<b>Wecker-Test</b>: „Klingelt er um 7:00?" → ja oder nein.' } },
    { bauplan: '(check-expect (DEIN-CODE) ERWARTUNG)', rules: [
      'Vergleicht das Ergebnis mit dem Ziel',
      'Stimmt es → Test bestanden ✓, sonst siehst du, was <b>stattdessen</b> herauskam',
      'Bei Kommazahlen: <code>(check-within ausdruck erwartung toleranz)</code>',
      'Tests dürfen <b>vor</b> der Funktion stehen – Racket führt sie erst am Ende aus',
    ] },
    { anno: `(check-expect (* 3 4) 12)`, parts: [['check-expect', 'Prüfe, ob …'], ['(* 3 4)', '… diese Rechnung …'], ['12', '… genau dieses Ergebnis liefert.']] },
    { code: `(check-expect (* 3 4) 12)\n(check-expect (+ 1 1) 3)  ; absichtlich falsch\n(check-within (sqrt 2) 1.414 0.001)` },
  ],
  warmup: [
    { q: { t: 'mc', q: 'Welcher Test prüft, ob <code>(* 3 4)</code> 12 ergibt?', o: ['<code>(check-expect (* 3 4) 12)</code>', '<code>(check-expect 12 (3 * 4))</code>', '<code>(= (* 3 4) 12)</code> – das ist ein Test'], a: 0, fixed: true } },
    { ex: { title: 'Mini-Aufgabe: Test schreiben', task: 'Schreibe einen Test, der prüft, dass <code>(* 3 4)</code> den Wert 12 hat.', starter: '', tests: [], mustUse: ['check-expect'], solution: `(check-expect (* 3 4) 12)` } },
    { ex: { title: 'Mini-Aufgabe: Test für eine Funktion', task: 'Schreibe zwei Tests für <code>verdoppeln</code>: einen für 0 und einen für 5.', starter: `(define verdoppeln\n  (lambda [x]\n    (* 2 x)))\n\n`, tests: [['(verdoppeln 5)', '10']], mustUse: ['check-expect'], solution: `(define verdoppeln\n  (lambda [x]\n    (* 2 x)))\n(check-expect (verdoppeln 0) 0)\n(check-expect (verdoppeln 5) 10)` } },
  ],
},

k5l3: {
  easy: [
    { www: {
      was: '<b>Gemischte Daten</b>: Ein Wert kann <b>eine von mehreren Arten</b> sein – z. B. ein Kreis <i>oder</i> ein Rechteck.',
      warum: 'Das Programm muss je nach Art anders reagieren.',
      wofuer: 'Formen (Kreis/Rechteck), Konten (Giro/Spar), Post (Brief/Paket).',
      alltag: '<b>Post</b>: Einen Brief wirfst du in den Schlitz, ein Paket gibst du am Schalter ab. Erst schauen, was es ist – dann handeln.' } },
    { bauplan: '(cond\n  [(art1? x) ...]\n  [(art2? x) ...])', rules: [
      'Erst prüfen, <b>was für Daten</b> vorliegen – mit Prädikaten wie <code>kreis?</code>, <code>number?</code>, <code>string?</code>',
      'Für jede Art eine Zeile im <code>cond</code> (Regel 9)',
      'Für jede Art mindestens einen Test',
    ] },
    { code: `(define was-ist-das\n  (lambda [x]\n    (cond\n      [(number? x) "Zahl"]\n      [(string? x) "Text"]\n      [else "Unbekannt"])))\n\n(was-ist-das 5)\n(was-ist-das "Hallo")\n(was-ist-das 'apfel)` },
    { h: 'Mit Strukturen' },
    { code: `(define-struct kreis [radius])\n(define-struct rechteck [breite hoehe])\n\n(define flaeche\n  (lambda [form]\n    (cond\n      [(kreis? form) (* 3.14 (kreis-radius form) (kreis-radius form))]\n      [(rechteck? form) (* (rechteck-breite form) (rechteck-hoehe form))])))\n\n(flaeche (make-rechteck 2 3))` },
  ],
  warmup: [
    { q: { t: 'predict', code: `(number? 5)` } },
    { q: { t: 'predict', code: `(string? 5)` } },
    { ex: { title: 'Mini-Logik mit cond', task: 'Schreibe <code>art</code>: Ist <code>x</code> eine Zahl, liefere <code>"Zahl"</code>, sonst <code>"Unbekannt"</code>.', starter: `(define art\n  (lambda [x]\n    (cond\n      [... ...]\n      [else ...])))`, tests: [['(art 7)', '"Zahl"'], ['(art "hi")', '"Unbekannt"'], ["(art 'a)", '"Unbekannt"']], mustUse: ['number?'], solution: `(define art\n  (lambda [x]\n    (cond\n      [(number? x) "Zahl"]\n      [else "Unbekannt"])))` } },
  ],
},
});
