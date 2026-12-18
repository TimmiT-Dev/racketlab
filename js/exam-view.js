/* =====================================================================
   exam-view.js – Klausurbereich: Analyse der Klausureinsicht,
   Themenübersicht und Probeklausur mit Timer und Auswertung
   ===================================================================== */
(function (G) {
'use strict';
const R = G.Racket, V = G.Viz, St = G.Store, S = St.S, E = G.RktEditor, X = G.EXAM;
const el = V.el, esc = V.esc, ov = V.ov, hl = c => E.highlight(c);
const $ = id => document.getElementById(id);
const norm = s => String(s).toLowerCase().replace(/→/g, '->').replace(/\s+/g, ' ').replace(/\(\s+/g, '(').replace(/\s+\)/g, ')').trim();

const TOPICS = [
  ['Syntax, Semantik, Pragmatik; Paradigmen', 'EidP01–02', '2017 · 2018 · 2021', 'k1l1'],
  ['lambda/define, Aufschreibregeln, Konstanten', 'EidP02–03', '2026 (mph→kmh)', 'k2l2'],
  ['Ersetzungsmodell Schritt für Schritt', 'EidP04, 09', '2017 · 2018 · 2021 · 2026', 'k3l1'],
  ['Wert und Typ angeben (let, lambda, primitive Funktion)', 'EidP02, 09', '2017 · 2026', 'k3l2'],
  ['cond, Regel 6, Grenzfälle', 'EidP05', 'in fast jeder Aufgabe', 'k4l2'],
  ['define-struct, Regeln 7/8', 'EidP06', '2017 · 2018 · 2026 (Person)', 'k5l1'],
  ['Gemischte Daten, Regel 9', 'EidP07', '2018 (Konten) · 2026 (W/F)', 'k5l3'],
  ['Symbole, S-Ausdrücke, first/rest', 'EidP08', '2021 · Übung 16', 'k6l3'],
  ['Listenschablone, Regeln 10–13', 'EidP08', '2017 · 2018 · 2026 (Minimum)', 'k7l2'],
  ['Zwei Listen (3 Fälle)', 'EidP08', '2018 (cross, shuffle)', 'k7l4'],
  ['Lokale Definitionen let/let*/letrec, Effizienz', 'EidP09', '2018 (extremum)', 'k8l1'],
  ['Korrektheitsbeweis (rekursive Induktion)', 'EidP09', '2017 · 2018 · 2026', 'k8l2'],
  ['Akkumulierende Parameter, Invariante', 'EidP10', '2018 (Sortieren) · 2026 (Minimum + Invariante)', 'k9l2'],
  ['filter / map / foldr: Wirkungsweise, Vertrag, Implementierung', 'EidP11', '2017 · 2018 · 2021 · 2026', 'k10l2'],
  ['Funktionen als Ergebnis (Typ 2)', 'EidP11', '2017 (flip, Wert/Typ)', 'k10l5'],
];

const EXAM_XP = 60; // XP bei voller Punktzahl (90/90)
let running = null;
/* opts.reset: erneuter Klick auf den aktiven Menüpunkt → Übersicht; ohne reset bleibt der Zustand erhalten */
function show(opts) {
  opts = opts || {};
  const P = $('examRoot');
  if (G.App && G.App.route) G.App.route('exam');
  if (!opts.reset && !opts.force && P.children.length) return;
  if (running && !opts.force) {
    const b = St.dialog('Probeklausur abbrechen?', '<p>Die Probeklausur läuft noch. Wenn du zur Klausur-Übersicht wechselst, wird sie <b>ohne Wertung abgebrochen</b> (deine Codeantworten bleiben gespeichert).</p><div style="display:flex;gap:8px;justify-content:flex-end"><button class="ghost" id="eN">Weiterschreiben</button><button class="pri" id="eY">Abbrechen und zur Übersicht</button></div>');
    b.querySelector('#eN').onclick = St.closeDialog; b.querySelector('#eY').onclick = () => { St.closeDialog(); running.stop(); show({ force: true }); };
    return;
  }
  running = null;
  P.innerHTML = '';
  const w = el('div', { class: 'pagew' });
  const last = S.exam;
  w.innerHTML = '<div class="lhead"><div class="kick">Prüfungstraining</div><h1>Klausur</h1><div class="goal">Hier ist deine Klausureinsicht ausgewertet: Was aus den Fotos sicher hervorgeht (<span class="src n">belegt</span>) und was erschlossen ist (<span class="src i">interpretiert</span>). Darauf aufgebaut: eine realistische <b>Probeklausur</b> (90 Punkte, 90 Minuten) mit automatischer Auswertung und vollständigen Musterlösungen.</div><div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:12px"><button class="pri" id="exStart">Probeklausur starten (90 Min.)</button><button id="exPractice">Üben mit Ausführen-Button</button>' + (last ? '<span class="mu" style="align-self:center">Letzter Versuch: <b>' + last.total + ' / 90</b> (' + esc(last.d) + ')</span>' : '') + '</div></div>';
  // Analyse
  const an = el('div', { class: 'card' });
  an.innerHTML = '<h3>1 · Rekonstruktion deiner Klausur (Klausureinsicht)</h3><p class="mu" style="font-size:14px;margin:4px 0 10px">Quellen: ' + esc(X.sources) + '</p><div class="scroll" style="overflow-x:auto"><table class="t stack"><thead><tr><th>Thema</th><th>Aus der Mitschrift</th><th>Rekonstruktion</th><th>Status</th><th>Üben</th></tr></thead><tbody>' +
    X.analysis.map(a => '<tr><td><b>' + esc(a.topic) + '</b></td><td style="font-size:13.5px">' + a.note + '</td><td style="font-size:13.5px">' + a.recon + '</td><td><span class="src ' + a.src + '">' + (a.src === 'n' ? 'belegt' : 'interpretiert') + '</span></td><td><button class="sm" data-l="' + a.lesson + '">Lektion →</button></td></tr>').join('') + '</tbody></table></div><p style="font-size:14px">' + X.format + '</p>';
  w.appendChild(an);
  // Themen
  const th = el('div', { class: 'card', style: 'margin-top:14px' });
  th.innerHTML = '<h3>2 · Klausurrelevante Themen aus Folien und Altklausuren</h3><div style="overflow-x:auto"><table class="t stack"><thead><tr><th>Thema</th><th>Folien</th><th>Geprüft in</th><th></th></tr></thead><tbody>' + TOPICS.map(t => '<tr><td>' + esc(t[0]) + '</td><td>' + esc(t[1]) + '</td><td>' + esc(t[2]) + '</td><td><button class="sm" data-l="' + t[3] + '">Lektion →</button></td></tr>').join('') + '</tbody></table></div><p class="mu" style="font-size:13.5px">Typische Aufgabentypen: Wahr/Falsch zu Begriffen · Wert und Typ · Auswertung nach dem Ersetzungsmodell · Funktion nach den Regeln entwickeln (Zweckbestimmung, Vertrag, Tests, Schablone) · rekursiv und mit Funktionen höherer Ordnung · Akkumulator mit Invariante · Korrektheitsbeweis.</p>';
  w.appendChild(th);
  P.appendChild(w); P.scrollTop = 0;
  w.querySelectorAll('[data-l]').forEach(b => b.onclick = () => G.App.go('learn', b.dataset.l));
  w.querySelector('#exStart').onclick = () => start(true);
  w.querySelector('#exPractice').onclick = () => start(false);
}

/* ---------------- Probeklausur ---------------- */
function start(examMode) {
  const P = $('examRoot'); P.innerHTML = '';
  const w = el('div', { class: 'pagew' });
  const head = el('div', { class: 'bar', style: 'position:sticky;top:0;z-index:5;border-radius:10px;border:1px solid var(--bd)' }, '<h2>Probeklausur · 90 Punkte</h2><span class="mu">' + (examMode ? 'Prüfungsmodus: Ausführen erst nach Abgabe' : 'Übungsmodus: Code darf ausgeführt werden') + '</span><span class="grow"></span><span class="timer" id="exTim"></span><button id="exBack" class="ghost">Abbrechen</button><button class="pri" id="exSub">Abgeben</button>');
  w.appendChild(head);
  w.appendChild(el('div', { class: 'callout tip' }, '<b>Hinweise</b>Bearbeitungszeit 90 Minuten. Hilfsmittel wie in der echten Klausur: keine. Tests müssen nur angegeben werden, wo verlangt. Aufgaben mit <span class="src i">interpretiert</span> sind aus der Mitschrift erschlossen.'));
  const graders = [];
  X.tasks.forEach(t => {
    const d = el('div', { class: 'task' });
    d.innerHTML = '<div class="th"><b>Aufgabe ' + t.no + ': ' + esc(t.title) + '</b><span class="src ' + t.src + '">' + (t.src === 'n' ? 'aus deiner Klausur' : 'interpretiert') + '</span><span class="pts">' + t.pts + ' Punkte</span></div>';
    const tb = el('div', { class: 'tb' }); if (t.intro) tb.appendChild(el('div', null, t.intro.replace(/<pre class="code">([\s\S]*?)<\/pre>/g, (m, c) => '<pre class="code" style="background:var(--cb);border:1px solid var(--bd);border-radius:8px;padding:8px 12px;font:13px/1.55 var(--mono);overflow-x:auto">' + hl(c.replace(/&lt;/g, '<').replace(/&gt;/g, '>')) + '</pre>')));
    t.parts.forEach(p => tb.appendChild(part(p, examMode, graders, t)));
    d.appendChild(tb); w.appendChild(d);
  });
  P.appendChild(w); P.scrollTop = 0;
  let left = 90 * 60; const tEl = head.querySelector('#exTim');
  const tick = () => { tEl.textContent = Math.floor(left / 60) + ':' + String(left % 60).padStart(2, '0'); if (left <= 0) { St.toast('Zeit abgelaufen – die Klausur wird abgegeben.'); submit(); } left--; };
  tick(); const tm = setInterval(tick, 1000);
  running = { stop: () => { clearInterval(tm); running = null; } };
  head.querySelector('#exBack').onclick = () => { clearInterval(tm); running = null; show({ force: true }); };
  let done = false;
  function submit() {
    if (done) return; done = true; clearInterval(tm); running = null;
    let auto = 0, autoMax = 0; const units = []; // units: einzeln bewertete Aufgaben {pts, max}
    graders.forEach(g => { const r = g.grade(); if (r.auto) { auto += r.pts; autoMax += r.max; (r.units || [{ pts: r.pts, max: r.max }]).forEach(u => units.push(u)); } });
    const maxTotal = X.tasks.reduce((a, t) => a + t.pts, 0) || 90;
    const res = el('div', { class: 'card', style: 'margin:12px 0' });
    head.innerHTML = '<h2>Auswertung</h2><span class="grow"></span><button id="exAgain">Zur Übersicht</button>';
    head.querySelector('#exAgain').onclick = () => show({ force: true });
    let xpGiven = 0, xpT = null;
    const award = why => { const xr = St.scoreXP(cur.total, maxTotal, EXAM_XP); const delta = xr.xp - xpGiven; if (delta) { xpGiven = xr.xp; St.addXP(delta, why); } };
    const cur = { total: 0 };
    const upd = () => {
      const selfG = graders.filter(g => g.self);
      const self = selfG.reduce((a, g) => a + g.selfPts(), 0);
      const total = Math.round((auto + self) * 2) / 2; cur.total = total;
      const xr = St.scoreXP(total, maxTotal, EXAM_XP);
      const cnt = St.countClasses(units.concat(selfG.filter(g => g.rated).map(g => ({ pts: g.selfPts(), max: g.max }))));
      const unrated = selfG.filter(g => !g.rated).length;
      res.innerHTML = '<h3>Ergebnis: ' + total + ' / ' + maxTotal + ' Punkte (' + Math.round(100 * total / maxTotal) + ' %)</h3><div class="mu">Automatisch bewertet: ' + (Math.round(auto * 2) / 2) + ' / ' + autoMax + ' · Selbst bewertet (offene Aufgaben): ' + self + '. Trage bei den offenen Aufgaben deine Punkte anhand der Musterlösung ein.</div><div style="height:10px;background:var(--p2);border-radius:5px;margin-top:8px;overflow:hidden"><i style="display:block;height:100%;width:' + Math.round(100 * total / maxTotal) + '%;background:' + (total >= maxTotal / 2 ? 'var(--ok)' : 'var(--wa)') + '"></i></div><p style="margin:8px 0 0">' + (total >= maxTotal / 2 ? 'Bestanden (Annahme: 50 %). ' : 'Noch nicht bestanden (Annahme: 50 %). ') + 'Schau dir bei jeder Aufgabe die Musterlösung an und wiederhole die verlinkten Lektionen.</p>' +
        '<div class="xpsum"><div><span class="xpbig">' + xr.xp + ' / ' + EXAM_XP + ' XP</span><div class="mu" style="font-size:13px">XP = ' + EXAM_XP + ' × erreichte Punkte ÷ ' + maxTotal + ' (gerundet). Alles richtig = ' + EXAM_XP + ' XP, nichts richtig = 0 XP, dazwischen anteilig – die Punkte jeder Aufgabe zählen mit ihrem Gewicht.</div></div>' +
        '<div class="gcount"><span class="g-ok">✓ ' + cnt.richtig + ' richtig</span><span class="g-part">◐ ' + cnt.teilweise + ' teilweise richtig</span><span class="g-no">✗ ' + cnt.falsch + ' falsch</span>' + (unrated ? '<span class="mu">' + unrated + ' offene Aufgabe' + (unrated > 1 ? 'n' : '') + ' noch nicht selbst bewertet</span>' : '') + '</div></div>';
      S.exam = { d: new Date().toLocaleString('de-DE'), total, auto };
      if (S.amp) S.amp.exam = S.exam;
      St.save();
    };
    graders.forEach(g => g.onSelf = () => { upd(); clearTimeout(xpT); xpT = setTimeout(() => award('Selbstbewertung Probeklausur'), 900); });
    head.after(res); upd(); St.badge('exam'); award('Probeklausur (' + Math.round(100 * cur.total / maxTotal) + ' % der Punkte)');
    w.querySelectorAll('.task').forEach((t, k) => { const b = el('button', { class: 'sm', style: 'margin:0 14px 12px' }, 'Passende Lektion wiederholen →'); b.onclick = () => G.App.go('learn', X.tasks[k].lesson); t.appendChild(b); });
    P.scrollTop = 0;
  }
  head.querySelector('#exSub').onclick = () => { if (!head.querySelector('#exSub').dataset.c) { head.querySelector('#exSub').dataset.c = 1; head.querySelector('#exSub').textContent = 'Wirklich abgeben?'; setTimeout(() => { const b = head.querySelector('#exSub'); if (b) { delete b.dataset.c; b.textContent = 'Abgeben'; } }, 3000); return; } submit(); };
}

function part(p, examMode, graders, t) {
  const d = el('div', { style: 'margin:10px 0' });
  if (p.type === 'tf') {
    const ans = {};
    const g = el('div', { class: 'tf' });
    p.items.forEach((it, k) => {
      g.appendChild(el('div', { style: 'font-size:14.5px' }, (k + 1) + '. ' + it[0]));
      const b = el('div', { class: 'b' }, '<button class="sm" data-v="1">wahr</button><button class="sm" data-v="0">falsch</button>');
      b.onclick = e => { const v = e.target.dataset.v; if (v == null || b.dataset.locked) return; ans[k] = v === '1'; b.querySelectorAll('button').forEach(x => x.classList.toggle('on', x === e.target)); };
      g.appendChild(b); it._b = b;
    });
    d.appendChild(g);
    graders.push({ grade: () => { let pts = 0; const units = []; p.items.forEach((it, k) => { const ok = ans[k] === it[1]; if (ok) pts++; units.push({ pts: ok ? 1 : 0, max: 1 }); it._b.dataset.locked = 1; it._b.after(el('div', { class: ok ? 'pass' : 'fail', style: 'grid-column:1/-1;font-size:13px;margin:-2px 0 6px' }, (ok ? '✓' : '✗ richtig: ' + (it[1] ? 'wahr' : 'falsch')) + (it[2] && !ok ? ' – ' + it[2] : ''))); }); return { auto: true, pts, max: p.items.length, units }; } });
  } else if (p.type === 'valtype') {
    p.items.forEach((it, k) => {
      const box = el('div', { style: 'border:1px solid var(--bd);border-radius:10px;padding:8px 12px;margin:8px 0' });
      box.innerHTML = '<div class="mu" style="font-size:12px">2.' + (k + 1) + ' (3 Punkte)</div><pre class="code" style="margin:4px 0;background:var(--cb);border:1px solid var(--bd);border-radius:8px;padding:8px 12px;font:13.5px/1.55 var(--mono)">' + hl(it.code) + '</pre><div style="display:grid;grid-template-columns:auto minmax(0,1fr);gap:6px;align-items:center"><label>Wert:</label><input type="text" class="vin" style="font-family:var(--mono)"><label>Typ:</label><input type="text" class="tin" style="font-family:var(--mono)"></div><div class="fb2"></div>';
      d.appendChild(box);
      graders.push({ grade: () => {
        const real = R.run(it.code); const v = real.out.filter(o => o.kind === 'value').pop().value;
        const va = box.querySelector('.vin').value.trim(), ta = box.querySelector('.tin').value.trim();
        let vok = false;
        if (it.prim) vok = /primitiv/i.test(va);
        else if (it.fun) vok = /funktion|lambda/i.test(va) && !/primitiv/i.test(va);
        else { const u = R.run(va); const uv = u.out.filter(o => o.kind === 'value').pop(); vok = !u.error && uv && R.equal(uv.value, v); if (!vok) vok = norm(va) === norm(R.show(v)); }
        const tok = it.types.some(x => norm(x) === norm(ta)) || (it.fun && /->/.test(norm(ta)) && /list/.test(norm(ta)));
        const pts = (vok ? 2 : 0) + (tok ? 1 : 0);
        box.querySelectorAll('input').forEach(i => i.disabled = true);
        box.querySelector('.fb2').innerHTML = '<div class="sol"><b>' + pts + '/3 Punkte.</b> Wert: <code>' + (it.prim ? 'primitive Funktion (max)' : it.fun ? 'Funktion' : ov(R.show(v))) + '</code> · Typ: <code>' + esc(it.tshow) + '</code> ' + (vok ? '✓' : '✗') + (tok ? '✓' : '✗') + '</div>';
        const sb = el('button', { class: 'sm', style: 'margin-top:6px' }, '⇥ Auswertung Schritt für Schritt'); sb.onclick = () => sb.replaceWith(V.stepperView(it.code, { compact: true })); box.querySelector('.fb2').appendChild(sb);
        return { auto: true, pts, max: 3 };
      } });
    });
  } else if (p.type === 'code') {
    d.innerHTML = '<div>' + p.task + ' <span class="pts">(' + p.pts + ' P.)</span></div><div class="edh" style="margin:6px 0"></div><div class="row" style="display:flex;gap:6px"></div><div class="out"></div>';
    const key = 'exam_' + p.id;
    const ed = new E.CodeEditor(d.querySelector('.edh'), { value: S[key] || p.starter || '', minLines: 8, onChange: v => { S[key] = v; clearTimeout(d._t); d._t = setTimeout(St.save, 600); } });
    const out = d.querySelector('.out');
    const runB = el('button', { class: 'sm run' }, '▶ Ausführen'); runB.onclick = () => { out.innerHTML = ''; out.appendChild(V.renderOutput(R.run(ed.value), { onLine: l => ed.gotoLine(l) })); };
    if (!examMode) d.querySelector('.row').appendChild(runB);
    graders.push({ grade: () => {
      const r = G.Learn.checkSolution(p, ed.value);
      const passed = r.tests.filter(x => x.ok).length, n = r.tests.length || 1;
      let pts = r.res.error ? 0 : p.pts * passed / n; if (r.msgs.length) pts = Math.min(pts, p.pts / 2);
      pts = Math.round(pts * 2) / 2;
      d.querySelector('.row').innerHTML = ''; d.querySelector('.row').appendChild(runB);
      out.innerHTML = '';
      out.appendChild(el('div', { class: r.ok ? 'cok' : 'cfail' }, '<b>' + pts + '/' + p.pts + ' Punkte</b> (automatische Tests: ' + passed + '/' + r.tests.length + ' bestanden)' + (r.msgs.length ? '<ul>' + r.msgs.map(m => '<li>' + m + '</li>').join('') + '</ul>' : '') + '<ul>' + r.tests.map(x => '<li class="' + (x.ok ? 'pass' : 'fail') + '" style="font-family:var(--mono);font-size:12.5px">' + (x.ok ? '✓ ' : '✗ ') + esc(x.expr) + (x.ok ? '' : ' → ' + ov(x.got) + ', erwartet ' + ov(x.want)) + '</li>').join('') + '</ul><div class="mu" style="font-size:12.5px">Hinweis: In der echten Klausur werden auch Zweckbestimmung, Vertrag und Tests bewertet.</div>'));
      out.appendChild(el('div', { class: 'sol' }, '<b>Musterlösung</b><pre>' + hl(p.solution) + '</pre>'));
      return { auto: true, pts, max: p.pts };
    } });
  } else if (p.type === 'free') {
    d.innerHTML = (p.task ? '<div>' + p.task + ' <span class="pts">(' + p.pts + ' P.)</span></div>' : '') + '<textarea class="free" placeholder="' + esc(p.ph || '') + '" aria-label="Deine Antwort"></textarea><div class="out"></div>';
    const ta = d.querySelector('textarea'); const key = 'examf_' + t.no + '_' + (p.task || '').length; ta.value = S[key] || ''; ta.oninput = () => { S[key] = ta.value; clearTimeout(d._t); d._t = setTimeout(St.save, 600); };
    const g = { self: true, val: 0, max: p.pts, rated: false, selfPts: () => g.val, grade: () => {
      ta.readOnly = true; const out = d.querySelector('.out');
      const sol = el('div', { class: 'sol' }, '<b>Musterlösung</b>' + (p.solution ? '<div>' + p.solution + '</div>' : '') + '<div class="mu" style="font-size:13px;margin-top:6px"><b>Bewertungsschema:</b> ' + esc(p.rubric) + '</div>');
      if (p.stepCode) { const sv = V.stepperView(p.stepCode, { compact: true, showAll: true }); sol.appendChild(el('div', { class: 'mu', style: 'font-size:13px;margin-top:8px' }, 'Vollständige Auswertung (vom Interpreter erzeugt):')); sol.appendChild(sv); }
      const inp = el('label', { style: 'display:block;margin-top:8px' }, 'Meine Punkte (Selbsteinschätzung): <input type="number" min="0" max="' + p.pts + '" step="0.5" value="0" style="width:80px"> / ' + p.pts);
      inp.querySelector('input').oninput = e => { g.val = Math.max(0, Math.min(p.pts, +e.target.value || 0)); g.rated = e.target.value !== ''; g.onSelf && g.onSelf(); };
      sol.appendChild(inp); out.appendChild(sol);
      return { auto: false };
    } };
    graders.push(g);
  }
  return d;
}

G.ExamView = { show, isRunning: () => !!running, EXAM_XP };
})(window);
