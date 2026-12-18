/* =====================================================================
   „Einfach erklärt" + Aufwärmaufgaben, Kapitel 6–7
   Gleicher Aufbau wie easy-1.js.
   ===================================================================== */
window.EASY = Object.assign(window.EASY || {}, {

/* ---------------- Kapitel 6 ---------------- */
k6l1: {
  easy: [
    { www: {
      was: 'Ein <b>Symbol</b> ist ein Wort mit einem Hochkomma davor: <code>\'rot</code>, <code>\'VW</code>, <code>\'ja</code>. Es steht einfach für <b>sich selbst</b>, es wird nichts ausgerechnet.',
      warum: 'Nicht alles im Leben sind Zahlen. Farben, Marken oder Antworten wie „ja/nein" will man als Wort speichern.',
      wofuer: 'Ampelfarben (<code>\'rot</code>, <code>\'gruen</code>), Automarken, Zustände wie <code>\'an</code> / <code>\'aus</code>.',
      alltag: '<b>Namensschild</b>: Auf dem Schild steht „Karl", und das ist einfach das Wort Karl. Ohne Hochkomma würde Racket dagegen in seinem Gedächtnis nach etwas suchen, das <i>Karl heißt</i>.' } },
    { bauplan: "'wort", rules: [
      'Hochkomma <code>\'</code> <b>direkt</b> vor das Wort, ohne Leerzeichen dazwischen',
      'Im Wort selbst <b>keine Leerzeichen</b>, also <code>\'Karl-Marx</code> statt <code>\'Karl Marx</code>',
      'Vergleichen mit <code>(equal? a b)</code> oder <code>(symbol=? a b)</code>',
      'Mit Symbolen kann man <b>nicht rechnen</b>, nur vergleichen',
    ] },
    { anno: `(equal? 'rot 'rot)`, parts: [['equal?', 'Frage: Sind die beiden gleich?'], ["'rot", 'Das Wort rot', 8], ["'rot)", 'Noch einmal das Wort rot. Ergebnis: <b>#true</b>', 13]] },
    { h: 'Mit und ohne Hochkomma' },
    { table: { head: ['Du schreibst', 'Racket versteht', 'Ergebnis'], rows: [
      ["<code>'apfel</code>", 'das Wort apfel', "<code>'apfel</code>"],
      ['<code>apfel</code>', 'Schau nach, was unter dem Namen apfel gespeichert ist', 'Fehler, falls nichts definiert ist'],
      ["<code>'(1 2 3)</code>", 'eine Liste, alles darin bleibt, wie es ist', '<code>(list 1 2 3)</code>'],
    ] } },
    { code: `(define farbe 'gruen)\n(equal? farbe 'gruen)\n(equal? farbe 'rot)\n(symbol? 'gruen)\n(symbol? 5)`, tt: 'Probier es aus' },
    { tip: '<b>Atom</b> heißt: unteilbar. Zahlen, Wahrheitswerte und Symbole sind Atome. Eine Liste ist <b>kein</b> Atom, denn man kann sie in Teile zerlegen.' },
  ],
  warmup: [
    { q: { t: 'predict', code: `(equal? 'rot 'rot)` } },
    { q: { t: 'predict', code: `(equal? 'rot 'gruen)` } },
    { q: { t: 'predict', code: `(symbol? 'hallo)` } },
    { q: { t: 'tf', q: 'Eine Liste ist ein Atom.', a: false, why: 'Eine Liste besteht aus Teilen und ist deshalb <b>kein</b> Atom. Atome sind Zahlen, Wahrheitswerte und Symbole.' } },
    { q: { t: 'mc', q: 'Was passiert bei <code>(equal? farbe rot)</code>, wenn nur <code>farbe</code> definiert ist?', o: ['Fehler: <code>rot</code> ist nicht definiert, das Hochkomma fehlt', '#true', '#false'], a: 0, fixed: true } },
    { ex: { title: 'Mini-Aufgabe: Ist es rot?', task: 'Schreibe <code>rot?</code>: Liefert <code>#true</code>, wenn die Farbe das Symbol <code>\'rot</code> ist, sonst <code>#false</code>.', starter: `(define rot?\n  (lambda [farbe]\n    ...))`, tests: [["(rot? 'rot)", '#true'], ["(rot? 'gruen)", '#false']], solution: `(define rot?\n  (lambda [farbe]\n    (equal? farbe 'rot)))` } },
  ],
},

k6l2: {
  easy: [
    { www: {
      was: 'Eine <b>Liste</b> ist eine Reihe von Werten, z. B. ein Einkaufszettel. Mit <code>cons</code> klebst du <b>ein</b> neues Element <b>vorne</b> an eine Liste.',
      warum: 'Oft weiß man vorher nicht, wie viele Dinge es sind: 3 Äpfel oder 300 Preise. Eine Liste kann beliebig lang werden.',
      wofuer: 'Einkaufslisten, Noten, Preise, Namen, also alles, wovon es „mehrere" gibt.',
      alltag: '<b>Einkaufszettel von unten nach oben schreiben</b>: Du startest mit einem leeren Zettel (<code>empty</code>). Mit jedem <code>cons</code> schreibst du eine neue Zeile <b>oben</b> drauf.' } },
    { h: 'Dein Listen-Werkzeugkasten' },
    { table: { head: ['Werkzeug', 'Was es macht', 'Beispiel'], rows: [
      ['<code>empty</code>', 'die <b>leere Liste</b>, also das Ende jeder Liste', '<code>empty</code>'],
      ['<code>cons</code>', '<b>klebt</b> ein Element vorne an eine Liste', "<code>(cons 'Apfel empty)</code>"],
      ['<code>list</code>', 'Abkürzung: viele cons auf einmal', "<code>(list 'Apfel 'Banane)</code>"],
    ] } },
    { bauplan: '(cons NEUES-ELEMENT ALTE-LISTE)', rules: [
      'Genau <b>zwei</b> Dinge rein: links ein Element, rechts eine Liste',
      'Das Element kommt immer <b>vorne</b> dazu',
      'Das zweite Ding muss eine <b>Liste</b> sein (notfalls <code>empty</code>)',
      'Die alte Liste wird nicht verändert, es entsteht eine <b>neue</b>',
    ] },
    { anno: `(cons 'Apfel (cons 'Banane empty))`, parts: [['empty', 'Start: leerer Zettel'], ["(cons 'Banane empty)", 'Banane draufschreiben → <code>(list \'Banane)</code>'], ["(cons 'Apfel", 'Apfel oben drüber → <code>(list \'Apfel \'Banane)</code>']] },
    { tip: 'Lies verschachtelte <code>cons</code> <b>von innen nach außen</b>: Das innerste Element landet ganz hinten, das äußerste ganz vorne.' },
    { code: `(cons 'Apfel (cons 'Banane empty))`, box: true, tt: 'Als Kästchen zeichnen' },
    { h: 'Schritt für Schritt aufbauen' },
    { code: `(define zettel0 empty)\n(define zettel1 (cons 'Milch zettel0))\n(define zettel2 (cons 'Brot zettel1))\nzettel1\nzettel2`, tt: 'Jedes cons macht die Liste um 1 länger' },
    { code: `(equal? (cons 1 (cons 2 (cons 3 empty)))\n        (list 1 2 3))`, tt: 'list ist nur eine Abkürzung' },
  ],
  warmup: [
    { q: { t: 'predict', code: `(cons 'Apfel empty)` } },
    { q: { t: 'predict', code: `(cons 1 (cons 2 empty))` } },
    { q: { t: 'predict', code: `(cons 0 (list 1 2))` } },
    { q: { t: 'mc', q: 'Wo landet das neue Element bei <code>cons</code>?', o: ['Vorne, also als erstes Element', 'Hinten, also als letztes Element', 'In der Mitte'], a: 0, fixed: true } },
    { q: { t: 'predict', code: `(length (cons 'a (list 'b 'c)))` } },
    { q: { t: 'mc', q: 'Welche Liste entsteht durch <code>(cons 3 (cons 2 (cons 1 empty)))</code>?', o: ['<code>(list 3 2 1)</code>', '<code>(list 1 2 3)</code>', '<code>(list 3)</code>'], a: 0, fixed: true } },
    { ex: { title: 'Mini-Aufgabe: Einkaufszettel', task: 'Baue nur mit <code>cons</code> und <code>empty</code> die Liste <code>(list \'Apfel \'Banane)</code>.', starter: '', tests: [['__last', "(list 'Apfel 'Banane)"]], mustUse: ['cons', 'empty'], mustNot: ['list'], solution: `(cons 'Apfel (cons 'Banane empty))` } },
    { ex: { title: 'Mini-Aufgabe: Eins vorne dran', task: 'Hänge die Zahl <code>0</code> vorne an die Liste <code>meine-zahlen</code>.', starter: `(define meine-zahlen (list 1 2 3))\n`, tests: [['__last', '(list 0 1 2 3)']], mustUse: ['cons'], solution: `(define meine-zahlen (list 1 2 3))\n(cons 0 meine-zahlen)` } },
  ],
},

k6l3: {
  easy: [
    { www: {
      was: '<code>first</code> holt das <b>erste</b> Element aus einer Liste. <code>rest</code> gibt dir <b>den ganzen Rest</b> (ohne das erste). <code>empty?</code> fragt: Ist die Liste leer?',
      warum: 'Mit <code>cons</code> baust du Listen zusammen, und mit <code>first</code>/<code>rest</code> nimmst du sie wieder auseinander.',
      wofuer: 'Um an einzelne Elemente zu kommen und um später eine Liste Stück für Stück abzuarbeiten (Rekursion).',
      alltag: '<b>Einkaufszettel</b>: <code>first</code> = die oberste Zeile lesen. <code>rest</code> = die oberste Zeile abreißen, übrig bleibt der restliche Zettel. <code>empty?</code> = Ist der Zettel leer?' } },
    { table: { head: ['Werkzeug', 'Frage dahinter', 'bei <code>(list 7 8 9)</code>'], rows: [
      ['<code>first</code>', 'Was steht ganz vorne?', '<code>7</code> (ein Element)'],
      ['<code>rest</code>', 'Was bleibt ohne das Erste?', '<code>(list 8 9)</code> (immer eine <b>Liste</b>)'],
      ['<code>empty?</code>', 'Ist die Liste leer?', '<code>#false</code>'],
    ] } },
    { bauplan: '(first LISTE)\n(rest LISTE)\n(empty? LISTE)', rules: [
      '<code>first</code> liefert ein <b>Element</b>, <code>rest</code> liefert eine <b>Liste</b>',
      'Bei der leeren Liste gibt es <b>kein</b> first und <b>kein</b> rest, das gibt einen Fehler',
      'Deshalb vorher mit <code>empty?</code> prüfen',
      'Zweites Element? Erst den Rest nehmen, dann davon das Erste: <code>(first (rest l))</code>',
    ] },
    { anno: `(first (rest (list 7 8 9)))`, parts: [['(list 7 8 9)', 'Unsere Liste'], ['(rest', 'Ohne die 7: <code>(list 8 9)</code>'], ['(first', 'Davon das Erste: <b>8</b>']] },
    { tip: 'Merksatz: <code>(first (cons a l))</code> ist <code>a</code>, und <code>(rest (cons a l))</code> ist <code>l</code>. first und rest machen cons wieder rückgängig.' },
    { code: `(define zettel (list 'Milch 'Brot 'Eier))\n(first zettel)\n(rest zettel)\n(first (rest zettel))\n(empty? zettel)\n(empty? empty)`, tt: 'Probier es aus' },
  ],
  warmup: [
    { q: { t: 'predict', code: `(first (list 7 8 9))` } },
    { q: { t: 'predict', code: `(rest (list 7 8 9))` } },
    { q: { t: 'predict', code: `(rest (list 5))` } },
    { q: { t: 'predict', code: `(empty? (list 1))` } },
    { q: { t: 'predict', code: `(first (rest (list 'a 'b 'c)))` } },
    { q: { t: 'mc', q: 'Was liefert <code>rest</code> immer?', o: ['Eine Liste (vielleicht leer)', 'Das letzte Element', 'Eine Zahl'], a: 0, fixed: true } },
    { ex: { title: 'Mini-Aufgabe: Das Erste', task: 'Hole mit <code>first</code> das erste Element aus <code>zettel</code>.', starter: `(define zettel (list 'Milch 'Brot 'Eier))\n`, tests: [['__last', "'Milch"]], mustUse: ['first'], solution: `(define zettel (list 'Milch 'Brot 'Eier))\n(first zettel)` } },
    { ex: { title: 'Mini-Aufgabe: Das Zweite', task: 'Hole das <b>zweite</b> Element (<code>\'Brot</code>) nur mit <code>first</code> und <code>rest</code>.', starter: `(define zettel (list 'Milch 'Brot 'Eier))\n`, tests: [['__last', "'Brot"]], mustUse: ['first', 'rest'], mustNot: ['second'], solution: `(define zettel (list 'Milch 'Brot 'Eier))\n(first (rest zettel))` } },
  ],
},

/* ---------------- Kapitel 7 ---------------- */
k7l1: {
  easy: [
    { www: {
      was: '<b>Rekursion</b> heißt: Eine Funktion ruft <b>sich selbst</b> auf, aber jedes Mal mit einer <b>kleineren</b> Aufgabe, bis die Aufgabe so klein ist, dass die Antwort sofort klar ist.',
      warum: 'Viele Probleme bestehen aus „ein Schritt + dasselbe Problem in klein". So muss man nur <b>einen</b> Schritt beschreiben.',
      wofuer: 'Fakultät, Summen, und vor allem: Listen beliebiger Länge abarbeiten.',
      alltag: '<b>Treppe hinuntergehen</b>: Bist du unten (Stufe 0)? Dann fertig. Sonst: eine Stufe runter und <b>dasselbe nochmal</b>.' } },
    { h: 'Die zwei Zutaten jeder Rekursion' },
    { table: { head: ['Teil', 'Frage', 'Beispiel Countdown'], rows: [
      ['<b>Basisfall</b> (Abbruch)', 'Wann bin ich fertig?', 'Bei 0 ist Schluss'],
      ['<b>Rekursiver Fall</b>', 'Was mache ich mit einem Schritt, und wie wird es kleiner?', 'n merken, dann mit n − 1 weiter'],
    ] } },
    { bauplan: '(define f\n  (lambda [n]\n    (cond\n      [(= n 0) BASIS-ERGEBNIS]\n      [else (... n ... (f (- n 1)))])))', rules: [
      'Zuerst den <b>Basisfall</b> schreiben, sonst läuft es ewig',
      'Im rekursiven Fall wird die Eingabe <b>kleiner</b> (z. B. <code>(- n 1)</code>)',
      'Vertraue darauf, dass <code>(f (- n 1))</code> das richtige Ergebnis für die kleinere Aufgabe liefert',
    ] },
    { anno: `(define summe-bis\n  (lambda [n]\n    (cond\n      [(= n 0) 0]\n      [else (+ n (summe-bis (- n 1)))])))`, parts: [['[(= n 0) 0]', 'Basisfall: Die Summe bis 0 ist 0.'], ['(- n 1)', 'Die Aufgabe wird kleiner.'], ['(summe-bis', 'Selbstaufruf: Rechne die Summe bis n − 1 …', 60], ['(+ n', '… und zähle n dazu.']] },
    { code: `(define summe-bis\n  (lambda [n]\n    (cond\n      [(= n 0) 0]\n      [else (+ n (summe-bis (- n 1)))])))\n\n(summe-bis 3)`, step: true, trace: true, tt: 'Beobachte die Aufrufe' },
    { tip: 'So sieht es auf Papier aus: <code>(summe-bis 3)</code> = 3 + <code>(summe-bis 2)</code> = 3 + 2 + <code>(summe-bis 1)</code> = 3 + 2 + 1 + <code>(summe-bis 0)</code> = 3 + 2 + 1 + 0 = <b>6</b>.' },
  ],
  warmup: [
    { q: { t: 'mc', q: 'Was passiert, wenn der Basisfall fehlt?', o: ['Die Funktion ruft sich endlos auf', 'Racket rechnet einfach 0', 'Nichts, das ist optional'], a: 0, fixed: true } },
    { q: { t: 'predict', code: `(define summe-bis\n  (lambda [n]\n    (cond\n      [(= n 0) 0]\n      [else (+ n (summe-bis (- n 1)))])))\n(summe-bis 4)` } },
    { q: { t: 'predict', code: `(define fak\n  (lambda [n]\n    (cond\n      [(= n 0) 1]\n      [else (* n (fak (- n 1)))])))\n(fak 3)` } },
    { q: { t: 'match', q: 'Ordne zu (bei <code>fak</code>):', pairs: [['[(= n 0) 1]', 'Basisfall'], ['(fak (- n 1))', 'Selbstaufruf mit kleinerer Zahl'], ['(* n …)', 'der eine Schritt']] } },
    { ex: { title: 'Mini-Aufgabe: Basisfall ergänzen', task: 'Ergänze den Basisfall: Die Fakultät von 0 ist 1.', starter: `(define fak\n  (lambda [n]\n    (cond\n      [(= n 0) ...]\n      [else (* n (fak (- n 1)))])))`, tests: [['(fak 0)', '1'], ['(fak 4)', '24']], solution: `(define fak\n  (lambda [n]\n    (cond\n      [(= n 0) 1]\n      [else (* n (fak (- n 1)))])))` } },
    { ex: { title: 'Mini-Aufgabe: Countdown-Zähler', task: 'Schreibe <code>anzahl-schritte</code>: Wie oft muss man von n aus 1 abziehen, bis man bei 0 ist? (Tipp: Das Ergebnis ist n, aber schreibe es <b>rekursiv</b>: Basisfall 0, sonst 1 + Rest.)', starter: `(define anzahl-schritte\n  (lambda [n]\n    (cond\n      [(= n 0) ...]\n      [else ...])))`, tests: [['(anzahl-schritte 0)', '0'], ['(anzahl-schritte 5)', '5']], mustUse: ['anzahl-schritte'], solution: `(define anzahl-schritte\n  (lambda [n]\n    (cond\n      [(= n 0) 0]\n      [else (+ 1 (anzahl-schritte (- n 1)))])))` } },
  ],
},

k7l2: {
  easy: [
    { www: {
      was: 'Eine Funktion, die eine Liste <b>Element für Element</b> abarbeitet. Sie benutzt immer dieselbe <b>Schablone</b> (Vorlage).',
      warum: 'Eine Liste kann 0, 1 oder 1000 Elemente haben. Mit der Schablone funktioniert die Funktion für jede Länge.',
      wofuer: 'Summe aller Preise, Anzahl der Elemente, „Kommt Milch auf dem Zettel vor?"',
      alltag: '<b>Einkaufszettel abarbeiten</b>: Ist der Zettel leer? Dann fertig. Sonst: oberste Zeile erledigen (<code>first</code>) und mit dem <b>restlichen Zettel</b> (<code>rest</code>) genau dasselbe machen.' } },
    { bauplan: '(define f\n  (lambda [liste]\n    (cond\n      [(empty? liste) ...]\n      [else ... (first liste)\n            ... (f (rest liste)) ...])))', rules: [
      '<b>Zwei Fälle</b>: Liste leer, oder Liste nicht leer',
      'Leer → das Ergebnis für „nichts" (bei Summe 0, bei Anzahl 0, bei „kommt vor?" <code>#false</code>)',
      'Nicht leer → etwas mit <code>(first liste)</code> machen und mit <code>(f (rest liste))</code> kombinieren',
      'Die Funktion ruft sich immer mit <code>(rest liste)</code> auf, so wird die Liste kürzer',
    ] },
    { anno: `(define summe\n  (lambda [liste]\n    (cond\n      [(empty? liste) 0]\n      [else (+ (first liste)\n               (summe (rest liste)))])))`, parts: [['[(empty? liste) 0]', 'Leerer Zettel: Summe 0.'], ['(first liste)', 'Die oberste Zahl …', 80], ['(summe (rest liste))', '… plus die Summe vom Rest.'], ['(+', 'Beides zusammenzählen.']] },
    { code: `(define summe\n  (lambda [liste]\n    (cond\n      [(empty? liste) 0]\n      [else (+ (first liste)\n               (summe (rest liste)))])))\n\n(summe (list 2 4 6))`, step: true, trace: true, tt: 'Schritt für Schritt' },
    { tip: 'Auf Papier: <code>(summe (list 2 4 6))</code> = 2 + <code>(summe (list 4 6))</code> = 2 + 4 + <code>(summe (list 6))</code> = 2 + 4 + 6 + <code>(summe empty)</code> = 2 + 4 + 6 + 0 = <b>12</b>.' },
    { h: 'Dieselbe Schablone, anderer Inhalt' },
    { table: { head: ['Funktion', 'leer → ', 'nicht leer →'], rows: [
      ['<code>summe</code>', '<code>0</code>', '<code>(+ (first l) (summe (rest l)))</code>'],
      ['<code>laenge</code>', '<code>0</code>', '<code>(+ 1 (laenge (rest l)))</code>'],
      ['<code>produkt</code>', '<code>1</code>', '<code>(* (first l) (produkt (rest l)))</code>'],
    ] } },
  ],
  warmup: [
    { q: { t: 'mc', q: 'Was ist bei <code>summe</code> das Ergebnis für die leere Liste?', o: ['0', '1', 'empty'], a: 0, fixed: true, why: 'Die Summe von „nichts" ist 0, denn 0 ändert beim Addieren nichts.' } },
    { q: { t: 'predict', code: `(define laenge\n  (lambda [l]\n    (cond\n      [(empty? l) 0]\n      [else (+ 1 (laenge (rest l)))])))\n(laenge (list 'a 'b 'c))` } },
    { q: { t: 'fill', q: 'Ergänze die Schablone:', code: `(define summe\n  (lambda [l]\n    (cond\n      [(___ l) 0]\n      [else (+ (___ l) (summe (___ l)))])))`, a: [['empty?'], ['first'], ['rest']], tests: [['(summe (list 1 2 3))', '6']] } },
    { ex: { title: 'Mini-Aufgabe: Anzahl', task: 'Schreibe <code>anzahl</code>, die zählt, wie viele Elemente eine Liste hat (ohne <code>length</code>).', starter: `(define anzahl\n  (lambda [l]\n    (cond\n      [(empty? l) ...]\n      [else ...])))`, tests: [['(anzahl empty)', '0'], ["(anzahl (list 'Milch 'Brot))", '2']], mustNot: ['length'], solution: `(define anzahl\n  (lambda [l]\n    (cond\n      [(empty? l) 0]\n      [else (+ 1 (anzahl (rest l)))])))` } },
    { ex: { title: 'Mini-Aufgabe: Produkt', task: 'Schreibe <code>produkt</code>: alle Zahlen einer Liste malnehmen. Tipp: Für die leere Liste ist das Ergebnis 1.', starter: `(define produkt\n  (lambda [l]\n    (cond\n      [(empty? l) ...]\n      [else ...])))`, tests: [['(produkt empty)', '1'], ['(produkt (list 2 3 4))', '24']], solution: `(define produkt\n  (lambda [l]\n    (cond\n      [(empty? l) 1]\n      [else (* (first l) (produkt (rest l)))])))` } },
  ],
},

k7l3: {
  easy: [
    { www: {
      was: 'Funktionen, die als Ergebnis eine <b>neue Liste</b> liefern: Entweder wird jedes Element <b>verändert</b> oder es werden nur bestimmte Elemente <b>behalten</b>.',
      warum: 'Oft will man nicht <i>eine</i> Zahl als Antwort, sondern eine bearbeitete Liste, z. B. alle Preise mit Rabatt.',
      wofuer: 'Alle Preise verdoppeln, nur die geraden Zahlen behalten, ein bestimmtes Wort entfernen.',
      alltag: '<b>Zettel abschreiben</b>: Du gehst den alten Zettel Zeile für Zeile durch und schreibst einen neuen. Jede Zeile schreibst du verändert ab, oder du lässt sie weg.' } },
    { bauplan: '(define f\n  (lambda [l]\n    (cond\n      [(empty? l) empty]\n      [else (cons (... (first l))\n                  (f (rest l)))])))', rules: [
      'Leere Liste rein → <b>leere Liste</b> raus (<code>empty</code>, nicht 0)',
      'Verändern: <code>(cons (verändert (first l)) (f (rest l)))</code>',
      'Auswählen: ein <code>cond</code>. Behalten → <code>cons</code>, weglassen → nur <code>(f (rest l))</code>',
    ] },
    { h: 'Variante 1: jedes Element verändern' },
    { anno: `(define verdopple-alle\n  (lambda [l]\n    (cond\n      [(empty? l) empty]\n      [else (cons (* 2 (first l))\n                  (verdopple-alle (rest l)))])))`, parts: [['[(empty? l) empty]', 'Leer rein, leer raus.'], ['(* 2 (first l))', 'Das erste Element verdoppeln …'], ['(cons', '… vorne ankleben …'], ['(verdopple-alle (rest l))', '… an den verdoppelten Rest.']] },
    { code: `(define verdopple-alle\n  (lambda [l]\n    (cond\n      [(empty? l) empty]\n      [else (cons (* 2 (first l))\n                  (verdopple-alle (rest l)))])))\n\n(verdopple-alle (list 1 2 3))`, step: true },
    { h: 'Variante 2: nur manche Elemente behalten' },
    { code: `(define nur-gerade\n  (lambda [l]\n    (cond\n      [(empty? l) empty]\n      [(even? (first l)) (cons (first l) (nur-gerade (rest l)))]\n      [else (nur-gerade (rest l))])))\n\n(nur-gerade (list 1 2 3 4))`, step: true },
    { tip: 'Merke: <b>Behalten</b> = <code>cons</code> drumherum. <b>Weglassen</b> = einfach mit dem Rest weitermachen, ohne cons.' },
  ],
  warmup: [
    { q: { t: 'mc', q: 'Was liefert eine Listen-Funktion wie <code>verdopple-alle</code> für die leere Liste?', o: ['<code>empty</code>', '<code>0</code>', '<code>#false</code>'], a: 0, fixed: true } },
    { q: { t: 'predict', code: `(define plus1-alle\n  (lambda [l]\n    (cond\n      [(empty? l) empty]\n      [else (cons (+ 1 (first l)) (plus1-alle (rest l)))])))\n(plus1-alle (list 1 2 3))` } },
    { q: { t: 'predict', code: `(define nur-gerade\n  (lambda [l]\n    (cond\n      [(empty? l) empty]\n      [(even? (first l)) (cons (first l) (nur-gerade (rest l)))]\n      [else (nur-gerade (rest l))])))\n(nur-gerade (list 5 6 7 8))` } },
    { ex: { title: 'Mini-Aufgabe: Alles mal 10', task: 'Schreibe <code>mal10-alle</code>: Jede Zahl der Liste wird mit 10 multipliziert.', starter: `(define mal10-alle\n  (lambda [l]\n    (cond\n      [(empty? l) empty]\n      [else (cons ... ...)])))`, tests: [['(mal10-alle empty)', 'empty'], ['(mal10-alle (list 1 2 3))', '(list 10 20 30)']], mustNot: ['map'], solution: `(define mal10-alle\n  (lambda [l]\n    (cond\n      [(empty? l) empty]\n      [else (cons (* 10 (first l)) (mal10-alle (rest l)))])))` } },
    { ex: { title: 'Mini-Aufgabe: Nur positive', task: 'Schreibe <code>nur-positive</code>: Behalte nur die Zahlen, die größer als 0 sind.', starter: `(define nur-positive\n  (lambda [l]\n    (cond\n      [(empty? l) empty]\n      [(> (first l) 0) ...]\n      [else ...])))`, tests: [['(nur-positive (list -1 2 0 5))', '(list 2 5)'], ['(nur-positive empty)', 'empty']], mustNot: ['filter'], solution: `(define nur-positive\n  (lambda [l]\n    (cond\n      [(empty? l) empty]\n      [(> (first l) 0) (cons (first l) (nur-positive (rest l)))]\n      [else (nur-positive (rest l))])))` } },
  ],
},

k7l4: {
  easy: [
    { www: {
      was: 'Funktionen, die <b>zwei Listen</b> gleichzeitig bekommen, z. B. zwei Listen aneinanderhängen oder paarweise malnehmen.',
      warum: 'Man muss sich überlegen: Muss ich <b>beide</b> Listen abarbeiten oder reicht <b>eine</b>?',
      wofuer: 'Zwei Einkaufszettel zusammenlegen, Preis × Menge berechnen, zwei sortierte Listen mischen.',
      alltag: '<b>Zwei Zettel</b>: Willst du sie nur aneinanderkleben, musst du dir nur den ersten Zettel Zeile für Zeile ansehen. Willst du Preis und Menge zeilenweise malnehmen, gehst du <b>beide gleichzeitig</b> durch.' } },
    { h: 'Die drei Fälle' },
    { table: { head: ['Fall', 'Wann?', 'Beispiel'], rows: [
      ['<b>1</b> Eine Liste wird nur „mitgenommen"', 'Nur die erste Liste wird zerlegt', '<code>anhaengen</code> (wie append)'],
      ['<b>2</b> Beide gleich lang, im Gleichschritt', 'Immer <code>first</code> von beiden, dann <code>rest</code> von beiden', 'paarweise malnehmen'],
      ['<b>3</b> Alle Kombinationen', 'Je nach Inhalt mal die eine, mal die andere zerlegen', 'zwei sortierte Listen mischen (<code>merge</code>)'],
    ] } },
    { bauplan: ';; Fall 1\n(cond\n  [(empty? l1) l2]\n  [else (cons (first l1) (f (rest l1) l2))])', rules: [
      'Ist die erste Liste leer, ist das Ergebnis einfach die zweite',
      'Sonst: erstes Element von l1 vorne dran, Rest rekursiv',
      'l2 wird <b>nie</b> zerlegt, sie wird nur durchgereicht',
    ] },
    { anno: `(define anhaengen\n  (lambda [l1 l2]\n    (cond\n      [(empty? l1) l2]\n      [else (cons (first l1)\n                  (anhaengen (rest l1) l2))])))`, parts: [['[(empty? l1) l2]', 'Erster Zettel leer? Dann bleibt nur der zweite.'], ['(cons (first l1)', 'Oberste Zeile vom ersten Zettel vorne dran …'], ['(anhaengen (rest l1) l2)', '… und den Rest vom ersten Zettel an l2 hängen.']] },
    { code: `(define anhaengen\n  (lambda [l1 l2]\n    (cond\n      [(empty? l1) l2]\n      [else (cons (first l1)\n                  (anhaengen (rest l1) l2))])))\n\n(anhaengen (list 1 2) (list 3 4))`, step: true },
    { h: 'Fall 2: Gleichschritt' },
    { code: `(define plus-paarweise\n  (lambda [l1 l2]\n    (cond\n      [(empty? l1) empty]\n      [else (cons (+ (first l1) (first l2))\n                  (plus-paarweise (rest l1) (rest l2)))])))\n\n(plus-paarweise (list 1 2 3) (list 10 20 30))` },
  ],
  warmup: [
    { q: { t: 'predict', code: `(append (list 1 2) (list 3 4))` } },
    { q: { t: 'mc', q: 'Bei <code>anhaengen</code>: Welche Liste wird Element für Element zerlegt?', o: ['Nur die erste', 'Nur die zweite', 'Beide gleichzeitig'], a: 0, fixed: true } },
    { q: { t: 'match', q: 'Welcher Fall passt?', pairs: [['Zwei Listen aneinanderhängen', 'Fall 1'], ['Preis × Menge, Zeile für Zeile', 'Fall 2'], ['Zwei sortierte Listen mischen', 'Fall 3']] } },
    { ex: { title: 'Mini-Aufgabe: Paarweise malnehmen', task: 'Schreibe <code>mal-paarweise</code> für zwei gleich lange Zahlenlisten. <code>(mal-paarweise (list 2 3) (list 4 5))</code> → <code>(list 8 15)</code>', starter: `(define mal-paarweise\n  (lambda [l1 l2]\n    (cond\n      [(empty? l1) empty]\n      [else ...])))`, tests: [['(mal-paarweise (list 2 3) (list 4 5))', '(list 8 15)'], ['(mal-paarweise empty empty)', 'empty']], solution: `(define mal-paarweise\n  (lambda [l1 l2]\n    (cond\n      [(empty? l1) empty]\n      [else (cons (* (first l1) (first l2))\n                  (mal-paarweise (rest l1) (rest l2)))])))` } },
  ],
},

k7l5: {
  easy: [
    { www: {
      was: '<b>Top-down</b> heißt: Ein großes Problem in kleine Teilprobleme zerlegen. Für jedes Teilproblem schreibt man eine eigene kleine <b>Hilfsfunktion</b>.',
      warum: 'Eine riesige Funktion versteht keiner. Kleine Funktionen kann man einzeln testen und verstehen.',
      wofuer: 'Sortieren (Hilfsfunktion: an die richtige Stelle einfügen), Minimum (Hilfsfunktion: kleinere von zwei Zahlen).',
      alltag: '<b>Party planen</b>: „Party machen" ist zu groß. Also zerlegen: Einkaufen, Kochen, Aufräumen. Jede Aufgabe ist klein und klar. Die Liste dieser Aufgaben heißt <b>Wunschliste</b>.' } },
    { bauplan: ';; 1. Hauptfunktion schreiben und so tun,\n;;    als gäbe es die Hilfsfunktion schon\n;; 2. Hilfsfunktion auf die Wunschliste\n;; 3. Hilfsfunktion einzeln schreiben + testen', rules: [
      'Jede Funktion macht <b>genau eine</b> Sache',
      'Merkst du „das ist ein eigenes Problem", dann schreib eine Hilfsfunktion',
      'Jede Hilfsfunktion bekommt eigene Tests',
    ] },
    { h: 'Beispiel: Minimum einer Liste' },
    { anno: `(define kleinere\n  (lambda [a b]\n    (cond\n      [(< a b) a]\n      [else b])))`, parts: [['kleinere', 'Die Hilfsfunktion: die kleinere von zwei Zahlen.'], ['[(< a b) a]', 'Ist a kleiner? Dann a.'], ['[else b]', 'Sonst b.']] },
    { code: `(define kleinere\n  (lambda [a b]\n    (cond\n      [(< a b) a]\n      [else b])))\n\n(define minimum\n  (lambda [l]\n    (cond\n      [(empty? (rest l)) (first l)]\n      [else (kleinere (first l) (minimum (rest l)))])))\n\n(minimum (list 5 2 8))`, step: true, tt: 'Hauptfunktion benutzt die Hilfsfunktion' },
    { tip: 'Bei einer <b>nicht-leeren</b> Liste ist der Basisfall „nur noch ein Element übrig": <code>(empty? (rest l))</code>. Dann ist dieses eine Element das Minimum.' },
  ],
  warmup: [
    { q: { t: 'predict', code: `(define kleinere\n  (lambda [a b]\n    (cond\n      [(< a b) a]\n      [else b])))\n(kleinere 7 3)` } },
    { q: { t: 'tf', q: 'Eine Hilfsfunktion sollte möglichst viele Aufgaben auf einmal erledigen.', a: false, why: 'Jede Funktion sollte <b>genau eine</b> Sache machen. Dann kann man sie leicht testen.' } },
    { ex: { title: 'Mini-Aufgabe: Größere von zwei', task: 'Schreibe die Hilfsfunktion <code>groessere</code> (ohne <code>max</code>).', starter: `(define groessere\n  (lambda [a b]\n    ...))`, tests: [['(groessere 3 9)', '9'], ['(groessere 9 3)', '9']], mustNot: ['max'], solution: `(define groessere\n  (lambda [a b]\n    (cond\n      [(> a b) a]\n      [else b])))` } },
    { ex: { title: 'Mini-Aufgabe: Maximum mit Hilfsfunktion', task: 'Benutze <code>groessere</code>, um <code>maximum</code> für eine nicht-leere Liste zu schreiben.', starter: `(define groessere\n  (lambda [a b]\n    (cond\n      [(> a b) a]\n      [else b])))\n\n(define maximum\n  (lambda [l]\n    (cond\n      [(empty? (rest l)) ...]\n      [else ...])))`, tests: [['(maximum (list 4))', '4'], ['(maximum (list 3 9 2))', '9']], mustUse: ['groessere'], mustNot: ['max'], solution: `(define groessere\n  (lambda [a b]\n    (cond\n      [(> a b) a]\n      [else b])))\n\n(define maximum\n  (lambda [l]\n    (cond\n      [(empty? (rest l)) (first l)]\n      [else (groessere (first l) (maximum (rest l)))])))` } },
  ],
},
});
