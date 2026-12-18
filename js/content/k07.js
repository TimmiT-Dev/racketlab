/* Lerninhalte Kapitel 7 – Rekursion (Folien EidP05, EidP08) */
(window.CHAPTERS = window.CHAPTERS || []).push(
{ id: 'k7', no: 7, title: 'Rekursion', sub: 'Basisfall, Schablone, Listen verarbeiten', slides: 'EidP05, EidP08', badge: 'rec', lessons: [
{
  id: 'k7l1', title: 'Was ist Rekursion?', slides: 'EidP05, EidP10', exam: true,
  goal: 'Du verstehst, was Rekursion ist, was <b>Basisfall</b> und <b>rekursiver Fall</b> sind, warum eine Rekursion endet – und du kannst jeden einzelnen Aufruf samt Rückgabe verfolgen.',
  explain: [
    `<b>Rekursion</b> heißt: Eine Funktion ruft sich <b>selbst</b> auf – aber immer mit einem <b>kleineren</b> Problem. Irgendwann ist das Problem so klein, dass die Antwort sofort feststeht.`,
    { ana: `Du stehst in einer langen Schlange und willst wissen, an welcher Stelle du stehst. Du fragst die Person vor dir: „Welche Nummer bist du?" Die fragt wiederum ihren Vordermann – und so weiter. Die erste Person in der Schlange muss niemanden fragen: „Ich bin Nummer 1." (<b>Basisfall</b>). Dann wandern die Antworten zurück: „Ich bin 2", „Ich bin 3" … bis zu dir. Jede Person rechnet: <i>Antwort von vorne + 1</i> (<b>rekursiver Fall</b>).` },
    `Jede rekursive Funktion braucht zwei Teile:`,
    { table: { head: ['Teil', 'Bedeutung', 'Bei der Fakultät'], rows: [['<b>Basisfall</b> (Rekursionsbasis)', 'Ein Fall, der <b>ohne</b> Selbstaufruf direkt beantwortet wird. Hier endet die Rekursion.', '0! = 1'], ['<b>Rekursiver Fall</b>', 'Die Funktion ruft sich mit einem <b>kleineren</b> Argument auf und baut das Ergebnis daraus.', 'n! = n · (n−1)!']] } },
    { code: `;; berechnet die Fakultaet n! einer natuerlichen Zahl n
;; fakultaet: number -> number
(check-expect (fakultaet 0) 1)
(check-expect (fakultaet 3) 6)
(check-expect (fakultaet 5) 120)
(define fakultaet
  (lambda [n]
    (cond
      [(= n 0) 1]                           ; Basisfall
      [else (* n (fakultaet (- n 1)))])))   ; rekursiver Fall

(fakultaet 4)`, trace: true, step: true },
    { h: 'Warum endet das?' },
    `Weil das Argument bei jedem Aufruf <b>kleiner</b> wird (n → n−1) und irgendwann den Basisfall (0) erreicht. Fehlt der Basisfall oder wird das Argument nicht kleiner, entsteht eine <b>Endlos-Rekursion</b>.`,
    { h: 'Rekursionsabstieg und -aufstieg' },
    `Bei <code>(fakultaet 4)</code> kann <code>(* 4 …)</code> erst gerechnet werden, wenn <code>(fakultaet 3)</code> fertig ist. Die Multiplikationen werden „aufgeschoben" (<b>verzögerte Operationen</b>) – das ist der <b>Rekursionsabstieg</b>. Erst wenn der Basisfall 1 liefert, werden die wartenden Multiplikationen von innen nach außen ausgerechnet – der <b>Rekursionsaufstieg</b>.`,
    { code: `;; (fakultaet 4)
;; = (* 4 (fakultaet 3))
;; = (* 4 (* 3 (fakultaet 2)))
;; = (* 4 (* 3 (* 2 (fakultaet 1))))
;; = (* 4 (* 3 (* 2 (* 1 (fakultaet 0)))))   <- Abstieg
;; = (* 4 (* 3 (* 2 (* 1 1))))               <- Basisfall
;; = (* 4 (* 3 (* 2 1)))                     <- Aufstieg
;; = (* 4 (* 3 2))
;; = (* 4 6)
;; = 24`, run: false, title: 'verkürzte Schreibweise (wie Folie 10)' },
  ],
  syntax: [
    { anno: `(define fakultaet\n  (lambda [n]\n    (cond\n      [(= n 0) 1]\n      [else (* n (fakultaet (- n 1)))])))`, parts: [['(= n 0)', 'Frage des <b>Basisfalls</b>: Sind wir beim kleinsten Problem angekommen?'], ['1', 'Antwort des Basisfalls – <b>ohne</b> Selbstaufruf.'], ['(fakultaet (- n 1))', 'Der <b>rekursive Aufruf</b> mit kleinerem Argument n−1. Wir vertrauen darauf, dass er (n−1)! liefert.'], ['(* n', 'Das Teilergebnis wird mit n <b>kombiniert</b> – diese Multiplikation wartet auf den rekursiven Aufruf.']] },
    { tip: `Der wichtigste Denk-Trick: <b>Vertraue dem rekursiven Aufruf.</b> Stell dir beim Schreiben einfach vor, <code>(fakultaet (- n 1))</code> liefere schon das richtige Ergebnis. Du musst nur noch überlegen: Wie mache ich daraus das Ergebnis für n?` },
  ],
  steps: [
    `Beobachte den <b>Aufrufstapel</b>: Jeder Aufruf kommt oben drauf und wartet, bis der darüber fertig ist. Spiele die Animation ab:`,
    { trace: `(define fakultaet\n  (lambda [n]\n    (cond\n      [(= n 0) 1]\n      [else (* n (fakultaet (- n 1)))])))\n(fakultaet 4)`, title: '(fakultaet 4)' },
    `Und genauso mit dem Ersetzungsmodell, jeder einzelne Schritt:`,
    { stepper: `(define fakultaet\n  (lambda [n]\n    (cond\n      [(= n 0) 1]\n      [else (* n (fakultaet (- n 1)))])))\n(fakultaet 2)`, title: '(fakultaet 2)' },
    `Fibonacci hat <b>zwei</b> rekursive Aufrufe – sieh dir an, wie viele Aufrufe dadurch entstehen:`,
    { trace: `(define fib\n  (lambda [n]\n    (cond\n      [(<= n 2) 1]\n      [else (+ (fib (- n 1)) (fib (- n 2)))])))\n(fib 5)`, title: '(fib 5)' },
  ],
  mistakes: [
    { t: 'Basisfall vergessen', bad: `(define fakultaet\n  (lambda [n]\n    (* n (fakultaet (- n 1)))))`, good: `(define fakultaet\n  (lambda [n]\n    (cond [(= n 0) 1]\n          [else (* n (fakultaet (- n 1)))])))`, why: 'Ohne Basisfall ruft sich die Funktion endlos selbst auf (0, −1, −2, …) → „Abbruch: Das Programm läuft zu lange".' },
    { t: 'Argument wird nicht kleiner', bad: `[else (* n (fakultaet n))]`, good: `[else (* n (fakultaet (- n 1)))]`, why: 'Der rekursive Aufruf muss ein <b>kleineres</b> Problem bekommen, sonst erreicht er nie den Basisfall.' },
    { t: 'Falscher Basiswert', bad: `[(= n 0) 0]`, good: `[(= n 0) 1]`, why: 'Mit 0 als Basiswert wird jedes Produkt 0. Frage dich: Was ist das richtige Ergebnis für das kleinste Problem? 0! = 1.' },
  ],
  exercises: [
    { id: 'k7l1e1', title: 'Summe 1 bis n', task: `Schreibe eine rekursive Funktion <code>summe-bis</code>, die 0 + 1 + 2 + … + n berechnet (n natürliche Zahl).`, starter: `;; berechnet die Summe der Zahlen von 0 bis n\n;; summe-bis: number -> number\n(check-expect (summe-bis 0) 0)\n(check-expect (summe-bis 4) 10)\n(define summe-bis\n  (lambda [n]\n    (cond\n      [... ...]\n      [else ...])))`, tests: [['(summe-bis 0)', '0'], ['(summe-bis 1)', '1'], ['(summe-bis 4)', '10'], ['(summe-bis 100)', '5050']], hints: ['Basisfall: <code>[(= n 0) 0]</code>', 'Rekursiver Fall: Wenn summe-bis(n−1) schon stimmt – was musst du noch addieren?', '<code>[else (+ n (summe-bis (- n 1)))]</code>'], solution: `(define summe-bis\n  (lambda [n]\n    (cond\n      [(= n 0) 0]\n      [else (+ n (summe-bis (- n 1)))])))` },
    { id: 'k7l1e2', title: 'Potenz', task: `Schreibe rekursiv <code>hoch</code>: <code>(hoch b e)</code> = b<sup>e</sup> für natürliche Zahlen e, ohne <code>expt</code>.`, starter: `(define hoch\n  (lambda [b e]\n    ...))`, tests: [['(hoch 2 0)', '1'], ['(hoch 2 10)', '1024'], ['(hoch 3 3)', '27']], mustNot: ['expt'], hints: ['b⁰ = 1', 'bᵉ = b · bᵉ⁻¹'], solution: `(define hoch\n  (lambda [b e]\n    (cond\n      [(= e 0) 1]\n      [else (* b (hoch b (- e 1)))])))` },
  ],
  quiz: [
    { t: 'mc', q: 'Was ist der Basisfall einer rekursiven Funktion?', o: ['Der Fall, der ohne rekursiven Aufruf direkt beantwortet wird', 'Der erste Aufruf der Funktion', 'Der Fall mit dem größten Argument', 'Die else-Klausel'], a: 0 },
    { t: 'tf', q: 'Rekursive Aufrufe einer Funktion stehen in der Regel innerhalb einer Fallunterscheidung.', a: true, why: 'Sonst gäbe es keinen Basisfall, der die Rekursion beendet. (Klausur 2021)' },
    { t: 'tf', q: 'Eine Funktion besteht entweder aus einem atomaren Wert oder aus einem rekursiven Aufruf.', a: false, why: 'Eine Funktion hat einen Rumpf, der ein beliebiger Ausdruck sein kann. (Klausur 2017, 1e)' },
    { t: 'predict', code: `(define f (lambda [n] (cond [(= n 0) 0] [else (+ 2 (f (- n 1)))])))\n(f 5)` },
    { t: 'predict', code: `(define g (lambda [n] (cond [(= n 1) 1] [else (+ (+ n n) (g (- n 1)))])))\n(g 3)` },
    { t: 'order', q: 'Ordne die Auswertung von <code>(fakultaet 2)</code> in Kurzform:', lines: ['(fakultaet 2)', '(* 2 (fakultaet 1))', '(* 2 (* 1 (fakultaet 0)))', '(* 2 (* 1 1))', '(* 2 1)', '2'] },
  ],
  summary: ['Rekursion: Eine Funktion ruft sich selbst mit einem <b>kleineren</b> Problem auf.', 'Basisfall: direkte Antwort ohne Selbstaufruf – hier endet die Rekursion.', 'Rekursiver Fall: Teilergebnis des Selbstaufrufs mit dem aktuellen Wert kombinieren.', 'Abstieg (Operationen werden aufgeschoben) → Basisfall → Aufstieg (Ergebnisse wandern zurück).', 'Denk-Trick: dem rekursiven Aufruf vertrauen.'],
},
{
  id: 'k7l2', title: 'Listen rekursiv verarbeiten: die Schablone', slides: 'EidP08', exam: true,
  goal: 'Du kannst aus der rekursiven <b>Datendefinition</b> einer Liste die passende <b>Funktionsschablone</b> ableiten (Regeln 10–13) und damit Funktionen wie <code>summe</code>, <code>laenge</code> oder <code>enthaelt-bmw?</code> schreiben – mit Vertrag und Tests.',
  explain: [
    `Listen können beliebig lang sein. Wie soll eine Funktion mit einer Liste klarkommen, deren Länge sie nicht kennt? Antwort: Sie macht es genau so, wie die Liste <b>definiert</b> ist.`,
    { code: `;; Eine Liste-von-Zahlen (lvz) ist entweder\n;; 1. die leere Liste empty oder\n;; 2. (cons z lvz), wobei z eine Zahl und\n;;    lvz eine Liste-von-Zahlen ist.`, run: false, title: 'Datendefinition (Regel 11)' },
    `Zwei Fälle in der Definition → zwei Fälle in der Funktion. Ein Selbstbezug in der Definition („lvz ist eine Liste-von-Zahlen") → ein rekursiver Aufruf in der Funktion. Die Funktionsschablone ist „isomorph" (gleich gebaut) zur Datendefinition:`,
    { code: `(define listen-funktion\n  (lambda [lvz]\n    (cond\n      [(empty? lvz) ...]\n      [else ... (first lvz)\n            ... (listen-funktion (rest lvz)) ...])))`, run: false, title: 'Die Funktionsschablone (Regel 13) – auswendig lernen!' },
    { ana: `Ein Stapel Briefe, den du abarbeitest: Ist der Stapel leer? → fertig (Basisfall). Sonst: Nimm den obersten Brief (<code>first</code>), bearbeite ihn, und gib den Reststapel (<code>rest</code>) an deinen Zwilling, der exakt dasselbe tut. Am Ende kombinierst du dein Ergebnis mit dem deines Zwillings.` },
    { h: 'Die Regeln im Überblick' },
    { table: { head: ['Regel', 'Inhalt'], rows: [['<b>10 Vertrag</b>', 'Kommentar mit Datentypen: <code>;; summe: (list-of number) -> number</code>'], ['<b>11 Datendefinition</b>', 'Präzise rekursive Datendefinition aufschreiben (Fall ohne und Fall mit Selbstbezug)'], ['<b>12 Testfälle</b>', 'Mindestens je ein Test für <b>keine</b>, <b>genau ein</b>, <b>mehr als ein</b> Element'], ['<b>13 Schablone</b>', 'cond mit Klausel je Fall; im rekursiven Fall <code>(first …)</code> und die Funktion angewandt auf <code>(rest …)</code>']] } },
    { h: 'Schablone ausfüllen' },
    { ol: ['<b>Basisfall</b> zuerst: Was ist das Ergebnis für die leere Liste? (Steht meist schon in den Tests.)', '<b>Rekursiver Fall</b>: Nimm an, <code>(f (rest l))</code> liefert schon das richtige Ergebnis für die Restliste. Wie kombinierst du es mit <code>(first l)</code>?'] },
    { code: `;; berechnet die Summe der Elemente einer Liste von Zahlen
;; summe: (list-of number) -> number
(check-expect (summe empty) 0)
(check-expect (summe (list 5)) 5)
(check-expect (summe (list 1 2 3)) 6)
(define summe
  (lambda [lvz]
    (cond
      [(empty? lvz) 0]
      [else (+ (first lvz)
               (summe (rest lvz)))])))

(summe (list 3 4 5))`, step: true, trace: true, title: 'summe – Schablone ausgefüllt' },
  ],
  syntax: [
    `Das Beispiel aus den Folien: Kommt <code>\'BMW</code> in der Liste der Automarken vor?`,
    { anno: `;; ermittelt, ob das Symbol 'BMW in der liste-von-symbolen auftritt
;; enthaelt-bmw? : (list-of symbol) -> boolean
(define enthaelt-bmw?
  (lambda [lvs]
    (cond
      [(empty? lvs) #false]
      [(equal? (first lvs) 'BMW) #true]
      [else (enthaelt-bmw? (rest lvs))])))`, parts: [[';; enthaelt-bmw? : (list-of symbol) -> boolean', '<b>Vertrag</b> (Regel 10): Eingabe Liste von Symbolen, Ausgabe Wahrheitswert.'], ['[(empty? lvs) #false]', '<b>Basisfall</b>: In der leeren Liste ist BMW nicht enthalten.'], ["[(equal? (first lvs) 'BMW) #true]", 'Ist das erste Element BMW? Dann sind wir fertig.'], ['[else (enthaelt-bmw? (rest lvs))]', 'Sonst: Suche in der <b>Restliste</b> weiter – rekursiver Aufruf.']] },
    `Alternative „geeignete Kombination" mit <code>or</code>: <code>[(cons? lvs) (or (equal? (first lvs) 'BMW) (enthaelt-bmw? (rest lvs)))]</code>.`,
  ],
  steps: [
    { stepper: `(define enthaelt-bmw?\n  (lambda [lvs]\n    (cond\n      [(empty? lvs) #false]\n      [(equal? (first lvs) 'BMW) #true]\n      [else (enthaelt-bmw? (rest lvs))])))\n(enthaelt-bmw? '(VW BMW Audi))`, title: "(enthaelt-bmw? '(VW BMW Audi))" },
    { trace: `(define laenge\n  (lambda [l]\n    (cond\n      [(empty? l) 0]\n      [else (+ 1 (laenge (rest l)))])))\n(laenge '(a b c d))`, title: 'laenge – Aufrufe' },
  ],
  mistakes: [
    { t: 'Rekursion auf die ganze Liste', bad: `[else (+ (first lvz) (summe lvz))]`, good: `[else (+ (first lvz) (summe (rest lvz)))]`, why: 'Der rekursive Aufruf muss die <b>Restliste</b> bekommen, sonst wird die Liste nie kürzer → Endlos-Rekursion.' },
    { t: 'Falscher Basiswert beim Produkt', bad: `(define produkt\n  (lambda [l]\n    (cond [(empty? l) 0]\n          [else (* (first l) (produkt (rest l)))])))`, good: `(cond [(empty? l) 1] ...)`, why: 'Das neutrale Element der Multiplikation ist 1. Mit 0 wäre jedes Produkt 0.' },
    { t: 'first ohne Leer-Prüfung', bad: `(define summe\n  (lambda [l]\n    (+ (first l) (summe (rest l)))))`, good: `(cond [(empty? l) 0]\n      [else (+ (first l) (summe (rest l)))])`, why: 'Irgendwann ist die Restliste leer – dann wirft <code>first</code> einen Fehler.' },
  ],
  exercises: [
    { id: 'k7l2e1', title: 'quadsum (Klausur-Beispiel 3a)', task: `Die Funktion <code>quadsum</code> liefert, angewendet auf eine Liste von Zahlen, die <b>Summe der Quadrate</b> der Elemente. Wende die Regeln an: Vertrag, Tests (0, 1, mehrere Elemente), Schablone.`, starter: `;; liefert die Summe der Quadrate der Elemente\n;; quadsum: ...\n\n(define quadsum\n  (lambda [lvz]\n    (cond\n      [(empty? lvz) ...]\n      [else ... (first lvz)\n            ... (quadsum (rest lvz)) ...])))`, tests: [['(quadsum empty)', '0'], ['(quadsum (list 1))', '1'], ['(quadsum (list 1 2 3))', '14'], ['(quadsum (list -2 5))', '29']], mustNot: ['map', 'foldr', 'foldl'], hints: ['Basisfall: Summe der leeren Liste = 0.', 'Rekursiver Fall: Quadrat des ersten Elements plus quadsum der Restliste.', '<code>(+ (sqr (first lvz)) (quadsum (rest lvz)))</code>'], solution: `;; liefert die Summe der Quadrate der Elemente\n;; quadsum: (list-of number) -> number\n(check-expect (quadsum empty) 0)\n(check-expect (quadsum '(1)) 1)\n(check-expect (quadsum '(1 2 3)) 14)\n(define quadsum\n  (lambda [lvz]\n    (cond\n      [(empty? lvz) 0]\n      [else (+ (sqr (first lvz))\n               (quadsum (rest lvz)))])))` },
    { id: 'k7l2e2', title: 'enthaelt? (Aufgabe 17d)', task: `Schreibe <code>enthaelt?</code>: Für ein Symbol s und eine Liste von Symbolen lvs liefert es #true, wenn s in lvs vorkommt.`, starter: `;; enthaelt?: symbol (list-of symbol) -> boolean\n(define enthaelt?\n  (lambda [s lvs]\n    ...))`, tests: [['(enthaelt? (quote b) (quote (a b c)))', '#true'], ['(enthaelt? (quote x) (quote (a b c)))', '#false'], ['(enthaelt? (quote x) empty)', '#false']], mustNot: ['member?', 'member'], hints: ['Wie enthaelt-bmw?, nur mit s statt \'BMW.', 'Der rekursive Aufruf braucht beide Argumente: <code>(enthaelt? s (rest lvs))</code>'], solution: `(define enthaelt?\n  (lambda [s lvs]\n    (cond\n      [(empty? lvs) #false]\n      [(equal? (first lvs) s) #true]\n      [else (enthaelt? s (rest lvs))])))` },
    { id: 'k7l2e3', title: 'maximum (Aufgabe 17c)', task: `Schreibe <code>maximum</code>, das die größte Zahl einer <b>nicht-leeren</b> Liste liefert – ohne <code>max</code>. Tipp: Bei nicht-leeren Listen ist der Basisfall „nur noch ein Element": <code>(empty? (rest l))</code>.`, starter: `(define maximum\n  (lambda [l]\n    (cond\n      [(empty? (rest l)) ...]\n      [else ...])))`, tests: [['(maximum (list 5))', '5'], ['(maximum (list 3 9 2))', '9'], ['(maximum (list -1 -5))', '-1']], mustNot: ['max', 'argmax'], hints: ['Basisfall: Bei einem Element ist es selbst das Maximum: <code>(first l)</code>.', 'Rekursiver Fall: Vergleiche <code>(first l)</code> mit dem Maximum der Restliste.', 'Damit das Maximum der Restliste nicht zweimal berechnet wird, kannst du let benutzen (Kapitel 8) – oder es zweimal hinschreiben.'], solution: `(define maximum\n  (lambda [l]\n    (cond\n      [(empty? (rest l)) (first l)]\n      [(> (first l) (maximum (rest l))) (first l)]\n      [else (maximum (rest l))])))` },
  ],
  quiz: [
    { t: 'order', q: 'Setze die Funktionsschablone für Listen zusammen:', lines: ['(define f', '  (lambda [l]', '    (cond', '      [(empty? l) ...]', '      [else ... (first l)', '            ... (f (rest l)) ...])))'] },
    { t: 'mc', q: 'Welche Testfälle verlangt Regel 12?', o: ['Liste mit keinem, genau einem und mehr als einem Element', 'Nur eine lange Liste', 'Nur die leere Liste', 'Eine Liste pro Datentyp'], a: 0 },
    { t: 'fill', q: 'Ergänze <code>laenge</code>:', code: `(define laenge\n  (lambda [l]\n    (cond\n      [(empty? l) ___]\n      [else (+ 1 (laenge (___ l)))])))`, a: [['0'], ['rest']], tests: [['(laenge (list 1 2 3))', '3'], ['(laenge empty)', '0']] },
    { t: 'bug', q: 'Diese Funktion soll alle Zahlen einer Liste multiplizieren. Welche Zeile ist falsch?', code: `(define produkt\n  (lambda [l]\n    (cond\n      [(empty? l) 0]\n      [else (* (first l) (produkt (rest l)))])))`, a: 3, why: 'Für die leere Liste muss das Produkt 1 sein (neutrales Element).' },
    { t: 'predict', code: `(define f\n  (lambda [l]\n    (cond [(empty? l) 0]\n          [else (+ (first l) (f (rest l)))])))\n(f '(10 20 30))` },
    { t: 'tf', q: 'Die Funktionsschablone für Listen folgt der rekursiven Struktur der Datendefinition.', a: true },
  ],
  summary: ['Datendefinition mit Selbstbezug ⇒ Schablone mit rekursivem Aufruf auf <code>(rest l)</code>.', 'Schablone: <code>(cond [(empty? l) …] [else … (first l) … (f (rest l)) …])</code>.', 'Regeln 10–13: Vertrag, Datendefinition, Tests für 0/1/viele Elemente, Schablone.', 'Basisfall zuerst ausfüllen; im rekursiven Fall dem Aufruf auf die Restliste vertrauen.'],
},
{
  id: 'k7l3', title: 'Listen als Ergebnis', slides: 'EidP08', exam: true,
  goal: 'Du schreibst rekursive Funktionen, die eine <b>neue Liste</b> zurückgeben: Elemente verändern (wie map), Elemente auswählen (wie filter) oder entfernen. Das ist der Kern von Klausuraufgaben wie <code>oddelements</code> und <code>entferne</code>.',
  explain: [
    `Viele Aufgaben wollen nicht eine Zahl, sondern eine <b>neue Liste</b>. Die Schablone bleibt gleich – nur kombinieren wir mit <code>cons</code>:`,
    { ul: ['Basisfall: meist <code>empty</code> (aus einer leeren Liste wird eine leere Liste).', 'Rekursiver Fall: <code>(cons <i>neues-erstes</i> (f (rest l)))</code> – oder das erste Element weglassen.'] },
    { ana: `Ein Fließband in einer Fabrik: Jedes Teil kommt vorbei. Du kannst es <b>bearbeiten</b> und aufs neue Band legen (cons mit verändertem Element), es <b>unverändert</b> weitergeben (cons mit first) oder <b>aussortieren</b> (nicht auf das neue Band legen – nur der rekursive Aufruf).` },
    { h: 'Muster 1: jedes Element verändern' },
    { code: `;; erhoeht jede Zahl einer Liste um 1
;; inc-alle: (list-of number) -> (list-of number)
(check-expect (inc-alle empty) empty)
(check-expect (inc-alle (list 1 5 9)) (list 2 6 10))
(define inc-alle
  (lambda [lvz]
    (cond
      [(empty? lvz) empty]
      [else (cons (+ (first lvz) 1)
                  (inc-alle (rest lvz)))])))
(inc-alle (list 1 5 9))`, step: true },
    { h: 'Muster 2: Elemente auswählen' },
    `Hier braucht der rekursive Fall eine <b>weitere Fallunterscheidung</b>: Behalten oder nicht?`,
    { code: `;; liefert eine Liste mit allen ungeraden Zahlen aus lvz
;; oddelements: (list-of number) -> (list-of number)
(check-expect (oddelements empty) empty)
(check-expect (oddelements (list 4)) empty)
(check-expect (oddelements (list 1 2 3 7)) (list 1 3 7))
(define oddelements
  (lambda [lvz]
    (cond
      [(empty? lvz) empty]
      [(odd? (first lvz))
       (cons (first lvz) (oddelements (rest lvz)))]
      [else (oddelements (rest lvz))])))
(oddelements (list 1 2 3 7))`, step: true, title: 'oddelements – Klausur 2018, Aufgabe 3b' },
    { h: 'Muster 3: ein Element entfernen (Folie 08)' },
    { code: `;; entfernt ein Modell aus der Modellpalette
;; entferne-modell: (list-of symbol) symbol -> (list-of symbol)
(check-expect (entferne-modell empty 'BMW) empty)
(check-expect (entferne-modell '(BMW) 'BMW) empty)
(check-expect (entferne-modell '(BMW OPEL FORD) 'TOYOTA) '(BMW OPEL FORD))
(check-expect (entferne-modell '(BMW OPEL FORD) 'OPEL) '(BMW FORD))
(define entferne-modell
  (lambda [modellpalette modell]
    (cond
      [(empty? modellpalette) empty]
      [(equal? (first modellpalette) modell) (rest modellpalette)]
      [else (cons (first modellpalette)
                  (entferne-modell (rest modellpalette) modell))])))`, title: 'entfernt das erste Vorkommen' },
    `Beachte: Hier wird beim Treffer nur <code>(rest modellpalette)</code> zurückgegeben – dadurch wird nur das <b>erste</b> Vorkommen entfernt. Sollen <b>alle</b> Vorkommen weg (Klausur 2017, Aufgabe 4.1 <code>entferne</code>), musst du auch im Treffer-Fall rekursiv weitermachen.`,
  ],
  syntax: [
    { anno: `[(odd? (first lvz))\n (cons (first lvz) (oddelements (rest lvz)))]\n[else (oddelements (rest lvz))]`, parts: [['(odd? (first lvz))', 'Frage: Soll das erste Element behalten werden?'], ['(cons (first lvz) (oddelements (rest lvz)))', 'Ja: Element vorne an das Ergebnis für die Restliste hängen.'], ['[else (oddelements (rest lvz))]', 'Nein: Element weglassen – nur das Ergebnis der Restliste.']] },
  ],
  steps: [
    { trace: `(define oddelements\n  (lambda [lvz]\n    (cond\n      [(empty? lvz) empty]\n      [(odd? (first lvz)) (cons (first lvz) (oddelements (rest lvz)))]\n      [else (oddelements (rest lvz))])))\n(oddelements (list 1 2 3))`, title: 'Beachte: beim Weglassen ist der Aufruf endrekursiv (↻)' },
    { stepper: `(define oddelements\n  (lambda [lvz]\n    (cond\n      [(empty? lvz) empty]\n      [(odd? (first lvz)) (cons (first lvz) (oddelements (rest lvz)))]\n      [else (oddelements (rest lvz))])))\n(oddelements (list 2 3))`, title: '(oddelements (list 2 3))' },
  ],
  mistakes: [
    { t: 'first statt cons', bad: `[(odd? (first lvz)) (first lvz)]`, good: `[(odd? (first lvz))\n (cons (first lvz) (oddelements (rest lvz)))]`, why: 'Dann käme nur eine Zahl heraus und die Rekursion wäre zu Ende. Das Ergebnis muss eine <b>Liste</b> sein.' },
    { t: 'Basisfall liefert 0 statt empty', bad: `[(empty? lvz) 0]`, good: `[(empty? lvz) empty]`, why: 'Der Vertrag sagt: Ergebnis ist eine Liste. Dann muss auch der Basisfall eine Liste liefern – sonst schlägt <code>cons</code> fehl.' },
    { t: 'Falscher Vertrag', bad: `;; oddelements: (list-of number) -> number`, good: `;; oddelements: (list-of number) -> (list-of number)`, why: 'In der Musterlösung 2018 stand tatsächlich dieser Tippfehler – achte selbst auf korrekte Verträge.' },
  ],
  exercises: [
    { id: 'k7l3e1', title: 'entferne alle (Klausur 2017, 4.1)', task: `Die Funktion <code>entferne</code> liefert, angewendet auf eine Liste von Symbolen l und ein Symbol s, eine Liste mit allen Symbolen aus l, wobei <b>jedes</b> Auftreten von s entfernt wurde.<br>Beispiele: <code>(entferne '(a b a c) 'a)</code> → <code>'(b c)</code>, <code>(entferne '(a b a c) 'd)</code> → <code>'(a b a c)</code>`, starter: `;; entferne: (list-of symbol) symbol -> (list-of symbol)\n(check-expect (entferne '(a b a c) 'a) '(b c))\n(define entferne\n  (lambda [l s]\n    ...))`, tests: [["(entferne '(a b a c) 'a)", "'(b c)"], ["(entferne '(a b a c) 'd)", "'(a b a c)"], ["(entferne empty 'a)", 'empty'], ["(entferne '(a a a) 'a)", 'empty']], mustNot: ['filter', 'remove-all'], hints: ['Drei Fälle: leer, erstes Element = s, sonst.', 'Im Treffer-Fall: Element weglassen, aber <b>weitersuchen</b>: <code>(entferne (rest l) s)</code>'], solution: `(define entferne\n  (lambda [l s]\n    (cond\n      [(empty? l) empty]\n      [(equal? (first l) s) (entferne (rest l) s)]\n      [else (cons (first l) (entferne (rest l) s))])))` },
    { id: 'k7l3e2', title: 'declist (Aufgabe 17e)', task: `Schreibe <code>declist</code>, die aus einer Liste von Zahlen eine neue Liste macht, deren Elemente um 1 kleiner sind. <code>(declist '(2 5 7))</code> → <code>'(1 4 6)</code>`, starter: ``, tests: [["(declist '(2 5 7))", "'(1 4 6)"], ["(declist '())", "'()"]], mustNot: ['map'], hints: ['Muster 1: <code>(cons (- (first x) 1) (declist (rest x)))</code>'], solution: `(define declist\n  (lambda [x]\n    (cond\n      [(empty? x) empty]\n      [else (cons (- (first x) 1) (declist (rest x)))])))` },
    { id: 'k7l3e3', title: 'Volljährige (Klausur: Person)', task: `Gegeben ist <code>(define-struct person [name alter])</code>. Schreibe <b>rekursiv</b> eine Funktion <code>volljaehrige</code>, die aus einer Liste von Personen alle Personen mit Alter ≥ 18 liefert.`, starter: `(define-struct person [name alter])\n\n(define volljaehrige\n  (lambda [lvp]\n    ...))`, tests: [["(volljaehrige (list (make-person 'ana 17) (make-person 'ben 18) (make-person 'cem 40)))", "(list (make-person 'ben 18) (make-person 'cem 40))"], ['(volljaehrige empty)', 'empty']], mustNot: ['filter'], hints: ['Wie oddelements, nur mit der Frage <code>(>= (person-alter (first lvp)) 18)</code>.'], solution: `(define-struct person [name alter])\n\n(define volljaehrige\n  (lambda [lvp]\n    (cond\n      [(empty? lvp) empty]\n      [(>= (person-alter (first lvp)) 18)\n       (cons (first lvp) (volljaehrige (rest lvp)))]\n      [else (volljaehrige (rest lvp))])))` },
  ],
  quiz: [
    { t: 'predict', code: `(define f\n  (lambda [l]\n    (cond [(empty? l) empty]\n          [(> (first l) 2) (cons (first l) (f (rest l)))]\n          [else (f (rest l))])))\n(f '(1 5 2 8))` },
    { t: 'predict', code: `(define g\n  (lambda [l]\n    (cond [(empty? l) empty]\n          [else (cons (* 10 (first l)) (g (rest l)))])))\n(g '(1 2 3))` },
    { t: 'mc', q: 'Was liefert der Basisfall einer Funktion, die eine Liste liefert, typischerweise?', o: ['empty', '0', '#false', '(first l)'], a: 0 },
    { t: 'fill', q: 'Ergänze <code>verdopple-alle</code>:', code: `(define verdopple-alle\n  (lambda [l]\n    (cond\n      [(empty? l) empty]\n      [else (___ (* 2 (first l))\n                 (verdopple-alle (___ l)))])))`, a: [['cons'], ['rest']], tests: [["(verdopple-alle '(1 2 3))", "'(2 4 6)"]] },
  ],
  summary: ['Basisfall liefert meist <code>empty</code>.', 'Verändern: <code>(cons (g (first l)) (f (rest l)))</code>.', 'Auswählen: zusätzlicher Fall – behalten mit cons, weglassen nur mit <code>(f (rest l))</code>.', 'Alle vs. erstes Vorkommen entfernen: im Treffer-Fall weiter rekursiv oder nicht.'],
},
{
  id: 'k7l4', title: 'Funktionen über zwei Listen', slides: 'EidP08', exam: true,
  goal: 'Du erkennst, welcher der <b>drei Fälle</b> bei zwei Listenparametern vorliegt, und wählst die passende Schablone (z. B. für <code>cross</code>, <code>shuffle</code>, <code>append</code>, <code>merge</code>).',
  explain: [
    `Hat eine Funktion <b>zwei</b> Listen als Parameter, gibt es laut Vorlesung drei Fälle:`,
    { table: { head: ['Fall', 'Situation', 'Schablone', 'Beispiel'], rows: [
      ['<b>1</b>', 'Eine Liste kann als Ganzes (atomar) behandelt werden – sie wird nicht zerlegt', 'normale Schablone über <b>eine</b> Liste', '<code>append</code>/<code>concatenate</code>'],
      ['<b>2</b>', 'Beide Listen sind <b>gleich lang</b> – Gleichschritt', 'nur eine auf leer prüfen; first/rest von <b>beiden</b>', '<code>cross</code>, <code>mult-2-num-lists</code>'],
      ['<b>3</b>', 'Keine Abhängigkeit – beide können unabhängig leer sein', 'alle <b>vier</b> Kombinationen (leer/nicht leer) prüfen', '<code>shuffle</code>, <code>merge</code>'],
    ] } },
    { ana: `Fall 1: Du schreibst Namen von Zettel A auf Zettel B dazu – Zettel B fasst du nicht an. Fall 2: Zwei gleich lange Schlangen gehen paarweise durch eine Tür. Fall 3: Zwei Schlangen unterschiedlicher Länge werden abwechselnd durchgelassen – irgendwann ist eine leer, und dann geht der Rest der anderen einfach so durch.` },
    { h: 'Fall 1: append' },
    { code: `;; haengt zwei Listen aneinander
(define concatenate
  (lambda [l1 l2]
    (cond
      [(empty? l1) l2]
      [else (cons (first l1) (concatenate (rest l1) l2))])))
(concatenate '(a b c) '(d e f))`, step: true },
    { h: 'Fall 2: cross (Gleichschritt)' },
    { code: `;; Datendefinition: Ein Symbol-Number-Paar ist (list s n),
;; wobei s ein Symbol und n eine Zahl ist
;; cross: (list-of symbol) (list-of number) -> (list-of symbol-number-paar)
(check-expect (cross empty empty) empty)
(check-expect (cross '(a) '(3)) '((a 3)))
(check-expect (cross '(a b c) '(3 5 9)) '((a 3) (b 5) (c 9)))
(define cross
  (lambda [los lon]
    (cond
      [(empty? los) empty]
      [else (cons (list (first los) (first lon))
                  (cross (rest los) (rest lon)))])))
(cross '(a b c) '(3 5 9))`, box: true, title: 'Klausur 2018, Aufgabe 4a' },
    { h: 'Fall 3: shuffle (alle vier Fälle)' },
    { code: `;; shuffle: (list-of symbol) (list-of symbol) -> (list-of symbol)
(check-expect (shuffle empty empty) empty)
(check-expect (shuffle empty '(b)) '(b))
(check-expect (shuffle '(a) empty) '(a))
(check-expect (shuffle '(a b c) '(u v w x y)) '(a u b v c w x y))
(define shuffle
  (lambda [l1 l2]
    (cond
      [(and (empty? l1) (empty? l2)) empty]
      [(and (empty? l1) (cons? l2)) l2]
      [(and (cons? l1) (empty? l2)) l1]
      [else (cons (first l1)
                  (cons (first l2)
                        (shuffle (rest l1) (rest l2))))])))
(shuffle '(a b c) '(u v w x y))`, step: true, title: 'Klausur 2018, Aufgabe 4b' },
  ],
  syntax: [
    { code: `;; Schablone Fall 3 (Folie 08):\n;; (define listen-funktion\n;;   (lambda [lst1 lst2]\n;;     (cond\n;;       [(and (empty? lst1) (empty? lst2)) ...]\n;;       [(and (cons? lst1) (empty? lst2))\n;;        ... (first lst1) ... (rest lst1) ...]\n;;       [(and (empty? lst1) (cons? lst2))\n;;        ... (first lst2) ... (rest lst2) ...]\n;;       [(and (cons? lst1) (cons? lst2))\n;;        ... (first lst1) ... (first lst2) ...\n;;        ... (rest lst1) ... (rest lst2) ...])))`, run: false, title: 'Schablone für Fall 3' },
    { tip: `So entscheidest du in der Klausur: Wird die zweite Liste überhaupt zerlegt? Nein → Fall 1. Ja, und sind sie garantiert gleich lang? → Fall 2. Sonst → Fall 3.` },
  ],
  steps: [
    { trace: `(define shuffle\n  (lambda [l1 l2]\n    (cond\n      [(and (empty? l1) (empty? l2)) empty]\n      [(and (empty? l1) (cons? l2)) l2]\n      [(and (cons? l1) (empty? l2)) l1]\n      [else (cons (first l1) (cons (first l2) (shuffle (rest l1) (rest l2))))])))\n(shuffle '(a b c) '(u v w x y))`, title: 'shuffle' },
  ],
  mistakes: [
    { t: 'Fall 3 mit nur einer Leer-Prüfung', bad: `(cond [(empty? l1) empty]\n      [else (cons (first l1) (cons (first l2) ...))])`, good: `(cond [(and (empty? l1) (empty? l2)) empty]\n      [(empty? l1) l2]\n      [(empty? l2) l1]\n      [else ...])`, why: 'Ist l2 kürzer, wird <code>(first l2)</code> auf die leere Liste angewendet → Fehler. Und ist l1 kürzer, geht der Rest von l2 verloren.' },
  ],
  exercises: [
    { id: 'k7l4e1', title: 'mult-2-num-lists (Aufgabe 18b)', task: `Schreibe <code>mult-2-num-lists</code>: zwei <b>gleich lange</b> Listen von Zahlen → Liste der Produkte korrespondierender Elemente. <code>(mult-2-num-lists '(2 3 4) '(7 8 9))</code> → <code>'(14 24 36)</code>`, starter: ``, tests: [["(mult-2-num-lists '(2 3 4) '(7 8 9))", "'(14 24 36)"], ["(mult-2-num-lists empty empty)", 'empty']], mustNot: ['map'], hints: ['Fall 2: nur eine Liste auf leer prüfen.', '<code>(cons (* (first l1) (first l2)) (mult-2-num-lists (rest l1) (rest l2)))</code>'], solution: `(define mult-2-num-lists\n  (lambda [l1 l2]\n    (cond\n      [(empty? l1) empty]\n      [else (cons (* (first l1) (first l2))\n                  (mult-2-num-lists (rest l1) (rest l2)))])))` },
    { id: 'k7l4e2', title: 'merge (Aufgabe 18c)', task: `<code>merge</code> verarbeitet zwei <b>aufsteigend sortierte</b> Listen von Zahlen und liefert eine sortierte Liste mit allen Zahlen (Mehrfache bleiben mehrfach). <code>(merge '(2 5 7) '(1 3 5 9))</code> → <code>'(1 2 3 5 5 7 9)</code>`, starter: ``, tests: [["(merge '(2 5 7) '(1 3 5 9))", "'(1 2 3 5 5 7 9)"], ["(merge empty '(1 2))", "'(1 2)"], ["(merge '(4) empty)", "'(4)"], ['(merge empty empty)', 'empty']], mustNot: ['sort', 'quicksort'], hints: ['Fall 3: Ist eine Liste leer, ist das Ergebnis die andere.', 'Sonst das kleinere der beiden ersten Elemente nehmen und nur bei <b>dieser</b> Liste weitergehen.', '<code>[(<= (first l1) (first l2)) (cons (first l1) (merge (rest l1) l2))]</code>'], solution: `(define merge\n  (lambda [l1 l2]\n    (cond\n      [(empty? l1) l2]\n      [(empty? l2) l1]\n      [(<= (first l1) (first l2))\n       (cons (first l1) (merge (rest l1) l2))]\n      [else (cons (first l2) (merge l1 (rest l2)))])))` },
  ],
  quiz: [
    { t: 'match', q: 'Welcher Fall liegt vor?', pairs: [['append', 'Fall 1: eine Liste atomar'], ['cross', 'Fall 2: gleich lang, Gleichschritt'], ['shuffle', 'Fall 3: alle Kombinationen']] },
    { t: 'predict', code: `(define c (lambda [l1 l2] (cond [(empty? l1) l2] [else (cons (first l1) (c (rest l1) l2))])))\n(c '(1 2) '(3 4))` },
    { t: 'mc', q: 'Bei Fall 2 (gleich lange Listen) genügt es …', o: ['… eine der beiden Listen auf Leersein zu prüfen', '… keine Liste zu prüfen', '… alle vier Kombinationen zu prüfen', '… nur die längere zu zerlegen'], a: 0 },
  ],
  summary: ['Fall 1: eine Liste wird nicht zerlegt (append).', 'Fall 2: gleich lang → eine Leer-Prüfung, first/rest von beiden (cross).', 'Fall 3: unabhängig → alle Kombinationen leer/nicht leer (shuffle, merge).'],
},
{
  id: 'k7l5', title: 'Top-down-Entwurf & Hilfsfunktionen', slides: 'EidP08', exam: true,
  goal: 'Du zerlegst ein Listenproblem „von oben nach unten" in Hilfsfunktionen (Wunschliste) – z. B. <code>symbolsin</code> mit <code>addtoset</code> und <code>member?</code>, oder Sortieren durch Einfügen.',
  explain: [
    `Nicht jedes Problem lässt sich in einer einzigen Schablone lösen. Dann hilft <b>Top-down-Entwurf</b> (auch: schrittweise Verfeinerung, „Wunschdenken"): Schreibe die Hauptfunktion und tu so, als gäbe es die Hilfsfunktionen schon. Schreib sie auf eine <b>Wunschliste</b> und erfülle die Wünsche danach.`,
    { ana: `Wie ein Projektleiter: „Wir brauchen einen Kuchen. Dafür brauche ich jemanden, der den Teig macht, und jemanden, der backt." Wie der Teig gemacht wird, ist erst mal egal – das ist der nächste Auftrag.` },
    { h: 'Beispiel: symbolsin (Folie 08)' },
    `<code>(symbolsin x)</code> soll jedes Symbol nur einmal liefern: <code>(DIE KATZE UND DIE MAUS)</code> → <code>(KATZE UND DIE MAUS)</code>.`,
    { ol: ['Schablone: leere Liste → empty. Sonst: Ergebnis für die Restliste <code>(symbolsin (rest lvs))</code> mit <code>(first lvs)</code> kombinieren.', 'Kombinieren heißt: das erste Symbol hinzufügen, <b>falls es noch nicht drin ist</b> → Wunsch: <code>addtoset</code>.', '<code>addtoset</code> muss prüfen, ob ein Element enthalten ist → Wunsch: <code>member?</code> (gibt es in Racket sogar schon).'] },
    { code: `;; prueft, ob ein Symbol in einer Liste enthalten ist
;; mein-member?: symbol (list-of symbol) -> boolean
(define mein-member?
  (lambda [s lvs]
    (cond
      [(empty? lvs) #false]
      [(equal? (first lvs) s) #true]
      [else (mein-member? s (rest lvs))])))

;; fuegt einer Liste ein Symbol hinzu, falls es nicht enthalten ist
;; addtoset: (list-of symbol) symbol -> (list-of symbol)
(check-expect (addtoset '(a b c) 'b) '(a b c))
(check-expect (addtoset '(a b c) 'd) '(d a b c))
(define addtoset
  (lambda [lvs s]
    (cond
      [(mein-member? s lvs) lvs]
      [else (cons s lvs)])))

;; entfernt jedes mehrfache Auftreten eines Symbols
;; symbolsin: (list-of symbol) -> (list-of symbol)
(check-expect (symbolsin empty) empty)
(check-expect (symbolsin '(a b c a d c)) '(b a d c))
(define symbolsin
  (lambda [lvs]
    (cond
      [(empty? lvs) empty]
      [else (addtoset (symbolsin (rest lvs)) (first lvs))])))

(symbolsin '(DIE KATZE UND DIE MAUS))`, trace: true, title: 'symbolsin (Folie: member? heißt hier mein-member?, weil member? eingebaut ist)' },
    { h: 'Beispiel: Sortieren durch Einfügen' },
    `Sortieren: Sortiere die Restliste (rekursiv) und füge das erste Element an der richtigen Stelle ein → Wunsch: <code>insert</code>.`,
    { code: `;; fuegt e in eine aufsteigend sortierte Liste ein
;; insert: number (list-of number) -> (list-of number)
(define insert
  (lambda [e lon]
    (cond
      [(empty? lon) (cons e empty)]
      [(<= e (first lon)) (cons e lon)]
      [else (cons (first lon) (insert e (rest lon)))])))

;; sortiert eine Liste von Zahlen aufsteigend
;; sortiere: (list-of number) -> (list-of number)
(define sortiere
  (lambda [lon]
    (cond
      [(empty? lon) empty]
      [else (insert (first lon) (sortiere (rest lon)))])))

(sortiere '(3 1 6 7 2 1))`, trace: true },
  ],
  syntax: [
    { anno: `[else (addtoset (symbolsin (rest lvs)) (first lvs))]`, parts: [['(symbolsin (rest lvs))', 'Rekursion: Ergebnis für die Restliste – hat schon keine Doppelten mehr.'], ['(first lvs)', 'Das aktuelle Symbol.'], ['addtoset', 'Hilfsfunktion von der Wunschliste: fügt hinzu, falls noch nicht drin.']] },
  ],
  steps: [
    { stepper: `(define insert\n  (lambda [e lon]\n    (cond\n      [(empty? lon) (cons e empty)]\n      [(<= e (first lon)) (cons e lon)]\n      [else (cons (first lon) (insert e (rest lon)))])))\n(insert 4 '(1 3 5))`, title: "(insert 4 '(1 3 5))" },
  ],
  mistakes: [
    { t: 'Hilfsfunktion nie definiert', bad: `(define symbolsin\n  (lambda [lvs] ... (addtoset ...) ...))\n;; addtoset fehlt!`, good: `;; erst alle Wünsche erfüllen:\n(define addtoset ...)\n(define symbolsin ...)`, why: '„addtoset: Dieser Name ist nicht definiert" – jede Funktion der Wunschliste muss am Ende auch geschrieben werden.' },
    { t: 'Eingebaute Namen neu definieren', bad: `(define member? ...)`, good: `(define mein-member? ...)`, why: 'In DrRacket ist <code>member?</code> schon eingebaut; eine Neudefinition gibt einen Fehler. Benutze einen eigenen Namen – oder die eingebaute Funktion.' },
  ],
  exercises: [
    { id: 'k7l5e1', title: 'Minimum ohne min (deine Klausur!)', task: `Schreibe eine <b>natürlich rekursive</b> Funktion <code>minimum</code>, die die kleinste Zahl einer nicht-leeren Liste ermittelt – <b>ohne</b> die vordefinierten Funktionen <code>min</code>/<code>max</code>. Benutze eine Hilfsfunktion <code>kleinere</code>, die von zwei Zahlen die kleinere liefert (Top-down).`, starter: `;; liefert die kleinere von zwei Zahlen\n;; kleinere: number number -> number\n(define kleinere\n  (lambda [a b]\n    ...))\n\n;; liefert die kleinste Zahl einer nicht-leeren Liste\n;; minimum: (list-of number) -> number\n(define minimum\n  (lambda [lvz]\n    ...))`, tests: [['(minimum (list 4))', '4'], ['(minimum (list 3 1 5 -2 5 7 4))', '-2'], ['(minimum (list 9 8 7))', '7'], ['(kleinere 3 2)', '2']], mustNot: ['min', 'max', 'argmin', 'sort'], mustUse: ['kleinere'], hints: ['Basisfall: Liste mit einem Element <code>(empty? (rest lvz))</code> → <code>(first lvz)</code>.', 'Rekursiver Fall: <code>(kleinere (first lvz) (minimum (rest lvz)))</code>'], solution: `;; liefert die kleinere von zwei Zahlen\n;; kleinere: number number -> number\n(define kleinere\n  (lambda [a b]\n    (cond\n      [(< a b) a]\n      [else b])))\n\n;; liefert die kleinste Zahl einer nicht-leeren Liste\n;; minimum: (list-of number) -> number\n(check-expect (minimum (list 4)) 4)\n(check-expect (minimum (list 3 1 5 -2)) -2)\n(define minimum\n  (lambda [lvz]\n    (cond\n      [(empty? (rest lvz)) (first lvz)]\n      [else (kleinere (first lvz) (minimum (rest lvz)))])))` },
    { id: 'k7l5e2', title: 'frequencies (Aufgabe 17g, schwer)', task: `<code>(frequencies x)</code> erzeugt aus einer Liste von Symbolen eine Liste zweielementiger Listen (Symbol, Häufigkeit). Die Reihenfolge ist egal, aber unsere Tests erwarten die Reihenfolge des <b>ersten Auftretens</b>: <code>(frequencies '(A B A B A C A))</code> → <code>'((A 4) (B 2) (C 1))</code>. Tipp: Hilfsfunktionen <code>zaehle</code> und <code>entferne</code>.`, starter: ``, tests: [["(frequencies '(A B A B A C A))", "'((A 4) (B 2) (C 1))"], ["(frequencies '())", "'()"], ["(frequencies '(x))", "'((x 1))"]], hints: ['<code>zaehle</code>: wie oft kommt s in l vor?', 'Ergebnis: <code>(cons (list (first x) (zaehle (first x) x)) (frequencies (entferne (rest x) (first x))))</code>'], solution: `(define zaehle\n  (lambda [s l]\n    (cond\n      [(empty? l) 0]\n      [(equal? (first l) s) (+ 1 (zaehle s (rest l)))]\n      [else (zaehle s (rest l))])))\n\n(define entferne\n  (lambda [l s]\n    (cond\n      [(empty? l) empty]\n      [(equal? (first l) s) (entferne (rest l) s)]\n      [else (cons (first l) (entferne (rest l) s))])))\n\n(define frequencies\n  (lambda [x]\n    (cond\n      [(empty? x) empty]\n      [else (cons (list (first x) (zaehle (first x) x))\n                  (frequencies (entferne (rest x) (first x))))])))` },
  ],
  quiz: [
    { t: 'mc', q: 'Was bedeutet „Wunschdenken" im Top-down-Entwurf?', o: ['Man setzt benötigte Hilfsfunktionen als existent voraus und schreibt sie danach', 'Man hofft, dass die Tests bestehen', 'Man lässt den Basisfall weg', 'Man benutzt nur eingebaute Funktionen'], a: 0 },
    { t: 'predict', code: `(define insert (lambda [e lon] (cond [(empty? lon) (cons e empty)] [(<= e (first lon)) (cons e lon)] [else (cons (first lon) (insert e (rest lon)))])))\n(insert 5 '(1 4 8 9))` },
    { t: 'predict', code: `(member? 'b '(a b c))` },
  ],
  summary: ['Top-down: Hauptfunktion zuerst, Hilfsfunktionen auf die Wunschliste.', 'Jede Hilfsfunktion bekommt eigene Zweckbestimmung, Vertrag, Tests.', 'Klassiker: symbolsin (addtoset, member?), Sortieren (insert), minimum (kleinere).'],
},
] }
);
