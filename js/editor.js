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
/* HTML für Highlighting; marks: [{s,e,cls}] (nicht überlappend) */
function highlight(text, opts) {
  opts = opts || {};
  const toks = tokenize(text); let depth = 0; let out = '';
  const match = opts.match || []; const errR = opts.err || null; const inQuote = [];
  // Symbole in quote-Listen einfärben
  let qd = -1;
  for (let k = 0; k < toks.length; k++) {
    const tk = toks[k]; let cls = '';
    let raw = text.slice(tk.s, tk.e);
    if (tk.t === 'op') { cls = 't-b' + (depth % 3); if (k > 0 && toks[k - 1].t === 'sy' && toks[k - 1].e - toks[k - 1].s === 1 && qd < 0) qd = depth; depth++; }
    else if (tk.t === 'cl') { depth = Math.max(0, depth - 1); cls = 't-b' + (depth % 3); if (qd === depth) qd = -1; }
    else if (tk.t === 'ws') cls = '';
    else if (qd >= 0 && (tk.t === 'id' || tk.t === 'fn' || tk.t === 'kw')) cls = 't-sy';
    else cls = 't-' + tk.t;
    if (tk.t === 'id') cls = qd >= 0 ? 't-sy' : '';
    if (match.includes(tk.s)) cls += (opts.mismatch ? ' t-bx' : ' t-bm');
    let h = esc(raw);
    if (errR && tk.s < errR.e && tk.e > errR.s && tk.t !== 'ws') cls += ' t-err';
    out += cls ? '<span class="' + cls.trim() + '">' + h + '</span>' : h;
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
    ta.addEventListener('input', () => { this.err = null; this.errLine = null; this.render(); this.o.onChange && this.o.onChange(ta.value); });
    ta.addEventListener('keydown', e => this.key(e));
    ['click', 'keyup', 'select', 'focus'].forEach(ev => ta.addEventListener(ev, () => this.renderMatch()));
    ta.addEventListener('blur', () => { this.mpos = null; this.render(); });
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
    this.pre.innerHTML = highlight(t, { match, mismatch, err: this.err });
    const lines = t.split('\n');
    const lh = 1.6;
    this.ta.style.height = 'calc(' + (Math.max(lines.length, this.o.minLines) * lh) + 'em + 20px)';
    this.ta.style.width = 'calc(' + Math.max(...lines.map(l => l.length), 20) + 'ch + 40px)';
    this.renderGutter(lines.length);
  }
  renderGutter(n) {
    n = n || this.ta.value.split('\n').length; let h = '';
    for (let k = 1; k <= Math.max(n, this.o.minLines); k++) h += '<div' + (k === this.errLine ? ' class="err"' : k === this.curLine ? ' class="cur"' : '') + '>' + k + '</div>';
    this.gut.innerHTML = h;
  }
  edit(start, end, ins, selS, selE) {
    const ta = this.ta; ta.focus(); ta.setSelectionRange(start, end);
    if (!document.execCommand || !document.execCommand('insertText', false, ins)) { ta.setRangeText(ins, start, end, 'end'); ta.dispatchEvent(new Event('input')); }
    if (selS != null) ta.setSelectionRange(selS, selE == null ? selS : selE);
  }
  key(e) {
    const ta = this.ta, v = ta.value, s = ta.selectionStart, en = ta.selectionEnd;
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
    if (this.o.autoClose && OPEN[e.key] && !e.ctrlKey && !e.metaKey) {
      e.preventDefault();
      const sel = v.slice(s, en);
      this.edit(s, en, e.key + sel + OPEN[e.key], s + 1, s + 1 + sel.length); return;
    }
    if (this.o.autoClose && CLOSE[e.key] && s === en && v[s] === e.key) {
      // nur überspringen, wenn die Klammern insgesamt ausgeglichen sind
      let d = 0; for (const tk of tokenize(v)) { if (tk.t === 'op') d++; else if (tk.t === 'cl') d--; }
      if (d === 0) { e.preventDefault(); ta.setSelectionRange(s + 1, s + 1); this.renderMatch(); return; }
    }
    if (this.o.autoClose && e.key === '"' && s === en) {
      e.preventDefault();
      if (v[s] === '"') { ta.setSelectionRange(s + 1, s + 1); return; }
      this.edit(s, en, '""', s + 1); return;
    }
    if (e.key === 'Backspace' && s === en && s > 0 && OPEN[v[s - 1]] === v[s]) { e.preventDefault(); this.edit(s - 1, s + 1, ''); return; }
  }
  format() { const v = reindent(this.ta.value); this.edit(0, this.ta.value.length, v, 0); }
  focus() { this.ta.focus(); }
}
/* Statischer, eingefärbter Code (für Lektionen) */
function codeHTML(code) { return highlight(code); }

G.RktEditor = { CodeEditor, highlight, codeHTML, tokenize, reindent, indentAt, esc };
})(window);
