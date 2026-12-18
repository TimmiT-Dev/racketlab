/* =====================================================================
   „Einfach erklärt" + Aufwärmaufgaben, Kapitel 8–10
   Gleicher Aufbau wie easy-1.js.
   ===================================================================== */
window.EASY = Object.assign(window.EASY || {}, {

/* ---------------- Kapitel 8 ---------------- */
k8l1: {
  easy: [
    { www: {
      was: 'Mit <code>let</code> gibst du einem <b>Zwischenergebnis</b> einen Namen, der nur <b>innerhalb</b> eines Ausdrucks gilt. Mit <code>local</code>/<code>letrec</code> geht das auch für Hilfsfunktionen.',
      warum: 'Damit du dieselbe Rechnung nicht zweimal ausführst und der Code lesbarer wird.',
      wofuer: 'Ein Ergebnis zweimal brauchen (z. B. <code>(f (rest l))</code> nur einmal ausrechnen), Hilfsfunktionen „verstecken".',
      alltag: '<b>Schmierzettel</b>: Du rechnest ein Zwischenergebnis aus, schreibst es auf einen Zettel und benutzt es zweimal. Ist die Aufgabe fertig, wirfst du den Zettel weg. Draußen kennt ihn keiner.' } },
    { bauplan: '(let ([NAME WERT]\n      [NAME2 WERT2])\n  AUSDRUCK-DER-DIE-NAMEN-BENUTZT)', rules: [
      'Jede Zeile <code>[NAME WERT]</code> gibt einem Wert einen Namen',
      'Die Namen gelten <b>nur</b> im Ausdruck danach (innerhalb der <code>let</code>-Klammer)',
      '<code>let</code>: Die Namen kennen sich <b>gegenseitig nicht</b>',
      '<code>let*</code>: Ein Name darf den <b>vorherigen</b> benutzen',
      '<code>letrec</code>/<code>local</code>: für (rekursive) Hilfsfunktionen',
    ] },
    { anno: `(let ([x 3]\n      [y 4])\n  (+ (* x x) (* y y)))`, parts: [['[x 3]', 'Schmierzettel: x ist 3'], ['[y 4]', 'y ist 4'], ['(+ (* x x) (* y y))', 'Hier werden x und y benutzt: 9 + 16 = <b>25</b>']] },
    { code: `(let ([x 3]\n      [y 4])\n  (+ (* x x) (* y y)))`, step: true },
    { h: 'let oder let*?' },
    { code: `(let* ([preis 100]\n       [mit-steuer (* preis 1.19)])\n  mit-steuer)`, tt: 'let*: mit-steuer darf preis benutzen' },
    { h: 'Lokale Hilfsfunktion' },
    { code: `(define quadrat-summe\n  (lambda [a b]\n    (local [(define quadrat (lambda [x] (* x x)))]\n      (+ (quadrat a) (quadrat b)))))\n\n(quadrat-summe 3 4)`, tt: 'quadrat gibt es nur hier drin' },
  ],
  warmup: [
    { q: { t: 'predict', code: `(let ([a 2]) (* a 10))` } },
    { q: { t: 'predict', code: `(let ([x 3] [y 4]) (+ x y))` } },
    { q: { t: 'predict', code: `(let* ([a 2] [b (* a 5)]) b)` } },
    { q: { t: 'mc', q: 'Wo gilt der Name <code>x</code> in <code>(let ([x 5]) (+ x 1))</code>?', o: ['Nur innerhalb der let-Klammer', 'Im ganzen Programm', 'Nirgends'], a: 0, fixed: true } },
    { ex: { title: 'Mini-Aufgabe: Zwischenergebnis', task: 'Benutze <code>let</code>, um <code>netto</code> als 50 zu benennen, und berechne damit <code>netto * 1.19</code>.', starter: `(let ([netto ...])\n  ...)`, tests: [['__last', '59.5']], mustUse: ['let'], solution: `(let ([netto 50])\n  (* netto 1.19))` } },
  ],
},

k8l2: {
  easy: [
    { www: {
      was: 'Ein <b>Induktionsbeweis</b> zeigt: Eine Funktion rechnet für <b>alle</b> natürlichen Zahlen das Richtige, nicht nur für die getesteten.',
      warum: 'Tests prüfen nur ein paar Beispiele. Ein Beweis gilt für alle Zahlen auf einmal.',
      wofuer: 'Klausuraufgaben wie: „Beweise, dass <code>(f n)</code> die Summe 1² + 2² + … + n² berechnet."',
      alltag: '<b>Dominosteine</b>: (1) Der erste Stein fällt. (2) Wenn irgendein Stein fällt, reißt er den nächsten um. Dann fallen <b>alle</b> Steine.' } },
    { h: 'Das Rezept in 4 Schritten' },
    { table: { head: ['Schritt', 'Was du machst', 'Dominosteine'], rows: [
      ['<b>1. Behauptung</b>', 'Aufschreiben, was bewiesen werden soll: <code>(f n)</code> = Formel', 'Alle Steine fallen.'],
      ['<b>2. Verankerung</b>', 'Für den kleinsten Wert (meist 0 oder 1) mit dem <b>Ersetzungsmodell</b> nachrechnen', 'Der erste Stein fällt.'],
      ['<b>3. Induktionsannahme</b>', 'Annehmen: Für n − 1 stimmt die Formel schon', 'Stein n − 1 fällt.'],
      ['<b>4. Induktionsschluss</b>', 'Zeigen: Dann stimmt sie auch für n. Dafür <code>(f n)</code> einsetzen, die Annahme benutzen, umformen', 'Er reißt Stein n um.'],
    ] } },
    { h: 'Kleines Beispiel' },
    { code: `(define summe-bis\n  (lambda [n]\n    (cond\n      [(= n 0) 0]\n      [else (+ n (summe-bis (- n 1)))])))\n\n(summe-bis 4)  ; Formel: n·(n+1)/2 = 4·5/2 = 10`, step: true },
    { ul: [
      '<b>Behauptung:</b> <code>(summe-bis n)</code> = n·(n+1)/2',
      '<b>Verankerung</b> (n = 0): <code>(summe-bis 0)</code> → Basisfall → <code>0</code>, und 0·1/2 = 0 ✓',
      '<b>Annahme:</b> <code>(summe-bis (- n 1))</code> = (n−1)·n/2',
      '<b>Schluss:</b> <code>(summe-bis n)</code> = n + <code>(summe-bis (- n 1))</code> = n + (n−1)·n/2 = (2n + n² − n)/2 = n·(n+1)/2 ✓',
    ] },
    { tip: 'In der Verankerung <b>immer</b> mit dem Ersetzungsmodell rechnen, also <code>cond</code> auswerten und den Basisfall zeigen. Das gibt in der Klausur Punkte.' },
  ],
  warmup: [
    { q: { t: 'order', q: 'Bringe die Schritte des Beweises in die richtige Reihenfolge:', lines: ['Behauptung', 'Verankerung', 'Induktionsannahme', 'Induktionsschluss'] } },
    { q: { t: 'mc', q: 'Was zeigt die <b>Verankerung</b>?', o: ['Die Formel stimmt für den kleinsten Wert', 'Die Formel stimmt für n + 1', 'Die Funktion hat keinen Fehler'], a: 0, fixed: true } },
    { q: { t: 'predict', code: `(define summe-bis\n  (lambda [n]\n    (cond\n      [(= n 0) 0]\n      [else (+ n (summe-bis (- n 1)))])))\n(summe-bis 10)` } },
    { ex: { title: 'Mini-Aufgabe: Formel als Funktion', task: 'Schreibe <code>formel</code>, die n·(n+1)/2 berechnet. So kannst du den Beweis vorher testen.', starter: `(define formel\n  (lambda [n]\n    ...))`, tests: [['(formel 0)', '0'], ['(formel 4)', '10'], ['(formel 10)', '55']], solution: `(define formel\n  (lambda [n]\n    (/ (* n (+ n 1)) 2)))` } },
  ],
},

/* ---------------- Kapitel 9 ---------------- */
k9l1: {
  easy: [
    { www: {
      was: 'Es gibt zwei Arten, wie eine Rekursion rechnet. <b>Rekursiver Prozess</b>: Die Rechnung bleibt liegen, bis ganz unten angekommen ist. <b>Iterativer Prozess</b>: Ein <b>Akku</b> (Sammelvariable) rechnet unterwegs schon mit.',
      warum: 'Beim rekursiven Prozess wächst der Speicher mit jedem Schritt. Beim iterativen bleibt er klein.',
      wofuer: 'Fakultät, Summen oder Listen sehr effizient berechnen.',
      alltag: '<b>Kassiererin</b>: <i>Rekursiv</i> = alle Preise erst auf einen Stapel legen und am Ende alles zusammenrechnen. <i>Iterativ</i> = bei jedem Artikel sofort die Zwischensumme im Kopf (Akku) erhöhen.' } },
    { table: { head: ['', 'rekursiver Prozess', 'iterativer Prozess'], rows: [
      ['Wie?', 'Rechnung „wartet" auf das Ergebnis', 'Zwischenergebnis wird im <b>Akku</b> mitgegeben'],
      ['Papierform', '<code>(* 3 (* 2 (* 1 1)))</code>, wird immer länger', '<code>(hilf 2 3)</code> → <code>(hilf 1 6)</code>, bleibt kurz'],
      ['Speicher', 'wächst', 'bleibt gleich'],
    ] } },
    { bauplan: '(define f\n  (lambda [n]\n    (letrec [(hilf (lambda [n akku]\n                     (cond\n                       [(= n 0) akku]\n                       [else (hilf (- n 1) (... akku))])))]\n      (hilf n START))))', rules: [
      'Der <b>Akku</b> startet mit einem neutralen Wert (Summe: 0, Produkt: 1)',
      'In jedem Schritt wird der Akku <b>aktualisiert</b>',
      'Im Basisfall wird einfach der <b>Akku zurückgegeben</b>',
      'Der Selbstaufruf steht <b>ganz außen</b>, es bleibt also keine Rechnung liegen',
    ] },
    { anno: `(hilf (- n 1) (* n akku))`, parts: [['hilf', 'Selbstaufruf ganz außen: Nichts muss warten.'], ['(- n 1)', 'Die Aufgabe wird kleiner.'], ['(* n akku)', 'Der Akku sammelt das Zwischenergebnis.']] },
    { code: `(define fak-iter\n  (lambda [n]\n    (letrec [(hilf (lambda [n akku]\n                     (cond\n                       [(= n 0) akku]\n                       [else (hilf (- n 1) (* n akku))])))]\n      (hilf n 1))))\n\n(fak-iter 4)`, step: true, tt: 'Beobachte: Die Zeilen bleiben kurz' },
  ],
  warmup: [
    { q: { t: 'mc', q: 'Was gibt die Hilfsfunktion im Basisfall zurück?', o: ['Den Akku', '0', 'n'], a: 0, fixed: true } },
    { q: { t: 'mc', q: 'Womit startet der Akku bei einem <b>Produkt</b>?', o: ['1', '0', 'empty'], a: 0, fixed: true, why: '1 ändert beim Malnehmen nichts.' } },
    { q: { t: 'predict', code: `(define hilf\n  (lambda [n akku]\n    (cond\n      [(= n 0) akku]\n      [else (hilf (- n 1) (+ n akku))])))\n(hilf 3 0)` } },
    { ex: { title: 'Mini-Aufgabe: Akku starten', task: 'Die Hilfsfunktion ist fertig. Ergänze nur den <b>Startwert</b> des Akkus, damit <code>summe-iter</code> 0 + 1 + … + n berechnet.', starter: `(define summe-iter\n  (lambda [n]\n    (letrec [(hilf (lambda [n akku]\n                     (cond\n                       [(= n 0) akku]\n                       [else (hilf (- n 1) (+ n akku))])))]\n      (hilf n ...))))`, tests: [['(summe-iter 0)', '0'], ['(summe-iter 4)', '10']], solution: `(define summe-iter\n  (lambda [n]\n    (letrec [(hilf (lambda [n akku]\n                     (cond\n                       [(= n 0) akku]\n                       [else (hilf (- n 1) (+ n akku))])))]\n      (hilf n 0))))` } },
  ],
},

k9l2: {
  easy: [
    { www: {
      was: 'Listenfunktionen mit <b>Akku</b>: Beim Durchlaufen der Liste merkt sich der Akku, was bisher passiert ist. Die <b>Invariante</b> ist ein Satz, der beschreibt, <b>was im Akku steht</b>.',
      warum: 'Manche Aufgaben brauchen Wissen über die <b>schon gesehenen</b> Elemente, z. B. „bisher kleinste Zahl" oder „bisher gefahrene Strecke".',
      wofuer: 'Liste umdrehen, Minimum, laufende Summen (absolute Entfernungen).',
      alltag: '<b>Wanderung</b>: Auf dem Schild steht nur „noch 3 km bis zum nächsten Schild". Im Kopf (Akku) zählst du mit, wie weit du <b>insgesamt</b> schon gelaufen bist.' } },
    { bauplan: '(define f\n  (lambda [l]\n    (letrec [(hilf (lambda [l akku]\n                     (cond\n                       [(empty? l) akku]\n                       [else (hilf (rest l)\n                                   (... (first l) akku))])))]\n      (hilf l START))))', rules: [
      'Akku = „was ich bisher von der Liste gesehen habe"',
      'Invariante aufschreiben: <i>„akku ist … der bisher besuchten Elemente"</i>',
      'Leere Liste → fertig, Akku zurückgeben',
      'Sonst: Akku mit <code>(first l)</code> aktualisieren, mit <code>(rest l)</code> weiter',
    ] },
    { h: 'Beispiel: Liste umdrehen' },
    { anno: `(hilf (rest l) (cons (first l) akku))`, parts: [['(rest l)', 'Mit dem Rest weitermachen'], ['(cons (first l) akku)', 'Das aktuelle Element oben auf den Akku-Stapel legen']] },
    { code: `(define umdrehen\n  (lambda [l]\n    (letrec [(hilf (lambda [l akku]\n                     (cond\n                       [(empty? l) akku]\n                       [else (hilf (rest l) (cons (first l) akku))])))]\n      (hilf l empty))))\n\n(umdrehen (list 1 2 3))`, step: true },
    { table: { head: ['l', 'akku'], rows: [['<code>(list 1 2 3)</code>', '<code>empty</code>'], ['<code>(list 2 3)</code>', '<code>(list 1)</code>'], ['<code>(list 3)</code>', '<code>(list 2 1)</code>'], ['<code>empty</code>', '<code>(list 3 2 1)</code> ← Ergebnis']] } },
    { tip: '<b>Invariante</b> hier: „akku enthält die schon besuchten Elemente in umgekehrter Reihenfolge."' },
  ],
  warmup: [
    { q: { t: 'predict', code: `(define hilf\n  (lambda [l akku]\n    (cond\n      [(empty? l) akku]\n      [else (hilf (rest l) (cons (first l) akku))])))\n(hilf (list 'a 'b) empty)` } },
    { q: { t: 'mc', q: 'Was beschreibt eine <b>Akkumulatorinvariante</b>?', o: ['Was im Akku über die schon besuchten Elemente steht', 'Wie lang die Liste ist', 'Den Basisfall'], a: 0, fixed: true } },
    { ex: { title: 'Mini-Aufgabe: Summe mit Akku', task: 'Ergänze den rekursiven Aufruf: Der Akku soll die Summe der bisher besuchten Zahlen sein.', starter: `(define summe-akku\n  (lambda [l]\n    (letrec [(hilf (lambda [l akku]\n                     (cond\n                       [(empty? l) akku]\n                       [else (hilf ... ...)])))]\n      (hilf l 0))))`, tests: [['(summe-akku empty)', '0'], ['(summe-akku (list 2 4 6))', '12']], solution: `(define summe-akku\n  (lambda [l]\n    (letrec [(hilf (lambda [l akku]\n                     (cond\n                       [(empty? l) akku]\n                       [else (hilf (rest l) (+ (first l) akku))])))]\n      (hilf l 0))))` } },
  ],
},

/* ---------------- Kapitel 10 ---------------- */
k10l1: {
  easy: [
    { www: {
      was: 'In Racket sind Funktionen <b>ganz normale Werte</b>, genau wie Zahlen. Man kann sie einer anderen Funktion <b>übergeben</b> oder als Ergebnis <b>zurückgeben</b>.',
      warum: 'So kann man eine Funktion schreiben, die „irgendwas mit jedem Element macht", und das „irgendwas" erst später festlegen.',
      wofuer: 'map, filter, foldr: Werkzeuge, die eine Funktion als „Anweisung" bekommen.',
      alltag: '<b>Küchenmaschine mit Aufsätzen</b>: Die Maschine ist immer dieselbe. Je nach Aufsatz (Funktion) schneidet, reibt oder mixt sie.' } },
    { bauplan: '(define mach-was\n  (lambda [f x]\n    (f x)))', rules: [
      'Ein Parameter (hier <code>f</code>) kann eine <b>Funktion</b> sein',
      'Aufrufen wie jede Funktion: <code>(f x)</code>',
      'Übergeben ohne Klammern: <code>(mach-was add1 5)</code>, nicht <code>(mach-was (add1) 5)</code>',
      'Funktion höherer Ordnung = bekommt eine Funktion <b>oder</b> gibt eine zurück',
    ] },
    { anno: `(mach-was add1 5)`, parts: [['mach-was', 'Unsere Maschine'], ['add1', 'Der Aufsatz: „plus 1"'], ['5', 'Die Zutat. Ergebnis: <b>6</b>']] },
    { code: `(define mach-was\n  (lambda [f x]\n    (f x)))\n\n(mach-was add1 5)\n(mach-was sqr 5)\n(mach-was (lambda [y] (* y 10)) 5)`, step: true },
    { tip: '<code>(lambda [y] (* y 10))</code> ist eine Funktion <b>ohne Namen</b>. Praktisch, wenn man sie nur einmal braucht.' },
  ],
  warmup: [
    { q: { t: 'predict', code: `((lambda [x] (* x 2)) 7)` } },
    { q: { t: 'predict', code: `(define mach-was\n  (lambda [f x]\n    (f x)))\n(mach-was sqr 4)` } },
    { q: { t: 'tf', q: 'Man kann einer Funktion eine andere Funktion als Argument übergeben.', a: true } },
    { ex: { title: 'Mini-Aufgabe: Funktion übergeben', task: 'Rufe <code>mach-was</code> so auf, dass <b>8</b> herauskommt. Benutze <code>add1</code>.', starter: `(define mach-was\n  (lambda [f x]\n    (f x)))\n\n`, tests: [['__last', '8']], mustUse: ['add1'], solution: `(define mach-was\n  (lambda [f x]\n    (f x)))\n\n(mach-was add1 7)` } },
  ],
},

k10l2: {
  easy: [
    { www: {
      was: '<code>filter</code> geht eine Liste durch und <b>behält nur</b> die Elemente, bei denen eine Frage mit <code>#true</code> beantwortet wird.',
      warum: 'Damit du nicht jedes Mal die ganze Rekursion „nur behalten, wenn …" selbst schreiben musst.',
      wofuer: 'Nur gerade Zahlen, nur Volljährige, nur Produkte unter 5 €.',
      alltag: '<b>Sieb</b>: Oben schüttest du alles rein, unten kommt nur durch, was die Bedingung erfüllt.' } },
    { bauplan: '(filter FRAGE LISTE)', rules: [
      'FRAGE ist eine Funktion, die <code>#true</code> oder <code>#false</code> liefert (z. B. <code>even?</code>)',
      'Elemente mit <code>#true</code> bleiben, mit <code>#false</code> fliegen raus',
      'Die Reihenfolge bleibt gleich',
      'Ergebnis ist eine Liste, die höchstens so lang ist wie die alte',
    ] },
    { anno: `(filter even? (list 1 2 3 4))`, parts: [['filter', 'Sieb benutzen'], ['even?', 'Frage: Ist die Zahl gerade?'], ['(list 1 2 3 4)', 'Alles rein. Raus kommt: <b>(list 2 4)</b>']] },
    { code: `(filter even? (list 1 2 3 4))\n(filter (lambda [x] (> x 10)) (list 5 15 25))\n(filter symbol? (list 'a 1 'b 2))`, tt: 'Probier es aus' },
    { h: 'So sieht filter von innen aus' },
    { code: `(define mein-filter\n  (lambda [frage l]\n    (cond\n      [(empty? l) empty]\n      [(frage (first l)) (cons (first l) (mein-filter frage (rest l)))]\n      [else (mein-filter frage (rest l))])))\n\n(mein-filter even? (list 1 2 3 4))`, step: true },
  ],
  warmup: [
    { q: { t: 'predict', code: `(filter even? (list 1 2 3 4 5 6))` } },
    { q: { t: 'predict', code: `(filter odd? (list 1 2 3))` } },
    { q: { t: 'predict', code: `(filter (lambda [x] (< x 3)) (list 1 5 2 8))` } },
    { q: { t: 'mc', q: 'Was muss die Funktion für <code>filter</code> liefern?', o: ['#true oder #false', 'eine Zahl', 'eine Liste'], a: 0, fixed: true } },
    { ex: { title: 'Mini-Aufgabe: Nur große Zahlen', task: 'Behalte mit <code>filter</code> nur die Zahlen, die größer als 10 sind.', starter: `(define zahlen (list 4 12 9 30))\n`, tests: [['__last', '(list 12 30)']], mustUse: ['filter'], solution: `(define zahlen (list 4 12 9 30))\n(filter (lambda [x] (> x 10)) zahlen)` } },
  ],
},

k10l3: {
  easy: [
    { www: {
      was: '<code>map</code> wendet eine Funktion auf <b>jedes</b> Element einer Liste an und liefert die Liste der Ergebnisse.',
      warum: 'Damit du nicht für jede Umrechnung eine eigene Rekursion schreiben musst.',
      wofuer: 'Alle Preise mit Steuer, alle mph in km/h, aus Personen die Namen holen.',
      alltag: '<b>Fließband</b>: Jedes Teil läuft durch dieselbe Maschine. Gleich viele Teile kommen raus, aber alle bearbeitet.' } },
    { bauplan: '(map FUNKTION LISTE)', rules: [
      'Die Funktion bekommt <b>ein</b> Element und liefert das neue Element',
      'Die neue Liste ist <b>genau so lang</b> wie die alte',
      'Reihenfolge bleibt gleich',
      'Unterschied zu filter: map <b>verändert</b>, filter <b>sortiert aus</b>',
    ] },
    { anno: `(map add1 (list 1 2 3))`, parts: [['map', 'Fließband starten'], ['add1', 'Die Maschine: plus 1'], ['(list 1 2 3)', 'Die Teile. Raus kommt: <b>(list 2 3 4)</b>']] },
    { code: `(map add1 (list 1 2 3))\n(map (lambda [p] (* p 1.19)) (list 100 200))\n(map sqr (list 1 2 3))`, tt: 'Probier es aus' },
    { table: { head: ['Funktion', 'Liste rein', 'Liste raus', 'Länge'], rows: [
      ['<code>map</code>', '<code>(list 1 2 3)</code>', '<code>(list 2 3 4)</code> (mit add1)', 'gleich'],
      ['<code>filter</code>', '<code>(list 1 2 3)</code>', '<code>(list 2)</code> (mit even?)', 'kürzer oder gleich'],
    ] } },
  ],
  warmup: [
    { q: { t: 'predict', code: `(map add1 (list 10 20 30))` } },
    { q: { t: 'predict', code: `(map (lambda [x] (* x x)) (list 1 2 3))` } },
    { q: { t: 'predict', code: `(length (map sqr (list 4 5 6 7)))` } },
    { q: { t: 'mc', q: 'Du willst jeden Preis um 10 % erhöhen. Was nimmst du?', o: ['map', 'filter', 'first'], a: 0, fixed: true } },
    { ex: { title: 'Mini-Aufgabe: Alles verdoppeln', task: 'Verdopple mit <code>map</code> jede Zahl in <code>zahlen</code>.', starter: `(define zahlen (list 1 2 3))\n`, tests: [['__last', '(list 2 4 6)']], mustUse: ['map'], solution: `(define zahlen (list 1 2 3))\n(map (lambda [x] (* 2 x)) zahlen)` } },
  ],
},

k10l4: {
  easy: [
    { www: {
      was: '<code>foldr</code> „faltet" eine Liste zu <b>einem einzigen Wert</b> zusammen, z. B. alle Zahlen zu ihrer Summe.',
      warum: 'Summe, Produkt, Maximum, „alle wahr?": Immer wird eine Liste zu einem Wert. foldr erledigt die Rekursion für dich.',
      wofuer: 'Summen, Produkte, Listen zusammenbauen.',
      alltag: '<b>Kassenzettel</b>: Alle Artikel laufen durch, am Ende steht <b>eine</b> Zahl, die Gesamtsumme. Startwert ist 0 €.' } },
    { bauplan: '(foldr KOMBINIERE START LISTE)', rules: [
      'KOMBINIERE bekommt <b>zwei</b> Dinge: ein Element und das bisherige Ergebnis',
      'START ist das Ergebnis für die leere Liste (Summe: 0, Produkt: 1)',
      'Trick: Ersetze in der Liste jedes <code>cons</code> durch KOMBINIERE und <code>empty</code> durch START',
      '<code>foldl</code> macht dasselbe, aber von links nach rechts',
    ] },
    { anno: `(foldr + 0 (list 1 2 3))`, parts: [['foldr', 'Zusammenfalten'], ['+', 'Kombinieren mit plus'], ['0', 'Startwert für „leer"'], ['(list 1 2 3)', 'Ergebnis: 1 + (2 + (3 + 0)) = <b>6</b>']] },
    { table: { head: ['Liste als cons', '→ foldr + 0'], rows: [['<code>(cons 1 (cons 2 (cons 3 empty)))</code>', '<code>(+ 1 (+ 2 (+ 3 0)))</code> = 6']] } },
    { code: `(foldr + 0 (list 1 2 3))\n(foldr * 1 (list 2 3 4))\n(foldr cons empty (list 1 2 3))\n(foldl cons empty (list 1 2 3))`, tt: 'Probier es aus' },
  ],
  warmup: [
    { q: { t: 'predict', code: `(foldr + 0 (list 5 5 5))` } },
    { q: { t: 'predict', code: `(foldr * 1 (list 2 5))` } },
    { q: { t: 'mc', q: 'Was ist bei <code>(foldr + 0 l)</code> die <code>0</code>?', o: ['Das Ergebnis für die leere Liste', 'Das erste Element', 'Die Länge'], a: 0, fixed: true } },
    { ex: { title: 'Mini-Aufgabe: Gesamtpreis', task: 'Berechne mit <code>foldr</code> die Summe aller Preise.', starter: `(define preise (list 3 7 10))\n`, tests: [['__last', '20']], mustUse: ['foldr'], solution: `(define preise (list 3 7 10))\n(foldr + 0 preise)` } },
  ],
},

k10l5: {
  easy: [
    { www: {
      was: 'Eine Funktion kann als Ergebnis eine <b>neue Funktion</b> liefern. Man nennt das auch „Funktionsfabrik".',
      warum: 'So kann man viele ähnliche Funktionen auf einmal herstellen, statt jede einzeln zu schreiben.',
      wofuer: '„Plus 5", „Plus 10", „mal 3": alles aus einer Vorlage.',
      alltag: '<b>Stempel-Fabrik</b>: Du bestellst einen Stempel mit der Zahl 5. Die Fabrik liefert dir den Stempel, und mit dem kannst du dann stempeln, so oft du willst.' } },
    { bauplan: '(define fabrik\n  (lambda [k]\n    (lambda [x]\n      (... k ... x ...))))', rules: [
      'Außen: Die Fabrik bekommt die <b>Einstellung</b> (hier <code>k</code>)',
      'Innen: <code>lambda [x]</code> ist die <b>neue Funktion</b>, die zurückgegeben wird',
      'Die neue Funktion <b>merkt sich</b> <code>k</code>',
      'Aufruf in zwei Schritten: <code>((fabrik 5) 10)</code>',
    ] },
    { anno: `((plus 5) 10)`, parts: [['(plus 5)', 'Bestelle die Funktion „plus 5"'], ['10', 'Benutze sie mit 10. Ergebnis: <b>15</b>']] },
    { code: `(define plus\n  (lambda [k]\n    (lambda [x]\n      (+ x k))))\n\n(define plus5 (plus 5))\n(plus5 10)\n((plus 100) 1)\n(map (plus 10) (list 1 2 3))`, step: true },
  ],
  warmup: [
    { q: { t: 'predict', code: `(define plus\n  (lambda [k]\n    (lambda [x]\n      (+ x k))))\n((plus 3) 4)` } },
    { q: { t: 'mc', q: 'Was liefert <code>(plus 3)</code> allein?', o: ['Eine Funktion', 'Die Zahl 3', 'Einen Fehler'], a: 0, fixed: true } },
    { ex: { title: 'Mini-Aufgabe: Mal-Fabrik', task: 'Ergänze die innere Funktion, sodass <code>((mal 3) 5)</code> 15 ergibt.', starter: `(define mal\n  (lambda [k]\n    (lambda [x]\n      ...)))`, tests: [['((mal 3) 5)', '15'], ['((mal 2) 7)', '14']], solution: `(define mal\n  (lambda [k]\n    (lambda [x]\n      (* k x))))` } },
  ],
},

k10l6: {
  easy: [
    { www: {
      was: 'Ein Entscheidungshelfer: Bei jeder Listenaufgabe fragst du dich, <b>was am Ende rauskommen soll</b>, und daraus folgt das Werkzeug.',
      warum: 'In der Klausur steht oft nur „mit Funktionen höherer Ordnung". Du musst selbst erkennen, welche gemeint ist.',
      wofuer: 'Kombinationen wie „die Namen aller teuren Produkte" = erst filter, dann map.',
      alltag: '<b>Werkzeugkiste</b>: Schraube → Schraubenzieher, Nagel → Hammer. Erst das Problem ansehen, dann das Werkzeug wählen.' } },
    { table: { head: ['Frage an die Aufgabe', 'Werkzeug', 'Beispiel'], rows: [
      ['Jedes Element <b>verändern</b>? (gleich lang)', '<code>map</code>', 'alle Preise × 1.19'],
      ['Manche Elemente <b>auswählen</b>? (kürzer)', '<code>filter</code>', 'nur Preise > 100'],
      ['Alles zu <b>einem Wert</b> zusammenfassen?', '<code>foldr</code>', 'Summe aller Preise'],
    ] } },
    { bauplan: '(foldr + 0\n  (map BERECHNE\n    (filter AUSWAHL liste)))', rules: [
      'Lies <b>von innen nach außen</b>: erst filtern, dann umwandeln, dann zusammenfassen',
      'Jede Stufe bekommt die Liste der vorherigen',
      'Nicht jede Aufgabe braucht alle drei',
    ] },
    { anno: `(foldr + 0 (map sqr (filter even? (list 1 2 3 4))))`, parts: [['(filter even? (list 1 2 3 4))', '1. Nur gerade: <code>(list 2 4)</code>'], ['(map sqr', '2. Quadrieren: <code>(list 4 16)</code>'], ['(foldr + 0', '3. Summe: <b>20</b>']] },
    { code: `(foldr + 0 (map sqr (filter even? (list 1 2 3 4))))`, step: true },
  ],
  warmup: [
    { q: { t: 'match', q: 'Welches Werkzeug passt?', pairs: [['Alle Namen großschreiben', 'map'], ['Nur Kunden über 18', 'filter'], ['Gesamtsumme aller Bestellungen', 'foldr']] } },
    { q: { t: 'predict', code: `(map sqr (filter odd? (list 1 2 3)))` } },
    { q: { t: 'predict', code: `(foldr + 0 (filter even? (list 1 2 3 4)))` } },
    { ex: { title: 'Mini-Aufgabe: Summe der großen Zahlen', task: 'Berechne die Summe aller Zahlen aus <code>zahlen</code>, die größer als 5 sind. Benutze <code>filter</code> und <code>foldr</code>.', starter: `(define zahlen (list 2 6 8 4 10))\n`, tests: [['__last', '24']], mustUse: ['filter', 'foldr'], solution: `(define zahlen (list 2 6 8 4 10))\n(foldr + 0 (filter (lambda [x] (> x 5)) zahlen))` } },
  ],
},
});
