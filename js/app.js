/* =====================================================================
   app.js – App-Rahmen: Navigation, Home-IDE, Einstellungen
   ===================================================================== */
(function (G) {
'use strict';
const R = G.Racket, V = G.Viz, St = G.Store, S = St.S;
const $ = id => document.getElementById(id);
const esc = V.esc;
R.OPT.style = S.style; R.OPT.frac = S.frac;

const DEFAULT_CODE = `;; Willkommen im RacketLab!
;; Sprache: "Zwischenstufe mit lambda" – wie in der Vorlesung.
;; Klicke auf ▶ Ausführen (oder Strg+Enter).

;; berechnet die Fakultät einer natürlichen Zahl n
;; fakultaet: number -> number
(check-expect (fakultaet 0) 1)
(check-expect (fakultaet 5) 120)
(define fakultaet
  (lambda [n]
    (cond
      [(= n 0) 1]
      [else (* n (fakultaet (- n 1)))])))

(fakultaet 4)

;; Tipp: Schau dir danach die Reiter
;; "Schritte" und "Aufrufe" unten an!
`;

/* ---------------- Navigation ---------------- */
let view = 'home';
function go(v, sub) {
  view = v;
  document.querySelectorAll('#rail .nav').forEach(b => b.classList.toggle('on', b.dataset.view === v));
  document.querySelectorAll('.view').forEach(s => s.classList.toggle('on', s.id === 'v-' + v));
  if (v === 'learn') G.Learn.show(sub);
  if (v === 'test') G.Learn.showTest();
  if (v === 'exam') G.ExamView.show(sub);
  try { history.replaceState(null, '', '#' + (sub && v === 'learn' ? sub : v)); } catch (e) { }
  if (v === 'home') setTimeout(() => ed.render(), 0);
}
document.querySelectorAll('#rail .nav').forEach(b => b.onclick = () => go(b.dataset.view));

/* ---------------- Theme ---------------- */
$('bTheme').onclick = () => {
  const cur = document.documentElement.getAttribute('data-theme') || (matchMedia('(prefers-color-scheme: light)').matches ? 'light' : 'dark');
  const nx = cur === 'dark' ? 'light' : 'dark';
  document.documentElement.setAttribute('data-theme', nx);
  try { localStorage.setItem('rkt-theme', nx); } catch (e) { }
};
if (!document.documentElement.getAttribute('data-theme')) document.documentElement.setAttribute('data-theme', 'dark');

/* ---------------- XP-Anzeige ---------------- */
function showAmpel() { const d = St.dialog('Klausur-Ampel', ''); d.appendChild(G.Learn.ampelCard()); d.querySelectorAll('.ampch').forEach(b => b.addEventListener('click', () => { St.closeDialog(); go('learn'); })); }
function renderXP() {
  const l = St.level(), [a, b] = St.lvBounds(l);
  const rd = G.Learn.readiness();
  $('xpBox').innerHTML = '<button class="ghost railamp" id="ampBtn" title="' + G.Learn.CTXT[rd.color] + ' (' + Math.round(100 * rd.score) + ' %) – klicken für Details">' + G.Learn.lamp(rd.color, 13) + '<small>' + Math.round(100 * rd.score) + ' %</small></button>' + 'Level ' + l + '<b>' + S.xp + ' XP</b><div class="lvbar"><i style="width:' + Math.round(100 * (S.xp - a) / (b - a)) + '%"></i></div>' + (S.streak.n ? '🔥 ' + S.streak.n + ' Tag' + (S.streak.n > 1 ? 'e' : '') : '');
  $('ampBtn').onclick = showAmpel;
}

/* ---------------- Home: Editor ---------------- */
const ed = new G.RktEditor.CodeEditor($('ed'), { value: S.homeCode || DEFAULT_CODE, minLines: 12, onRun: runHome, onChange: v => { S.homeCode = v; clearTimeout(ed && ed._t); ed._t = setTimeout(St.save, 400); } });
let lastRes = null;
function tab(name) { document.querySelectorAll('#cons .ctabs button[data-ct]').forEach(b => b.classList.toggle('on', b.dataset.ct === name)); document.querySelectorAll('#cons .cpane').forEach(p => p.classList.toggle('on', p.id === 'p-' + name)); }
document.querySelectorAll('#cons .ctabs button[data-ct]').forEach(b => b.onclick = () => { tab(b.dataset.ct); if (b.dataset.ct === 'step' && !$('p-step').dataset.code) buildStepper(); });
function runHome() {
  const code = ed.value; const t0 = performance.now();
  const res = R.run(code, { trace: true }); lastRes = res;
  const ms = Math.round(performance.now() - t0);
  $('runInfo').textContent = 'ausgeführt in ' + ms + ' ms · ' + new Date().toLocaleTimeString('de-DE');
  const out = $('p-out'); out.innerHTML = '';
  out.appendChild(V.renderOutput(res, { onLine: l => ed.gotoLine(l), onBox: v => { tab('box'); $('boxOut').innerHTML = ''; $('boxOut').appendChild(V.boxView(v)); } }));
  if (res.error) ed.setError(res.error.src, res.error.line); else ed.setError(null, null);
  // Aufrufe
  const tp = $('p-trace'); tp.innerHTML = ''; tp.appendChild(V.traceView(res));
  $('p-step').innerHTML = ''; delete $('p-step').dataset.code;
  if (!document.querySelector('#cons .ctabs button.on[data-ct=trace]')) tab('out');
  S.runs++; St.save(); St.badge('firstrun'); if (S.runs >= 25) St.badge('runs25'); St.touchStreak();
}
function buildStepper() {
  const p = $('p-step'); p.innerHTML = ''; p.dataset.code = 1;
  p.appendChild(V.el('div', { class: 'cinfo' }, 'Das <b>Ersetzungsmodell</b> aus der Vorlesung: In jedem Schritt wird der markierte Teilausdruck durch einen einfacheren, gleichwertigen ersetzt – bis nur noch ein Wert übrig ist. Definitionen werden übersprungen, Tests nicht ausgewertet.'));
  p.appendChild(V.stepperView(ed.value));
}
$('bRun').onclick = runHome;
$('bStep').onclick = () => { tab('step'); buildStepper(); };
$('bFmt').onclick = () => ed.format();
$('bReset').onclick = () => { const b = St.dialog('Editor zurücksetzen?', '<p>Dein aktueller Code wird durch das Startbeispiel ersetzt.</p><div style="display:flex;gap:8px;justify-content:flex-end"><button class="ghost" id="rN">Abbrechen</button><button class="pri" id="rY">Zurücksetzen</button></div>'); b.querySelector('#rN').onclick = St.closeDialog; b.querySelector('#rY').onclick = () => { ed.value = DEFAULT_CODE; S.homeCode = DEFAULT_CODE; St.save(); St.closeDialog(); }; };
$('bSave').onclick = () => { navigator.clipboard && navigator.clipboard.writeText(ed.value).then(() => St.toast('Code in die Zwischenablage kopiert'), () => St.toast('Kopieren nicht möglich – markiere den Code und drücke Strg+C')); };
$('bOpen').onclick = () => $('fIn').click();
$('fIn').onchange = e => { const f = e.target.files[0]; if (!f) return; f.text().then(t => { ed.value = t; S.homeCode = t; St.save(); St.toast(f.name + ' geöffnet'); }); e.target.value = ''; };
$('boxGo').onclick = () => { const r = R.run($('boxIn').value); const o = $('boxOut'); o.innerHTML = ''; const v = r.out.find(x => x.kind === 'value'); if (r.error) o.appendChild(V.renderOutput(r)); else if (v && (v.value instanceof R.Pair || v.value instanceof R.StructVal)) o.appendChild(V.boxView(v.value)); else o.innerHTML = '<div class="cinfo">Das Ergebnis ist keine Liste/Struktur: ' + V.ov(v ? v.text : '–') + '</div>'; };
function openInEditor(code, run) { go('home'); ed.value = code; S.homeCode = code; St.save(); if (run) runHome(); else St.toast('Code in den Editor übernommen'); }

/* ---------------- Splitter ---------------- */
function drag(handle, onMove) {
  handle.addEventListener('pointerdown', e => { e.preventDefault(); handle.classList.add('drag'); handle.setPointerCapture(e.pointerId); const mv = ev => onMove(ev); const up = () => { handle.classList.remove('drag'); handle.removeEventListener('pointermove', mv); handle.removeEventListener('pointerup', up); }; handle.addEventListener('pointermove', mv); handle.addEventListener('pointerup', up); });
}
drag($('spSide'), e => { const x = e.clientX - $('homeSide').getBoundingClientRect().left; document.documentElement.style.setProperty('--sw', Math.max(200, Math.min(600, x)) + 'px'); });
drag($('spCons'), e => { const r = $('homeMain').getBoundingClientRect(); const h = r.bottom - e.clientY; $('cons').style.setProperty('--ch', Math.max(90, Math.min(r.height - 140, h)) + 'px'); });
$('bSide').onclick = () => { $('homeSide').classList.toggle('hide'); $('spSide').classList.toggle('hidden'); };
if (innerWidth < 820) { $('homeSide').classList.add('hide'); $('spSide').classList.add('hidden'); }

/* ---------------- Nachschlagewerk & Beispiele ---------------- */
let sideTab = 'ref';
document.querySelectorAll('.stabs button').forEach(b => b.onclick = () => { sideTab = b.dataset.st; document.querySelectorAll('.stabs button').forEach(x => x.classList.toggle('on', x === b)); renderSide(); });
$('refQ').oninput = renderSide;
function codeBlockMini(code) { return '<pre class="code" style="background:var(--cb);border:1px solid var(--bd);border-radius:6px;padding:6px 8px;overflow-x:auto;font:12.5px/1.55 var(--mono)">' + G.RktEditor.highlight(code) + '</pre>'; }
function renderSide() {
  const q = $('refQ').value.trim().toLowerCase(); const L = $('refList'); L.innerHTML = '';
  if (sideTab === 'ref') {
    let grp = null;
    G.REFERENCE.filter(r => !q || (r.n + ' ' + r.d + ' ' + (r.b || '')).toLowerCase().includes(q)).forEach(r => {
      if (r.g !== grp) { grp = r.g; L.appendChild(V.el('div', { class: 'rgrp' }, esc(grp))); }
      const d = V.el('details', { class: 'rcard' });
      d.innerHTML = '<summary><b>' + esc(r.n) + '</b><span>' + esc(r.d) + '</span></summary><div class="rb">' + (r.b || '') + (r.ex ? codeBlockMini(r.ex) + '<div style="display:flex;gap:6px"><button class="sm" data-a="ins">In Editor</button><button class="sm run" data-a="run">▶ Ausführen</button></div>' : '') + '</div>';
      if (r.ex) { d.querySelector('[data-a=ins]').onclick = () => openInEditor(r.ex); d.querySelector('[data-a=run]').onclick = () => openInEditor(r.ex, true); }
      L.appendChild(d);
    });
  } else {
    let grp = null;
    G.EXAMPLES.filter(x => !q || (x.t + ' ' + x.g + ' ' + x.code).toLowerCase().includes(q)).forEach(x => {
      if (x.g !== grp) { grp = x.g; L.appendChild(V.el('div', { class: 'rgrp' }, esc(grp))); }
      const d = V.el('details', { class: 'rcard' });
      d.innerHTML = '<summary><b style="font-family:var(--font)">' + esc(x.t) + '</b></summary><div class="rb">' + (x.d ? '<p style="margin:4px 0">' + x.d + '</p>' : '') + codeBlockMini(x.code) + '<div style="display:flex;gap:6px"><button class="sm" data-a="ins">In Editor</button><button class="sm run" data-a="run">▶ Ausführen</button></div></div>';
      d.querySelector('[data-a=ins]').onclick = () => openInEditor(x.code); d.querySelector('[data-a=run]').onclick = () => openInEditor(x.code, true);
      L.appendChild(d);
    });
  }
  if (!L.children.length) L.innerHTML = '<div class="cinfo" style="font-family:var(--font)">Nichts gefunden.</div>';
}
/* Beispiel-Menü */
$('bEx').onclick = e => {
  const m = $('exMenu'); if (m.classList.contains('on')) { m.classList.remove('on'); return; }
  let h = '<input type="search" placeholder="Beispiel suchen …" style="width:100%;margin-bottom:4px" id="exQ">', grp = null;
  G.EXAMPLES.forEach((x, k) => { if (x.g !== grp) { grp = x.g; h += '<div class="eg">' + esc(grp) + '</div>'; } h += '<button data-k="' + k + '">' + esc(x.t) + '</button>'; });
  m.innerHTML = h; const r = e.target.getBoundingClientRect(); m.style.left = Math.min(r.left, innerWidth - 350) + 'px'; m.style.top = (r.bottom + 4) + 'px'; m.classList.add('on');
  m.querySelectorAll('button[data-k]').forEach(b => b.onclick = () => { m.classList.remove('on'); openInEditor(G.EXAMPLES[+b.dataset.k].code); });
  const q = m.querySelector('#exQ'); q.focus(); q.oninput = () => m.querySelectorAll('button[data-k]').forEach(b => b.style.display = b.textContent.toLowerCase().includes(q.value.toLowerCase()) ? '' : 'none');
};
document.addEventListener('click', e => { const m = $('exMenu'); if (m.classList.contains('on') && !m.contains(e.target) && e.target.id !== 'bEx') m.classList.remove('on'); });

/* ---------------- Einstellungen & Fortschritt ---------------- */
$('bSettings').onclick = () => {
  const ch = G.CHAPTERS; const nl = ch.reduce((a, c) => a + c.lessons.length, 0); const dn = Object.keys(S.done).length;
  const b = St.dialog('Einstellungen & Fortschritt',
    '<div class="cards"><div class="card"><h3>Level ' + St.level() + '</h3><div class="stat">' + S.xp + ' XP</div><div class="mu">Lernserie: ' + S.streak.n + ' Tag(e)</div></div><div class="card"><h3>Lektionen</h3><div class="stat">' + dn + ' / ' + nl + '</div><div class="mu">' + Object.keys(S.ex).length + ' Aufgaben gelöst</div></div></div>' +
    '<h3 style="margin:16px 0 8px">Abzeichen</h3><div class="badges">' + Object.entries(St.BADGES).map(([k, v]) => '<div class="bdg' + (S.badges[k] ? ' got' : '') + '" title="' + esc(v[2]) + '">' + v[0] + ' ' + esc(v[1]) + '</div>').join('') + '</div>' +
    '<h3 style="margin:16px 0 8px">Ausgabe</h3><p style="margin:4px 0"><label>Listen anzeigen als <select id="sStyle"><option value="list">(list 1 2 3) – wie DrRacket</option><option value="quote">\'(1 2 3) – Kurzschreibweise</option></select></label></p>' +
    '<p style="margin:4px 0"><label>Brüche anzeigen als <select id="sFrac"><option value="dec">0.3̅ (Dezimal mit Periode, wie DrRacket)</option><option value="frac">1/3 (Bruch)</option></select></label></p>' +
    '<h3 style="margin:16px 0 8px">Lernpfad</h3><label><input type="checkbox" id="sUnl"' + (S.unlockAll ? ' checked' : '') + '> Alle Kapitel sofort freischalten</label>' +
    '<h3 style="margin:16px 0 8px">Speicherung</h3><p style="font-size:14px;margin:4px 0">Dein Fortschritt wird automatisch gespeichert – im Browser-Speicher (' + (St.STATUS.local ? '✅ aktiv' : '⚠ blockiert') + ') und zusätzlich als Cookie (' + (St.STATUS.cookie ? '✅ aktiv' : '⚠ von dieser Ansicht blockiert') + '). Je nachdem, wo die Seite geöffnet ist, kann der Browser beides einschränken. Sicher ist ein <b>Sicherungscode</b>, den du kopierst und später wieder einfügst:</p><div style="display:flex;gap:6px;flex-wrap:wrap"><button class="sm" id="sExp">Sicherungscode kopieren</button><button class="sm" id="sImpT">Sicherungscode einfügen …</button></div><div id="sImpBox" class="hidden" style="margin-top:6px"><textarea id="sImp" style="width:100%;min-height:70px;font:12px var(--mono);background:var(--p3);border:1px solid var(--bd);border-radius:8px" aria-label="Sicherungscode"></textarea><button class="sm pri" id="sImpGo">Fortschritt laden</button></div>' +
    '<h3 style="margin:16px 0 8px">Über den Interpreter</h3><p class="mu" style="font-size:14px">Der Code wird von einem eigens geschriebenen Interpreter für die DrRacket-Lehrsprache <b>„Zwischenstufe mit lambda"</b> wirklich ausgeführt (kein Nachspielen vorgefertigter Ergebnisse). Unterstützt: <code>define</code>, <code>lambda</code>, <code>cond</code>, <code>if</code>, <code>and/or</code>, <code>let/let*/letrec/local</code>, <code>define-struct</code>, Symbole, Listen, exakte Brüche, Zeichenketten, alle <code>check-…</code>-Tests und die üblichen eingebauten Funktionen (z. B. <code>map</code>, <code>filter</code>, <code>foldr</code>, <code>foldl</code>). Nicht unterstützt: Grafik-Bibliotheken (2htdp/image), Zeichen (<code>#\\a</code>), Quasiquote, Paare wie <code>(cons 3 4)</code> (gibt es in der Lehrsprache auch nicht). Endrekursive Aufrufe werden wie in echtem Racket ohne Stapelwachstum ausgeführt.</p>' +
    '<div style="display:flex;justify-content:flex-end;margin-top:14px"><button id="sReset" class="ghost" style="color:var(--er)">Fortschritt zurücksetzen</button></div>');
  b.querySelector('#sExp').onclick = () => { const c = St.exportCode(); (navigator.clipboard ? navigator.clipboard.writeText(c) : Promise.reject()).then(() => St.toast('Sicherungscode kopiert – z. B. in einer Notiz aufbewahren'), () => { b.querySelector('#sImpBox').classList.remove('hidden'); b.querySelector('#sImp').value = c; b.querySelector('#sImp').select(); St.toast('Markierten Code mit Strg+C kopieren'); }); };
  b.querySelector('#sImpT').onclick = () => b.querySelector('#sImpBox').classList.toggle('hidden');
  b.querySelector('#sImpGo').onclick = () => { try { St.importCode(b.querySelector('#sImp').value); St.toast('Fortschritt geladen'); setTimeout(() => location.reload(), 600); } catch (e) { St.toast('Der Code ist ungültig.'); } };
  b.querySelector('#sStyle').value = S.style; b.querySelector('#sFrac').value = S.frac;
  b.querySelector('#sStyle').onchange = e => { S.style = R.OPT.style = e.target.value; St.save(); };
  b.querySelector('#sFrac').onchange = e => { S.frac = R.OPT.frac = e.target.value; St.save(); };
  b.querySelector('#sUnl').onchange = e => { S.unlockAll = e.target.checked; St.save(); G.Learn.renderNav(); };
  b.querySelector('#sReset').onclick = () => { if (b.querySelector('#sReset').dataset.c) { try { localStorage.removeItem('rkt-trainer-v1'); } catch (e) { } location.reload(); } else { b.querySelector('#sReset').dataset.c = 1; b.querySelector('#sReset').textContent = 'Wirklich alles löschen? Nochmal klicken'; } };
};

/* ---------------- Start ---------------- */
G.App = { go, openInEditor, renderXP, runHome, showAmpel };
renderXP(); renderSide();
const h = (location.hash || '').slice(1);
if (h === 'learn' || /^k\d/.test(h)) go('learn', /^k\d/.test(h) ? h : null); else if (h === 'test' || h === 'exam') go(h); else go('home');
St.touchStreak(); renderXP();
})(window);
