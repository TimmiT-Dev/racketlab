/* =====================================================================
   racket.js – Ein echter Interpreter für die DrRacket-Lehrsprache
   „Zwischenstufe mit lambda" (Intermediate Student with lambda, ISL+λ)

   Enthält:
   - Reader (Text → Syntax mit Positionen)
   - Analyse (Syntax → AST, mit verständlichen deutschen Syntaxfehlern)
   - Evaluator (Umgebungsmodell, exakte Brüche, Strukturen, Tail-Calls)
   - Testprozeduren (check-expect & Co.)
   - Aufruf-Trace (für die Rekursions-Visualisierung)
   - Stepper (Ersetzungsmodell wie in der Vorlesung)
   ===================================================================== */
(function (G) {
'use strict';

/* ------------------------------------------------------------------ */
/* Fehler                                                              */
/* ------------------------------------------------------------------ */
class RacketError extends Error {
  constructor(msg, src, hint) { super(msg); this.src = src || null; this.hint = hint || ''; this.isRacket = true; }
}
function err(msg, src, hint) { throw new RacketError(msg, src, hint); }

/* ------------------------------------------------------------------ */
/* Zahlen: exakte Brüche (BigInt) und ungenaue Zahlen (#i)             */
/* ------------------------------------------------------------------ */
function bgcd(a, b) { if (a < 0n) a = -a; if (b < 0n) b = -b; while (b) { const t = a % b; a = b; b = t; } return a; }
class Q { // exakt
  constructor(n, d) {
    if (d === undefined) d = 1n;
    if (d < 0n) { n = -n; d = -d; }
    if (d !== 1n) { const g = bgcd(n, d); if (g > 1n) { n /= g; d /= g; } }
    this.n = n; this.d = d;
  }
}
class F { constructor(v) { this.v = v; } } // ungenau
const isNum = x => x instanceof Q || x instanceof F;
const qi = n => new Q(BigInt(n), 1n);
const ZERO = qi(0), ONE = qi(1);
const toF = x => x instanceof F ? x.v : Number(x.n) / Number(x.d);
const isInt = x => (x instanceof Q && x.d === 1n) || (x instanceof F && Number.isInteger(x.v));
const isExactInt = x => x instanceof Q && x.d === 1n;
function nadd(a, b) { return (a instanceof Q && b instanceof Q) ? new Q(a.n * b.d + b.n * a.d, a.d * b.d) : new F(toF(a) + toF(b)); }
function nsub(a, b) { return (a instanceof Q && b instanceof Q) ? new Q(a.n * b.d - b.n * a.d, a.d * b.d) : new F(toF(a) - toF(b)); }
function nmul(a, b) { return (a instanceof Q && b instanceof Q) ? new Q(a.n * b.n, a.d * b.d) : new F(toF(a) * toF(b)); }
function ndiv(a, b, src) {
  if (a instanceof Q && b instanceof Q) { if (b.n === 0n) err('/: Division durch Null', src, 'Durch 0 darf man auch in Racket nicht teilen. Prüfe, ob dein Nenner 0 werden kann.'); return new Q(a.n * b.d, a.d * b.n); }
  if (toF(b) === 0 && b instanceof Q) err('/: Division durch Null', src);
  return new F(toF(a) / toF(b));
}
function ncmp(a, b) { if (a instanceof Q && b instanceof Q) { const l = a.n * b.d, r = b.n * a.d; return l < r ? -1 : l > r ? 1 : 0; } const x = toF(a), y = toF(b); return x < y ? -1 : x > y ? 1 : 0; }
function nfloor(a) { if (a instanceof F) return new F(Math.floor(a.v)); let q = a.n / a.d; if (a.n < 0n && q * a.d !== a.n) q -= 1n; return new Q(q); }
function nceil(a) { if (a instanceof F) return new F(Math.ceil(a.v)); return nneg(nfloor(nneg(a))); }
function nneg(a) { return a instanceof Q ? new Q(-a.n, a.d) : new F(-a.v); }
function ntrunc(a) { if (a instanceof F) return new F(Math.trunc(a.v)); return new Q(a.n / a.d); }
function nround(a) { // Racket: auf gerade Zahl runden
  if (a instanceof F) { const f = Math.floor(a.v), r = a.v - f; let res = r < 0.5 ? f : r > 0.5 ? f + 1 : (f % 2 === 0 ? f : f + 1); return new F(res); }
  const fl = nfloor(a), r = nsub(a, fl), c = ncmp(r, new Q(1n, 2n));
  if (c < 0) return fl; if (c > 0) return nadd(fl, ONE);
  return (fl.n % 2n === 0n) ? fl : nadd(fl, ONE);
}
function nsqrtExact(a) { // exakte Wurzel oder null
  if (!(a instanceof Q) || a.n < 0n) return null;
  const r = x => { if (x < 2n) return x; let y = BigInt(Math.floor(Math.sqrt(Number(x)))); while (y * y > x) y--; while ((y + 1n) * (y + 1n) <= x) y++; return y; };
  const n = r(a.n), d = r(a.d);
  return (n * n === a.n && d * d === a.d) ? new Q(n, d) : null;
}
function nexpt(a, b) {
  if (a instanceof Q && isExactInt(b)) {
    let e = b.n; if (e >= 0n) return new Q(a.n ** e, a.d ** e);
    if (a.n === 0n) err('expt: Division durch Null');
    e = -e; return new Q(a.d ** e, a.n ** e);
  }
  return new F(Math.pow(toF(a), toF(b)));
}
function parseNumber(s) {
  let inexact = false, exact = false;
  if (/^#i/i.test(s)) { inexact = true; s = s.slice(2); } else if (/^#e/i.test(s)) { exact = true; s = s.slice(2); }
  let m;
  if ((m = /^([+-]?\d+)\/(\d+)$/.exec(s))) { if (BigInt(m[2]) === 0n) return null; const q = new Q(BigInt(m[1]), BigInt(m[2])); return inexact ? new F(toF(q)) : q; }
  if ((m = /^([+-]?)(\d*)(?:\.(\d*))?(?:[eE]([+-]?\d+))?$/.exec(s)) && (m[2] || m[3])) {
    const sign = m[1] === '-' ? -1n : 1n, ip = m[2] || '0', fp = m[3] || '', ex = m[4] ? parseInt(m[4], 10) : 0;
    let n = BigInt(ip + fp) * sign, d = 10n ** BigInt(fp.length);
    if (ex > 0) n *= 10n ** BigInt(ex); else if (ex < 0) d *= 10n ** BigInt(-ex);
    const q = new Q(n, d);
    return inexact ? new F(toF(q)) : q;
  }
  if (s === '+inf.0') return new F(Infinity); if (s === '-inf.0') return new F(-Infinity); if (s === '+nan.0') return new F(NaN);
  return null;
}
function fmtFloat(v) {
  if (v === Infinity) return '+inf.0'; if (v === -Infinity) return '-inf.0'; if (Number.isNaN(v)) return '+nan.0';
  let s = String(v); if (!/[.e]/.test(s)) s += '.0';
  s = s.replace(/e\+?/, 'e'); return s;
}
// exakte Zahl als Dezimalzahl mit Periode (wie DrRacket in den Lehrsprachen)
const OVER = '\u0305';
function fmtExact(q, mode) {
  if (q.d === 1n) return q.n.toString();
  if (mode === 'frac') return q.n.toString() + '/' + q.d.toString();
  const neg = q.n < 0n; let n = neg ? -q.n : q.n; const d = q.d;
  const ip = n / d; let r = n % d;
  const digits = [], seen = new Map();
  let rep = -1;
  while (r !== 0n && digits.length < 60) {
    if (seen.has(r)) { rep = seen.get(r); break; }
    seen.set(r, digits.length); r *= 10n; digits.push((r / d).toString()); r %= d;
  }
  if (r !== 0n && rep < 0) return (neg ? '-' : '') + n.toString() + '/' + d.toString(); // Periode zu lang
  let frac;
  if (rep >= 0) frac = digits.slice(0, rep).join('') + digits.slice(rep).map(c => c + OVER).join('');
  else frac = digits.join('');
  return (neg ? '-' : '') + ip.toString() + '.' + frac;
}

/* ------------------------------------------------------------------ */
/* Laufzeitwerte                                                       */
/* ------------------------------------------------------------------ */
class Sym { constructor(name) { this.name = name; } }
const SYMS = new Map();
function sym(n) { let s = SYMS.get(n); if (!s) { s = new Sym(n); SYMS.set(n, s); } return s; }
const EMPTY = { empty: true, toString() { return "'()"; } };
class Pair { constructor(a, d) { this.first = a; this.rest = d; } }
class Str { constructor(s) { this.s = s; } } // Zeichenketten
class Closure { constructor(lam, env, name) { this.lam = lam; this.env = env; this.name = name || null; } }
class Prim { constructor(name, min, max, fn) { this.name = name; this.min = min; this.max = max; this.fn = fn; } }
class StructType { constructor(name, fields) { this.name = name; this.fields = fields; } }
class StructVal { constructor(type, vals) { this.type = type; this.vals = vals; } }
const VOID = { void: true };
const UNDEF = { undef: true };

const isList = v => { while (v instanceof Pair) v = v.rest; return v === EMPTY; };
function listToArr(v) { const a = []; while (v instanceof Pair) { a.push(v.first); v = v.rest; } return a; }
function arrToList(a, tail) { let r = tail || EMPTY; for (let i = a.length - 1; i >= 0; i--) r = new Pair(a[i], r); return r; }
const isProc = v => v instanceof Closure || v instanceof Prim;

/* ------------------------------------------------------------------ */
/* Ausgabe von Werten                                                  */
/* ------------------------------------------------------------------ */
const OPT = { style: 'list', frac: 'dec' }; // style: 'list' => (list 1 2), 'quote' => '(1 2)
function show(v, opt) {
  opt = opt || OPT;
  return showV(v, opt, false);
}
function canQuote(v) {
  if (v instanceof Pair) { while (v instanceof Pair) { if (!canQuote(v.first)) return false; v = v.rest; } return true; }
  return !(v instanceof StructVal || isProc(v));
}
function showV(v, opt, q) { // q: innerhalb eines quote-Ausdrucks
  if (v instanceof Q) return fmtExact(v, opt.frac);
  if (v instanceof F) return '#i' + fmtFloat(v.v);
  if (v === true) return '#true';
  if (v === false) return '#false';
  if (v instanceof Sym) return (q ? '' : "'") + v.name;
  if (v instanceof Str) return JSON.stringify(v.s);
  if (v === EMPTY) return q ? '()' : "'()";
  if (v instanceof Pair) {
    const items = listToArr(v);
    if (q) return '(' + items.map(x => showV(x, opt, true)).join(' ') + ')';
    if (opt.style === 'quote' && canQuote(v)) return "'(" + items.map(x => showV(x, opt, true)).join(' ') + ')';
    return '(list ' + items.map(x => showV(x, opt, false)).join(' ') + ')';
  }
  if (v instanceof StructVal) return '(make-' + v.type.name + (v.vals.length ? ' ' : '') + v.vals.map(x => showV(x, opt, false)).join(' ') + ')';
  if (v instanceof Prim) return v.name;
  if (v instanceof Closure) return v.name ? v.name : '(lambda (' + v.lam.params.map((p, k) => 'a' + (k + 1)).join(' ') + ') ...)';
  if (v === VOID) return '(void)';
  return String(v);
}
function typeOf(v) {
  if (isNum(v)) return 'Zahl';
  if (v === true || v === false) return 'Boolescher Wert';
  if (v instanceof Sym) return 'Symbol';
  if (v instanceof Str) return 'Zeichenkette';
  if (v === EMPTY) return 'Liste (leer)';
  if (v instanceof Pair) return 'Liste';
  if (v instanceof StructVal) return 'Struktur ' + v.type.name;
  if (v instanceof Prim) return 'primitive Funktion';
  if (v instanceof Closure) return 'Funktion';
  return '';
}

/* ------------------------------------------------------------------ */
/* Reader                                                              */
/* ------------------------------------------------------------------ */
const OPEN = { '(': ')', '[': ']', '{': '}' };
const CLOSE = { ')': '(', ']': '[', '}': '{' };
function read(text) {
  let i = 0; const n = text.length; const out = [];
  function ws() {
    for (;;) {
      if (i >= n) return;
      const c = text[i];
      if (c === ';') { while (i < n && text[i] !== '\n') i++; continue; }
      if (c === '#' && text[i + 1] === '|') { const s = i; let depth = 1; i += 2; while (i < n && depth) { if (text[i] === '|' && text[i + 1] === '#') { depth--; i += 2; } else if (text[i] === '#' && text[i + 1] === '|') { depth++; i += 2; } else i++; } if (depth) err('Lesefehler: Block-Kommentar #| ... |# wird nie geschlossen', { s, e: s + 2 }); continue; }
      if (c === '#' && text[i + 1] === ';') { i += 2; datum(); continue; }
      if (/\s/.test(c)) { i++; continue; }
      return;
    }
  }
  function datum() {
    ws();
    if (i >= n) err('Lesefehler: Ausdruck fehlt am Ende', { s: n - 1, e: n });
    const s = i, c = text[i];
    if (OPEN[c]) {
      i++; const xs = [];
      for (;;) {
        ws();
        if (i >= n) err('Lesefehler: Die Klammer ' + c + ' wird nie geschlossen. Es fehlt ein ' + OPEN[c], { s, e: s + 1 }, 'Zähle die Klammern: Jede öffnende Klammer braucht eine passende schließende. Der Editor markiert dir die zugehörige Klammer, wenn der Cursor daneben steht.');
        const d = text[i];
        if (CLOSE[d]) {
          if (d !== OPEN[c]) err('Lesefehler: ' + c + ' wurde mit ' + d + ' geschlossen – erwartet war ' + OPEN[c], { s: i, e: i + 1 }, 'Runde und eckige Klammern dürfen nicht gemischt werden: ( gehört zu ), [ gehört zu ].');
          i++; return { k: 'list', xs, s, e: i, br: c };
        }
        xs.push(datum());
      }
    }
    if (CLOSE[c]) { i++; err('Lesefehler: Unerwartete schließende Klammer ' + c, { s, e: i }, 'Hier steht eine Klammer zu viel. Lösche sie oder suche die fehlende öffnende Klammer.'); }
    if (c === "'" ) { i++; const d = datum(); return { k: 'list', xs: [{ k: 'id', name: 'quote', s, e: s + 1 }, d], s, e: d.e, br: '(' , quoteSugar: true}; }
    if (c === '`' || c === ',') { i++; err('Lesefehler: ' + c + ' (Quasiquote) wird in dieser Lehrsprache nicht unterstützt', { s, e: i }); }
    if (c === '"') {
      i++; let str = '';
      while (i < n && text[i] !== '"') {
        if (text[i] === '\\') { i++; const e = text[i]; str += e === 'n' ? '\n' : e === 't' ? '\t' : e; i++; }
        else str += text[i++];
      }
      if (i >= n) err('Lesefehler: Zeichenkette wird nicht mit " geschlossen', { s, e: s + 1 });
      i++; return { k: 'lit', v: new Str(str), s, e: i };
    }
    // Atom
    let j = i;
    if (c === '#' && text[i + 1] === '\\') { j = i + 3; while (j < n && /[a-z]/i.test(text[j])) j++; i = j; err('Zeichen (#\\x) werden hier nicht unterstützt – nutze Zeichenketten "x"', { s, e: j }); }
    while (j < n && !/[\s()\[\]{}";']/.test(text[j])) j++;
    if (text[j] === "'" && j > i) { /* z. B. a'b – trennt */ }
    const tok = text.slice(i, j); i = j;
    if (tok === '#true' || tok === '#t' || tok === '#T') return { k: 'lit', v: true, s, e: i };
    if (tok === '#false' || tok === '#f' || tok === '#F') return { k: 'lit', v: false, s, e: i };
    const num = parseNumber(tok);
    if (num) return { k: 'lit', v: num, s, e: i };
    if (tok[0] === '#') err('Lesefehler: unbekannte Schreibweise ' + tok, { s, e: i });
    if (tok === '.') err('Lesefehler: Ein einzelner Punkt ist hier nicht erlaubt', { s, e: i }, 'Paare wie (1 . 2) gibt es in dieser Lehrsprache nicht – nutze Listen.');
    return { k: 'id', name: tok, s, e: i };
  }
  // DrRacket-Kopfzeilen (#reader / #lang) überspringen
  const hdr = /^(;[^\n]*\n)*\s*#(reader|lang)[^\n]*\n?/.exec(text);
  if (hdr) i = hdr[0].length;
  for (;;) { ws(); if (i >= n) break; out.push(datum()); }
  return out;
}

/* Syntax → Datum (für quote) */
function syn2datum(x) {
  if (x.k === 'lit') return x.v;
  if (x.k === 'id') {
    if (x.name === 'empty') return sym('empty');
    return sym(x.name);
  }
  return arrToList(x.xs.map(syn2datum));
}

/* ------------------------------------------------------------------ */
/* Analyse: Syntax → AST                                               */
/* ------------------------------------------------------------------ */
const KEYWORDS = new Set(['define', 'lambda', 'λ', 'cond', 'else', 'if', 'and', 'or', 'let', 'let*', 'letrec', 'local', 'quote', 'define-struct', 'check-expect', 'check-within', 'check-member-of', 'check-range', 'check-error', 'check-satisfied', 'require', 'when', 'unless']);
const isId = x => x && x.k === 'id';
function sp(x) { return { s: x.s, e: x.e }; }
function head(x) { return x.k === 'list' && x.xs.length && isId(x.xs[0]) ? x.xs[0].name : null; }

function analyze(x, ctx) {
  if (x.k === 'lit') return { T: 'const', v: x.v, src: sp(x) };
  if (x.k === 'id') {
    if (x.name === 'else') err('else: darf nur als letzte Frage in einem cond stehen', sp(x));
    if (KEYWORDS.has(x.name) && x.name !== 'λ') err(x.name + ': ist ein Schlüsselwort und braucht eine öffnende Klammer davor, z. B. (' + x.name + ' ...)', sp(x));
    if (x.name === 'empty') return { T: 'const', v: EMPTY, src: sp(x), lit: 'empty' };
    if (x.name === 'true') return { T: 'const', v: true, src: sp(x) };
    if (x.name === 'false') return { T: 'const', v: false, src: sp(x) };
    return { T: 'var', name: x.name, src: sp(x) };
  }
  // Liste
  if (x.xs.length === 0) err('Funktionsaufruf: Nach der öffnenden Klammer fehlt eine Funktion. () ist leer', sp(x), "Die leere Liste schreibt man als '() oder empty.");
  const h = head(x), xs = x.xs;
  switch (h) {
    case 'quote': {
      if (xs.length !== 2) err('quote: erwartet genau einen Ausdruck', sp(x));
      return { T: 'const', v: syn2datum(xs[1]), src: sp(x) };
    }
    case 'lambda': case 'λ': {
      if (xs.length < 3) err(h + ': erwartet Parameter in Klammern und einen Rumpf, z. B. (lambda [x] (* x x))', sp(x));
      if (xs.length > 3) err(h + ': erwartet genau einen Ausdruck als Rumpf, hat aber ' + (xs.length - 2) + ' gefunden', sp(xs[3]), 'Vermutlich ist eine Klammer zu früh geschlossen oder zu spät geöffnet.');
      const ps = xs[1];
      if (ps.k !== 'list') err(h + ': die Parameter müssen in Klammern stehen, z. B. [x y]', sp(ps));
      const params = ps.xs.map(p => { if (!isId(p)) err(h + ': Parameter müssen Namen sein, gefunden: ' + srcText(p), sp(p)); if (KEYWORDS.has(p.name)) err(h + ': ' + p.name + ' ist ein Schlüsselwort und kann kein Parameter sein', sp(p)); return p.name; });
      const dup = params.find((p, k) => params.indexOf(p) !== k); if (dup) err(h + ': Der Parameter ' + dup + ' kommt doppelt vor', sp(ps));
      return { T: 'lambda', params, body: analyze(xs[2], ctx), src: sp(x) };
    }
    case 'cond': {
      if (xs.length < 2) err('cond: erwartet mindestens eine Klausel [frage antwort]', sp(x));
      const clauses = xs.slice(1).map((c, k) => {
        if (c.k !== 'list') err('cond: erwartet eine Klausel der Form [frage antwort], gefunden: ' + srcText(c), sp(c));
        if (c.xs.length !== 2) err('cond: eine Klausel braucht genau eine Frage und eine Antwort, hier sind es ' + c.xs.length + ' Teile', sp(c), c.xs.length > 2 ? 'Prüfe die Klammern: Steht die Antwort wirklich als EIN Ausdruck in der Klausel?' : 'Es fehlt die Antwort zur Frage.');
        if (isId(c.xs[0]) && c.xs[0].name === 'else') {
          if (k !== xs.length - 2) err('cond: else muss die letzte Klausel sein', sp(c));
          return { isElse: true, test: null, body: analyze(c.xs[1], ctx), src: sp(c) };
        }
        return { isElse: false, test: analyze(c.xs[0], ctx), body: analyze(c.xs[1], ctx), src: sp(c) };
      });
      return { T: 'cond', clauses, src: sp(x) };
    }
    case 'if': {
      if (xs.length !== 4) err('if: erwartet genau drei Teile: (if frage dann sonst), gefunden: ' + (xs.length - 1), sp(x));
      return { T: 'if', test: analyze(xs[1], ctx), then: analyze(xs[2], ctx), else: analyze(xs[3], ctx), src: sp(x) };
    }
    case 'and': case 'or': {
      if (xs.length < 3) err(h + ': erwartet mindestens zwei Ausdrücke', sp(x));
      return { T: h, xs: xs.slice(1).map(e => analyze(e, ctx)), src: sp(x) };
    }
    case 'let': case 'let*': case 'letrec': {
      if (xs.length !== 3) err(h + ': erwartet Bindungen und genau einen Rumpf: (' + h + ' [(name ausdruck) ...] rumpf)', sp(x));
      if (xs[1].k !== 'list') err(h + ': die Bindungen müssen in Klammern stehen', sp(xs[1]));
      const binds = xs[1].xs.map(b => {
        if (b.k !== 'list' || b.xs.length !== 2 || !isId(b.xs[0])) err(h + ': eine Bindung hat die Form (name ausdruck), gefunden: ' + srcText(b), sp(b));
        return { name: b.xs[0].name, init: analyze(b.xs[1], ctx) };
      });
      if (h !== 'let*') { const nm = binds.map(b => b.name); const dup = nm.find((p, k) => nm.indexOf(p) !== k); if (dup) err(h + ': ' + dup + ' wird doppelt gebunden', sp(xs[1])); }
      if (h === 'letrec') binds.forEach(b => { if (b.init.T === 'lambda') b.init.fname = b.name; });
      return { T: 'let', kind: h, binds, body: analyze(xs[2], ctx), src: sp(x) };
    }
    case 'local': {
      if (xs.length !== 3) err('local: erwartet Definitionen in eckigen Klammern und einen Rumpf: (local [(define ...)] rumpf)', sp(x));
      if (xs[1].k !== 'list') err('local: die Definitionen müssen in Klammern stehen', sp(xs[1]));
      const defs = xs[1].xs.map(d => { const t = analyzeTop(d, true); if (t.kind !== 'define' && t.kind !== 'struct') err('local: hier sind nur Definitionen erlaubt', sp(d)); return t; });
      return { T: 'local', defs, body: analyze(xs[2], ctx), src: sp(x) };
    }
    case 'define': case 'define-struct':
      err(h + ': Definitionen sind nur ganz außen im Programm (oder in local) erlaubt, nicht mitten in einem Ausdruck', sp(x));
    case 'check-expect': case 'check-within': case 'check-member-of': case 'check-range': case 'check-error': case 'check-satisfied':
      err(h + ': Tests dürfen nur ganz außen im Programm stehen', sp(x));
    case 'else': err('else: darf nur in einem cond stehen', sp(x));
    case 'when': case 'unless': err(h + ' gibt es in dieser Lehrsprache nicht. Nutze cond oder if', sp(x));
  }
  return { T: 'app', fn: analyze(xs[0], ctx), args: xs.slice(1).map(a => analyze(a, ctx)), src: sp(x) };
}
let SRC_TEXT = '';
function srcText(x) { return SRC_TEXT.slice(x.s, x.e); }

function analyzeTop(x, inLocal) {
  const h = head(x);
  if (h === 'define') {
    const xs = x.xs;
    if (xs.length < 3) err('define: erwartet einen Namen und einen Ausdruck: (define name ausdruck)', sp(x));
    if (xs[1].k === 'list') { // (define (f x) body)
      const sig = xs[1].xs;
      if (!sig.length || !isId(sig[0])) err('define: erwartet einen Funktionsnamen nach der Klammer', sp(xs[1]));
      if (xs.length !== 3) err('define: erwartet genau einen Ausdruck als Funktionsrumpf, gefunden: ' + (xs.length - 2), sp(x), 'Prüfe die Klammern im Funktionsrumpf.');
      const lamSyn = { k: 'list', xs: [{ k: 'id', name: 'lambda', s: x.s, e: x.s }, { k: 'list', xs: sig.slice(1), s: xs[1].s, e: xs[1].e }, xs[2]], s: x.s, e: x.e };
      const lam = analyze(lamSyn); lam.fname = sig[0].name;
      checkDefName(sig[0]);
      return { kind: 'define', name: sig[0].name, expr: lam, src: sp(x), nameSrc: sp(sig[0]) };
    }
    if (!isId(xs[1])) err('define: erwartet einen Namen, gefunden: ' + srcText(xs[1]), sp(xs[1]));
    checkDefName(xs[1]);
    if (xs.length !== 3) err('define: erwartet genau einen Ausdruck nach dem Namen ' + xs[1].name + ', gefunden: ' + (xs.length - 2), sp(x), 'Wenn du eine Funktion definieren willst: (define ' + xs[1].name + ' (lambda [x] ...))');
    const expr = analyze(xs[2]);
    if (expr.T === 'lambda') expr.fname = xs[1].name;
    return { kind: 'define', name: xs[1].name, expr, src: sp(x), nameSrc: sp(xs[1]) };
  }
  if (h === 'define-struct') {
    const xs = x.xs;
    if (xs.length !== 3 || !isId(xs[1]) || xs[2].k !== 'list') err('define-struct: erwartet (define-struct name [feld1 feld2 ...])', sp(x));
    const fields = xs[2].xs.map(f => { if (!isId(f)) err('define-struct: Feldnamen müssen Namen sein', sp(f)); return f.name; });
    return { kind: 'struct', name: xs[1].name, fields, src: sp(x) };
  }
  if (inLocal) err('local: hier sind nur Definitionen (define ...) erlaubt', sp(x));
  if (h === 'require') return { kind: 'skip', src: sp(x) };
  if (h && h.startsWith('check-')) {
    const xs = x.xs, n = xs.length - 1;
    const need = { 'check-expect': [2, 2], 'check-within': [3, 3], 'check-member-of': [2, 99], 'check-range': [3, 3], 'check-error': [1, 2], 'check-satisfied': [2, 2] }[h];
    if (!need) err(h + ': unbekannte Testprozedur', sp(x));
    if (n < need[0] || n > need[1]) err(h + ': erwartet ' + (need[0] === need[1] ? need[0] : need[0] + '–' + need[1]) + ' Ausdrücke, gefunden: ' + n, sp(x));
    return { kind: 'test', which: h, args: xs.slice(1).map(a => analyze(a)), src: sp(x) };
  }
  return { kind: 'expr', expr: analyze(x), src: sp(x) };
}
function checkDefName(id) {
  if (KEYWORDS.has(id.name)) err('define: ' + id.name + ' ist ein Schlüsselwort und kann nicht neu definiert werden', sp(id));
  if (id.name === 'empty' || id.name === 'true' || id.name === 'false') err('define: ' + id.name + ' kann nicht neu definiert werden', sp(id));
}

/* ------------------------------------------------------------------ */
/* Umgebung                                                            */
/* ------------------------------------------------------------------ */
class Env {
  constructor(parent) { this.vars = new Map(); this.parent = parent || null; }
  lookup(name, src) {
    let e = this;
    while (e) { if (e.vars.has(name)) { const v = e.vars.get(name); if (v === UNDEF) err(name + ': Dieser Name wird benutzt, bevor er definiert ist', src, 'In Racket wird ein Programm von oben nach unten ausgewertet. Definiere ' + name + ' weiter oben – oder benutze es nur innerhalb einer Funktion.'); return v; } e = e.parent; }
    const sug = suggest(name, this);
    err(name + ': Dieser Name ist nicht definiert', src, (sug ? 'Meintest du ' + sug + '? ' : '') + 'Prüfe die Schreibweise. Symbole schreibt man mit Hochkomma: \'' + name + '. Funktionen müssen vor dem Start definiert sein.');
  }
  has(name) { let e = this; while (e) { if (e.vars.has(name)) return true; e = e.parent; } return false; }
  define(name, v) { this.vars.set(name, v); }
  root() { let e = this; while (e.parent) e = e.parent; return e; }
}
function suggest(name, env) {
  const names = []; let e = env; while (e) { for (const k of e.vars.keys()) names.push(k); e = e.parent; }
  let best = null, bd = 3;
  for (const k of names) { const d = lev(name.toLowerCase(), k.toLowerCase()); if (d < bd) { bd = d; best = k; } }
  return best && best !== name ? best : null;
}
function lev(a, b) { if (Math.abs(a.length - b.length) > 2) return 9; const m = []; for (let i = 0; i <= a.length; i++) { m[i] = [i]; for (let j = 1; j <= b.length; j++) m[i][j] = i === 0 ? j : Math.min(m[i - 1][j] + 1, m[i][j - 1] + 1, m[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1)); } return m[a.length][b.length]; }

/* ------------------------------------------------------------------ */
/* Evaluator                                                           */
/* ------------------------------------------------------------------ */
const LIMIT = { steps: 4000000, trace: 3000 };
let budget = 0;
let TRACE = null;   // {events:[], stack:[], on:bool}
let CUR_SRC = null;

function argName(i) { return ['1.', '2.', '3.', '4.', '5.', '6.'][i] || (i + 1) + '.'; }

function checkBool(v, who, src) {
  if (v !== true && v !== false) err(who + ': Die Frage ergab keinen Wahrheitswert, sondern ' + show(v), src, 'Eine Frage (Bedingung) muss #true oder #false liefern, z. B. (< x 5) oder (empty? l).');
  return v;
}

function ev(x, env) {
  for (;;) {
    if (++budget > LIMIT.steps) err('Abbruch: Das Programm läuft zu lange (vermutlich eine Endlos-Rekursion)', x.src, 'Prüfe, ob deine Rekursion einen Basisfall erreicht: Wird die Liste/Zahl bei jedem Aufruf wirklich kleiner?');
    switch (x.T) {
      case 'const': return x.v;
      case 'var': return env.lookup(x.name, x.src);
      case 'lambda': return new Closure(x, env, x.fname || null);
      case 'cond': {
        let next = null;
        for (const c of x.clauses) {
          if (c.isElse) { next = c.body; break; }
          if (checkBool(ev(c.test, env), 'cond', c.test.src)) { next = c.body; break; }
        }
        if (!next) err('cond: Alle Fragen ergaben #false', x.src, 'Kein Fall hat gepasst. Ergänze einen fehlenden Fall oder eine else-Klausel.');
        x = next; continue;
      }
      case 'if': x = checkBool(ev(x.test, env), 'if', x.test.src) ? x.then : x.else; continue;
      case 'and': {
        let k = 0; for (; k < x.xs.length - 1; k++) { if (!checkBool(ev(x.xs[k], env), 'and', x.xs[k].src)) return false; }
        return checkBool(ev(x.xs[k], env), 'and', x.xs[k].src);
      }
      case 'or': {
        let k = 0; for (; k < x.xs.length - 1; k++) { if (checkBool(ev(x.xs[k], env), 'or', x.xs[k].src)) return true; }
        return checkBool(ev(x.xs[k], env), 'or', x.xs[k].src);
      }
      case 'let': {
        if (x.kind === 'let') { const ne = new Env(env); const vals = x.binds.map(b => ev(b.init, env)); x.binds.forEach((b, k) => ne.define(b.name, vals[k])); env = ne; }
        else if (x.kind === 'let*') { for (const b of x.binds) { const v = ev(b.init, env); const ne = new Env(env); ne.define(b.name, v); env = ne; } }
        else { const ne = new Env(env); x.binds.forEach(b => ne.define(b.name, UNDEF)); x.binds.forEach(b => { const v = ev(b.init, ne); if (v instanceof Closure && !v.name) v.name = b.name; ne.define(b.name, v); }); env = ne; }
        x = x.body; continue;
      }
      case 'local': {
        const ne = new Env(env);
        x.defs.forEach(d => { if (d.kind === 'define') ne.define(d.name, UNDEF); });
        for (const d of x.defs) runDef(d, ne);
        env = ne; x = x.body; continue;
      }
      case 'app': {
        const f = ev(x.fn, env);
        const args = new Array(x.args.length);
        for (let k = 0; k < args.length; k++) args[k] = ev(x.args[k], env);
        if (f instanceof Prim) return callPrim(f, args, x.src);
        if (f instanceof Closure) {
          checkArity(f, args, x.src);
          const ne = new Env(f.env);
          f.lam.params.forEach((p, k) => ne.define(p, args[k]));
          if (TRACE && f.name) traceCall(f, args, x.src, true);
          // Tail-Call: der aktuelle Frame wird ersetzt (kein Stapelwachstum)
          env = ne; x = f.lam.body; continue;
        }
        err('Funktionsaufruf: Nach der öffnenden Klammer muss eine Funktion stehen, gefunden: ' + show(f), x.fn.src,
          isNum(f) ? 'Eine Zahl ist keine Funktion. Steht da vielleicht eine Klammer zu viel, z. B. ((+ 1 2)) statt (+ 1 2)?' : 'Nur Funktionen können aufgerufen werden.');
      }
      default: err('Interner Fehler: unbekannter Ausdruck ' + x.T, x.src);
    }
  }
}
// Ausführung eines Funktionsrumpfs als eigener Frame (für Nicht-Tail-Aufrufe)
const evTail = ev;
function evalFrame(x, env) {
  // Jeder Aufruf von ev, der NICHT in Tail-Position steht, bekommt einen Frame,
  // wenn darin eine benannte Funktion aufgerufen wird.
  if (!TRACE) return ev(x, env);
  const depth = TRACE.stack.length;
  const v = ev(x, env);
  while (TRACE.stack.length > depth) { const fr = TRACE.stack.pop(); pushEv({ t: 'ret', id: fr.id, name: fr.name, val: v, depth: TRACE.stack.length }); }
  return v;
}
function pushEv(e) { if (TRACE.events.length < LIMIT.trace) TRACE.events.push(e); else TRACE.truncated = true; }
function traceCall(f, args, src, tail) {
  const depth = TRACE.stack.length;
  const fr = { id: TRACE.nextId++, name: f.name };
  // Tail-Call: Wenn der oberste Frame in derselben ev-Schleife läuft, wird er ersetzt
  const top = TRACE.stack[TRACE.stack.length - 1];
  if (top && top.loop === TRACE.loopToken) {
    TRACE.stack.pop();
    pushEv({ t: 'tail', id: fr.id, from: top.id, name: f.name, params: f.lam.params, args: args.slice(), depth: depth - 1, src });
    fr.loop = TRACE.loopToken; TRACE.stack.push(fr); return;
  }
  fr.loop = TRACE.loopToken;
  pushEv({ t: 'call', id: fr.id, name: f.name, params: f.lam.params, args: args.slice(), depth, src });
  TRACE.stack.push(fr);
}
function checkArity(f, args, src) {
  const n = f.lam.params.length;
  if (args.length !== n) err((f.name || 'Funktion') + ': erwartet ' + n + ' Argument' + (n === 1 ? '' : 'e') + ', bekommen hat sie aber ' + args.length, src,
    'Vergleiche den Aufruf mit der Definition: (lambda [' + f.lam.params.join(' ') + '] ...) – für jeden Parameter brauchst du genau ein Argument.');
}
function callPrim(f, args, src) {
  if (args.length < f.min || args.length > f.max) {
    const want = f.min === f.max ? f.min : (f.max === Infinity ? 'mindestens ' + f.min : f.min + ' bis ' + f.max);
    err(f.name + ': erwartet ' + want + ' Argument' + (f.min === 1 && f.max === 1 ? '' : 'e') + ', bekommen: ' + args.length, src);
  }
  const old = CUR_SRC; CUR_SRC = src;
  try { return f.fn(args, src); } finally { CUR_SRC = old; }
}
// Wird von eingebauten Funktionen höherer Ordnung (map, filter, ...) benutzt
function apply(f, args, src) {
  if (f instanceof Prim) return callPrim(f, args, src);
  if (f instanceof Closure) {
    checkArity(f, args, src);
    const ne = new Env(f.env);
    f.lam.params.forEach((p, k) => ne.define(p, args[k]));
    if (TRACE) {
      const saved = TRACE.loopToken; TRACE.loopToken = {};
      const depth = TRACE.stack.length;
      if (f.name) traceCall(f, args, src, false);
      try { return finishFrames(ev(f.lam.body, ne), depth); } finally { TRACE.loopToken = saved; }
    }
    return ev(f.lam.body, ne);
  }
  err('erwartet eine Funktion, bekommen: ' + show(f), src);
}
function finishFrames(v, depth) {
  while (TRACE.stack.length > depth) { const fr = TRACE.stack.pop(); pushEv({ t: 'ret', id: fr.id, name: fr.name, val: v, depth: TRACE.stack.length }); }
  return v;
}

/* Mit Trace: jede Auswertung eines Arguments ist eine Nicht-Tail-Position.
   Damit der Trace stimmt, ersetzen wir im Trace-Modus ev durch eine Variante,
   die Argumente in eigenen "Schleifen" auswertet. */
function evT(x, env) {
  const saved = TRACE.loopToken; TRACE.loopToken = {};
  const depth = TRACE.stack.length;
  try { return finishFrames(evLoop(x, env), depth); } finally { TRACE.loopToken = saved; }
}
function evLoop(x, env) {
  for (;;) {
    if (++budget > LIMIT.steps) err('Abbruch: Das Programm läuft zu lange (vermutlich eine Endlos-Rekursion)', x.src, 'Prüfe, ob deine Rekursion einen Basisfall erreicht.');
    switch (x.T) {
      case 'const': return x.v;
      case 'var': return env.lookup(x.name, x.src);
      case 'lambda': return new Closure(x, env, x.fname || null);
      case 'cond': {
        let next = null;
        for (const c of x.clauses) { if (c.isElse) { next = c.body; break; } if (checkBool(evT(c.test, env), 'cond', c.test.src)) { next = c.body; break; } }
        if (!next) err('cond: Alle Fragen ergaben #false', x.src, 'Kein Fall hat gepasst. Ergänze einen fehlenden Fall oder eine else-Klausel.');
        x = next; continue;
      }
      case 'if': x = checkBool(evT(x.test, env), 'if', x.test.src) ? x.then : x.else; continue;
      case 'and': { let k = 0; for (; k < x.xs.length - 1; k++) if (!checkBool(evT(x.xs[k], env), 'and', x.xs[k].src)) return false; x = x.xs[k]; const v = evT(x, env); return checkBool(v, 'and', x.src); }
      case 'or': { let k = 0; for (; k < x.xs.length - 1; k++) if (checkBool(evT(x.xs[k], env), 'or', x.xs[k].src)) return true; x = x.xs[k]; const v = evT(x, env); return checkBool(v, 'or', x.src); }
      case 'let': {
        if (x.kind === 'let') { const ne = new Env(env); const vals = x.binds.map(b => evT(b.init, env)); x.binds.forEach((b, k) => ne.define(b.name, vals[k])); env = ne; }
        else if (x.kind === 'let*') { for (const b of x.binds) { const v = evT(b.init, env); const ne = new Env(env); ne.define(b.name, v); env = ne; } }
        else { const ne = new Env(env); x.binds.forEach(b => ne.define(b.name, UNDEF)); x.binds.forEach(b => { const v = evT(b.init, ne); if (v instanceof Closure && !v.name) v.name = b.name; ne.define(b.name, v); }); env = ne; }
        x = x.body; continue;
      }
      case 'local': { const ne = new Env(env); x.defs.forEach(d => { if (d.kind === 'define') ne.define(d.name, UNDEF); }); for (const d of x.defs) runDef(d, ne); env = ne; x = x.body; continue; }
      case 'app': {
        const f = evT(x.fn, env);
        const args = new Array(x.args.length);
        for (let k = 0; k < args.length; k++) args[k] = evT(x.args[k], env);
        if (f instanceof Prim) return callPrim(f, args, x.src);
        if (f instanceof Closure) {
          checkArity(f, args, x.src);
          const ne = new Env(f.env); f.lam.params.forEach((p, k) => ne.define(p, args[k]));
          if (f.name) traceCall(f, args, x.src, true);
          env = ne; x = f.lam.body; continue;
        }
        err('Funktionsaufruf: Nach der öffnenden Klammer muss eine Funktion stehen, gefunden: ' + show(f), x.fn.src);
      }
    }
  }
}
function evalTop(x, env) { return TRACE ? evT(x, env) : ev(x, env); }

function runDef(d, env) {
  if (d.kind === 'define') {
    const v = TRACE ? evT(d.expr, env) : ev(d.expr, env);
    if (v instanceof Closure && !v.name) v.name = d.name;
    env.define(d.name, v);
  } else if (d.kind === 'struct') defineStruct(d, env);
}
function defineStruct(d, env) {
  const T = new StructType(d.name, d.fields), n = d.fields.length;
  const defn = (nm, v) => { env.define(nm, v); };
  defn('make-' + d.name, new Prim('make-' + d.name, n, n, a => new StructVal(T, a.slice())));
  defn(d.name + '?', new Prim(d.name + '?', 1, 1, a => a[0] instanceof StructVal && a[0].type === T));
  d.fields.forEach((f, k) => {
    const nm = d.name + '-' + f;
    defn(nm, new Prim(nm, 1, 1, (a, src) => {
      if (!(a[0] instanceof StructVal) || a[0].type !== T) err(nm + ': erwartet eine Struktur ' + d.name + ' (erzeugt mit make-' + d.name + '), bekommen: ' + show(a[0]), src, 'Selektoren wie ' + nm + ' funktionieren nur auf Werten, die mit make-' + d.name + ' gebaut wurden.');
      return a[0].vals[k];
    }));
  });
}

/* ------------------------------------------------------------------ */
/* Gleichheit                                                          */
/* ------------------------------------------------------------------ */
function equalV(a, b) {
  if (a === b) return true;
  if (isNum(a) && isNum(b)) { if ((a instanceof F) !== (b instanceof F)) return false; return ncmp(a, b) === 0; }
  if (a instanceof Str && b instanceof Str) return a.s === b.s;
  if (a instanceof Pair && b instanceof Pair) { while (a instanceof Pair && b instanceof Pair) { if (!equalV(a.first, b.first)) return false; a = a.rest; b = b.rest; } return equalV(a, b); }
  if (a instanceof StructVal && b instanceof StructVal) return a.type === b.type && a.vals.every((x, k) => equalV(x, b.vals[k]));
  return false;
}
function hasInexact(v) {
  if (v instanceof F) return true;
  if (v instanceof Pair) return listToArr(v).some(hasInexact);
  if (v instanceof StructVal) return v.vals.some(hasInexact);
  return false;
}
function withinV(a, b, d) {
  if (isNum(a) && isNum(b)) return Math.abs(toF(a) - toF(b)) <= toF(d);
  if (a instanceof Pair && b instanceof Pair) { const x = listToArr(a), y = listToArr(b); return x.length === y.length && x.every((v, k) => withinV(v, y[k], d)); }
  if (a instanceof StructVal && b instanceof StructVal) return a.type === b.type && a.vals.every((x, k) => withinV(x, b.vals[k], d));
  return equalV(a, b);
}

/* ------------------------------------------------------------------ */
/* Eingebaute Funktionen                                               */
/* ------------------------------------------------------------------ */
const PRIMS = new Map();
function def(name, min, max, fn) { PRIMS.set(name, new Prim(name, min, max, fn)); }
function needNum(who, v, k, src) { if (!isNum(v)) err(who + ': erwartet eine Zahl als ' + argName(k) + ' Argument, bekommen: ' + show(v), src, typeHint(v)); return v; }
function needInt(who, v, k, src) { needNum(who, v, k, src); if (!isInt(v)) err(who + ': erwartet eine ganze Zahl als ' + argName(k) + ' Argument, bekommen: ' + show(v), src); return v; }
function needList(who, v, k, src) { if (!isList(v)) err(who + ': erwartet eine Liste als ' + argName(k) + ' Argument, bekommen: ' + show(v), src, typeHint(v)); return v; }
function needProc(who, v, k, src) { if (!isProc(v)) err(who + ': erwartet eine Funktion als ' + argName(k) + ' Argument, bekommen: ' + show(v), src, 'Hier muss eine Funktion stehen, z. B. odd? oder (lambda [x] ...).'); return v; }
function needSym(who, v, k, src) { if (!(v instanceof Sym)) err(who + ': erwartet ein Symbol als ' + argName(k) + ' Argument, bekommen: ' + show(v), src); return v; }
function needStr(who, v, k, src) { if (!(v instanceof Str)) err(who + ': erwartet eine Zeichenkette als ' + argName(k) + ' Argument, bekommen: ' + show(v), src); return v; }
function needBool(who, v, k, src) { if (v !== true && v !== false) err(who + ': erwartet einen Wahrheitswert als ' + argName(k) + ' Argument, bekommen: ' + show(v), src); return v; }
function typeHint(v) {
  if (v instanceof Sym) return 'Das ist ein Symbol (mit Hochkomma). Hast du vielleicht ein Hochkomma zu viel geschrieben?';
  if (v === EMPTY) return 'Das ist die leere Liste. Prüfst du vorher mit (empty? ...), ob die Liste leer ist?';
  if (v instanceof Pair) return 'Das ist eine Liste. Vielleicht wolltest du (first ...) davon?';
  if (isProc(v)) return 'Das ist eine Funktion. Hast du vergessen, sie aufzurufen? (f x) statt f';
  return '';
}
const numFold = (name, op, unit) => def(name, unit === null ? 1 : 0, Infinity, (a, src) => {
  a.forEach((v, k) => needNum(name, v, k, src));
  if (a.length === 0) return unit;
  if (a.length === 1 && name === '-') return nneg(a[0]);
  if (a.length === 1 && name === '/') return ndiv(ONE, a[0], src);
  let r = a[0]; for (let k = 1; k < a.length; k++) r = op(r, a[k], src); return r;
});
numFold('+', nadd, ZERO); numFold('*', nmul, ONE); numFold('-', nsub, null); numFold('/', ndiv, null);
const cmpPrim = (name, test) => def(name, 1, Infinity, (a, src) => { a.forEach((v, k) => needNum(name, v, k, src)); for (let k = 0; k + 1 < a.length; k++) if (!test(ncmp(a[k], a[k + 1]))) return false; return true; });
cmpPrim('=', c => c === 0); cmpPrim('<', c => c < 0); cmpPrim('>', c => c > 0); cmpPrim('<=', c => c <= 0); cmpPrim('>=', c => c >= 0);
const n1 = (name, fn) => def(name, 1, 1, (a, src) => fn(needNum(name, a[0], 0, src), src));
n1('abs', x => ncmp(x, ZERO) < 0 ? nneg(x) : x);
n1('add1', x => nadd(x, ONE)); n1('sub1', x => nsub(x, ONE));
n1('sqr', x => nmul(x, x));
n1('sqrt', x => { const e = nsqrtExact(x); if (e) return e; if (toF(x) < 0) err('sqrt: Wurzeln aus negativen Zahlen sind in dieser Lehrsprache nicht vorgesehen'); return new F(Math.sqrt(toF(x))); });
n1('floor', nfloor); n1('ceiling', nceil); n1('round', nround); n1('truncate', ntrunc);
n1('exp', x => (x instanceof Q && x.n === 0n) ? ONE : new F(Math.exp(toF(x))));
n1('log', x => (x instanceof Q && x.n === 1n && x.d === 1n) ? ZERO : new F(Math.log(toF(x))));
n1('sin', x => new F(Math.sin(toF(x)))); n1('cos', x => new F(Math.cos(toF(x)))); n1('tan', x => new F(Math.tan(toF(x))));
n1('exact->inexact', x => new F(toF(x)));
n1('inexact->exact', x => { if (x instanceof Q) return x; const v = x.v; if (Number.isInteger(v)) return qi(v); let d = 1n, n = v; while (!Number.isInteger(n)) { n *= 2; d *= 2n; } return new Q(BigInt(n), d); });
n1('zero?', x => ncmp(x, ZERO) === 0); n1('positive?', x => ncmp(x, ZERO) > 0); n1('negative?', x => ncmp(x, ZERO) < 0);
def('odd?', 1, 1, (a, src) => { needInt('odd?', a[0], 0, src); return a[0] instanceof Q ? (a[0].n % 2n !== 0n) : Math.abs(a[0].v % 2) === 1; });
def('even?', 1, 1, (a, src) => { needInt('even?', a[0], 0, src); return a[0] instanceof Q ? (a[0].n % 2n === 0n) : a[0].v % 2 === 0; });
def('number?', 1, 1, a => isNum(a[0])); def('integer?', 1, 1, a => isNum(a[0]) && isInt(a[0])); def('rational?', 1, 1, a => isNum(a[0]));
def('real?', 1, 1, a => isNum(a[0])); def('exact?', 1, 1, (a, s) => needNum('exact?', a[0], 0, s) instanceof Q); def('inexact?', 1, 1, (a, s) => needNum('inexact?', a[0], 0, s) instanceof F);
def('natural?', 1, 1, a => isNum(a[0]) && isExactInt(a[0]) && a[0].n >= 0n);
const intOp = (name, fn) => def(name, 2, 2, (a, src) => {
  const x = needInt(name, a[0], 0, src), y = needInt(name, a[1], 1, src);
  if (ncmp(y, ZERO) === 0) err(name + ': Division durch Null', src);
  if (x instanceof Q && y instanceof Q) return new Q(fn(x.n, y.n)); return new F(Number(fn(BigInt(toF(x)), BigInt(toF(y)))));
});
intOp('quotient', (x, y) => x / y); intOp('remainder', (x, y) => x % y); intOp('modulo', (x, y) => { const r = x % y; return (r !== 0n && ((r < 0n) !== (y < 0n))) ? r + y : r; });
def('max', 1, Infinity, (a, src) => { a.forEach((v, k) => needNum('max', v, k, src)); let r = a[0]; a.forEach(v => { if (ncmp(v, r) > 0) r = v; }); return a.some(v => v instanceof F) ? new F(toF(r)) : r; });
def('min', 1, Infinity, (a, src) => { a.forEach((v, k) => needNum('min', v, k, src)); let r = a[0]; a.forEach(v => { if (ncmp(v, r) < 0) r = v; }); return a.some(v => v instanceof F) ? new F(toF(r)) : r; });
def('expt', 2, 2, (a, src) => nexpt(needNum('expt', a[0], 0, src), needNum('expt', a[1], 1, src)));
def('gcd', 0, Infinity, (a, src) => { let r = 0n; a.forEach((v, k) => { needInt('gcd', v, k, src); r = bgcd(r, v.n); }); return new Q(r); });
def('lcm', 0, Infinity, (a, src) => { let r = 1n; a.forEach((v, k) => { needInt('lcm', v, k, src); const n = v.n < 0n ? -v.n : v.n; r = n === 0n ? 0n : r * n / bgcd(r, n); }); return new Q(r); });
def('random', 1, 1, (a, src) => { needInt('random', a[0], 0, src); return qi(Math.floor(Math.random() * toF(a[0]))); });
def('number->string', 1, 1, (a, src) => new Str(show(needNum('number->string', a[0], 0, src), { style: 'list', frac: 'frac' }).replace(/^#i/, '')));
def('string->number', 1, 1, (a, src) => parseNumber(needStr('string->number', a[0], 0, src).s) || false);
// Boolesche Werte
def('not', 1, 1, (a, src) => !needBool('not', a[0], 0, src));
def('boolean?', 1, 1, a => a[0] === true || a[0] === false);
def('false?', 1, 1, a => a[0] === false);
def('boolean=?', 2, 2, (a, src) => needBool('boolean=?', a[0], 0, src) === needBool('boolean=?', a[1], 1, src));
// Symbole & Zeichenketten
def('symbol?', 1, 1, a => a[0] instanceof Sym);
def('symbol=?', 2, 2, (a, src) => needSym('symbol=?', a[0], 0, src) === needSym('symbol=?', a[1], 1, src));
def('symbol->string', 1, 1, (a, src) => new Str(needSym('symbol->string', a[0], 0, src).name));
def('string->symbol', 1, 1, (a, src) => sym(needStr('string->symbol', a[0], 0, src).s));
def('string?', 1, 1, a => a[0] instanceof Str);
def('string-append', 0, Infinity, (a, src) => new Str(a.map((v, k) => needStr('string-append', v, k, src).s).join('')));
def('string-length', 1, 1, (a, src) => qi(needStr('string-length', a[0], 0, src).s.length));
def('string=?', 2, Infinity, (a, src) => a.every((v, k) => needStr('string=?', v, k, src).s === a[0].s));
def('string<?', 2, 2, (a, src) => needStr('string<?', a[0], 0, src).s < needStr('string<?', a[1], 1, src).s);
def('string-upcase', 1, 1, (a, src) => new Str(needStr('string-upcase', a[0], 0, src).s.toUpperCase()));
def('string-downcase', 1, 1, (a, src) => new Str(needStr('string-downcase', a[0], 0, src).s.toLowerCase()));
def('substring', 2, 3, (a, src) => { const s = needStr('substring', a[0], 0, src).s; const i = Number(needInt('substring', a[1], 1, src).n); const j = a[2] ? Number(needInt('substring', a[2], 2, src).n) : s.length; if (i < 0 || j > s.length || i > j) err('substring: Index außerhalb der Zeichenkette', src); return new Str(s.slice(i, j)); });
def('string-contains?', 2, 2, (a, src) => needStr('string-contains?', a[1], 1, src).s.includes(needStr('string-contains?', a[0], 0, src).s));
def('equal?', 2, 2, a => equalV(a[0], a[1]));
def('eq?', 2, 2, a => a[0] === a[1] || (isNum(a[0]) && isNum(a[1]) && equalV(a[0], a[1])));
def('eqv?', 2, 2, a => a[0] === a[1] || (isNum(a[0]) && isNum(a[1]) && equalV(a[0], a[1])));
def('equal~?', 3, 3, a => withinV(a[0], a[1], a[2]));
def('identity', 1, 1, a => a[0]);
// Listen
def('cons', 2, 2, (a, src) => {
  if (!isList(a[1])) err('cons: Das zweite Argument muss eine Liste sein, bekommen: ' + show(a[1]), src, 'In der Lehrsprache hängt cons ein Element VORNE an eine Liste: (cons 1 (list 2 3)). Paare wie (cons 3 4) gibt es hier nicht – das geht nur im „vollen" Racket.');
  return new Pair(a[0], a[1]);
});
const sel = (name, k, what) => def(name, 1, 1, (a, src) => {
  let v = a[0];
  if (!isList(v)) err(name + ': erwartet eine nicht-leere Liste, bekommen: ' + show(v), src, typeHint(v));
  for (let i = 0; i < k; i++) { if (!(v instanceof Pair)) break; v = v.rest; }
  if (!(v instanceof Pair) && k === 0) err(name + ': erwartet eine nicht-leere Liste, bekommen: ' + show(a[0]), src, a[0] === EMPTY ? 'Die Liste ist leer. Prüfe vorher mit (empty? ...) – das ist genau der Basisfall deiner Rekursion!' : '');
  if (!(v instanceof Pair)) err(name + ': erwartet eine Liste mit mindestens ' + (k + 1) + ' Element' + (k ? 'en' : '') + ', bekommen: ' + show(a[0]), src, a[0] === EMPTY ? 'Die Liste ist leer. Prüfe vorher mit (empty? ...) – das ist genau der Basisfall deiner Rekursion!' : '');
  return what === 'rest' ? v.rest : v.first;
});
sel('first', 0); sel('second', 1); sel('third', 2); sel('fourth', 3); sel('fifth', 4); sel('rest', 0, 'rest');
sel('car', 0); sel('cdr', 0, 'rest'); sel('cadr', 1); sel('caddr', 2); sel('cddr', 1, 'rest');
def('last', 1, 1, (a, src) => { needList('last', a[0], 0, src); if (a[0] === EMPTY) err('last: erwartet eine nicht-leere Liste', src); const x = listToArr(a[0]); return x[x.length - 1]; });
def('list', 0, Infinity, a => arrToList(a));
def('list*', 1, Infinity, (a, src) => { const t = needList('list*', a[a.length - 1], a.length - 1, src); return arrToList(a.slice(0, -1), t); });
def('empty?', 1, 1, a => a[0] === EMPTY); def('null?', 1, 1, a => a[0] === EMPTY);
def('cons?', 1, 1, a => a[0] instanceof Pair); def('pair?', 1, 1, a => a[0] instanceof Pair);
def('list?', 1, 1, a => a[0] === EMPTY || a[0] instanceof Pair);
def('length', 1, 1, (a, src) => qi(listToArr(needList('length', a[0], 0, src)).length));
def('append', 0, Infinity, (a, src) => { if (!a.length) return EMPTY; let r = needList('append', a[a.length - 1], a.length - 1, src); for (let k = a.length - 2; k >= 0; k--) r = arrToList(listToArr(needList('append', a[k], k, src)), r); return r; });
def('reverse', 1, 1, (a, src) => arrToList(listToArr(needList('reverse', a[0], 0, src)).reverse()));
def('list-ref', 2, 2, (a, src) => { const l = listToArr(needList('list-ref', a[0], 0, src)); const i = Number(needInt('list-ref', a[1], 1, src).n); if (i < 0 || i >= l.length) err('list-ref: Index ' + i + ' ist zu groß für eine Liste mit ' + l.length + ' Elementen', src); return l[i]; });
def('member?', 2, 2, (a, src) => listToArr(needList('member?', a[1], 1, src)).some(x => equalV(x, a[0])));
def('member', 2, 2, (a, src) => { let v = needList('member', a[1], 1, src); while (v instanceof Pair) { if (equalV(v.first, a[0])) return v; v = v.rest; } return false; });
def('memq', 2, 2, (a, src) => { let v = needList('memq', a[1], 1, src); while (v instanceof Pair) { if (equalV(v.first, a[0])) return v; v = v.rest; } return false; });
def('remove', 2, 2, (a, src) => { const l = listToArr(needList('remove', a[1], 1, src)); const i = l.findIndex(x => equalV(x, a[0])); if (i >= 0) l.splice(i, 1); return arrToList(l); });
def('remove-all', 2, 2, (a, src) => arrToList(listToArr(needList('remove-all', a[1], 1, src)).filter(x => !equalV(x, a[0]))));
def('assoc', 2, 2, (a, src) => { for (const p of listToArr(needList('assoc', a[1], 1, src))) if (p instanceof Pair && equalV(p.first, a[0])) return p; return false; });
def('assq', 2, 2, (a, src) => { for (const p of listToArr(needList('assq', a[1], 1, src))) if (p instanceof Pair && equalV(p.first, a[0])) return p; return false; });
def('make-list', 2, 2, (a, src) => arrToList(new Array(Number(needInt('make-list', a[0], 0, src).n)).fill(a[1])));
def('range', 3, 3, (a, src) => { const r = []; let x = needNum('range', a[0], 0, src); const e = needNum('range', a[1], 1, src), s = needNum('range', a[2], 2, src); if (ncmp(s, ZERO) === 0) err('range: Schrittweite 0', src); while (ncmp(s, ZERO) > 0 ? ncmp(x, e) < 0 : ncmp(x, e) > 0) { r.push(x); x = nadd(x, s); if (r.length > 100000) break; } return arrToList(r); });
// Funktionen höherer Ordnung
def('map', 2, Infinity, (a, src) => {
  const f = needProc('map', a[0], 0, src); const ls = a.slice(1).map((l, k) => listToArr(needList('map', l, k + 1, src)));
  if (ls.some(l => l.length !== ls[0].length)) err('map: alle Listen müssen gleich lang sein', src);
  return arrToList(ls[0].map((_, i) => apply(f, ls.map(l => l[i]), src)));
});
def('filter', 2, 2, (a, src) => {
  const f = needProc('filter', a[0], 0, src); const l = listToArr(needList('filter', a[1], 1, src));
  return arrToList(l.filter(x => { const r = apply(f, [x], src); if (r !== true && r !== false) err('filter: Das Prädikat muss #true oder #false liefern, hat aber ' + show(r) + ' geliefert', src, 'Die Funktion, die du filter gibst, ist eine Ja/Nein-Frage an jedes Element.'); return r; }));
});
def('foldr', 3, Infinity, (a, src) => {
  const f = needProc('foldr', a[0], 0, src); let acc = a[1]; const ls = a.slice(2).map((l, k) => listToArr(needList('foldr', l, k + 2, src)));
  for (let i = ls[0].length - 1; i >= 0; i--) acc = apply(f, ls.map(l => l[i]).concat([acc]), src); return acc;
});
def('foldl', 3, Infinity, (a, src) => {
  const f = needProc('foldl', a[0], 0, src); let acc = a[1]; const ls = a.slice(2).map((l, k) => listToArr(needList('foldl', l, k + 2, src)));
  for (let i = 0; i < ls[0].length; i++) acc = apply(f, ls.map(l => l[i]).concat([acc]), src); return acc;
});
def('andmap', 2, Infinity, (a, src) => { const f = needProc('andmap', a[0], 0, src); const ls = a.slice(1).map((l, k) => listToArr(needList('andmap', l, k + 1, src))); let r = true; for (let i = 0; i < ls[0].length; i++) { r = apply(f, ls.map(l => l[i]), src); if (r === false) return false; } return r; });
def('ormap', 2, Infinity, (a, src) => { const f = needProc('ormap', a[0], 0, src); const ls = a.slice(1).map((l, k) => listToArr(needList('ormap', l, k + 1, src))); for (let i = 0; i < ls[0].length; i++) { const r = apply(f, ls.map(l => l[i]), src); if (r !== false) return r; } return false; });
def('build-list', 2, 2, (a, src) => { const n = Number(needInt('build-list', a[0], 0, src).n); const f = needProc('build-list', a[1], 1, src); const r = []; for (let i = 0; i < n; i++) r.push(apply(f, [qi(i)], src)); return arrToList(r); });
def('apply', 2, Infinity, (a, src) => { const f = needProc('apply', a[0], 0, src); const rest = a.slice(1, -1).concat(listToArr(needList('apply', a[a.length - 1], a.length - 1, src))); return apply(f, rest, src); });
def('sort', 2, 2, (a, src) => { const l = listToArr(needList('sort', a[0], 0, src)); const f = needProc('sort', a[1], 1, src); return arrToList(l.slice().sort((x, y) => apply(f, [x, y], src) ? -1 : apply(f, [y, x], src) ? 1 : 0)); });
PRIMS.set('quicksort', new Prim('quicksort', 2, 2, PRIMS.get('sort').fn));
def('argmin', 2, 2, (a, src) => { const f = needProc('argmin', a[0], 0, src); const l = listToArr(needList('argmin', a[1], 1, src)); let b = l[0], bv = apply(f, [b], src); l.forEach(x => { const v = apply(f, [x], src); if (ncmp(v, bv) < 0) { b = x; bv = v; } }); return b; });
def('argmax', 2, 2, (a, src) => { const f = needProc('argmax', a[0], 0, src); const l = listToArr(needList('argmax', a[1], 1, src)); let b = l[0], bv = apply(f, [b], src); l.forEach(x => { const v = apply(f, [x], src); if (ncmp(v, bv) > 0) { b = x; bv = v; } }); return b; });
def('compose', 1, Infinity, (a, src) => { const fs = a.map((f, k) => needProc('compose', f, k, src)); return new Prim('compose', 1, Infinity, (args, s2) => { let v = apply(fs[fs.length - 1], args, s2); for (let k = fs.length - 2; k >= 0; k--) v = apply(fs[k], [v], s2); return v; }); });
def('procedure?', 1, 1, a => isProc(a[0]));
def('error', 1, Infinity, (a, src) => {
  const parts = a.map(v => v instanceof Str ? v.s : v instanceof Sym ? v.name : show(v));
  const msg = a[0] instanceof Sym && a.length > 1 ? parts[0] + ': ' + parts.slice(1).join(' ') : parts.join(' ');
  const e = new RacketError(msg, src, 'Dieser Fehler wurde absichtlich mit (error ...) ausgelöst.'); e.userError = true; throw e;
});

const CONSTS = { pi: new F(Math.PI), e: new F(Math.E) };
function makeGlobal() {
  const g = new Env(null);
  for (const [k, v] of PRIMS) g.define(k, v);
  for (const k in CONSTS) g.define(k, CONSTS[k]);
  return g;
}

/* ------------------------------------------------------------------ */
/* Positionen → Zeile/Spalte                                           */
/* ------------------------------------------------------------------ */
function lineOf(text, off) { if (off == null) return null; let l = 1; for (let i = 0; i < off && i < text.length; i++) if (text[i] === '\n') l++; return l; }

/* ------------------------------------------------------------------ */
/* Programm ausführen                                                  */
/* ------------------------------------------------------------------ */
function run(code, opts) {
  opts = opts || {};
  SRC_TEXT = code; budget = 0;
  const out = []; // {kind:'value'|'error'|'tests'|'info', ...}
  const env = makeGlobal();
  const userEnv = new Env(env); // eigene Definitionen
  TRACE = opts.trace ? { events: [], stack: [], nextId: 1, loopToken: {}, truncated: false } : null;
  let forms = [], tops = [];
  const res = { out, env: userEnv, tests: null, trace: null, ok: true, defs: [] };
  try {
    forms = read(code);
    tops = forms.map(f => analyzeTop(f));
    // Doppelte Definitionen
    const seen = new Map();
    for (const t of tops) {
      const names = t.kind === 'define' ? [t.name] : t.kind === 'struct' ? ['make-' + t.name, t.name + '?'].concat(t.fields.map(f => t.name + '-' + f)) : [];
      for (const nm of names) {
        if (seen.has(nm)) err(nm + ': Dieser Name wurde bereits definiert. Jeder Name darf nur einmal definiert werden', t.src, 'Benenne eine der beiden Definitionen um oder lösche die doppelte.');
        if (PRIMS.has(nm) && t.kind === 'define') err(nm + ': Dieser Name ist bereits eine eingebaute Funktion und kann nicht neu definiert werden', t.nameSrc || t.src, 'Wähle einen anderen Namen, z. B. mein-' + nm + ' oder ' + nm + '2.');
        seen.set(nm, true);
      }
    }
    tops.forEach(t => { if (t.kind === 'define') userEnv.define(t.name, UNDEF); });
  } catch (e) { return finishErr(e, res, code); }
  const tests = [];
  try {
    for (const t of tops) {
      if (t.kind === 'define' || t.kind === 'struct') { runDef(t, userEnv); res.defs.push(t.kind === 'define' ? t.name : 'make-' + t.name); }
      else if (t.kind === 'test') tests.push(t);
      else if (t.kind === 'expr') {
        const v = evalTop(t.expr, userEnv);
        out.push({ kind: 'value', value: v, text: show(v), type: typeOf(v), line: lineOf(code, t.src.s), src: t.src });
      }
    }
  } catch (e) { return finishErr(e, res, code); }
  // Tests
  if (tests.length) {
    const fails = [];
    for (const t of tests) {
      try { const r = runTest(t, userEnv); if (r) fails.push({ msg: r, line: lineOf(code, t.src.s), src: t.src }); }
      catch (e) { if (!e.isRacket) throw e; fails.push({ msg: 'Fehler während des Tests: ' + e.message, line: lineOf(code, t.src.s), src: t.src, hint: e.hint }); }
    }
    res.tests = { total: tests.length, failed: fails.length, fails };
    out.push({ kind: 'tests', total: tests.length, failed: fails.length, fails });
  }
  if (TRACE) res.trace = { events: TRACE.events, truncated: TRACE.truncated };
  TRACE = null;
  return res;
}
function finishErr(e, res, code) {
  if (e instanceof RangeError) e = new RacketError('Abbruch: Die Rekursion ist zu tief geworden (Speicher für Aufrufe voll)', null, 'Meist bedeutet das eine Endlos-Rekursion: Der Basisfall wird nie erreicht. Prüfe, ob die Liste bzw. Zahl bei jedem Aufruf kleiner wird.');
  if (!e.isRacket) { console.error(e); e = new RacketError('Interner Fehler: ' + e.message); }
  res.ok = false;
  res.error = { msg: e.message, hint: e.hint, src: e.src, line: e.src ? lineOf(code, e.src.s) : null };
  res.out.push({ kind: 'error', msg: e.message, hint: e.hint, src: e.src, line: res.error.line });
  if (TRACE) res.trace = { events: TRACE.events, truncated: TRACE.truncated, error: true };
  TRACE = null;
  return res;
}
function runTest(t, env) {
  const E = x => evalTop(x, env), a = t.args;
  switch (t.which) {
    case 'check-expect': {
      const act = E(a[0]), exp = E(a[1]);
      if (isProc(act) || isProc(exp)) return 'check-expect kann keine Funktionen vergleichen';
      if (hasInexact(act) || hasInexact(exp)) { if (!equalV(act, exp)) return 'check-expect kann keine ungenauen Zahlen (#i…) vergleichen. Benutze check-within. Tatsächlich: ' + show(act); return null; }
      return equalV(act, exp) ? null : 'Tatsächlicher Wert ' + show(act) + ' ist nicht der erwartete Wert ' + show(exp) + '.';
    }
    case 'check-within': { const act = E(a[0]), exp = E(a[1]), d = E(a[2]); return withinV(act, exp, d) ? null : 'Tatsächlicher Wert ' + show(act) + ' liegt nicht innerhalb von ' + show(d) + ' des erwarteten Werts ' + show(exp) + '.'; }
    case 'check-member-of': { const act = E(a[0]); const opts = a.slice(1).map(E); return opts.some(o => equalV(act, o)) ? null : 'Tatsächlicher Wert ' + show(act) + ' ist keiner der angegebenen Werte: ' + opts.map(o => show(o)).join(', ') + '.'; }
    case 'check-range': { const act = E(a[0]), lo = E(a[1]), hi = E(a[2]); if (!isNum(act)) return 'check-range: Tatsächlicher Wert ' + show(act) + ' ist keine Zahl'; return (ncmp(lo, act) <= 0 && ncmp(act, hi) <= 0) ? null : 'Tatsächlicher Wert ' + show(act) + ' liegt nicht zwischen ' + show(lo) + ' und ' + show(hi) + '.'; }
    case 'check-satisfied': { const act = E(a[0]), p = E(a[1]); const r = apply(p, [act], t.src); return r === true ? null : 'Tatsächlicher Wert ' + show(act) + ' erfüllt das Prädikat nicht.'; }
    case 'check-error': {
      try { const v = E(a[0]); return 'check-error: Es wurde ein Fehler erwartet, aber der Wert ' + show(v) + ' berechnet.'; }
      catch (e) {
        if (!e.isRacket) throw e;
        if (a[1]) { const m = E(a[1]); if (m instanceof Str && m.s !== e.message) return 'check-error: Die Fehlermeldung war „' + e.message + '", erwartet war „' + m.s + '".'; }
        return null;
      }
    }
  }
}
// Eingabezeile der Konsole (wie das Interaktionsfenster von DrRacket): wertet Eingaben
// in der Umgebung des zuletzt ausgeführten Programms aus. Definitionen bleiben bis zum
// nächsten Ausführen erhalten.
function interact(env, text) {
  SRC_TEXT = text; budget = 0; TRACE = null;
  const out = [];
  try {
    const forms = read(text);
    const tops = forms.map(f => analyzeTop(f));
    for (const t of tops) {
      if (t.kind === 'define' || t.kind === 'struct') {
        const names = t.kind === 'define' ? [t.name] : ['make-' + t.name, t.name + '?'].concat(t.fields.map(f => t.name + '-' + f));
        for (const nm of names) {
          if (PRIMS.has(nm) && t.kind === 'define') err(nm + ': Dieser Name ist bereits eine eingebaute Funktion und kann nicht neu definiert werden', t.nameSrc || t.src, 'Wähle einen anderen Namen, z. B. mein-' + nm + '.');
          if (env.vars.has(nm)) err(nm + ': Dieser Name wurde bereits definiert. Jeder Name darf nur einmal definiert werden', t.nameSrc || t.src, 'Ändere die Definition im Editor und klicke auf Ausführen, oder wähle einen neuen Namen.');
        }
        if (t.kind === 'define') env.define(t.name, UNDEF);
        try { runDef(t, env); } catch (e) { if (t.kind === 'define' && env.vars.get(t.name) === UNDEF) env.vars.delete(t.name); throw e; }
        out.push({ kind: 'def', name: t.kind === 'define' ? t.name : 'make-' + t.name });
      } else if (t.kind === 'test') {
        let fail = null;
        try { fail = runTest(t, env); } catch (e) { if (!e.isRacket) throw e; fail = 'Fehler während des Tests: ' + e.message; }
        out.push({ kind: 'tests', total: 1, failed: fail ? 1 : 0, fails: fail ? [{ msg: fail }] : [] });
      } else if (t.kind === 'expr') {
        const v = evalTop(t.expr, env);
        out.push({ kind: 'value', value: v, text: show(v), type: typeOf(v) });
      }
    }
  } catch (e) {
    if (e instanceof RangeError) e = new RacketError('Abbruch: Die Rekursion ist zu tief geworden (Speicher für Aufrufe voll)', null, 'Meist bedeutet das eine Endlos-Rekursion: Der Basisfall wird nie erreicht.');
    if (!e.isRacket) { console.error(e); e = new RacketError('Interner Fehler: ' + e.message); }
    out.push({ kind: 'error', msg: e.message, hint: e.hint });
  }
  return { out };
}
// Einen Ausdruck in einer Umgebung auswerten (für Übungsprüfungen)
function evalIn(env, text) {
  SRC_TEXT = text; budget = 0;
  const forms = read(text);
  if (forms.length !== 1) err('Erwartet genau einen Ausdruck');
  const t = analyzeTop(forms[0]);
  if (t.kind !== 'expr') err('Erwartet einen Ausdruck');
  return ev(t.expr, env);
}
function evalExpr(text) { const r = run(text); return r; }

/* ------------------------------------------------------------------ */
/* Ausdrücke drucken (für den Stepper)                                 */
/* ------------------------------------------------------------------ */
let HL = null; // Set von Knoten, die hervorgehoben werden
function esc(s) { return s.replace(/[&<>]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' })[c]); }
function printTerm(t, opt, html) {
  // flache Darstellung als Text
  return pt(t, opt || OPT, false);
}
function pt(t, opt, html) {
  const r = ptRaw(t, opt, html);
  return (html && HL && HL.has(t)) ? '<span class="hl">' + r + '</span>' : r;
}
function ptRaw(t, opt, h) {
  const q = s => h ? esc(s).replace(/(\S)\u0305/g, '<span class="ov">$1</span>') : s;
  switch (t.T) {
    case 'const': return t.lit === 'empty' ? 'empty' : q(show(t.v, opt));
    case 'var': return q(t.name);
    case 'lambda': return '(lambda [' + q(t.params.join(' ')) + '] ' + pt(t.body, opt, h) + ')';
    case 'app': return '(' + [t.fn].concat(t.args).map(a => pt(a, opt, h)).join(' ') + ')';
    case 'cond': return '(cond ' + t.clauses.map(c => '[' + (c.isElse ? 'else' : pt(c.test, opt, h)) + ' ' + pt(c.body, opt, h) + ']').join(' ') + ')';
    case 'if': return '(if ' + pt(t.test, opt, h) + ' ' + pt(t.then, opt, h) + ' ' + pt(t.else, opt, h) + ')';
    case 'and': case 'or': return '(' + t.T + ' ' + t.xs.map(a => pt(a, opt, h)).join(' ') + ')';
    case 'let': return '(' + t.kind + ' [' + t.binds.map(b => '(' + q(b.name) + ' ' + pt(b.init, opt, h) + ')').join(' ') + '] ' + pt(t.body, opt, h) + ')';
    case 'local': return '(local [' + t.defs.map(d => d.kind === 'define' ? '(define ' + q(d.name) + ' ' + pt(d.expr, opt, h) + ')' : '(define-struct ' + q(d.name) + ' [' + d.fields.join(' ') + '])').join(' ') + '] ' + pt(t.body, opt, h) + ')';
  }
  return '?';
}
// Hübsche, mehrzeilige Darstellung als HTML mit Hervorhebung
const WIDTH = 58;
// cond wird wie in den Folien (EidP04/09) immer mit einer Klausel pro Zeile geschrieben
function hasCond(t) {
  if (!t || typeof t !== 'object') return false;
  switch (t.T) {
    case 'cond': return true;
    case 'lambda': return hasCond(t.body);
    case 'app': return hasCond(t.fn) || t.args.some(hasCond);
    case 'if': return hasCond(t.test) || hasCond(t.then) || hasCond(t.else);
    case 'and': case 'or': return t.xs.some(hasCond);
    case 'let': return t.binds.some(b => hasCond(b.init)) || hasCond(t.body);
    case 'local': return t.defs.some(d => d.expr && hasCond(d.expr)) || hasCond(t.body);
  }
  return false;
}
function pp(t, opt, ind) {
  const flat = pt(t, opt);
  const mark = s => (HL && HL.has(t)) ? '<span class="hl">' + s + '</span>' : s;
  if ((flat.length + ind <= WIDTH && !hasCond(t)) || t.T === 'const' || t.T === 'var') return pt(t, opt, true);
  const I = n => '\n' + ' '.repeat(n);
  let s;
  switch (t.T) {
    case 'lambda': s = '(lambda [' + t.params.join(' ') + ']' + I(ind + 2) + pp(t.body, opt, ind + 2) + ')'; break;
    case 'app': {
      const f = pp(t.fn, opt, ind + 1); const fl = pt(t.fn, opt);
      if (t.fn.T === 'lambda') { s = '(' + f + t.args.map(a => I(ind + 1) + pp(a, opt, ind + 1)).join('') + ')'; break; }
      const col = ind + 2 + fl.length;
      s = '(' + f + (t.args.length ? ' ' + pp(t.args[0], opt, col) + t.args.slice(1).map(a => I(col) + pp(a, opt, col)).join('') : '') + ')';
      break;
    }
    case 'cond': s = '(cond' + t.clauses.map(c => I(ind + 2) + '[' + (c.isElse ? 'else' : pp(c.test, opt, ind + 3)) + ' ' + (function () { const b = pt(c.body, opt); const q = c.isElse ? 4 : pt(c.test, opt).length; return (b.length + ind + 4 + q <= WIDTH) ? pp(c.body, opt, ind + 4 + q) : I(ind + 3) + pp(c.body, opt, ind + 3); })() + ']').join('') + ')'; break;
    case 'if': s = '(if ' + pp(t.test, opt, ind + 4) + I(ind + 4) + pp(t.then, opt, ind + 4) + I(ind + 4) + pp(t.else, opt, ind + 4) + ')'; break;
    case 'and': case 'or': s = '(' + t.T + ' ' + t.xs.map((a, k) => (k ? I(ind + t.T.length + 2) : '') + pp(a, opt, ind + t.T.length + 2)).join('') + ')'; break;
    case 'let': s = '(' + t.kind + ' [' + t.binds.map((b, k) => (k ? I(ind + t.kind.length + 3) : '') + '(' + b.name + ' ' + pp(b.init, opt, ind + t.kind.length + 4 + b.name.length) + ')').join('') + ']' + I(ind + 2) + pp(t.body, opt, ind + 2) + ')'; break;
    case 'local': s = '(local [' + t.defs.map((d, k) => (k ? I(ind + 8) : '') + (d.kind === 'define' ? '(define ' + d.name + I(ind + 10) + pp(d.expr, opt, ind + 10) + ')' : '(define-struct ' + d.name + ' [' + d.fields.join(' ') + '])')).join('') + ']' + I(ind + 2) + pp(t.body, opt, ind + 2) + ')'; break;
    default: return pt(t, opt, true);
  }
  return mark(s);
}
function prettyHTML(t, hl, opt) { HL = hl || null; const s = pp(t, opt || OPT, 0); HL = null; return s; }

/* ------------------------------------------------------------------ */
/* Stepper – Ersetzungsmodell                                          */
/* ------------------------------------------------------------------ */
function makeStepper(code) {
  const r = run(code); // Definitionen ausführen (liefert Umgebung)
  return r;
}
function stepProgram(code, opts) {
  opts = opts || {};
  const maxSteps = opts.maxSteps || 250;
  SRC_TEXT = code; budget = 0;
  const groups = [];
  let forms, tops;
  try { forms = read(code); tops = forms.map(f => analyzeTop(f)); }
  catch (e) { if (!e.isRacket) throw e; return { error: { msg: e.message, hint: e.hint, line: e.src ? lineOf(code, e.src.s) : null }, groups }; }
  const genv = new Env(makeGlobal());
  tops.forEach(t => { if (t.kind === 'define') genv.define(t.name, UNDEF); });
  const S = { env: genv, lifted: [], counter: {} };
  for (const t of tops) {
    if (t.kind === 'test' || t.kind === 'skip') continue;
    if (t.kind === 'struct') { defineStruct(t, genv); continue; }
    if (t.kind === 'define' && t.expr.T === 'lambda') { runDef(t, genv); continue; }
    const start = t.kind === 'define' ? t.expr : t.expr;
    const g = { title: t.kind === 'define' ? '(define ' + t.name + ' …)' : pt(start, OPT), line: lineOf(code, t.src.s), terms: [start], notes: [], froms: [], tos: [], done: false, error: null };
    let cur = start;
    try {
      for (let k = 0; k < maxSteps; k++) {
        const r = red(cur, S, null);
        if (!r) { g.done = true; break; }
        // Schritte, die nichts Sichtbares ändern (z. B. (list 7) → (list 7)), werden nicht als eigener Schritt notiert
        if (pt(r.t, OPT) === pt(cur, OPT)) { cur = r.t; g.terms[g.terms.length - 1] = cur; continue; }
        g.froms.push(r.from); g.tos.push(r.to); g.notes.push(r.rule);
        cur = r.t; g.terms.push(cur);
      }
      if (!g.done) g.truncated = true;
      if (t.kind === 'define') { const v = termValue(cur, S); genv.define(t.name, v); }
    } catch (e) {
      if (!e.isRacket) { if (e instanceof RangeError) e = new RacketError('Abbruch: zu tief verschachtelt'); else throw e; }
      g.error = { msg: e.message, hint: e.hint };
      if (t.kind === 'define') { groups.push(g); break; }
    }
    groups.push(g);
    if (g.error && t.kind === 'define') break;
  }
  return { groups, lifted: S.lifted };
}
function short(t, max) { max = max || 48; const s = pt(t, OPT, false); return s.length > max ? s.slice(0, max - 1) + '…' : s; }
function isFunVal(v) { return v instanceof Closure || v instanceof Prim; }
function isValT(t, S) {
  if (t.T === 'const' || t.T === 'lambda') return true;
  if (t.T === 'var') { const v = lookupSoft(t.name, S); return v && isFunVal(v); }
  return false;
}
function lookupSoft(name, S) { let e = S.env; while (e) { if (e.vars.has(name)) { const v = e.vars.get(name); return v === UNDEF ? null : v; } e = e.parent; } return null; }
function termValue(t, S) {
  if (t.T === 'const') return t.v;
  if (t.T === 'lambda') return new Closure(t, S.env, null);
  if (t.T === 'var') return S.env.lookup(t.name, t.src);
  err('Interner Fehler: kein Wert');
}
function valueTerm(v, src) {
  if (v instanceof Closure && !v.name && v.env === null) return v.lam;
  return { T: 'const', v, src };
}
const C = (t, o) => Object.assign({}, t, o);
function red(t, S) {
  if (++budget > 200000) err('Abbruch: zu viele Schritte');
  switch (t.T) {
    case 'const': case 'lambda': return null;
    case 'var': {
      const v = lookupSoft(t.name, S);
      if (v && isFunVal(v)) return null;
      const val = S.env.lookup(t.name, t.src);
      const nt = { T: 'const', v: val, src: t.src };
      return { t: nt, from: t, to: nt, rule: 'Der Name ' + t.name + ' wird durch seinen Wert ' + short(nt) + ' ersetzt.' };
    }
    case 'app': {
      // erst Operator, dann Argumente von links nach rechts
      if (!isValT(t.fn, S)) { const r = red(t.fn, S); const nt = C(t, { fn: r.t }); return { t: nt, from: r.from, to: r.to, rule: r.rule }; }
      for (let k = 0; k < t.args.length; k++) {
        if (!isValT(t.args[k], S)) { const r = red(t.args[k], S); const args = t.args.slice(); args[k] = r.t; return { t: C(t, { args }), from: r.from, to: r.to, rule: r.rule }; }
      }
      // alle Teile sind Werte → anwenden
      if (t.fn.T === 'lambda') {
        const L = t.fn;
        if (L.params.length !== t.args.length) err('Funktion: erwartet ' + L.params.length + ' Argumente, bekommen: ' + t.args.length, t.src);
        const m = new Map(); L.params.forEach((p, k) => m.set(p, t.args[k]));
        const nt = subst(L.body, m);
        return { t: nt, from: t, to: nt, rule: 'Ersetzungsmodell für Funktionsanwendungen: Der Rumpf wird ausgewertet, dabei wird jeder formale Parameter durch das ausgewertete Argument ersetzt (' + L.params.map((p, k) => p + ' := ' + short(t.args[k])).join(', ') + ').' };
      }
      let f;
      if (t.fn.T === 'var') f = lookupSoft(t.fn.name, S); else if (t.fn.T === 'const') f = t.fn.v;
      if (f instanceof Closure && (f.env === S.env || f.env === S.env.parent)) {
        const lam = f.lam; const nt = C(t, { fn: lam });
        return { t: nt, from: t.fn, to: lam, rule: 'Der Funktionsname ' + (t.fn.T === 'var' ? t.fn.name : '') + ' wird durch seinen Wert ersetzt – den lambda-Ausdruck aus der Definition.' };
      }
      if (f instanceof Prim || f instanceof Closure) {
        const args = t.args.map(a => termValue(a, S));
        const old = TRACE; TRACE = null;
        const v = f instanceof Prim ? callPrim(f, args, t.src) : apply(f, args, t.src);
        TRACE = old;
        const nt = valueTerm(v, t.src);
        return { t: nt, from: t, to: nt, rule: (f instanceof Prim ? 'Eingebaute (primitive) Funktion ' + f.name + ': ' + short(t) + ' wird durch den Wert ' + short(nt) + ' ersetzt.' : 'Funktion wird angewendet: ' + short(t) + ' ergibt ' + short(nt) + '.') };
      }
      err('Funktionsaufruf: Nach der öffnenden Klammer muss eine Funktion stehen, gefunden: ' + pt(t.fn, OPT), t.src);
    }
    case 'cond': {
      if (!t.clauses.length) err('cond: Alle Fragen ergaben #false', t.src);
      const c0 = t.clauses[0];
      if (c0.isElse) return { t: c0.body, from: t, to: c0.body, rule: 'Auswertungsregel für cond: Die erste Klausel ist die else-Klausel – das cond wird durch ihre Antwort ersetzt.' };
      if (!isValT(c0.test, S)) { const r = red(c0.test, S); const cl = t.clauses.slice(); cl[0] = Object.assign({}, c0, { test: r.t }); return { t: C(t, { clauses: cl }), from: r.from, to: r.to, rule: r.rule }; }
      const v = c0.test.T === 'const' ? c0.test.v : null;
      if (v === true) return { t: c0.body, from: t, to: c0.body, rule: 'Auswertungsregel für cond: Die erste Bedingung ist #true – das ganze cond wird durch die zugehörige Antwort ersetzt.' };
      if (v === false) {
        if (t.clauses.length === 1) err('cond: Alle Fragen ergaben #false', t.src);
        const nt = C(t, { clauses: t.clauses.slice(1) });
        return { t: nt, from: t, to: nt, rule: 'Auswertungsregel für cond: Die erste Bedingung ist #false – diese Klausel wird gestrichen.' };
      }
      err('cond: Die Frage ergab keinen Wahrheitswert, sondern ' + pt(c0.test, OPT), c0.test.src);
    }
    case 'if': {
      if (!isValT(t.test, S)) { const r = red(t.test, S); return { t: C(t, { test: r.t }), from: r.from, to: r.to, rule: r.rule }; }
      const v = t.test.T === 'const' ? t.test.v : null;
      if (v === true) return { t: t.then, from: t, to: t.then, rule: 'Die Frage ergibt #true: if wird durch den Dann-Teil ersetzt.' };
      if (v === false) return { t: t.else, from: t, to: t.else, rule: 'Die Frage ergibt #false: if wird durch den Sonst-Teil ersetzt.' };
      err('if: Die Frage ergab keinen Wahrheitswert', t.src);
    }
    case 'and': case 'or': {
      const x0 = t.xs[0];
      if (!isValT(x0, S)) { const r = red(x0, S); const xs = t.xs.slice(); xs[0] = r.t; return { t: C(t, { xs }), from: r.from, to: r.to, rule: r.rule }; }
      const v = x0.T === 'const' ? x0.v : null;
      if (v !== true && v !== false) err(t.T + ': Frage ergab keinen Wahrheitswert', x0.src);
      const stop = t.T === 'and' ? false : true;
      if (v === stop) { const nt = { T: 'const', v: stop }; return { t: nt, from: t, to: nt, rule: t.T === 'and' ? 'Ein Teil ist #false – damit ist das ganze and #false.' : 'Ein Teil ist #true – damit ist das ganze or #true.' }; }
      if (t.xs.length === 1) { const nt = { T: 'const', v }; return { t: nt, from: t, to: nt, rule: 'Letzter Teil ausgewertet.' }; }
      const nt = t.xs.length === 2 ? C(t, { xs: t.xs.slice(1) }) : C(t, { xs: t.xs.slice(1) });
      return { t: nt, from: t, to: nt, rule: (t.T === 'and' ? '#true im and: ' : '#false im or: ') + 'dieser Teil wird gestrichen.' };
    }
    case 'let': {
      if (t.kind === 'let') {
        const nt = { T: 'app', fn: { T: 'lambda', params: t.binds.map(b => b.name), body: t.body }, args: t.binds.map(b => b.init), src: t.src };
        return { t: nt, from: t, to: nt, rule: 'let ist „syntaktischer Zucker": (let [(v e) …] rumpf) wird zu ((lambda [v …] rumpf) e …).' };
      }
      if (t.kind === 'let*') {
        let nt;
        if (t.binds.length <= 1) nt = C(t, { kind: 'let' });
        else nt = { T: 'let', kind: 'let', binds: [t.binds[0]], body: { T: 'let', kind: 'let*', binds: t.binds.slice(1), body: t.body } };
        return { t: nt, from: t, to: nt, rule: 'let* wird in verschachtelte let-Ausdrücke zerlegt.' };
      }
      // letrec → wie local
      return lift(t, t.binds.map(b => ({ kind: 'define', name: b.name, expr: b.init })), t.body, S, 'letrec');
    }
    case 'local': return lift(t, t.defs, t.body, S, 'local');
  }
  err('Stepper: unbekannter Ausdruck');
}
function lift(t, defs, body, S, what) {
  const m = new Map(); const names = [];
  defs.forEach(d => {
    const base = d.kind === 'define' ? d.name : null; if (!base) return;
    let k = (S.counter[base] || 0); let nn; do { nn = base + '_' + k; k++; } while (S.env.has(nn)); S.counter[base] = k;
    m.set(base, { T: 'var', name: nn }); names.push([base, nn]);
  });
  defs.forEach(d => {
    if (d.kind === 'struct') { defineStruct(d, S.env); return; }
    const nn = m.get(d.name).name;
    const e = subst(d.expr, m);
    if (e.T === 'lambda') { const L = Object.assign({}, e, { fname: nn }); S.env.define(nn, new Closure(L, S.env, nn)); S.lifted.push('(define ' + nn + ' ' + pt(L, OPT) + ')'); }
    else { const v = ev(e, S.env); S.env.define(nn, v); S.lifted.push('(define ' + nn + ' ' + show(v) + ')'); }
  });
  const nb = subst(body, m);
  return { t: nb, from: t, to: nb, rule: 'Die lokale Definition (' + what + ') wird nach außen gezogen und umbenannt: ' + names.map(p => p[0] + ' → ' + p[1]).join(', ') + '.' };
}
function subst(t, m) {
  if (!m.size) return t;
  switch (t.T) {
    case 'const': return t;
    case 'var': return m.has(t.name) ? m.get(t.name) : t;
    case 'lambda': { const m2 = without(m, t.params); return m2.size ? C(t, { body: subst(t.body, m2) }) : t; }
    case 'app': return C(t, { fn: subst(t.fn, m), args: t.args.map(a => subst(a, m)) });
    case 'cond': return C(t, { clauses: t.clauses.map(c => Object.assign({}, c, { test: c.test && subst(c.test, m), body: subst(c.body, m) })) });
    case 'if': return C(t, { test: subst(t.test, m), then: subst(t.then, m), else: subst(t.else, m) });
    case 'and': case 'or': return C(t, { xs: t.xs.map(a => subst(a, m)) });
    case 'let': {
      if (t.kind === 'let') return C(t, { binds: t.binds.map(b => ({ name: b.name, init: subst(b.init, m) })), body: subst(t.body, without(m, t.binds.map(b => b.name))) });
      if (t.kind === 'let*') { let mm = m; const binds = t.binds.map(b => { const nb = { name: b.name, init: subst(b.init, mm) }; mm = without(mm, [b.name]); return nb; }); return C(t, { binds, body: subst(t.body, mm) }); }
      const mm = without(m, t.binds.map(b => b.name)); return C(t, { binds: t.binds.map(b => ({ name: b.name, init: subst(b.init, mm) })), body: subst(t.body, mm) });
    }
    case 'local': { const mm = without(m, t.defs.filter(d => d.kind === 'define').map(d => d.name)); return C(t, { defs: t.defs.map(d => d.kind === 'define' ? Object.assign({}, d, { expr: subst(d.expr, mm) }) : d), body: subst(t.body, mm) }); }
  }
  return t;
}
function without(m, names) { if (!names.some(n => m.has(n))) return m; const m2 = new Map(m); names.forEach(n => m2.delete(n)); return m2; }

/* ------------------------------------------------------------------ */
/* Export                                                              */
/* ------------------------------------------------------------------ */
G.Racket = {
  run, evalIn, interact, stepProgram, prettyHTML, show, typeOf, equal: equalV, read, OPT,
  isList, listToArr, Pair, EMPTY, Sym, Str, StructVal, Closure, Prim, isNum,
  KEYWORDS, PRIMS, LIMIT,
};
})(typeof window !== 'undefined' ? window : globalThis);
