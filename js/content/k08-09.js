/* Lerninhalte Kapitel 8–9 (Folien EidP09, EidP10) */
(window.CHAPTERS = window.CHAPTERS || []).push(
/* =================================================================== */
{ id: 'k8', no: 8, title: 'Lokale Definitionen & Korrektheit', sub: 'let, let*, letrec, local · rekursive Induktion', slides: 'EidP09', lessons: [
{
  id: 'k8l1', title: 'Lokale Definitionen: let, let*, letrec, local', slides: 'EidP09', exam: true,
  goal: 'Du kannst Zwischenergebnisse mit <code>let</code> benennen (spart Mehrfachberechnungen), kennst den Unterschied zu <code>let*</code> und definierst lokale Hilfsfunktionen mit <code>letrec</code> bzw. <code>local</code>.',
  explain: [
    { h: 'Die globale Umgebung' },
    `Ausdrücke wie <code>(+ x 2)</code> sind nur auswertbar, wenn bekannt ist, was <code>x</code> ist. Alle mit <code>define</code> definierten Namen stehen in der <b>globalen Umgebung</b>. Diese „Variablen" ändern ihren Wert nie – eigentlich sind es Konstanten.`,
    { h: 'Das Problem: Mehrfachberechnung' },
    `<code>sumprod</code> soll Summe und Produkt einer Zahlenliste als zweielementige Liste liefern. Die naive Version ruft <code>(sumprod (rest lon))</code> <b>zweimal</b> auf – und jeder dieser Aufrufe wieder zweimal …`,
    { code: `;; sumprod: (list-of number) -> (list-of number)
(define sumprod
  (lambda [lon]
    (cond
      [(empty? lon) (list 0 1)]
      [else
       (list (+ (first lon) (first (sumprod (rest lon))))
             (* (first lon) (first (rest (sumprod (rest lon))))))])))
(sumprod '(3 4 5))`, trace: true, title: 'ineffizient – schau dir die Anzahl der Aufrufe an!' },
    { ana: `Als würdest du für jede Frage nach der Uhrzeit dein Handy neu starten, statt einmal draufzuschauen und dir die Zeit zu <b>merken</b>. <code>let</code> ist der Notizzettel.` },
    { code: `(define sumprod
  (lambda [lon]
    (cond
      [(empty? lon) (list 0 1)]
      [else
       (let [(sp (sumprod (rest lon)))]
         (list (+ (first lon) (first sp))
               (* (first lon) (first (rest sp)))))])))
(check-expect (sumprod empty) '(0 1))
(check-expect (sumprod '(7)) '(7 7))
(check-expect (sumprod '(3 4 5)) '(12 60))
(sumprod '(3 4 5))`, trace: true, title: 'mit let – jeder Aufruf nur einmal' },
    { h: 'Syntax und Semantik von let' },
    `<code>(let [(v1 e1) … (vn en)] exp)</code>: Werte alle e<sub>i</sub> aus, binde sie an v<sub>i</sub>, werte dann den Rumpf exp aus. Formal ist let <b>syntaktischer Zucker</b> (nicht nötig, aber hilfreich):`,
    { tip: `<code>(let [(v1 e1) … (vn en)] exp)</code> &nbsp;≡&nbsp; <code>((lambda [v1 … vn] exp) e1 … en)</code>`, tt: 'let ist ein lambda-Aufruf' },
    { h: 'let* – nacheinander' },
    `Bei <code>let</code> sind die Namen nur im <b>Rumpf</b> sichtbar, nicht in den anderen e<sub>i</sub>. Willst du einen Namen gleich in der nächsten Bindung benutzen, nimm <code>let*</code>: Alle v<sub>i</sub> sind in allen späteren e<sub>j</sub> (j > i) sichtbar.`,
    { code: `(define sumprod
  (lambda [lon]
    (cond
      [(empty? lon) (list 0 1)]
      [else (let* [(sp (sumprod (rest lon)))
                   (restsumme (first sp))
                   (restprodukt (first (rest sp)))]
              (list (+ (first lon) restsumme)
                    (* (first lon) restprodukt)))])))
(sumprod '(1 2 3 4))`, title: 'let* (Folie 09)' },
    { h: 'letrec und local – lokale Hilfsfunktionen' },
    `Hilfsfunktionen, die nur eine Funktion braucht, definiert man <b>lokal</b> – das vermeidet Namenskonflikte in der globalen Umgebung. Bei <code>letrec</code> sind alle Namen in <b>allen</b> e<sub>i</sub> bekannt – darum können sich lokale Funktionen selbst (rekursiv) aufrufen. <code>local</code> macht dasselbe mit normalen <code>define</code>s.`,
    { code: `(define sumprod
  (lambda [lon]
    (letrec [(sum (lambda [lon]
                    (cond [(empty? lon) 0]
                          [else (+ (first lon) (sum (rest lon)))])))
             (prod (lambda [lon]
                     (cond [(empty? lon) 1]
                           [else (* (first lon) (prod (rest lon)))])))]
      (list (sum lon) (prod lon)))))
(sumprod '(1 2 3 4))

;; dasselbe mit local:
(define sumprod2
  (lambda [lon]
    (local [(define sum (lambda [l] (foldr + 0 l)))
            (define prod (lambda [l] (foldr * 1 l)))]
      (list (sum lon) (prod lon)))))
(sumprod2 '(1 2 3 4))`, title: 'letrec und local' },
  ],
  syntax: [
    { anno: `(let [(sp (sumprod (rest lon)))]\n  (list (+ (first lon) (first sp))\n        (* (first lon) (first (rest sp)))))`, parts: [['let', 'Pseudofunktion für lokale Namen.'], ['[(sp (sumprod (rest lon)))]', 'Die Bindungen: Name <code>sp</code> bekommt den Wert von <code>(sumprod (rest lon))</code> – nur <b>einmal</b> berechnet.'], ['(list (+ (first lon) (first sp))', 'Der Rumpf: Hier ist <code>sp</code> bekannt und wird mehrfach benutzt.']] },
    { table: { head: ['Form', 'Sichtbarkeit der Namen'], rows: [['<code>let</code>', 'nur im Rumpf'], ['<code>let*</code>', 'im Rumpf und in allen <b>späteren</b> Bindungen'], ['<code>letrec</code> / <code>local</code>', 'im Rumpf und in <b>allen</b> Bindungen (auch rekursiv)']] } },
  ],
  steps: [
    `Der Stepper zeigt let genau wie in der Folie als lambda-Anwendung:`,
    { stepper: `(let [(a (+ 1 2))\n      (b 10)]\n  (* a b))`, title: 'let als syntaktischer Zucker', all: true },
    { stepper: `(define f\n  (lambda [n]\n    (local [(define (doppelt x) (* 2 x))]\n      (doppelt (+ n 1)))))\n(f 4)`, title: 'local: Hilfsfunktion wird nach außen gezogen und umbenannt' },
  ],
  mistakes: [
    { t: 'let statt let*', bad: `(let [(a 2)\n      (b (* a 3))]\n  b)`, good: `(let* [(a 2)\n       (b (* a 3))]\n  b)`, why: 'In <code>let</code> ist a in der Bindung von b noch nicht sichtbar → „a: Dieser Name ist nicht definiert".' },
    { t: 'Klammerung der Bindungen', bad: `(let (x 5) (* x 2))`, good: `(let [(x 5)] (* x 2))`, why: 'Die Bindungen stehen als Liste von Paaren in einer eigenen Klammer: <code>[(name ausdruck) …]</code>.' },
    { t: 'Rekursion mit let', bad: `(let [(f (lambda [n] (cond [(= n 0) 1] [else (* n (f (- n 1)))])))]\n  (f 5))`, good: `(letrec [(f (lambda [n] (cond [(= n 0) 1] [else (* n (f (- n 1)))])))]\n  (f 5))`, why: 'Damit sich die lokale Funktion selbst aufrufen kann, brauchst du <code>letrec</code> (oder <code>local</code>).' },
  ],
  exercises: [
    { id: 'k8l1e1', title: 'extremum effizient (Klausur 2018, 7b)', task: `Die Funktion <code>extremum</code> liefert für eine nicht-leere Liste und einen Vergleich (<code>&lt;</code> oder <code>&gt;</code>) das kleinste bzw. größte Element. Die gegebene Version berechnet <code>(extremum (rest alon) vgl)</code> bis zu <b>zweimal</b> – das ist sehr langsam. Verbessere sie mit einer <b>lokalen Definition</b> (let).`, starter: `(define extremum\n  (lambda [alon vgl]\n    (cond\n      [(empty? (rest alon)) (first alon)]\n      [(vgl (first alon) (extremum (rest alon) vgl)) (first alon)]\n      [else (extremum (rest alon) vgl)])))`, tests: [["(extremum '(3 1 5 -2 5 7 4) <)", '-2'], ["(extremum '(3 1 5 -2 5 7 4) >)", '7'], ["(extremum '(8) <)", '8'], ['(extremum (build-list 22 identity) <)', '0']], mustUse: ['let'], hints: ['Im else-Fall der äußeren Fallunterscheidung: <code>(let [(rest-ergebnis (extremum (rest alon) vgl))] ...)</code>', 'Im let-Rumpf: <code>(cond [(vgl (first alon) rest-ergebnis) (first alon)] [else rest-ergebnis])</code>'], solution: `(define extremum\n  (lambda [alon vgl]\n    (cond\n      [(empty? (rest alon)) (first alon)]\n      [else\n       (let [(rest-ergebnis (extremum (rest alon) vgl))]\n         (cond\n           [(vgl (first alon) rest-ergebnis) (first alon)]\n           [else rest-ergebnis]))])))`, explain: 'Warum langsam? Im schlechtesten Fall ruft jeder Aufruf die Funktion zweimal auf der Restliste auf – das verdoppelt sich mit jedem Element (exponentieller Aufwand). Mit let wird das Ergebnis der Restliste nur einmal berechnet (linearer Aufwand).' },
    { id: 'k8l1e2', title: 'Lokale Hilfsfunktion', task: `Schreibe <code>quadsum</code> (Summe der Quadrate einer Liste) so, dass die rekursive Arbeit eine <b>lokale</b> Hilfsfunktion <code>qs</code> macht (mit <code>letrec</code> oder <code>local</code>).`, starter: `(define quadsum\n  (lambda [lvz]\n    (letrec [(qs (lambda [l]\n                   ...))]\n      (qs lvz))))`, tests: [["(quadsum '(1 2 3))", '14'], ['(quadsum empty)', '0']], hints: ['qs ist die normale Listenschablone: <code>(cond [(empty? l) 0] [else (+ (sqr (first l)) (qs (rest l)))])</code>'], solution: `(define quadsum\n  (lambda [lvz]\n    (letrec [(qs (lambda [l]\n                   (cond\n                     [(empty? l) 0]\n                     [else (+ (sqr (first l)) (qs (rest l)))])))]\n      (qs lvz))))` },
  ],
  quiz: [
    { t: 'predict', code: `(let [(x 2) (y 3)]\n  (* x y))` },
    { t: 'predict', code: `(let* [(x 2) (y (+ x 1))]\n  (* x y))` },
    { t: 'predict', code: `(let [(x 2) (y (+ x 1))]\n  (* x y))` },
    { t: 'predict', code: `(define x 10)\n(let [(x 1) (y x)]\n  (+ x y))`, why: 'Bei let wird <code>y</code> mit dem <b>äußeren</b> x (10) berechnet – das lokale x ist dort noch nicht sichtbar. Rumpf: 1 + 10 = 11.' },
    { t: 'mc', q: 'Wozu dienen lokale Definitionen laut Vorlesung?', o: ['Mehrfachberechnungen vermeiden, Lesbarkeit verbessern, Namenskonflikte in der globalen Umgebung vermeiden', 'Variablen später ändern zu können', 'Tests zu schreiben', 'Programme in Java zu übersetzen'], a: 0 },
    { t: 'tf', q: '<code>(let [(v e)] rumpf)</code> ist gleichbedeutend mit <code>((lambda [v] rumpf) e)</code>.', a: true },
  ],
  summary: ['Globale Umgebung: alle mit define definierten Namen.', '<code>let</code>: Zwischenergebnisse benennen → keine Mehrfachberechnung; ≡ lambda-Anwendung.', '<code>let*</code>: Bindungen nacheinander, spätere sehen frühere.', '<code>letrec</code>/<code>local</code>: lokale (rekursive) Hilfsfunktionen.'],
},
{
  id: 'k8l2', title: 'Korrektheitsbeweis mit rekursiver Induktion', slides: 'EidP09', exam: true,
  goal: 'Du kannst für eine rekursive Racket-Funktion beweisen, dass sie eine bestimmte Formel berechnet – mit Behauptung, Verankerung (Ersetzungsmodell!), Induktionsannahme und Induktionsschluss. Das kam in deiner Klausur (Summe Σ i²).',
  explain: [
    `Tests zeigen Korrektheit nur für Beispiele. Für funktionale Programme kann man Korrektheit <b>beweisen</b>, weil die Semantik durch das Ersetzungsmodell genau festgelegt ist. Das Werkzeug: <b>vollständige Induktion über die Rekursionstiefe</b> („rekursive Induktion").`,
    { ana: `Dominosteine: Wenn (1) der erste Stein fällt und (2) jeder fallende Stein den nächsten umwirft, dann fallen <b>alle</b>. Verankerung = erster Stein, Induktionsschluss = „jeder wirft den nächsten um".` },
    { h: 'Rekursionstiefe' },
    `Ein Aufruf ohne rekursiven Aufruf hat Rekursionstiefe 0. Sonst ist sie um 1 größer als die der Aufrufe, die er verursacht. Bei <code>(f n)</code>, das <code>(f (- n 1))</code> aufruft, ist die Rekursionstiefe meist n.`,
    { h: 'Das Beweisschema – in der Klausur genau so aufschreiben' },
    { ol: ['<b>Behauptung</b>: „Der Aufruf (f n) liefert für jede natürliche Zahl n ≥ 0 den Wert …"', '<b>Verankerung</b> (Induktionsanfang): Zeige mit dem <b>Ersetzungsmodell</b>, dass der Aufruf mit Rekursionstiefe 0 (meist n = 0) den richtigen Wert liefert.', '<b>Induktionsannahme</b>: Die Behauptung gilt für Rekursionstiefe k = m.', '<b>Induktionsschluss</b>: Werte (f (+ m 1)) mit dem Ersetzungsmodell aus, bis der Aufruf (f m) auftaucht. Ersetze ihn mithilfe der Annahme und forme mathematisch zum Ziel um.'] },
    { h: 'Beispiel aus den Klausur-Beispielen (Aufgabe 9)' },
    { code: `(define f
  (lambda [n]
    (cond
      [(= n 0) 0]
      [else (+ n (f (- n 1)))])))
;; Behauptung: (f n) = n(n+1)/2
(f 0)
(f 10)
(= (f 10) (/ (* 10 11) 2))`, title: 'zuerst ausprobieren' },
    { code: `;; Behauptung: Der Aufruf (f n) liefert fuer jede natuerliche
;; Zahl n >= 0 den Wert n(n+1)/2.
;;
;; Verankerung: Der Aufruf (f 0) liefert nach dem Ersetzungsmodell:
;; (f 0)
;; = ((lambda [n] (cond [(= n 0) 0] [else (+ n (f (- n 1)))])) 0)
;; = (cond [(= 0 0) 0] [else (+ 0 (f (- 0 1)))])
;; = (cond [#true 0] [else (+ 0 (f (- 0 1)))])
;; = 0  =  0(0+1)/2   ✓   (Rekursionstiefe 0)
;;
;; Induktionsannahme: Die Behauptung gilt fuer die Rekursionstiefe
;; k = m, d. h. (f m) = m(m+1)/2.
;;
;; Induktionsschluss: Zu zeigen: (f (+ m 1)) = (m+1)(m+2)/2.
;; Sei x = (+ m 1), also x > 0.
;; (f x)
;; = ((lambda [n] (cond [(= n 0) 0] [else (+ n (f (- n 1)))])) x)
;; = (cond [(= x 0) 0] [else (+ x (f (- x 1)))])
;; = (cond [#false 0] [else (+ x (f (- x 1)))])     ; da x > 0
;; = (cond [else (+ x (f (- x 1)))])
;; = (+ x (f (- x 1)))
;; = (+ (+ m 1) (f m))                              ; x = m+1 einsetzen
;; Wechsel in die mathematische Notation:
;; = (m+1) + f(m)
;; = (m+1) + m(m+1)/2                               ; Induktionsannahme!
;; = (2(m+1) + m(m+1)) / 2
;; = (m+1)(m+2) / 2     ✓                           q.e.d.`, run: false, title: 'Musterlösung' },
    { exam: `In deiner Klausur stand eine Funktion f(n) mit Σ<sub>i=1</sub><sup>n</sup> i² („Beweise Racket-Funktion"). Genau diese Aufgabe kam auch 2017: <code>(f n)</code> liefert <b>n(n+1)(2n+1)/6</b>. Die vollständige Lösung findest du in der Probeklausur (Bereich <b>Klausur</b>) – probier sie vorher selbst!` },
  ],
  syntax: [
    `Das Beispiel aus der Vorlesung: <code>len</code> berechnet die Länge einer Liste. Behauptung: <code>(len '(e1 … en))</code> liefert n.`,
    { code: `(define len
  (lambda [lst]
    (cond
      [(empty? lst) 0]
      [else (+ 1 (len (rest lst)))])))
;; Verankerung: (len '()) – Rekursionstiefe 0
(len '())
;; Schluss: (len '(e1 ... em+1)) = (+ 1 (len '(e2 ... em+1)))
;;          Rekursionstiefe m, also nach Annahme = (+ 1 m) = m+1
(len '(a b c d))`, title: 'Folie 09: len' },
    { stepper: `(define len\n  (lambda [lst]\n    (cond\n      [(empty? lst) 0]\n      [else (+ 1 (len (rest lst)))])))\n(len '())`, title: 'Verankerung mit dem Stepper prüfen', all: true },
  ],
  steps: [
    `Der Induktionsschluss beginnt immer mit denselben Ersetzungsschritten wie eine normale Auswertung – nur mit einer <b>Variablen</b> statt einer Zahl. Vergleiche mit einer konkreten Auswertung (m = 2, also x = 3):`,
    { stepper: `(define f\n  (lambda [n]\n    (cond\n      [(= n 0) 0]\n      [else (+ n (f (- n 1)))])))\n(f 3)`, title: '(f 3) – die ersten Schritte entsprechen dem Induktionsschluss' },
  ],
  mistakes: [
    { t: 'Verankerung ohne Ersetzungsmodell', bad: `;; Verankerung: f(0) = 0 ✓`, good: `;; (f 0)\n;; = ((lambda [n] ...) 0)\n;; = (cond [(= 0 0) 0] ...)\n;; = (cond [#true 0] ...)\n;; = 0`, why: 'Die Aufgabe verlangt, dass der <b>Racket-Aufruf</b> den Wert liefert. Das zeigt man mit dem Ersetzungsmodell – Schritt für Schritt.' },
    { t: 'Annahme nicht benutzt', bad: `;; = (m+1) + f(m)\n;; = (m+1)(m+2)/2   ; einfach behauptet`, good: `;; = (m+1) + f(m)\n;; = (m+1) + m(m+1)/2   ; nach Induktionsannahme\n;; = ...`, why: 'Der Kern des Beweises ist die Stelle, an der (f m) mithilfe der Induktionsannahme ersetzt wird. Schreib dazu, dass du sie benutzt.' },
  ],
  exercises: [
    { id: 'k8l2e1', title: 'Formel prüfen (Vorbereitung auf den Beweis)', task: `Gegeben ist (Klausur 2017, Aufgabe 6):<pre class="code">(define f\n  (lambda [n]\n    (cond\n      [(= n 1) 1]\n      [else (+ (+ n n) (f (- n 1)))])))</pre>Behauptet wurde: (f n) = 1/6·n(n+1)(2n+1). Schreibe eine Funktion <code>formel</code>, die n(n+1)(2n+1)/6 berechnet, und eine Funktion <code>stimmt?</code>, die für ein n prüft, ob <code>(f n)</code> und <code>(formel n)</code> gleich sind. Probiere n = 1, 2, 3! Was fällt dir auf? Definiere am Ende <code>gilt-behauptung</code> als <code>#true</code> oder <code>#false</code>.`, starter: `(define f\n  (lambda [n]\n    (cond\n      [(= n 1) 1]\n      [else (+ (+ n n) (f (- n 1)))])))\n\n(define formel\n  (lambda [n]\n    ...))\n\n(define stimmt?\n  (lambda [n]\n    ...))\n\n(stimmt? 1)\n(stimmt? 2)\n(stimmt? 3)\n(define gilt-behauptung ...)`, tests: [['(formel 3)', '14'], ['(stimmt? 1)', '#true'], ['(stimmt? 2)', '#true'], ['(stimmt? 3)', '#false'], ['gilt-behauptung', '#false']], hints: ['formel: <code>(/ (* n (+ n 1) (+ (* 2 n) 1)) 6)</code>', '(f 2) = 4 + 1 = 5 und formel(2) = 2·3·5/6 = 5 – das passt noch! Aber n = 3: (f 3) = 6 + 5 = 11, formel(3) = 14.'], solution: `(define f\n  (lambda [n]\n    (cond\n      [(= n 1) 1]\n      [else (+ (+ n n) (f (- n 1)))])))\n\n(define formel\n  (lambda [n]\n    (/ (* n (+ n 1) (+ (* 2 n) 1)) 6)))\n\n(define stimmt?\n  (lambda [n]\n    (= (f n) (formel n))))\n\n(define gilt-behauptung #false)`, explain: 'Interessant: Die Funktion aus der Klausur 2017 berechnet mit <code>(+ n n)</code> gar nicht Σ i² – ab n = 3 weichen die Werte ab (bei n = 2 stimmen sie zufällig). Gemeint war vermutlich <code>(* n n)</code>. Mit <code>(* n n)</code> gilt die Formel – genau das beweisen wir in der Probeklausur. Lehre: Erst testen, dann beweisen!' },
  ],
  quiz: [
    { t: 'order', q: 'Ordne die Teile eines Induktionsbeweises:', lines: ['Behauptung formulieren', 'Verankerung: Aufruf mit Rekursionstiefe 0 per Ersetzungsmodell', 'Induktionsannahme: gilt für Rekursionstiefe m', 'Induktionsschluss: Aufruf mit m+1 auswerten, Annahme einsetzen, umformen'] },
    { t: 'mc', q: 'Was hat ein Aufruf ohne rekursiven Aufruf für eine Rekursionstiefe?', o: ['0', '1', 'n', 'unendlich'], a: 0 },
    { t: 'tf', q: 'Die Mitteilung „Alle 4 Tests bestanden!" beweist die Korrektheit einer Funktion.', a: false },
    { t: 'mc', q: 'Im Induktionsschluss für <code>(f (+ m 1))</code> erreicht man <code>(+ (+ m 1) (f m))</code>. Was ist der nächste Schritt?', o: ['(f m) mit der Induktionsannahme durch m(m+1)/2 ersetzen', '(f m) mit dem Ersetzungsmodell bis 0 weiter auswerten', 'm = 0 setzen', 'Den Beweis beenden'], a: 0 },
  ],
  summary: ['Korrektheit funktionaler Programme beweist man durch Induktion über die Rekursionstiefe.', 'Verankerung und Anfang des Schlusses: immer mit dem Ersetzungsmodell.', 'Die Induktionsannahme ersetzt den rekursiven Aufruf (f m) durch die Formel.', 'Dann mathematisch zum Ziel umformen.'],
},
] },

/* =================================================================== */
{ id: 'k9', no: 9, title: 'Akkumulierende Parameter', sub: 'rekursive vs. iterative Prozesse, Akkuinvariante', slides: 'EidP10', badge: 'akku', lessons: [
{
  id: 'k9l1', title: 'Rekursive und iterative Prozesse', slides: 'EidP10', exam: true,
  goal: 'Du erkennst den Unterschied zwischen einem <b>rekursiven Prozess</b> (verzögerte Operationen, wachsender Speicher) und einem <b>iterativen Prozess</b> (akkumulierender Parameter, konstanter Speicher) – und kannst die Fakultät auf beide Arten schreiben.',
  explain: [
    `Bisher haben unsere Funktionen das Ergebnis auf dem <b>Rückweg</b> gebaut: <code>(* n (fakultaet (- n 1)))</code> – die Multiplikation wartet, bis der rekursive Aufruf fertig ist. Diese wartenden Operationen heißen <b>verzögerte Operationen</b>. Racket muss sie sich alle merken: Der Speicherbedarf wächst linear mit n.`,
    { ana: `Rekursiver Prozess: Du stapelst Teller und schreibst auf jeden einen Zettel „noch mit 5 multiplizieren", „noch mit 4 multiplizieren" … und erst ganz unten rechnest du los und arbeitest dich durch den Stapel nach oben.<br>Iterativer Prozess: Du hast einen Taschenrechner (den <b>Akkumulator</b>) in der Hand und rechnest bei jedem Schritt sofort weiter. Kein Stapel – nur der aktuelle Zwischenstand.` },
    { table: { head: ['', 'rekursiver Prozess', 'iterativer Prozess'], rows: [['Ergebnis entsteht', 'auf dem Rückweg (Aufstieg)', 'unterwegs, Schritt für Schritt'], ['Kennzeichen', 'Folge verzögerter Operationen', 'akkumulierender Parameter'], ['Speicher', 'wächst linear mit n', 'konstant'], ['Verständlichkeit', 'einfacher, „natürlich"', 'oft effizienter, schwerer zu verstehen']] } },
    { h: 'Fakultät iterativ' },
    `Idee: n! = 1 · 2 · … · n „vorwärts" berechnen, mit zwei Hilfsvariablen: <code>product ← product · counter</code> und <code>counter ← counter + 1</code>. Wenn counter > n ist, steht in product das Ergebnis.`,
    { code: `(define fact-iter
  (lambda [product counter max-counter]
    (cond
      [(> counter max-counter) product]
      [else (fact-iter (* product counter)
                       (+ counter 1)
                       max-counter)])))
(define factorial
  (lambda [n]
    (fact-iter 1 1 n)))
(factorial 6)`, trace: true, title: 'Folie 10: Fakultät iterativ' },
    { code: `;; (factorial 6)
;; = (fact-iter 1 1 6)
;; = (fact-iter 1 2 6)
;; = (fact-iter 2 3 6)
;; = (fact-iter 6 4 6)
;; = (fact-iter 24 5 6)
;; = (fact-iter 120 6 6)
;; = (fact-iter 720 7 6)
;; = 720`, run: false, title: 'iterative Abarbeitung – kein Wachsen in die Breite!' },
    `<code>product</code> ist der <b>akkumulierende Parameter</b>: In ihm wird das Ergebnis Schritt für Schritt gesammelt. Da <code>fact-iter</code> reinen Hilfscharakter hat, definiert man es lokal – dann ist das dritte Argument überflüssig, weil n sichtbar ist:`,
    { code: `(define factorial
  (lambda [n]
    (letrec
      [(fact-iter
         (lambda [product counter]
           (cond
             [(> counter n) product]
             [else (fact-iter (* product counter)
                              (+ counter 1))])))]
      (fact-iter 1 1))))
(factorial 6)`, title: 'mit lokaler Hilfsfunktion' },
    { exam: `Aussage aus deiner Klausur: „Bei Funktionen mit Akkumulator müssen in Basisfällen keine verzögerten Funktionen (Operationen) ausgewertet werden." → <b>richtig</b>. Im Basisfall wird einfach der Akkumulator zurückgegeben – es wartet nichts mehr.` },
  ],
  syntax: [
    { anno: `[else (fact-iter (* product counter)\n                 (+ counter 1)\n                 max-counter)]`, parts: [['fact-iter', 'Der rekursive Aufruf steht <b>ganz außen</b> – nichts wartet auf sein Ergebnis (Endrekursion).'], ['(* product counter)', 'Der Akkumulator wird <b>sofort</b> aktualisiert und weitergereicht.'], ['(+ counter 1)', 'Der Zähler läuft hoch.']] },
    `Vergleiche mit der rekursiven Version <code>(* n (fakultaet (- n 1)))</code>: Dort steht <code>*</code> außen und wartet.`,
  ],
  steps: [
    `Vergleiche die Aufrufstapel: rekursiv wächst der Stapel, iterativ wird der Frame jedes Mal <b>ersetzt</b> (↻):`,
    { trace: `(define fakultaet\n  (lambda [n]\n    (cond [(= n 0) 1]\n          [else (* n (fakultaet (- n 1)))])))\n(fakultaet 5)`, title: 'rekursiver Prozess' },
    { trace: `(define fact-iter\n  (lambda [product counter max-counter]\n    (cond\n      [(> counter max-counter) product]\n      [else (fact-iter (* product counter) (+ counter 1) max-counter)])))\n(fact-iter 1 1 5)`, title: 'iterativer Prozess' },
  ],
  mistakes: [
    { t: 'Akkumulator falsch initialisiert', bad: `(fact-iter 0 1 n)`, good: `(fact-iter 1 1 n)`, why: 'Der Startwert des Akkumulators ist das Ergebnis für „noch nichts gerechnet" – beim Produkt 1, bei der Summe 0.' },
    { t: 'Doch wieder verzögerte Operation', bad: `[else (* counter (fact-iter product (+ counter 1) max))]`, good: `[else (fact-iter (* product counter) (+ counter 1) max)]`, why: 'Steht die Operation außerhalb des rekursiven Aufrufs, ist der Prozess wieder rekursiv. Die Rechnung gehört <b>in</b> das Argument für den Akkumulator.' },
  ],
  exercises: [
    { id: 'k9l1e1', title: 'Summe 0..n iterativ', task: `Schreibe <code>summe-bis</code> (0 + 1 + … + n) mit einer lokalen Hilfsfunktion, die einen akkumulierenden Parameter <code>akku</code> benutzt.`, starter: `(define summe-bis\n  (lambda [n]\n    (letrec [(hilf (lambda [i akku]\n                     ...))]\n      (hilf ... ...))))`, tests: [['(summe-bis 0)', '0'], ['(summe-bis 4)', '10'], ['(summe-bis 1000)', '500500']], mustUse: ['akku'], hints: ['Zähle i von n herunter bis 0 und addiere unterwegs auf akku.', 'Basisfall: <code>[(= i 0) akku]</code>; sonst <code>(hilf (- i 1) (+ akku i))</code>. Start: <code>(hilf n 0)</code>.'], solution: `(define summe-bis\n  (lambda [n]\n    (letrec [(hilf (lambda [i akku]\n                     (cond\n                       [(= i 0) akku]\n                       [else (hilf (- i 1) (+ akku i))])))]\n      (hilf n 0))))` },
  ],
  quiz: [
    { t: 'tf', q: 'Bei Funktionen mit Akkumulator müssen in Basisfällen keine verzögerten Operationen ausgewertet werden.', a: true, why: 'Im Basisfall wird nur der Akkumulator zurückgegeben. (Deine Klausur!)' },
    { t: 'mc', q: 'Was ist das Kennzeichen eines rekursiven Prozesses?', o: ['Eine Folge verzögerter Operationen mit linear wachsendem Speicherbedarf', 'Konstanter Speicherbedarf', 'Er benutzt immer let', 'Er hat keinen Basisfall'], a: 0 },
    { t: 'predict', code: `(define fi (lambda [p c m] (cond [(> c m) p] [else (fi (* p c) (+ c 1) m)])))\n(fi 1 1 4)` },
    { t: 'order', q: 'Ordne die iterative Abarbeitung von <code>(fact-iter 1 1 3)</code>:', lines: ['(fact-iter 1 1 3)', '(fact-iter 1 2 3)', '(fact-iter 2 3 3)', '(fact-iter 6 4 3)', '6'] },
  ],
  summary: ['Rekursiver Prozess: verzögerte Operationen, Speicher wächst linear.', 'Iterativer Prozess: akkumulierender Parameter sammelt das Ergebnis, konstanter Speicher.', 'Erkennbar: Beim iterativen Prozess steht der rekursive Aufruf ganz außen (Endrekursion).', 'Hilfsfunktionen mit Akkumulator meist lokal definieren.'],
},
{
  id: 'k9l2', title: 'Akku-Funktionen entwerfen: Schablone & Invariante', slides: 'EidP10', exam: true,
  goal: 'Du entwirfst Listenfunktionen mit akkumulierendem Parameter nach der Schablone aus der Vorlesung und formulierst eine <b>Akkumulatorinvariante</b> – z. B. <code>rev-list</code>, Summe mit Akku und das Minimum mit Akku (deine Klausur!).',
  explain: [
    { h: 'Motivation: Liste umdrehen' },
    `Nach den bekannten Regeln entsteht diese Lösung – mit Hilfsfunktion <code>putatend</code>, die ein Element hinten anhängt:`,
    { code: `(define putatend
  (lambda [s lst]
    (cond
      [(empty? lst) (cons s '())]
      [else (cons (first lst) (putatend s (rest lst)))])))
(define rev-list
  (lambda [lst]
    (cond
      [(empty? lst) '()]
      [else (putatend (first lst) (rev-list (rest lst)))])))
(rev-list '(a b c d))`, trace: true, title: 'quadratischer Aufwand' },
    `Effizienz: <code>putatend</code> braucht so viele cons-Aufrufe wie die Liste lang ist; rev-list ruft es n-mal mit Listen der Länge n−1, n−2, … auf: insgesamt n(n−1)/2 → <b>quadratisch</b>. Ziel: linear. Lösung: ein akkumulierender Parameter.`,
    { ana: `Einen Stapel Bücher umdrehen: Statt jedes Buch mühsam ganz unten in einen neuen Stapel zu schieben (putatend), nimmst du einfach immer das oberste Buch vom alten Stapel und legst es oben auf den neuen. Der neue Stapel ist der Akkumulator – am Ende ist er automatisch umgedreht.` },
    { code: `;; kehrt die Reihenfolge der Elemente einer Liste um
;; rev-list: (list-of symbol) -> (list-of symbol)
(define rev-list
  (lambda [lst]
    (letrec
      [(;; akku ist eine Liste mit denjenigen Elementen
        ;; von lst in umgekehrter Reihenfolge,
        ;; die denen von listX vorangehen
        rev
        (lambda [listX akku]
          (cond
            [(empty? listX) akku]
            [else (rev (rest listX)
                       (cons (first listX) akku))])))]
      (rev lst empty))))
(rev-list '(a b c d))`, trace: true, title: 'linear mit Akkumulator (Folie 10)' },
    { h: 'Vorgehen beim Entwurf' },
    { ol: ['<b>Erkennen</b>: Indiz ist eine Funktion, die eine Liste rekursiv abarbeitet und dabei eine rekursive Hilfsfunktion benutzt – Effizienzbetrachtung machen.', '<b>Schablone</b> mit lokaler Hilfsfunktion und Akkumulator aufschreiben.', '<b>Akkumulatorinvariante</b> formulieren: eine Aussage über das Argument der Hauptfunktion, das entsprechende Argument der Hilfsfunktion und den Akkumulator, die <b>vor und nach jedem rekursiven Aufruf</b> gilt.', 'Daraus ergeben sich: Startwert, Basisfall-Antwort, neuer Akku im rekursiven Aufruf.'] },
    { code: `;; (define f
;;   (lambda [lst]
;;     (letrec
;;       [(;; Akkumulatorinvariante: akku ist ...
;;         hilf
;;         (lambda [listX akku]
;;           (cond
;;             [(empty? listX) ... akku ...]
;;             [else ... (hilf (rest listX)
;;                             ... (first listX) ... akku)])))]
;;       (hilf lst ...))))`, run: false, title: 'Schablone mit akkumulierendem Parameter' },
    { h: 'Die Invariante liefert alles' },
    { table: { head: ['Frage', 'Antwort bei rev'], rows: [['Letzter Aufruf: listX = empty. Was ist dann akku?', 'die komplett umgedrehte lst → Basisfall liefert <code>akku</code>'], ['Erster Aufruf: listX = lst. Was muss akku sein?', 'Noch kein Element verarbeitet → <code>empty</code>'], ['Rekursiver Aufruf: (first listX) wird entnommen. Neuer akku?', 'es wird neues erstes Element: <code>(cons (first listX) akku)</code>']] } },
  ],
  syntax: [
    { anno: `(define summe\n  (lambda [lvz]\n    (letrec\n      [(;; akku ist die Summe aller Elemente von lvz,\n        ;; die denen von listX vorangehen\n        sum-akku\n        (lambda [listX akku]\n          (cond\n            [(empty? listX) akku]\n            [else (sum-akku (rest listX)\n                            (+ (first listX) akku))])))]\n      (sum-akku lvz 0))))`, parts: [[';; akku ist die Summe', 'Die <b>Akkumulatorinvariante</b> als Kommentar.'], ['[(empty? listX) akku]', 'Basisfall: listX leer → alle Elemente sind im Akku → Ergebnis.'], ['(+ (first listX) akku)', 'Neuer Akku: das entnommene Element dazuaddieren – Invariante bleibt gültig.'], ['(sum-akku lvz 0)', 'Startwert: Noch nichts summiert → 0.']] },
    { code: `(define summe\n  (lambda [lvz]\n    (letrec\n      [(sum-akku\n        (lambda [listX akku]\n          (cond\n            [(empty? listX) akku]\n            [else (sum-akku (rest listX) (+ (first listX) akku))])))]\n      (sum-akku lvz 0))))\n(summe '(1 2 3 4))`, title: 'Übungsaufgabe 21a: sum mit Akku', trace: true },
  ],
  steps: [
    { stepper: `(define rev-list\n  (lambda [lst]\n    (letrec\n      [(rev (lambda [listX akku]\n              (cond\n                [(empty? listX) akku]\n                [else (rev (rest listX) (cons (first listX) akku))])))]\n      (rev lst empty))))\n(rev-list '(a b c))`, title: "(rev-list '(a b c))" },
  ],
  mistakes: [
    { t: 'Akku im Basisfall ignoriert', bad: `[(empty? listX) empty]`, good: `[(empty? listX) akku]`, why: 'Der Akkumulator enthält das gesammelte Ergebnis – genau das ist im Basisfall die Antwort.' },
    { t: 'Akku-Reihenfolge bei Listen', bad: `;; erwartet: '(1 2 3) gefiltert in gleicher Reihenfolge\n(hilf (rest l) (cons (first l) akku))  ; liefert umgedreht!`, good: `;; am Ende umdrehen:\n[(empty? l) (reverse akku)]`, why: 'Baut man mit cons eine Liste im Akku auf, kommt sie <b>umgedreht</b> heraus. Entweder ist das gewollt (rev) oder man dreht im Basisfall um.' },
    { t: 'Keine Invariante formuliert', bad: `(letrec [(hilf (lambda [l akku] ...))] ...)`, good: `(letrec [(;; akku ist das kleinste Element von lvz,\n          ;; das in listX nicht mehr vorkommt\n          hilf (lambda [listX akku] ...))] ...)`, why: 'In der Klausur wird die Akkumulatorinvariante ausdrücklich verlangt („+ Akkuinvariante") – sie bringt Punkte.' },
  ],
  exercises: [
    { id: 'k9l2e1', title: 'Minimum mit Akkumulator (deine Klausur!)', task: `Schreibe <code>minimum-akku</code>, das die kleinste Zahl einer <b>nicht-leeren</b> Liste liefert – mit lokaler Hilfsfunktion und <b>akkumulierendem Parameter</b>, ohne <code>min</code>/<code>max</code>. Formuliere die <b>Akkumulatorinvariante</b> als Kommentar.`, starter: `;; liefert die kleinste Zahl einer nicht-leeren Liste\n;; minimum-akku: (list-of number) -> number\n(define minimum-akku\n  (lambda [lvz]\n    (letrec\n      [(;; Akkumulatorinvariante: akku ist ...\n        min-hilf\n        (lambda [listX akku]\n          (cond\n            [(empty? listX) ...]\n            [else ...])))]\n      (min-hilf ... ...))))`, tests: [['(minimum-akku (list 4))', '4'], ['(minimum-akku (list 3 1 5 -2 5 7 4))', '-2'], ['(minimum-akku (list 9 8 7))', '7'], ['(minimum-akku (list 1 2 3))', '1']], mustNot: ['min', 'max', 'argmin', 'sort'], mustUse: ['letrec'], hints: ['Startwert: Das erste Element ist das bisher kleinste: <code>(min-hilf (rest lvz) (first lvz))</code>.', 'Basisfall: <code>[(empty? listX) akku]</code>.', 'Rekursiver Fall: Ist <code>(first listX)</code> kleiner als akku, wird es der neue Akku: <code>(min-hilf (rest listX) (cond [(< (first listX) akku) (first listX)] [else akku]))</code>'], solution: `;; liefert die kleinste Zahl einer nicht-leeren Liste\n;; minimum-akku: (list-of number) -> number\n(check-expect (minimum-akku (list 3 1 5 -2 5 7 4)) -2)\n(define minimum-akku\n  (lambda [lvz]\n    (letrec\n      [(;; Akkumulatorinvariante: akku ist die kleinste Zahl\n        ;; unter den Elementen von lvz, die denen von listX\n        ;; vorangehen\n        min-hilf\n        (lambda [listX akku]\n          (cond\n            [(empty? listX) akku]\n            [(< (first listX) akku) (min-hilf (rest listX) (first listX))]\n            [else (min-hilf (rest listX) akku)])))]\n      (min-hilf (rest lvz) (first lvz)))))` },
    { id: 'k9l2e2', title: 'Absolute Entfernungen (Aufgabe 21b)', task: `Aus einer Liste relativer Entfernungen soll die Liste der absoluten Entfernungen vom Start werden: <code>(absolut '(120 90 70 65))</code> → <code>'(120 210 280 345)</code>. Benutze einen akkumulierenden Parameter für die bisher zurückgelegte Strecke.`, starter: `(define absolut\n  (lambda [lvz]\n    (letrec [(hilf (lambda [l bisher]\n                     ...))]\n      (hilf lvz 0))))`, tests: [["(absolut '(120 90 70 65))", "'(120 210 280 345)"], ['(absolut empty)', 'empty'], ["(absolut '(5))", "'(5)"]], hints: ['Akkumulatorinvariante: bisher ist die Summe der Entfernungen, die vor l liegen.', 'Rekursiver Fall: <code>(let [(neu (+ bisher (first l)))] (cons neu (hilf (rest l) neu)))</code>'], solution: `(define absolut\n  (lambda [lvz]\n    (letrec [(;; bisher ist die Summe aller Elemente von lvz,\n              ;; die denen von l vorangehen\n              hilf (lambda [l bisher]\n                     (cond\n                       [(empty? l) empty]\n                       [else (let [(neu (+ bisher (first l)))]\n                               (cons neu (hilf (rest l) neu)))])))]\n      (hilf lvz 0))))`, explain: 'Ohne Akku müsste man für jedes Element die Summe aller vorherigen neu berechnen (quadratisch). Mit Akku ist es linear.' },
    { id: 'k9l2e3', title: 'Sortieren mit Akku (Klausur-Beispiel 6)', task: `Schreibe <code>sortsj</code>, die eine Liste von Zahlen aufsteigend sortiert. Nutze eine lokale Hilfsfunktion mit akkumulierendem Parameter <code>sorted</code> (bereits sortierte Elemente) und eine Hilfsfunktion <code>insert</code>.`, starter: `(define insert\n  (lambda [e lon]\n    ...))\n\n(define sortsj\n  (lambda [lon]\n    (letrec [(sort-akku (lambda [sorted to-insert]\n                          ...))]\n      (sort-akku empty lon))))`, tests: [["(sortsj '(3 1 6 7 2 1))", "'(1 1 2 3 6 7)"], ['(sortsj empty)', 'empty']], mustNot: ['sort', 'quicksort'], hints: ['insert wie in Lektion 7.5.', 'Basisfall: <code>[(empty? to-insert) sorted]</code>; sonst <code>(sort-akku (insert (first to-insert) sorted) (rest to-insert))</code>'], solution: `(define insert\n  (lambda [e lon]\n    (cond\n      [(empty? lon) (cons e empty)]\n      [(<= e (first lon)) (cons e lon)]\n      [else (cons (first lon) (insert e (rest lon)))])))\n\n(define sortsj\n  (lambda [lon]\n    (letrec [(;; sorted enthaelt alle Elemente von lon, die denen\n              ;; von to-insert vorangehen, aufsteigend sortiert\n              sort-akku (lambda [sorted to-insert]\n                          (cond\n                            [(empty? to-insert) sorted]\n                            [else (sort-akku (insert (first to-insert) sorted)\n                                             (rest to-insert))])))]\n      (sort-akku empty lon))))` },
  ],
  quiz: [
    { t: 'mc', q: 'Was ist eine Akkumulatorinvariante?', o: ['Eine Aussage über Argument der Hauptfunktion, Argument der Hilfsfunktion und Akku, die vor und nach jedem rekursiven Aufruf gilt', 'Der Startwert des Akkus', 'Eine Konstante, die sich nie ändert', 'Der Basisfall der Hauptfunktion'], a: 0 },
    { t: 'predict', code: `(define rev (lambda [x akku] (cond [(empty? x) akku] [else (rev (rest x) (cons (first x) akku))])))\n(rev '(1 2 3) '(9))` },
    { t: 'fill', q: 'Produkt mit Akku – ergänze Startwert und Basisfall:', code: `(define produkt\n  (lambda [lvz]\n    (letrec [(p (lambda [l akku]\n                  (cond\n                    [(empty? l) ___]\n                    [else (p (rest l) (* (first l) akku))])))]\n      (p lvz ___))))`, a: [['akku'], ['1']], tests: [["(produkt '(2 3 4))", '24'], ['(produkt empty)', '1']] },
    { t: 'tf', q: 'rev-list mit putatend hat quadratischen, mit Akkumulator linearen Aufwand.', a: true },
  ],
  summary: ['Indiz für Akku: rekursive Listenfunktion mit rekursiver Hilfsfunktion (z. B. putatend) → Effizienz prüfen.', 'Schablone: lokale Hilfsfunktion <code>(hilf listX akku)</code>, Basisfall liefert akku, rekursiver Aufruf mit <code>(rest listX)</code> und neuem Akku.', 'Invariante beschreibt den Akku präzise und liefert Startwert, Basisfall und Akku-Update.', 'Listen im Akku entstehen umgedreht.'],
},
] }
);
