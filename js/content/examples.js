/* Beispielbibliothek für den Editor – nach Themen sortiert */
window.EXAMPLES = [
{ g: 'Grundlagen', t: 'Rechnen mit Präfixnotation', code: `;; Operator zuerst, dann die Operanden
(+ 1 2 3)
(* (+ 2 2) (/ (* (+ 3 5) (/ 30 10)) 2))
(/ 3 9)        ; exakter Bruch
(sqrt 2)       ; ungenaue Zahl (#i)
` },
{ g: 'Grundlagen', t: 'Ökosteuer (lambda + define)', code: `;; berechnet die Oekosteuer einer Tankfuellung (Preise in Cent)
(define oeko-steuer
  (lambda [preis-fuer-tankfuellung preis-pro-liter]
    (* (/ preis-fuer-tankfuellung preis-pro-liter) 7)))

(oeko-steuer 4500 150)
` },
{ g: 'Grundlagen', t: 'Vorstadtkino mit Hilfsfunktionen', code: `(define fixkosten 18000)
(define kosten-pro-besucher 5)

(define besucherzahl
  (lambda [kartenpreis]
    (+ 120 (* (/ 15 10) (- 500 kartenpreis)))))
(define einnahmen
  (lambda [kartenpreis]
    (* (besucherzahl kartenpreis) kartenpreis)))
(define kosten
  (lambda [kartenpreis]
    (+ fixkosten (* kosten-pro-besucher (besucherzahl kartenpreis)))))
(define profit
  (lambda [kartenpreis]
    (- (einnahmen kartenpreis) (kosten kartenpreis))))

(check-expect (profit 500) 41400)
(check-expect (profit 400) 88650)
(profit 300)
` },
{ g: 'Grundlagen', t: 'mph → km/h mit Konstante', code: `;; rechnet Meilen pro Stunde in km/h um
(define km-pro-meile 1.609344)
(define mph->kmh
  (lambda [mph]
    (* mph km-pro-meile)))

(check-expect (mph->kmh 100) 160.9344)
(mph->kmh 65)
(map mph->kmh '(30 55 70))
` },
{ g: 'Fallunterscheidungen', t: 'Preisstaffel (cond)', code: `;; Stueckpreis in Cent nach Preisstaffel
(check-expect (stueckpreis 1000) 1500)
(check-expect (stueckpreis 1001) 1250)
(check-expect (stueckpreis 10001) 975)
(define stueckpreis
  (lambda [stueckzahl]
    (cond
      [(<= stueckzahl 1000) 1500]
      [(<= stueckzahl 10000) 1250]
      [else 975])))
(stueckpreis 5000)
` },
{ g: 'Fallunterscheidungen', t: 'Auswertung f mit cond (Klausur)', code: `;; f: number number -> number
(define f
  (lambda [x y]
    (cond
      [(< x y) (- y x)]
      [(= x y) (+ x y)]
      [else (- x y)])))

;; Tipp: "Schritt für Schritt" klicken!
(+ (f 1 2) (f 2 2))
(f 12 (* 2 3))
` },
{ g: 'Strukturen', t: 'Punkte (define-struct)', code: `(define-struct point [x y])

(define add-point
  (lambda [p1 p2]
    (make-point (+ (point-x p1) (point-x p2))
                (+ (point-y p1) (point-y p2)))))
(define distance-to-0
  (lambda [p]
    (sqrt (+ (sqr (point-x p)) (sqr (point-y p))))))

(check-expect (add-point (make-point 2 3) (make-point 5 1)) (make-point 7 4))
(add-point (make-point 2 3) (make-point 5 1))
(distance-to-0 (make-point 3 4))
` },
{ g: 'Strukturen', t: 'Gemischte Daten: Figuren', code: `(define-struct rectangle [h w])
(define-struct circle [r])
;; Eine Figur ist entweder ein Rechteck oder ein Kreis
(define shape-area
  (lambda [s]
    (cond
      [(circle? s) (* (circle-r s) (circle-r s) pi)]
      [(rectangle? s) (* (rectangle-h s) (rectangle-w s))])))
(shape-area (make-rectangle 2 3))
(shape-area (make-circle 1))
` },
{ g: 'Listen', t: 'Listen bauen und zerlegen', code: `(cons 'Klara (cons 'Rosa (cons 'Karl empty)))
(list 1 2 3)
'((A) B C D)
(first '((A) B C D))
(rest '((A) B C D))
(first (rest (rest '(1 2 3 4))))
;; Tipp: Klicke bei einer Liste auf "▦ zeichnen"
` },
{ g: 'Rekursion', t: 'Fakultät rekursiv', code: `(define fakultaet
  (lambda [n]
    (cond
      [(= n 0) 1]
      [else (* n (fakultaet (- n 1)))])))
(fakultaet 5)
;; Tipp: Reiter "Aufrufe" zeigt den Aufrufstapel
` },
{ g: 'Rekursion', t: 'Fibonacci', code: `(define fib
  (lambda [n]
    (cond
      [(<= n 2) 1]
      [else (+ (fib (- n 1)) (fib (- n 2)))])))
(fib 6)
` },
{ g: 'Rekursion', t: 'Summe einer Liste', code: `;; summe: (list-of number) -> number
(check-expect (summe empty) 0)
(check-expect (summe '(1 2 3)) 6)
(define summe
  (lambda [lvz]
    (cond
      [(empty? lvz) 0]
      [else (+ (first lvz) (summe (rest lvz)))])))
(summe '(3 4 5))
` },
{ g: 'Rekursion', t: 'enthaelt-bmw?', code: `(define enthaelt-bmw?
  (lambda [lvs]
    (cond
      [(empty? lvs) #false]
      [(equal? (first lvs) 'BMW) #true]
      [else (enthaelt-bmw? (rest lvs))])))
(enthaelt-bmw? '(VW Opel BMW))
(enthaelt-bmw? '(VW Opel))
` },
{ g: 'Rekursion', t: 'oddelements & quadsum', code: `(define oddelements
  (lambda [lvz]
    (cond
      [(empty? lvz) empty]
      [(odd? (first lvz)) (cons (first lvz) (oddelements (rest lvz)))]
      [else (oddelements (rest lvz))])))
(define quadsum
  (lambda [lvz]
    (cond
      [(empty? lvz) 0]
      [else (+ (sqr (first lvz)) (quadsum (rest lvz)))])))
(oddelements '(1 2 3 7 8))
(quadsum '(1 2 3))
` },
{ g: 'Rekursion', t: 'cross & shuffle (zwei Listen)', code: `(define cross
  (lambda [los lon]
    (cond
      [(empty? los) empty]
      [else (cons (list (first los) (first lon))
                  (cross (rest los) (rest lon)))])))
(define shuffle
  (lambda [l1 l2]
    (cond
      [(and (empty? l1) (empty? l2)) empty]
      [(and (empty? l1) (cons? l2)) l2]
      [(and (cons? l1) (empty? l2)) l1]
      [else (cons (first l1) (cons (first l2) (shuffle (rest l1) (rest l2))))])))
(cross '(a b c) '(3 5 9))
(shuffle '(a b c) '(u v w x y))
` },
{ g: 'Rekursion', t: 'Minimum (ohne min)', code: `(define minimum
  (lambda [lvz]
    (cond
      [(empty? (rest lvz)) (first lvz)]
      [else (let [(m (minimum (rest lvz)))]
              (cond
                [(< (first lvz) m) (first lvz)]
                [else m]))])))
(minimum '(3 1 5 -2 5 7 4))
` },
{ g: 'Akkumulatoren', t: 'Fakultät iterativ', code: `(define factorial
  (lambda [n]
    (letrec
      [(fact-iter
         (lambda [product counter]
           (cond
             [(> counter n) product]
             [else (fact-iter (* product counter) (+ counter 1))])))]
      (fact-iter 1 1))))
(factorial 6)
;; Im Reiter "Aufrufe" siehst du: der Stapel waechst nicht!
` },
{ g: 'Akkumulatoren', t: 'rev-list mit Akkumulator', code: `(define rev-list
  (lambda [lst]
    (letrec
      [(;; akku: Elemente von lst vor listX, umgekehrt
        rev
        (lambda [listX akku]
          (cond
            [(empty? listX) akku]
            [else (rev (rest listX) (cons (first listX) akku))])))]
      (rev lst empty))))
(rev-list '(a b c d))
` },
{ g: 'Akkumulatoren', t: 'Minimum mit Akkumulator', code: `(define minimum-akku
  (lambda [lvz]
    (letrec
      [(;; akku: kleinste Zahl unter den Elementen vor listX
        hilf
        (lambda [listX akku]
          (cond
            [(empty? listX) akku]
            [(< (first listX) akku) (hilf (rest listX) (first listX))]
            [else (hilf (rest listX) akku)])))]
      (hilf (rest lvz) (first lvz)))))
(minimum-akku '(3 1 5 -2 5 7 4))
` },
{ g: 'Lokale Definitionen', t: 'sumprod mit let', code: `(define sumprod
  (lambda [lon]
    (cond
      [(empty? lon) (list 0 1)]
      [else
       (let [(sp (sumprod (rest lon)))]
         (list (+ (first lon) (first sp))
               (* (first lon) (first (rest sp)))))])))
(sumprod '(3 4 5))
` },
{ g: 'Lokale Definitionen', t: 'Wert und Typ: let mit Operatoren', code: `;; Klausurklassiker: Namen sind nur Namen!
(let [(* +)
      (+ /)]
  (* (+ 2 2) 1))

(let [(+ -) (/ *)]
  (+ (/ 2 5) 1))

((lambda [u <= v] (<= v u)) 3 > 4)
` },
{ g: 'Höhere Ordnung', t: 'map, filter, foldr', code: `(map sqr '(1 2 3 4))
(filter odd? '(1 2 3 4 5))
(foldr + 0 '(1 2 3 4))
(foldl - 0 '(1 2 3 4))
(foldr - 0 '(1 2 3 4))
(foldr + 0 (map sqr (filter odd? '(1 2 3 4 5))))
` },
{ g: 'Höhere Ordnung', t: 'filter selbst implementiert', code: `;; mein-filter: (X -> boolean) (list-of X) -> (list-of X)
(define mein-filter
  (lambda [praedikat? liste]
    (cond
      [(empty? liste) empty]
      [(praedikat? (first liste))
       (cons (first liste) (mein-filter praedikat? (rest liste)))]
      [else (mein-filter praedikat? (rest liste))])))
(mein-filter even? '(1 2 3 4 5 6))
` },
{ g: 'Höhere Ordnung', t: 'Personen über 18 (filter)', code: `(define-struct person [name alter])
(define leute (list (make-person 'Ana 17) (make-person 'Ben 18) (make-person 'Cem 42)))
(define volljaehrige
  (lambda [lvp]
    (filter (lambda [p] (>= (person-alter p) 18)) lvp)))
(volljaehrige leute)
(map person-name (volljaehrige leute))
` },
{ g: 'Höhere Ordnung', t: 'inc, dot, flip (Typ 2)', code: `(define inc (lambda [n] (lambda [z] (+ z n))))
(define dot (lambda [f g] (lambda [x] (f (g x)))))
(define flip (lambda [f] (lambda [a b c] (f c b a))))
((inc 3) 10)
(map (inc 1) '(1 2 3))
((dot sqr add1) 4)
((flip (lambda [x f y] (f x y))) 2 expt 3)
` },
{ g: 'Fehler verstehen', t: 'Typische Fehlermeldungen', err: true, code: `;; Entferne nacheinander die Semikolons und starte –
;; lies jeweils die Fehlermeldung und den Tipp!
;; (3 + 4)
;; (first empty)
;; (define f (lambda [x] (* x 2))) (f 1 2)
;; (cond [(> 1 2) 'a])
(+ 1 'zwei)
` },
];
