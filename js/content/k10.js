/* Lerninhalte Kapitel 10 – Funktionen höherer Ordnung (Folie EidP11) */
(window.CHAPTERS = window.CHAPTERS || []).push(
{ id: 'k10', no: 10, title: 'Funktionen höherer Ordnung', sub: 'lambda, filter, map, foldr/foldl, Funktionen als Ergebnis', slides: 'EidP11', badge: 'hof', lessons: [
{
  id: 'k10l1', title: 'Funktionen sind Werte', slides: 'EidP11', exam: true,
  goal: 'Du verstehst, dass Funktionen in Racket <b>Werte erster Ordnung</b> sind: Man kann sie als Argument übergeben, als Ergebnis zurückgeben und in Datenstrukturen packen. Du kennst die Definition „Funktion höherer Ordnung" (Typ 1 und Typ 2).',
  explain: [
    `Bisher waren Argumente Zahlen, Symbole, Listen. Aber auch eine <b>Funktion</b> ist ein ganz normaler Wert – genau wie die Zahl 5. Man kann sie:`,
    { ul: ['als <b>Argument</b> an eine andere Funktion übergeben,', 'als <b>Ergebnis</b> einer Funktion zurückgeben,', 'in Datenstrukturen (z. B. Listen) verpacken.'] },
    { tip: `Eine <b>Funktion höherer Ordnung</b> ist eine Funktion, die eine Funktion als Argument bekommt (<b>Typ 1</b>) oder eine Funktion als Ergebnis liefert (<b>Typ 2</b>).`, tt: 'Definition' },
    { ana: `Eine Waschmaschine ist eine „Funktion höherer Ordnung": Du gibst ihr nicht nur Wäsche (Daten), sondern auch ein <b>Programm</b> (eine Funktion: Feinwäsche, Kochwäsche). Dieselbe Maschine macht mit verschiedenen Programmen verschiedene Dinge.` },
    { h: 'Analogie zur Summenformel' },
    `In der Mathematik ist Σ<sub>i=a</sub><sup>b</sup> f(i) = f(a) + … + f(b) eine „Funktion", die eine Funktion f bekommt. In Racket:`,
    { code: `;; sum: (number -> number) number (number -> number) number -> number
(define sum
  (lambda [term a next b]
    (cond
      [(> a b) 0]
      [else (+ (term a)
               (sum term (next a) next b))])))

(define cube (lambda [x] (* x x x)))

(sum cube 1 add1 5)        ; 1³ + 2³ + ... + 5³
(sum identity 1 add1 10)   ; 1 + 2 + ... + 10`, title: 'Folie 11: sum mit Funktionen als Argumente' },
    { h: 'Anonyme Funktionen (lambda)' },
    `Für kleine Funktionen muss man keinen Namen vergeben – man schreibt einfach einen lambda-Ausdruck direkt hin:`,
    { code: `(define sum
  (lambda [term a next b]
    (cond [(> a b) 0]
          [else (+ (term a) (sum term (next a) next b))])))
(sum (lambda [x] (* x x x)) 1 (lambda [i] (+ i 1)) 5)
(sum (lambda [x] x) 1 (lambda [i] (+ i 1)) 10)`, step: false },
    { exam: `Klausur 2017: „Eine Funktion höherer Ordnung bekommt eine Funktion als Argument übergeben." → <b>wahr</b> (Typ 1). Und 7.3: „Begründen Sie, warum flip eine Funktion höherer Ordnung ist." → Weil sie eine Funktion als Argument bekommt <b>und</b> eine Funktion als Ergebnis liefert.` },
  ],
  syntax: [
    { anno: `(sum (lambda [x] (* x x x)) 1 add1 5)`, parts: [['sum', 'Funktion höherer Ordnung (Typ 1).'], ['(lambda [x] (* x x x))', 'Eine anonyme Funktion als <b>Argument</b> für den Parameter <code>term</code>.'], ['add1', 'Eine eingebaute Funktion als Argument – <b>ohne Klammern</b>, denn wir übergeben die Funktion selbst und rufen sie nicht auf.']] },
    { warn: `<code>(sum (cube) 1 add1 5)</code> wäre falsch: <code>(cube)</code> würde cube ohne Argument aufrufen. Eine Funktion übergibt man mit ihrem Namen <b>ohne</b> Klammern.` },
    `Verträge für Funktionen höherer Ordnung: Der Typ eines Funktions-Parameters wird in Klammern geschrieben, z. B. <code>(number -> number)</code>. Mit <b>Typparametern</b> X, Y beschreibt man generische Funktionen: <code>(X -> Y)</code>.`,
  ],
  steps: [
    { stepper: `(define sum\n  (lambda [term a next b]\n    (cond [(> a b) 0]\n          [else (+ (term a) (sum term (next a) next b))])))\n(sum (lambda [x] (* x x)) 1 add1 2)`, title: 'Funktionen werden wie Zahlen eingesetzt' },
  ],
  mistakes: [
    { t: 'Funktion beim Übergeben aufrufen', bad: `(sum (cube) 1 (add1) 5)`, good: `(sum cube 1 add1 5)`, why: 'Klammern = Aufruf. Übergeben wird die Funktion selbst.' },
    { t: 'Typ 1 und 2 verwechseln', bad: `;; (lambda [n] (lambda [z] (+ z n)))\n;; "Typ 1, weil lambda drin ist"`, good: `;; liefert eine Funktion als Ergebnis\n;; -> Typ 2`, why: 'Typ 1: Funktion als <b>Argument</b>. Typ 2: Funktion als <b>Ergebnis</b>.' },
  ],
  exercises: [
    { id: 'k10l1e1', title: 'zweimal', task: `Schreibe eine Funktion höherer Ordnung <code>zweimal</code>, die eine Funktion f und einen Wert x bekommt und f zweimal anwendet: (f (f x)).`, starter: `;; zweimal: (X -> X) X -> X\n(define zweimal\n  (lambda [f x]\n    ...))`, tests: [['(zweimal add1 5)', '7'], ['(zweimal (lambda [x] (* x 3)) 2)', '18'], ["(zweimal rest '(1 2 3))", "'(3)"]], hints: ['<code>(f (f x))</code>'], solution: `(define zweimal\n  (lambda [f x]\n    (f (f x))))` },
  ],
  quiz: [
    { t: 'tf', q: 'Eine Funktion höherer Ordnung bekommt eine Funktion als Argument übergeben.', a: true, why: 'Das ist Typ 1. (Typ 2: liefert eine Funktion als Ergebnis.)' },
    { t: 'predict', code: `((lambda [f] (f 3 4)) +)` },
    { t: 'predict', code: `(define anwenden (lambda [f x] (f x)))\n(anwenden sqr 9)` },
    { t: 'mc', q: 'Was bedeutet „Funktionen sind Werte erster Ordnung"?', o: ['Funktionen können wie normale Werte übergeben, zurückgegeben und in Datenstrukturen gespeichert werden', 'Funktionen werden zuerst ausgewertet', 'Es gibt nur Funktionen mit einem Parameter', 'Funktionen sind wichtiger als Daten'], a: 0 },
  ],
  summary: ['Funktionen sind Werte erster Ordnung.', 'Typ 1: Funktion als Argument. Typ 2: Funktion als Ergebnis.', 'Anonyme Funktionen mit <code>lambda</code> direkt hinschreiben.', 'Funktionen übergibt man ohne Klammern.'],
},
{
  id: 'k10l2', title: 'filter – Elemente auswählen', slides: 'EidP11', exam: true,
  goal: 'Du kannst die <b>Wirkungsweise</b> von <code>filter</code> erklären, ihren <b>Vertrag</b> angeben und sie <b>rekursiv implementieren</b> – das war Aufgabe 1 deiner Klausur! Und du kannst filter anwenden.',
  explain: [
    { h: 'Woher kommt filter? (Abstraktion)' },
    `Zwei fast gleiche Funktionen: <code>unterhalb</code> filtert alle Zahlen unter einem Schwellwert, <code>oberhalb</code> alle darüber. Sie unterscheiden sich nur in <code>&lt;</code> vs. <code>&gt;</code>. Code kopieren ist eine „Todsünde wider die Pflegbarkeit". Besser: den Vergleich als <b>Parameter</b> übergeben.`,
    { code: `;; filtere: (number number -> boolean) (list-of number) number
;;          -> (list-of number)
(define filtere
  (lambda [vgl lvz schwelle]
    (cond
      [(empty? lvz) empty]
      [(vgl (first lvz) schwelle)
       (cons (first lvz) (filtere vgl (rest lvz) schwelle))]
      [else (filtere vgl (rest lvz) schwelle)])))
(filtere < '(3 4 5 6) 5)   ; unterhalb
(filtere > '(3 4 5 6) 5)   ; oberhalb`, title: 'Zwischenschritt aus der Folie' },
    `Noch allgemeiner: Statt Vergleich + Schwelle gibt man gleich ein <b>Prädikat</b> (eine Ja/Nein-Funktion für ein Element) mit. Das ist <code>filter</code>.`,
    { h: 'Wirkungsweise (so in der Klausur formulieren)' },
    { tip: `<code>filter</code> wendet das Prädikat auf <b>jedes Element</b> der Liste an. In die Ergebnisliste werden <b>genau die Elemente</b> aufgenommen, für die das Prädikat <b>#true</b> liefert – in derselben Reihenfolge. Die ursprüngliche Liste bleibt unverändert.`, tt: 'Wirkungsweise von filter' },
    { ana: `Ein Sieb: Du schüttest die Liste hinein, das Prädikat entscheidet für jedes Teil „darf durch" oder „bleibt hängen". Was durchkommt, ist die neue Liste.` },
    { h: 'Vertrag' },
    { code: `;; filter: (X -> boolean) (list-of X) -> (list-of X)`, run: false, title: 'Vertrag (generisch mit Typparameter X)' },
    `In der Folie zuerst für Zahlen: <code>(number -> boolean) (list-of number) -> (list-of number)</code>, dann verallgemeinert mit <code>any</code> bzw. X.`,
    { h: 'Rekursive Implementierung' },
    { code: `;; filter wendet auf jedes Element der Liste das Praedikat an.
;; In der Ergebnisliste werden die Elemente aufgenommen,
;; fuer die das Praedikat #true liefert.
;; mein-filter: (X -> boolean) (list-of X) -> (list-of X)
(check-expect (mein-filter (lambda [x] (< x 5)) '(3 4 5 6)) '(3 4))
(check-expect (mein-filter odd? '(3 4 5 6)) '(3 5))
(check-expect (mein-filter odd? empty) empty)
(define mein-filter
  (lambda [praedikat? liste]
    (cond
      [(empty? liste) empty]
      [(praedikat? (first liste))
       (cons (first liste) (mein-filter praedikat? (rest liste)))]
      [else (mein-filter praedikat? (rest liste))])))

(mein-filter even? '(1 2 3 4 5 6))`, trace: true, title: 'Musterlösung (in DrRacket existiert filter schon, daher mein-filter)' },
    `Erkennst du die Schablone? Es ist genau <code>oddelements</code> aus Kapitel 7 – nur dass <code>odd?</code> durch den Parameter <code>praedikat?</code> ersetzt wurde.`,
  ],
  syntax: [
    { anno: `(filter (lambda [x] (> x 2)) (list 1 5 2 8))`, parts: [['filter', 'Eingebaute Funktion höherer Ordnung.'], ['(lambda [x] (> x 2))', '1. Argument: das <b>Prädikat</b> – eine Funktion, die ein Element bekommt und #true/#false liefert.'], ['(list 1 5 2 8)', '2. Argument: die Liste.']] },
    { code: `(filter odd? '(3 4 5 6))\n(filter (lambda [x] (> x 2)) (list 1 5 2 8))\n(filter symbol? (list 1 'a "b" 'c))\n(filter cons? '((3 4 5) () (a b) ()))`, title: 'Beispiele' },
  ],
  steps: [
    { stepper: `(define mein-filter\n  (lambda [praedikat? liste]\n    (cond\n      [(empty? liste) empty]\n      [(praedikat? (first liste))\n       (cons (first liste) (mein-filter praedikat? (rest liste)))]\n      [else (mein-filter praedikat? (rest liste))])))\n(mein-filter odd? '(3 4 5))`, title: "(mein-filter odd? '(3 4 5))" },
  ],
  mistakes: [
    { t: 'Prädikat liefert keinen Wahrheitswert', bad: `(filter (lambda [x] (* x 2)) '(1 2 3))`, good: `(filter (lambda [x] (> x 2)) '(1 2 3))`, why: 'Das Prädikat muss #true oder #false liefern. Wer Elemente <b>verändern</b> will, braucht <code>map</code>.' },
    { t: 'Argumentreihenfolge', bad: `(filter '(1 2 3) odd?)`, good: `(filter odd? '(1 2 3))`, why: 'Zuerst die Funktion, dann die Liste.' },
    { t: 'Im Treffer-Fall nicht weitermachen', bad: `[(praedikat? (first liste)) (first liste)]`, good: `[(praedikat? (first liste))\n (cons (first liste) (mein-filter praedikat? (rest liste)))]`, why: 'filter liefert eine Liste aller passenden Elemente – nicht nur das erste.' },
  ],
  exercises: [
    { id: 'k10l2e1', title: 'filter rekursiv implementieren (deine Klausur!)', task: `Implementiere <code>mein-filter</code> rekursiv – mit Zweckbestimmung (Wirkungsweise), <b>Vertrag</b> und Tests. Benutze <b>nicht</b> das eingebaute filter.`, starter: `;; Wirkungsweise: ...\n;; Vertrag: mein-filter: ...\n\n(define mein-filter\n  (lambda [praedikat? liste]\n    ...))`, tests: [["(mein-filter odd? '(3 4 5 6))", "'(3 5)"], ["(mein-filter (lambda [x] (< x 5)) '(3 4 5 6))", "'(3 4)"], ['(mein-filter odd? empty)', 'empty'], ["(mein-filter symbol? (list 1 'a 2 'b))", "'(a b)"]], mustNot: ['filter', 'foldr', 'foldl'], hints: ['Drei Fälle: leere Liste, Prädikat trifft auf erstes Element zu, sonst.', 'Treffer: <code>(cons (first liste) (mein-filter praedikat? (rest liste)))</code>', 'Kein Treffer: <code>(mein-filter praedikat? (rest liste))</code>'], solution: `;; Wirkungsweise: mein-filter wendet das Praedikat auf jedes\n;; Element der Liste an und liefert eine Liste mit genau den\n;; Elementen, fuer die das Praedikat #true liefert.\n;; Vertrag: mein-filter: (X -> boolean) (list-of X) -> (list-of X)\n(check-expect (mein-filter odd? '(3 4 5 6)) '(3 5))\n(check-expect (mein-filter odd? empty) empty)\n(define mein-filter\n  (lambda [praedikat? liste]\n    (cond\n      [(empty? liste) empty]\n      [(praedikat? (first liste))\n       (cons (first liste) (mein-filter praedikat? (rest liste)))]\n      [else (mein-filter praedikat? (rest liste))])))` },
    { id: 'k10l2e2', title: 'Volljährige mit filter (deine Klausur!)', task: `Gegeben ist die Struktur Person mit Name und Alter. Schreibe mit der Funktion höherer Ordnung <code>filter</code> eine Funktion <code>volljaehrige</code>, die aus einer Liste von Personen eine neue Liste mit allen Personen mit Alter ≥ 18 erstellt.`, starter: `(define-struct person [name alter])\n\n(define volljaehrige\n  (lambda [lvp]\n    ...))`, tests: [["(volljaehrige (list (make-person 'ana 17) (make-person 'ben 18) (make-person 'cem 40)))", "(list (make-person 'ben 18) (make-person 'cem 40))"], ['(volljaehrige empty)', 'empty']], mustUse: ['filter'], hints: ['<code>(filter (lambda [p] ...) lvp)</code>', 'Das Prädikat: <code>(>= (person-alter p) 18)</code>'], solution: `;; Eine Person ist ein Wert (make-person name alter),\n;; wobei name ein Symbol und alter eine Zahl ist\n(define-struct person [name alter])\n\n;; liefert alle Personen, die mindestens 18 Jahre alt sind\n;; volljaehrige: (list-of person) -> (list-of person)\n(define volljaehrige\n  (lambda [lvp]\n    (filter (lambda [p] (>= (person-alter p) 18)) lvp)))` },
    { id: 'k10l2e3', title: 'entferne mit filter (Klausur 2017, 4.2)', task: `Implementiere <code>entferne</code> (alle Vorkommen eines Symbols s aus Liste l entfernen) mit <code>filter</code>. Hinweis: <code>not</code> negiert einen Wahrheitswert.`, starter: `(define entferne\n  (lambda [l s]\n    ...))`, tests: [["(entferne '(a b a c) 'a)", "'(b c)"], ["(entferne '(a b a c) 'd)", "'(a b a c)"]], mustUse: ['filter'], hints: ['Behalte alle Elemente x, für die <b>nicht</b> gilt: x ist gleich s.', '<code>(filter (lambda [x] (not (equal? x s))) l)</code>'], solution: `(define entferne\n  (lambda [l s]\n    (filter (lambda [x] (not (equal? x s))) l)))` },
  ],
  quiz: [
    { t: 'predict', code: `(filter odd? '(3 4 5 6))` },
    { t: 'predict', code: `(filter cons? '((3 4 5) () (a b) 42))` },
    { t: 'predict', code: `(filter (lambda [x] (* x 2)) '(1 2 3))` },
    { t: 'mc', q: 'Welcher Vertrag passt zu filter?', o: ['<code>(X -> boolean) (list-of X) -> (list-of X)</code>', '<code>(X -> Y) (list-of X) -> (list-of Y)</code>', '<code>(X Y -> Y) Y (list-of X) -> Y</code>', '<code>(list-of X) -> boolean</code>'], a: 0, why: 'Die zweite ist map, die dritte foldr.' },
    { t: 'fill', q: 'Ergänze die rekursive Implementierung:', code: `(define mein-filter\n  (lambda [p? l]\n    (cond\n      [(empty? l) empty]\n      [(p? (first l)) (___ (first l) (mein-filter p? (rest l)))]\n      [else (mein-filter p? (___ l))])))`, a: [['cons'], ['rest']], tests: [["(mein-filter odd? '(1 2 3))", "'(1 3)"]] },
  ],
  summary: ['<b>Wirkungsweise</b>: Prädikat auf jedes Element anwenden; Ergebnis = Liste der Elemente mit #true, gleiche Reihenfolge.', '<b>Vertrag</b>: <code>filter: (X -> boolean) (list-of X) -> (list-of X)</code>', '<b>Implementierung</b>: Listenschablone mit drei Fällen (leer / Treffer → cons / kein Treffer → nur Rekursion).', 'Entstanden durch Abstraktion ähnlicher Funktionen (unterhalb/oberhalb).'],
},
{
  id: 'k10l3', title: 'map – jedes Element umwandeln', slides: 'EidP11', exam: true,
  goal: 'Du kannst mit <code>map</code> eine Funktion auf jedes Listenelement anwenden, kennst Vertrag und rekursive Definition, und löst damit Aufgaben wie „Liste von Geschwindigkeiten mph → km/h" (deine Klausur!).',
  explain: [
    `Zwei Funktionen aus der Folie: <code>quadrieren</code> quadriert jede Zahl einer Liste, <code>produkt-namen</code> holt aus jedem Produkt den Namen. Beide haben dieselbe Struktur – sie unterscheiden sich nur in der Funktion, die auf <code>(first …)</code> angewendet wird.`,
    { h: 'Abstraktionsvorschrift (Folie 11)' },
    { ol: ['Unterschiede markieren (Abstraktion möglich, wenn sie nur in Werten liegen)', 'Jedes Paar markierter Stellen benennen', 'Die Namen als formale Parameter übernehmen', 'Funktionsnamen durch abstrakten Namen ersetzen'] },
    `So entsteht <code>map</code>:`,
    { code: `;; map: (X -> Y) (list-of X) -> (list-of Y)
(define mein-map
  (lambda [fun lst]
    (cond
      [(empty? lst) empty]
      [else (cons (fun (first lst))
                  (mein-map fun (rest lst)))])))

(mein-map (lambda [x] (* x x)) '(1 2 3 4))`, title: 'map selbst definiert' },
    { tip: `<code>map</code> wendet die Funktion auf <b>jedes</b> Element an und liefert die Liste der Ergebnisse – <b>gleich lang</b> wie die Eingabeliste. Die Ergebnisse dürfen einen anderen Typ haben (X → Y).`, tt: 'Wirkungsweise von map' },
    { ana: `Eine Fabrikstraße mit einer Maschine: Jedes Teil läuft hindurch und kommt verändert heraus. Kein Teil wird aussortiert (das wäre filter), und am Ende kommt kein einzelner Wert heraus (das wäre foldr).` },
    { code: `(map sqr '(1 2 3))
(map add1 '(10 20))
(map (lambda [x] (> x 2)) '(1 5 2 8))
(map first '((a 1) (b 2) (c 3)))`, title: 'Beispiele – beachte die Typen der Ergebnisse' },
    { h: 'Die Klausuraufgabe: Geschwindigkeiten umrechnen' },
    { code: `;; rechnet eine Geschwindigkeit in Meilen pro Stunde in km/h um
(define km-pro-meile 1.609344)
;; mph->kmh: number -> number
(define mph->kmh
  (lambda [mph]
    (* mph km-pro-meile)))

;; rechnet eine Liste von Geschwindigkeiten in mph in km/h um
;; alle-in-kmh: (list-of number) -> (list-of number)
(check-expect (alle-in-kmh empty) empty)
(check-expect (alle-in-kmh '(0 100)) '(0 160.9344))
(define alle-in-kmh
  (lambda [lvg]
    (map mph->kmh lvg)))

(alle-in-kmh '(30 55 70))`, title: 'mph → km/h, dann ganze Liste (Klausur 2026)' },
  ],
  syntax: [
    { anno: `(map mph->kmh lvg)`, parts: [['map', 'Funktion höherer Ordnung.'], ['mph->kmh', '1. Argument: die Funktion, die auf jedes Element angewendet wird – eine schon definierte Funktion, ohne Klammern.'], ['lvg', '2. Argument: die Liste.']] },
    `<code>map</code> kann auch mehrere gleich lange Listen bekommen, dann bekommt die Funktion entsprechend viele Argumente: <code>(map + '(1 2) '(10 20))</code> → <code>'(11 22)</code>.`,
  ],
  steps: [
    { stepper: `(define mein-map\n  (lambda [fun lst]\n    (cond\n      [(empty? lst) empty]\n      [else (cons (fun (first lst)) (mein-map fun (rest lst)))])))\n(mein-map add1 '(1 2))`, title: "(mein-map add1 '(1 2))" },
  ],
  mistakes: [
    { t: 'map zum Auswählen benutzen', bad: `(map odd? '(1 2 3))\n; => (list #true #false #true)`, good: `(filter odd? '(1 2 3))\n; => (list 1 3)`, why: 'map liefert immer gleich viele Elemente. Zum Aussortieren nimmt man filter.' },
    { t: 'Funktion mit Klammern übergeben', bad: `(map (mph->kmh) lvg)`, good: `(map mph->kmh lvg)`, why: '<code>(mph->kmh)</code> ruft die Funktion ohne Argument auf → Fehler.' },
  ],
  exercises: [
    { id: 'k10l3e1', title: 'mph-Liste umrechnen (deine Klausur!)', task: `Schreibe (1) <code>mph->kmh</code> mit Konstante <code>km-pro-meile</code> = 1.609344 und (2) <code>alle-in-kmh</code>, die eine Liste von Geschwindigkeiten in mph mit einer Funktion höherer Ordnung in km/h umrechnet.`, starter: ``, tests: [['(mph->kmh 100)', '160.9344'], ["(alle-in-kmh '(0 10 100))", "'(0 16.09344 160.9344)"], ['(alle-in-kmh empty)', 'empty']], mustUse: ['map'], hints: ['Zuerst die Konstante und mph->kmh (Lektion 2.2).', '<code>(define alle-in-kmh (lambda [lvg] (map mph->kmh lvg)))</code>'], solution: `(define km-pro-meile 1.609344)\n(define mph->kmh\n  (lambda [mph]\n    (* mph km-pro-meile)))\n(define alle-in-kmh\n  (lambda [lvg]\n    (map mph->kmh lvg)))` },
    { id: 'k10l3e2', title: 'Kaffeeliebhaber (deine Klausur!)', task: `Gegeben: <code>(define-struct person [name kaffeeliebhaber])</code>, wobei <code>kaffeeliebhaber</code> ein Wahrheitswert ist. Schreibe mit einer Funktion höherer Ordnung <code>liebhaber-werte</code>, die zu einer Liste von Personen die Liste der booleschen Werte „Liebhaber ja/nein" liefert.<br><small class="mu">(Interpretation deiner Mitschrift – siehe Bereich Klausur. Eine zweite Variante „nur die Liebhaber" folgt in Lektion 10.6.)</small>`, starter: `(define-struct person [name kaffeeliebhaber])\n\n(define liebhaber-werte\n  (lambda [lvp]\n    ...))`, tests: [["(liebhaber-werte (list (make-person 'ana #true) (make-person 'ben #false)))", "(list #true #false)"], ['(liebhaber-werte empty)', 'empty']], mustUse: ['map'], hints: ['Für jede Person soll genau ein Wert herauskommen → map.', 'Der Selektor <code>person-kaffeeliebhaber</code> ist selbst schon die passende Funktion!'], solution: `(define-struct person [name kaffeeliebhaber])\n\n;; liefert fuer jede Person, ob sie Kaffeeliebhaber ist\n;; liebhaber-werte: (list-of person) -> (list-of boolean)\n(define liebhaber-werte\n  (lambda [lvp]\n    (map person-kaffeeliebhaber lvp)))` },
    { id: 'k10l3e3', title: 'Produktnamen (Folie 11)', task: `Mit <code>(define-struct produkt [name preis])</code>: Schreibe <code>produkt-namen</code>, die aus einer Preisliste die Liste der Namen liefert – mit map.`, starter: `(define-struct produkt [name preis])\n`, tests: [["(produkt-namen (list (make-produkt 'kaffee 699) (make-produkt 'apfel 50)))", "'(kaffee apfel)"]], mustUse: ['map'], hints: ['<code>(map produkt-name preisliste)</code>'], solution: `(define-struct produkt [name preis])\n(define produkt-namen\n  (lambda [p1]\n    (map produkt-name p1)))` },
  ],
  quiz: [
    { t: 'predict', code: `(map (lambda [x] (* 10 x)) '(1 2 3))` },
    { t: 'predict', code: `(map odd? '(1 2 3))` },
    { t: 'predict', code: `(map + '(1 2 3) '(10 20 30))` },
    { t: 'mc', q: 'Vertrag von map?', o: ['<code>(X -> Y) (list-of X) -> (list-of Y)</code>', '<code>(X -> boolean) (list-of X) -> (list-of X)</code>', '<code>(X Y -> Y) Y (list-of X) -> Y</code>', '<code>(list-of X) -> X</code>'], a: 0 },
    { t: 'tf', q: 'Das Ergebnis von <code>(map f l)</code> hat immer genauso viele Elemente wie l.', a: true },
  ],
  summary: ['<code>map</code>: Funktion auf jedes Element anwenden, Liste der Ergebnisse (gleiche Länge).', 'Vertrag: <code>(X -> Y) (list-of X) -> (list-of Y)</code>', 'Entsteht durch Abstraktion (quadrieren / produkt-namen).', 'Selektoren wie <code>person-name</code> sind fertige Funktionen für map.'],
},
{
  id: 'k10l4', title: 'foldr und foldl – eine Liste zusammenfalten', slides: 'EidP11', exam: true,
  goal: 'Du verstehst <code>foldr</code> als „ersetze cons durch die Faltungsfunktion und \'() durch den Basiswert", kennst den Unterschied zu <code>foldl</code> und kannst damit Summen, Produkte und mehr formulieren.',
  explain: [
    `<code>sum</code> und <code>prod</code> unterscheiden sich in zwei Dingen: dem <b>Basiswert</b> (0 bzw. 1) und der <b>Faltungsfunktion</b> (+ bzw. *). Abstrahiert entsteht <code>falte</code> – in Racket heißt sie <code>foldr</code>.`,
    { code: `;; foldr: (X Y -> Y) Y (list-of X) -> Y
(define mein-foldr
  (lambda [combine base l]
    (cond
      [(empty? l) base]
      [else (combine (first l)
                     (mein-foldr combine base (rest l)))])))

(mein-foldr + 0 '(11 17 5))
(mein-foldr * 1 '(2 3 4))`, title: 'foldr selbst definiert (Folie 11)', trace: true },
    { tip: `Schreibe die Liste als cons-Kette und <b>ersetze jedes cons durch die Faltungsfunktion</b> und das <b>\'() durch den Basiswert</b>:<br><code>(cons 11 (cons 17 (cons 5 \'())))</code><br>⇒ <code>(+ 11 (+ 17 (+ 5 0)))</code> = 33`, tt: 'Das Bild zu foldr' },
    { ana: `foldr ist wie Zusammenfalten eines Zollstocks von rechts: Das letzte Glied wird zuerst mit dem Basiswert verbunden, dann das vorletzte damit, und so weiter bis ganz links – am Ende hast du <b>einen</b> Wert in der Hand.` },
    { h: 'foldl' },
    `<code>foldl</code> beginnt mit dem am weitesten <b>links</b> stehenden Element. Der Basiswert ist jeweils der zweite Operand der Faltungsfunktion. Bei <b>assoziativen</b> Funktionen (+, *) ist das Ergebnis gleich; sonst nicht:`,
    { code: `(foldl - 0 '(1 2 3 4))   ; = (- 4 (- 3 (- 2 (- 1 0)))) = 2
(foldr - 0 '(1 2 3 4))   ; = (- 1 (- 2 (- 3 (- 4 0)))) = -2
(foldl cons '() '(1 2 3)) ; = (cons 3 (cons 2 (cons 1 '())))
(foldr cons '() '(1 2 3)) ; = (cons 1 (cons 2 (cons 3 '())))`, title: 'Folie 11: Unterschied' },
    { warn: `Die genaue Definition von foldr/foldl unterscheidet sich zwischen Programmiersprachen. In Racket bekommt die Faltungsfunktion immer <code>(element akku)</code>.` },
    { h: 'filter mit foldr' },
    { code: `;; filterr: (X -> boolean) (list-of X) -> (list-of X)
(define filterr
  (lambda [praedikat? alox]
    (let [(cp (lambda [x y]
                (cond
                  [(praedikat? x) (cons x y)]
                  [else y])))]
      (foldr cp empty alox))))
(filterr odd? '(1 2 3 4 5))`, title: 'Folie 11: filter durch foldr ausgedrückt' },
  ],
  syntax: [
    { anno: `(foldr + 0 (map sqr lvz))`, parts: [['foldr', 'Faltet eine Liste zu einem Wert.'], ['+', '1. Argument: Faltungsfunktion mit zwei Parametern (Element, bisheriges Ergebnis).'], ['0', '2. Argument: Basiswert = Ergebnis für die leere Liste.'], ['(map sqr lvz)', '3. Argument: die Liste – hier selbst das Ergebnis von map.']] },
    `Das ist die Musterlösung von <code>quadsum</code> mit Funktionen höherer Ordnung (Klausur 2018, Aufgabe 8, dort mit foldl).`,
  ],
  steps: [
    { stepper: `(define mein-foldr\n  (lambda [combine base l]\n    (cond\n      [(empty? l) base]\n      [else (combine (first l) (mein-foldr combine base (rest l)))])))\n(mein-foldr + 0 '(1 2))`, title: "(mein-foldr + 0 '(1 2))" },
  ],
  mistakes: [
    { t: 'Basiswert vergessen', bad: `(foldr + '(1 2 3))`, good: `(foldr + 0 '(1 2 3))`, why: 'foldr braucht drei Argumente: Funktion, Basiswert, Liste.' },
    { t: 'Falscher Basiswert', bad: `(foldr * 0 '(2 3 4))`, good: `(foldr * 1 '(2 3 4))`, why: 'Der Basiswert ist das Ergebnis für die leere Liste – und das neutrale Element der Operation.' },
    { t: 'Faltungsfunktion mit einem Parameter', bad: `(foldr (lambda [x] (* x x)) 0 l)`, good: `(foldr (lambda [x akku] (+ (* x x) akku)) 0 l)`, why: 'Die Faltungsfunktion bekommt immer zwei Argumente: das Element und das bisherige Ergebnis.' },
  ],
  exercises: [
    { id: 'k10l4e1', title: 'quadsum & oddelements mit HOF (Klausur 2018, 8)', task: `Schreibe <code>quadsum</code> (Summe der Quadrate) und <code>oddelements</code> (alle ungeraden Zahlen) neu – nur mit Funktionen höherer Ordnung, <b>ohne</b> eigene Rekursion.`, starter: `(define quadsum\n  (lambda [lvz]\n    ...))\n\n(define oddelements\n  (lambda [lvz]\n    ...))`, tests: [["(quadsum '(1 2 3 4))", '30'], ['(quadsum empty)', '0'], ["(oddelements '(1 2 3 4 9 7 10 12))", "'(1 3 9 7)"]], mustUse: ['map', 'filter'], hints: ['quadsum: erst quadrieren (map), dann aufsummieren (foldr).', 'oddelements: <code>(filter odd? lvz)</code>'], solution: `(define quadsum\n  (lambda [lvz]\n    (foldr + 0 (map sqr lvz))))\n\n(define oddelements\n  (lambda [lvz]\n    (filter odd? lvz)))` },
    { id: 'k10l4e2', title: 'und (Aufgabe 22f)', task: `Schreibe mit foldr eine Funktion <code>alle-wahr?</code>, die genau dann #true liefert, wenn alle Elemente einer Liste von Booleans #true sind.`, starter: ``, tests: [["(alle-wahr? (list #true #true))", '#true'], ["(alle-wahr? (list #true #false #true))", '#false'], ['(alle-wahr? empty)', '#true']], mustUse: ['foldr'], hints: ['Basiswert für die leere Liste: #true.', 'Faltungsfunktion: <code>(lambda [x akku] (and x akku))</code> – <code>and</code> selbst ist eine Pseudofunktion und kann nicht direkt übergeben werden.'], solution: `(define alle-wahr?\n  (lambda [lvb]\n    (foldr (lambda [x akku] (and x akku)) #true lvb)))` },
  ],
  quiz: [
    { t: 'predict', code: `(foldr + 0 '(11 17 5))` },
    { t: 'predict', code: `(foldl - 0 '(1 2 3 4))` },
    { t: 'predict', code: `(foldr - 0 '(1 2 3 4))` },
    { t: 'predict', code: `(foldr cons empty '(a b c))` },
    { t: 'predict', code: `(foldr cons '(x y z) '(a b c))`, why: 'cons durch cons und \'() durch \'(x y z) ersetzen – das ist append!' },
    { t: 'predict', code: `(foldl cons '() '(1 2 3))` },
    { t: 'mc', q: 'Welcher Vertrag gehört zu foldr?', o: ['<code>(X Y -> Y) Y (list-of X) -> Y</code>', '<code>(X -> Y) (list-of X) -> (list-of Y)</code>', '<code>(X -> boolean) (list-of X) -> (list-of X)</code>', '<code>Y (list-of X) -> Y</code>'], a: 0 },
  ],
  summary: ['<code>(foldr f basis l)</code>: cons → f, \'() → basis. Ein Wert kommt heraus.', 'Vertrag: <code>foldr: (X Y -> Y) Y (list-of X) -> Y</code>', 'foldl beginnt links; bei assoziativen Funktionen gleiches Ergebnis.', 'map, filter und foldr lassen sich kombinieren: <code>(foldr + 0 (map sqr l))</code>.'],
},
{
  id: 'k10l5', title: 'Funktionen als Ergebnis (Typ 2)', slides: 'EidP11', exam: true,
  goal: 'Du verstehst Funktionen, die Funktionen zurückgeben (<code>inc</code>, <code>dot</code>, <code>flip</code>), kannst ihre Ergebnisse vorhersagen und ihren Typ angeben.',
  explain: [
    `Eine Funktion vom <b>Typ 2</b> liefert eine Funktion als Ergebnis. So kann man aus einer allgemeinen Funktion eine speziellere „vorkonfigurieren".`,
    { code: `(define inc
  (lambda [n]
    (lambda [z] (+ z n))))

(inc 3)          ; eine Funktion, die 3 addiert
((inc 3) 10)     ; sofort anwenden
(define plus5 (inc 5))
(plus5 100)
(map (inc 1) '(1 2 3))`, title: 'Folie 11: inc', step: true },
    { ana: `Ein Stempel-Hersteller: Du bestellst „Stempel mit der Zahl 3" – und bekommst einen Stempel (eine Funktion). Den kannst du danach beliebig oft benutzen. <code>inc</code> ist der Hersteller, <code>(inc 3)</code> der Stempel.` },
    { h: 'Komposition: dot' },
    { code: `(define dot
  (lambda [f g]
    (lambda [x] (f (g x)))))

((dot sqr add1) 4)     ; sqr(add1(4)) = 25

(define inc (lambda [n] (lambda [z] (+ z n))))
(define inclist (lambda [x] (map (inc 1) x)))
(define increv (lambda [x] ((dot inclist reverse) x)))
(increv '(3 13 23 33))`, title: 'Folie 11: dot und increv' },
    `Hier kommen Typ 1 und Typ 2 zusammen vor: <code>dot</code> bekommt Funktionen (Typ 1) <b>und</b> liefert eine (Typ 2).`,
    { h: 'flip (Klausur 2017, 7.2)' },
    `<code>flip</code> bekommt eine Funktion mit drei Parametern und liefert eine neue Funktion, die die Parameter in <b>umgekehrter</b> Reihenfolge erwartet:`,
    { code: `(define flip
  (lambda [f]
    (lambda [a b c]
      (f c b a))))

((flip (lambda [x f y] (f x y))) 2 expt 3)`, step: true },
    `Rechnung: Die neue Funktion bekommt a=2, b=expt, c=3 und ruft <code>(f 3 expt 2)</code> auf, also <code>(expt 3 2)</code> = 9.`,
  ],
  syntax: [
    { anno: `(define inc\n  (lambda [n]\n    (lambda [z] (+ z n))))`, parts: [['(lambda [n]', 'Äußere Funktion: bekommt n.'], ['(lambda [z] (+ z n))', 'Ihr <b>Rumpf ist selbst ein lambda</b> – das Ergebnis ist also eine Funktion. Sie „merkt sich" n.']] },
    `Vertrag von inc: <code>inc: number -> (number -> number)</code>. Der Pfeil im Ergebnis zeigt: Es kommt eine Funktion heraus.`,
  ],
  steps: [
    { stepper: `(define inc\n  (lambda [n]\n    (lambda [z] (+ z n))))\n((inc 3) 10)`, title: '((inc 3) 10)', all: true },
    `Im Ersetzungsmodell sieht man sehr schön, wie <code>n</code> durch 3 ersetzt wird und dadurch <code>(lambda [z] (+ z 3))</code> entsteht.`,
  ],
  mistakes: [
    { t: 'Ergebnisfunktion nicht aufrufen', bad: `(inc 3 10)`, good: `((inc 3) 10)`, why: '<code>inc</code> hat nur einen Parameter. Sie liefert eine Funktion, die man danach mit 10 aufruft – daher die doppelte Klammer.' },
    { t: 'Typ falsch angeben', bad: `;; Wert von (inc 3): 3\n;; Typ: Zahl`, good: `;; Wert: Funktion\n;; Typ: number -> number`, why: '(inc 3) rechnet noch nichts aus, es entsteht eine Funktion.' },
  ],
  exercises: [
    { id: 'k10l5e1', title: 'flip schreiben (Klausur 2017, 7.2)', task: `Schreibe <code>flip</code>: Sie erwartet eine Funktion mit drei Parametern und liefert eine neue Funktion, die die drei Parameter in umgekehrter Reihenfolge erwartet. <code>((flip (lambda [x f y] (f x y))) 2 expt 3)</code> → 9`, starter: `(define flip\n  (lambda [f]\n    ...))`, tests: [['((flip (lambda [x f y] (f x y))) 2 expt 3)', '9'], ['((flip list) 1 2 3)', "'(3 2 1)"], ['((flip -) 1 2 10)', '7']], hints: ['Ergebnis ist eine Funktion mit drei Parametern: <code>(lambda [a b c] ...)</code>', 'Darin f mit umgekehrter Reihenfolge aufrufen: <code>(f c b a)</code>'], solution: `(define flip\n  (lambda [f]\n    (lambda [a b c]\n      (f c b a))))`, explain: 'flip ist eine Funktion höherer Ordnung, weil sie eine Funktion als Argument bekommt (Typ 1) <b>und</b> eine Funktion als Ergebnis liefert (Typ 2).' },
    { id: 'k10l5e2', title: 'mal (Funktionsfabrik)', task: `Schreibe <code>mal</code>: <code>(mal k)</code> liefert eine Funktion, die ihre Eingabe mit k multipliziert. Benutze sie dann: <code>(map (mal 3) '(1 2 3))</code> → <code>'(3 6 9)</code>.`, starter: ``, tests: [['((mal 3) 5)', '15'], ["(map (mal 3) '(1 2 3))", "'(3 6 9)"]], hints: ['<code>(lambda [k] (lambda [x] (* x k)))</code>'], solution: `(define mal\n  (lambda [k]\n    (lambda [x] (* x k))))` },
  ],
  quiz: [
    { t: 'predict', code: `(define inc (lambda [n] (lambda [z] (+ z n))))\n((inc 3) 4)` },
    { t: 'predict', code: `(define inc (lambda [n] (lambda [z] (+ z n))))\n(inc 3)` },
    { t: 'predict', code: `(define dot (lambda [f g] (lambda [x] (f (g x)))))\n((dot add1 sqr) 3)` },
    { t: 'predict', code: `(((lambda [x] (lambda [y] (cons (* x x) y))) 5) '(1))` },
    { t: 'mc', q: 'Warum ist flip eine Funktion höherer Ordnung?', o: ['Sie bekommt eine Funktion als Argument und liefert eine Funktion als Ergebnis', 'Sie hat drei Parameter', 'Sie ist rekursiv', 'Sie benutzt let'], a: 0 },
  ],
  summary: ['Typ 2: Funktion liefert eine Funktion (Rumpf enthält ein lambda).', 'Damit „konfiguriert" man Funktionen vor: <code>(inc 3)</code>, <code>(mal 3)</code>.', 'Aufruf der Ergebnisfunktion mit doppelter Klammer: <code>((inc 3) 10)</code>.', 'Typ 1 und 2 kommen oft zusammen vor (dot, flip).'],
},
{
  id: 'k10l6', title: 'Welche Funktion höherer Ordnung wann?', slides: 'EidP11', exam: true,
  goal: 'Du erkennst an der Aufgabenstellung, ob <code>map</code>, <code>filter</code> oder <code>foldr</code> gefragt ist, kombinierst sie und kannst Aufgaben einmal rekursiv und einmal mit HOF lösen.',
  explain: [
    `Die wichtigste Klausur-Fähigkeit: Aus dem Text der Aufgabe erkennen, welche Funktion höherer Ordnung passt.`,
    { table: { head: ['Frage an die Aufgabe', 'Funktion', 'Ergebnis', 'Signalwörter'], rows: [
      ['Soll <b>jedes</b> Element <b>umgewandelt</b> werden?', '<code>map</code>', 'Liste, gleich lang', '„für jedes", „umrechnen", „die Namen aller", „Liste der Werte"'],
      ['Sollen <b>manche</b> Elemente <b>ausgewählt</b> werden?', '<code>filter</code>', 'Liste, evtl. kürzer, gleiche Elemente', '„alle, die …", „nur", „entfernen", „über 18"'],
      ['Soll die Liste zu <b>einem Wert</b> zusammengefasst werden?', '<code>foldr</code>/<code>foldl</code>', 'ein Wert', '„Summe", „Produkt", „Anzahl", „alle wahr?"'],
    ] } },
    { ana: `Im Supermarkt: Alle Preise in Euro umrechnen → <b>map</b>. Nur die Bio-Produkte in den Korb → <b>filter</b>. An der Kasse den Gesamtpreis berechnen → <b>foldr</b>.` },
    { h: 'Gegenüberstellung: rekursiv vs. HOF' },
    { code: `(define-struct produkt [name preis])
(define preisliste
  (list (make-produkt 'bund-bananen 150) (make-produkt 'kaffee 699)
        (make-produkt 'edel-vollmilch 259) (make-produkt 'apfel 50)
        (make-produkt 'fischfilet 359)))

;; --- rekursiv: Namen der Produkte teurer als schwelle ---
(define namen-teurer-rek
  (lambda [schwelle lvp]
    (cond
      [(empty? lvp) empty]
      [(> (produkt-preis (first lvp)) schwelle)
       (cons (produkt-name (first lvp))
             (namen-teurer-rek schwelle (rest lvp)))]
      [else (namen-teurer-rek schwelle (rest lvp))])))

;; --- mit HOF: erst filtern, dann Namen herausholen ---
(define namen-teurer-produkte
  (lambda [schwelle lvp]
    (local [(define teurer? (lambda [p] (> (produkt-preis p) schwelle)))]
      (map produkt-name (filter teurer? lvp)))))

(namen-teurer-rek 150 preisliste)
(namen-teurer-produkte 150 preisliste)`, title: 'Klausur 2017, Aufgabe 7.1' },
    `Die HOF-Version liest sich fast wie die Aufgabenstellung: „die <b>Namen</b> (map) derjenigen Produkte, die <b>teurer</b> sind (filter)".`,
    { tip: `Bei Kombinationen: Lies von innen nach außen. <code>(map produkt-name (filter teurer? lvp))</code> = erst filtern, dann umwandeln. <code>(foldr + 0 (map produkt-preis lvp))</code> = erst Preise holen, dann summieren.` },
  ],
  syntax: [
    { anno: `(map produkt-name (filter teurer? lvp))`, parts: [['(filter teurer? lvp)', 'Innen: Nur die Produkte, die teurer als die Schwelle sind.'], ['(map produkt-name', 'Außen: Von jedem dieser Produkte den Namen.']] },
  ],
  steps: [
    `Wie viele XP bekommt man für eine Liste von Personen, die älter als 20 sind, wenn jede Person ihr Alter × 2 bringt? Drei Funktionen, ineinander verschachtelt:`,
    { code: `(define-struct person [name alter])
(define leute (list (make-person 'ana 17) (make-person 'ben 25) (make-person 'cem 30)))
(foldr + 0
       (map (lambda [p] (* 2 (person-alter p)))
            (filter (lambda [p] (> (person-alter p) 20)) leute)))`, step: true },
  ],
  mistakes: [
    { t: 'filter, wo map gemeint ist', bad: `;; "Liste mit dem booleschen Wert Liebhaber ja/nein"\n(filter person-kaffeeliebhaber lvp)`, good: `(map person-kaffeeliebhaber lvp)`, why: 'Gefragt ist für <b>jede</b> Person ein Wahrheitswert → map. filter würde die Personen selbst (nur die Liebhaber) liefern.' },
    { t: 'Struktur statt Komponente vergleichen', bad: `(filter (lambda [p] (> p 18)) lvp)`, good: `(filter (lambda [p] (> (person-alter p) 18)) lvp)`, why: 'p ist eine Person, keine Zahl – erst mit dem Selektor die Komponente holen.' },
  ],
  exercises: [
    { id: 'k10l6e1', title: 'namen-teurer-produkte (Klausur 2017, 7.1)', task: `Schreibe <code>namen-teurer-produkte</code>: Preis (Schwelle) und Produktliste → Liste mit den Namen der Produkte, die teurer sind als die Schwelle. Nutze Funktionen höherer Ordnung und – falls sinnvoll – lokale Definitionen.`, starter: `(define-struct produkt [name preis])\n\n(define namen-teurer-produkte\n  (lambda [schwelle lvp]\n    ...))`, tests: [["(namen-teurer-produkte 150 (list (make-produkt 'bund-bananen 150) (make-produkt 'kaffee 699) (make-produkt 'edel-vollmilch 259) (make-produkt 'apfel 50) (make-produkt 'fischfilet 359)))", "'(kaffee edel-vollmilch fischfilet)"], ['(namen-teurer-produkte 10 empty)', 'empty']], mustUse: ['filter', 'map'], hints: ['Erst filter mit <code>(lambda [p] (> (produkt-preis p) schwelle))</code>.', 'Dann <code>(map produkt-name …)</code>.'], solution: `(define-struct produkt [name preis])\n\n(define namen-teurer-produkte\n  (lambda [schwelle lvp]\n    (local [(define teurer? (lambda [p] (> (produkt-preis p) schwelle)))]\n      (map produkt-name (filter teurer? lvp)))))` },
    { id: 'k10l6e2', title: 'Kaffeeliebhaber – Variante filter', task: `Mit <code>(define-struct person [name kaffeeliebhaber])</code>: Schreibe <code>liebhaber-namen</code>, die die <b>Namen aller Kaffeeliebhaber</b> liefert (HOF benutzen).`, starter: `(define-struct person [name kaffeeliebhaber])\n`, tests: [["(liebhaber-namen (list (make-person 'ana #true) (make-person 'ben #false) (make-person 'cem #true)))", "'(ana cem)"]], mustUse: ['filter', 'map'], hints: ['filter mit dem Selektor <code>person-kaffeeliebhaber</code> als Prädikat – der liefert ja schon #true/#false.', 'Dann map mit <code>person-name</code>.'], solution: `(define-struct person [name kaffeeliebhaber])\n(define liebhaber-namen\n  (lambda [lvp]\n    (map person-name (filter person-kaffeeliebhaber lvp))))` },
    { id: 'k10l6e3', title: 'Aufgabe 22 a–e (Mix)', task: `Schreibe mit filter, foldr und map:<br>a) <code>plus42</code>: addiert zu allen Zahlen 42<br>b) <code>plus42-gerade</code>: wie a), aber nur die geraden Ergebnisse<br>c) <code>produkt-plus42-gerade</code>: Produkt der Zahlen aus b)<br>d) <code>durch-4-oder-5</code>: streicht alle Zahlen, die nicht durch 4 oder 5 teilbar sind`, starter: ``, tests: [["(plus42 '(1 2 3))", "'(43 44 45)"], ["(plus42-gerade '(1 2 3 4))", "'(44 46)"], ["(produkt-plus42-gerade '(1 2 3 4))", '2024'], ["(durch-4-oder-5 '(1 4 5 6 8 10 12 13 20))", "'(4 5 8 10 12 20)"]], mustUse: ['map', 'filter', 'foldr'], hints: ['a) <code>(map (lambda [x] (+ x 42)) l)</code>', 'b) <code>(filter even? (plus42 l))</code>, c) <code>(foldr * 1 (plus42-gerade l))</code>', 'd) <code>(filter (lambda [x] (or (= 0 (remainder x 4)) (= 0 (remainder x 5)))) l)</code>'], solution: `(define plus42\n  (lambda [l] (map (lambda [x] (+ x 42)) l)))\n(define plus42-gerade\n  (lambda [l] (filter even? (plus42 l))))\n(define produkt-plus42-gerade\n  (lambda [l] (foldr * 1 (plus42-gerade l))))\n(define durch-4-oder-5\n  (lambda [l]\n    (filter (lambda [x] (or (= 0 (remainder x 4))\n                            (= 0 (remainder x 5))))\n            l)))` },
  ],
  quiz: [
    { t: 'match', q: 'Welche Funktion passt?', pairs: [['„Rechne alle Preise in Euro um"', 'map'], ['„Nur Kunden über 18"', 'filter'], ['„Gesamtsumme aller Bestellungen"', 'foldr'], ['„Namen aller Kunden über 18"', 'map + filter']] },
    { t: 'predict', code: `(foldr + 0 (map sqr (filter odd? '(1 2 3 4 5))))` },
    { t: 'mc', q: '„Liefere eine Liste mit dem booleschen Wert Kaffeeliebhaber ja/nein für jede Person." Welche Funktion?', o: ['map', 'filter', 'foldr', 'reverse'], a: 0 },
    { t: 'bug', q: 'Wo ist der Fehler? (Gesucht: Summe aller Preise)', code: `(define-struct produkt [name preis])\n(define gesamt\n  (lambda [lvp]\n    (foldr + 0 (filter produkt-preis lvp))))`, a: 3, why: 'Es soll nicht gefiltert, sondern jeder Preis herausgeholt werden: <code>(map produkt-preis lvp)</code>.' },
  ],
  summary: ['map = umwandeln (gleich lang), filter = auswählen, foldr = zu einem Wert zusammenfassen.', 'Kombinationen von innen nach außen lesen.', 'Selektoren und Prädikate sind fertige Funktionen für map/filter.', 'Jede HOF-Lösung lässt sich auch rekursiv schreiben – und umgekehrt.'],
},
] }
);
