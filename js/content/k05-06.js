/* Lerninhalte Kapitel 5–6 (Folien EidP06–EidP08) */
(window.CHAPTERS = window.CHAPTERS || []).push(
/* =================================================================== */
{ id: 'k5', no: 5, title: 'Daten zusammensetzen', sub: 'define-struct, Tests, gemischte Daten', slides: 'EidP06, EidP07', lessons: [
{
  id: 'k5l1', title: 'Strukturen mit define-struct', slides: 'EidP06', exam: true,
  goal: 'Du kannst mit <code>define-struct</code> eine eigene Datenstruktur anlegen, kennst die automatisch erzeugten Funktionen (Konstruktor, Selektoren, Prädikat) und wendest Regel 7 und 8 an. In deiner Klausur kam z. B. „Datenstruktur Person mit Name und Alter".',
  explain: [
    `Bisher hatten wir nur <b>atomare</b> Daten: einzelne Zahlen. Oft gehören aber mehrere Werte zusammen: Ein Punkt hat x und y, eine Person hat Name und Alter. <b>Datenabstraktion</b> heißt: Einzelne Dinge werden zu einem neuen Ganzen.`,
    { ana: `Eine Struktur ist wie ein Formular mit festen Feldern: „Name: ___, Alter: ___". <code>define-struct</code> entwirft das Formular. <code>make-person</code> füllt ein neues Exemplar aus. <code>person-name</code> liest ein Feld ab. <code>person?</code> prüft, ob ein Zettel überhaupt so ein Formular ist.` },
    { code: `(define-struct point [x y])\n\n(define p1 (make-point 3 4))\np1\n(point-x p1)\n(point-y p1)\n(point? p1)\n(point? 5)`, box: true },
    `<code>(define-struct point [x y])</code> erzeugt automatisch vier Funktionen:`,
    { table: { head: ['Funktion', 'Art', 'Was sie tut'], rows: [['<code>make-point</code>', 'Konstruktor', 'erwartet x und y, liefert ein neues Exemplar'], ['<code>point-x</code>', 'Selektor', 'liefert die x-Komponente'], ['<code>point-y</code>', 'Selektor', 'liefert die y-Komponente'], ['<code>point?</code>', 'Prädikat', '#true für Exemplare von point, sonst #false']] } },
    { h: 'Abstraktionsbarrieren' },
    `Wer mit Punkten rechnet (<code>add-point</code>, <code>distance-to-0</code>), muss nicht wissen, <b>wie</b> ein Punkt intern gespeichert ist. Er benutzt nur Konstruktor und Selektoren. In den Folien wird der Punkt zuerst mit Paaren (<code>cons</code>/<code>car</code>/<code>cdr</code>) gebaut – das ist „boiler plate code". <code>define-struct</code> nimmt uns diese Arbeit ab.`,
    { warn: `In der Lehrsprache „Zwischenstufe mit lambda" muss das zweite Argument von <code>cons</code> eine Liste sein. Das Paar-Beispiel <code>(cons 3 4)</code> aus Folie 06 funktioniert nur im vollen Racket – darum benutzen wir hier <code>define-struct</code>.` },
    { h: 'Regel 7 (Datenstrukturen) und Regel 8 (strukturverarbeitende Funktionen)' },
    { ol: ['<b>Regel 7:</b> Datenanalyse (welche Komponenten?) → Datendefinition als Kommentar → <code>define-struct</code>.', '<b>Regel 8:</b> Bestimme die nötigen Komponenten, schreibe ihre <b>Selektoren</b> in die Schablone, und – falls eine Struktur herauskommen soll – auch den <b>Konstruktor</b>.'] },
  ],
  syntax: [
    { anno: `;; Eine Person ist ein Wert\n;; (make-person name alter)\n;; wobei name ein Symbol und alter eine Zahl ist\n(define-struct person [name alter])`, parts: [[';; Eine Person ist ein Wert', 'Regel 7, Schritt 2: <b>Datendefinition</b> als Kommentar – beschreibt genau, woraus der Wert besteht.'], ['define-struct', 'Pseudofunktion: legt eine neue Struktur an.'], ['person', 'Name der Struktur → daraus entstehen <code>make-person</code>, <code>person?</code>, <code>person-…</code>'], ['[name alter]', 'Die Felder (Komponenten). Für jedes gibt es einen Selektor: <code>person-name</code>, <code>person-alter</code>.']] },
    { code: `(define-struct point [x y])\n\n;; addiert zwei Punkte komponentenweise\n(define add-point\n  (lambda [p1 p2]\n    (make-point\n      (+ (point-x p1) (point-x p2))\n      (+ (point-y p1) (point-y p2)))))\n\n;; Entfernung eines Punktes vom Ursprung\n(define distance-to-0\n  (lambda [p]\n    (sqrt (+ (sqr (point-x p))\n             (sqr (point-y p))))))\n\n(add-point (make-point 2 3) (make-point 5 1))\n(distance-to-0 (make-point 3 4))`, title: 'Funktionen auf Punkten (Regel 8)', step: true },
  ],
  steps: [
    { stepper: `(define-struct point [x y])\n(define add-point\n  (lambda [p1 p2]\n    (make-point\n      (+ (point-x p1) (point-x p2))\n      (+ (point-y p1) (point-y p2)))))\n(add-point (make-point 2 3) (make-point 5 1))`, title: 'add-point', all: true },
  ],
  mistakes: [
    { t: 'Selektor ohne Strukturnamen', bad: `(define-struct person [name alter])\n(name (make-person 'Ana 20))`, good: `(person-name (make-person 'Ana 20))`, why: 'Die Selektoren heißen immer <code>strukturname-feldname</code>.' },
    { t: 'Falsche Feldanzahl', bad: `(make-person 'Ana)`, good: `(make-person 'Ana 20)`, why: 'Der Konstruktor braucht für <b>jedes</b> Feld genau ein Argument, in der Reihenfolge der Definition.' },
    { t: 'Struktur mit = vergleichen', bad: `(= (make-point 1 2) (make-point 1 2))`, good: `(equal? (make-point 1 2) (make-point 1 2))`, why: '<code>=</code> ist nur für Zahlen. <code>equal?</code> und <code>check-expect</code> vergleichen Strukturen feldweise.' },
  ],
  exercises: [
    { id: 'k5l1e1', title: 'Person (Klausuraufgabe Teil 1)', task: `Definiere nach Regel 7 eine Struktur <code>person</code> mit den Feldern <code>name</code> (Symbol) und <code>alter</code> (Zahl). Schreibe dann eine Funktion <code>volljaehrig?</code>, die für eine Person prüft, ob sie mindestens 18 ist, und eine Funktion <code>geburtstag</code>, die eine <b>neue</b> Person mit um 1 erhöhtem Alter liefert.`, starter: `;; Eine Person ist ein Wert\n;; (make-person name alter)\n;; wobei ...\n`, tests: [['(person-name (make-person (quote ana) 20))', `'ana`], ['(volljaehrig? (make-person (quote ana) 18))', '#true'], ['(volljaehrig? (make-person (quote ben) 17))', '#false'], ['(geburtstag (make-person (quote ben) 17))', `(make-person 'ben 18)`]], hints: ['<code>(define-struct person [name alter])</code>', 'volljaehrig?: <code>(>= (person-alter p) 18)</code>', 'geburtstag braucht den Konstruktor (Regel 8): <code>(make-person (person-name p) (+ (person-alter p) 1))</code>'], solution: `;; Eine Person ist ein Wert\n;; (make-person name alter)\n;; wobei name ein Symbol und alter eine Zahl ist\n(define-struct person [name alter])\n\n;; prueft, ob eine Person mindestens 18 Jahre alt ist\n;; volljaehrig?: person -> boolean\n(define volljaehrig?\n  (lambda [p]\n    (>= (person-alter p) 18)))\n\n;; liefert die Person ein Jahr aelter\n;; geburtstag: person -> person\n(define geburtstag\n  (lambda [p]\n    (make-person (person-name p)\n                 (+ (person-alter p) 1))))` },
    { id: 'k5l1e2', title: 'Datum vergleichen (Klausur 2017)', task: `Gegeben: <code>(define-struct datum [jahr monat tag])</code>. Schreibe <code>ist-frueher?</code>, das für zwei Daten #true liefert, wenn das erste zeitlich <b>vor</b> dem zweiten liegt (bei Gleichheit #false).`, starter: `(define-struct datum [jahr monat tag])\n\n(define ist-frueher?\n  (lambda [d1 d2]\n    ...))`, tests: [['(ist-frueher? (make-datum 2016 2 28) (make-datum 2017 2 28))', '#true'], ['(ist-frueher? (make-datum 2017 2 28) (make-datum 2017 2 28))', '#false'], ['(ist-frueher? (make-datum 2017 3 1) (make-datum 2017 2 28))', '#false'], ['(ist-frueher? (make-datum 2017 2 1) (make-datum 2017 2 28))', '#true'], ['(ist-frueher? (make-datum 2017 1 30) (make-datum 2017 2 1))', '#true']], hints: ['Vergleiche zuerst die Jahre. Sind sie gleich, die Monate. Sind die auch gleich, die Tage.', 'Mit cond: <code>[(< (datum-jahr d1) (datum-jahr d2)) #true]</code>, <code>[(> (datum-jahr d1) (datum-jahr d2)) #false]</code>, dann Monate …'], solution: `(define-struct datum [jahr monat tag])\n\n(define ist-frueher?\n  (lambda [d1 d2]\n    (cond\n      [(< (datum-jahr d1) (datum-jahr d2)) #true]\n      [(> (datum-jahr d1) (datum-jahr d2)) #false]\n      [(< (datum-monat d1) (datum-monat d2)) #true]\n      [(> (datum-monat d1) (datum-monat d2)) #false]\n      [else (< (datum-tag d1) (datum-tag d2))])))` },
  ],
  quiz: [
    { t: 'mc', q: 'Welche Funktionen erzeugt <code>(define-struct auto [marke ps])</code>?', o: ['make-auto, auto-marke, auto-ps, auto?', 'auto, marke, ps', 'new-auto, get-marke, get-ps', 'make-auto, marke-auto, ps-auto, is-auto'], a: 0 },
    { t: 'predict', code: `(define-struct point [x y])\n(point-y (make-point 7 (+ 1 1)))` },
    { t: 'predict', code: `(define-struct point [x y])\n(point? (make-point 1 2))` },
    { t: 'tf', q: 'Laut Regel 8 gehört der Konstruktor in die Schablone, wenn die Funktion eine Datenstruktur als Resultat liefern muss.', a: true },
    { t: 'bug', q: 'Wo ist der Fehler?', code: `(define-struct produkt [name preis])\n(define teurer\n  (lambda [p betrag]\n    (make-produkt (name p)\n                  (+ (produkt-preis p) betrag))))`, a: 3, why: 'Der Selektor heißt <code>produkt-name</code>, nicht <code>name</code>.' },
  ],
  summary: ['<code>(define-struct s [f1 … fn])</code> erzeugt <code>make-s</code>, <code>s-f1</code> … <code>s-fn</code> und <code>s?</code>.', 'Regel 7: Datenanalyse → Datendefinition („Ein s ist ein Wert (make-s …) wobei …") → define-struct.', 'Regel 8: Selektoren der benötigten Komponenten in die Schablone; Konstruktor, wenn eine Struktur herauskommt.', 'Strukturen vergleicht man mit <code>equal?</code>/<code>check-expect</code>, nicht mit <code>=</code>.'],
},
{
  id: 'k5l2', title: 'Tests mit check-expect', slides: 'EidP07',
  goal: 'Du schreibst Tests mit <code>check-expect</code>, <code>check-within</code> und Co. nach der neuen Regel 3 und verstehst die Testmeldungen.',
  explain: [
    `Bisher haben wir Beispielanwendungen wie <code>(= (profit 500) 41400)</code> geschrieben. Für Strukturen bräuchte man ein eigenes Gleichheitsprädikat – umständlich. Racket hat dafür <b>Testprozeduren</b>.`,
    { table: { head: ['Test', 'prüft …'], rows: [['<code>(check-expect ausdruck erwartet)</code>', 'ob beide Werte gleich sind'], ['<code>(check-within ausdruck erwartet delta)</code>', 'ob jede Zahl höchstens um delta abweicht (für ungenaue Zahlen wie <code>sqrt</code>, <code>pi</code>)'], ['<code>(check-member-of ausdruck w1 w2 …)</code>', 'ob das Ergebnis einer der Werte ist'], ['<code>(check-range ausdruck von bis)</code>', 'ob die Zahl zwischen von und bis liegt'], ['<code>(check-error ausdruck "Meldung")</code>', 'ob ein Fehler (mit dieser Meldung) entsteht']] } },
    { tip: `<b>Regel 3 (neu):</b> Schreibe Tests für Funktionen mit einer der check-Prozeduren auf. Üblich ist, die Tests <b>zwischen Zweckbestimmung und Funktion</b> zu schreiben. Tests dürfen vor der Definition stehen, weil Racket sie erst am Ende ausführt.` },
    { code: `(define-struct point [x y])\n\n;; berechnet den Abstand eines Punktes vom Ursprung\n(check-within (distance-to-0 (make-point 3 4)) 5 0.01)\n(check-within (distance-to-0 (make-point 2 2)) (sqrt 8) 0.01)\n(check-expect (distance-to-0 (make-point 0 0)) 0)\n(define distance-to-0\n  (lambda [p]\n    (sqrt (+ (sqr (point-x p))\n             (sqr (point-y p))))))`, title: 'Tests wie auf Folie 07' },
    `Was sagt uns „Alle 4 Tests bestanden!"? Nur, dass die Funktion für <b>diese</b> Beispiele stimmt – nicht, dass sie immer korrekt ist. Einen Beweis dafür lernst du in Kapitel 8.`,
  ],
  syntax: [
    { anno: `(check-expect (verdoppeln 4) 8)`, parts: [['check-expect', 'Testprozedur – darf nur ganz außen im Programm stehen.'], ['(verdoppeln 4)', 'Der zu testende Ausdruck (tatsächlicher Wert).'], ['8', 'Der erwartete Wert.']] },
    `Ein fehlschlagender Test sieht so aus:`,
    { code: `(define verdoppeln (lambda [x] (+ x 2)))  ; falsch!\n(check-expect (verdoppeln 4) 8)\n(check-expect (verdoppeln 5) 10)`, err: true },
  ],
  steps: [
    `Ablauf beim Ausführen: Erst werden alle Definitionen und Ausdrücke von oben nach unten ausgewertet, <b>danach</b> alle Tests. Deshalb funktioniert dieser Code, obwohl der Test oben steht:`,
    { code: `(check-expect (quadrat 3) 9)\n(define quadrat (lambda [x] (* x x)))\n(quadrat 5)` },
  ],
  mistakes: [
    { t: 'check-expect mit ungenauen Zahlen', bad: `(check-expect (sqrt 2) 1.414)`, good: `(check-within (sqrt 2) 1.414 0.001)`, why: '<code>sqrt 2</code> ist eine ungenaue Zahl (#i…). Die kann man nicht exakt vergleichen.' },
    { t: 'Test innerhalb einer Funktion', bad: `(define f\n  (lambda [x]\n    (check-expect x 1)))`, good: `(check-expect (f 1) 1)\n(define f (lambda [x] x))`, why: 'Tests stehen immer ganz außen (auf oberster Ebene).' },
  ],
  exercises: [
    { id: 'k5l2e1', title: 'Tests schreiben', task: `Schreibe für die Funktion <code>add-point</code> mindestens <b>zwei</b> eigene <code>check-expect</code>-Tests. Die Aufgabe ist gelöst, wenn deine Tests bestehen und die Funktion korrekt ist.`, starter: `(define-struct point [x y])\n\n;; addiert zwei Punkte\n;; Tests:\n\n(define add-point\n  (lambda [p1 p2]\n    (make-point (+ (point-x p1) (point-x p2))\n                (+ (point-y p1) (point-y p2)))))`, tests: [['(add-point (make-point 1 2) (make-point 3 4))', '(make-point 4 6)']], mustUse: ['check-expect'], hints: ['Ein Test: <code>(check-expect (add-point (make-point 2 3) (make-point 5 1)) (make-point 7 4))</code>'], solution: `(define-struct point [x y])\n\n;; addiert zwei Punkte\n(check-expect (add-point (make-point 2 3) (make-point 5 1))\n              (make-point 7 4))\n(check-expect (add-point (make-point 2 3) (make-point 0 0))\n              (make-point 2 3))\n(define add-point\n  (lambda [p1 p2]\n    (make-point (+ (point-x p1) (point-x p2))\n                (+ (point-y p1) (point-y p2)))))` },
  ],
  quiz: [
    { t: 'mc', q: 'Welche Testprozedur benutzt man für <code>(* pi 2)</code>?', o: ['check-within', 'check-expect', 'check-error', 'check-member-of'], a: 0, why: 'pi ist ungenau (#i3.14…).' },
    { t: 'tf', q: '„Alle Tests bestanden" beweist, dass die Funktion für alle Eingaben korrekt ist.', a: false, why: 'Tests prüfen nur Beispiele. Ein Beweis braucht z. B. rekursive Induktion (Kapitel 8).' },
    { t: 'match', q: 'Ordne zu:', pairs: [['check-expect', 'exakte Gleichheit'], ['check-within', 'Abweichung höchstens delta'], ['check-error', 'erwartet einen Fehler'], ['check-range', 'Wert zwischen zwei Grenzen']] },
  ],
  summary: ['Regel 3 (neu): Tests mit <code>check-expect</code> & Co., üblicherweise zwischen Zweckbestimmung und Funktion.', '<code>check-within</code> für ungenaue Zahlen.', 'Tests werden nach allen Definitionen ausgeführt.', 'Bestandene Tests ≠ Korrektheitsbeweis.'],
},
{
  id: 'k5l3', title: 'Gemischte Daten (Regel 9)', slides: 'EidP07', exam: true,
  goal: 'Du kannst Funktionen schreiben, die verschiedene, aber verwandte Strukturen verarbeiten (z. B. Kreis oder Rechteck, Girokonto/Sparkonto/Kreditkonto), mit Datendefinition „Ein s ist entweder …" und cond über die Prädikate.',
  explain: [
    `Manchmal ist ein Wert „eins von mehreren": Eine geometrische Figur ist <b>entweder</b> ein Rechteck <b>oder</b> ein Kreis. Das nennt man <b>gemischte Daten</b>. Eine Funktion dafür muss zuerst herausfinden, <b>welche</b> Variante sie bekommen hat – mit den Prädikaten <code>rectangle?</code> und <code>circle?</code>.`,
    { ana: `Ein Paketdienst bekommt Pakete, Briefe und Päckchen. Der Mitarbeiter schaut zuerst: „Was ist das?" – und behandelt dann jeden Fall nach eigener Regel. Genau das macht der cond mit den Prädikaten.` },
    { exam: `Klausur 2021: „Gemischte Daten = Liste mit Elementen verschiedenen Typs" → <b>falsch</b>. Gemischte Daten heißt: Ein Wert gehört zu <b>einer von mehreren Varianten</b> (z. B. Kreis oder Rechteck). Auch „Zur Verarbeitung gemischter Daten sollte eine Funktion einen akkumulierenden Parameter besitzen" → <b>falsch</b>.` },
    { h: 'Regel 9: Funktionen für gemischte Daten' },
    { ol: ['Datendefinition: <code>;; Ein s ist entweder - ein t1 oder - … - ein tn</code>', 'Mindestens ein Test <b>je Variante</b>.', 'Schablone: cond mit einer Klausel je Variante, Frage = Prädikat <code>(t1? x)</code> …'] },
    { code: `;; Ein Rechteck ist ein Wert (make-rectangle h w)
;; wobei h die Hoehe und w die Breite ist
(define-struct rectangle [h w])
;; Ein Kreis ist ein Wert (make-circle r)
;; wobei r der Radius ist
(define-struct circle [r])

;; Eine Figur (shape) ist entweder
;; - ein Rechteck oder
;; - ein Kreis

;; berechnet den Flaecheninhalt einer Figur
;; shape-area: shape -> number
(check-within (shape-area (make-circle 1)) pi 0.01)
(check-expect (shape-area (make-rectangle 2.5 3)) 7.5)
(define shape-area
  (lambda [s]
    (cond
      [(circle? s) (* (circle-r s) (circle-r s) pi)]
      [(rectangle? s) (* (rectangle-h s) (rectangle-w s))])))

(shape-area (make-rectangle 2 5))`, title: 'Figuren (Folie 07)', step: true },
  ],
  syntax: [
    { anno: `(define abhebung\n  (lambda [betrag konto]\n    (cond\n      [(girokonto? konto) (abhebung-girokonto betrag konto)]\n      [(sparkonto? konto) (abhebung-sparkonto betrag konto)]\n      [(kreditkonto? konto) (abhebung-kreditkonto betrag konto)])))`, parts: [['cond', 'Eine Klausel pro Variante (Regel 9).'], ['(girokonto? konto)', 'Frage = Prädikat der Variante, automatisch durch define-struct erzeugt.'], ['(abhebung-girokonto betrag konto)', 'Antwort: Hilfsfunktion für genau diese Variante (Regel 4).']] },
  ],
  steps: [
    `Die vollständige Lösung der Klausur-Beispielaufgabe „Konten" (Beispiele für Klausuraufgaben, Aufgabe 2). Probiere mit dem Stepper aus, wie die richtige Variante gewählt wird:`,
    { code: `(define fehler 'Fehler)
;; Ein Girokonto ist ein Wert (make-girokonto kontostand transaktionen)
(define-struct girokonto [kontostand transaktionen])
;; Ein Sparkonto ist ein Wert (make-sparkonto kontostand transaktionen)
(define-struct sparkonto [kontostand transaktionen])
;; Ein Kreditkonto ist ein Wert (make-kreditkonto kontostand limit transaktionen)
(define-struct kreditkonto [kontostand limit transaktionen])
;; Ein Konto ist entweder ein Girokonto, ein Sparkonto oder ein Kreditkonto

;; Girokonto darf bis -1000 ueberzogen werden
(define abhebung-girokonto
  (lambda [betrag konto]
    (let [(neu (- (girokonto-kontostand konto) betrag))]
      (cond
        [(>= neu -1000) (make-girokonto neu (+ (girokonto-transaktionen konto) 1))]
        [else fehler]))))
;; Sparkonto darf nicht unter 0 fallen
(define abhebung-sparkonto
  (lambda [betrag konto]
    (let [(neu (- (sparkonto-kontostand konto) betrag))]
      (cond
        [(>= neu 0) (make-sparkonto neu (+ (sparkonto-transaktionen konto) 1))]
        [else fehler]))))
;; beim Kreditkonto steigt der Kontostand bis zum Limit
(define abhebung-kreditkonto
  (lambda [betrag konto]
    (let [(neu (+ (kreditkonto-kontostand konto) betrag))]
      (cond
        [(<= neu (kreditkonto-limit konto))
         (make-kreditkonto neu (kreditkonto-limit konto)
                           (+ (kreditkonto-transaktionen konto) 1))]
        [else fehler]))))
;; abhebung: number konto -> konto oder 'Fehler
(check-expect (abhebung 1000 (make-girokonto 0 0)) (make-girokonto -1000 1))
(check-expect (abhebung 1001 (make-girokonto 0 0)) fehler)
(check-expect (abhebung 100 (make-sparkonto 100 0)) (make-sparkonto 0 1))
(check-expect (abhebung 1000 (make-sparkonto 999 0)) fehler)
(check-expect (abhebung 100 (make-kreditkonto 900 1000 2)) (make-kreditkonto 1000 1000 3))
(check-expect (abhebung 101 (make-kreditkonto 1900 2000 2)) fehler)
(define abhebung
  (lambda [betrag konto]
    (cond
      [(girokonto? konto) (abhebung-girokonto betrag konto)]
      [(sparkonto? konto) (abhebung-sparkonto betrag konto)]
      [(kreditkonto? konto) (abhebung-kreditkonto betrag konto)])))

(abhebung 500 (make-sparkonto 2000 5))`, title: 'Konten – Klausur-Musterlösung (mit let aus Kapitel 8)', step: true },
  ],
  mistakes: [
    { t: 'Selektor der falschen Variante', bad: `(define shape-area\n  (lambda [s]\n    (* (rectangle-h s) (rectangle-w s))))\n(shape-area (make-circle 1))`, good: `(cond [(circle? s) ...]\n      [(rectangle? s) ...])`, why: 'Ohne Fallunterscheidung wird <code>rectangle-h</code> auf einen Kreis angewendet → Fehler „erwartet eine Struktur rectangle".' },
    { t: 'Nur eine Variante getestet', bad: `(check-expect (shape-area (make-rectangle 2 3)) 6)`, good: `(check-expect (shape-area (make-rectangle 2 3)) 6)\n(check-within (shape-area (make-circle 1)) pi 0.01)`, why: 'Regel 9 verlangt mindestens einen Test pro Variante.' },
  ],
  exercises: [
    { id: 'k5l3e1', title: 'Umfang von Figuren', task: `Benutze die Strukturen <code>rectangle</code> und <code>circle</code>. Schreibe <code>shape-perimeter</code>, das den Umfang berechnet: Rechteck 2·(h+w), Kreis 2·π·r. Rechne beim Kreis mit <code>pi</code>.`, starter: `(define-struct rectangle [h w])\n(define-struct circle [r])\n\n(define shape-perimeter\n  (lambda [s]\n    (cond\n      [... ...]\n      [... ...])))`, tests: [['(shape-perimeter (make-rectangle 2 3))', '10'], ['(< (abs (- (shape-perimeter (make-circle 1)) 6.2832)) 0.001)', '#true']], hints: ['Fragen: <code>(rectangle? s)</code> und <code>(circle? s)</code>', 'Kreis: <code>(* 2 pi (circle-r s))</code>'], solution: `(define-struct rectangle [h w])\n(define-struct circle [r])\n\n(define shape-perimeter\n  (lambda [s]\n    (cond\n      [(rectangle? s) (* 2 (+ (rectangle-h s) (rectangle-w s)))]\n      [(circle? s) (* 2 pi (circle-r s))])))` },
  ],
  quiz: [
    { t: 'tf', q: 'Gemischte Daten sind Listen mit Elementen verschiedenen Typs.', a: false, why: 'Gemischte Daten: ein Wert ist eine von mehreren Varianten. (Deine Klausur 2026!)' },
    { t: 'tf', q: 'Zur Verarbeitung gemischter Daten sollte eine Funktion in der Regel einen akkumulierenden Parameter besitzen.', a: false, why: 'Gemischte Daten verarbeitet man mit cond über die Prädikate (Regel 9). Akkumulatoren sind ein ganz anderes Thema.' },
    { t: 'order', q: 'Bringe die Schablone nach Regel 9 in Reihenfolge:', lines: ['(define f', '  (lambda [x]', '    (cond', '      [(t1? x) ...]', '      [(t2? x) ...])))'] },
    { t: 'predict', code: `(define-struct circle [r])\n(define-struct rectangle [h w])\n(define f (lambda [s] (cond [(circle? s) 'rund] [(rectangle? s) 'eckig])))\n(f (make-rectangle 1 2))` },
  ],
  summary: ['Gemischte Daten: Ein Wert ist <b>eine von mehreren Varianten</b>.', 'Regel 9: Datendefinition „Ein s ist entweder …", ein Test je Variante, cond mit Prädikaten <code>t1?</code> … <code>tn?</code>.', 'Für jede Variante oft eine eigene Hilfsfunktion (Konten-Aufgabe!).'],
},
] },

/* =================================================================== */
{ id: 'k6', no: 6, title: 'Symbole & Listen', sub: 'Symbole, S-Ausdrücke, cons, first, rest', slides: 'EidP08', badge: 'lists', lessons: [
{
  id: 'k6l1', title: 'Symbole und S-Ausdrücke', slides: 'EidP08', exam: true,
  goal: 'Du weißt, was ein Symbol ist, wie man Symbole vergleicht, was ein S-Ausdruck ist und was in Racket als <b>Atom</b> gilt.',
  explain: [
    `Nicht alles sind Zahlen. Automarken, Namen, Antworten wie „ja/nein" – für solche nicht-numerischen Daten hat Lisp/Racket <b>Symbole</b>.`,
    { ul: ['Ein Symbol beginnt mit einem <b>Hochkomma</b>: <code>\'VW</code>, <code>\'KarlMarx</code>, <code>\'Dies-ist-auch-ein-Symbol</code>, <code>\'x1</code>', 'Aufbau wie Variablennamen: Buchstaben, Ziffern, ausgewählte Sonderzeichen, <b>keine Leerzeichen</b>', 'Symbole sind <b>atomar</b> (wie Zahlen) und werden zu sich selbst ausgewertet'] },
    { ana: `Ein Symbol ist wie ein Namensschild: <code>\'Karl</code> bedeutet einfach „das Wort Karl" – nicht „der Wert, der unter Karl gespeichert ist". Ohne Hochkomma wäre <code>Karl</code> ein Name (Variable), nach dessen Wert Racket suchen würde.` },
    `Auf Symbolen gibt es im Wesentlichen nur eine Operation: den Test auf Gleichheit mit <code>equal?</code>.`,
    { code: `(equal? 'Hallo 'Hallo)\n(equal? 'Karl 'Rosa)\n(define hallo 'Hallo)\n(equal? 'Hallo hallo)\n(symbol? 'x1)` },
    { h: 'S-Ausdrücke' },
    `Symbolische Ausdrücke (<b>S-Ausdrücke</b>) wurden von McCarthy für Lisp erfunden. Ein S-Ausdruck ist`,
    { ul: ['ein <b>Atom</b>, z. B. <code>27</code>, <code>\'Karl</code>, <code>#true</code> (Atome sind numerisch, boolesch oder symbolisch), oder', 'eine <b>Folge von S-Ausdrücken in Klammern</b>, z. B. <code>\'(Karl ist 27)</code> oder <code>\'((Dies ist) (eine Liste) (mit 3 Elementen))</code>. Solche S-Ausdrücke heißen <b>Listen</b>.'] },
    { exam: `Klausur 2021: „Zu den Atomen in Racket gehören Zahlen, Symbole und Listen." → <b>falsch</b> – Listen sind <i>keine</i> Atome, sie sind zusammengesetzt.` },
    `Mit S-Ausdrücken kann man z. B. Formeln darstellen: (p + q) als <code>\'(ADD p q)</code>, (p · q) als <code>\'(MUL p q)</code>. Konstanten werden numerische, Variablen und Operatoren symbolische Atome.`,
    { code: `'(ADD p (MUL 2 q))`, box: true },
  ],
  syntax: [
    { anno: `(equal? (first '(VW Opel)) 'VW)`, parts: [["'(VW Opel)", 'Eine Liste mit zwei Symbolen. Das Hochkomma vor der Klammer „quotet" die ganze Liste – darin braucht kein Symbol ein eigenes Hochkomma.'], ['(first', 'liefert das erste Element (nächste Lektion).'], ["'VW", 'Ein Symbol.'], ['equal?', 'Vergleicht beliebige Werte, auch Symbole und Listen.']] },
  ],
  steps: [
    { stepper: `(define marke 'BMW)\n(equal? marke 'BMW)`, all: true },
  ],
  mistakes: [
    { t: 'Hochkomma vergessen', bad: `(equal? marke BMW)`, good: `(equal? marke 'BMW)`, why: 'Ohne Hochkomma sucht Racket eine Variable namens BMW → „BMW: Dieser Name ist nicht definiert".' },
    { t: 'Leerzeichen im Symbol', bad: `'Karl Marx`, good: `'KarlMarx  ; oder 'Karl-Marx`, why: 'Ein Leerzeichen beendet das Symbol. <code>\'Karl Marx</code> sind ein Symbol und ein Name.' },
  ],
  exercises: [
    { id: 'k6l1e1', title: 'Ampel', task: `Schreibe eine Funktion <code>naechste-farbe</code>, die zu einem Ampel-Symbol die nächste Farbe liefert: <code>'rot</code> → <code>'rotgelb</code> → <code>'gruen</code> → <code>'gelb</code> → <code>'rot</code>.`, starter: `(define naechste-farbe\n  (lambda [farbe]\n    (cond\n      ...)))`, tests: [['(naechste-farbe (quote rot))', `'rotgelb`], ['(naechste-farbe (quote rotgelb))', `'gruen`], ['(naechste-farbe (quote gruen))', `'gelb`], ['(naechste-farbe (quote gelb))', `'rot`]], hints: ['Vergleiche mit <code>(equal? farbe \'rot)</code>.'], solution: `(define naechste-farbe\n  (lambda [farbe]\n    (cond\n      [(equal? farbe 'rot) 'rotgelb]\n      [(equal? farbe 'rotgelb) 'gruen]\n      [(equal? farbe 'gruen) 'gelb]\n      [else 'rot])))` },
  ],
  quiz: [
    { t: 'tf', q: 'Zu den Atomen in Racket gehören Zahlen, Symbole und Listen.', a: false, why: 'Listen sind zusammengesetzt. Atome sind numerisch, boolesch oder symbolisch.' },
    { t: 'predict', code: `(equal? 'X1 'X2)` },
    { t: 'predict', code: `(equal? '(X1) 'X2)` },
    { t: 'predict', code: `(define Karl 'Rosa)\n(equal? Karl 'Karl)` },
    { t: 'mc', q: 'Welche Operation ist laut Vorlesung auf Symbolen definiert?', o: ['Nur der Test auf Gleichheit (equal?)', 'Addition', 'Vergleich mit <', 'Länge bestimmen'], a: 0 },
  ],
  summary: ['Symbole: <code>\'name</code> – atomar, self-evaluating, ohne Leerzeichen.', 'Vergleich mit <code>equal?</code>.', 'S-Ausdruck = Atom oder Folge von S-Ausdrücken in Klammern (= Liste).', 'Atome: Zahlen, Wahrheitswerte, Symbole – <b>keine</b> Listen.'],
},
{
  id: 'k6l2', title: 'Listen bauen: cons, empty, list', slides: 'EidP08', exam: true,
  goal: 'Du verstehst, dass jede Liste aus <b>erstem Element</b> und <b>Restliste</b> besteht, kannst Listen mit <code>cons</code> von hinten aufbauen und kennst die Kurzschreibweisen <code>list</code> und <code>\'(…)</code>.',
  explain: [
    `Listen sind <b>die</b> wichtigste Datenstruktur in Racket. Das Geheimnis: Jede (nicht-leere) Liste besteht aus genau <b>zwei Teilen</b>:`,
    { ol: ['dem <b>ersten Element</b> und', 'der <b>Restliste</b> – die selbst wieder eine Liste ist.'] },
    `Startpunkt ist die <b>leere Liste</b>: <code>empty</code> oder <code>\'()</code>. Mit <code>cons</code> hängst du ein neues Element <b>vorne</b> an eine Liste:`,
    { ana: `Stell dir einen Zug vor. Die leere Liste ist der Prellbock am Gleisende. <code>cons</code> koppelt einen neuen Waggon <b>vorne</b> an. Jeder Waggon trägt ein Element und ist an den Rest des Zuges gekoppelt. Um einen Zug mit Karl, Rosa, Klara zu bauen, koppelst du zuerst Karl an den Prellbock, dann Rosa davor, dann Klara davor.` },
    { code: `(cons 'Karl empty)`, box: true },
    { code: `(cons 'Rosa (cons 'Karl empty))`, box: true },
    { code: `(cons 'Klara (cons 'Rosa (cons 'Karl empty)))`, box: true },
    `Das Box-Diagramm zeigt jede cons-Zelle als zwei Kästchen: links das Element (<b>first</b>), rechts der Zeiger auf die Restliste (<b>rest</b>). Der Schrägstrich steht für die leere Liste.`,
    { h: 'Kurzschreibweisen' },
    { table: { head: ['Schreibweise', 'Bedeutung'], rows: [['<code>(cons 1 (cons 2 (cons 3 empty)))</code>', 'die Grundform'], ['<code>(list 1 2 3)</code>', 'dasselbe, kürzer – die Argumente werden ausgewertet'], ["<code>'(1 2 3)</code>", 'dasselbe als Quote – <b>nichts</b> darin wird ausgewertet']] } },
    { code: `(equal? (cons 1 (cons 2 (cons 3 empty)))\n        (list 1 2 3))\n(list (+ 1 1) 'a)\n'((+ 1 1) a)` },
    { warn: `Achte auf den Unterschied: <code>(list (+ 1 1) \'a)</code> ergibt die Liste mit 2 und a. <code>\'((+ 1 1) a)</code> ergibt eine Liste, deren erstes Element die <b>Liste</b> <code>(+ 1 1)</code> ist – aus den Symbolen +, und zwei Zahlen. In einem Quote wird nichts ausgerechnet.` },
    `DrRacket zeigt Listen in der Lehrsprache standardmäßig als <code>(list 1 2 3)</code> an. In den Einstellungen (⚙) kannst du auf <code>\'(1 2 3)</code> umschalten.`,
  ],
  syntax: [
    { anno: `(cons 'Rosa (cons 'Karl empty))`, parts: [['cons', 'Konstruktor für Listen: zwei Argumente – neues erstes Element und eine Liste.'], ["'Rosa", 'Das neue <b>erste</b> Element.'], ["(cons 'Karl empty)", 'Die <b>Restliste</b> – selbst wieder mit cons gebaut.'], ['empty', 'Die leere Liste (auch <code>\'()</code>) – das Ende jeder Liste.']] },
    `Die Datendefinition aus den Folien sagt dasselbe rekursiv:`,
    { code: `;; Eine Liste-von-Symbolen (lvs) ist entweder\n;; 1. die leere Liste empty oder\n;; 2. (cons s lvs), wobei s ein Symbol und\n;;    lvs eine Liste-von-Symbolen ist.`, run: false },
    `Beachte den <b>Selbstbezug</b>: Eine Liste wird mithilfe einer (kürzeren) Liste definiert. Das ist der Schlüssel zur Rekursion im nächsten Kapitel.`,
  ],
  steps: [
    { stepper: `(cons (+ 1 2) (list 'a (* 2 2)))`, all: true },
    `Auch <code>cons</code> ist eine ganz normale Funktion: Erst werden ihre Argumente ausgewertet, dann wird die neue Liste gebaut.`,
  ],
  mistakes: [
    { t: 'cons hinten anhängen wollen', bad: `(cons (list 1 2) 3)`, good: `(cons 3 (list 1 2))      ; vorne\n(append (list 1 2) (list 3)) ; hinten`, why: '<code>cons</code> hängt immer <b>vorne</b> an, und das zweite Argument muss eine Liste sein.' },
    { t: 'cons mit zwei Elementen', bad: `(cons 1 2)`, good: `(cons 1 (cons 2 empty))  ; oder (list 1 2)`, why: 'In der Lehrsprache erwartet cons als zweites Argument eine Liste.' },
    { t: 'Liste in Liste statt Elemente', bad: `(cons (list 1 2) (list 3 4))\n; => (list (list 1 2) 3 4)`, good: `(append (list 1 2) (list 3 4))\n; => (list 1 2 3 4)`, why: 'cons macht das erste Argument zu <b>einem</b> Element – auch wenn es eine Liste ist.' },
  ],
  exercises: [
    { id: 'k6l2e1', title: 'Liste mit cons bauen', task: `Definiere <code>autos</code> als die Liste mit den Symbolen VW, Opel, Toyota (in dieser Reihenfolge) – und zwar <b>nur</b> mit <code>cons</code> und <code>empty</code>.`, starter: `(define autos\n  ...)\nautos`, tests: [['autos', `'(VW Opel Toyota)`]], mustUse: ['cons'], mustNot: ['list'], hints: ['Von hinten aufbauen: <code>(cons \'Toyota empty)</code>', 'Dann Opel davor, dann VW davor.'], solution: `(define autos\n  (cons 'VW (cons 'Opel (cons 'Toyota empty))))\nautos` },
    { id: 'k6l2e2', title: 'Element vorne anfügen', task: `Schreibe eine Funktion <code>vorne-anfuegen</code>, die ein Element und eine Liste bekommt und die Liste mit dem Element vorne zurückgibt. (Ja, das ist im Grunde cons – es geht ums Verständnis der Argumentreihenfolge.)`, starter: `(define vorne-anfuegen\n  (lambda [elem liste]\n    ...))`, tests: [['(vorne-anfuegen 0 (list 1 2))', `'(0 1 2)`], ['(vorne-anfuegen (quote a) empty)', `'(a)`]], hints: ['<code>(cons elem liste)</code>'], solution: `(define vorne-anfuegen\n  (lambda [elem liste]\n    (cons elem liste)))` },
  ],
  quiz: [
    { t: 'predict', code: `(cons 'A '())` },
    { t: 'predict', code: `(cons '(A B) '(A B))` },
    { t: 'predict', code: `(cons '((A)) empty)` },
    { t: 'predict', code: `(cons 1 2)` },
    { t: 'mc', q: 'Welcher Ausdruck ist gleich <code>(list 1 2 3)</code>?', o: ['<code>(cons 1 (cons 2 (cons 3 empty)))</code>', '<code>(cons 1 2 3)</code>', '<code>(cons (cons 1 2) 3)</code>', '<code>(cons 3 (cons 2 (cons 1 empty)))</code>'], a: 0 },
    { t: 'order', q: 'Baue die Liste <code>(list \'a \'b \'c)</code> Schritt für Schritt – in welcher Reihenfolge entstehen die Teillisten?', lines: ["empty", "(cons 'c empty)", "(cons 'b (cons 'c empty))", "(cons 'a (cons 'b (cons 'c empty)))"] },
  ],
  summary: ['Jede nicht-leere Liste = erstes Element + Restliste.', '<code>empty</code> / <code>\'()</code> ist die leere Liste.', '<code>(cons element liste)</code> hängt vorne an; Liste muss das zweite Argument sein.', '<code>(list …)</code> wertet aus, <code>\'(…)</code> nicht.'],
},
{
  id: 'k6l3', title: 'Listen zerlegen: first, rest, empty?', slides: 'EidP08', exam: true,
  goal: 'Du greifst mit <code>first</code> und <code>rest</code> (auch verschachtelt) auf beliebige Elemente zu, prüfst mit <code>empty?</code>/<code>cons?</code> und kannst verschachtelte Listen sicher auswerten – wie in Übungsaufgabe 16 und Klausur-Auswertungsaufgaben.',
  explain: [
    `Zum Zerlegen gibt es genau zwei Funktionen – das Gegenstück zu cons:`,
    { ul: ['<code>(first liste)</code>: das erste Element einer <b>nicht-leeren</b> Liste', '<code>(rest liste)</code>: die Restliste einer <b>nicht-leeren</b> Liste (immer eine Liste!)'] },
    { tip: `Die zwei wichtigsten Gleichungen:<br><code>(first (cons elem liste)) = elem</code><br><code>(rest (cons elem liste)) = liste</code>`, tt: 'cons, first und rest' },
    { ana: `Zurück zum Zug: <code>first</code> schaut in den vordersten Waggon. <code>rest</code> koppelt den vordersten Waggon ab und gibt dir den restlichen Zug. Willst du in den dritten Waggon schauen: zweimal abkoppeln, dann in den vordersten schauen: <code>(first (rest (rest zug)))</code>.` },
    { code: `(define l (list 1 2 3))\n(first l)\n(rest l)\n(first (rest l))\n(rest (rest (rest l)))` },
    `Ist die Liste leer, gibt es kein erstes Element:`,
    { code: `(first empty)`, err: true },
    `Deshalb prüft man vorher mit den <b>Prädikaten</b>: <code>(empty? l)</code> ist #true für die leere Liste, <code>(cons? l)</code> für eine nicht-leere. Listen sind also selbst <b>gemischte Daten</b>: entweder leer oder ein cons!`,
    { h: 'Verschachtelte Listen' },
    `Elemente einer Liste können selbst Listen sein. Dann liefert <code>first</code> eine Liste:`,
    { code: `'((A) B C D)`, box: true },
    { code: `(first '((A) B C D))\n(rest '((A) (B C D)))\n(first '(((A))))\n(rest '(((A))))\n(first (first '((A) B)))` },
    { exam: `Klausur 2021, Frage 10: „Geben Sie alle Auswertungsschritte an: <code>((lambda [l] (first (rest (rest l)))) (cons 3 (list 2 1 0)))</code>" – die Antwort im Protokoll war „komplett falsch". Schau dir die Lösung unten im Stepper genau an!` },
  ],
  syntax: [
    { anno: `(first (rest (rest l)))`, parts: [['(rest l)', 'Innen: Liste ohne erstes Element.'], ['(rest (rest l))', 'Nochmal: ohne die ersten zwei Elemente.'], ['(first', 'Außen: davon das erste → insgesamt das <b>dritte</b> Element von l.']] },
    `Lies verschachtelte Zugriffe <b>von innen nach außen</b>. Für die ersten Elemente gibt es auch <code>second</code>, <code>third</code>, …`,
  ],
  steps: [
    { stepper: `((lambda [l] (first (rest (rest l))))\n (cons 3 (list 2 1 0)))`, title: 'Klausur 2021, Frage 10', all: true },
    `Zuerst wird das Argument <code>(cons 3 (list 2 1 0))</code> komplett zu <code>(list 3 2 1 0)</code> ausgewertet, dann eingesetzt, dann zweimal rest und einmal first: Ergebnis <b>1</b>.`,
  ],
  mistakes: [
    { t: 'first auf leere Liste', bad: `(first (rest (list 1)))`, good: `(cond [(empty? (rest l)) ...]\n      [else (first (rest l))])`, why: '<code>(rest (list 1))</code> ist leer – davon gibt es kein first.' },
    { t: 'rest liefert eine Liste, kein Element', bad: `(+ 1 (rest (list 1 2)))`, good: `(+ 1 (first (rest (list 1 2))))`, why: '<code>(rest (list 1 2))</code> ist <code>(list 2)</code> – eine Liste, keine Zahl.' },
  ],
  exercises: [
    { id: 'k6l3e1', title: 'Drittes Element', task: `Schreibe eine Funktion <code>drittes</code>, die das dritte Element einer Liste (mit mindestens 3 Elementen) liefert – nur mit <code>first</code> und <code>rest</code>.`, starter: `(define drittes\n  (lambda [l]\n    ...))`, tests: [['(drittes (list 1 2 3 4))', '3'], ['(drittes (quote (a b c)))', `'c`]], mustNot: ['third', 'list-ref'], hints: ['Zweimal rest, dann first.'], solution: `(define drittes\n  (lambda [l]\n    (first (rest (rest l)))))` },
    { id: 'k6l3e2', title: 'Tausche die ersten beiden', task: `Schreibe <code>tausche</code>, die bei einer Liste mit mindestens 2 Elementen die ersten beiden Elemente vertauscht. Beispiel: <code>(tausche (list 1 2 3))</code> → <code>(list 2 1 3)</code>.`, starter: `(define tausche\n  (lambda [l]\n    ...))`, tests: [['(tausche (list 1 2 3))', '(list 2 1 3)'], ['(tausche (quote (a b)))', `'(b a)`]], hints: ['Das neue erste Element ist <code>(first (rest l))</code>.', '<code>(cons (first (rest l)) (cons (first l) (rest (rest l))))</code>'], solution: `(define tausche\n  (lambda [l]\n    (cons (first (rest l))\n          (cons (first l)\n                (rest (rest l))))))` },
  ],
  quiz: [
    { t: 'predict', code: `(first '((A) B C D))` },
    { t: 'predict', code: `(rest '((A)(B C D)))` },
    { t: 'predict', code: `(first '(((A))))` },
    { t: 'predict', code: `(rest '(((A))))` },
    { t: 'predict', code: `(empty? '(()))`, why: 'Die Liste enthält ein Element (die leere Liste) – sie ist also nicht leer.' },
    { t: 'predict', code: `(list? '(X1))` },
    { t: 'predict', code: `((lambda [l] (first (rest (rest l))))\n (cons 3 (list 2 1 0)))` },
    { t: 'fill', q: 'Das zweite Element:', code: `(define zweites\n  (lambda [l]\n    (___ (___ l))))`, a: [['first'], ['rest']], tests: [['(zweites (list 7 8 9))', '8']] },
  ],
  summary: ['<code>first</code>: erstes Element; <code>rest</code>: Restliste (immer eine Liste).', '<code>(first (cons e l)) = e</code>, <code>(rest (cons e l)) = l</code>.', 'Vorher prüfen: <code>empty?</code> / <code>cons?</code> – Listen sind gemischte Daten.', 'Verschachtelte Zugriffe von innen nach außen lesen.'],
},
] }
);
