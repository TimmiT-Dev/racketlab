/* Escape Rooms – jede Tür braucht eine korrekte, wirklich ausgeführte Lösung */
window.ROOMS = [
{
  id: 'room-listen', title: 'Der Listen-Keller', topic: 'Kapitel 6 · Symbole & Listen',
  story: 'Du bist im Kellergewölbe der Bibliothek eingeschlossen. Die Türen sind mit verketteten Kisten gesichert – nur wer Listen versteht, kommt hinaus.',
  outro: 'Die Kellertür springt auf, frische Luft – du denkst jetzt in first und rest.',
  doors: [
    { name: 'Die Kisten-Tür', story: 'Auf der Tür steht ein Ausdruck. Das Zahlenschloss öffnet sich mit seinem Wert.', q: { t: 'predict', code: `(first (rest (rest '(7 3 9 1))))` } },
    { name: 'Die verschachtelte Truhe', story: 'Eine Truhe in einer Truhe in einer Truhe … Was liegt drin?', q: { t: 'predict', code: `(first (first (rest '((a) ((b c)) d))))` } },
    { name: 'Das Kettentor', story: 'Das Tor öffnet sich nur, wenn du die Kette aus Gliedern korrekt zusammensetzt.', ex: { title: 'Kette bauen', task: `Definiere <code>kette</code> als die Liste <code>'(gold silber bronze)</code> – nur mit <code>cons</code> und <code>empty</code>.`, starter: `(define kette ...)`, tests: [['kette', "'(gold silber bronze)"]], mustUse: ['cons'], mustNot: ['list'], hints: ['Von hinten: <code>(cons \'bronze empty)</code> …'], solution: `(define kette (cons 'gold (cons 'silber (cons 'bronze empty))))` } },
    { name: 'Der Wächter', story: 'Der Wächter murmelt: „Der Fehler versteckt sich in einer Zeile. Finde ihn, oder bleib für immer hier."', q: { t: 'bug', q: 'Der Code soll das zweite Element liefern. Welche Zeile ist falsch?', code: `(define zweites\n  (lambda [l]\n    (rest (first l))))\n(zweites '(a b c))`, a: 2, why: 'Erst rest, dann first: <code>(first (rest l))</code>. <code>(first l)</code> ist ein Symbol – davon gibt es keinen rest.' } },
  ],
},
{
  id: 'room-rekursion', title: 'Der Rekursions-Turm', topic: 'Kapitel 7 · Rekursion',
  story: 'Du wachst ganz oben in einem Turm auf. Jedes Stockwerk sieht genauso aus wie das darüber – nur kleiner. Um hinauszukommen, musst du bis zum Basisfall hinab und mit dem Ergebnis zurück.',
  outro: 'Du hast den Basisfall gefunden und bist mit dem Ergebnis wieder aufgestiegen. Draußen!',
  doors: [
    { name: 'Stockwerk 4: das Rechenschloss', story: 'Auf dem Schloss: eine rekursive Funktion und ein Aufruf.', q: { t: 'predict', code: `(define f\n  (lambda [n]\n    (cond\n      [(= n 0) 1]\n      [else (* 2 (f (- n 1)))])))\n(f 5)` } },
    { name: 'Stockwerk 3: die Reihenfolge', story: 'Ordne die Steinplatten, dann gleitet die Tür auf.', q: { t: 'order', q: 'Kurzauswertung von <code>(laenge \'(a b))</code> mit <code>(+ 1 (laenge (rest l)))</code>:', lines: ["(laenge '(a b))", "(+ 1 (laenge '(b)))", "(+ 1 (+ 1 (laenge '())))", '(+ 1 (+ 1 0))', '(+ 1 1)', '2'] } },
    { name: 'Stockwerk 2: der Zähler', story: 'Ein Mechanismus zählt Symbole. Baue ihn.', ex: { title: 'zaehle', task: `Schreibe rekursiv <code>zaehle</code>: Wie oft kommt das Symbol s in der Liste l vor? <code>(zaehle 'a '(a b a c a))</code> → 3`, starter: `(define zaehle\n  (lambda [s l]\n    ...))`, tests: [["(zaehle 'a '(a b a c a))", '3'], ["(zaehle 'x '(a b))", '0'], ["(zaehle 'x empty)", '0']], hints: ['Drei Fälle: leer → 0; erstes ist s → 1 + Rest; sonst nur Rest.'], solution: `(define zaehle\n  (lambda [s l]\n    (cond\n      [(empty? l) 0]\n      [(equal? (first l) s) (+ 1 (zaehle s (rest l)))]\n      [else (zaehle s (rest l))])))` } },
    { name: 'Erdgeschoss: das Haupttor', story: 'Das letzte Tor verlangt eine Funktion, die Listen verändert.', ex: { title: 'nur-positive', task: `Schreibe rekursiv (ohne filter) <code>nur-positive</code>, die aus einer Zahlenliste alle Zahlen > 0 behält.`, starter: ``, tests: [["(nur-positive '(3 -1 0 5 -7))", "'(3 5)"], ['(nur-positive empty)', 'empty']], mustNot: ['filter'], hints: ['Wie oddelements, mit <code>(> (first l) 0)</code>.'], solution: `(define nur-positive\n  (lambda [l]\n    (cond\n      [(empty? l) empty]\n      [(> (first l) 0) (cons (first l) (nur-positive (rest l)))]\n      [else (nur-positive (rest l))])))` } },
  ],
},
{
  id: 'room-hof', title: 'Das Labor der höheren Ordnung', topic: 'Kapitel 10 · map, filter, foldr',
  story: 'Ein verlassenes Labor. Die Türen werden von Maschinen gesteuert, die Funktionen als Eingabe verlangen. Wähle die richtige Maschine – map, filter oder foldr.',
  outro: 'Die letzte Maschine faltet die Tür zu einem einzigen Wert zusammen: „offen".',
  doors: [
    { name: 'Die Siebmaschine', story: 'Die Maschine zeigt: <code>(filter ? \'(1 2 3 4 5 6))</code> soll <code>\'(2 4 6)</code> ergeben.', q: { t: 'mc', q: 'Welche Funktion gehört an die Stelle von <code>?</code>', o: ['<code>even?</code>', '<code>odd?</code>', '<code>(lambda [x] (* x 2))</code>', '<code>add1</code>'], a: 0 } },
    { name: 'Die Faltmaschine', story: 'Was kommt aus der Maschine heraus?', q: { t: 'predict', code: `(foldr (lambda [x akku] (+ akku 1)) 0 '(a b c d))` } },
    { name: 'Die Umwandlungsmaschine', story: 'Programmiere die Maschine.', ex: { title: 'Preise in Euro', task: `Preise sind in Cent gespeichert. Schreibe mit <code>map</code> die Funktion <code>in-euro</code>, die eine Liste von Cent-Beträgen in Euro umrechnet: <code>(in-euro '(150 99))</code> → <code>'(1.5 0.99)</code>.`, starter: ``, tests: [["(in-euro '(150 99))", "'(1.5 0.99)"], ['(in-euro empty)', 'empty']], mustUse: ['map'], hints: ['<code>(map (lambda [c] (/ c 100)) l)</code>'], solution: `(define in-euro\n  (lambda [l]\n    (map (lambda [c] (/ c 100)) l)))` } },
    { name: 'Der Ausgang', story: 'Alle drei Maschinen auf einmal.', ex: { title: 'Gesamtpreis der teuren Produkte', task: `Mit <code>(define-struct produkt [name preis])</code>: Schreibe <code>summe-teure</code>, die die Summe der Preise aller Produkte mit Preis > 100 liefert – mit filter, map und foldr.`, starter: `(define-struct produkt [name preis])\n`, tests: [["(summe-teure (list (make-produkt 'a 50) (make-produkt 'b 150) (make-produkt 'c 200)))", '350'], ['(summe-teure empty)', '0']], mustUse: ['filter', 'map', 'foldr'], hints: ['Innen filter, dann map produkt-preis, außen foldr + 0.'], solution: `(define-struct produkt [name preis])\n(define summe-teure\n  (lambda [lvp]\n    (foldr + 0 (map produkt-preis\n                    (filter (lambda [p] (> (produkt-preis p) 100)) lvp)))))` } },
  ],
},
];
