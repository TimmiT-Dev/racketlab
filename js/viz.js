/* =====================================================================
   viz.js – Visualisierungen: Konsole, Stepper (Ersetzungsmodell),
   Aufrufstapel (Rekursion) und Box-Pointer-Diagramme für Listen
   ===================================================================== */
(function (G) {
'use strict';
const R = G.Racket, E = G.RktEditor;
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
const ov = s => esc(s).replace(/(\S)\u0305/g, '<span class="ov">$1</span>');
function el(tag, attrs, html) { const e = document.createElement(tag); if (attrs) for (const k in attrs) { if (k === 'class') e.className = attrs[k]; else if (k.startsWith('on')) e.addEventListener(k.slice(2), attrs[k]); else e.setAttribute(k, attrs[k]); } if (html != null) e.innerHTML = html; return e; }

/* ---------------- Konsole ---------------- */
function renderOutput(res, opts) {
  opts = opts || {};
  const box = el('div');
  const vals = res.out.filter(o => o.kind === 'value');
  if (!res.out.length) box.appendChild(el('div', { class: 'cinfo' }, res.defs && res.defs.length ? 'Definiert: ' + res.defs.map(esc).join(', ') + '. Rufe deine Funktion auf, um ein Ergebnis zu sehen, z. B. <code>(' + esc(res.defs[res.defs.length - 1]) + ' …)</code>.' : 'Das Programm hat keine Ausgabe. Schreibe einen Ausdruck, z. B. <code>(+ 1 2)</code>.'));
  for (const o of res.out) {
    if (o.kind === 'value') {
      const row = el('div', { class: 'cl' });
      row.innerHTML = '<span class="pr">&gt;</span><span class="val">' + ov(o.text) + '</span><span class="ty" title="Typ des Ergebnisses">' + esc(o.type) + '</span>' + (o.line ? '<span class="ln" title="Zur Zeile springen">Z. ' + o.line + '</span>' : '');
      if (o.line && opts.onLine) row.querySelector('.ln').onclick = () => opts.onLine(o.line);
      if ((o.value instanceof R.Pair || o.value instanceof R.StructVal) && opts.onBox) { const b = el('button', { class: 'sm ghost', title: 'Als Box-Pointer-Diagramm zeichnen' }, '▦ zeichnen'); b.onclick = () => opts.onBox(o.value); row.appendChild(b); }
      box.appendChild(row);
    } else if (o.kind === 'error') {
      const d = el('div', { class: 'cerr' });
      d.innerHTML = '<b>Fehler' + (o.line ? ' in Zeile ' + o.line : '') + ':</b> ' + ov(o.msg) + (o.hint ? '<div class="hint">' + esc(o.hint) + '</div>' : '');
      if (o.line && opts.onLine) { d.style.cursor = 'pointer'; d.title = 'Klicken: zur Zeile springen'; d.onclick = () => opts.onLine(o.line); }
      box.appendChild(d);
    } else if (o.kind === 'tests') {
      if (o.failed === 0) box.appendChild(el('div', { class: 'cok' }, (o.total === 1 ? 'Der Test wurde bestanden!' : 'Alle ' + o.total + ' Tests bestanden!') + ' ✓'));
      else {
        const d = el('div', { class: 'cfail' });
        d.innerHTML = '<b>' + o.failed + ' von ' + o.total + ' Tests fehlgeschlagen.</b><ul>' + o.fails.map(f => '<li>' + (f.line ? '<a href="#" data-l="' + f.line + '">Zeile ' + f.line + '</a>: ' : '') + ov(f.msg) + '</li>').join('') + '</ul>';
        d.querySelectorAll('a[data-l]').forEach(a => a.onclick = ev => { ev.preventDefault(); opts.onLine && opts.onLine(+a.dataset.l); });
        box.appendChild(d);
      }
    }
  }
  return box;
}

/* ---------------- Stepper ---------------- */
function stepperView(code, opts) {
  opts = opts || {};
  const wrap = el('div', { class: 'stp' });
  let res;
  try { res = R.stepProgram(code, { maxSteps: opts.maxSteps || 300 }); }
  catch (e) { wrap.innerHTML = '<div class="cerr"><b>Fehler:</b> ' + esc(e.message) + '</div>'; return wrap; }
  if (res.error) { wrap.innerHTML = '<div class="cerr"><b>Fehler' + (res.error.line ? ' in Zeile ' + res.error.line : '') + ':</b> ' + esc(res.error.msg) + (res.error.hint ? '<div class="hint">' + esc(res.error.hint) + '</div>' : '') + '</div>'; return wrap; }
  if (!res.groups.length) { wrap.innerHTML = '<div class="cinfo">Keine Ausdrücke zum Auswerten gefunden. Der Stepper zeigt die Auswertung aller Ausdrücke außerhalb von Definitionen, z. B. <code>(fakultaet 3)</code>.</div>'; return wrap; }
  const gs = opts.only != null ? [res.groups[res.groups.length - 1]] : res.groups;
  gs.forEach(g => wrap.appendChild(groupView(g, opts)));
  if (res.lifted.length && !opts.compact) wrap.appendChild(el('div', { class: 'cinfo' }, 'Nach außen gezogene lokale Definitionen: <code>' + res.lifted.map(esc).join('</code> <code>') + '</code>'));
  return wrap;
}
/* Darstellung wie auf Papier (Foliensatz 4): Ausgangsausdruck, darunter jede
   Umformung mit „=“. Der Teilausdruck, der im nächsten Schritt ersetzt wird, ist
   fett markiert. Bereits gezeigte Schritte bleiben stehen. */
function plain(html) { return html.replace(/<[^>]+>/g, '').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&amp;/g, '&'); }
function groupView(g, opts) {
  const d = el('div', { class: 'sgrp' });
  const n = g.terms.length - 1;
  d.innerHTML = '<div class="stitle">' + (g.line ? 'Zeile ' + g.line + ': ' : '') + esc(g.title) + ' — ' + n + ' Schritt' + (n === 1 ? '' : 'e') + (g.truncated ? ' (abgekürzt)' : '') + '</div>';
  const nav = el('div', { class: 'snav' });
  nav.innerHTML = '<button class="sm" data-a="first" title="Nur den Ausgangsausdruck zeigen">|◀ Anfang</button><button class="sm" data-a="prev" title="Letzten Schritt wieder ausblenden (Pfeil links)">◀ zurück</button><button class="sm pri" data-a="next" title="Nächsten Ersetzungsschritt darunter schreiben (Pfeil rechts)">Nächster Schritt ▶</button><button class="sm" data-a="last" title="Alle Schritte bis zum Ergebnis zeigen">Alle Schritte ▶|</button><span class="mu scount"></span><span class="grow"></span><label class="mu snotes"><input type="checkbox" checked> Regeln anzeigen</label><button class="sm ghost" data-a="copy" title="Gesamte Auswertung als Text kopieren">⧉ Kopieren</button>';
  const paper = el('div', { class: 'paper', tabindex: '0', 'aria-label': 'Auswertung nach dem Ersetzungsmodell', 'aria-live': 'polite' });
  d.append(nav, paper);
  let shown = opts.showAll ? n : 0;
  const lbl = nav.querySelector('.scount'), notes = nav.querySelector('.snotes input');
  const lineHTML = (k, cur) => '<div class="pl' + (cur ? ' cur' : '') + (k === n && !g.error && g.done ? ' res' : '') + '"><span class="eqs">' + (k ? '=' : '') + '</span><pre>' + R.prettyHTML(g.terms[k], k < n ? new Set([g.froms[k]]) : null) + '</pre>' + (k === n && !g.error && g.done && n ? '<span class="rtag">Ergebnis</span>' : '') + '</div>';
  function render() {
    let h = '';
    for (let k = 0; k <= shown; k++) {
      if (k) h += '<div class="prule">' + esc(g.notes[k - 1]) + '</div>';
      h += lineHTML(k, k === shown);
    }
    if (shown === n && g.error) h += '<div class="cerr" style="margin-top:8px"><b>Hier kann nicht weiter ausgewertet werden:</b> ' + esc(g.error.msg) + (g.error.hint ? '<div class="hint">' + esc(g.error.hint) + '</div>' : '') + '</div>';
    if (shown === n && g.truncated) h += '<div class="cinfo">Nach ' + n + ' Schritten abgekürzt – die Auswertung ist sehr lang (z. B. tiefe Rekursion).</div>';
    if (n === 0 && !g.error) h += '<div class="cinfo">Das ist bereits ein Wert – hier gibt es nichts mehr auszuwerten.</div>';
    paper.innerHTML = h;
    paper.classList.toggle('nonotes', !notes.checked);
    lbl.textContent = n ? 'Schritt ' + shown + ' von ' + n : '';
    nav.querySelector('[data-a=prev]').disabled = nav.querySelector('[data-a=first]').disabled = shown === 0;
    nav.querySelector('[data-a=next]').disabled = nav.querySelector('[data-a=last]').disabled = shown >= n;
  }
  function scrollCur() { const c = paper.querySelector('.pl.cur'); if (c && c.scrollIntoView) c.scrollIntoView({ block: 'nearest' }); }
  function copy() {
    const txt = g.terms.map((t, k) => { const p = plain(R.prettyHTML(t)).split('\n'); return (k ? '= ' : '  ') + p.join('\n  '); }).join('\n');
    (navigator.clipboard ? navigator.clipboard.writeText(txt) : Promise.reject()).then(() => G.Store && G.Store.toast('Auswertung kopiert'), () => G.Store && G.Store.toast('Kopieren nicht möglich'));
  }
  nav.onclick = e => {
    const b = e.target.closest('button'); const a = b && b.dataset.a; if (!a) return;
    if (a === 'next') shown = Math.min(n, shown + 1); else if (a === 'prev') shown = Math.max(0, shown - 1); else if (a === 'first') shown = 0; else if (a === 'last') shown = n; else if (a === 'copy') return copy();
    render(); scrollCur();
  };
  notes.onchange = () => paper.classList.toggle('nonotes', !notes.checked);
  paper.onkeydown = e => { if (e.key === 'ArrowRight') { e.preventDefault(); shown = Math.min(n, shown + 1); render(); scrollCur(); } else if (e.key === 'ArrowLeft') { e.preventDefault(); shown = Math.max(0, shown - 1); render(); scrollCur(); } };
  if (n === 0) nav.classList.add('hidden');
  render();
  return d;
}

/* ---------------- Aufrufstapel / Rekursion ---------------- */
function traceView(res, opts) {
  opts = opts || {};
  const wrap = el('div');
  const evs = res && res.trace ? res.trace.events : [];
  if (!evs.length) { wrap.innerHTML = '<div class="cinfo">Hier siehst du, welche <b>selbst definierten</b> Funktionen in welcher Reihenfolge aufgerufen wurden – mit Aufrufstapel. Führe ein Programm aus, das eine eigene (z. B. rekursive) Funktion aufruft, z. B. <code>(fakultaet 4)</code>.</div>'; return wrap; }
  const S = R.show;
  // Zustände vorberechnen
  const states = []; let stack = [];
  const lines = [];
  evs.forEach((e, k) => {
    const ind = '  '.repeat(e.depth);
    if (e.t === 'call') { stack = stack.concat([{ id: e.id, name: e.name, args: e.args, params: e.params }]); lines.push('<div class="c">' + ind + '→ (' + esc(e.name) + (e.args.length ? ' ' : '') + ov(e.args.map(a => S(a)).join(' ')) + ')</div>'); }
    else if (e.t === 'tail') { stack = stack.slice(0, -1).concat([{ id: e.id, name: e.name, args: e.args, params: e.params, tail: true }]); lines.push('<div class="t">' + ind + '↻ (' + esc(e.name) + (e.args.length ? ' ' : '') + ov(e.args.map(a => S(a)).join(' ')) + ')   <span class="mu">ersetzt den Frame</span></div>'); }
    else { const top = stack[stack.length - 1]; stack = stack.slice(0, -1); lines.push('<div class="r">' + ind + '← ' + ov(S(e.val)) + '   <span class="mu">(' + esc(e.name) + ' liefert)</span></div>'); e._fr = top; }
    states.push(stack);
  });
  wrap.innerHTML = '<div class="ctl"><button class="sm" data-a="first">|◀</button><button class="sm" data-a="prev">◀</button><button class="sm pri" data-a="play">▶ Abspielen</button><button class="sm" data-a="next">▶</button><button class="sm" data-a="last">▶|</button><input type="range" min="0" max="' + (evs.length - 1) + '" value="0" aria-label="Ereignis"><select aria-label="Tempo"><option value="1200">langsam</option><option value="650" selected>normal</option><option value="250">schnell</option></select></div>' +
    '<div class="texp"></div><div class="trc"><div><div class="mu" style="font-size:12px;margin-bottom:4px">Aufrufstapel (oben = aktiver Aufruf)</div><div class="stack"></div></div><div><div class="mu" style="font-size:12px;margin-bottom:4px">Ablauf aller Aufrufe' + (res.trace.truncated ? ' (gekürzt)' : '') + '</div><div class="tlog">' + lines.join('') + '</div></div></div>';
  const stEl = wrap.querySelector('.stack'), log = wrap.querySelector('.tlog'), exp = wrap.querySelector('.texp'), rng = wrap.querySelector('input'), spd = wrap.querySelector('select');
  let i = 0, timer = null;
  function frameTxt(f) { return '(' + esc(f.name) + (f.args.length ? ' ' : '') + ov(f.args.map(a => S(a)).join(' ')) + ')' + (f.params && f.params.length ? '<small>' + f.params.map((p, k) => esc(p) + ' = ' + ov(S(f.args[k]))).join(', ') + '</small>' : ''); }
  function show() {
    const st = states[i];
    stEl.innerHTML = '<div class="floor">Hauptprogramm</div>' + st.map((f, k) => '<div class="frame' + (k === st.length - 1 ? ' top' : '') + '">' + frameTxt(f) + '</div>').join('');
    log.querySelectorAll('div').forEach((d, k) => d.classList.toggle('cur', k === i));
    const cur = log.children[i]; if (cur) { const top = cur.offsetTop - log.offsetTop; if (top < log.scrollTop || top > log.scrollTop + log.clientHeight - 30) log.scrollTop = top - 60; }
    const e = evs[i];
    if (e.t === 'call') exp.innerHTML = '<b>Aufruf:</b> (' + esc(e.name) + ' ' + ov(e.args.map(a => S(a)).join(' ')) + ') kommt <b>oben auf den Stapel</b>.' + (st.length > 1 ? ' Der Aufruf darunter <b>wartet</b> auf dieses Ergebnis (verzögerte Operation).' : '') + ' Stapeltiefe: ' + st.length + '.';
    else if (e.t === 'tail') exp.innerHTML = '<b>Endrekursiver Aufruf:</b> (' + esc(e.name) + ' ' + ov(e.args.map(a => S(a)).join(' ')) + ') <b>ersetzt</b> den aktuellen Frame. Es bleibt nichts mehr zu tun, also muss nichts gemerkt werden – der Stapel wächst nicht. Genau das bewirkt ein <b>akkumulierender Parameter</b>.';
    else exp.innerHTML = '<b>Rückgabe:</b> ' + esc(e.name) + ' liefert <b>' + ov(S(e.val)) + '</b> und wird vom Stapel entfernt.' + (st.length ? ' Jetzt rechnet der wartende Aufruf (' + esc(st[st.length - 1].name) + ' …) mit diesem Ergebnis weiter.' : ' Das ist das Endergebnis.');
    rng.value = i;
  }
  function stop() { clearInterval(timer); timer = null; wrap.querySelector('[data-a=play]').textContent = '▶ Abspielen'; }
  wrap.querySelector('.ctl').onclick = e => {
    const a = e.target.dataset && e.target.dataset.a; if (!a) return;
    if (a === 'play') { if (timer) return stop(); if (i >= evs.length - 1) i = 0; e.target.textContent = '❚❚ Pause'; timer = setInterval(() => { if (i >= evs.length - 1) return stop(); i++; show(); }, +spd.value); return; }
    stop();
    if (a === 'next') i = Math.min(evs.length - 1, i + 1); else if (a === 'prev') i = Math.max(0, i - 1); else if (a === 'first') i = 0; else i = evs.length - 1;
    show();
  };
  rng.oninput = () => { stop(); i = +rng.value; show(); };
  log.onclick = e => { const d = e.target.closest('.tlog>div'); if (!d) return; stop(); i = [...log.children].indexOf(d); show(); };
  show();
  return wrap;
}

/* ---------------- Box-Pointer-Diagramm ---------------- */
function boxView(v) {
  const wrap = el('div', { class: 'boxv' });
  const CW = 34, CH = 30, GAP = 28, ROW = 74;
  const parts = []; let maxX = 0, maxY = 0;
  const atom = x => { const s = R.show(x); return s.length > 9 ? s.slice(0, 8) + '…' : s; };
  function draw(lst, x, y) { // gibt benötigte Breite zurück
    if (lst instanceof R.StructVal) return drawStruct(lst, x, y);
    const items = R.listToArr(lst); let cx = x;
    if (!items.length) { parts.push('<text x="' + x + '" y="' + (y + 20) + '">\'()</text>'); maxX = Math.max(maxX, x + 30); return 30; }
    items.forEach((it, k) => {
      parts.push('<rect class="cell" x="' + cx + '" y="' + y + '" width="' + CW + '" height="' + CH + '" rx="3"/><rect class="cell" x="' + (cx + CW) + '" y="' + y + '" width="' + CW + '" height="' + CH + '" rx="3"/>');
      if (k === 0) parts.push('<text class="lbl" x="' + cx + '" y="' + (y - 5) + '">first</text><text class="lbl" x="' + (cx + CW) + '" y="' + (y - 5) + '">rest</text>');
      let w = 2 * CW + GAP;
      if (it instanceof R.Pair || it instanceof R.StructVal || it === R.EMPTY && false) {
        const sx = cx + CW / 2, sy = y + CH / 2;
        parts.push('<path class="ln2" d="M' + sx + ' ' + sy + ' V' + (y + ROW - 4) + '" marker-end="url(#ah)"/>');
        const sw = draw(it, cx, y + ROW);
        w = Math.max(w, sw + GAP);
      } else {
        const t = atom(it);
        if (t.length <= 3) parts.push('<text x="' + (cx + CW / 2) + '" y="' + (y + 20) + '" text-anchor="middle">' + ov(t) + '</text>');
        else { parts.push('<path class="ln2" d="M' + (cx + CW / 2) + ' ' + (y + CH / 2) + ' V' + (y + CH + 18) + '" marker-end="url(#ah)"/><text x="' + (cx + 2) + '" y="' + (y + CH + 34) + '">' + ov(t) + '</text>'); w = Math.max(w, t.length * 8 + 14); maxY = Math.max(maxY, y + CH + 40); }
        parts.push('<circle cx="' + (cx + CW / 2) + '" cy="' + (y + CH / 2) + '" r="0"/>');
      }
      const rx = cx + CW * 1.5, ry = y + CH / 2;
      if (k < items.length - 1) parts.push('<path class="ln2" d="M' + rx + ' ' + ry + ' H' + (cx + w - 3) + '" marker-end="url(#ah)"/>');
      else parts.push('<path class="ln2" d="M' + (cx + CW + 3) + ' ' + (y + CH - 3) + ' L' + (cx + 2 * CW - 3) + ' ' + (y + 3) + '"/><text class="lbl" x="' + (cx + 2 * CW + 6) + '" y="' + (y + 19) + '">\'()</text>');
      cx += w; maxX = Math.max(maxX, cx + 30); maxY = Math.max(maxY, y + CH + 10);
    });
    return cx - x;
  }
  function drawStruct(s, x, y) {
    const f = s.type.fields, W = Math.max(110, ...f.map((n, k) => (n.length + atom(s.vals[k]).length) * 8 + 26));
    parts.push('<rect class="cell stc" x="' + x + '" y="' + y + '" width="' + W + '" height="' + (22 + f.length * 20) + '" rx="6"/><text x="' + (x + 8) + '" y="' + (y + 16) + '" style="font-weight:700">' + esc(s.type.name) + '</text>');
    f.forEach((n, k) => parts.push('<text x="' + (x + 8) + '" y="' + (y + 36 + k * 20) + '"><tspan class="lbl">' + esc(n) + ':</tspan> ' + ov(atom(s.vals[k])) + '</text>'));
    maxX = Math.max(maxX, x + W + 10); maxY = Math.max(maxY, y + 30 + f.length * 20);
    return W;
  }
  draw(v, 10, 22);
  const notation = v instanceof R.Pair ? consNotation(v) : '';
  wrap.innerHTML = '<svg width="' + (maxX + 10) + '" height="' + (maxY + 14) + '" role="img" aria-label="Box-Pointer-Diagramm"><defs><marker id="ah" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0 0L10 5L0 10z" fill="var(--mu)"/></marker></defs>' + parts.join('') + '</svg>' +
    (notation ? '<div class="mu" style="font:12.5px var(--mono);margin-top:6px">= ' + ov(notation) + '</div>' : '');
  return wrap;
}
function consNotation(v) {
  if (v === R.EMPTY) return "'()";
  if (v instanceof R.Pair) return '(cons ' + (v.first instanceof R.Pair || v.first === R.EMPTY ? consNotation(v.first) : R.show(v.first)) + ' ' + consNotation(v.rest) + ')';
  return R.show(v);
}

G.Viz = { renderOutput, stepperView, traceView, boxView, consNotation, el, esc, ov };
})(window);
