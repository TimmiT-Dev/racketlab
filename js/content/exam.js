/* Klausur: Analyse der Klausureinsicht + rekonstruierte Probeklausur (90 Punkte / 90 Minuten) */
window.EXAM = {
  /* ---------- Analyse der beiden Fotos ---------- */
  analysis: [
    { topic: 'filter: Wirkungsweise, Vertrag, rekursive Implementierung', note: '„Wirkungsweise: filter angeben – Vertrag dafür formulieren – rekursive Implementierung filter Funktion"', recon: 'Aufgabe mit drei Teilen: (a) Wirkungsweise von filter in eigenen Worten, (b) Vertrag <code>(X -> boolean) (list-of X) -> (list-of X)</code>, (c) filter selbst rekursiv definieren.', src: 'n', lesson: 'k10l2' },
    { topic: 'Wahr/Falsch: Akkumulator', note: '„Funkt mit akku müssen in Basisfällen keine verzögerten funkt. ausgewertet werden → Richtig"', recon: 'Aussage: Bei Funktionen mit akkumulierendem Parameter müssen im Basisfall keine verzögerten Operationen ausgewertet werden. Deine Antwort „richtig" stimmt mit Folie 10 überein.', src: 'n', lesson: 'k9l1' },
    { topic: 'Wahr/Falsch: gemischte Daten', note: '„Gemischte Daten = Liste m. Elementen versch. Typs → falsch"', recon: 'Deine Antwort „falsch" ist korrekt: Gemischte Daten bedeutet, dass ein Wert eine von mehreren Varianten ist (Folie 07).', src: 'n', lesson: 'k5l3' },
    { topic: 'Wahr/Falsch: Pseudofunktionen', note: '„Pseudo f. liefern keinen Wert/besonderen … → falsch" (Ende der Zeile nicht vollständig lesbar)', recon: 'Der genaue Wortlaut ist unklar. Lautete die Aussage „Pseudofunktionen liefern keinen Wert", ist <b>falsch</b> richtig (lambda und cond liefern Werte). Lautete sie wie Folie 09 „… haben besondere Auswertungsregeln und/oder liefern keinen Wert", wäre <b>wahr</b> richtig. Lerne beide Formulierungen!', src: 'i', lesson: 'k3l2' },
    { topic: 'Wert und Typ angeben', note: '„Wert u. Typ d. Ergebnisses angeben: ‚Zahl‘, ‚Symbol‘, ‚Liste‘, … primitive Funktionen oder nicht?" + <code>(let [(+ -) (/ *)] (+ (/ 2 5) 1))</code>', recon: 'Wie 2017, Aufgabe 2: Für mehrere Ausdrücke Wert und Typ angeben, eingebaute Funktionen als „primitive Funktion". Der notierte Ausdruck ergibt <b>9</b> (Zahl), weil + als Subtraktion und / als Multiplikation gebunden wird.', src: 'n', lesson: 'k3l2' },
    { topic: 'Auswertung (Ersetzungsmodell)', note: '„Auswertung" (ohne weiteren Inhalt)', recon: 'Vermutlich wie in allen Altklausuren: Einen Funktionsaufruf mit cond Schritt für Schritt nach dem Ersetzungsmodell auswerten. Der konkrete Ausdruck ist nicht notiert.', src: 'i', lesson: 'k3l1' },
    { topic: 'mph → km/h mit Konstante, dann Liste', note: '„Funktion mph→kmh umrechnen, Faktor als Konstante. Danach Liste von Geschwindigkeiten Meilen/h in km/h umrechnen."', recon: 'Teil 1: Konstantendefinition (Regel 5) und Umrechnungsfunktion. Teil 2: Liste umrechnen – sehr wahrscheinlich mit <code>map</code> (Funktion höherer Ordnung), alternativ rekursiv.', src: 'n', lesson: 'k10l3' },
    { topic: 'Struktur Person + filter', note: '„Datenstruktur definieren: Person, Name u. Alter, und danach Funkt. höherer Ordnung: auf eine Liste von Personen eine neue Liste erstellen mit alle über gleich Achtzehn"', recon: '<code>(define-struct person [name alter])</code> mit Datendefinition, dann mit <code>filter</code> alle Personen mit Alter ≥ 18.', src: 'n', lesson: 'k10l2' },
    { topic: 'Kaffeeliebhaber', note: '„es gibt ne Liste mit Kaffeeliebhabern, gebe neue Liste mit Funkt. höherer Ordnung die boolschen Wert: Liebhaber true/false liefert."', recon: 'Unklar, ob (a) für jede Person der Wahrheitswert geliefert werden soll (<code>map</code>) oder (b) nur die Liebhaber (<code>filter</code> mit dem booleschen Feld als Prädikat). Wir üben beide Varianten.', src: 'i', lesson: 'k10l6' },
    { topic: 'Minimum natürlich rekursiv', note: '„nat. rekursiv funk. Minimum, die die kleinste Zahl aus Liste ermittelt. Ohne min max vordefiniert."', recon: 'Natürlich rekursive Funktion über eine nicht-leere Liste, ohne <code>min</code>/<code>max</code>.', src: 'n', lesson: 'k7l5' },
    { topic: 'Minimum mit Akkumulator', note: '„Nun mit akkumulierenden Parameter + Akkuinvariante"', recon: 'Dieselbe Funktion mit lokaler Hilfsfunktion und akkumulierendem Parameter; die Akkumulatorinvariante muss formuliert werden.', src: 'n', lesson: 'k9l2' },
    { topic: 'Korrektheitsbeweis', note: '„f(n) … Σ<sub>i=1</sub> … i² → Beweise Racket-Funk" (Formel nur teilweise lesbar)', recon: 'Beweis durch rekursive Induktion, dass eine rekursive Racket-Funktion die Summe der Quadrate Σ i² = n(n+1)(2n+1)/6 berechnet – sehr ähnlich zu 2017, Aufgabe 6. Exponent und Grenzen sind aus der Skizze erschlossen.', src: 'i', lesson: 'k8l2' },
  ],
  sources: 'Klausureinsicht (2 Fotos), Vorlesungsfolien EidP01–11, „Beispiele für Klausuraufgaben" mit Lösungen (Q1/2018), Klausur 13.03.2017 (Brauer/Jasser/Sauer), Protokoll Freiversuch 2021 (90 Punkte), handschriftliche Probeklausur-Mitschrift (schwer lesbar; enthält erkennbar die Beispielaufgaben: Auswertung von f, quadsum/oddelements, cross/shuffle, Konten).',
  format: 'Altklausuren 2017 und 2021 hatten jeweils <b>90 Punkte</b>; daher ist die Probeklausur auf 90 Punkte und 90 Minuten (1 Punkt ≈ 1 Minute) ausgelegt. Die Punktverteilung ist eine Schätzung.',

  /* ---------- Probeklausur ---------- */
  tasks: [
    { no: 1, title: 'Grundbegriffe – wahr oder falsch?', pts: 8, src: 'n', lesson: 'k3l2', intro: 'Jede richtige Antwort 1 Punkt, falsche oder fehlende 0 Punkte.',
      parts: [{ type: 'tf', items: [
        ['Bei Funktionen mit akkumulierendem Parameter müssen in Basisfällen keine verzögerten Operationen mehr ausgewertet werden.', true, 'Im Basisfall wird nur der Akku zurückgegeben (Folie 10).'],
        ['Gemischte Daten sind Listen mit Elementen verschiedenen Typs.', false, 'Gemischte Daten: ein Wert ist eine von mehreren Varianten (Folie 07).'],
        ['Pseudofunktionen liefern grundsätzlich keinen Wert.', false, 'lambda liefert eine Funktion, cond den Wert einer Antwort. Laut Folie: besondere Auswertungsregeln und/oder kein Wert.'],
        ['Pseudofunktionen heißen so, weil ihre Syntax der von Funktionen entspricht, aber nicht ihre Semantik.', true, ''],
        ['Die Semantik einer Programmiersprache bestimmt, welche Intention ein Programmierer mit einem Programm verfolgt.', false, 'Das ist die Pragmatik.'],
        ['Zu den Atomen in Racket gehören Zahlen, Symbole und Listen.', false, 'Listen sind keine Atome.'],
        ['Rekursive Aufrufe einer Funktion stehen in der Regel innerhalb einer Fallunterscheidung.', true, ''],
        ['Eine Funktion höherer Ordnung bekommt eine Funktion als Argument übergeben oder liefert eine als Ergebnis.', true, 'Typ 1 bzw. Typ 2.'],
      ] }] },
    { no: 2, title: 'Wert und Typ', pts: 12, src: 'n', lesson: 'k3l2', intro: 'Geben Sie Wert und Typ des Ergebnisses an, das sich aus der Auswertung des jeweils letzten Ausdrucks ergibt. Typen: „Zahl", „Symbol", „Liste", „Boolean"; Funktionen: Wert „Funktion" bzw. „primitive Funktion", als Typ den Vertrag. Alle Ausdrücke sind fehlerfrei auswertbar. Je Teil 3 Punkte (Wert 2, Typ 1).',
      parts: [{ type: 'valtype', items: [
        { code: `(let [(+ -) (/ *)]\n  (+ (/ 2 5) 1))`, types: ['zahl', 'number', 'integer', 'natürliche zahl'], tshow: 'Zahl' },
        { code: `((lambda [x]\n   (lambda [y]\n     (cons (* x x) y)))\n 5)`, types: ['(list-of number) -> (list-of number)', '(list-of number) → (list-of number)', 'liste -> liste', 'liste → liste', 'list-of number -> list-of number', '(list-of any) -> (list-of any)'], tshow: '(list-of number) -> (list-of number)', fun: true },
        { code: `(define f\n  (lambda [x]\n    (let [(y 24)]\n      (/ y x))))\n(filter odd? (map f '(8 12 24)))`, types: ['liste', 'list', '(list-of number)', 'list-of number', 'liste von zahlen'], tshow: 'Liste (von Zahlen)' },
        { code: `(let [(op max)]\n  op)`, types: ['(number number -> number)', '(number ... -> number)', 'number number -> number', 'zahl zahl -> zahl', '(zahl zahl -> zahl)', 'zahl ... -> zahl', 'number ... -> number', 'funktion'], tshow: '(number number -> number)', prim: true },
      ] }] },
    { no: 3, title: 'Auswertung nach dem Ersetzungsmodell', pts: 8, src: 'i', lesson: 'k3l1', intro: 'Gegeben sei:<pre class="code">;; f: number number -> number\n(define f\n  (lambda [x y]\n    (cond\n      [(< x y) (- y x)]\n      [(= x y) (* x y)]\n      [else (- x y)])))</pre>Werten Sie <code>(f 9 (+ 1 4))</code> durch Anwendung des Ersetzungsmodells und der Auswertungsregeln für cond Schritt für Schritt aus.',
      parts: [{ type: 'free', pts: 8, ph: '(f 9 (+ 1 4))\n= (f 9 5)\n= ...', rubric: 'Punkte: Argument auswerten (1), Name → lambda (1), Parameter ersetzen (2), cond-Fragen einzeln mit Streichen (3), Endergebnis 4 (1).', stepCode: `(define f\n  (lambda [x y]\n    (cond\n      [(< x y) (- y x)]\n      [(= x y) (* x y)]\n      [else (- x y)])))\n(f 9 (+ 1 4))` }] },
    { no: 4, title: 'Geschwindigkeiten umrechnen', pts: 10, src: 'n', lesson: 'k10l3', intro: '1 Meile entspricht 1.609344 km.',
      parts: [
        { type: 'code', pts: 5, id: 'x4a', task: '(a) Schreiben Sie unter Anwendung der Regeln (Zweckbestimmung, Vertrag, Tests) eine Funktion <code>mph->kmh</code>, die eine Geschwindigkeit in Meilen pro Stunde in km/h umrechnet. Legen Sie den Umrechnungsfaktor als Konstante <code>km-pro-meile</code> an.', starter: '', tests: [['km-pro-meile', '1.609344'], ['(mph->kmh 0)', '0'], ['(mph->kmh 100)', '160.9344'], ['(mph->kmh 25)', '40.2336']], mustUse: ['check-expect'], solution: `;; rechnet eine Geschwindigkeit in Meilen pro Stunde in km/h um\n;; mph->kmh: number -> number\n(define km-pro-meile 1.609344)\n(check-expect (mph->kmh 0) 0)\n(check-expect (mph->kmh 100) 160.9344)\n(define mph->kmh\n  (lambda [mph]\n    (* mph km-pro-meile)))` },
        { type: 'code', pts: 5, id: 'x4b', task: '(b) Schreiben Sie mit einer geeigneten Funktion höherer Ordnung eine Funktion <code>alle-in-kmh</code>, die eine Liste von Geschwindigkeiten in mph in eine Liste in km/h umrechnet. Geben Sie den Vertrag an. (Sie dürfen <code>mph->kmh</code> aus (a) benutzen – schreiben Sie es dafür mit in Ihr Programm.)', starter: '', tests: [["(alle-in-kmh '(0 100 25))", "'(0 160.9344 40.2336)"], ['(alle-in-kmh empty)', 'empty']], mustUse: ['map'], solution: `(define km-pro-meile 1.609344)\n(define mph->kmh\n  (lambda [mph]\n    (* mph km-pro-meile)))\n;; rechnet eine Liste von Geschwindigkeiten von mph in km/h um\n;; alle-in-kmh: (list-of number) -> (list-of number)\n(define alle-in-kmh\n  (lambda [lvg]\n    (map mph->kmh lvg)))` },
      ] },
    { no: 5, title: 'Personen und Kaffeeliebhaber', pts: 12, src: 'n', lesson: 'k10l6', intro: 'Für diese Aufgabe müssen Sie keine Tests angeben.',
      parts: [
        { type: 'code', pts: 6, id: 'x5a', task: '(a) Definieren Sie nach Regel 7 eine Datenstruktur <code>person</code> mit Name (Symbol), Alter (Zahl) und dem Merkmal <code>kaffeeliebhaber</code> (Wahrheitswert). Schreiben Sie dann mit einer Funktion höherer Ordnung eine Funktion <code>volljaehrige</code>, die aus einer Liste von Personen eine neue Liste mit allen Personen mit Alter ≥ 18 erstellt.', starter: '', tests: [["(person-alter (make-person 'ana 20 #true))", '20'], ["(volljaehrige (list (make-person 'ana 17 #true) (make-person 'ben 18 #false) (make-person 'cem 44 #true)))", "(list (make-person 'ben 18 #false) (make-person 'cem 44 #true))"], ['(volljaehrige empty)', 'empty']], mustUse: ['filter'], solution: `;; Eine Person ist ein Wert\n;; (make-person name alter kaffeeliebhaber)\n;; wobei name ein Symbol, alter eine Zahl und\n;; kaffeeliebhaber ein Wahrheitswert ist\n(define-struct person [name alter kaffeeliebhaber])\n\n;; liefert alle Personen, die mindestens 18 Jahre alt sind\n;; volljaehrige: (list-of person) -> (list-of person)\n(define volljaehrige\n  (lambda [lvp]\n    (filter (lambda [p] (>= (person-alter p) 18)) lvp)))` },
        { type: 'code', pts: 6, id: 'x5b', task: '(b) Schreiben Sie mit einer Funktion höherer Ordnung eine Funktion <code>liebhaber-werte</code>, die zu einer Liste von Personen die Liste der Wahrheitswerte „ist Kaffeeliebhaber" liefert. (Struktur aus (a) mit ins Programm schreiben.)', starter: '', tests: [["(liebhaber-werte (list (make-person 'ana 17 #true) (make-person 'ben 18 #false)))", '(list #true #false)'], ['(liebhaber-werte empty)', 'empty']], mustUse: ['map'], solution: `(define-struct person [name alter kaffeeliebhaber])\n;; liebhaber-werte: (list-of person) -> (list-of boolean)\n(define liebhaber-werte\n  (lambda [lvp]\n    (map person-kaffeeliebhaber lvp)))\n;; Variante "nur die Liebhaber":\n;; (filter person-kaffeeliebhaber lvp)` },
      ] },
    { no: 6, title: 'Die Funktion filter', pts: 12, src: 'n', lesson: 'k10l2', intro: '',
      parts: [
        { type: 'free', pts: 3, task: '(a) Erläutern Sie in ein bis zwei Sätzen die Wirkungsweise der Funktion höherer Ordnung <code>filter</code>.', ph: 'filter …', solution: '<code>filter</code> bekommt ein Prädikat und eine Liste. Es wendet das Prädikat auf jedes Element der Liste an und liefert eine neue Liste, die genau die Elemente enthält, für die das Prädikat <code>#true</code> liefert (in der ursprünglichen Reihenfolge).', rubric: 'Prädikat + Liste als Argumente (1), auf jedes Element angewendet (1), Ergebnis = Liste der Elemente mit #true (1). Achtung: Im Freiversuch 2021 gab es für „man kann Listen nach einer Bedingung abfragen" nur 1 von 2 Punkten (ungenau).' },
        { type: 'free', pts: 3, task: '(b) Formulieren Sie den Vertrag von <code>filter</code> (allgemein, mit Typparameter).', ph: 'filter: …', solution: '<code>;; filter: (X -> boolean) (list-of X) -> (list-of X)</code>', rubric: 'Prädikattyp (X -> boolean) (1), Liste (list-of X) (1), Ergebnis (list-of X) (1).' },
        { type: 'code', pts: 6, id: 'x6c', task: '(c) Implementieren Sie die Funktion rekursiv unter dem Namen <code>mein-filter</code> (ohne das eingebaute filter).', starter: '(define mein-filter\n  (lambda [praedikat? liste]\n    ...))', tests: [["(mein-filter odd? '(3 4 5 6))", "'(3 5)"], ["(mein-filter (lambda [x] (< x 5)) '(3 4 5 6))", "'(3 4)"], ['(mein-filter odd? empty)', 'empty'], ["(mein-filter symbol? (list 1 'a 'b 2))", "'(a b)"]], mustNot: ['filter', 'foldr', 'foldl'], solution: `(define mein-filter\n  (lambda [praedikat? liste]\n    (cond\n      [(empty? liste) empty]\n      [(praedikat? (first liste))\n       (cons (first liste) (mein-filter praedikat? (rest liste)))]\n      [else (mein-filter praedikat? (rest liste))])))` },
      ] },
    { no: 7, title: 'Minimum', pts: 14, src: 'n', lesson: 'k9l2', intro: 'Die Funktionen <code>min</code>, <code>max</code> und <code>sort</code> dürfen nicht benutzt werden. Die Listen sind nicht leer.',
      parts: [
        { type: 'code', pts: 6, id: 'x7a', task: '(a) Entwickeln Sie unter Anwendung der Regeln eine <b>natürlich rekursive</b> Funktion <code>minimum</code>, die die kleinste Zahl einer Liste von Zahlen ermittelt.', starter: '', tests: [['(minimum (list 4))', '4'], ["(minimum '(3 1 5 -2 5 7 4))", '-2'], ["(minimum '(9 8 7))", '7'], ["(minimum '(1 2 3))", '1']], mustNot: ['min', 'max', 'sort', 'argmin', 'quicksort'], solution: `;; liefert die kleinste Zahl einer nicht-leeren Liste\n;; minimum: (list-of number) -> number\n(check-expect (minimum '(4)) 4)\n(check-expect (minimum '(3 1 5 -2)) -2)\n(define minimum\n  (lambda [lvz]\n    (cond\n      [(empty? (rest lvz)) (first lvz)]\n      [else\n       (let [(rest-min (minimum (rest lvz)))]\n         (cond\n           [(< (first lvz) rest-min) (first lvz)]\n           [else rest-min]))])))` },
        { type: 'code', pts: 6, id: 'x7b', task: '(b) Schreiben Sie <code>minimum-akku</code> mit einer lokalen Hilfsfunktion mit akkumulierendem Parameter.', starter: '', tests: [['(minimum-akku (list 4))', '4'], ["(minimum-akku '(3 1 5 -2 5 7 4))", '-2'], ["(minimum-akku '(9 8 7))", '7']], mustNot: ['min', 'max', 'sort', 'argmin', 'quicksort'], mustUse: ['akku'], solution: `(define minimum-akku\n  (lambda [lvz]\n    (letrec\n      [(;; akku ist die kleinste Zahl unter den Elementen\n        ;; von lvz, die denen von listX vorangehen\n        hilf\n        (lambda [listX akku]\n          (cond\n            [(empty? listX) akku]\n            [(< (first listX) akku) (hilf (rest listX) (first listX))]\n            [else (hilf (rest listX) akku)])))]\n      (hilf (rest lvz) (first lvz)))))` },
        { type: 'free', pts: 2, task: '(c) Formulieren Sie die Akkumulatorinvariante Ihrer Hilfsfunktion.', ph: 'akku ist …', solution: '„<code>akku</code> ist die kleinste Zahl unter denjenigen Elementen von <code>lvz</code>, die denen von <code>listX</code> vorangehen." (Sie gilt vor und nach jedem rekursiven Aufruf; daraus folgen Startwert <code>(first lvz)</code> und Basisfall <code>akku</code>.)', rubric: 'Bezug auf lvz, listX und akku (1), präzise Aussage „Minimum der bereits verarbeiteten Elemente" (1).' },
      ] },
    { no: 8, title: 'Korrektheitsbeweis', pts: 14, src: 'i', lesson: 'k8l2', intro: 'Gegeben sei:<pre class="code">(define f\n  (lambda [n]\n    (cond\n      [(= n 0) 0]\n      [else (+ (* n n) (f (- n 1)))])))</pre>Beweisen Sie mittels rekursiver Induktion, dass der Aufruf <code>(f n)</code> für jede natürliche Zahl n ≥ 0 den Wert Σ<sub>i=1</sub><sup>n</sup> i² = n(n+1)(2n+1)/6 liefert.',
      parts: [{ type: 'free', pts: 14, ph: 'Behauptung: …\nVerankerung: (f 0)\n= …\nInduktionsannahme: …\nInduktionsschluss: …', rubric: 'Behauptung (1), Verankerung mit Ersetzungsmodell (4), Induktionsannahme (2), Schluss mit Ersetzungsmodell bis (f m) (4), Einsetzen der Annahme und Umformung (3).', stepCode: `(define f\n  (lambda [n]\n    (cond\n      [(= n 0) 0]\n      [else (+ (* n n) (f (- n 1)))])))\n(f 0)\n(f 3)`,
        solution: `<pre>Behauptung: Der Aufruf (f n) liefert für jede natürliche Zahl n ≥ 0
den Wert n(n+1)(2n+1)/6.

Verankerung (Rekursionstiefe 0): Der Aufruf (f 0) liefert nach dem Ersetzungsmodell
(f 0)
= ((lambda [n] (cond [(= n 0) 0] [else (+ (* n n) (f (- n 1)))])) 0)
= (cond [(= 0 0) 0] [else (+ (* 0 0) (f (- 0 1)))])
= (cond [#true 0] [else (+ (* 0 0) (f (- 0 1)))])
= 0  =  0·(0+1)·(2·0+1)/6   ✓

Induktionsannahme: Die Behauptung gilt für die Rekursionstiefe k = m,
d. h. (f m) = m(m+1)(2m+1)/6.

Induktionsschluss: Zu zeigen: (f (+ m 1)) = (m+1)(m+2)(2m+3)/6.
Sei x = (+ m 1), also x > 0:
(f x)
= ((lambda [n] (cond [(= n 0) 0] [else (+ (* n n) (f (- n 1)))])) x)
= (cond [(= x 0) 0] [else (+ (* x x) (f (- x 1)))])
= (cond [#false 0] [else (+ (* x x) (f (- x 1)))])      ; x > 0
= (cond [else (+ (* x x) (f (- x 1)))])
= (+ (* x x) (f (- x 1)))
= (+ (* (+ m 1) (+ m 1)) (f m))                          ; x = m+1
Wechsel in die mathematische Notation:
= (m+1)² + f(m)
= (m+1)² + m(m+1)(2m+1)/6                                ; Induktionsannahme
= (m+1) · [6(m+1) + m(2m+1)] / 6
= (m+1) · (2m² + 7m + 6) / 6
= (m+1)(m+2)(2m+3) / 6      ✓                            q.e.d.</pre>` }] },
  ],
};
