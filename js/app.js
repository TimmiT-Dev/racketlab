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

/* ---------------- Navigation ----------------
   - Klick auf das Logo: immer zur Startseite (Editor)
   - Klick auf einen anderen Menüpunkt: Bereich öffnen, dort geöffnete Unterseite bleibt erhalten
   - erneuter Klick auf den aktiven Menüpunkt: zur Startseite (Übersicht) dieses Bereichs
   - jede Seite bekommt einen Adresszusatz (#…), damit auch der Zurück-Knopf des Browsers funktioniert */
let view = 'home', routing = false, lastHash = null;
function route(h) {
  if (h === lastHash) return;
  lastHash = h;
  try { if (location.hash.slice(1) !== h) history[routing ? 'replaceState' : 'pushState'](null, '', '#' + h); } catch (e) { }
}
function go(v, sub, opts) {
  opts = opts || {};
  view = v;
  document.querySelectorAll('#rail .nav').forEach(b => { b.classList.toggle('on', b.dataset.view === v); if (b.dataset.view === v) b.setAttribute('aria-current', 'page'); else b.removeAttribute('aria-current'); });
  document.querySelectorAll('.view').forEach(s => s.classList.toggle('on', s.id === 'v-' + v));
  if (v === 'learn') G.Learn.show(sub, opts);
  if (v === 'test') { G.Learn.showTest(opts); route('test'); }
  if (v === 'exam') G.ExamView.show(opts);
  if (v === 'home') { route('home'); setTimeout(() => { ed.render(); if (opts.reset) ed.focus(); }, 0); }
}
function navClick(v) { if (v === view) go(v, null, { reset: true }); else go(v); }
document.querySelectorAll('#rail .nav').forEach(b => b.onclick = () => navClick(b.dataset.view));
$('bLogo').onclick = () => { St.closeDialog(); go('home', null, { reset: true }); };
function fromHash(h) {
  if (h === 'learn') return go('learn', null, view === 'learn' ? { reset: true } : {});
  if (/^learn\//.test(h)) return go('learn', h.slice(6));
  if (/^k\d/.test(h)) return go('learn', h);
  if (h === 'test' || h === 'exam') return go(h);
  go('home');
}
addEventListener('popstate', () => { const h = (location.hash || '').slice(1); lastHash = h; routing = true; try { fromHash(h); } finally { routing = false; } });

/* ---------------- Theme ---------------- */
$('bTheme').onclick = () => {
  const cur = document.documentElement.getAttribute('data-theme') || (matchMedia('(prefers-color-scheme: light)').matches ? 'light' : 'dark');
  const nx = cur === 'dark' ? 'light' : 'dark';
  document.documentElement.setAttribute('data-theme', nx);
  try { localStorage.setItem('rkt-theme', nx); } catch (e) { }
};
if (!document.documentElement.getAttribute('data-theme')) document.documentElement.setAttribute('data-theme', 'dark');

/* ---------------- XP-Anzeige ---------------- */
function showAmpel() { const d = St.dialog('Klausur-Ampel', ''); d.appendChild(G.Learn.ampelCard({ onNavigate: () => { St.closeDialog(); go('learn'); } })); }
function renderXP() {
  const l = St.level(), [a, b] = St.lvBounds(l);
  const rd = G.Learn.readiness();
  const pc = rd.neutral ? '–' : Math.round(100 * rd.score) + ' %';
  $('xpBox').innerHTML = '<button class="ghost railamp" id="ampBtn" title="' + G.Learn.CTXT[rd.color] + (rd.neutral ? '' : ' (' + pc + ')') + ' – klicken für Details">' + G.Learn.lamp(rd.color, 13) + '<small>' + pc + '</small></button>' + 'Level ' + l + '<b>' + S.xp + ' XP</b><div class="lvbar"><i style="width:' + Math.round(100 * (S.xp - a) / (b - a)) + '%"></i></div>' + (S.streak.n ? '🔥 ' + S.streak.n + ' Tag' + (S.streak.n > 1 ? 'e' : '') : '');
  $('ampBtn').onclick = showAmpel;
}

/* ---------------- Home: Editor ---------------- */
const ed = new G.RktEditor.CodeEditor($('ed'), { value: S.homeCode || DEFAULT_CODE, minLines: 12, onRun: runHome, onChange: v => { S.homeCode = v; if (!file.dirty) setDirty(true); clearTimeout(ed && ed._t); ed._t = setTimeout(St.save, 400); } });
let lastRes = null, lastCode = null, staleNote = false;
function tab(name) { document.querySelectorAll('#cons .ctabs button[data-ct]').forEach(b => b.classList.toggle('on', b.dataset.ct === name)); document.querySelectorAll('#cons .cpane').forEach(p => p.classList.toggle('on', p.id === 'p-' + name)); }
document.querySelectorAll('#cons .ctabs button[data-ct]').forEach(b => b.onclick = () => { tab(b.dataset.ct); if (b.dataset.ct === 'step' && !$('p-step').dataset.code) buildStepper(); });
function runHome() {
  const code = ed.value; const t0 = performance.now();
  const res = R.run(code, { trace: true }); lastRes = res; lastCode = code; staleNote = false;
  const ms = Math.round(performance.now() - t0);
  $('runInfo').textContent = 'ausgeführt in ' + ms + ' ms · ' + new Date().toLocaleTimeString('de-DE');
  const out = $('outRes'); out.innerHTML = ''; $('replLog').innerHTML = '';
  out.appendChild(V.renderOutput(res, { onLine: l => ed.gotoLine(l), onBox: v => { tab('box'); $('boxOut').innerHTML = ''; $('boxOut').appendChild(V.boxView(v)); } }));
  if (res.error) ed.setError(res.error.src, res.error.line); else ed.setError(null, null);
  // Aufrufe
  const tp = $('p-trace'); tp.innerHTML = ''; tp.appendChild(V.traceView(res));
  $('p-step').innerHTML = ''; delete $('p-step').dataset.code;
  if (!document.querySelector('#cons .ctabs button.on[data-ct=trace]')) tab('out');
  S.runs++; St.save(); St.badge('firstrun'); if (S.runs >= 25) St.badge('runs25'); St.touchStreak();
}
/* ---------- Eingabezeile der Konsole (wie das Interaktionsfenster in DrRacket) ---------- */
const replEd = new G.RktEditor.CodeEditor($('replEd'), { minLines: 1, onRun: () => replEval() });
replEd.host.classList.add('repl-ed'); replEd.ta.setAttribute('aria-label', 'Eingabezeile: Racket-Ausdruck auswerten');
const replHist = []; let histPos = 0, histDraft = '';
function replNote(html) { $('replLog').appendChild(V.el('div', { class: 'cinfo rnote' }, html)); }
function replEval() {
  const text = replEd.value;
  if (!text.trim()) return;
  if (!lastRes) { runHome(); replNote('Der Code aus dem Editor wurde zuerst ausgeführt, damit deine Definitionen hier bekannt sind.'); }
  else if (ed.value !== lastCode && !staleNote) { staleNote = true; replNote('⚠ Der Code im Editor wurde seit dem letzten Ausführen geändert. Hier gelten noch die alten Definitionen – klicke auf <b>▶ Ausführen</b>, um sie zu übernehmen.'); }
  if (replHist[replHist.length - 1] !== text) replHist.push(text);
  histPos = replHist.length; histDraft = '';
  const log = $('replLog');
  log.appendChild(V.el('div', { class: 'rin' }, '<span class="rp">&gt;</span><span>' + G.RktEditor.highlight(text) + '</span>'));
  const res = R.interact(lastRes.env, text);
  if (res.out.some(o => o.kind !== 'def')) log.appendChild(V.renderOutput(res, { onBox: v => { tab('box'); $('boxOut').innerHTML = ''; $('boxOut').appendChild(V.boxView(v)); } }));
  replEd.value = '';
  const p = $('p-out'); p.scrollTop = p.scrollHeight;
  S.runs++; St.save();
}
$('replEd').addEventListener('keydown', e => {
  if (replEd.ac) return; // Vorschlagsliste offen: Enter übernimmt den Vorschlag
  const ta = replEd.ta, v = ta.value, s = ta.selectionStart, en = ta.selectionEnd;
  if (e.key === 'Enter' && !e.shiftKey && !e.ctrlKey && !e.metaKey && !e.altKey) {
    // wie DrRacket: Enter wertet aus, sobald alle Klammern geschlossen sind – sonst neue Zeile
    let d = 0; for (const tk of G.RktEditor.tokenize(v)) { if (tk.t === 'op') d++; else if (tk.t === 'cl') d--; }
    if (d <= 0 || !v.trim()) { e.preventDefault(); e.stopImmediatePropagation(); replEval(); }
    return;
  }
  if ((e.key === 'ArrowUp' || e.key === 'ArrowDown') && s === en && !e.shiftKey && replHist.length) {
    const up = e.key === 'ArrowUp';
    if (up ? v.lastIndexOf('\n', s - 1) !== -1 : v.indexOf('\n', s) !== -1) return; // innerhalb mehrzeiliger Eingabe normal bewegen
    if (up && histPos === 0) return;
    if (!up && histPos >= replHist.length) return;
    e.preventDefault(); e.stopImmediatePropagation();
    if (histPos === replHist.length) histDraft = v;
    histPos += up ? -1 : 1;
    replEd.value = histPos < replHist.length ? replHist[histPos] : histDraft;
    const end = replEd.value.length; ta.setSelectionRange(end, end);
  }
}, true);
$('outRes').addEventListener('click', e => { if (e.target === $('outRes')) replEd.ta.focus(); });

function buildStepper() {
  const p = $('p-step'); p.innerHTML = ''; p.dataset.code = 1;
  p.appendChild(V.el('div', { class: 'cinfo' }, '<b>Ersetzungsmodell</b> wie in Foliensatz 4 (Syntax und Semantik von Racket): In jedem Schritt wird genau ein Teilausdruck – der <b>fett markierte</b> – durch einen gleichwertigen, einfacheren ersetzt, bis nur noch ein Wert übrig ist. Zuerst werden die Argumente von links nach rechts ausgewertet, dann wird der Funktionsname durch seinen lambda-Ausdruck ersetzt und schließlich jeder formale Parameter im Rumpf durch das Argument. Für <code>cond</code> gilt: erste Bedingung auswerten, bei <code>#false</code> Klausel streichen, bei <code>#true</code> durch die Antwort ersetzen. Mit <b>Nächster Schritt</b> (oder Pfeil rechts) schreibst du Zeile für Zeile darunter – alle Schritte bleiben stehen. Definitionen werden übersprungen, Tests nicht ausgewertet.'));
  p.appendChild(V.stepperView(ed.value));
}
$('bRun').onclick = runHome;
$('bStep').onclick = () => { tab('step'); buildStepper(); };
$('bFmt').onclick = () => ed.format();
$('bReset').onclick = () => { const b = St.dialog('Editor zurücksetzen?', '<p>Dein aktueller Code wird durch das Startbeispiel ersetzt.' + (file.dirty ? ' <b>Ungespeicherte Änderungen' + (file.name ? ' in ' + esc(file.name) : '') + ' gehen dabei verloren.</b>' : '') + '</p><div style="display:flex;gap:8px;justify-content:flex-end"><button class="ghost" id="rN">Abbrechen</button><button class="pri" id="rY">Zurücksetzen</button></div>'); b.querySelector('#rN').onclick = St.closeDialog; b.querySelector('#rY').onclick = () => { St.closeDialog(); loadDoc(DEFAULT_CODE, null); }; };
$('bSave').onclick = () => { navigator.clipboard && navigator.clipboard.writeText(ed.value).then(() => St.toast('Code in die Zwischenablage kopiert'), () => St.toast('Kopieren nicht möglich – markiere den Code und drücke Strg+C')); };

/* ---------------- Dateien: .rkt speichern und öffnen ----------------
   Mit File System Access API (Chrome, Edge, Opera): echter Speichern-Dialog,
   danach überschreibt Strg/Cmd+S dieselbe Datei. Sonst: Download mit Dateinamen. */
const FSA = typeof window.showSaveFilePicker === 'function' && window.isSecureContext;
const RKT_TYPES = [{ description: 'Racket-Datei', accept: { 'text/plain': ['.rkt'] } }];
const file = Object.assign({ name: null, dirty: false, crlf: false }, S.file || {});
let fileHandle = null;
function setDirty(d) { file.dirty = d; S.file = { name: file.name, dirty: file.dirty, crlf: file.crlf }; St.save(); fileUI(); }
function fileUI() {
  $('fileName').textContent = file.name || 'unbenannt.rkt';
  const st = $('fileState');
  st.textContent = file.dirty ? '● nicht gespeichert' : file.name ? '✓ gespeichert' : '';
  st.className = 'fstate' + (file.dirty ? ' dirty' : '');
  $('fileInfo').title = (file.name ? 'Datei: ' + file.name : 'Noch nicht als Datei gespeichert') + (file.dirty ? ' – es gibt ungespeicherte Änderungen' : '');
  document.title = (file.dirty ? '● ' : '') + (file.name || 'unbenannt.rkt') + ' – RacketLab';
}
/* DrRacket erkennt die Sprache einer .rkt-Datei nur an ihren ersten drei Zeilen (Metadaten-Kopf).
   Fehlt dieser Kopf, wird er beim Speichern ergänzt – mit „Zwischenstufe mit lambda"
   (htdp-intermediate-lambda) und denselben Einstellungen, die DrRacket selbst schreibt. */
const HDR_RE = /^\s*(;[^\n]*\n)*\s*#(reader|lang)\b/;
function modName(name) { const m = String(name || 'unbenannt').replace(/\.rkt$/i, '').replace(/[\s()\[\]{}",'`;|\\#]+/g, '-').replace(/^-+|-+$/g, ''); return m || 'unbenannt'; }
function drRacketHeader(name) {
  return ';; The first three lines of this file were inserted by DrRacket. They record metadata\n' +
    ';; about the language level of this file in a form that our tools can easily process.\n' +
    '#reader(lib "htdp-intermediate-lambda-reader.ss" "lang")((modname ' + modName(name) + ') (read-case-sensitive #t) (teachpacks ()) (htdp-settings #(#t constructor repeating-decimal #f #t none #f () #f)))\n';
}
function fileText(name) {
  let t = ed.value;
  if (!HDR_RE.test(t)) t = drRacketHeader(name || file.name) + t;
  return file.crlf ? t.replace(/\r?\n/g, '\r\n') : t;
}
function cleanName(n) { n = String(n || '').trim().replace(/[\\/:*?"<>|]+/g, '-'); if (!n) return null; return /\.rkt$/i.test(n) ? n : n.replace(/\.(txt|scm)$/i, '') + '.rkt'; }
function askName(def) {
  return new Promise(res => {
    const b = St.dialog('Speichern als .rkt-Datei', '<p style="margin-top:0">Dateiname:</p><input type="text" id="fnIn" style="width:100%;font-family:var(--mono)" value="' + esc(def) + '" aria-label="Dateiname"><p class="mu" style="font-size:13px">Dein Browser unterstützt keinen direkten Speichern-Dialog für Dateien. Die Datei wird deshalb <b>heruntergeladen</b> – je nach Browser-Einstellung fragt er nach dem Speicherort, sonst landet sie im Download-Ordner. Weitere Speichervorgänge mit Strg/Cmd+S laden die aktualisierte Datei unter demselben Namen herunter.</p><div style="display:flex;gap:8px;justify-content:flex-end"><button class="ghost" id="fnN">Abbrechen</button><button class="pri" id="fnY">Speichern</button></div>');
    const inp = b.querySelector('#fnIn'); let done = false;
    const fin = v => { if (done) return; done = true; St.closeDialog(); res(v); };
    b.querySelector('#fnN').onclick = () => fin(null);
    b.querySelector('#fnY').onclick = () => { const n = cleanName(inp.value); if (!n) { inp.focus(); return; } fin(n); };
    inp.onkeydown = e => { if (e.key === 'Enter') { e.preventDefault(); b.querySelector('#fnY').click(); } };
    St.onDialogClose(() => fin(null));
    setTimeout(() => { inp.focus(); const k = inp.value.toLowerCase().lastIndexOf('.rkt'); inp.setSelectionRange(0, k > 0 ? k : inp.value.length); }, 30);
  });
}
function download(text, name) {
  const url = URL.createObjectURL(new Blob([text], { type: 'text/plain;charset=utf-8' }));
  const a = document.createElement('a'); a.href = url; a.download = name; document.body.appendChild(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 4000);
}
let saving = false;
async function saveFile(saveAs) {
  if (saving) return false; saving = true;
  try {
    if (FSA) {
      try {
        if (!fileHandle || saveAs) fileHandle = await window.showSaveFilePicker({ suggestedName: file.name || 'unbenannt.rkt', types: RKT_TYPES });
        const w = await fileHandle.createWritable(); await w.write(new Blob([fileText(fileHandle.name)], { type: 'text/plain;charset=utf-8' })); await w.close();
        file.name = fileHandle.name; setDirty(false); St.toast('Gespeichert: ' + file.name); return true;
      } catch (e) {
        if (e && e.name === 'AbortError') return false;
        fileHandle = null; // z. B. in eingebetteten Ansichten nicht erlaubt → Download
      }
    }
    if (!file.name || saveAs) { const n = await askName(file.name || 'unbenannt.rkt'); if (!n) return false; file.name = n; }
    download(fileText(file.name), file.name); setDirty(false); St.toast(file.name + ' gespeichert (heruntergeladen)'); return true;
  } finally { saving = false; }
}
/* Vor dem Ersetzen des Editorinhalts: ungespeicherte Änderungen nicht unbemerkt verlieren */
function confirmDiscard(what) {
  if (!file.dirty) return Promise.resolve(true);
  return new Promise(res => {
    const b = St.dialog('Ungespeicherte Änderungen', '<p style="margin-top:0">' + (file.name ? 'In <b>' + esc(file.name) + '</b>' : 'Im Editor') + ' gibt es Änderungen, die noch nicht als Datei gespeichert wurden. ' + esc(what || 'Vorher speichern?') + '</p><div style="display:flex;gap:8px;justify-content:flex-end;flex-wrap:wrap"><button class="ghost" id="cdC">Abbrechen</button><button id="cdD">Nicht speichern</button><button class="pri" id="cdS">Speichern</button></div>');
    let done = false; const fin = v => { if (done) return; done = true; res(v); };
    b.querySelector('#cdC').onclick = () => { fin(false); St.closeDialog(); };
    b.querySelector('#cdD').onclick = () => { fin(true); St.closeDialog(); };
    b.querySelector('#cdS').onclick = async () => { done = true; St.closeDialog(); res(await saveFile(false)); };
    St.onDialogClose(() => fin(false));
  });
}
/* neues Dokument in den Editor laden (name = null: unbenannt) */
function loadDoc(text, name, handle) {
  file.crlf = /\r\n/.test(text);
  ed.value = text; S.homeCode = ed.value; file.name = name || null; fileHandle = handle || null;
  setDirty(false);
}
function decode(buf) {
  try { return { text: new TextDecoder('utf-8', { fatal: true }).decode(buf), enc: 'utf-8' }; }
  catch (e) { return { text: new TextDecoder('windows-1252').decode(buf), enc: 'windows-1252' }; }
}
async function readFile(f, handle) {
  const d = decode(await f.arrayBuffer());
  loadDoc(d.text, f.name, handle);
  St.toast(f.name + ' geöffnet' + (d.enc !== 'utf-8' ? ' (als Windows-1252 gelesen – wird als UTF-8 gespeichert)' : ''));
  if (view !== 'home') go('home');
}
async function openFile() {
  if (!(await confirmDiscard('Vor dem Öffnen einer anderen Datei speichern?'))) return;
  if (FSA && typeof window.showOpenFilePicker === 'function') {
    try { const [h] = await window.showOpenFilePicker({ types: [{ description: 'Racket-Datei', accept: { 'text/plain': ['.rkt', '.scm', '.txt'] } }] }); await readFile(await h.getFile(), h); return; }
    catch (e) { if (e && e.name === 'AbortError') return; }
  }
  $('fIn').click();
}
$('bOpen').onclick = openFile;
$('bSaveFile').onclick = () => saveFile(false);
$('bSaveAs').onclick = () => saveFile(true);
$('fIn').onchange = e => { const f = e.target.files[0]; e.target.value = ''; if (f) readFile(f, null); };
// Tastenkürzel: Strg/Cmd+S speichern, +Umschalt: speichern unter, Strg/Cmd+O öffnen – Browser-Funktion unterdrücken
document.addEventListener('keydown', e => {
  if (!(e.ctrlKey || e.metaKey) || e.altKey) return;
  const k = (e.key || '').toLowerCase();
  if (k !== 's' && k !== 'o') return;
  e.preventDefault(); e.stopPropagation();
  if (view !== 'home') { St.toast(k === 's' ? 'Dein Code hier wird automatisch gespeichert. Als .rkt-Datei speichern kannst du im Editor.' : 'Dateien öffnen kannst du im Editor.'); return; }
  if (k === 's') saveFile(e.shiftKey); else if (!e.shiftKey) openFile();
}, true);
fileUI();

/* ---------------- Auto-Vervollständigung (Schalter, standardmäßig aus) ---------------- */
$('bcTgl').checked = S.autoClose !== false; G.RktEditor.setAutoClose(S.autoClose !== false);
$('bcTgl').onchange = e => { S.autoClose = e.target.checked; G.RktEditor.setAutoClose(S.autoClose); St.save(); St.toast(S.autoClose ? 'Klammern werden automatisch geschlossen: ( tippen ergibt ()' : 'Klammern automatisch schließen ausgeschaltet – du tippst jede Klammer selbst'); ed.focus(); };
$('acTgl').checked = !!S.autocomplete; G.RktEditor.setAutocomplete(!!S.autocomplete);
$('acTgl').onchange = e => { S.autocomplete = e.target.checked; G.RktEditor.setAutocomplete(S.autocomplete); St.save(); St.toast('Autovervollständigung ' + (S.autocomplete ? 'eingeschaltet – Vorschläge ab 2 Zeichen, Strg+Leertaste öffnet die Liste' : 'ausgeschaltet')); ed.focus(); };
$('boxGo').onclick = () => { const r = R.run($('boxIn').value); const o = $('boxOut'); o.innerHTML = ''; const v = r.out.find(x => x.kind === 'value'); if (r.error) o.appendChild(V.renderOutput(r)); else if (v && (v.value instanceof R.Pair || v.value instanceof R.StructVal)) o.appendChild(V.boxView(v.value)); else o.innerHTML = '<div class="cinfo">Das Ergebnis ist keine Liste/Struktur: ' + V.ov(v ? v.text : '–') + '</div>'; };
async function openInEditor(code, run) {
  if (!(await confirmDiscard('Der Editorinhalt wird gleich durch das Beispiel ersetzt. Vorher speichern?'))) return;
  go('home'); loadDoc(code, null); if (run) runHome(); else St.toast('Code in den Editor übernommen');
}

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
    '<div style="display:flex;justify-content:flex-end;margin-top:14px"><button id="sReset" class="ghost" style="color:var(--er)">Fortschritt zurücksetzen</button></div>' +
    '<div class="verline"><button class="ghost sm" id="sVer" title="Versionsverlauf anzeigen">RacketLab · Version ' + G.VERSION + '</button></div>');
  b.querySelector('#sVer').onclick = showVersions;
  b.querySelector('#sExp').onclick = () => { const c = St.exportCode(); (navigator.clipboard ? navigator.clipboard.writeText(c) : Promise.reject()).then(() => St.toast('Sicherungscode kopiert – z. B. in einer Notiz aufbewahren'), () => { b.querySelector('#sImpBox').classList.remove('hidden'); b.querySelector('#sImp').value = c; b.querySelector('#sImp').select(); St.toast('Markierten Code mit Strg+C kopieren'); }); };
  b.querySelector('#sImpT').onclick = () => b.querySelector('#sImpBox').classList.toggle('hidden');
  b.querySelector('#sImpGo').onclick = () => { try { St.importCode(b.querySelector('#sImp').value); St.toast('Fortschritt geladen'); setTimeout(() => location.reload(), 600); } catch (e) { St.toast('Der Code ist ungültig.'); } };
  b.querySelector('#sStyle').value = S.style; b.querySelector('#sFrac').value = S.frac;
  b.querySelector('#sStyle').onchange = e => { S.style = R.OPT.style = e.target.value; St.save(); };
  b.querySelector('#sFrac').onchange = e => { S.frac = R.OPT.frac = e.target.value; St.save(); };
  b.querySelector('#sUnl').onchange = e => { S.unlockAll = e.target.checked; St.save(); G.Learn.renderNav(); };
  b.querySelector('#sReset').onclick = () => { if (b.querySelector('#sReset').dataset.c) { try { localStorage.removeItem('rkt-trainer-v1'); } catch (e) { } location.reload(); } else { b.querySelector('#sReset').dataset.c = 1; b.querySelector('#sReset').textContent = 'Wirklich alles löschen? Nochmal klicken'; } };
};

/* ---------------- Versionsverlauf ---------------- */
function showVersions() {
  const b = St.dialog('Versionsverlauf', '<p class="mu" style="margin-top:0">Aktuell: <b>Version ' + G.VERSION + '</b></p>' + G.VERSIONS.map(x => '<div class="verent' + (x.v === G.VERSION ? ' cur' : '') + '"><h3>Version ' + x.v + ' <small class="mu">' + esc(x.date) + '</small></h3><ul>' + x.items.map(i => '<li>' + esc(i) + '</li>').join('') + '</ul></div>').join('') + '<div style="display:flex;justify-content:flex-end"><button class="ghost" id="vBack">← Zurück zu den Einstellungen</button></div>');
  b.querySelector('#vBack').onclick = () => $('bSettings').click();
}

/* ---------------- Start ---------------- */
G.App = { go, route, showVersions, openInEditor, renderXP, runHome, showAmpel, saveFile, openFile };
renderXP(); renderSide();
routing = true; try { fromHash((location.hash || '').slice(1)); } finally { routing = false; }
St.touchStreak(); renderXP();
})(window);
