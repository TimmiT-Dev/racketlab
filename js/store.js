/* =====================================================================
   store.js – Lernfortschritt (lokal gespeichert), XP, Level, Abzeichen,
   Dialoge und Hinweise
   ===================================================================== */
(function (G) {
'use strict';
const KEY = 'rkt-trainer-v1';
const DEF = { xp: 0, done: {}, quiz: {}, ex: {}, exSol: {}, rooms: {}, wrong: {}, unlock: {}, unlockAll: false, streak: { last: '', n: 0 }, badges: {}, runs: 0, homeCode: null, style: 'list', frac: 'dec', exam: null, tests: [], amp: null, autocomplete: false, autoClose: true, warm: {}, file: null };
/* ---- Speicherung: localStorage (alles) + Cookies (kompakter Fortschritt) ---- */
const CK = 'rkt1';
const CORE = ['xp', 'done', 'quiz', 'ex', 'exSol', 'rooms', 'wrong', 'unlock', 'unlockAll', 'streak', 'badges', 'runs', 'style', 'frac', 'exam', 'amp', 'autocomplete', 'autoClose', 'warm'];
const STATUS = { local: false, cookie: false };
function core() { const o = {}; CORE.forEach(k => o[k] = S[k]); o.tests = (S.tests || []).slice(-5); return o; }
function readCookies() {
  try {
    const all = {}; document.cookie.split(';').forEach(c => { const i = c.indexOf('='); if (i > 0) all[c.slice(0, i).trim()] = c.slice(i + 1); });
    const n = +all[CK + 'n']; if (!n) return null;
    let str = ''; for (let k = 0; k < n; k++) { if (all[CK + '_' + k] == null) return null; str += all[CK + '_' + k]; }
    return JSON.parse(decodeURIComponent(str));
  } catch (e) { return null; }
}
function writeCookies() {
  try {
    const str = encodeURIComponent(JSON.stringify(core())); const parts = str.match(/.{1,3500}/g) || [''];
    const attr = '; max-age=31536000; path=/; SameSite=None; Secure';
    const attr2 = '; max-age=31536000; path=/; SameSite=Lax';
    const set = (k, v) => { document.cookie = k + '=' + v + attr; if (!document.cookie.includes(k + '=')) document.cookie = k + '=' + v + attr2; };
    const oldN = +((document.cookie.match(new RegExp(CK + 'n=(\\d+)')) || [])[1] || 0);
    parts.forEach((v, k) => set(CK + '_' + k, v)); set(CK + 'n', parts.length);
    for (let k = parts.length; k < oldN; k++) document.cookie = CK + '_' + k + '=; max-age=0; path=/';
    STATUS.cookie = document.cookie.includes(CK + 'n=');
  } catch (e) { STATUS.cookie = false; }
}
let S;
{
  let loc = null; try { loc = JSON.parse(localStorage.getItem(KEY) || 'null'); STATUS.local = true; } catch (e) { }
  const ck = readCookies();
  // Wer mehr Fortschritt hat, gewinnt (z. B. wenn der lokale Speicher gelöscht wurde)
  let base = loc || {};
  if (ck && (!loc || (ck.xp || 0) > (loc.xp || 0))) base = Object.assign({}, loc || {}, ck);
  S = Object.assign({}, DEF, base);
}
let saveT = null;
function save() {
  try { localStorage.setItem(KEY, JSON.stringify(S)); STATUS.local = true; } catch (e) { STATUS.local = false; }
  clearTimeout(saveT); saveT = setTimeout(writeCookies, 300);
  if (G.App && G.App.renderXP) G.App.renderXP();
}
function exportCode() { return btoa(unescape(encodeURIComponent(JSON.stringify(core())))); }
function importCode(code) { const o = JSON.parse(decodeURIComponent(escape(atob(code.trim())))); if (typeof o.xp !== 'number') throw new Error('kein gültiger Code'); Object.assign(S, o); save(); writeCookies(); }
setTimeout(writeCookies, 0);
function today() { const d = new Date(); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); }
function touchStreak() {
  const t = today(); if (S.streak.last === t) return;
  const y = new Date(); y.setDate(y.getDate() - 1);
  const ys = y.getFullYear() + '-' + String(y.getMonth() + 1).padStart(2, '0') + '-' + String(y.getDate()).padStart(2, '0');
  S.streak.n = S.streak.last === ys ? S.streak.n + 1 : 1; S.streak.last = t; save();
  if (S.streak.n >= 3) badge('streak3'); if (S.streak.n >= 7) badge('streak7');
}
const BADGES = {
  firstrun: ['▶', 'Erster Lauf', 'Das erste Programm ausgeführt'],
  runs25: ['⚙', 'Dauerläufer', '25 Programme ausgeführt'],
  firstex: ['✎', 'Selbst geschrieben', 'Die erste Programmieraufgabe gelöst'],
  ex10: ['✪', 'Code-Schmied', '10 Programmieraufgaben gelöst'],
  k1: ['①', 'Grundstein', 'Kapitel „Grundlagen" abgeschlossen'],
  lists: ['▦', 'Listen-Profi', 'Kapitel „Symbole & Listen" abgeschlossen'],
  rec: ['↻', 'Rekursions-Bezwinger', 'Kapitel „Rekursion" abgeschlossen'],
  akku: ['Σ', 'Akkumulator', 'Kapitel „Akkumulierende Parameter" abgeschlossen'],
  hof: ['λ', 'Höhere Ordnung', 'Kapitel „Funktionen höherer Ordnung" abgeschlossen'],
  room: ['🔓', 'Ausbrecher', 'Einen Escape Room gelöst'],
  rooms: ['🗝', 'Meister der Türen', 'Alle Escape Rooms gelöst'],
  test80: ['🎯', 'Treffsicher', 'Einen Test mit mindestens 80 % bestanden'],
  exam: ['🎓', 'Generalprobe', 'Die Probeklausur abgegeben'],
  streak3: ['🔥', 'Lernserie 3', 'An 3 Tagen hintereinander gelernt'],
  streak7: ['🔥', 'Lernserie 7', 'An 7 Tagen hintereinander gelernt'],
};
function level() { return Math.floor(Math.sqrt(S.xp / 40)) + 1; }
function lvBounds(l) { return [40 * (l - 1) * (l - 1), 40 * l * l]; }
function addXP(n, why) { if (!n) return; if (n < 0) n = -Math.min(S.xp, -n); if (!n) return; S.xp += n; save(); toast((n > 0 ? '+' + n : '−' + (-n)) + ' XP' + (why ? ' · ' + why : '')); if (n > 0) touchStreak(); G.App && G.App.renderXP(); }
/* ---- Zentrale, leistungsabhängige XP-Berechnung (Tests und Probeklausur) ----
   earned / max: tatsächlich erreichte bzw. maximal mögliche (gewichtete) Punkte,
   fullXP: XP bei voller Punktzahl. XP = fullXP · earned / max (gerundet):
   alles richtig → volle XP, nichts richtig → 0 XP, dazwischen anteilig. */
function scoreXP(earned, max, fullXP) {
  const ratio = max > 0 ? Math.max(0, Math.min(1, earned / max)) : 0;
  return { ratio, pct: Math.round(100 * ratio), xp: Math.round(fullXP * ratio), full: fullXP };
}
/* Einordnung einer einzelnen Aufgabe nach ihren Punkten */
function gradeClass(pts, max) { return max > 0 && pts >= max ? 'richtig' : pts > 0 ? 'teilweise' : 'falsch'; }
function countClasses(list) { const c = { richtig: 0, teilweise: 0, falsch: 0 }; list.forEach(x => c[gradeClass(x.pts, x.max)]++); return c; }
function badge(id) { if (S.badges[id]) return; S.badges[id] = today(); save(); const b = BADGES[id]; if (b) toast(b[0] + ' Abzeichen: ' + b[1]); }
function toast(msg) { const t = document.createElement('div'); t.className = 'toast'; t.textContent = msg; document.getElementById('toast').appendChild(t); setTimeout(() => t.remove(), 3200); }
function dialog(title, html) {
  const d = document.getElementById('dlg');
  document.getElementById('dlgT').textContent = title;
  const b = document.getElementById('dlgB'); if (typeof html === 'string') b.innerHTML = html; else { b.innerHTML = ''; b.appendChild(html); }
  dlgClose = null; d.classList.add('on'); return b;
}
let dlgClose = null; // Rückruf, wenn der Dialog geschlossen wird (✕, Esc, Klick daneben)
function onDialogClose(fn) { dlgClose = fn; }
function closeDialog() { document.getElementById('dlg').classList.remove('on'); const f = dlgClose; dlgClose = null; if (f) f(); }
document.addEventListener('DOMContentLoaded', () => {
  document.getElementById('dlgX').onclick = closeDialog;
  document.getElementById('dlg').addEventListener('click', e => { if (e.target.id === 'dlg') closeDialog(); });
  document.addEventListener('keydown', e => { if (e.key === 'Escape') closeDialog(); });
});
G.Store = { S, save, STATUS, exportCode, importCode, writeCookies, addXP, scoreXP, gradeClass, countClasses, badge, BADGES, level, lvBounds, toast, dialog, closeDialog, onDialogClose, touchStreak, today };
})(window);
