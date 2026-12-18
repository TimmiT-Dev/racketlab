/* Lerninhalte Kapitel 1–4 (Folien EidP01–EidP05) */
(window.CHAPTERS = window.CHAPTERS || []).push(
/* =================================================================== */
{ id: 'k1', no: 1, title: 'Grundlagen', sub: 'Programme, Sprachen, Racket, Ausdrücke', slides: 'EidP01, EidP02', badge: 'k1', lessons: [
{
  id: 'k1l1', title: 'Was ist Programmieren?', slides: 'EidP01, EidP02', exam: true,
  goal: 'Du kannst erklären, was ein Programm und eine Programmiersprache ist, kennst die Abstraktionsebenen (Maschinencode bis Hochsprache) und kannst <b>Syntax, Semantik und Pragmatik</b> sicher unterscheiden – das wird in der Klausur fast immer als Richtig/Falsch-Aufgabe abgefragt.',
  explain: [
    `Ein <b>Programm</b> ist eine Folge von Anweisungen an eine Maschine, die diese „versteht" und ausführen kann. Das Problem: Ein Computer kann von sich aus nur sehr einfache Dinge – eine Zahl in eine Speicherstelle legen, zwei Zahlen addieren, zu einer anderen Zeile springen.`,
    { ana: `Stell dir einen sehr fleißigen, aber völlig fantasielosen Koch vor. Er kennt nur Befehle wie „nimm Topf", „gieß 100 ml Wasser ein", „warte 1 Minute". Willst du Spaghetti, musst du hunderte solcher Mini-Befehle aufschreiben. Eine <b>Hochsprache</b> ist wie ein Rezeptbuch: Du schreibst „koche Spaghetti al dente", und ein Übersetzer zerlegt das in die Mini-Befehle.` },
    { h: 'Abstraktionsebenen' },
    { table: { head: ['Ebene', 'Was ist das?', 'Beispiel'], rows: [
      ['Maschinencode', 'Befehle als Bitmuster – das, was der Prozessor direkt ausführt', '<code>10110000 01100001</code>'],
      ['Assemblersprache', 'Dieselben Befehle, aber mit symbolischen Namen statt Bits', '<code>MOV AL, 61h</code>'],
      ['Höhere (problemorientierte) Sprache', 'Mächtige Konstrukte, unabhängig von einem bestimmten Rechner, an den Bedürfnissen eines Anwendungsbereichs orientiert', '<code>(dotimes [n 10] (beep))</code>'],
    ] } },
    `Programme in einer Hochsprache heißen <b>Quellprogramm</b> (source code). Ein Übersetzer (Compiler/Interpreter) macht daraus etwas Ausführbares.`,
    { h: 'Programmierparadigmen' },
    `Es gibt verschiedene „Denkweisen" (Paradigmen) zum Programmieren:`,
    { ul: [
      '<b>Objektorientiert</b> (heute vorherrschend): Java, C#, C++',
      '<b>Logisch</b>: Prolog – modelliert logisches Schließen',
      '<b>Funktional</b>: Racket – Probleme werden gelöst, indem man <b>Funktionen definiert und aufruft</b>. Orientiert sich stark an der Mathematik.',
    ] },
    `<b>Racket</b> ist ein Dialekt von <b>Scheme</b>, Scheme ist eine Variante von <b>Lisp</b> (Ende der 1950er, John McCarthy). Seit 2010 heißt die Sprache Racket. <b>DrRacket</b> ist die Entwicklungsumgebung (IDE). Sie arbeitet nach dem Prinzip <b>REPL</b> – <i>read-eval-print loop</i>: Ausdruck lesen, auswerten, Ergebnis ausgeben, wieder von vorn.`,
    { h: 'Syntax, Semantik, Pragmatik' },
    { table: { head: ['Begriff', 'Bedeutung', 'Merksatz'], rows: [
      ['<b>Syntax</b>', 'Menge von Regeln, die die <b>Struktur</b> von Programmen bestimmen: Welche Elemente gibt es, wie setzt man sie korrekt zusammen?', '„Wie schreibe ich es richtig auf?" (Grammatik)'],
      ['<b>Semantik</b>', 'Menge von Verhaltensregeln, die die <b>Bedeutung/Wirkung</b> syntaktisch korrekter Programme festlegen', '„Was passiert, wenn es ausgeführt wird?"'],
      ['<b>Pragmatik</b>', 'Die <b>Absicht des Programmierers</b> und wie man die Ausdrucksmittel sinnvoll für Lösungen nutzt', '„Wozu und wie gut setze ich es ein?"'],
    ] } },
    { exam: `Eine typische Falle: „Die Semantik einer Programmiersprache bestimmt, welche Intention ein Programmierer mit einem Programm verfolgt." → <b>falsch</b>! Die Intention ist die <b>Pragmatik</b>. Die Semantik ist die Bedeutung/Wirkung.` },
  ],
  syntax: [
    `In Racket sieht man die Syntax sofort: Alles ist ein <b>Ausdruck</b>. Ein zusammengesetzter Ausdruck steht in Klammern, <b>zuerst</b> kommt der Operator, <b>dann</b> die Operanden.`,
    { anno: `(* (/ 4500 150) 7)`, parts: [['(', 'Öffnende Klammer: Hier beginnt ein Funktionsaufruf.'], ['*', 'Der <b>Operator</b> (die Funktion) steht immer zuerst: Multiplikation.'], ['(/ 4500 150)', 'Erster Operand – selbst wieder ein Ausdruck: 4500 geteilt durch 150 = 30.'], ['7', 'Zweiter Operand: die Zahl 7.']] },
    `Syntaktisch falsch wäre z. B. <code>(4500 / 150)</code> – der Operator muss vorne stehen. Ein syntaktisch korrekter Ausdruck kann aber trotzdem einen Fehler bei der Auswertung liefern, z. B. <code>(/ 1 0)</code>: Die <i>Syntax</i> stimmt, die <i>Semantik</i> (Division durch 0) ist nicht definiert.`,
  ],
  steps: [
    `Probier es aus: Der erste Ausdruck ist korrekt, der zweite ist syntaktisch korrekt, aber bei der Auswertung gibt es einen Fehler.`,
    { code: `(* (/ 4500 150) 7)`, step: true },
    { code: `(/ 1 0)`, err: true },
  ],
  mistakes: [
    { t: 'Syntax und Semantik verwechseln', bad: `;; "Syntax = was das Programm bedeutet"`, good: `;; Syntax   = Struktur/Grammatik\n;; Semantik = Bedeutung/Wirkung\n;; Pragmatik = Absicht des Programmierers`, why: 'Merke die Reihenfolge: Erst muss etwas richtig <b>aufgeschrieben</b> sein (Syntax), dann hat es eine <b>Bedeutung</b> (Semantik), und dahinter steht eine <b>Absicht</b> (Pragmatik).' },
    { t: '„Ein syntaktisch korrekter Ausdruck liefert immer das gewünschte Ergebnis"', bad: `(/ 1 0)  ; syntaktisch korrekt ...`, good: `;; ... trotzdem Fehler: Division durch Null\n;; und ob es das GEWÜNSCHTE Ergebnis ist,\n;; hängt von der Absicht ab`, why: 'Diese Aussage kam in der Klausur 2021 vor – sie ist <b>falsch</b>.' },
  ],
  exercises: [
    { id: 'k1l1e1', title: 'Dein erster Racket-Ausdruck', task: `Eine Tankfüllung kostet 4500 Cent, ein Liter 150 Cent. Pro Liter fallen 7 Cent Ökosteuer an. Schreibe <b>einen</b> Racket-Ausdruck, der die Ökosteuer der Tankfüllung berechnet (Liter = Preis der Füllung / Literpreis, dann mal 7).`, starter: `;; Schreibe deinen Ausdruck hier:\n`, tests: [['__last', '210']], hints: ['Wie viele Liter sind es? <code>(/ 4500 150)</code>', 'Das Ergebnis davon multiplizierst du mit 7: <code>(* ... 7)</code> – setze den Ausdruck aus Hinweis 1 an die Stelle von <code>...</code>.'], solution: `(* (/ 4500 150) 7)` },
  ],
  quiz: [
    { t: 'tf', q: 'Die Syntax einer Programmiersprache besteht aus einer Menge von Regeln, die die Struktur ihrer Programme bestimmt.', a: true, why: 'Genau so steht es in den Folien (EidP01-21).' },
    { t: 'tf', q: 'Die Semantik einer Programmiersprache bestimmt, welche Intention ein Programmierer mit einem Programm verfolgt.', a: false, why: 'Die Intention ist die <b>Pragmatik</b>. Die Semantik legt die Bedeutung bzw. Wirkung fest.' },
    { t: 'tf', q: 'Racket ist eine recht alte Programmiersprache, die auf Konzepten aus C aufbaut.', a: false, why: 'Racket stammt von Scheme und damit von <b>Lisp</b> ab, nicht von C.' },
    { t: 'tf', q: 'Funktionale Programme bestehen aus der Definition und dem Aufruf von Funktionen.', a: true, why: 'Das ist die Kernidee der funktionalen Programmierung.' },
    { t: 'mc', q: 'Was unterscheidet eine problemorientierte (höhere) Sprache von Maschinensprache?', o: ['Ihre Konstrukte sind mächtiger, verbergen Hardware-Details und sind unabhängig von einem bestimmten Rechner', 'Sie ist schneller, weil sie direkt vom Prozessor ausgeführt wird', 'Sie besteht aus Bitmustern', 'Sie hat genau dieselbe Befehlsliste wie die Maschine'], a: 0, why: 'Assembler hat dieselbe Befehlsliste wie die Maschine; Hochsprachen abstrahieren davon.' },
    { t: 'match', q: 'Ordne zu:', pairs: [['Syntax', 'Struktur / Grammatik'], ['Semantik', 'Bedeutung / Wirkung'], ['Pragmatik', 'Absicht des Programmierers'], ['REPL', 'read-eval-print loop']] },
  ],
  summary: ['Ein Programm ist eine Folge von Anweisungen an eine Maschine; Programmiersprachen sind formale Sprachen dafür.', 'Maschinencode → Assembler → Hochsprache: steigende Abstraktion.', 'Racket ist funktional (Lisp → Scheme → Racket). DrRacket arbeitet als REPL.', '<b>Syntax</b> = Struktur, <b>Semantik</b> = Bedeutung, <b>Pragmatik</b> = Absicht.'],
},
{
  id: 'k1l2', title: 'Ausdrücke & Präfixnotation', slides: 'EidP02',
  goal: 'Du kannst Rechenausdrücke in Racket-Schreibweise übersetzen, auch tief verschachtelte, und weißt, wie Racket sie von innen nach außen ausrechnet. Du kennst die Zahlenarten in Racket.',
  explain: [
    `In der Schule schreibst du <code>3 + 4</code>. In Racket schreibst du <code>(+ 3 4)</code>. Das nennt man <b>Präfixnotation</b>: Der Operator steht <b>vor</b> den Operanden, und alles ist in Klammern.`,
    { ana: `Denk an eine Bestellung im Restaurant: „<b>Addiere</b> mir bitte 3 und 4." Erst sagst du, <i>was</i> gemacht werden soll, dann <i>womit</i>. Die Klammer ist der Bestellzettel – alles, was auf einem Zettel steht, gehört zu einer Bestellung.` },
    `Die Grundform jedes Aufrufs ist immer gleich:`,
    { code: `;; (operator operand-1 operand-2 ... operand-n)\n(+ 1 2 3)\n(* 3 4 5)\n(/ 9 3)\n(/ 3 9)`, title: 'Grundform – beliebig viele Operanden' },
    `Vorteil: Keine Regeln für „Punkt vor Strich" nötig – die Klammern legen alles eindeutig fest. Und <code>+</code> darf beliebig viele Operanden haben.`,
    { h: 'Zahlen in Racket' },
    { table: { head: ['Art', 'Beispiele', 'Hinweis'], rows: [['ganze Zahlen', '<code>42</code>, <code>-12</code>', ''], ['rationale Zahlen (Brüche)', '<code>2/3</code>, <code>8/7</code>', 'werden <b>exakt</b> gerechnet'], ['Dezimalzahlen', '<code>3.14159</code>, <code>6.0</code>, <code>2.1E7</code>', 'Dezimal<b>punkt</b>, kein Komma! 2.1E7 = 2,1·10⁷']] } },
    `Zahlen werden zu sich selbst ausgewertet („self-evaluating"). <code>(/ 3 9)</code> ergibt den exakten Bruch 1/3 – DrRacket zeigt ihn als <b>0.3̅</b> (mit Periodenstrich) an. Ungenaue Zahlen (z. B. Ergebnis von <code>sqrt</code>) zeigt DrRacket mit <code>#i</code> davor.`,
    { code: `(/ 3 9)\n(/ 5 2)\n(sqrt 16)\n(sqrt 2)` },
  ],
  syntax: [
    `So übersetzt du eine Formel Schritt für Schritt. Beispiel: (2 + 2) · ((3 + 5) · (30 / 10)) / 2`,
    { anno: `(* (+ 2 2) (/ (* (+ 3 5) (/ 30 10)) 2))`, parts: [['*', 'Äußerster Operator: Das Ganze ist ein Produkt.'], ['(+ 2 2)', 'Erster Faktor: 2 + 2'], ['(/ (* (+ 3 5) (/ 30 10)) 2)', 'Zweiter Faktor: ein Bruch mit Zähler (* …) und Nenner 2'], ['(* (+ 3 5) (/ 30 10))', 'Zähler: (3+5) · (30/10)']] },
    { tip: `Arbeite von außen nach innen: Was ist die <i>letzte</i> Rechnung, die man ausführen würde? Diese Operation kommt ganz nach außen. Dann ihre Operanden – jeder ist wieder ein Ausdruck.` },
  ],
  steps: [
    `Racket rechnet einen Ausdruck, indem es Teilausdrücke durch ihre Werte ersetzt – immer den <b>am weitesten links stehenden Teilausdruck, der schon ausgerechnet werden kann</b>. Klick dich durch:`,
    { stepper: `(* (+ 2 2) (/ (* (+ 3 5) (/ 30 10)) 2))`, title: 'verschachtelter Ausdruck' },
  ],
  mistakes: [
    { t: 'Infix statt Präfix', bad: `(3 + 4)`, good: `(+ 3 4)`, why: 'Nach der öffnenden Klammer muss <b>immer</b> eine Funktion stehen. <code>3</code> ist keine Funktion – Racket meldet „Funktionsaufruf: … erwartet eine Funktion".' },
    { t: 'Zu viele Klammern', bad: `((+ 3 4))`, good: `(+ 3 4)`, why: 'Jede Klammer bedeutet „Funktion aufrufen". <code>((+ 3 4))</code> heißt: Rechne <code>(+ 3 4)</code> = 7 aus und rufe dann 7 als Funktion auf – das geht nicht. In Racket sind Klammern nie „nur zur Sicherheit".' },
    { t: 'Dezimalkomma', bad: `(* 2,5 4)`, good: `(* 2.5 4)`, why: 'Racket benutzt wie fast alle Programmiersprachen den Dezimal<b>punkt</b>.' },
  ],
  exercises: [
    { id: 'k1l2e1', title: 'Formel übersetzen', task: `Übersetze die Formel <b>(10 − 4) · (3 + 2) / 3</b> in einen Racket-Ausdruck. (Ergebnis: 10)`, starter: ``, tests: [['__last', '10']], hints: ['Die letzte Rechnung ist die Division durch 3: <code>(/ ... 3)</code>.', 'Der Zähler ist ein Produkt: <code>(* (- 10 4) (+ 3 2))</code>.'], solution: `(/ (* (- 10 4) (+ 3 2)) 3)` },
  ],
  quiz: [
    { t: 'predict', code: `(- 10 (* 2 3))` },
    { t: 'predict', code: `(+ 1 2 3 4)` },
    { t: 'predict', code: `(/ 6 4)`, why: 'Brüche werden exakt gerechnet: 6/4 = 3/2 = 1.5.' },
    { t: 'mc', q: 'Welcher Ausdruck berechnet 2 · 3 + 4?', o: ['<code>(+ (* 2 3) 4)</code>', '<code>(* 2 (+ 3 4))</code>', '<code>(2 * 3 + 4)</code>', '<code>(+ * 2 3 4)</code>'], a: 0 },
    { t: 'predict', code: `((+ 1 2))`, why: '<code>(+ 1 2)</code> ergibt 3, und dann wird versucht, 3 als Funktion aufzurufen → Fehler.' },
    { t: 'order', q: 'Bringe die Auswertungsschritte von <code>(* (+ 1 2) (- 5 1))</code> in die richtige Reihenfolge:', lines: ['(* (+ 1 2) (- 5 1))', '(* 3 (- 5 1))', '(* 3 4)', '12'] },
  ],
  summary: ['Präfixnotation: <code>(operator operand …)</code> – der Operator steht immer vorne.', 'Jede Klammer ist ein Funktionsaufruf – keine „Schutzklammern"!', 'Ausgewertet wird von innen nach außen, jeweils der linkeste auswertbare Teilausdruck.', 'Racket rechnet mit exakten Brüchen; Dezimalpunkt statt Komma.'],
},
] },

/* =================================================================== */
{ id: 'k2', no: 2, title: 'Eigene Funktionen', sub: 'lambda, define und die Aufschreibregeln 1–5', slides: 'EidP02, EidP03', lessons: [
{
  id: 'k2l1', title: 'Funktionen mit lambda und define', slides: 'EidP02',
  goal: 'Du kannst eine eigene Funktion mit <code>lambda</code> beschreiben, sie mit <code>define</code> an einen Namen binden und aufrufen. Du verstehst jedes Teil von <code>(define f (lambda [x] …))</code>.',
  explain: [
    `Bisher haben wir mit festen Zahlen gerechnet. Aber oft ist die <b>Rechenvorschrift</b> immer dieselbe, nur die Zahlen ändern sich. Dann schreiben wir eine <b>Funktion</b>.`,
    { ana: `Eine Funktion ist wie ein Rezept mit Platzhaltern: „Nimm <i>x</i> Eier und verdopple die Menge." Das Rezept allein macht noch keinen Kuchen. Erst wenn du es mit konkreten Zutaten <b>anwendest</b> („mit 3 Eiern"), kommt etwas heraus.` },
    `In Racket passiert die Abstraktion in <b>zwei Schritten</b> (genau so in den Folien):`,
    { ol: ['<b>Berechnungsvorschrift als Funktion</b> aufschreiben – mit <code>lambda</code>', '<b>Funktion an einen Namen binden</b> – mit <code>define</code>'] },
    { code: `;; Schritt 1: eine namenlose Funktion – das Ergebnis ist eine Funktion\n(lambda [preis-fuer-tankfuellung preis-pro-liter]\n  (* (/ preis-fuer-tankfuellung preis-pro-liter) 7))`, title: 'Schritt 1: lambda' },
    `Eine solche Funktion kann man sofort anwenden – sie steht dann an der Stelle des Operators:`,
    { code: `((lambda [preis-fuer-tankfuellung preis-pro-liter]\n   (* (/ preis-fuer-tankfuellung preis-pro-liter) 7))\n 4500 150)`, step: true },
    `Praktischer: Wir geben ihr einen Namen.`,
    { code: `(define oeko-steuer\n  (lambda [preis-fuer-tankfuellung preis-pro-liter]\n    (* (/ preis-fuer-tankfuellung preis-pro-liter) 7)))\n\n(oeko-steuer 4500 150)\n(oeko-steuer 6000 150)`, title: 'Schritt 2: define', step: true },
    { tip: `In DrRacket gibt es auch die Kurzform <code>(define (verdoppeln x) (* x 2))</code>. Sie bedeutet genau dasselbe wie <code>(define verdoppeln (lambda [x] (* x 2)))</code>. Dein Professor benutzt die <b>lambda-Form</b> – gewöhne sie dir für die Klausur an.` },
  ],
  syntax: [
    { anno: `(define verdoppeln\n  (lambda [x]\n    (* x 2)))`, parts: [
      ['define', '<b>Pseudofunktion</b>: bindet einen Wert an einen Namen. Liefert selbst keinen Wert.'],
      ['verdoppeln', 'Der <b>Name</b>, unter dem die Funktion später aufgerufen wird.'],
      ['lambda', 'Pseudofunktion, die eine (namenlose) <b>Funktion</b> erzeugt.'],
      ['[x]', 'Die <b>formalen Parameter</b> – Platzhalter für die späteren Argumente. Eckige Klammern sind Konvention, runde gehen auch.'],
      ['(* x 2)', 'Der <b>Rumpf</b> (die Berechnungsvorschrift). Genau <b>ein</b> Ausdruck. Hier wird x mit 2 multipliziert.'],
      [')))', 'Drei schließende Klammern: für <code>(* …</code>, für <code>(lambda …</code> und für <code>(define …</code>.'],
    ] },
    `Warum diese Reihenfolge? <code>define</code> braucht zwei Dinge: <i>Name</i> und <i>Wert</i>. Der Wert ist hier eine Funktion – und die entsteht durch <code>lambda</code>, das wiederum zwei Dinge braucht: <i>Parameter</i> und <i>Rumpf</i>.`,
    `Beim Aufruf <code>(verdoppeln 5)</code> passiert: Racket schaut nach, was <code>verdoppeln</code> ist (eine Funktion mit Parameter x), ersetzt im Rumpf jedes <code>x</code> durch <code>5</code> und rechnet <code>(* 5 2)</code> = 10.`,
  ],
  steps: [
    { stepper: `(define verdoppeln\n  (lambda [x]\n    (* x 2)))\n\n(verdoppeln (+ 2 3))`, title: '(verdoppeln (+ 2 3))', all: true },
    `Beachte: Zuerst wird das <b>Argument</b> <code>(+ 2 3)</code> zu 5 ausgerechnet, dann wird der Name durch die lambda-Definition ersetzt, dann der Parameter x durch 5.`,
  ],
  mistakes: [
    { t: 'Klammern um den Namen beim Aufruf vergessen', bad: `verdoppeln 5`, good: `(verdoppeln 5)`, why: 'Ohne Klammer ist das kein Aufruf. Racket wertet dann nur <code>verdoppeln</code> (eine Funktion) und <code>5</code> einzeln aus.' },
    { t: 'Mehrere Ausdrücke im Rumpf', bad: `(define f\n  (lambda [x]\n    (* x 2) (+ x 1)))`, good: `(define f\n  (lambda [x]\n    (+ (* x 2) 1)))`, why: 'Ein lambda-Rumpf besteht aus <b>genau einem</b> Ausdruck. Wenn du mehrere Rechnungen brauchst, verschachtle sie.' },
    { t: 'Falsche Anzahl von Argumenten', bad: `(oeko-steuer 4500)`, good: `(oeko-steuer 4500 150)`, why: 'Die Funktion hat zwei Parameter, also braucht jeder Aufruf genau zwei Argumente.' },
  ],
  exercises: [
    { id: 'k2l1e1', title: 'verdoppeln', task: `Definiere eine Funktion <code>verdoppeln</code>, die eine Zahl verdoppelt. Benutze die lambda-Form.`, starter: `(define verdoppeln\n  (lambda [x]\n    ...))\n\n(verdoppeln 21)`, tests: [['(verdoppeln 21)', '42'], ['(verdoppeln 0)', '0'], ['(verdoppeln -3)', '-6'], ['(verdoppeln 1/2)', '1']], hints: ['Im Rumpf steht die Rechnung mit dem Parameter <code>x</code>.', 'Ersetze <code>...</code> durch <code>(* x 2)</code>.'], solution: `(define verdoppeln\n  (lambda [x]\n    (* x 2)))` },
    { id: 'k2l1e2', title: 'Kreisfläche', task: `Schreibe eine Funktion <code>kreis-flaeche</code>, die aus dem Radius r die Fläche 3.14 · r · r berechnet (wie in den Folien mit 3.14).`, starter: `(define kreis-flaeche\n  ...)\n`, tests: [['(kreis-flaeche 1)', '3.14'], ['(kreis-flaeche 10)', '314'], ['(kreis-flaeche 0)', '0']], hints: ['Grundgerüst: <code>(lambda [radius] ...)</code>', 'Rumpf: <code>(* 3.14 (* radius radius))</code>'], solution: `(define kreis-flaeche\n  (lambda [radius]\n    (* 3.14 (* radius radius))))` },
  ],
  quiz: [
    { t: 'predict', code: `(define f (lambda [x y] (- x y)))\n(f 10 3)` },
    { t: 'predict', code: `((lambda [x] (* x x)) 7)` },
    { t: 'predict', q: 'Wert dieses Ausdrucks?', code: `(lambda [x] (* x x))`, why: 'Ein lambda-Ausdruck ohne Anwendung liefert eine <b>Funktion</b> (Typ: Zahl → Zahl). In der Klausur schreibst du als Wert „Funktion".' },
    { t: 'mc', q: 'Was macht <code>define</code>?', o: ['Es bindet einen Wert (z. B. eine Funktion) an einen Namen', 'Es ruft eine Funktion auf', 'Es erzeugt eine Liste', 'Es berechnet den Rumpf sofort und gibt das Ergebnis aus'], a: 0 },
    { t: 'fill', q: 'Vervollständige, sodass <code>(halbieren 10)</code> 5 ergibt:', code: `(define halbieren\n  (___ [n]\n    (/ n ___)))`, a: [['lambda'], ['2']], tests: [['(halbieren 10)', '5'], ['(halbieren 3)', '3/2']] },
    { t: 'bug', q: 'Welche Zeile enthält den Fehler?', code: `(define summe-quadrate\n  (lambda [a b]\n    (+ (* a a) (* b b)\n       (a b))))`, a: 3, why: '<code>(a b)</code> versucht, die Zahl a als Funktion aufzurufen. Außerdem hätte + so drei Operanden.' },
  ],
  summary: ['<code>(lambda [param …] rumpf)</code> erzeugt eine Funktion (Rumpf = genau ein Ausdruck).', '<code>(define name wert)</code> bindet einen Wert an einen Namen – auch Funktionen.', 'Aufruf: <code>(name arg …)</code> – Anzahl der Argumente = Anzahl der Parameter.', 'Beim Aufruf werden die Parameter im Rumpf durch die (ausgewerteten) Argumente ersetzt.'],
},
{
  id: 'k2l2', title: 'Aufschreibregeln, Hilfsfunktionen & Konstanten', slides: 'EidP03', exam: true,
  goal: 'Du kennst die Regeln 1–5 (sprechende Namen, Zweckbestimmung, Tests, Hilfsfunktionen, Konstantendefinitionen) und kannst ein Problem in Hilfsfunktionen zerlegen. Du kannst z. B. eine Umrechnung mph → km/h mit Konstante schreiben (kam in der Klausur!).',
  explain: [
    `Code wird viel öfter <b>gelesen</b> als geschrieben. Deshalb verlangt dein Professor feste Aufschreibregeln – sie bringen in der Klausur Punkte.`,
    { table: { head: ['Regel', 'Inhalt'], rows: [
      ['<b>1 Funktionskopf</b>', 'Aussagekräftige Namen für Funktionen und Variablen („sprechende Bezeichner"): <code>endkapital</code> statt <code>e</code>.'],
      ['<b>2 Zweckbestimmung</b>', 'Ein Satz als Kommentar, der das <b>Resultat in Abhängigkeit der Argumente</b> beschreibt.'],
      ['<b>3 Tests</b>', 'Beispielanwendungen, die Resultat und Erwartungswert vergleichen (später mit <code>check-expect</code>).'],
      ['<b>4 Hilfsfunktionen</b>', 'Für jeden Zusammenhang zwischen Größen aus der Problembeschreibung eine eigene Funktion.'],
      ['<b>5 Konstantendefinitionen</b>', 'Jede Konstante, deren Bedeutung sich nicht aus dem Kontext ergibt, durch einen sprechenden Namen ersetzen.'],
    ] } },
    { ana: `Regel 4 ist wie Arbeitsteilung in einer Küche: Einer macht die Soße, einer die Nudeln, der Chefkoch setzt nur noch zusammen. Wenn sich das Soßenrezept ändert, muss der Chefkoch nichts ändern („prozedurale Abstraktion").` },
    { h: 'Beispiel Vorstadtkino (aus den Folien)' },
    `Bei 5 € Eintritt kommen 120 Zuschauer. Pro 0,10 € weniger kommen 15 mehr. Jede Vorstellung kostet 180 € plus 0,05 € pro Zuschauer. Gesucht: Profit bei gegebenem Preis. Wir rechnen in <b>Cent</b> (vermeidet Rundungsfehler) und machen für jeden Zusammenhang eine Funktion:`,
    { code: `;; Konstanten (Regel 5)
(define fixkosten 18000)
(define kosten-pro-besucher 5)
(define basis-besucherzahl 120)
(define besucher-preis-faktor (/ 15 10))
(define preis-fuer-basis-besucherzahl 500)

;; berechnet die Besucherzahl bei gegebenem
;; Kartenpreis nach empirisch ermittelter Formel
(define besucherzahl
  (lambda [kartenpreis]
    (+ basis-besucherzahl
       (* besucher-preis-faktor
          (- preis-fuer-basis-besucherzahl kartenpreis)))))

;; berechnet die Einnahmen aus dem Produkt
;; von Besucherzahl und Kartenpreis
(define einnahmen
  (lambda [kartenpreis]
    (* (besucherzahl kartenpreis) kartenpreis)))

;; berechnet die Kosten aus Fixkosten und variablen Kosten
(define kosten
  (lambda [kartenpreis]
    (+ fixkosten (* kosten-pro-besucher (besucherzahl kartenpreis)))))

;; berechnet den Profit aus der Differenz zwischen
;; Einnahmen und Kosten bei gegebenem Kartenpreis
(define profit
  (lambda [kartenpreis]
    (- (einnahmen kartenpreis)
       (kosten kartenpreis))))

(= (profit 500) 41400)
(= (profit 400) 88650)
(profit 300)`, title: 'Vorstadtkino mit Hilfsfunktionen und Konstanten', trace: true },
    { tip: `Gegenbeispiel zu Regel 5: In <code>(/ (* grundseite hoehe) 2)</code> ersetzt man die 2 <b>nicht</b> durch einen Namen – ihre Bedeutung ist aus der Formel klar.` },
    { exam: `In deiner Klausur kam: „Funktion mph → km/h umrechnen, Faktor als Konstante." Genau das ist Regel 5 + Regel 2. Den Faktor (1 Meile = 1.609344 km) definierst du mit <code>define</code> als Konstante.` },
  ],
  syntax: [
    { anno: `;; rechnet eine Geschwindigkeit in Meilen pro Stunde
;; in Kilometer pro Stunde um
(define km-pro-meile 1.609344)

(define mph->kmh
  (lambda [mph]
    (* mph km-pro-meile)))`, parts: [
      [';; rechnet', 'Regel 2: Zweckbestimmung als Kommentar (beginnt mit <code>;;</code>).'],
      ['(define km-pro-meile 1.609344)', 'Regel 5: Konstantendefinition. <code>define</code> bindet hier eine <b>Zahl</b> an einen Namen.'],
      ['mph->kmh', 'Regel 1: sprechender Name. In Racket dürfen Namen auch <code>-</code> und <code>></code> enthalten.'],
      ['[mph]', 'Sprechender Parametername statt <code>x</code>.'],
      ['(* mph km-pro-meile)', 'Rumpf: benutzt die Konstante statt der „magischen Zahl" 1.609344.'],
    ] },
  ],
  steps: [
    { stepper: `(define km-pro-meile 1.609344)\n(define mph->kmh\n  (lambda [mph]\n    (* mph km-pro-meile)))\n\n(mph->kmh 50)`, title: '(mph->kmh 50)', all: true },
    `Beachte den Schritt „Der Name km-pro-meile wird durch seinen Wert ersetzt" – Konstanten sind einfach Namen für Werte.`,
  ],
  mistakes: [
    { t: 'Magische Zahlen', bad: `(define mph->kmh\n  (lambda [x] (* x 1.609344)))`, good: `(define km-pro-meile 1.609344)\n(define mph->kmh\n  (lambda [mph] (* mph km-pro-meile)))`, why: 'Wenn die Aufgabe „Faktor als Konstante" sagt, gibt es ohne Konstantendefinition Punktabzug. Außerdem: sprechender Parametername!' },
    { t: 'Alles in eine Funktion stopfen', bad: `(define profit\n  (lambda [p]\n    (- (* (+ 120 (* (/ 15 10) (- 500 p))) p)\n       (+ 18000 (* 5 (+ 120 (* (/ 15 10) (- 500 p))))))))`, good: `(define profit\n  (lambda [kartenpreis]\n    (- (einnahmen kartenpreis)\n       (kosten kartenpreis))))`, why: '„SO NICHT!" (Folie 03-23): Ohne Hilfsfunktionen ist der Code unlesbar und die Besucherformel steht doppelt da.' },
  ],
  exercises: [
    { id: 'k2l2e1', title: 'mph → km/h (Klausuraufgabe)', task: `Schreibe eine Funktion <code>mph->kmh</code>, die eine Geschwindigkeit in Meilen pro Stunde in km/h umrechnet. Lege den Umrechnungsfaktor <b>1.609344</b> als Konstante <code>km-pro-meile</code> an. Schreibe eine Zweckbestimmung als Kommentar.`, starter: `;; Zweckbestimmung:\n;; ...\n\n`, tests: [['(mph->kmh 0)', '0'], ['(mph->kmh 1)', '1.609344'], ['(mph->kmh 100)', '160.9344'], ['km-pro-meile', '1.609344']], mustUse: ['define'], hints: ['Zuerst: <code>(define km-pro-meile 1.609344)</code>', 'Dann: <code>(define mph->kmh (lambda [mph] ...))</code> mit dem Produkt im Rumpf.'], solution: `;; rechnet eine Geschwindigkeit in Meilen pro Stunde\n;; in Kilometer pro Stunde um\n(define km-pro-meile 1.609344)\n\n(define mph->kmh\n  (lambda [mph]\n    (* mph km-pro-meile)))` },
    { id: 'k2l2e2', title: 'Kreisring mit Hilfsfunktion', task: `Schreibe <code>kreis-flaeche</code> (Radius → Fläche mit 3.14) und damit eine Funktion <code>kreisring-flaeche</code>, die aus Außen- und Innenradius die Fläche des Rings berechnet (Regel 4).`, starter: ``, tests: [['(kreisring-flaeche 2 1)', '9.42'], ['(kreisring-flaeche 10 0)', '314'], ['(kreis-flaeche 2)', '12.56']], mustUse: ['kreis-flaeche'], hints: ['Ring = große Kreisfläche − kleine Kreisfläche.', '<code>(- (kreis-flaeche radius-aussen) (kreis-flaeche radius-innen))</code>'], solution: `(define kreis-flaeche\n  (lambda [radius]\n    (* 3.14 (* radius radius))))\n\n(define kreisring-flaeche\n  (lambda [radius-aussen radius-innen]\n    (- (kreis-flaeche radius-aussen)\n       (kreis-flaeche radius-innen))))` },
  ],
  quiz: [
    { t: 'match', q: 'Ordne die Regeln zu:', pairs: [['Regel 1', 'sprechende Bezeichner'], ['Regel 2', 'Zweckbestimmung als Satz'], ['Regel 3', 'Tests / Beispielanwendungen'], ['Regel 4', 'eine Funktion je Zusammenhang'], ['Regel 5', 'Konstanten benennen']] },
    { t: 'tf', q: 'In <code>(/ (* grundseite hoehe) 2)</code> sollte man die 2 nach Regel 5 durch eine Konstante ersetzen.', a: false, why: 'Die Bedeutung der 2 ergibt sich aus dem Kontext (Dreiecksformel). Folie 03-25 nennt genau dieses Gegenbeispiel.' },
    { t: 'predict', code: `(define fixkosten 18000)\n(define kosten (lambda [besucher] (+ fixkosten (* 5 besucher))))\n(kosten 120)` },
    { t: 'mc', q: 'Was beschreibt eine gute Zweckbestimmung (Regel 2)?', o: ['Das Resultat der Funktion in Abhängigkeit von ihren Argumenten', 'Wie die Funktion intern rechnet, Zeile für Zeile', 'Wer die Funktion geschrieben hat', 'Welche Tests es gibt'], a: 0 },
  ],
  summary: ['Regel 1: sprechende Namen. Regel 2: Zweckbestimmung. Regel 3: Tests.', 'Regel 4: Für jeden Zusammenhang eine (Hilfs-)Funktion – Top-down: Hauptfunktion zuerst, Hilfsfunktionen als „Wunschliste".', 'Regel 5: Konstanten mit <code>(define name wert)</code> benennen – aber nur, wenn ihre Bedeutung nicht klar ist.', 'Klausur: „Faktor als Konstante" → Konstantendefinition + Funktion, die sie benutzt.'],
},
] },

/* =================================================================== */
{ id: 'k3', no: 3, title: 'Wie Racket rechnet', sub: 'Ersetzungsmodell, Syntax & Semantik formal', slides: 'EidP04, EidP09', lessons: [
{
  id: 'k3l1', title: 'Das Ersetzungsmodell', slides: 'EidP04, EidP09', exam: true,
  goal: 'Du kannst einen Funktionsaufruf nach dem <b>Ersetzungsmodell</b> Schritt für Schritt auswerten – inklusive <code>cond</code>. Das ist eine Standard-Klausuraufgabe („Werten Sie Schritt für Schritt aus").',
  explain: [
    `Funktionale Sprachen rechnen wie in der Schulmathematik: Man ersetzt einen Teilausdruck durch einen <b>gleichwertigen, einfacheren</b> – so lange, bis nur noch ein Wert übrig ist.`,
    { ana: `Wie beim Bruchrechnen an der Tafel: (3·3) + (2·3·4) + (4·4) = 9 + (2·3·4) + (4·4) = 9 + 24 + (4·4) = … Jede Zeile ist gleich viel wert wie die vorherige, nur einfacher.` },
    { h: 'Die Regel für Funktionsanwendungen' },
    `Für eine Funktion <code>(define f (lambda [x-1 … x-n] exp))</code> gilt:`,
    { tip: `<b>Werte den Rumpf exp aus und ersetze dabei jeden formalen Parameter x-i durch das korrespondierende <u>ausgewertete</u> Argument v-i.</b>`, tt: 'Ersetzungsmodell' },
    { h: 'Die Faustregel für die Reihenfolge' },
    `Vereinfache immer den <b>äußersten und am weitesten links stehenden Teilausdruck, der ausgewertet werden kann</b>. Praktisch heißt das: Bevor eine Funktion angewendet wird, müssen erst ihre Argumente (von links nach rechts) zu Werten werden.`,
    { h: 'Regeln für cond' },
    { ul: ['Ergibt die <b>erste</b> Frage <code>#false</code>: Streiche die erste Klausel.', 'Ergibt die erste Frage <code>#true</code>: Das ganze cond wird durch die zugehörige Antwort ersetzt.', 'Ist nur noch <code>[else exp]</code> übrig: Ersetze das cond durch exp.'] },
    `Beispiel aus den Folien: <code>bf(a,b) = a·a + 2ab + b·b</code>`,
    { stepper: `(define bf\n  (lambda [a b]\n    (+ (* a a) (* 2 a b) (* b b))))\n\n(bf 3 4)`, title: '(bf 3 4)', all: true },
  ],
  syntax: [
    `So schreibst du die Auswertung in der Klausur auf – jede Zeile beginnt mit <code>=</code>:`,
    { code: `;; (f 12 (* 2 3))   mit
;; (define f (lambda [x y]
;;   (cond [(< x y) (- y x)] [(= x y) (+ x y)] [else (- x y)])))
;;
;; (f 12 (* 2 3))
;; = (f 12 6)
;; = ((lambda [x y] (cond [(< x y) (- y x)] ...)) 12 6)
;; = (cond [(< 12 6) (- 6 12)] [(= 12 6) (+ 12 6)] [else (- 12 6)])
;; = (cond [#false (- 6 12)] [(= 12 6) (+ 12 6)] [else (- 12 6)])
;; = (cond [(= 12 6) (+ 12 6)] [else (- 12 6)])
;; = (cond [#false (+ 12 6)] [else (- 12 6)])
;; = (cond [else (- 12 6)])
;; = (- 12 6)
;; = 6`, run: false, title: 'Klausur-Notation' },
    { warn: `Achte auf diese Zwischenschritte – sie bringen Punkte: (1) Argumente zuerst auswerten, (2) Funktionsname durch lambda ersetzen, (3) Parameter einsetzen, (4) jede cond-Frage einzeln zu #true/#false machen, (5) gestrichene Klauseln wirklich weglassen.` },
  ],
  steps: [
    `Die Original-Klausuraufgabe (2018, Aufgabe 5a). Klick dich durch und vergleiche mit deiner eigenen Lösung auf Papier:`,
    { stepper: `(define f\n  (lambda [x y]\n    (cond\n      [(< x y) (- y x)]\n      [(= x y) (+ x y)]\n      [else (- x y)])))\n\n(+ (f 1 2) (f 2 2))`, title: '(+ (f 1 2) (f 2 2))' },
    { stepper: `(define f\n  (lambda [x y]\n    (cond\n      [(< x y) (- y x)]\n      [(= x y) (+ x y)]\n      [else (- x y)])))\n\n(f 12 (* 2 3))`, title: '(f 12 (* 2 3))' },
  ],
  mistakes: [
    { t: 'Argumente zu spät auswerten', bad: `(f 12 (* 2 3))\n= (cond [(< 12 (* 2 3)) ...] ...)`, good: `(f 12 (* 2 3))\n= (f 12 6)\n= ...`, why: 'Racket wertet die Argumente <b>vor</b> der Funktionsanwendung aus (Ersetzung durch das <i>ausgewertete</i> Argument).' },
    { t: 'Mehrere cond-Fragen auf einmal', bad: `= (cond [#false ...] [#true (+ 2 2)] ...)`, good: `= (cond [#false ...] [(= 2 2) ...] ...)\n= (cond [(= 2 2) (+ 2 2)] ...)\n= (cond [#true (+ 2 2)] ...)`, why: 'cond prüft die Fragen <b>der Reihe nach</b>. Erst wenn die erste Frage #false ist und gestrichen wurde, kommt die nächste dran.' },
  ],
  exercises: [
    { id: 'k3l1e1', title: 'Was berechnet f?', task: `Gegeben ist (Klausur 2017, Aufgabe 3):<pre class="code">(define f\n  (lambda [n m]\n    (cond\n      [(< n m) n]\n      [else (f (- n m) m)])))</pre>Probiere <code>(f 5 3)</code>, <code>(f 17 5)</code> und <code>(f 12 4)</code> im Stepper aus. Definiere danach eine Konstante <code>antwort</code> mit dem Symbol, das beschreibt, was f berechnet: <code>'rest</code>, <code>'quotient</code> oder <code>'summe</code>.`, starter: `(define f\n  (lambda [n m]\n    (cond\n      [(< n m) n]\n      [else (f (- n m) m)])))\n\n(f 5 3)\n(f 17 5)\n\n(define antwort ...)`, tests: [['antwort', `'rest`]], hints: ['17 = 3 · 5 + 2. Was liefert (f 17 5)?', 'f zieht m so lange ab, bis n kleiner als m ist – übrig bleibt der Divisionsrest (Modulo).'], solution: `(define f\n  (lambda [n m]\n    (cond\n      [(< n m) n]\n      [else (f (- n m) m)])))\n\n(define antwort 'rest)` , explain: 'f berechnet den Rest der ganzzahligen Division n : m (für natürliche Zahlen n, m > 0).' },
  ],
  quiz: [
    { t: 'tf', q: 'Bei der funktionalen Programmierung werden Ausdrücke ausgewertet, indem Teilausdrücke durch äquivalente, einfachere Ausdrücke ersetzt werden.', a: true, why: 'Das ist genau das Ersetzungsmodell (Klausur 2017, 1d).' },
    { t: 'order', q: 'Ordne die Schritte für <code>(g (+ 1 1))</code> mit <code>(define g (lambda [x] (* x x)))</code>:', lines: ['(g (+ 1 1))', '(g 2)', '((lambda [x] (* x x)) 2)', '(* 2 2)', '4'] },
    { t: 'mc', q: 'Welche Ersetzung ist korrekt? <code>(cond [#false 1] [(> 3 2) 2] [else 3])</code> =', o: ['<code>(cond [(> 3 2) 2] [else 3])</code>', '<code>2</code>', '<code>(cond [#true 2] [else 3])</code>', '<code>1</code>'], a: 0, why: 'Zuerst wird die erste Klausel mit #false gestrichen. Erst danach wird <code>(> 3 2)</code> ausgewertet.' },
    { t: 'predict', code: `(define f (lambda [x y] (cond [(< x y) (- y x)] [(= x y) (+ x y)] [else (- x y)])))\n(+ (f 1 2) (f 2 2))` },
    { t: 'predict', code: `(define f (lambda [n m] (cond [(< n m) n] [else (f (- n m) m)])))\n(f 5 3)` },
  ],
  summary: ['Ersetzungsmodell: Parameter im Rumpf durch die <b>ausgewerteten</b> Argumente ersetzen.', 'Reihenfolge: äußerster, linkester auswertbarer Teilausdruck; Argumente vor der Anwendung.', 'cond: erste Frage #false → Klausel streichen; #true → durch Antwort ersetzen; else → Antwort.', 'In der Klausur jeden Schritt mit <code>=</code> aufschreiben.'],
},
{
  id: 'k3l2', title: 'Syntax & Semantik formal: Wert und Typ', slides: 'EidP04, EidP09', exam: true,
  goal: 'Du kennst die (vereinfachte) Grammatik von Racket, weißt was <b>Pseudofunktionen</b> sind und kannst für verzwickte Ausdrücke <b>Wert und Typ</b> angeben – eine feste Klausuraufgabe (auch in deiner Klausur!).',
  explain: [
    { h: 'Die (vereinfachte) Syntax von Racket in EBNF' },
    { code: `;; <def> = (define <var> <exp>)
;; <exp> = <var>
;;       | <con>
;;       | (<prm> <exp> ... <exp>)
;;       | (<var> <exp> ... <exp>)
;;       | (cond [<exp> <exp>] ... [<exp> <exp>])
;;       | (cond [<exp> <exp>] ... [else <exp>])
;;       | (lambda [<var> ... <var>] <exp>)`, run: false, title: 'Grammatik (Folie 09)' },
    `<code>&lt;var&gt;</code> = Variable (Name), <code>&lt;con&gt;</code> = Konstante (Zahl, Wahrheitswert, …), <code>&lt;prm&gt;</code> = primitive (eingebaute) Funktion. Das <code>|</code> heißt „oder". Für die Teile gibt es Namen: <code>(cond [&lt;frage&gt; &lt;antwort&gt;] …)</code>, <code>(lambda [&lt;parameter&gt; …] &lt;rumpf&gt;)</code>.`,
    { h: 'Werte' },
    `Auswertung = Umformen, bis ein <b>Wert</b> übrig bleibt. Werte sind: Zahlen, boolesche Werte, Symbole, Listen und lambda-Ausdrücke (Funktionen). Sie sind „self-evaluating".`,
    { h: 'Pseudofunktionen' },
    `<code>define</code>, <code>lambda</code>, <code>cond</code>, <code>else</code> (später auch <code>let</code>, <code>define-struct</code>, …) heißen <b>Pseudofunktionen</b>. Ihre Syntax sieht aus wie ein Funktionsaufruf, aber sie haben <b>besondere Auswertungsregeln</b> und/oder liefern <b>keinen Wert</b>:`,
    { ul: ['<code>(define var exp)</code> liefert keinen Wert. Effekt: Der Wert von exp wird var in der <b>globalen Umgebung</b> zugeordnet.', '<code>(lambda [v1 … vn] exp)</code> liefert eine (namenlose) Funktion – der Rumpf wird dabei <b>nicht</b> ausgewertet.', '<code>cond</code> wertet nicht alle Teile aus, sondern nur so viele Fragen, bis eine #true ist.'] },
    { exam: `„Pseudofunktionen heißen so, weil ihre Syntax der von Funktionen entspricht, aber nicht ihre Semantik." → <b>wahr</b>.<br>„Pseudofunktionen liefern keinen Wert." → <b>falsch</b> als allgemeine Aussage: <code>lambda</code> und <code>cond</code> liefern Werte. Laut Folie gilt: besondere Auswertungsregeln <b>und/oder</b> kein Wert.` },
    { h: 'Wert und Typ angeben' },
    `In der Klausur steht z. B. „Geben Sie Wert und Typ an". Typen: <i>Zahl, Boolean, Symbol, Liste, Funktion</i>. Ist das Ergebnis eine eingebaute Funktion, schreibst du „primitive Funktion"; bei einer selbst definierten „Funktion" und als Typ den Vertrag, z. B. <code>(Zahl → Zahl)</code>. Unser Interpreter zeigt dir den Typ in der Konsole an.`,
    { code: `(> 4 5)\n(lambda [x] (* x x))\n+` },
  ],
  syntax: [
    `Die gemeinste Klausur-Variante: In <code>let</code> (lokale Namen, Kapitel 8) werden eingebaute Operatoren <b>umbenannt</b>. Ein Name ist eben nur ein Name!`,
    { anno: `(let [(* +)\n      (+ /)]\n  (* (+ 2 2) 1))`, parts: [['(* +)', 'Innerhalb des let bedeutet <code>*</code> jetzt <b>Addition</b> (der Wert von <code>+</code>).'], ['(+ /)', 'Und <code>+</code> bedeutet jetzt <b>Division</b>. Wichtig: Beide Werte werden <i>außerhalb</i> nachgeschaut – also das echte + und das echte /.'], ['(* (+ 2 2) 1)', 'Der Rumpf liest sich also als: <code>(+ (/ 2 2) 1)</code> = 1 + 1 = 2.']] },
    { code: `(let [(* +)\n      (+ /)]\n  (* (+ 2 2) 1))`, step: true },
    `In deiner Klausur stand eine Variante: <code>(let [(+ -) (/ *)] (+ (/ 2 5) 1))</code>. Rechne selbst und prüfe dann:`,
    { code: `(let [(+ -) (/ *)]\n  (+ (/ 2 5) 1))`, step: true },
  ],
  steps: [
    `Noch eine Klausuraufgabe (2017, 2.3): Parameter dürfen beliebige Namen haben – auch <code>&lt;=</code>! Hier wird die Funktion <code>&gt;</code> als Argument für den Parameter <code>&lt;=</code> übergeben.`,
    { stepper: `((lambda [u <= v] (<= v u)) 3 > 4)`, title: 'Operator als Argument', all: true },
    `Und Aufgabe 2.2 – welches x und y gilt? Die <b>innersten</b> Bindungen gewinnen:`,
    { stepper: `(define x 4)\n(define y 8)\n(define f\n  (lambda [x]\n    (let [(y 24)]\n      (/ y x))))\n(f 8)`, title: 'Geltungsbereich von Namen', all: true },
  ],
  mistakes: [
    { t: 'Globale statt lokale Werte benutzen', bad: `;; (f 8) mit globalem y = 8:\n;; (/ 8 8) = 1`, good: `;; im Rumpf gilt das lokale y = 24\n;; und der Parameter x = 8:\n;; (/ 24 8) = 3`, why: 'Ein Parameter oder eine let-Bindung <b>verdeckt</b> einen gleichnamigen globalen Namen.' },
    { t: '„Funktion" statt „primitive Funktion"', bad: `;; Wert von: (let [(f +)] f)\n;; Wert: Funktion`, good: `;; Wert: primitive Funktion (+)\n;; (eingebaut, nicht selbst definiert)`, why: 'Die Klausur unterscheidet ausdrücklich zwischen eingebauten (primitiven) und benutzerdefinierten Funktionen.' },
  ],
  exercises: [
    { id: 'k3l2e1', title: 'Wert vorhersagen und prüfen', task: `Definiere die Konstanten <code>a1</code> bis <code>a3</code> mit den <b>Werten</b>, die du für diese Ausdrücke erwartest – <b>ohne</b> die Ausdrücke selbst hinzuschreiben:<br>a1: <code>(let [(* +) (+ /)] (* (+ 2 2) 1))</code><br>a2: <code>((lambda [u <= v] (<= v u)) 3 > 4)</code><br>a3: <code>(let [(+ -) (/ *)] (+ (/ 2 5) 1))</code>`, starter: `(define a1 ...)\n(define a2 ...)\n(define a3 ...)`, tests: [['a1', '2'], ['a2', '#true'], ['a3', '9']], mustNot: ['let', 'lambda'], hints: ['a1: Im Rumpf bedeutet * Addition und + Division.', 'a2: (<= v u) wird zu (> 4 3).', 'a3: + bedeutet Subtraktion, / bedeutet Multiplikation: (- (* 2 5) 1).'], solution: `(define a1 2)\n(define a2 #true)\n(define a3 9)` },
  ],
  quiz: [
    { t: 'tf', q: 'Pseudofunktionen heißen Pseudofunktionen, weil ihre Syntax der von Funktionen entspricht, aber nicht ihre Semantik.', a: true, why: 'Diese Aussage kam so in der Klausur 2021 vor.' },
    { t: 'tf', q: 'Die Auswertung von <code>(define x 5)</code> liefert den Wert 5.', a: false, why: '<code>define</code> liefert keinen Wert; es bindet nur 5 an x in der globalen Umgebung.' },
    { t: 'predict', q: 'Wert (und Typ)?', code: `(let [(* +)\n      (+ /)]\n  (* (+ 2 2) 1))` },
    { t: 'predict', code: `(define x 4)\n(define y 8)\n(define f (lambda [x] (let [(y 24)] (/ y x))))\n(f 8)` },
    { t: 'predict', q: 'Wert? (Tipp: eine Funktion als Ergebnis)', code: `((lambda [x]\n   (lambda [y]\n     (cons (* x x) y)))\n 5)`, why: 'Das Ergebnis ist eine <b>Funktion</b>, die eine Liste y erwartet und 25 davor hängt. Typ: <code>(list-of number) → (list-of number)</code>. (Klausur 2017, Aufgabe 2.4 – auch in deiner Mitschrift notiert.)' },
    { t: 'predict', code: `((lambda [u <= v] (<= v u)) 3 > 4)` },
    { t: 'mc', q: 'Welcher Typ hat der Wert von <code>(let [(f +)] f)</code>?', o: ['primitive Funktion', 'Zahl', 'Symbol', 'benutzerdefinierte Funktion'], a: 0 },
  ],
  summary: ['Syntax lässt sich formal (EBNF) beschreiben: def, exp, var, con, prm, cond, lambda.', 'Auswertung = Umformung, bis ein Wert übrig ist. Werte: Zahlen, Booleans, Symbole, Listen, Funktionen.', 'Pseudofunktionen (define, lambda, cond, else, let …): Syntax wie Funktionen, aber besondere Auswertungsregeln und/oder kein Wert.', 'Namen sind nur Namen: Operatoren können umgebunden werden. Die innerste Bindung gilt.'],
},
] },

/* =================================================================== */
{ id: 'k4', no: 4, title: 'Fallunterscheidungen', sub: 'Wahrheitswerte, and/or/not, cond, Regel 6', slides: 'EidP05', lessons: [
{
  id: 'k4l1', title: 'Wahrheitswerte und Vergleiche', slides: 'EidP05',
  goal: 'Du kannst Bedingungen mit <code>&lt; &gt; = &lt;= &gt;=</code> formulieren und mit <code>and</code>, <code>or</code>, <code>not</code> verknüpfen. Du weißt, dass ihr Ergebnis immer <code>#true</code> oder <code>#false</code> ist.',
  explain: [
    `Viele Probleme brauchen Ja/Nein-Fragen: „Ist der Kunde volljährig?" „Ist die Liste leer?" In Racket gibt es dafür die <b>Wahrheitswerte</b> (Booleans) <code>#true</code> und <code>#false</code>.`,
    { table: { head: ['Mathematik', 'Racket'], rows: [['a &lt; b', '<code>(&lt; a b)</code>'], ['x ≥ y', '<code>(&gt;= x y)</code>'], ['r &lt; s &lt; t', '<code>(&lt; r s t)</code> oder <code>(and (&lt; r s) (&lt; s t))</code>'], ['a = b (Zahlen)', '<code>(= a b)</code>']] } },
    `Verknüpfen kannst du Bedingungen mit:`,
    { ul: ['<code>(and b1 … bn)</code> – #true, wenn <b>alle</b> #true sind', '<code>(or b1 … bn)</code> – #true, wenn <b>mindestens eine</b> #true ist', '<code>(not b)</code> – dreht den Wert um'] },
    { ana: `Türsteher: „Du kommst rein, wenn du 18 bist <b>und</b> auf der Liste stehst." (and) – „Du kommst rein, wenn du VIP bist <b>oder</b> ein Ticket hast." (or)` },
    { code: `(< 3 5)\n(>= 2 7)\n(< 1 2 3)\n(and (> 5 3) (< 5 10))\n(or (= 1 2) (= 2 2))\n(not #true)` },
    `Funktionen, die einen Wahrheitswert liefern, heißen <b>Prädikate</b>; ihr Name endet meist auf <code>?</code>: <code>odd?</code>, <code>even?</code>, <code>zero?</code>, <code>empty?</code>.`,
  ],
  syntax: [
    { anno: `(define volljaehrig?\n  (lambda [alter]\n    (>= alter 18)))`, parts: [['volljaehrig?', 'Ein Prädikat: Name endet mit <code>?</code> (Konvention).'], ['(>= alter 18)', 'Der Rumpf ist ein Vergleich – sein Ergebnis ist #true oder #false. Man braucht <b>kein</b> cond, um #true/#false zurückzugeben!']] },
    { code: `(define volljaehrig?\n  (lambda [alter]\n    (>= alter 18)))\n(volljaehrig? 17)\n(volljaehrig? 18)` },
  ],
  steps: [
    `<code>and</code> und <code>or</code> werten von links aus und hören auf, sobald das Ergebnis feststeht:`,
    { stepper: `(and (< 1 2) (> 1 2) (= (/ 1 0) 3))`, title: 'and bricht beim ersten #false ab', all: true },
    `Die Division durch 0 wird nie ausgerechnet!`,
  ],
  mistakes: [
    { t: 'Unnötiges cond für Wahrheitswerte', bad: `(define gerade-und-positiv?\n  (lambda [n]\n    (cond [(and (even? n) (> n 0)) #true]\n          [else #false])))`, good: `(define gerade-und-positiv?\n  (lambda [n]\n    (and (even? n) (> n 0))))`, why: 'Der and-Ausdruck <b>ist</b> schon der Wahrheitswert. Beides ist korrekt, aber die kurze Form ist besser lesbar.' },
    { t: '= für Symbole benutzen', bad: `(= 'a 'a)`, good: `(equal? 'a 'a)`, why: '<code>=</code> vergleicht nur Zahlen. Für Symbole (und alles andere) nimmt man <code>equal?</code>.' },
  ],
  exercises: [
    { id: 'k4l1e1', title: 'Im Intervall?', task: `Schreibe ein Prädikat <code>zwischen?</code>, das für drei Zahlen <code>untergrenze</code>, <code>x</code>, <code>obergrenze</code> prüft, ob <code>untergrenze ≤ x ≤ obergrenze</code> gilt.`, starter: `(define zwischen?\n  (lambda [untergrenze x obergrenze]\n    ...))`, tests: [['(zwischen? 1 5 10)', '#true'], ['(zwischen? 1 1 10)', '#true'], ['(zwischen? 1 10 10)', '#true'], ['(zwischen? 1 11 10)', '#false'], ['(zwischen? 1 0 10)', '#false']], hints: ['Zwei Bedingungen müssen gleichzeitig gelten → <code>and</code>.', '<code>(and (<= untergrenze x) (<= x obergrenze))</code> – oder kurz <code>(<= untergrenze x obergrenze)</code>.'], solution: `(define zwischen?\n  (lambda [untergrenze x obergrenze]\n    (and (<= untergrenze x)\n         (<= x obergrenze))))` },
  ],
  quiz: [
    { t: 'predict', code: `(or (> 2 3) (not (= 1 2)))` },
    { t: 'predict', code: `(< 1 3 2)` },
    { t: 'predict', code: `(and (= 1 1) 5)`, why: 'In der Lehrsprache müssen alle Teile von and Wahrheitswerte sein – 5 ist keiner → Fehler.' },
    { t: 'mc', q: 'Wie schreibt man 0 ≤ x &lt; 100?', o: ['<code>(and (<= 0 x) (< x 100))</code>', '<code>(0 <= x < 100)</code>', '<code>(and (< 0 x) (<= x 100))</code>', '<code>(or (<= 0 x) (< x 100))</code>'], a: 0 },
  ],
  summary: ['Wahrheitswerte: <code>#true</code>, <code>#false</code>.', 'Vergleiche: <code>= &lt; &gt; &lt;= &gt;=</code> (nur für Zahlen), <code>equal?</code> für alles.', '<code>and</code>, <code>or</code> (beliebig viele Argumente, Abbruch sobald klar), <code>not</code>.', 'Prädikate liefern Wahrheitswerte und enden mit <code>?</code>.'],
},
{
  id: 'k4l2', title: 'cond und der Entwurf bedingter Funktionen', slides: 'EidP05', exam: true,
  goal: 'Du kannst mit <code>cond</code> Fallunterscheidungen schreiben und nach <b>Regel 6</b> systematisch vorgehen: Fälle finden, Tests inkl. Grenzfälle, cond-Skelett, Fragen, Antworten.',
  explain: [
    `Eine Funktion heißt <b>bedingt</b>, wenn zur Berechnung ihres Ergebnisses eine Fallunterscheidung nötig ist. In Racket macht man das mit der Pseudofunktion <code>cond</code>:`,
    { code: `;; (cond                  (cond\n;;   [frage antwort]        [frage antwort]\n;;   ...           oder     ...\n;;   [frage antwort])       [else antwort])`, run: false },
    `<b>frage</b> ist immer ein boolescher Ausdruck, <b>antwort</b> ein beliebiger Ausdruck. Das Ergebnis ist die Antwort der <b>ersten</b> Frage, die #true liefert. Ohne else muss mindestens eine Frage #true liefern – sonst gibt es einen Fehler.`,
    { ana: `cond ist wie ein Wegweiser mit mehreren Schildern, die man von oben nach unten liest: „Nach Hamburg? → links. Nach Berlin? → rechts. Sonst → geradeaus." Man folgt dem <b>ersten</b> passenden Schild.` },
    { h: 'Beispiel: Preisstaffel für Speicherchips' },
    { table: { head: ['Stückzahl', 'Stückpreis'], rows: [['≤ 1000', '15,00 €'], ['> 1000 und ≤ 10.000', '12,50 €'], ['> 10.000', '9,75 €']] } },
    { h: 'Regel 6: Entwurf bedingter Funktionen' },
    { ol: ['Alle zu unterscheidenden <b>Fälle</b> in der Problembeschreibung finden.', '<b>Tests</b>: mindestens einer je Fall, zusätzlich die <b>Grenzfälle</b> (Intervallgrenzen).', '<b>cond-Skelett</b> mit je einer Frage-Antwort-Kombination pro Fall.', 'Für jeden Fall die <b>Frage</b> formulieren.', 'Für jeden Fall die <b>Antwort</b> berechnen.'] },
    { code: `;; berechnet aus einer gegebenen Stueckzahl
;; den Stueckpreis (in Cent) gemaess Preisstaffel
(check-expect (stueckpreis 500) 1500)
(check-expect (stueckpreis 1000) 1500)
(check-expect (stueckpreis 1001) 1250)
(check-expect (stueckpreis 10000) 1250)
(check-expect (stueckpreis 10001) 975)
(define stueckpreis
  (lambda [stueckzahl]
    (cond
      [(<= stueckzahl 1000) 1500]
      [(<= stueckzahl 10000) 1250]
      [else 975])))

(stueckpreis 2000)`, step: true, title: 'nach Vereinfachung der Bedingungen' },
    `Warum reicht <code>(&lt;= stueckzahl 10000)</code> in der zweiten Zeile? Weil cond die zweite Frage nur prüft, wenn die erste #false war – dann ist schon klar, dass stueckzahl > 1000 ist.`,
    { h: 'if' },
    `Für genau zwei Fälle gibt es auch <code>(if frage dann sonst)</code>. <code>(if (&gt; x 0) x (- x))</code> ist dasselbe wie <code>(cond [(&gt; x 0) x] [else (- x)])</code>. In den Folien wird überwiegend cond benutzt.`,
  ],
  syntax: [
    { anno: `(define fakultaet\n  (lambda [n]\n    (cond\n      [(= n 0) 1]\n      [else (* n (fakultaet (- n 1)))])))`, parts: [['cond', 'Beginn der Fallunterscheidung.'], ['[(= n 0) 1]', 'Klausel 1: <b>Frage</b> <code>(= n 0)</code>, <b>Antwort</b> 1. Eckige Klammern sind Konvention.'], ['[else (* n (fakultaet (- n 1)))]', 'Letzte Klausel: <code>else</code> fängt alle übrigen Fälle. Die Antwort ruft die Funktion selbst wieder auf (Rekursion – Kapitel 7).']] },
    `Die Fakultät aus den Folien ist zugleich ein Vorgeschmack auf Rekursion: n! = 1 falls n = 0, sonst n · (n−1)!`,
  ],
  steps: [
    { stepper: `(define stueckpreis\n  (lambda [stueckzahl]\n    (cond\n      [(<= stueckzahl 1000) 1500]\n      [(<= stueckzahl 10000) 1250]\n      [else 975])))\n(stueckpreis 20000)`, title: '(stueckpreis 20000)', all: true },
  ],
  mistakes: [
    { t: 'Kein Fall passt', bad: `(define vorzeichen\n  (lambda [x]\n    (cond [(> x 0) 1]\n          [(< x 0) -1])))\n(vorzeichen 0)`, good: `(define vorzeichen\n  (lambda [x]\n    (cond [(> x 0) 1]\n          [(< x 0) -1]\n          [else 0])))`, why: 'Bei x = 0 ist keine Frage #true → „cond: Alle Fragen ergaben #false". Grenzfälle testen!' },
    { t: 'Falsche Klammerung der Klausel', bad: `(cond [(> x 0)] 1\n      [else 0])`, good: `(cond [(> x 0) 1]\n      [else 0])`, why: 'Frage und Antwort stehen <b>gemeinsam</b> in einer Klammer.' },
    { t: 'else nicht am Ende', bad: `(cond [else 0]\n      [(> x 0) 1])`, good: `(cond [(> x 0) 1]\n      [else 0])`, why: '<code>else</code> darf nur die letzte Klausel sein.' },
  ],
  exercises: [
    { id: 'k4l2e1', title: 'Notenstufen', task: `Schreibe eine Funktion <code>bewertung</code>, die zu einer Punktzahl (0–100) ein Symbol liefert: unter 50 → <code>'nicht-bestanden</code>, 50 bis unter 80 → <code>'bestanden</code>, ab 80 → <code>'gut</code>. Schreibe auch Tests für die Grenzfälle.`, starter: `;; ordnet einer Punktzahl eine Bewertung zu\n(check-expect (bewertung 49) 'nicht-bestanden)\n\n(define bewertung\n  (lambda [punkte]\n    (cond\n      [... ...]\n      [... ...]\n      [else ...])))`, tests: [['(bewertung 0)', `'nicht-bestanden`], ['(bewertung 49)', `'nicht-bestanden`], ['(bewertung 50)', `'bestanden`], ['(bewertung 79)', `'bestanden`], ['(bewertung 80)', `'gut`], ['(bewertung 100)', `'gut`]], hints: ['Erste Frage: <code>(< punkte 50)</code>', 'Zweite Frage: <code>(< punkte 80)</code> – die erste ist dann ja schon #false.'], solution: `(define bewertung\n  (lambda [punkte]\n    (cond\n      [(< punkte 50) 'nicht-bestanden]\n      [(< punkte 80) 'bestanden]\n      [else 'gut])))` },
    { id: 'k4l2e2', title: 'Fibonacci (Folie 05)', task: `Die Fibonacci-Folge: f₁ = 1, f₂ = 1, fₙ = fₙ₋₁ + fₙ₋₂ für n > 2. Schreibe <code>fib</code> mit cond.`, starter: `(define fib\n  (lambda [n]\n    (cond\n      ...)))`, tests: [['(fib 1)', '1'], ['(fib 2)', '1'], ['(fib 3)', '2'], ['(fib 5)', '5'], ['(fib 10)', '55']], hints: ['Zwei Basisfälle: <code>[(= n 1) 1]</code> und <code>[(= n 2) 1]</code> (oder <code>(<= n 2)</code>).', 'Sonst: <code>(+ (fib (- n 1)) (fib (- n 2)))</code>'], solution: `(define fib\n  (lambda [n]\n    (cond\n      [(= n 1) 1]\n      [(= n 2) 1]\n      [else (+ (fib (- n 1)) (fib (- n 2)))])))` },
  ],
  quiz: [
    { t: 'predict', code: `(cond [(> 3 4) 'a]\n      [(= 1 1) 'b]\n      [else 'c])` },
    { t: 'predict', code: `(cond [(> 3 4) 'a]\n      [(< 5 2) 'b])` },
    { t: 'fill', q: 'Vervollständige die Betragsfunktion:', code: `(define betrag\n  (lambda [x]\n    (cond\n      [(___ x 0) (- x)]\n      [___ x])))`, a: [['<'], ['else']], tests: [['(betrag -3)', '3'], ['(betrag 4)', '4'], ['(betrag 0)', '0']] },
    { t: 'mc', q: 'Welche Testfälle verlangt Regel 6 für die Preisstaffel (≤1000, ≤10000, >10000)?', o: ['Je einen Wert pro Fall plus die Grenzen 1000, 1001, 10000, 10001', 'Nur 0 und 100000', 'Nur einen Test pro Fall', 'Gar keine – cond ist selbsterklärend'], a: 0 },
    { t: 'order', q: 'Ordne die Schritte von Regel 6:', lines: ['Fälle in der Problembeschreibung identifizieren', 'Tests je Fall + Grenzfälle aufschreiben', 'cond-Skelett mit einer Klausel pro Fall', 'Fragen (Bedingungen) formulieren', 'Antworten berechnen'] },
  ],
  summary: ['<code>(cond [frage antwort] … [else antwort])</code>: Ergebnis = Antwort der ersten #true-Frage.', 'Regel 6: Fälle → Tests (inkl. Grenzfälle) → cond-Skelett → Fragen → Antworten.', 'Durch die Reihenfolge lassen sich Bedingungen vereinfachen.', 'Ohne passenden Fall und ohne else: Fehler.'],
},
] }
);
