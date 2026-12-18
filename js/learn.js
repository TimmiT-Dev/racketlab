/* =====================================================================
   learn.js – Lernpfad: Lektionen, Codeblöcke, Übungen mit echter
   Ausführung, Quiz-Engine, Escape Rooms, Wiederholung und Testmodus
   ===================================================================== */
(function (G) {
'use strict';
const R = G.Racket, V = G.Viz, St = G.Store, S = St.S, E = G.RktEditor;
const el = V.el, esc = V.esc, ov = V.ov;
const $ = id => document.getElementById(id);
const CH = G.CHAPTERS = (G.CHAPTERS || []).sort((a, b) => a.no - b.no);
const LESSONS = []; CH.forEach(c => c.lessons.forEach(l => { l.ch = c; LESSONS.push(l); }));
// „Einfach erklärt" + Aufwärmaufgaben (js/content/easy-*.js) in die Lektionen einhängen
LESSONS.forEach(l => { const e = (G.EASY || {})[l.id]; if (e) { l.easy = e.easy; l.warmup = e.warmup; } });
const byId = id => LESSONS.find(l => l.id === id);
const hl = code => E.highlight(code);
const shuffle = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };

/* ---------------- Fortschritt ---------------- */
function lessonDone(l) { return !!S.done[l.id]; }
function chapDone(c) { return c.lessons.every(lessonDone); }
function chapUnlocked(c) { if (S.unlockAll || S.unlock[c.id]) return true; const i = CH.indexOf(c); return i === 0 || chapDone(CH[i - 1]); }

/* ---------------- Fortschritts-Ampel ---------------- */
/* Die Ampel kann zurückgesetzt werden (S.amp). Danach zählt sie nur noch, was seit dem
   Zurücksetzen bearbeitet wurde. XP, abgeschlossene Lektionen usw. bleiben unberührt. */
function ampSrc() { return S.amp || S; }
function ampRecord(kind, id, val) { if (!S.amp) return; const a = S.amp; if (kind === 'wrong') { a.wrong[id] = (a.wrong[id] || 0) + 1; return; } if (kind === 'quiz') delete a.wrong[id]; a[kind][id] = val === undefined ? true : val; }
function ampEmpty() { const a = S.amp; return !!a && !a.exam && ['done', 'ex', 'exSol', 'quiz', 'wrong'].every(k => !Object.keys(a[k]).length); }
function resetAmpel() { S.amp = { since: new Date().toLocaleDateString('de-DE'), done: {}, ex: {}, exSol: {}, quiz: {}, wrong: {}, exam: null }; St.save(); }
function chapScore(c) {
  const src = ampSrc();
  const ls = c.lessons, nL = ls.length;
  const exs = [].concat(...ls.map(l => l.exercises || [])), qs = [].concat(...ls.map(l => (l.quiz || []).map((_, k) => l.id + '-q' + k)));
  const lf = ls.filter(l => src.done[l.id]).length / nL;
  const ef = exs.length ? exs.reduce((a, e) => a + (src.ex[e.id] ? 1 : src.exSol[e.id] ? 0.4 : 0), 0) / exs.length : lf;
  const qf = qs.length ? qs.filter(q => src.quiz[q]).length / qs.length : lf;
  const open = qs.filter(q => src.wrong[q]).length;
  const score = Math.max(0, 0.4 * lf + 0.35 * ef + 0.25 * qf - 0.03 * open);
  return { score, lf, ef, qf, open };
}
const COLOR = sc => ampEmpty() ? 'neutral' : sc >= 0.75 ? 'gruen' : sc >= 0.4 ? 'gelb' : 'rot';
const CTXT = { rot: 'Rot – noch nicht klausurbereit', gelb: 'Gelb – auf einem guten Weg', gruen: 'Grün – klausurbereit', neutral: 'Neutral – noch keine neue Einschätzung' };
function readiness() {
  const per = CH.map(c => Object.assign({ c }, chapScore(c)));
  const tot = per.reduce((a, p) => a + p.c.lessons.length, 0);
  let score = per.reduce((a, p) => a + p.score * p.c.lessons.length, 0) / tot;
  const ex = ampSrc().exam;
  if (ex) score = 0.7 * score + 0.3 * (ex.total / 90);
  const weakest = per.filter(p => p.score < 0.75).sort((a, b) => a.score - b.score)[0] || null;
  return { score, color: COLOR(score), per, weakest, neutral: ampEmpty() };
}
function lamp(color, size) { size = size || 14; return '<span class="amp' + (color === 'neutral' ? ' neutral' : '') + '" style="--s:' + size + 'px" title="' + CTXT[color] + '"><i class="r' + (color === 'rot' ? ' on' : '') + '"></i><i class="y' + (color === 'gelb' ? ' on' : '') + '"></i><i class="g' + (color === 'gruen' ? ' on' : '') + '"></i></span>'; }
function ampelCard(opts) {
  opts = opts || {};
  const r = readiness();
  const d = el('div', { class: 'card ampcard' });
  const exNow = ampSrc().exam;
  d.innerHTML = '<div class="ampbig">' + lamp(r.color, 30) + '</div><div style="flex:1;min-width:0"><div class="mu" style="font-size:12.5px">Deine Klausur-Ampel</div><h3 style="font-size:20px">' + CTXT[r.color] + (r.neutral ? '' : ' · ' + Math.round(100 * r.score) + ' %') + '</h3><div class="mu" style="font-size:13.5px;margin:2px 0 8px">' +
    (S.amp ? '<b>Neu eingeschätzt seit ' + esc(S.amp.since) + ':</b> Die Ampel zählt nur, was du seitdem bearbeitet hast – Lektionen erneut bestätigen, Übungen lösen, Quizfragen beantworten, Probeklausur. ' + (r.neutral ? 'Bisher ist noch nichts dazugekommen, deshalb ist sie neutral. ' : '') : '') +
    'Berechnet aus abgeschlossenen Lektionen (40 %), gelösten Übungen (35 %) und richtig beantworteten Quizfragen (25 %); offene Fehler in der Wiederholungsliste ziehen etwas ab' + (exNow ? ', die Probeklausur zählt 30 % mit' : '') + '. Grün ab 75 %, Gelb ab 40 %.</div>' +
    '<div class="ampgrid">' + r.per.map(p => '<button class="ampch" data-c="' + p.c.id + '" title="Lektionen ' + Math.round(100 * p.lf) + ' % · Übungen ' + Math.round(100 * p.ef) + ' % · Quiz ' + Math.round(100 * p.qf) + ' %">' + lamp(COLOR(p.score), 10) + '<span>' + p.c.no + '. ' + esc(p.c.title) + '</span><b>' + Math.round(100 * p.score) + ' %</b></button>').join('') + '</div>' +
    (r.neutral ? '' : r.weakest ? '<div style="margin-top:8px;font-size:14px">Empfehlung: Arbeite als Nächstes an <b>Kapitel ' + r.weakest.c.no + ' · ' + esc(r.weakest.c.title) + '</b>' + (r.weakest.open ? ' (' + r.weakest.open + ' Fragen in der Wiederholung)' : '') + '.</div>' : '<div style="margin-top:8px">Alle Kapitel grün – jetzt die Probeklausur unter Zeitdruck schreiben!</div>') +
    '<div class="amprow"><button class="sm" data-amp="reset" title="Lernstand neu einschätzen – XP und Fortschritt bleiben erhalten">↺ Ampel zurücksetzen</button>' + (S.amp ? '<button class="sm ghost" data-amp="undo" title="Ampel wieder aus dem gesamten bisherigen Fortschritt berechnen">Gesamten Fortschritt wieder einrechnen</button>' : '') + '<button class="sm ghost" data-amp="xp" title="XP auf 0 setzen – Lernfortschritt bleibt erhalten">↺ XP zurücksetzen (' + S.xp + ' XP)</button></div><div class="ampconfirm hidden"></div></div>';
  d.querySelectorAll('.ampch').forEach(b => b.onclick = () => { const c = CH.find(x => x.id === b.dataset.c); if (opts.onNavigate) opts.onNavigate(); chapUnlocked(c) ? chapterPage(c) : lockedInfo(c); });
  const redraw = () => { const nd = ampelCard(opts); d.replaceWith(nd); if (opts.onChange) opts.onChange(); renderNav(); };
  const cf = d.querySelector('.ampconfirm');
  d.querySelector('[data-amp=reset]').onclick = () => {
    cf.classList.remove('hidden');
    cf.innerHTML = '<div class="callout warn"><b>Ampel wirklich zurücksetzen?</b>Die Ampel startet wieder neutral und berücksichtigt danach nur noch, was du ab jetzt bearbeitest. <b>Deine XP, abgeschlossenen Lektionen, gelösten Aufgaben, Abzeichen und Testergebnisse bleiben vollständig erhalten.</b><div style="display:flex;gap:8px;justify-content:flex-end;margin-top:8px"><button class="sm ghost" data-c="no">Abbrechen</button><button class="sm pri" data-c="yes">Ja, zurücksetzen</button></div></div>';
    cf.querySelector('[data-c=no]').onclick = () => { cf.classList.add('hidden'); cf.innerHTML = ''; };
    cf.querySelector('[data-c=yes]').onclick = () => { resetAmpel(); St.toast('Ampel zurückgesetzt – dein Fortschritt und deine XP bleiben erhalten'); redraw(); };
  };
  d.querySelector('[data-amp=xp]').onclick = () => {
    cf.classList.remove('hidden');
    cf.innerHTML = '<div class="callout warn"><b>XP wirklich zurücksetzen?</b>Deine ' + S.xp + ' XP werden auf 0 gesetzt, dein Level beginnt wieder bei 1. Das lässt sich nicht rückgängig machen. <b>Abgeschlossene Lektionen, gelöste Aufgaben, Abzeichen, Lernserie, Testergebnisse und die Ampel bleiben erhalten.</b><div style="display:flex;gap:8px;justify-content:flex-end;margin-top:8px"><button class="sm ghost" data-c="no">Abbrechen</button><button class="sm pri" data-c="yes">Ja, XP auf 0 setzen</button></div></div>';
    cf.querySelector('[data-c=no]').onclick = () => { cf.classList.add('hidden'); cf.innerHTML = ''; };
    cf.querySelector('[data-c=yes]').onclick = () => { S.xp = 0; St.save(); St.writeCookies(); St.toast('XP zurückgesetzt – Level 1, dein Lernfortschritt bleibt erhalten'); redraw(); };
  };
  const ub = d.querySelector('[data-amp=undo]'); if (ub) ub.onclick = () => { S.amp = null; St.save(); St.toast('Ampel berechnet sich wieder aus dem gesamten Fortschritt'); redraw(); };
  return d;
}

/* ---------------- Navigation links ---------------- */
let cur = null;
let page = null; // aktuell angezeigte Unterseite: {kind: 'overview'|'chapter'|'lesson'|'rooms'|'review', id}
function setPage(kind, id) { page = { kind, id }; if (G.App && G.App.route) G.App.route(kind === 'overview' ? 'learn' : kind === 'lesson' ? id : kind === 'chapter' ? 'learn/' + id : 'learn/' + kind); }
/* Zurück-Leiste mit Brotkrumen: crumbs = [[Text, Funktion|null], …] */
function backBar(label, onBack, crumbs) {
  const b = el('div', { class: 'backbar' });
  b.innerHTML = '<button class="back" title="Zurück: ' + esc(label) + '">← ' + esc(label) + '</button><nav class="crumbs" aria-label="Brotkrumen">' + crumbs.map((c, k) => (k ? '<span class="sep">›</span>' : '') + (c[1] ? '<a href="#" data-k="' + k + '">' + esc(c[0]) + '</a>' : '<span aria-current="page">' + esc(c[0]) + '</span>')).join('') + '</nav>';
  b.querySelector('.back').onclick = onBack;
  b.querySelectorAll('a[data-k]').forEach(a => a.onclick = e => { e.preventDefault(); crumbs[+a.dataset.k][1](); });
  return b;
}
function renderNav() {
  const L = $('chapList'); L.innerHTML = '';
  const nl = LESSONS.length, dn = LESSONS.filter(lessonDone).length;
  $('lpBar').style.width = Math.round(100 * dn / nl) + '%'; $('lpTxt').textContent = dn + ' von ' + nl + ' Lektionen abgeschlossen';
  CH.forEach(c => {
    const open = cur && cur.ch === c, un = chapUnlocked(c);
    const d = el('div', { class: 'chap' + (chapDone(c) ? ' done' : '') + (un ? '' : ' locked') });
    d.innerHTML = '<button class="ch" aria-expanded="' + open + '"><span class="no">' + (un ? c.no : '🔒') + '</span><span class="tt">' + esc(c.title) + '<small>' + lamp(COLOR(chapScore(c).score), 7) + ' ' + esc(c.sub) + '</small></span></button>';
    const ul = el('ul'); if (!open) ul.classList.add('hidden');
    c.lessons.forEach(l => {
      const li = el('li'); const b = el('button', { class: cur === l ? 'on' : '' }, '<span class="ck' + (lessonDone(l) ? ' ok' : '') + '"></span><span>' + esc(l.title) + '</span>' + (l.exam ? '<span class="er" title="Besonders klausurrelevant">Klausur</span>' : ''));
      b.onclick = () => openLesson(l); li.appendChild(b); ul.appendChild(li);
    });
    d.querySelector('.ch').onclick = () => { if (!un) return lockedInfo(c); ul.classList.toggle('hidden'); d.querySelector('.ch').setAttribute('aria-expanded', !ul.classList.contains('hidden')); };
    if (un) { const li = el('li'); const ob = el('button', { class: 'chov' + (page && page.kind === 'chapter' && page.id === c.id ? ' on' : '') }, '<span>☰ Kapitelübersicht</span>'); ob.onclick = () => chapterPage(c); li.appendChild(ob); ul.insertBefore(li, ul.firstChild); }
    d.appendChild(ul); L.appendChild(d);
  });
}
function lockedInfo(c) {
  const i = CH.indexOf(c);
  const b = St.dialog('Kapitel ' + c.no + ' ist noch gesperrt', '<p>Schließe zuerst alle Lektionen aus <b>Kapitel ' + CH[i - 1].no + ': ' + esc(CH[i - 1].title) + '</b> ab. Die Kapitel bauen aufeinander auf.</p><p class="mu">Du kannst es trotzdem jetzt öffnen – z. B. wenn du ein Thema gezielt wiederholen willst.</p><div style="display:flex;gap:8px;justify-content:flex-end"><button class="ghost" id="lN">Abbrechen</button><button class="pri" id="lY">Trotzdem freischalten</button></div>');
  b.querySelector('#lN').onclick = St.closeDialog; b.querySelector('#lY').onclick = () => { S.unlock[c.id] = true; St.save(); St.closeDialog(); chapterPage(c); };
}

/* ---------------- Startseite Lernen ---------------- */
function overview() {
  cur = null; setPage('overview'); renderNav();
  const P = $('lesson'); P.innerHTML = '';
  const w = el('div', { class: 'lwrap' });
  const next = LESSONS.find(l => !lessonDone(l) && chapUnlocked(l.ch)) || LESSONS[0];
  w.innerHTML = '<div class="lhead"><div class="kick">Dein Lernpfad zur Racket-Klausur</div><h1>Von null zur Klausur – Schritt für Schritt</h1><div class="goal">' + CH.length + ' Kapitel, ' + LESSONS.length + ' Lektionen, aufgebaut nach den Vorlesungsfolien EidP01–EidP11. Jede Lektion: <b>Lernziel → einfach erklärt mit Alltagsbeispiel → kurze Aufwärmaufgaben → genauer erklärt (Vorlesungsniveau) → Syntax → Schritt-für-Schritt-Auswertung → typische Fehler → eigene Übung → Quiz → Zusammenfassung</b>. Aller Code läuft im echten Interpreter.</div><div style="margin-top:14px;display:flex;gap:8px;flex-wrap:wrap"><button class="pri" id="goNext">' + (Object.keys(S.done).length ? 'Weiterlernen: ' : 'Starten: ') + esc(next.title) + ' →</button><button id="goRooms">🔐 Escape Rooms</button><button id="goRev">↻ Wiederholen (' + Object.keys(S.wrong).length + ')</button>' + (S.unlockAll ? '' : '<button class="ghost" id="goUnl" title="Für gezielte Wiederholung vor der Klausur">🔓 Alle Kapitel freischalten</button>') + '</div></div>';
  w.appendChild(ampelCard());
  const cards = el('div', { class: 'cards', style: 'margin-top:14px' });
  CH.forEach(c => {
    const dn = c.lessons.filter(lessonDone).length;
    const k = el('div', { class: 'card', style: 'cursor:pointer' }, '<div class="mu" style="font-size:12px">Kapitel ' + c.no + ' · Folien ' + esc(c.slides) + '</div><h3>' + esc(c.title) + '</h3><div class="mu" style="font-size:13.5px">' + esc(c.sub) + '</div><div class="prog" style="height:6px;border-radius:4px;background:var(--p2);margin-top:10px;overflow:hidden"><i style="display:block;height:100%;width:' + Math.round(100 * dn / c.lessons.length) + '%;background:var(--ok)"></i></div><div class="mu" style="font-size:12px;margin-top:4px">' + (chapUnlocked(c) ? dn + '/' + c.lessons.length + ' Lektionen' : '🔒 gesperrt') + '</div>');
    k.onclick = () => chapUnlocked(c) ? chapterPage(c) : lockedInfo(c);
    k.tabIndex = 0; k.setAttribute('role', 'button'); k.onkeydown = e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); k.onclick(); } };
    cards.appendChild(k);
  });
  w.appendChild(cards); P.appendChild(w); P.scrollTop = 0;
  w.querySelector('#goNext').onclick = () => openLesson(next);
  w.querySelector('#goRooms').onclick = rooms; w.querySelector('#goRev').onclick = review;
  const gu = w.querySelector('#goUnl'); if (gu) gu.onclick = () => { S.unlockAll = true; St.save(); overview(); };
}

/* ---------------- Kapitelübersicht (ein Lernpfad) ---------------- */
function chapterPage(c) {
  if (!chapUnlocked(c)) return lockedInfo(c);
  cur = null; setPage('chapter', c.id); renderNav();
  const P = $('lesson'); P.innerHTML = ''; P.scrollTop = 0;
  const mb = el('button', { class: 'sm mobnav' }, '☰ Lernpfad'); mb.onclick = () => $('learnSide').classList.toggle('hide'); P.appendChild(mb);
  const w = el('div', { class: 'lwrap' });
  w.appendChild(backBar('Alle Lernpfade', overview, [['Lernen', overview], ['Kapitel ' + c.no + ': ' + c.title, null]]));
  const dn = c.lessons.filter(lessonDone).length, sc = chapScore(c);
  const next = c.lessons.find(l => !lessonDone(l)) || c.lessons[0];
  const h = el('div', { class: 'lhead' });
  h.innerHTML = '<div class="kick">Kapitel ' + c.no + ' von ' + CH.length + ' · Folien ' + esc(c.slides) + '</div><h1>' + esc(c.title) + '</h1><div class="goal">' + esc(c.sub) + '</div><div class="prog" style="height:8px;border-radius:4px;background:var(--p2);margin-top:12px;overflow:hidden"><i style="display:block;height:100%;width:' + Math.round(100 * dn / c.lessons.length) + '%;background:var(--ok)"></i></div><div class="mu" style="font-size:13px;margin-top:4px">' + dn + ' von ' + c.lessons.length + ' Lektionen abgeschlossen · Ampel: ' + lamp(COLOR(sc.score), 9) + ' ' + (ampEmpty() ? 'neutral' : Math.round(100 * sc.score) + ' %') + '</div><div style="margin-top:14px;display:flex;gap:8px;flex-wrap:wrap"><button class="pri" id="cNext">' + (dn === c.lessons.length ? 'Wiederholen: ' : dn ? 'Weiterlernen: ' : 'Starten: ') + esc(next.title) + ' →</button></div>';
  h.querySelector('#cNext').onclick = () => openLesson(next);
  w.appendChild(h);
  const list = el('div', { class: 'lessonlist' });
  c.lessons.forEach((l, k) => {
    const b = el('button', { class: 'lcard' + (lessonDone(l) ? ' done' : '') }, '<span class="ck' + (lessonDone(l) ? ' ok' : '') + '"></span><span class="lt"><small>Lektion ' + (k + 1) + (l.slides ? ' · Folien ' + esc(l.slides) : '') + '</small><b>' + esc(l.title) + '</b></span>' + (l.exam ? '<span class="er" title="Besonders klausurrelevant">Klausur</span>' : '') + '<span class="mu">' + (lessonDone(l) ? 'abgeschlossen' : 'offen') + ' →</span>');
    b.onclick = () => openLesson(l);
    list.appendChild(b);
  });
  w.appendChild(list);
  const i = CH.indexOf(c);
  const nav = el('div', { class: 'lfoot' });
  nav.innerHTML = '<button class="ghost" id="cPrev"' + (i ? '' : ' disabled') + '>← ' + (i ? 'Kapitel ' + CH[i - 1].no : 'Kapitel') + '</button><button class="ghost" id="cAll">Alle Lernpfade</button><button id="cNx"' + (i < CH.length - 1 ? '' : ' disabled') + '>' + (i < CH.length - 1 ? 'Kapitel ' + CH[i + 1].no : 'Kapitel') + ' →</button>';
  nav.querySelector('#cAll').onclick = overview;
  if (i) nav.querySelector('#cPrev').onclick = () => chapterPage(CH[i - 1]);
  if (i < CH.length - 1) nav.querySelector('#cNx').onclick = () => chapterPage(CH[i + 1]);
  w.appendChild(nav);
  P.appendChild(w);
}

/* ---------------- Blöcke rendern ---------------- */
function codeBlock(b) {
  const d = el('div', { class: 'cblk' });
  d.innerHTML = ((b.title || b.tt) ? '<div class="ctitle">' + esc(b.title || b.tt) + '</div>' : '') + '<pre class="code">' + hl(b.code) + '</pre>';
  const btns = el('div', { class: 'cbtns' }), out = el('div', { class: 'cout' });
  const add = (txt, cls, fn, title) => { const x = el('button', { class: 'sm ' + (cls || ''), title: title || '' }, txt); x.onclick = fn; btns.appendChild(x); };
  if (b.run !== false) add('▶ Ausführen', 'run', () => { out.innerHTML = ''; const r = R.run(b.code); out.appendChild(V.renderOutput(r, { onBox: v => { out.appendChild(V.boxView(v)); } })); });
  if (b.step) add('⇥ Schritt für Schritt', '', () => { out.innerHTML = ''; out.appendChild(V.stepperView(b.code, { compact: true })); }, 'Ersetzungsmodell');
  if (b.trace) add('↻ Aufrufe zeigen', '', () => { out.innerHTML = ''; out.appendChild(V.traceView(R.run(b.code, { trace: true }))); }, 'Aufrufstapel');
  if (b.box) add('▦ Liste zeichnen', '', () => { out.innerHTML = ''; const r = R.run(b.code); const v = r.out.filter(o => o.kind === 'value').pop(); if (v) out.appendChild(V.boxView(v.value)); else out.appendChild(V.renderOutput(r)); });
  add('✎ In den Editor', 'ghost', () => G.App.openInEditor(b.code), 'Im großen Editor bearbeiten');
  d.append(btns, out);
  return d;
}
function annoBlock(b) {
  const d = el('div', { class: 'anno' });
  // Teile im Code markieren (erste passende Fundstelle ab letzter Position)
  let html = '', pos = 0; const code = b.anno; const marks = [];
  b.parts.forEach((p, k) => { const at = code.indexOf(p[0], p[2] != null ? p[2] : 0); if (at >= 0) marks.push({ s: at, e: at + p[0].length, k }); });
  marks.sort((a, c) => a.s - c.s);
  const flat = []; let last = 0; marks.forEach(m => { if (m.s >= last) { flat.push(m); last = m.e; } });
  flat.forEach(m => { html += hl(code.slice(pos, m.s)) + '<span class="ap" data-k="' + m.k + '">' + hl(code.slice(m.s, m.e)) + '</span>'; pos = m.e; });
  html += hl(code.slice(pos));
  d.innerHTML = '<pre>' + html + '</pre><table>' + b.parts.map((p, k) => '<tr data-k="' + k + '"><td>' + esc(p[0]) + '</td><td>' + p[1] + '</td></tr>').join('') + '</table>';
  const on = k => { d.querySelectorAll('[data-k]').forEach(x => x.classList.toggle('on', x.dataset.k == k)); };
  d.querySelectorAll('[data-k]').forEach(x => { x.onmouseenter = () => on(x.dataset.k); x.onclick = () => on(x.dataset.k); });
  d.onmouseleave = () => on(-1);
  return d;
}
// Was ist das? / Warum? / Wofür? / Alltagsbeispiel – vier Karten
function wwwBlock(w) {
  const d = el('div', { class: 'www' });
  [['was', '❓', 'Was ist das?'], ['warum', '💡', 'Warum braucht man das?'], ['wofuer', '🎯', 'Wofür nutzt man das?'], ['alltag', '🏠', 'Alltagsbeispiel']].forEach(([k, i, t]) => {
    if (w[k]) d.appendChild(el('div', { class: 'wcard w-' + k }, '<div class="wt"><span aria-hidden="true">' + i + '</span> ' + t + '</div><div>' + w[k] + '</div>'));
  });
  return d;
}
// Bauplan (feste Vorlage) + kurze Regeln
function bauplanBlock(b) {
  const d = el('div', { class: 'bauplan' });
  d.innerHTML = '<div class="bt">So ist es aufgebaut</div><pre class="code">' + hl(b.bauplan) + '</pre>' + (b.rules && b.rules.length ? '<div class="bt">Kurze Regeln</div><ul>' + b.rules.map(r => '<li>' + r + '</li>').join('') + '</ul>' : '');
  return d;
}
function blocks(list) {
  const f = document.createDocumentFragment();
  (list || []).forEach(b => {
    if (typeof b === 'string') { f.appendChild(el('p', null, b)); return; }
    if (b.p) f.appendChild(el('p', null, b.p));
    else if (b.www) f.appendChild(wwwBlock(b.www));
    else if (b.bauplan) f.appendChild(bauplanBlock(b));
    else if (b.h) f.appendChild(el('h3', { style: 'margin:18px 0 6px;font-size:17px' }, b.h));
    else if (b.code) f.appendChild(codeBlock(b));
    else if (b.anno) f.appendChild(annoBlock(b));
    else if (b.tip || b.warn || b.ana || b.exam) { const k = b.tip ? 'tip' : b.warn ? 'warn' : b.ana ? 'ana' : 'exam'; const t = b.tt || { tip: 'Tipp', warn: 'Achtung', ana: 'Vergleich aus dem Alltag', exam: 'Klausur-Hinweis' }[k]; f.appendChild(el('div', { class: 'callout ' + k }, '<b>' + esc(t) + '</b>' + b[k])); }
    else if (b.stepper) { const c = el('div', { class: 'cblk' }); c.innerHTML = '<div class="ctitle">Ersetzungsmodell: ' + esc(b.title || 'Schritt für Schritt') + '</div><pre class="code">' + hl(b.stepper) + '</pre>'; const o = el('div', { style: 'padding:8px 12px;border-top:1px solid var(--bd)' }); o.appendChild(V.stepperView(b.stepper, { compact: true, showAll: b.all })); c.appendChild(o); f.appendChild(c); }
    else if (b.trace) { const c = el('div', { class: 'cblk' }); c.innerHTML = '<div class="ctitle">Aufrufstapel: ' + esc(b.title || 'Rekursion beobachten') + '</div><pre class="code">' + hl(b.trace) + '</pre>'; const o = el('div', { style: 'padding:8px 12px;border-top:1px solid var(--bd)' }); o.appendChild(V.traceView(R.run(b.trace, { trace: true }))); c.appendChild(o); f.appendChild(c); }
    else if (b.boxv) { const r = R.run(b.boxv); const v = r.out.filter(o => o.kind === 'value').pop(); const c = el('div', { style: 'margin:10px 0' }); c.innerHTML = '<div class="mu" style="font:12.5px var(--mono);margin-bottom:4px">' + esc(b.boxv) + '</div>'; if (v) c.appendChild(V.boxView(v.value)); f.appendChild(c); }
    else if (b.table) f.appendChild(el('table', { class: 't' }, '<thead><tr>' + b.table.head.map(h => '<th>' + h + '</th>').join('') + '</tr></thead><tbody>' + b.table.rows.map(r => '<tr>' + r.map(c => '<td>' + c + '</td>').join('') + '</tr>').join('') + '</tbody>'));
    else if (b.ul) f.appendChild(el('ul', null, b.ul.map(x => '<li>' + x + '</li>').join('')));
    else if (b.ol) f.appendChild(el('ol', null, b.ol.map(x => '<li>' + x + '</li>').join('')));
    else if (b.html) f.appendChild(el('div', null, b.html));
  });
  return f;
}

/* ---------------- Übungen (echte Ausführung + Tests) ---------------- */
function stripComments(code) { return code.replace(/;[^\n]*/g, '').replace(/"(\\.|[^"\\])*"/g, '""'); }
function usesName(code, n) { const c = stripComments(code); const re = new RegExp('(^|[\\s()\\[\\]\'])' + n.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '(?=[\\s()\\[\\]]|$)'); return re.test(c); }
function lastVal(res) { const v = res.out.filter(o => o.kind === 'value').pop(); if (!v) throw Object.assign(new Error('Dein Programm liefert kein Ergebnis – es fehlt ein Ausdruck.'), { isRacket: true }); return v.value; }
function checkSolution(ex, code) {
  const res = R.run(code);
  const r = { res, tests: [], ok: false, msgs: [] };
  if (res.error) { r.msgs.push('Dein Programm hat einen Fehler – beheb ihn zuerst (siehe unten).'); return r; }
  (ex.mustUse || []).forEach(n => { if (!usesName(code, n)) r.msgs.push('Die Aufgabe verlangt, dass du <code>' + esc(n) + '</code> benutzt.'); });
  (ex.mustNot || []).forEach(n => { if (usesName(code, n)) r.msgs.push('Du darfst <code>' + esc(n) + '</code> hier nicht benutzen.'); });
  let allOk = true;
  (ex.tests || []).forEach(([expr, exp]) => {
    const t = { expr, exp };
    try {
      const want = R.evalIn(res.env, exp);
      try { const got = expr === '__last' ? lastVal(res) : R.evalIn(res.env, expr); t.got = R.show(got); t.want = R.show(want); t.ok = R.equal(got, want); }
      catch (e) { if (!e.isRacket) throw e; t.got = 'Fehler: ' + e.message; t.want = R.show(want); t.ok = false; }
    } catch (e) { if (!e.isRacket) throw e; t.ok = false; t.got = 'Fehler: ' + e.message; t.want = '?'; }
    if (!t.ok) allOk = false; r.tests.push(t);
  });
  r.ok = allOk && !r.msgs.length;
  return r;
}
function exercise(ex, opts) {
  opts = opts || {};
  const id = ex.id;
  const d = el('div', { class: 'ex' });
  d.innerHTML = '<div class="exh"><b>✎ ' + esc(ex.title) + '</b>' + (S.ex[id] ? '<span class="badge-ok">gelöst ✓</span>' : '<span class="mu" style="font-size:12.5px">+' + (ex.xp || 20) + ' XP</span>') + '</div><div class="exb"><div>' + ex.task + '</div><div class="edh"></div><div class="row" style="display:flex;gap:6px;flex-wrap:wrap"><button class="run sm" data-a="check">▶ Ausführen & prüfen</button><button class="sm" data-a="step" title="Ersetzungsmodell">⇥ Schritte</button><button class="sm" data-a="hint">💡 Hinweis</button><button class="sm ghost" data-a="sol">Musterlösung</button><button class="sm ghost" data-a="reset">↺ Neu beginnen</button></div><div class="hints"></div><div class="res"></div></div>';
  const ed = new E.CodeEditor(d.querySelector('.edh'), { value: (S['ed_' + id]) || ex.starter || '', minLines: Math.max(5, (ex.starter || '').split('\n').length + 1), onRun: () => check(), onChange: v => { S['ed_' + id] = v; clearTimeout(d._t); d._t = setTimeout(St.save, 500); } });
  let tries = 0, hintN = 0;
  const resEl = d.querySelector('.res'), hintsEl = d.querySelector('.hints');
  function check() {
    tries++;
    const r = checkSolution(ex, ed.value);
    resEl.innerHTML = '';
    if (r.ok) {
      resEl.appendChild(el('div', { class: 'cok' }, '<b>Richtig gelöst!</b> Alle ' + r.tests.length + ' automatischen Tests bestanden.' + (ex.after ? '<div style="margin-top:4px">' + ex.after + '</div>' : '')));
      if (!opts.warm) ampRecord('ex', id);
      if (!S.ex[id]) { S.ex[id] = true; St.save(); St.addXP(S.exSol[id] ? 5 : (ex.xp || 20), 'Aufgabe gelöst'); St.badge('firstex'); if (Object.keys(S.ex).length >= 10) St.badge('ex10'); d.querySelector('.exh span').outerHTML = '<span class="badge-ok">gelöst ✓</span>'; }
      opts.onSolved && opts.onSolved();
    } else {
      const fb = el('div', { class: 'cfail' });
      let h = '<b>Noch nicht ganz.</b>';
      if (r.msgs.length) h += '<ul>' + r.msgs.map(m => '<li>' + m + '</li>').join('') + '</ul>';
      if (r.tests.length && !r.res.error) h += '<ul>' + r.tests.map(t => '<li class="' + (t.ok ? 'pass' : 'fail') + '" style="font-family:var(--mono);font-size:13px">' + (t.ok ? '✓ ' : '✗ ') + (t.expr === '__last' ? 'Ergebnis deines Ausdrucks' : esc(t.expr)) + (t.ok ? '' : ' → bekommen: ' + ov(t.got) + ', erwartet: ' + ov(t.want)) + '</li>').join('') + '</ul>';
      if (tries >= 2 && ex.hints && hintN < ex.hints.length) h += '<div class="mu" style="margin-top:4px">Tipp: Klicke auf 💡 Hinweis.</div>';
      fb.innerHTML = h; resEl.appendChild(fb);
    }
    resEl.appendChild(V.renderOutput(r.res, { onLine: l => ed.gotoLine(l) }));
    if (r.res.error) ed.setError(r.res.error.src, r.res.error.line);
    if (tries >= 3) d.querySelector('[data-a=sol]').classList.remove('ghost');
  }
  d.querySelector('.row').onclick = e => {
    const a = e.target.dataset.a; if (!a) return;
    if (a === 'check') check();
    else if (a === 'step') { resEl.innerHTML = ''; resEl.appendChild(V.stepperView(ed.value, { compact: true })); }
    else if (a === 'hint') { if (!ex.hints || !ex.hints.length) { hintsEl.innerHTML = '<div class="callout tip"><b>Hinweis</b>Lies die Aufgabe noch einmal genau und denke an die Funktionsschablone aus der Lektion.</div>'; return; } if (hintN < ex.hints.length) hintN++; hintsEl.innerHTML = ex.hints.slice(0, hintN).map((h, k) => '<div class="callout tip"><b>Hinweis ' + (k + 1) + ' von ' + ex.hints.length + '</b>' + h + '</div>').join(''); }
    else if (a === 'sol') {
      if (tries < 3 && !S.ex[id] && !e.target.dataset.c) { e.target.dataset.c = 1; e.target.textContent = 'Wirklich? Erst selbst probieren lohnt sich! (nochmal klicken)'; return; }
      S.exSol[id] = true; if (!opts.warm) ampRecord('exSol', id); St.save(); opts.onSolution && opts.onSolution();
      const s = el('div', { class: 'sol' }, '<b>Musterlösung</b><pre>' + hl(ex.solution) + '</pre>' + (ex.explain ? '<div>' + ex.explain + '</div>' : '') + '<button class="sm">In meinen Editor übernehmen</button>');
      s.querySelector('button').onclick = () => { ed.value = ex.solution; };
      hintsEl.appendChild(s); e.target.textContent = 'Musterlösung';
    }
    else if (a === 'reset') { ed.value = ex.starter || ''; S['ed_' + id] = ex.starter || ''; St.save(); resEl.innerHTML = ''; }
  };
  return d;
}

/* ---------------- Quiz-Engine ---------------- */
// gibt {el, grade(), reveal()} zurück; mode: 'live' (eigener Prüfen-Button) oder 'deferred' (Testmodus)
function normAns(s) { return String(s).trim().replace(/\s+/g, ' ').replace(/^"|"$/g, '').toLowerCase(); }
function evalAnswer(code) { // liefert {v} oder {err}
  const r = R.run(code); const vals = r.out.filter(o => o.kind === 'value');
  if (r.error) return { err: r.error.msg }; return { v: vals.length ? vals[vals.length - 1].value : undefined, res: r };
}
function quiz(item, opts) {
  opts = opts || {}; const deferred = opts.mode === 'deferred';
  const d = el('div', { class: 'qz' });
  const T = { mc: 'Multiple Choice', tf: 'Richtig oder falsch?', predict: 'Ausgabe vorhersagen', fill: 'Code vervollständigen', bug: 'Fehler finden', match: 'Begriffe zuordnen', order: 'In die richtige Reihenfolge bringen' }[item.t];
  d.innerHTML = '<div class="qt">' + T + (opts.label ? ' · ' + esc(opts.label) : '') + '</div><div class="qq">' + (item.q || '') + '</div>';
  const body = el('div'); d.appendChild(body);
  let grade = () => false, reveal = () => { }, answered = () => true;
  const fb = el('div', { class: 'fb hidden' });
  if (item.t === 'mc' || item.t === 'tf') {
    const opts2 = item.t === 'tf' ? ['Richtig', 'Falsch'] : item.o;
    const right = item.t === 'tf' ? (item.a ? 0 : 1) : item.a;
    let sel = -1;
    if (item.code) body.appendChild(el('pre', { class: 'code' }, hl(item.code)));
    const box = el('div', { class: 'opts' }); body.appendChild(box);
    const order = item.t === 'tf' || item.fixed ? opts2.map((_, k) => k) : shuffle(opts2.map((_, k) => k));
    order.forEach(k => { const b = el('button', { class: 'opt' }, opts2[k]); b.dataset.k = k; b.onclick = () => { if (d.dataset.done) return; sel = k; box.querySelectorAll('.opt').forEach(x => x.classList.toggle('sel', +x.dataset.k === k)); if (!deferred) finish(); }; box.appendChild(b); });
    answered = () => sel >= 0; grade = () => sel === right;
    reveal = () => box.querySelectorAll('.opt').forEach(x => { const k = +x.dataset.k; x.classList.remove('sel'); if (k === right) x.classList.add('right'); else if (k === sel) x.classList.add('wrong'); });
  } else if (item.t === 'predict') {
    body.appendChild(el('pre', { class: 'code' }, hl(item.code)));
    const real = evalAnswer(item.code);
    const inp = el('input', { type: 'text', class: 'ans', placeholder: item.ph || 'Ergebnis eingeben, z. B. 42, \'(1 2), #true, Fehler', 'aria-label': 'Deine Vorhersage' }); body.appendChild(inp);
    if (!deferred) inp.onkeydown = e => { if (e.key === 'Enter') finish(); };
    answered = () => inp.value.trim() !== '';
    grade = () => {
      const a = inp.value.trim(); if (!a) return false;
      if (real.err) return /fehler|error/i.test(a);
      const v = real.v;
      if (v instanceof R.Closure) return /^(benutzerdefinierte )?funktion|lambda/i.test(a) && !/primitiv/i.test(a);
      if (v instanceof R.Prim) return /primitiv|^\+|^-|^\*|^\//i.test(a) || normAns(a) === normAns(v.name);
      if (normAns(a) === normAns(R.show(v)) || normAns(a) === normAns(R.show(v, { style: 'quote', frac: 'dec' })) || normAns(a) === normAns(R.show(v, { style: 'list', frac: 'frac' }))) return true;
      const u = evalAnswer(a); if (u.v !== undefined && !u.err) return R.equal(u.v, v);
      if (v instanceof R.Sym && normAns(a) === v.name.toLowerCase()) return true;
      return false;
    };
    reveal = () => { inp.disabled = true; };
    fb.dataset.extra = real.err ? 'Richtige Antwort: <b>Fehler</b> – ' + esc(real.err) : 'Richtige Antwort: <code>' + ov(R.show(real.v)) + '</code> (' + esc(R.typeOf(real.v)) + ')';
  } else if (item.t === 'fill') {
    const parts = item.code.split('___'); const pre = el('pre', { class: 'code' }); const ins = [];
    parts.forEach((p, k) => { pre.appendChild(el('span', null, hl(p))); if (k < parts.length - 1) { const i = el('input', { type: 'text', class: 'blank', size: Math.max(6, ((item.a[k] || [''])[0] || '').length + 2), 'aria-label': 'Lücke ' + (k + 1) }); ins.push(i); pre.appendChild(i); } });
    body.appendChild(pre);
    answered = () => ins.every(i => i.value.trim());
    grade = () => {
      const filled = parts.map((p, k) => p + (k < ins.length ? ins[k].value.trim() : '')).join('');
      if (item.tests) { const r = checkSolution({ tests: item.tests }, filled); return r.ok; }
      return ins.every((i, k) => item.a[k].some(alt => normAns(alt) === normAns(i.value)));
    };
    reveal = () => ins.forEach(i => i.disabled = true);
    fb.dataset.extra = 'Lösung: ' + item.a.map((a, k) => 'Lücke ' + (k + 1) + ': <code>' + esc(a[0]) + '</code>').join(', ');
  } else if (item.t === 'bug') {
    const lines = item.code.split('\n'); let sel = -1; const box = el('div', { style: 'background:var(--cb);border:1px solid var(--bd);border-radius:8px;padding:6px 0' });
    lines.forEach((ln, k) => { const b = el('button', { class: 'bugl' }, '<span class="mu">' + String(k + 1).padStart(2) + '  </span>' + hl(ln)); b.onclick = () => { if (d.dataset.done) return; sel = k; box.querySelectorAll('.bugl').forEach((x, j) => x.classList.toggle('sel', j === k)); if (!deferred) finish(); }; box.appendChild(b); });
    body.appendChild(el('div', { class: 'mu', style: 'font-size:13px;margin-bottom:4px' }, 'Klicke auf die fehlerhafte Zeile.')); body.appendChild(box);
    answered = () => sel >= 0; grade = () => sel === item.a;
    reveal = () => box.querySelectorAll('.bugl').forEach((x, j) => { x.classList.remove('sel'); if (j === item.a) x.classList.add('right'); else if (j === sel) x.classList.add('wrong'); });
  } else if (item.t === 'match') {
    const L = item.pairs.map((p, k) => k), Rr = shuffle(item.pairs.map((p, k) => k));
    const pair = {}; let selL = null; const colors = ['①', '②', '③', '④', '⑤', '⑥', '⑦'];
    const m = el('div', { class: 'match' }); const cl = el('div', { class: 'col' }), cr = el('div', { class: 'col' }); m.append(cl, cr); body.appendChild(m);
    body.appendChild(el('div', { class: 'mu', style: 'font-size:13px;margin-top:4px' }, 'Klicke links einen Begriff an, dann rechts die passende Erklärung.'));
    function draw() {
      cl.innerHTML = ''; cr.innerHTML = '';
      L.forEach(k => { const b = el('button', { class: selL === k ? 'sel' : '' }, item.pairs[k][0] + (pair[k] != null ? '<span class="tag">' + colors[k] + '</span>' : '')); b.onclick = () => { if (d.dataset.done) return; selL = k; draw(); }; cl.appendChild(b); });
      Rr.forEach(j => { const owner = Object.keys(pair).find(k => pair[k] === j); const b = el('button', {}, item.pairs[j][1] + (owner != null ? '<span class="tag">' + colors[owner] + '</span>' : '')); b.onclick = () => { if (d.dataset.done || selL == null) return; for (const k in pair) if (pair[k] === j) delete pair[k]; pair[selL] = j; selL = null; draw(); }; cr.appendChild(b); });
    }
    draw();
    answered = () => Object.keys(pair).length === L.length; grade = () => L.every(k => pair[k] === k);
    reveal = () => { [...cl.children].forEach((b, k) => { b.classList.add(pair[k] === k ? 'right' : 'wrong'); b.style.borderColor = pair[k] === k ? 'var(--ok)' : 'var(--er)'; }); };
    fb.dataset.extra = 'Richtig: ' + item.pairs.map(p => '<b>' + p[0] + '</b> → ' + p[1]).join('; ');
  } else if (item.t === 'order') {
    let ord = shuffle(item.lines.map((_, k) => k)); if (ord.every((x, k) => x === k) && ord.length > 1) ord.reverse();
    const box = el('div', { class: 'order' }); body.appendChild(box); let dragK = null;
    function draw() {
      box.innerHTML = '';
      ord.forEach((k, pos) => {
        const it = el('div', { class: 'it', draggable: 'true' }, '<span class="h">⠿</span><span class="c">' + hl(item.lines[k]) + '</span><button class="ghost" aria-label="nach oben">↑</button><button class="ghost" aria-label="nach unten">↓</button>');
        const [up, dn] = it.querySelectorAll('button');
        up.onclick = () => { if (pos > 0 && !d.dataset.done) { [ord[pos - 1], ord[pos]] = [ord[pos], ord[pos - 1]]; draw(); } };
        dn.onclick = () => { if (pos < ord.length - 1 && !d.dataset.done) { [ord[pos + 1], ord[pos]] = [ord[pos], ord[pos + 1]]; draw(); } };
        it.ondragstart = () => { dragK = pos; it.classList.add('drag'); };
        it.ondragend = () => it.classList.remove('drag');
        it.ondragover = e => e.preventDefault();
        it.ondrop = e => { e.preventDefault(); if (dragK == null || d.dataset.done) return; const x = ord.splice(dragK, 1)[0]; ord.splice(pos, 0, x); dragK = null; draw(); };
        box.appendChild(it);
      });
    }
    draw();
    grade = () => ord.every((x, k) => item.lines[x] === item.lines[k]);
    reveal = () => { [...box.children].forEach((it, k) => it.style.borderColor = item.lines[ord[k]] === item.lines[k] ? 'var(--ok)' : 'var(--er)'); };
    fb.dataset.extra = 'Richtige Reihenfolge:<pre class="code">' + item.lines.map(l => hl(l)).join('\n') + '</pre>';
  }
  d.appendChild(fb);
  function finish() {
    if (d.dataset.done) return;
    if (!answered()) { St.toast('Bitte erst eine Antwort geben.'); return; }
    const ok = grade(); d.dataset.done = 1; reveal();
    fb.classList.remove('hidden'); fb.classList.add(ok ? 'ok' : 'no');
    fb.innerHTML = '<b>' + (ok ? 'Richtig!' : 'Leider falsch.') + '</b> ' + (!ok && fb.dataset.extra ? fb.dataset.extra + '<br>' : (item.t === 'predict' && ok ? fb.dataset.extra + '<br>' : '')) + (item.why || '');
    if (item.code && item.t === 'predict' && !deferred) { const b = el('button', { class: 'sm', style: 'margin-top:6px' }, '⇥ Auswertung Schritt für Schritt ansehen'); b.onclick = () => { b.replaceWith(V.stepperView(item.code, { compact: true })); }; fb.appendChild(el('br')); fb.appendChild(b); }
    if (!deferred) { const rb = el('button', { class: 'sm ghost', style: 'margin-left:6px' }, '↺ nochmal'); rb.onclick = () => { const n = quiz(item, opts); d.replaceWith(n.el); }; fb.appendChild(rb); }
    opts.onDone && opts.onDone(ok);
    return ok;
  }
  if (!deferred && !['mc', 'tf', 'bug'].includes(item.t)) { const row = el('div', { class: 'row' }); const b = el('button', { class: 'pri sm' }, 'Antwort prüfen'); b.onclick = finish; row.appendChild(b); d.appendChild(row); }
  return { el: d, finish, answered: () => answered() };
}
// Aufwärmfragen: kleine XP einmalig, keine Wiederholungsliste, keine Ampel
function warmRecord(id, ok) { if (ok && !S.warm[id]) { S.warm[id] = true; St.addXP(2, 'Aufwärmen'); St.save(); } }
function quizRecord(qid, ok) {
  if (ok) { if (!S.quiz[qid]) { S.quiz[qid] = true; St.addXP(5, 'Quiz'); } delete S.wrong[qid]; ampRecord('quiz', qid); }
  else { S.wrong[qid] = (S.wrong[qid] || 0) + 1; ampRecord('wrong', qid); }
  St.save();
}

/* ---------------- Lektion anzeigen ---------------- */
const SECS = [['easy', 'Einfach erklärt'], ['warmup', 'Kurz checken: Aufwärmaufgaben'], ['explain', 'Genauer erklärt (Vorlesungsniveau)'], ['syntax', 'Syntax verstehen'], ['steps', 'Code Schritt für Schritt ausführen'], ['mistakes', 'Häufige Fehler'], ['exercises', 'Interaktive Übung'], ['quiz', 'Wissensüberprüfung'], ['summary', 'Zusammenfassung']];
function openLesson(l) {
  if (!chapUnlocked(l.ch)) return lockedInfo(l.ch);
  cur = l; setPage('lesson', l.id); renderNav();
  const P = $('lesson'); P.innerHTML = ''; P.scrollTop = 0;
  const w = el('div', { class: 'lwrap' });
  if (innerWidth < 820) $('learnSide').classList.add('hide');
  const mb = el('button', { class: 'sm mobnav' }, '☰ Lernpfad'); mb.onclick = () => $('learnSide').classList.toggle('hide'); P.appendChild(mb);
  const idx = LESSONS.indexOf(l);
  w.innerHTML = '<div class="lhead"><div class="kick">Kapitel ' + l.ch.no + ' · ' + esc(l.ch.title) + ' · Lektion ' + (l.ch.lessons.indexOf(l) + 1) + '/' + l.ch.lessons.length + (l.slides ? ' · Folien ' + esc(l.slides) : '') + (l.exam ? ' · <span style="color:var(--er)">klausurrelevant</span>' : '') + '</div><h1>' + esc(l.title) + '</h1><div class="goal"><b>1 · Lernziel:</b> ' + l.goal + '</div><div class="lnav">' + SECS.map(([k, t], i) => l[k] && (l[k].length) ? '<a href="#s-' + k + '">' + (i + 2) + ' ' + t + '</a>' : '').join('') + '</div></div>';
  w.insertBefore(backBar('Kapitel ' + l.ch.no + ': ' + l.ch.title, () => chapterPage(l.ch), [['Lernen', overview], ['Kapitel ' + l.ch.no + ': ' + l.ch.title, () => chapterPage(l.ch)], [l.title, null]]), w.firstChild);
  const qids = (l.quiz || []).map((_, k) => l.id + '-q' + k);
  const answeredQ = new Set();
  SECS.forEach(([k, t], i) => {
    if (!l[k] || !l[k].length) return;
    const s = el('section', { class: 'lsec', id: 's-' + k });
    s.appendChild(el('h2', null, '<span class="n">' + (i + 2) + '</span>' + t));
    if (k === 'mistakes') l.mistakes.forEach(m => s.appendChild(el('div', { class: 'mist' }, '<div class="mh">' + m.t + '</div><div class="mg"><div class="bad"><div class="mu" style="font-size:12px">✗ falsch</div><pre>' + hl(m.bad) + '</pre></div><div class="good"><div class="mu" style="font-size:12px">✓ richtig</div><pre>' + hl(m.good) + '</pre></div></div><div class="why">' + m.why + '</div>')));
    else if (k === 'warmup') {
      s.appendChild(el('p', { class: 'mu' }, 'Kleine Aufgaben, um zu prüfen, ob du die Grundidee verstanden hast. Sie zählen nicht für den Lektionsabschluss, geben aber ein paar XP.'));
      const n = l.warmup.length;
      l.warmup.forEach((w, j) => {
        const wid = l.id + '-w' + j;
        if (w.q) s.appendChild(quiz(w.q, { label: 'Aufwärmen ' + (j + 1) + '/' + n, onDone: ok => warmRecord(wid, ok) }).el);
        else if (w.ex) s.appendChild(exercise(Object.assign({ id: wid, xp: 10 }, w.ex), { warm: true }));
      });
    }
    else if (k === 'exercises') l.exercises.forEach(ex => s.appendChild(exercise(ex, { onSolved: updFoot, onSolution: updFoot })));
    else if (k === 'quiz') {
      s.appendChild(el('p', { class: 'mu' }, 'Beantworte alle Fragen. Falsch beantwortete Fragen landen in deiner Wiederholungsliste.'));
      l.quiz.forEach((q, j) => { const qq = quiz(q, { label: 'Frage ' + (j + 1) + '/' + l.quiz.length, onDone: ok => { quizRecord(qids[j], ok); answeredQ.add(j); updFoot(); } }); s.appendChild(qq.el); });
    }
    else if (k === 'summary') s.appendChild(el('div', { class: 'sum' }, '<ul>' + l.summary.map(x => '<li>' + x + '</li>').join('') + '</ul>'));
    else s.appendChild(blocks(l[k]));
    w.appendChild(s);
  });
  const foot = el('div', { class: 'lfoot' });
  w.appendChild(foot);
  function updFoot() {
    const exOk = (l.exercises || []).every(ex => S.ex[ex.id] || S.exSol[ex.id]);
    const qOk = (l.quiz || []).every((_, j) => answeredQ.has(j) || S.quiz[qids[j]]);
    const done = lessonDone(l);
    // nach dem Zurücksetzen der Ampel: Lektion für die Ampel erneut bestätigen (ohne XP)
    const A = S.amp, ampOpen = done && A && !A.done[l.id];
    const aEx = (l.exercises || []).every(ex => A && (A.ex[ex.id] || A.exSol[ex.id])), aQ = (l.quiz || []).every((_, j) => answeredQ.has(j) || (A && A.quiz[qids[j]]));
    foot.innerHTML = '<button class="ghost" id="lPrev"' + (idx ? '' : ' disabled') + '>← vorherige Lektion</button><div class="checklist"><span>' + (exOk ? '✅' : '⬜') + ' Übungen</span><span>' + (qOk ? '✅' : '⬜') + ' Quiz</span></div>' + (done ? '<span class="badge-ok">abgeschlossen ✓</span>' + (ampOpen ? '<button class="sm" id="lAmp"' + (aEx && aQ ? '' : ' disabled title="Für die neue Ampel-Einschätzung: Übungen und Quiz dieser Lektion erneut bearbeiten"') + '>Für die Ampel bestätigen</button>' : '') : '<button class="pri" id="lDone"' + (exOk && qOk ? '' : ' disabled title="Erst Übungen lösen (oder Musterlösung ansehen) und alle Quizfragen beantworten"') + '>Lektion abschließen (+30 XP)</button>') + '<button id="lNext"' + (idx < LESSONS.length - 1 ? '' : ' disabled') + '>nächste Lektion →</button>';
    const la = foot.querySelector('#lAmp'); if (la) la.onclick = () => { ampRecord('done', l.id, St.today()); St.save(); St.toast('Lektion für die Ampel bestätigt'); renderNav(); updFoot(); };
    if (idx) foot.querySelector('#lPrev').onclick = () => openLesson(LESSONS[idx - 1]);
    if (idx < LESSONS.length - 1) foot.querySelector('#lNext').onclick = () => { const n = LESSONS[idx + 1]; chapUnlocked(n.ch) ? openLesson(n) : lockedInfo(n.ch); };
    const db = foot.querySelector('#lDone'); if (db) db.onclick = () => completeLesson(l);
  }
  updFoot();
  P.appendChild(w);
}
function completeLesson(l) {
  S.done[l.id] = St.today(); ampRecord('done', l.id, St.today()); St.save(); St.addXP(30, 'Lektion abgeschlossen');
  if (chapDone(l.ch)) { St.addXP(50, 'Kapitel ' + l.ch.no + ' geschafft'); if (l.ch.badge) St.badge(l.ch.badge); }
  const idx = LESSONS.indexOf(l); const n = LESSONS[idx + 1];
  renderNav();
  if (n) openLesson(n); else overview();
}

/* ---------------- Escape Rooms ---------------- */
function rooms() {
  cur = null; setPage('rooms'); renderNav();
  const P = $('lesson'); P.innerHTML = ''; const w = el('div', { class: 'lwrap' });
  w.appendChild(backBar('Alle Lernpfade', overview, [['Lernen', overview], ['Escape Rooms', null]]));
  w.insertAdjacentHTML('beforeend', '<div class="lhead"><div class="kick">Spielerisch üben</div><h1>Escape Rooms</h1><div class="goal">Jede Tür öffnet sich nur mit der richtigen Racket-Lösung. Alle Lösungen werden wirklich ausgeführt und geprüft. Schaffst du es hinaus?</div></div>');
  G.ROOMS.forEach(r => w.appendChild(roomView(r)));
  P.appendChild(w); P.scrollTop = 0;
}
function roomView(r) {
  const d = el('div', { class: 'room' });
  const prog = () => S.rooms[r.id] || 0;
  function draw() {
    const p = prog(), done = p >= r.doors.length;
    d.innerHTML = '<div class="rh"><div style="font-size:12px;opacity:.8">' + esc(r.topic) + '</div><h3>' + esc(r.title) + '</h3><p style="margin:6px 0 0;opacity:.9">' + r.story + '</p></div><div class="doors">' + r.doors.map((x, k) => '<div class="door' + (k < p ? ' open' : k === p ? ' cur' : ' lock') + '" data-k="' + k + '">' + (k < p ? '✓' : k === p ? '?' : '🔒') + '<small>Tür ' + (k + 1) + '</small></div>').join('') + '<div class="door' + (done ? ' open' : ' lock') + '">' + (done ? '☀' : '🚪') + '<small>Ausgang</small></div></div>';
    const b = el('div', { class: 'rb2' });
    if (done) { b.innerHTML = '<b>🎉 Geschafft – du bist entkommen!</b> <span class="mu">' + esc(r.outro || '') + '</span> <button class="sm ghost" id="rr">Raum zurücksetzen</button>'; b.querySelector('#rr').onclick = () => { S.rooms[r.id] = 0; St.save(); draw(); }; }
    else {
      const door = r.doors[p];
      b.innerHTML = '<div style="margin-bottom:6px"><b>Tür ' + (p + 1) + ': ' + esc(door.name) + '</b><div class="mu">' + door.story + '</div></div>';
      const solved = () => { S.rooms[r.id] = p + 1; St.save(); St.addXP(15, 'Tür geöffnet'); if (p + 1 >= r.doors.length) { St.addXP(50, 'Escape Room gelöst'); St.badge('room'); if (G.ROOMS.every(x => (S.rooms[x.id] || 0) >= x.doors.length)) St.badge('rooms'); } setTimeout(draw, 900); };
      if (door.ex) b.appendChild(exercise(Object.assign({ id: r.id + '-d' + p, xp: 10 }, door.ex), { onSolved: solved }));
      else { const q = quiz(door.q, { onDone: ok => { if (ok) solved(); else St.toast('Die Tür bleibt zu. Versuch es nochmal (↺).'); } }); b.appendChild(q.el); }
    }
    d.appendChild(b);
  }
  draw(); return d;
}

/* ---------------- Wiederholung ---------------- */
function allQuiz() { const a = []; LESSONS.forEach(l => (l.quiz || []).forEach((q, k) => a.push({ id: l.id + '-q' + k, q, l }))); return a; }
function review() {
  cur = null; setPage('review'); renderNav();
  const P = $('lesson'); P.innerHTML = ''; const w = el('div', { class: 'lwrap' });
  const items = allQuiz().filter(x => S.wrong[x.id]).sort((a, b) => S.wrong[b.id] - S.wrong[a.id]);
  w.appendChild(backBar('Alle Lernpfade', overview, [['Lernen', overview], ['Wiederholung', null]]));
  w.insertAdjacentHTML('beforeend', '<div class="lhead"><div class="kick">Schwierige Themen</div><h1>Wiederholung</h1><div class="goal">Hier landen alle Fragen, die du falsch beantwortet hast – die häufigsten Fehler zuerst. Beantwortest du eine richtig, verschwindet sie aus der Liste.</div></div>');
  if (!items.length) w.appendChild(el('div', { class: 'card' }, 'Aktuell gibt es nichts zu wiederholen. 👍 Bearbeite Lektionen oder einen Test – falsch beantwortete Fragen erscheinen dann hier.'));
  items.forEach(x => { const q = quiz(x.q, { label: x.l.title + ' · ' + S.wrong[x.id] + '× falsch', onDone: ok => quizRecord(x.id, ok) }); w.appendChild(q.el); });
  P.appendChild(w); P.scrollTop = 0;
}

/* ---------------- Test-Bereich ---------------- */
/* Bereich „Test": opts.reset = erneuter Klick auf den aktiven Menüpunkt → Startseite des Bereichs */
let testRun = null;
function showTest(opts) {
  opts = opts || {};
  const P = $('testRoot');
  if (!opts.reset && !opts.force && P.children.length) return; // Bereich wieder betreten: Zustand behalten
  if (testRun && !opts.force) {
    const b = St.dialog('Laufenden Test abbrechen?', '<p>Du bist mitten in einem Test. Wenn du zur Test-Übersicht wechselst, wird der Test ohne Wertung abgebrochen.</p><div style="display:flex;gap:8px;justify-content:flex-end"><button class="ghost" id="tN">Weiter testen</button><button class="pri" id="tY">Test abbrechen</button></div>');
    b.querySelector('#tN').onclick = St.closeDialog; b.querySelector('#tY').onclick = () => { St.closeDialog(); testRun.stop(); showTest({ force: true }); };
    return;
  }
  testRun = null;
  P.innerHTML = ''; const w = el('div', { class: 'pagew' });
  const hist = S.tests.slice(-5).reverse();
  w.innerHTML = '<div class="lhead"><div class="kick">Wissensüberprüfung</div><h1>Test</h1><div class="goal">Ein zufällig zusammengestellter Test aus allen Aufgabentypen der Lektionen (Multiple Choice, Richtig/Falsch, Ausgabe vorhersagen, Lückencode, Fehlersuche, Zuordnen, Reihenfolge). Ausgewertet wird erst beim Abgeben – wie in einer Prüfung.</div></div>' +
    '<div class="card"><h3>Test zusammenstellen</h3><div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(240px,1fr));gap:4px;margin:8px 0">' + CH.map(c => '<label><input type="checkbox" value="' + c.id + '" checked> ' + c.no + '. ' + esc(c.title) + '</label>').join('') + '</div><div style="display:flex;gap:10px;align-items:center;flex-wrap:wrap"><label>Fragen: <select id="tN"><option>10</option><option selected>15</option><option>20</option><option>30</option></select></label><label><input type="checkbox" id="tT" checked> Zeitlimit (1 Min. pro Frage)</label><button class="pri" id="tGo">Test starten</button></div></div>' +
    (hist.length ? '<div class="card" style="margin-top:12px"><h3>Letzte Ergebnisse</h3>' + hist.map(h => '<div>' + esc(h.d) + ': <b>' + h.ok + '/' + h.n + '</b> (' + Math.round(100 * h.ok / h.n) + ' %)</div>').join('') + '</div>' : '');
  P.appendChild(w);
  w.querySelector('#tGo').onclick = () => {
    const chs = [...w.querySelectorAll('input[type=checkbox][value]:checked')].map(x => x.value);
    const pool = allQuiz().filter(x => chs.includes(x.l.ch.id));
    if (!pool.length) return St.toast('Bitte mindestens ein Kapitel wählen.');
    runTest(shuffle(pool).slice(0, +w.querySelector('#tN').value), w.querySelector('#tT').checked);
  };
}
function runTest(items, timed) {
  const P = $('testRoot'); P.innerHTML = ''; const w = el('div', { class: 'pagew' });
  const head = el('div', { class: 'bar', style: 'position:sticky;top:0;z-index:5;border-radius:10px;border:1px solid var(--bd)' }, '<h2>Test · ' + items.length + ' Fragen</h2><span class="grow"></span><span class="timer" id="tTim"></span><button class="pri" id="tSub">Abgeben</button>');
  w.appendChild(head);
  const qs = items.map((x, k) => { const q = quiz(x.q, { mode: 'deferred', label: 'Frage ' + (k + 1) + ' · ' + x.l.ch.title }); w.appendChild(q.el); return q; });
  P.appendChild(w); P.scrollTop = 0;
  let left = items.length * 60, tm = null;
  const tEl = head.querySelector('#tTim');
  if (timed) { const tick = () => { tEl.textContent = Math.floor(left / 60) + ':' + String(left % 60).padStart(2, '0'); if (left-- <= 0) submit(); }; tick(); tm = setInterval(tick, 1000); }
  testRun = { stop: () => { clearInterval(tm); testRun = null; } };
  function submit() {
    clearInterval(tm); testRun = null;
    let ok = 0; const byCh = {};
    qs.forEach((q, k) => { const c = items[k].l.ch.title; byCh[c] = byCh[c] || [0, 0]; byCh[c][1]++; let r = false; if (q.answered()) r = q.finish(); else { q.el.dataset.done = 1; q.el.appendChild(el('div', { class: 'fb no' }, '<b>Nicht beantwortet.</b>')); } if (r) { ok++; byCh[c][0]++; } quizRecord(items[k].id, !!r); });
    S.tests.push({ d: new Date().toLocaleString('de-DE'), n: items.length, ok }); St.save();
    const pct = Math.round(100 * ok / items.length);
    const xr = St.scoreXP(ok, items.length, 2 * items.length);
    if (pct >= 80) St.badge('test80'); St.addXP(xr.xp, 'Test');
    const nAns = qs.filter(q => q.answered()).length;
    head.innerHTML = '<h2>Ergebnis: ' + ok + ' / ' + items.length + ' (' + pct + ' %)</h2><span class="xpres" title="XP = 2 × Anzahl Fragen × Anteil richtiger Antworten">+' + xr.xp + ' von ' + xr.full + ' XP</span><span class="grow"></span><button id="tAgain">Neuer Test</button>';
    head.after(el('div', { class: 'card xpcard' }, '<b>Bewertung:</b> ' + ok + ' richtig · ' + (nAns - ok) + ' falsch' + (items.length - nAns ? ' · ' + (items.length - nAns) + ' nicht beantwortet (zählt als falsch)' : '') + '. <span class="mu">XP werden anteilig vergeben: alles richtig = ' + xr.full + ' XP, nichts richtig = 0 XP – hier ' + xr.pct + ' % → ' + xr.xp + ' XP.</span>'));
    head.querySelector('#tAgain').onclick = () => showTest({ force: true });
    const sumc = el('div', { class: 'card' }, '<h3>' + (pct >= 80 ? 'Stark! ' : pct >= 50 ? 'Solide – da geht noch was. ' : 'Dranbleiben! ') + 'Auswertung nach Kapitel</h3>' + Object.entries(byCh).map(([c, [a, n]]) => '<div style="display:flex;gap:8px;align-items:center;margin:4px 0"><span style="flex:1">' + esc(c) + '</span><span style="width:160px;height:8px;background:var(--p2);border-radius:4px;overflow:hidden"><i style="display:block;height:100%;width:' + Math.round(100 * a / n) + '%;background:' + (a / n >= .7 ? 'var(--ok)' : 'var(--wa)') + '"></i></span><b>' + a + '/' + n + '</b></div>').join('') + '<p class="mu">Falsche Antworten findest du unter <b>Lernen → ↻ Wiederholen</b>.</p>');
    head.after(sumc);
  }
  head.querySelector('#tSub').onclick = submit;
}

/* ---------------- Export ---------------- */
/* sub: Lektions-ID, Kapitel-ID, 'rooms' oder 'review'; opts.reset: zur Startseite des Bereichs */
function show(sub, opts) {
  opts = opts || {};
  if (opts.reset) { if (innerWidth >= 820) $('learnSide').classList.remove('hide'); return overview(); }
  if (sub) {
    const l = byId(sub); if (l) return openLesson(l);
    const c = CH.find(x => x.id === sub); if (c) return chapterPage(c);
    if (sub === 'rooms') return rooms(); if (sub === 'review') return review();
  }
  // Bereich wieder betreten: Unterseite beibehalten (Eingaben gehen nicht verloren)
  if (page && $('lesson').children.length) { if (page.kind === 'overview') return overview(); renderNav(); setPage(page.kind, page.id); return; }
  overview();
}
$('bRooms').onclick = rooms; $('bReview').onclick = review;
G.Learn = { readiness, lamp, ampelCard, CTXT, show, chapterPage, overview, resetAmpel, ampRecord, renderNav, openLesson, showTest, quiz, exercise, blocks, checkSolution, codeBlock, LESSONS, rooms };
})(window);
