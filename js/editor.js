/* =====================================================================
   editor.js – Code-Editor mit Syntax-Highlighting, Zeilennummern,
   automatischer Einrückung und Klammerhervorhebung (ohne Fremdbibliothek)
   ===================================================================== */
(function (G) {
'use strict';
const KW = new Set(['define', 'lambda', 'λ', 'cond', 'else', 'if', 'and', 'or', 'let', 'let*', 'letrec', 'local', 'quote', 'define-struct', 'check-expect', 'check-within', 'check-member-of', 'check-range', 'check-error', 'check-satisfied', 'require']);
const BODY = new Set(['define', 'lambda', 'λ', 'let', 'let*', 'letrec', 'local', 'cond', 'define-struct', 'check-expect', 'check-within']);
const OPEN = { '(': ')', '[': ']', '{': '}' }, CLOSE = { ')': '(', ']': '[', '}': '{' };
function esc(s) { return s.replace(/[&<>]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' })[c]); }

/* Zerlegt Text in Tokens {t:type, s, e} */
function tokenize(text) {
  const toks = []; let i = 0; const n = text.length;
  while (i < n) {
    const c = text[i], s = i;
    if (c === ';') { while (i < n && text[i] !== '\n') i++; toks.push({ t: 'cm', s, e: i }); continue; }
    if (c === '#' && text[i + 1] === '|') { const j = text.indexOf('|#', i + 2); i = j < 0 ? n : j + 2; toks.push({ t: 'cm', s, e: i }); continue; }
    if (c === '"') { i++; while (i < n && text[i] !== '"') { if (text[i] === '\\') i++; i++; } i = Math.min(n, i + 1); toks.push({ t: 'st', s, e: i }); continue; }
    if (OPEN[c]) { toks.push({ t: 'op', s, e: i + 1 }); i++; continue; }
    if (CLOSE[c]) { toks.push({ t: 'cl', s, e: i + 1 }); i++; continue; }
    if (/\s/.test(c)) { while (i < n && /\s/.test(text[i])) i++; toks.push({ t: 'ws', s, e: i }); continue; }
    if (c === "'") {
      // Symbol: 'abc – oder Quote vor einer Liste
      let j = i + 1;
      if (j < n && !/[\s()\[\]{}"';]/.test(text[j])) { while (j < n && !/[\s()\[\]{}"';]/.test(text[j])) j++; toks.push({ t: 'sy', s, e: j }); i = j; continue; }
      toks.push({ t: 'sy', s, e: i + 1 }); i++; continue;
    }
    let j = i; while (j < n && !/[\s()\[\]{}"';]/.test(text[j])) j++;
    if (j === i) j = i + 1;
    const w = text.slice(i, j);
    let t = 'id';
    if (/^#(t|f|true|false)$/.test(w) || w === 'true' || w === 'false' || w === 'empty') t = 'bo';
    else if (/^(#[ie])?[+-]?(\d+\/\d+|\d*\.?\d+([eE][+-]?\d+)?)$/.test(w)) t = 'nu';
    else if (KW.has(w)) t = 'kw';
    else if (G.Racket && G.Racket.PRIMS.has(w)) t = 'fn';
    toks.push({ t, s, e: j }); i = j;
  }
  return toks;
}
/* Klammerpaare zuordnen (für die farbliche Klammerzuordnung).
   Liefert für jede Klammer (Startindex) die Verschachtelungstiefe des Paares
   bzw. markiert sie als fehlerhaft (nicht geschlossen, überzählig oder falscher Typ). */
function bracketInfo(text, toks) {
  toks = toks || tokenize(text);
  const depth = new Map(), bad = new Map(), stack = [];
  for (const tk of toks) {
    if (tk.t === 'op') stack.push(tk);
    else if (tk.t === 'cl') {
      const ch = text[tk.s];
      if (!stack.length) { bad.set(tk.s, 'Überzählige schließende Klammer ' + ch + ' – es gibt keine passende öffnende Klammer.'); continue; }
      const op = stack.pop();
      if (OPEN[text[op.s]] !== ch) {
        bad.set(op.s, 'Die Klammer ' + text[op.s] + ' wird mit ' + ch + ' geschlossen – erwartet wird ' + OPEN[text[op.s]] + '.');
        bad.set(tk.s, 'Falscher Klammertyp: ' + ch + ' schließt hier ' + text[op.s] + ' – erwartet wird ' + OPEN[text[op.s]] + '.');
      } else { depth.set(op.s, stack.length); depth.set(tk.s, stack.length); }
    }
  }
  stack.forEach(op => bad.set(op.s, 'Die Klammer ' + text[op.s] + ' wird nie geschlossen – es fehlt ein ' + OPEN[text[op.s]] + '.'));
  return { depth, bad };
}
const NCOL = 6;
/* HTML für Highlighting; marks: [{s,e,cls}] (nicht überlappend)
   opts.unmatched: nicht zuordenbare Klammern deutlich markieren (Editor) */
function highlight(text, opts) {
  opts = opts || {};
  const toks = tokenize(text); let depth = 0; let out = '';
  const match = opts.match || []; const errR = opts.err || null;
  const bi = bracketInfo(text, toks);
  // Symbole in quote-Listen einfärben
  let qd = -1;
  for (let k = 0; k < toks.length; k++) {
    const tk = toks[k]; let cls = '', title = '';
    let raw = text.slice(tk.s, tk.e);
    if (tk.t === 'op' || tk.t === 'cl') {
      if (tk.t === 'op') { if (k > 0 && toks[k - 1].t === 'sy' && toks[k - 1].e - toks[k - 1].s === 1 && qd < 0) qd = depth; depth++; }
      else { depth = Math.max(0, depth - 1); if (qd === depth) qd = -1; }
      if (bi.bad.has(tk.s)) { cls = opts.unmatched ? 't-bu' : 't-b' + (depth % NCOL); if (opts.unmatched) title = bi.bad.get(tk.s); }
      else cls = 't-b' + (bi.depth.get(tk.s) % NCOL);
    }
    else if (tk.t === 'ws') cls = '';
    else if (qd >= 0 && (tk.t === 'id' || tk.t === 'fn' || tk.t === 'kw')) cls = 't-sy';
    else cls = 't-' + tk.t;
    if (tk.t === 'id') cls = qd >= 0 ? 't-sy' : '';
    if (match.includes(tk.s)) cls += (opts.mismatch ? ' t-bx' : ' t-bm');
    let h = esc(raw);
    if (errR && tk.s < errR.e && tk.e > errR.s && tk.t !== 'ws') cls += ' t-err';
    out += cls ? '<span class="' + cls.trim() + '"' + (title ? ' title="' + esc(title) + '"' : '') + '>' + h + '</span>' : h;
  }
  return out + (text.endsWith('\n') ? ' ' : '');
}
/* passende Klammer finden */
function findMatch(text, pos) {
  // pos: Index einer Klammer
  const toks = tokenize(text).filter(t => t.t === 'op' || t.t === 'cl');
  const idx = toks.findIndex(t => t.s === pos); if (idx < 0) return null;
  const tk = toks[idx];
  if (tk.t === 'op') { let d = 0; for (let k = idx; k < toks.length; k++) { d += toks[k].t === 'op' ? 1 : -1; if (d === 0) return { at: toks[k].s, ok: OPEN[text[pos]] === text[toks[k].s] }; } return { at: null, ok: false }; }
  let d = 0; for (let k = idx; k >= 0; k--) { d += toks[k].t === 'cl' ? 1 : -1; if (d === 0) return { at: toks[k].s, ok: OPEN[text[toks[k].s]] === text[pos] }; } return { at: null, ok: false };
}
/* Einrückung für eine neue Zeile an Position pos berechnen */
function indentAt(text, pos) {
  const toks = tokenize(text.slice(0, pos));
  const stack = [];
  for (let k = 0; k < toks.length; k++) {
    const t = toks[k];
    if (t.t === 'op') stack.push(k); else if (t.t === 'cl') stack.pop();
  }
  if (!stack.length) return 0;
  const ok = stack[stack.length - 1], open = toks[ok];
  const lineStart = text.lastIndexOf('\n', open.s - 1) + 1, col = open.s - lineStart;
  // erstes und zweites Element nach der offenen Klammer
  const inner = []; let d = 0;
  for (let k = ok + 1; k < toks.length; k++) {
    const t = toks[k];
    if (t.t === 'ws' || t.t === 'cm') continue;
    if (d === 0) inner.push(t);
    if (t.t === 'op') d++; else if (t.t === 'cl') d--;
    if (inner.length >= 2) break;
  }
  const first = inner[0];
  if (!first) return col + 1;
  const fw = text.slice(first.s, first.e);
  if (text[open.s] === '[' && open.s > 0) { /* Klauseln: am ersten Element ausrichten */ }
  if (first.t !== 'op' && BODY.has(fw)) return col + 2;
  if (first.t === 'op' || first.t === 'nu' || first.t === 'sy' || first.t === 'st' || first.t === 'bo') return col + 1;
  const second = inner[1];
  if (second) { const sLine = text.lastIndexOf('\n', second.s - 1) + 1; const fLine = text.lastIndexOf('\n', first.s - 1) + 1; if (sLine === fLine) return second.s - sLine; }
  return col + 2;
}
function reindent(text) {
  const lines = text.split('\n'); let out = '';
  for (let k = 0; k < lines.length; k++) {
    const body = lines[k].replace(/^[ \t]+/, '');
    const ind = k === 0 ? 0 : indentAt(out, out.length);
    out += (k ? '\n' : '') + (body ? ' '.repeat(ind) + body : '');
  }
  return out;
}

/* ---------- Einstellungen & Vorschlagsliste für die Auto-Vervollständigung ---------- */
const SETTINGS = { autocomplete: false, autoClose: true };
function setAutoClose(on) { SETTINGS.autoClose = !!on; }
const EDITORS = new Set();
function setAutocomplete(on) { SETTINGS.autocomplete = !!on; if (!on) EDITORS.forEach(ed => ed.acHide()); }
const EXTRA = ['else', 'empty', '#true', '#false', 'true', 'false'];
function completions(text) {
  const set = new Set(KW); EXTRA.forEach(w => set.add(w));
  if (G.Racket) for (const k of G.Racket.PRIMS.keys()) set.add(k);
  // eigene Definitionen im aktuellen Programm (inkl. Strukturfunktionen)
  const re = /\(\s*define\s+\(?\s*([^\s()\[\]{}"';]+)/g; let m;
  while ((m = re.exec(text))) set.add(m[1]);
  const rs = /\(\s*define-struct\s+([^\s()\[\]{}"';]+)\s*[\[(]([^\])]*)[\])]/g;
  while ((m = rs.exec(text))) { const n = m[1]; set.add('make-' + n); set.add(n + '?'); m[2].split(/\s+/).filter(Boolean).forEach(f => set.add(n + '-' + f)); }
  const rl = /\(\s*(?:lambda|λ)\s*[\[(]([^\])]*)[\])]/g;
  while ((m = rl.exec(text))) m[1].split(/\s+/).filter(Boolean).forEach(p => set.add(p));
  return [...set];
}
let REFIDX = null;
function describe(w) {
  if (!REFIDX) { REFIDX = new Map(); (G.REFERENCE || []).forEach(r => r.n.split(/\s*\/\s*|\s+/).forEach(x => { if (x && !REFIDX.has(x)) REFIDX.set(x, r.d); })); }
  if (REFIDX.has(w)) return REFIDX.get(w);
  if (KW.has(w)) return 'Sprachelement';
  if (G.Racket && G.Racket.PRIMS.has(w)) return 'eingebaute Funktion';
  return 'eigene Definition';
}

class CodeEditor {
  constructor(host, opts) {
    this.o = Object.assign({ value: '', readOnly: false, autoClose: true, minLines: 3 }, opts || {});
    host.classList.add('ed'); if (this.o.readOnly) host.classList.add('ro');
    host.innerHTML = '<div class="scr"><div class="gut"></div><div class="area"><pre aria-hidden="true"></pre><textarea spellcheck="false" autocapitalize="off" autocomplete="off" autocorrect="off" wrap="off" aria-label="Racket-Code"></textarea></div></div>';
    this.host = host; this.scr = host.querySelector('.scr'); this.gut = host.querySelector('.gut'); this.pre = host.querySelector('pre'); this.ta = host.querySelector('textarea');
    if (this.o.readOnly) this.ta.readOnly = true;
    this.err = null; this.errLine = null;
    this.ta.value = this.o.value;
    this.undo = []; this.redo = [];
    const ta = this.ta;
    ta.addEventListener('input', e => { this.err = null; this.errLine = null; this.render(); this.o.onChange && this.o.onChange(ta.value); this.acUpdate(e); });
    ta.addEventListener('keydown', e => this.key(e));
    ['click', 'keyup', 'select', 'focus'].forEach(ev => ta.addEventListener(ev, () => this.renderMatch()));
    ta.addEventListener('click', () => this.acHide());
    ta.addEventListener('blur', () => { this.mpos = null; this.render(); setTimeout(() => { if (document.activeElement !== ta) this.acHide(); }, 120); });
    EDITORS.add(this);
    this.render();
  }
  get value() { return this.ta.value; }
  set value(v) { this.ta.value = v; this.err = null; this.errLine = null; this.render(); }
  setError(src, line) { this.err = src; this.errLine = line; this.render(); if (line) this.scrollToLine(line); }
  scrollToLine(line) { const lh = parseFloat(getComputedStyle(this.ta).lineHeight) || 22; this.scr.scrollTop = Math.max(0, (line - 3) * lh); }
  gotoLine(line) { const lines = this.ta.value.split('\n'); let p = 0; for (let k = 0; k < line - 1 && k < lines.length; k++) p += lines[k].length + 1; this.ta.focus(); this.ta.setSelectionRange(p, p + (lines[line - 1] || '').length); this.scrollToLine(line); }
  renderMatch() {
    const t = this.ta.value, p = this.ta.selectionStart;
    let m = null;
    if (this.ta.selectionStart === this.ta.selectionEnd) {
      if (p > 0 && (CLOSE[t[p - 1]] || OPEN[t[p - 1]])) m = p - 1; else if (OPEN[t[p]] || CLOSE[t[p]]) m = p;
    }
    if (m !== this.mpos) { this.mpos = m; this.render(); }
    const line = t.slice(0, p).split('\n').length;
    if (line !== this.curLine) { this.curLine = line; this.renderGutter(); }
  }
  render() {
    const t = this.ta.value; let match = [], mismatch = false;
    if (this.mpos != null && document.activeElement === this.ta) { const r = findMatch(t, this.mpos); if (r) { match = [this.mpos]; if (r.at != null) match.push(r.at); mismatch = !r.ok || r.at == null; } }
    this.pre.innerHTML = highlight(t, { match, mismatch, err: this.err, unmatched: !this.o.readOnly });
    // Zeilen mit nicht zuordenbaren Klammern für die Zeilennummern merken
    this.bkLines = new Map();
    if (!this.o.readOnly) bracketInfo(t).bad.forEach((msg, pos) => { const ln = t.slice(0, pos).split('\n').length; if (!this.bkLines.has(ln)) this.bkLines.set(ln, msg); });
    const lines = t.split('\n');
    const lh = 1.6;
    this.ta.style.height = 'calc(' + (Math.max(lines.length, this.o.minLines) * lh) + 'em + 20px)';
    this.ta.style.width = 'calc(' + Math.max(...lines.map(l => l.length), 20) + 'ch + 40px)';
    this.renderGutter(lines.length);
  }
  renderGutter(n) {
    n = n || this.ta.value.split('\n').length; let h = '';
    const bk = this.bkLines || new Map();
    for (let k = 1; k <= Math.max(n, this.o.minLines); k++) h += '<div' + (k === this.errLine ? ' class="err"' : bk.has(k) ? ' class="bkerr" title="' + esc(bk.get(k)) + '"' : k === this.curLine ? ' class="cur"' : '') + '>' + k + '</div>';
    this.gut.innerHTML = h;
  }
  edit(start, end, ins, selS, selE) {
    const ta = this.ta; ta.focus(); ta.setSelectionRange(start, end);
    if (!document.execCommand || !document.execCommand('insertText', false, ins)) { ta.setRangeText(ins, start, end, 'end'); ta.dispatchEvent(new Event('input')); }
    if (selS != null) ta.setSelectionRange(selS, selE == null ? selS : selE);
  }
  key(e) {
    const ta = this.ta, v = ta.value, s = ta.selectionStart, en = ta.selectionEnd;
    if (this.acKey(e)) return;
    if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') { e.preventDefault(); this.o.onRun && this.o.onRun(); return; }
    if (this.o.readOnly) return;
    if (e.key === 'Enter' && !e.ctrlKey && !e.metaKey) {
      e.preventDefault();
      const ind = indentAt(v, s);
      this.edit(s, en, '\n' + ' '.repeat(ind)); this.renderMatch(); return;
    }
    if (e.key === 'Tab') {
      e.preventDefault();
      // markierte Zeilen bzw. aktuelle Zeile neu einrücken
      const ls = v.lastIndexOf('\n', s - 1) + 1; let le = v.indexOf('\n', en); if (le < 0) le = v.length;
      const before = v.slice(0, ls), block = v.slice(ls, le).split('\n');
      let acc = before, outLines = [];
      for (const L of block) { const body = L.replace(/^[ \t]+/, ''); const ind = acc.length ? indentAt(acc, acc.length) : 0; const nl = (body ? ' '.repeat(ind) + body : ''); outLines.push(nl); acc += nl + '\n'; }
      const repl = outLines.join('\n');
      const oldIndent = (v.slice(ls).match(/^[ \t]*/) || [''])[0].length;
      const newIndent = (repl.match(/^ */) || [''])[0].length;
      this.edit(ls, le, repl);
      if (s === en) { const np = Math.max(ls + newIndent, s + newIndent - oldIndent); ta.setSelectionRange(np, np); }
      else ta.setSelectionRange(ls, ls + repl.length);
      return;
    }
    if (this.closeOn() && OPEN[e.key] && !e.ctrlKey && !e.metaKey) {
      e.preventDefault();
      const sel = v.slice(s, en);
      this.edit(s, en, e.key + sel + OPEN[e.key], s + 1, s + 1 + sel.length); return;
    }
    if (this.closeOn() && CLOSE[e.key] && s === en && v[s] === e.key) {
      // nur überspringen, wenn die Klammern insgesamt ausgeglichen sind
      let d = 0; for (const tk of tokenize(v)) { if (tk.t === 'op') d++; else if (tk.t === 'cl') d--; }
      if (d === 0) { e.preventDefault(); ta.setSelectionRange(s + 1, s + 1); this.renderMatch(); return; }
    }
    if (this.closeOn() && e.key === '"' && s === en) {
      e.preventDefault();
      if (v[s] === '"') { ta.setSelectionRange(s + 1, s + 1); return; }
      this.edit(s, en, '""', s + 1); return;
    }
    if (this.closeOn() && e.key === 'Backspace' && s === en && s > 0 && OPEN[v[s - 1]] === v[s]) { e.preventDefault(); this.edit(s - 1, s + 1, ''); return; }
  }
  /* Klammern automatisch schließen (Schalter, standardmäßig an) */
  closeOn() { return this.o.autoClose && SETTINGS.autoClose; }
  /* ---------- Auto-Vervollständigung (standardmäßig aus) ---------- */
  acOn() { return !this.o.readOnly && this.o.autocomplete !== false && SETTINGS.autocomplete; }
  acPrefix() {
    const ta = this.ta, v = ta.value, p = ta.selectionStart;
    if (p !== ta.selectionEnd) return null;
    let s = p; while (s > 0 && !/[\s()\[\]{}"';#]/.test(v[s - 1])) s--;
    if (s > 0 && v[s - 1] === "'") return null; // Symbol, kein Name
    if (p < v.length && !/[\s()\[\]{}"';]/.test(v[p])) return null; // mitten im Wort
    // nicht in Kommentaren oder Zeichenketten
    const tk = tokenize(v.slice(0, p)).pop();
    if (tk && (tk.t === 'cm' || (tk.t === 'st' && (tk.e - tk.s < 2 || v[tk.e - 1] !== '"')))) return null;
    return { s, word: v.slice(s, p) };
  }
  acUpdate(e, force) {
    if (!this.acOn()) return this.acHide();
    if (!force && e && e.inputType && !/^insert(Text|CompositionText)?$/.test(e.inputType)) return this.acHide();
    const pr = this.acPrefix();
    if (!pr || (!force && pr.word.length < 2) || /^[+-]?\d/.test(pr.word)) return this.acHide();
    const w = pr.word.toLowerCase();
    const items = completions(this.ta.value).filter(c => c.toLowerCase().startsWith(w) && c !== pr.word)
      .sort((a, b) => (a.startsWith(pr.word) ? 0 : 1) - (b.startsWith(pr.word) ? 0 : 1) || (KW.has(a) ? 0 : 1) - (KW.has(b) ? 0 : 1) || a.length - b.length || a.localeCompare(b)).slice(0, 8);
    if (!items.length) return this.acHide();
    this.ac = { s: pr.s, items, sel: 0 };
    this.acDraw();
  }
  acDraw() {
    const a = this.ac; if (!a) return;
    if (!this.acBox) { this.acBox = document.createElement('div'); this.acBox.className = 'acbox'; this.acBox.setAttribute('role', 'listbox'); this.host.querySelector('.area').appendChild(this.acBox);
      this.acBox.addEventListener('mousedown', e => { const it = e.target.closest('[data-i]'); if (!it) return; e.preventDefault(); this.ac.sel = +it.dataset.i; this.acAccept(); }); }
    const v = this.ta.value, ls = v.lastIndexOf('\n', a.s - 1) + 1, line = v.slice(0, a.s).split('\n').length - 1;
    const cs = getComputedStyle(this.ta), lh = parseFloat(cs.lineHeight) || 22;
    if (!this.cw) { const m = document.createElement('span'); m.textContent = 'MMMMMMMMMM'; m.style.cssText = 'position:absolute;visibility:hidden;white-space:pre;font:inherit'; this.pre.appendChild(m); this.cw = m.getBoundingClientRect().width / 10 || 8.4; m.remove(); }
    this.acBox.style.top = (parseFloat(cs.paddingTop) + (line + 1) * lh + 2) + 'px';
    this.acBox.style.left = (parseFloat(cs.paddingLeft) + (a.s - ls) * this.cw) + 'px';
    this.acBox.innerHTML = a.items.map((w, i) => '<div data-i="' + i + '" role="option" aria-selected="' + (i === a.sel) + '" class="' + (i === a.sel ? 'on' : '') + '"><b class="' + (KW.has(w) ? 't-kw' : (G.Racket && G.Racket.PRIMS.has(w)) ? 't-fn' : '') + '">' + esc(w) + '</b><small>' + esc(describe(w)) + '</small></div>').join('') + '<div class="achint">↑↓ wählen · Enter/Tab übernehmen · Esc schließen</div>';
    this.acBox.style.display = 'block';
    const sel = this.acBox.children[a.sel]; if (sel && sel.scrollIntoView) sel.scrollIntoView({ block: 'nearest' });
  }
  acHide() { this.ac = null; if (this.acBox) this.acBox.style.display = 'none'; }
  acAccept() {
    const a = this.ac; if (!a) return; const w = a.items[a.sel]; const p = this.ta.selectionStart;
    this.acHide(); this.edit(a.s, p, w); this.acHide(); this.renderMatch();
  }
  acKey(e) {
    if ((e.ctrlKey || e.metaKey) && (e.key === ' ' || e.code === 'Space')) { if (this.acOn()) { e.preventDefault(); this.acUpdate(null, true); return true; } return false; }
    if (!this.ac) return false;
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { e.preventDefault(); const n = this.ac.items.length; this.ac.sel = (this.ac.sel + (e.key === 'ArrowDown' ? 1 : n - 1)) % n; this.acDraw(); return true; }
    if ((e.key === 'Enter' && !e.ctrlKey && !e.metaKey && !e.shiftKey) || e.key === 'Tab') { e.preventDefault(); this.acAccept(); return true; }
    if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); this.acHide(); return true; }
    if (e.key === 'ArrowLeft' || e.key === 'ArrowRight' || e.key === 'Home' || e.key === 'End' || e.key === 'PageUp' || e.key === 'PageDown') this.acHide();
    return false;
  }
  format() { const v = reindent(this.ta.value); this.edit(0, this.ta.value.length, v, 0); }
  focus() { this.ta.focus(); }
}
/* Statischer, eingefärbter Code (für Lektionen) */
function codeHTML(code) { return highlight(code); }

G.RktEditor = { CodeEditor, highlight, codeHTML, tokenize, reindent, indentAt, esc, bracketInfo, SETTINGS, setAutocomplete, setAutoClose, completions };
})(window);
