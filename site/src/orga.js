// Spielleitung: Runden verwalten, auslosen, verschicken.
// Gespeichert wird über einen Speicher-Adapter: Firebase (echt) oder Test-Speicher (nur ?test auf localhost).
import { esc, fmtDate, snowSvg, pack, unpack, draw, recipient, messageFor, waLink, hashPin, MAXTRY, exOf, newGroup, clearDraw, today, personLang } from './core.js';
import { t, getLang, setLang, detectLang, langSelectHtml, LANGS } from './i18n.js';

const $ = id => document.getElementById(id);
const app = $('app');
const local = ['localhost', '127.0.0.1'].includes(location.hostname);
const params = new URLSearchParams(location.search);
// Basis-Adresse der Gastseite: eine Ebene über /orga/
const BASE = new URL('../', location.origin + location.pathname).href;

let store = null, USER = null, unsub = null, syncState = 'loading', syncCode = '', firstSnap = false;
let groups = new Map(), view = 'list', modes = {}, openEx = null, lastOrg = '';
const pendingDel = new Set();

/* Speichern: pro Runde ein Dokument, eine Schreiboperation zur Zeit */
const timers = {}, writing = {}, again = {};
const dirty = id => !!timers[id] || !!writing[id];
function touch(g) {
  g.updated = Date.now();
  clearTimeout(timers[g.id]);
  timers[g.id] = setTimeout(() => { delete timers[g.id]; flush(g.id); }, 500);
}
async function flush(id) {
  if (!USER) return;
  if (writing[id]) { again[id] = true; return; }
  writing[id] = true;
  const g = groups.get(id);
  try { if (g) await store.saveGroup(USER.uid, g); setSync('ok'); }
  catch (e) { console.error(e); setSync('err', e && e.code); }
  writing[id] = false;
  if (again[id]) { again[id] = false; flush(id); }
}
async function saveSettings() { if (!USER) return; try { await store.saveSettings(USER.uid, { lastOrg }); } catch (e) { console.error(e); } }

function setSync(s, code = '') {
  if (s === 'ok') syncCode = ''; else if (s === 'err') syncCode = code || syncCode || 'timeout';
  syncState = s; const el = $('sync'); if (el) el.outerHTML = syncHtml(el.dataset.slim === '1');
}
// Verständliche Ursache pro Firestore-Fehlercode
const SYNC_CODES = ['permission-denied', 'not-found', 'failed-precondition', 'unauthenticated', 'resource-exhausted', 'unavailable', 'timeout', 'no-database', 'api-key-blocked', 'realtime-blocked', 'network'];
function syncError(code) { return SYNC_CODES.includes(code) ? t('sync.' + code) : t('syncGeneric'); }
function syncHtml(slim) {
  const m = { loading: ['', t('syncLoading')], ok: ['ok', t('syncOk')], err: ['off', `${syncError(syncCode)} ${t('errCode', syncCode)}`] }[syncState];
  return `<span class="sync ${m[0]}" id="sync" data-slim="${slim ? 1 : 0}"${slim && syncState !== 'err' ? ' hidden' : ''}><i></i>${m[1]}</span>`;
}

/* Dialog & Toast */
const dlg = $('dlg'), sheet = $('sheet'); let lastFocus = null, onSubmit = null;
function openDlg(html, submit) { lastFocus = document.activeElement; onSubmit = submit || null; sheet.innerHTML = html; dlg.classList.add('on'); const b = sheet.querySelector('input,textarea,button'); b && b.focus(); }
function closeDlg() { dlg.classList.remove('on'); sheet.innerHTML = ''; onSubmit = null; lastFocus && lastFocus.focus && lastFocus.focus(); }
dlg.addEventListener('click', e => { if (e.target === dlg || e.target.closest('[data-close]')) closeDlg(); const a = e.target.closest('[data-do]'); if (a && dlgActions[a.dataset.do]) dlgActions[a.dataset.do](a); });
sheet.addEventListener('submit', e => { e.preventDefault(); onSubmit && onSubmit(e.target); });
document.addEventListener('keydown', e => { if (e.key === 'Escape' && dlg.classList.contains('on')) closeDlg(); });
const dlgActions = {};
let toastT = null, pendingUndo = null;
function showToast(text, undo) {
  if (pendingUndo) { const u = pendingUndo; pendingUndo = null; clearTimeout(toastT); u.commit(); }
  pendingUndo = undo || null;
  const box = $('toast'); box.hidden = false; box.innerHTML = `<span>${esc(text)}</span>${undo ? `<button id="undo">${t('undo')}</button>` : ''}`;
  clearTimeout(toastT); toastT = setTimeout(() => { box.hidden = true; if (undo && pendingUndo === undo) { pendingUndo = null; undo.commit(); } }, undo ? 6000 : 3000);
  if (undo) $('undo').onclick = () => { clearTimeout(toastT); box.hidden = true; pendingUndo = null; undo.revert(); };
}

/* Kopfband */
function headerHtml(title, sub, extra, slim, who) {
  let lights = ''; const cols = ['#f0b429','#4fd18b','#6ec3ff','#fff4c2','#ff9ad0'];
  for (let i = 0; i < 40; i++) { const x = i * 2.5 + 1.25; lights += `<line x1="${i*2.5}%" y1="4" x2="${x}%" y2="16" stroke="#3a1a10" stroke-width="1.5"/><line x1="${x}%" y1="16" x2="${(i+1)*2.5}%" y2="4" stroke="#3a1a10" stroke-width="1.5"/><ellipse class="bulb" cx="${x}%" cy="22" rx="5" ry="7" fill="${cols[i % 5]}" style="animation-delay:${(i % 5) * .45}s"/>`; }
  const tree = pairs => pairs.map(([x, h]) => `<path d="M${x} ${58-h}l${Math.round(h*.45)} ${h}h-${Math.round(h*.9)}z" fill="#1d6b45"/><path d="M${x} ${58-h}l${Math.round(h*.2)} ${Math.round(h*.45)}h-${Math.round(h*.4)}z" fill="#fff" opacity=".85"/><rect x="${x-3}" y="58" width="6" height="6" fill="#6b3b1f"/>`).join('');
  return `<header class="band red${slim ? ' slim' : ''}">${snowSvg(60)}<svg class="lights" aria-hidden="true">${lights}</svg>
    <svg class="fir l" viewBox="0 0 140 70" aria-hidden="true">${tree([[30,34],[75,24],[112,30]])}</svg><svg class="fir r" viewBox="0 0 140 70" aria-hidden="true">${tree([[28,28],[68,38],[110,24]])}</svg>
    <svg class="trees" viewBox="0 0 1200 70" preserveAspectRatio="none" aria-hidden="true"><path d="M0 70V52q150-22 300 0t300 0 300 0 300 0V70z" fill="#fdf9f6"/></svg>
    <div class="langbar">${langSelectHtml()}</div><div class="hin"><div>${extra || ''}<h1>${title}</h1>${sub ? `<p>${sub}</p>` : ''}${syncHtml(slim)}${who && USER ? `<div class="who">${esc(t('loggedInAs', USER.name))} <button id="logout">${t('logout')}</button></div>` : ''}</div>
    <svg class="gift" viewBox="0 0 120 120" aria-hidden="true"><ellipse cx="60" cy="110" rx="44" ry="6" fill="rgba(0,0,0,.25)"/><rect x="18" y="50" width="84" height="58" rx="6" fill="#1d6b45"/><rect x="18" y="50" width="84" height="12" fill="rgba(0,0,0,.12)"/><rect x="12" y="38" width="96" height="18" rx="5" fill="#2a8a5b"/><rect x="12" y="38" width="96" height="4" rx="2" fill="rgba(255,255,255,.3)"/><rect x="52" y="38" width="16" height="70" fill="#f2c14e"/><path d="M60 38c-10-22-34-20-30-6 3 9 18 8 30 6zM60 38c10-22 34-20 30-6-3 9-18 8-30 6z" fill="#f2c14e"/><circle cx="60" cy="37" r="6" fill="#e0a92e"/></svg></div></header>`;
}

/* ---------- Übersicht ---------- */
function statusOf(g) {
  if (!g.res) return `<span class="badge draft">${t('draft')}</span>`;
  const s = g.sent.filter(p => g.people.includes(p)).length;
  return `<span class="badge">${t('statusDrawn', g.round || 1, s, g.people.length)}</span>`;
}
function gcard(g) {
  return `<article class="gcard"><h3>${esc(g.name || t('unnamed'))}</h3>${statusOf(g)}
    <div class="facts"><span>${t('personsHtml', g.people.length)}</span>${g.date ? `<span>${t('onDateHtml', esc(fmtDate(g.date)))}</span>` : ''}${g.budget ? `<span>${t('budgetHtml', esc(g.budget))}</span>` : ''}</div>
    <div class="acts"><button class="pri" data-open="${g.id}">${t('open')}</button><button class="ghost ib" data-dup="${g.id}">${t('duplicate')}</button><button class="ghost ib" data-arch="${g.id}">${g.archived ? t('restore') : t('archiveBtn')}</button><button class="ghost ib" data-delg="${g.id}">${t('delete')}</button></div></article>`;
}
function renderList() {
  view = 'list'; document.body.className = ''; document.title = t('orgaTitle');
  const all = [...groups.values()].filter(g => !pendingDel.has(g.id)).sort((a, b) => (b.updated || 0) - (a.updated || 0));
  const act = all.filter(g => !g.archived), arc = all.filter(g => g.archived);
  app.innerHTML = headerHtml(t('listTitle'), t('listSub'), '', false, true) + `<main>
    <section class="box"><div class="top"><h2>${t('rounds')}</h2><button class="pri" id="newg">${t('newRound')}</button></div>
      ${!firstSnap && syncState === 'loading' ? `<p class="hint">${t('loadingRounds')}</p>` : ''}
      ${act.length ? `<div class="grid">${act.map(gcard).join('')}</div>` : `<div class="empty">${t('emptyList')}</div>`}
      ${arc.length ? `<details class="more"><summary>${t('archive', arc.length)}</summary><div class="grid" style="margin-top:12px">${arc.map(gcard).join('')}</div></details>` : ''}

    </section></main>`;
}

/* ---------- Eine Runde ---------- */
const sentCount = g => g.sent.filter(p => g.people.includes(p)).length;
function stepOf(g) { if (g.res) return sentCount(g) >= g.people.length ? 4 : 3; return g.people.length >= 3 ? 2 : 1; }
function stepsHtml(g) {
  const s = stepOf(g), names = [t('step1'), t('step2'), t('step3')];
  return `<ol class="steps" aria-label="${t('stepsLabel')}">${names.map((n, i) => { const k = i + 1, st = k < s ? 'done' : k === s ? 'cur' : ''; return `<li class="${st}"${k === s ? ' aria-current="step"' : ''}><i aria-hidden="true">${k < s ? '✓' : k}</i><span>${n}</span></li>`; }).join('')}</ol>`;
}
function renderSteps(g) { const el = $('steps'); if (el) el.innerHTML = stepsHtml(g); }
function renderGroup(id) {
  const g = groups.get(id); if (!g) return renderList();
  view = id; document.body.className = '';
  app.innerHTML = headerHtml(esc(g.name || t('unnamed')), '', `<button class="link" id="back" style="color:#fff">${t('back')}</button>`, true)
    + `<main class="narrow"><div id="steps"></div><div id="gbody" class="gbody"></div></main>`;
  renderGroupBody(g);
}
function renderGroupBody(g) {
  renderSteps(g);
  const B = $('gbody'); if (!B) return;
  if (!g.res) {
    B.innerHTML = `<section class="box" aria-labelledby="h-setup"><h2 id="h-setup">${t('whoJoins')}</h2>
      <div class="row"><label class="f">${t('fName')}<input type="text" id="g-name" value="${esc(g.name)}" placeholder="${t('fNamePh')}"></label>
        <label class="f">${t('fOrg')}<input type="text" id="g-org" value="${esc(g.org)}" placeholder="${t('fOrgPh')}" autocomplete="given-name"></label></div>
      <div class="row"><label class="f">${t('fBudget')}<input type="number" id="g-budget" min="0" step="1" inputmode="numeric" placeholder="25" value="${esc(g.budget)}"></label>
        <label class="f">${t('fDate')}<input type="date" id="g-date" value="${esc(g.date)}"></label></div>
      <h3>${t('participants')}</h3>
      <form class="add" id="addf"><input type="text" id="name" placeholder="${t('namePh')}" autocomplete="off" aria-label="${t('nameAria')}"><button class="pri" type="submit">${t('add')}</button></form>
      <p class="hint">${t('addHint')}</p>
      <ul class="ppl" id="ppl"></ul>
      <details class="more"><summary>${t('moreOptions')}</summary><div class="opts" style="margin-top:8px">
        <label><input type="checkbox" id="g-mutual" ${g.mutual ? 'checked' : ''}> ${t('optMutual')}</label>
        <label><input type="checkbox" id="g-noswap" ${g.noswap ? 'checked' : ''}> ${t('optNoswap')}</label>
        <label class="f">${t('optLang')}<select id="g-lang">${langOptions(g.lang || 'de')}</select></label></div></details>
      <div id="drawArea" class="drawzone"></div></section>`;
    renderPeople(g); renderDrawBtn(g);
  } else {
    B.innerHTML = `<section class="box" id="distBox" aria-labelledby="h-dist"></section>${lockedHtml(g)}`;
    renderDist(g);
  }
}
function renderPeople(g) {
  const P = g.people, el = $('ppl'); if (!el) return;
  el.innerHTML = P.map(p => {
    const ex = exOf(g, p), open = openEx === p, others = P.filter(o => o !== p);
    return `<li><div class="ph"><strong>${esc(p)}</strong>
      <button class="ib ghost" data-ex="${esc(p)}" aria-expanded="${open}">${t('mayNotDraw')}</button>
      <button class="ib rm" data-del="${esc(p)}" aria-label="${esc(t('removeAria', p))}" title="${t('remove')}">✕</button></div>
      ${ex.length && !open ? `<p class="exs">${t('drawsNot', ex.map(esc).join(', '))}</p>` : ''}
      ${open ? `<fieldset class="chips"><legend>${esc(t('mayNotDrawLegend', p))}</legend>${others.map(o => `<label class="chip"><input type="checkbox" data-a="${esc(p)}" data-b="${esc(o)}" ${ex.includes(o) ? 'checked' : ''}> ${esc(o)}</label>`).join('') || `<span class="hint">${t('noOthers')}</span>`}</fieldset>
        <p class="hint">${g.mutual ? t('bothDir') : t('oneDir')} <button class="link" data-ex="${esc(p)}">${t('done')}</button></p>` : ''}</li>`;
  }).join('');
}
function renderDrawBtn(g) {
  const A = $('drawArea'); if (!A) return;
  const n = g.people.length;
  if (n < 3) { A.innerHTML = `<p class="hint">${t('needMore', 3 - n)}</p>`; return; }
  if (!(g.org || '').trim()) { A.innerHTML = `<button class="pri big" disabled>${t('drawNow')}</button><p class="hint">${t('needOrg')}</p>`; return; }
  A.innerHTML = `<button class="pri big" id="go">${t('drawNow')}</button><p class="hint">${t('readyHint', n)}</p><p class="msg err" id="drawerr" hidden></p>`;
}
function exPairs(g) {
  const out = [], seen = new Set();
  for (const a of g.people) for (const b of exOf(g, a)) {
    if (seen.has(a + '\u0000' + b)) continue;
    if (exOf(g, b).includes(a)) { seen.add(b + '\u0000' + a); out.push(`${esc(a)} ↔ ${esc(b)}`); }
    else out.push(t('pairNot', esc(a), esc(b)));
  }
  return out;
}
function lockedHtml(g) {
  const pairs = exPairs(g);
  return `<section class="box" aria-labelledby="h-lock"><div class="top"><h2 id="h-lock">${t('theRound')}</h2><button class="ghost" id="edit">${t('edit')}</button></div>
    <div class="facts">${g.org ? `<span>${t('orgByHtml', esc(g.org))}</span>` : ''}${g.budget ? `<span>${t('budgetHtml', esc(g.budget))}</span>` : ''}${g.date ? `<span>${t('giftDayHtml', esc(fmtDate(g.date)))}</span>` : ''}</div>
    <p class="names">${g.people.map(p => `<span>${esc(p)}</span>`).join('')}</p>
    ${pairs.length ? `<p class="hint">${t('mayNotDrawList', pairs.join(' · '))}</p>` : ''}
    <p class="hint">${t('lockedHint')}</p></section>`;
}
function renderDist(g) {
  const B = $('distBox'); if (!B) return;
  const P = g.people, n = P.length, mode = modes[g.id] || 'links', s = sentCount(g), round = g.round || 1;
  let body;
  if (mode === 'links') {
    body = `<p class="hint">${t('waHint', s, n)}</p>
      <ul class="dist">${P.map(p => { const d = g.sent.includes(p); return `<li class="${d ? 'done' : ''}"><strong>${esc(p)}</strong>
        <select class="mlang" data-mlang="${esc(p)}" aria-label="${esc(t('msgLang', p))}">${langOptions(personLang(g, p), true)}</select>
        <label class="sent"><input type="checkbox" data-sent="${esc(p)}" ${d ? 'checked' : ''}> ${t('sent')}</label>
        <span class="acts"><a class="wa" href="${esc(waLink(g, p, BASE))}" target="_blank" rel="noopener" data-wa="${esc(p)}">${t('waSend')}</a>
        <button class="cp ghost" data-msg="${esc(p)}">${t('copy')}</button></span></li>`; }).join('')}</ul>
      <p class="hint">${t('copyHint')}</p>
      <p class="hint">${t('privacyHint')}</p>`;
  } else {
    body = `<p class="hint">${t('phoneHint', g.opened.length, n)}</p>
      <div class="env">${P.map(p => { const o = g.opened.includes(p), l = (g.tries[p] || 0) >= MAXTRY; return `<button class="card${o ? ' open' : ''}" data-env="${esc(p)}"><small>${l ? t('envLocked') : o ? t('envOpened') : t('envFor')}</small><span>${esc(p)}</span></button>`; }).join('')}</div>`;
  }
  B.innerHTML = `<h2 id="h-dist">${t('sendH')}</h2>
    <p class="msg ok">${esc(t('drawDone', round, g.drawnAt ? fmtDate(g.drawnAt) : ''))}</p>
    ${round > 1 && mode === 'links' && s < n ? `<p class="msg warn">${t('redrawWarn', round)}</p>` : ''}
    <div class="seg" role="group" aria-label="${t('distLabel')}"><button data-mode="links" aria-pressed="${mode === 'links'}">${t('byMessage')}</button><button data-mode="phone" aria-pressed="${mode === 'phone'}">${t('passPhone')}</button></div>
    ${body}<div><button class="ghost" id="redo">${t('redraw')}</button></div>`;
}
// Sprachauswahl als <option>s; short=true zeigt nur „DE“/„FR“ (für die Liste).
const langOptions = (sel, short = false) => Object.entries(LANGS).map(([k, v]) => `<option value="${k}"${k === sel ? ' selected' : ''}>${short ? k.toUpperCase() : v}</option>`).join('');
// Nach Sprachwechsel: aktuelle Ansicht komplett neu zeichnen.
function rerenderAll() { if (!USER) return renderLogin(); if (view === 'list') renderList(); else renderGroup(view); }
function rerender() { if (view === 'list') renderList(); else { const g = groups.get(view); g ? renderGroupBody(g) : renderList(); } }
function doDraw(g) {
  const m = draw(g);
  if (!m) return false;
  clearDraw(g); g.res = pack(m); g.round = (g.round || 0) + 1; g.drawnAt = today(); touch(g);
  return true;
}

/* Umschlag (Gerät herumreichen) */
function revealDlg(g, p) {
  const r = recipient(g, p);
  openDlg(`<p class="hint" id="dlgt">${esc(g.name || t('appTitle'))} · ${esc(t('roundNoOn', g.round || 1, ''))}</p><p style="margin:0;font-size:18px">${esc(t('youGive', p))}</p><div class="big pop">${esc(r)}</div>
    <div class="meta">${g.budget ? `<span>${t('budgetHtml', esc(g.budget))}</span>` : ''}${g.date ? `<span>${t('giftDayHtml', esc(fmtDate(g.date)))}</span>` : ''}</div>
    <p class="hint">${t('remember')}</p><button class="pri" data-close>${t('hideAndPass')}</button>`);
}
function pinDlg(g, p) {
  if ((g.tries[p] || 0) >= MAXTRY) return openDlg(`<h2 id="dlgt">${t('envLockedTitle')}</h2><p class="hint">${t('envLockedText')}</p><button class="pri" data-close>${t('ok')}</button>`);
  const set = !g.pins[p];
  openDlg(`<form><h2 id="dlgt">${esc(set ? t('areYou', p) : t('hello', p))}</h2>
    <p class="hint">${set ? t('pinSetText') : t('pinAskText')}</p>
    <input type="password" class="pin" id="pin" inputmode="numeric" pattern="[0-9]*" maxlength="4" autocomplete="off" aria-label="PIN" placeholder="••••">
    <p class="msg err" hidden></p><button class="pri" type="submit">${set ? t('pinSetBtn') : t('open')}</button><button class="ghost" type="button" data-close>${t('cancel')}</button></form>`,
  async f => {
    const pin = f.querySelector('#pin').value, er = f.querySelector('.msg.err');
    if (!/^\d{4}$/.test(pin)) { er.hidden = false; er.textContent = t('pin4'); return; }
    const h = await hashPin(g, p, pin);
    if (set) { g.pins[p] = h; if (!g.opened.includes(p)) g.opened.push(p); touch(g); renderDist(g); return revealDlg(g, p); }
    if (g.pins[p] === h) { g.tries[p] = 0; touch(g); return revealDlg(g, p); }
    g.tries[p] = (g.tries[p] || 0) + 1; touch(g); renderDist(g);
    const left = MAXTRY - g.tries[p];
    if (left <= 0) return pinDlg(g, p);
    er.hidden = false; er.textContent = t('pinWrong', left); f.querySelector('#pin').value = ''; f.querySelector('#pin').focus();
  });
}
async function copyText(btn, txt, title) {
  const old = btn.textContent;
  try { await navigator.clipboard.writeText(txt); btn.textContent = t('copied'); setTimeout(() => { btn.textContent = old; }, 1600); }
  catch(e) { openDlg(`<h2 id="dlgt">${esc(title)}</h2><textarea readonly>${esc(txt)}</textarea><p class="hint">${t('copyManual')}</p><button class="pri" data-close>${t('done')}</button>`); sheet.querySelector('textarea').select(); }
}
function markSent(g, p) { if (!g.sent.includes(p)) { g.sent.push(p); touch(g); } }

/* Ereignisse */
app.addEventListener('click', async e => {
  const wa = e.target.closest('a[data-wa]');
  if (wa) { const g = groups.get(view); if (g) { markSent(g, wa.dataset.wa); setTimeout(() => { if (view === g.id) { renderDist(g); renderSteps(g); } }, 400); } return; }
  const btn = e.target.closest('button'); if (!btn) return;
  const d = btn.dataset, g = groups.get(view);
  if (btn.id === 'logout') { store.signOut(); return; }
  if (btn.id === 'newg') { const n = newGroup('', lastOrg, getLang()); groups.set(n.id, n); touch(n); renderGroup(n.id); $('g-name').focus(); return; }
  if (d.open) { openEx = null; renderGroup(d.open); scrollTo(0, 0); return; }
  if (btn.id === 'back') { renderList(); scrollTo(0, 0); return; }
  if (d.dup) { const s = groups.get(d.dup), n = newGroup((s.name || t('roundFallback')) + t('copySuffix'), lastOrg, s.lang || 'de'); Object.assign(n, {org: s.org || n.org, budget: s.budget, date: s.date, people: s.people.slice(), ex: JSON.parse(JSON.stringify(s.ex)), langs: JSON.parse(JSON.stringify(s.langs || {})), mutual: s.mutual, noswap: s.noswap}); groups.set(n.id, n); touch(n); renderList(); showToast(t('dupToast')); return; }
  if (d.arch) { const s = groups.get(d.arch); s.archived = !s.archived; touch(s); renderList(); return; }
  if (d.delg) {
    const id = d.delg, s = groups.get(id);
    pendingDel.add(id); renderList();
    showToast(t('deletedToast', s.name || t('unnamed')), {
      revert: () => { pendingDel.delete(id); if (view === 'list') renderList(); },
      commit: async () => { groups.delete(id); try { await store.deleteGroup(USER.uid, id); } catch(err) { setSync('err', err && err.code); } pendingDel.delete(id); }
    });
    return;
  }
  if (!g) return;
  if (d.del && !g.res) {
    const p = d.del, before = {people: g.people.slice(), ex: JSON.parse(JSON.stringify(g.ex))};
    g.people = g.people.filter(x => x !== p); delete g.ex[p]; for (const k in g.ex) g.ex[k] = g.ex[k].filter(x => x !== p);
    if (openEx === p) openEx = null;
    touch(g); renderPeople(g); renderDrawBtn(g); renderSteps(g);
    showToast(t('removedToast', p), {revert: () => { if (g.res) return; g.people = before.people; g.ex = before.ex; touch(g); if (view === g.id) { renderPeople(g); renderDrawBtn(g); renderSteps(g); } }, commit: () => {}});
    return;
  }
  if (d.ex && !g.res) { openEx = openEx === d.ex ? null : d.ex; renderPeople(g); const b = document.querySelector(`.ph [data-ex="${CSS.escape(d.ex)}"]`); b && b.focus(); return; }
  if (btn.id === 'go') {
    if (!doDraw(g)) { const er = $('drawerr'); er.hidden = false; er.textContent = t('drawImpossible'); return; }
    openEx = null; renderGroupBody(g); $('steps').scrollIntoView({block: 'start'}); return;
  }
  if (d.mode) { modes[g.id] = d.mode; renderDist(g); return; }
  if (d.env) return pinDlg(g, d.env);
  if (d.msg) { await copyText(btn, messageFor(g, d.msg, BASE), t('msgFor', d.msg)); return; }
  if (btn.id === 'redo') {
    const next = (g.round || 1) + 1;
    dlgActions.redo = () => {
      closeDlg();
      const keep = {res: g.res, opened: g.opened, pins: g.pins, tries: g.tries, sent: g.sent, round: g.round, drawnAt: g.drawnAt};
      if (!doDraw(g)) { Object.assign(g, keep); return openDlg(`<h2 id="dlgt">${t('notPossible')}</h2><p class="hint">${t('redrawFail')}</p><button class="pri" data-close>${t('ok')}</button>`); }
      renderGroupBody(g); showToast(t('redrawnToast', g.round));
    };
    openDlg(`<h2 id="dlgt">${t('redrawQ')}</h2><p class="hint">${t('redrawText', next)}</p><button class="pri" data-do="redo">${t('redrawYes')}</button><button class="ghost" data-close>${t('cancel')}</button>`);
    return;
  }
  if (btn.id === 'edit') {
    dlgActions.edit = () => { clearDraw(g); touch(g); closeDlg(); renderGroupBody(g); };
    openDlg(`<h2 id="dlgt">${t('editQ')}</h2><p class="hint">${t('editText', g.round || 1)}</p><button class="pri" data-do="edit">${t('editYes')}</button><button class="ghost" data-close>${t('cancel')}</button>`);
  }
});
app.addEventListener('submit', e => {
  if (e.target.id !== 'addf') return;
  e.preventDefault(); const g = groups.get(view), i = $('name'); if (!g || g.res || !i.value.trim()) return;
  const names = i.value.split(/[,;\n]/).map(s => s.trim()).filter(Boolean);
  for (const n of names) if (!g.people.some(p => p.toLowerCase() === n.toLowerCase())) g.people.push(n);
  touch(g); i.value = ''; renderPeople(g); renderDrawBtn(g); renderSteps(g); i.focus();
});
app.addEventListener('input', e => {
  const el = e.target, g = groups.get(view);
  if (!g || g.res) return;
  if (el.id === 'g-name') { g.name = el.value; const h = document.querySelector('header h1'); if (h) h.textContent = el.value || t('unnamed'); touch(g); }
  if (el.id === 'g-org') { g.org = el.value; lastOrg = el.value.trim() || lastOrg; touch(g); renderDrawBtn(g); clearTimeout(timers._s); timers._s = setTimeout(() => { delete timers._s; saveSettings(); }, 600); }
  if (el.id === 'g-budget') { g.budget = el.value; touch(g); }
  if (el.id === 'g-date') { g.date = el.value; touch(g); }
});
app.addEventListener('change', e => {
  const el = e.target, g = groups.get(view);
  if (el.id === 'lang') { setLang(el.value, true); rerenderAll(); const s2 = $('lang'); s2 && s2.focus(); return; }
  if (!g) return;
  if (el.dataset.mlang) { g.langs = { ...(g.langs || {}), [el.dataset.mlang]: el.value }; touch(g); renderDist(g); const q = document.querySelector(`[data-mlang="${CSS.escape(el.dataset.mlang)}"]`); q && q.focus(); return; }
  if (el.dataset.sent) { const p = el.dataset.sent; g.sent = g.sent.filter(x => x !== p); if (el.checked) g.sent.push(p); touch(g); renderDist(g); renderSteps(g); return; }
  if (g.res) return;
  if (el.id === 'g-mutual') { g.mutual = el.checked; touch(g); }
  if (el.id === 'g-noswap') { g.noswap = el.checked; touch(g); }
  if (el.id === 'g-lang') { g.lang = el.value; touch(g); }
  if (el.dataset.a) {
    const a = el.dataset.a, b = el.dataset.b, on = el.checked;
    const set = (x, y) => { const l = exOf(g, x).filter(z => z !== y); if (on) l.push(y); g.ex[x] = l; };
    set(a, b); if (g.mutual) set(b, a);
    touch(g); renderPeople(g);
    const q = document.querySelector(`input[data-a="${CSS.escape(a)}"][data-b="${CSS.escape(b)}"]`); q && q.focus();
  }
});


/* Synchronisierung */
function applySnapshot(docs, meta) {
  const remote = new Map(docs.map(d => [d.id, d.data]));
  let changed = false;
  if (!meta.fromCache && !firstSnap) {
    firstSnap = true;
    for (const id of [...groups.keys()]) if (!remote.has(id) && !dirty(id)) { groups.delete(id); changed = true; }
  }
  for (const [id, r] of remote) {
    if (!r || dirty(id) || pendingDel.has(id)) continue;
    const l = groups.get(id);
    if (!l || (r.updated || 0) > (l.updated || 0)) { groups.set(id, JSON.parse(JSON.stringify(r))); changed = true; }
  }
  for (const id of meta.removed || []) if (!dirty(id) && groups.delete(id)) changed = true;
  if (!meta.fromCache) setSync('ok');
  if (changed || view === 'list') { const a = document.activeElement; if (!(a && /INPUT|TEXTAREA/.test(a.tagName) && app.contains(a))) rerender(); }
}

// Verständliche Meldung pro Firebase-Fehlercode; der Code steht dabei, damit man ihn nachschlagen kann.
function loginError(code) {
  const key = {
    'auth/popup-blocked': 'login.popup-blocked', 'auth/popup-closed-by-user': 'login.cancelled', 'auth/cancelled-popup-request': 'login.cancelled',
    'auth/network-request-failed': 'login.network', 'auth/configuration-not-found': 'login.configuration-not-found',
    'auth/operation-not-allowed': 'login.operation-not-allowed', 'auth/unauthorized-domain': 'login.unauthorized-domain',
    'auth/api-key-not-valid.-please-pass-a-valid-api-key.': 'login.bad-key', 'auth/requests-from-referer-<empty>-are-blocked.': 'login.bad-key',
  }[code] || 'login.generic';
  return t(key, location.hostname) + (code ? ' ' + t('errCode', code) : '');
}

let lastLoginError = '';
function renderLogin(error) {
  document.body.className = ''; document.title = t('orgaTitle'); lastLoginError = error || '';
  app.innerHTML = headerHtml(t('appTitle'), t('loginSub')) + `<main>
    <section class="box login"><h2>${t('signInH')}</h2>
      <p>${t('signInText')}</p>
      <button class="pri" id="login">${store.kind === 'firebase' ? t('signInGoogle') : t('signInTest')}</button>
      ${error ? `<p class="msg err">${esc(error)}</p>` : ''}
      <p class="hint">${t('guestsNoAccount')}</p></section></main>`;
  const s = $('sync'); if (s) s.hidden = true;
  $('login').addEventListener('click', async () => {
    try { await store.signIn(); }
    catch (e) {
      console.error(e);
      renderLogin(loginError(e && e.code || ''));
    }
  });
}

function onUser(u) {
  if (unsub) { unsub(); unsub = null; }
  USER = u; groups = new Map(); firstSnap = false; view = 'list';
  if (!u) return renderLogin();
  syncState = 'loading'; renderList();
  store.loadSettings(u.uid).then(s => { if (s && s.lastOrg) lastOrg = s.lastOrg; }).catch(() => {});
  const timer = setTimeout(async () => {
    if (firstSnap) return;
    setSync('err', 'timeout');
    const cause = store.diagnose ? await store.diagnose(u.uid) : 'timeout';
    if (firstSnap || USER !== u) return;
    // Datenbank antwortet direkt, nur die Live-Verbindung hängt: einmalig auf Long-Polling umstellen und neu laden.
    if (cause === 'realtime-blocked' && store.useLongPolling && !store.longPolling) { store.useLongPolling(); location.reload(); return; }
    setSync('err', cause === 'ok' ? 'timeout' : cause);
  }, 10000);
  unsub = store.subscribeGroups(u.uid, (docs, meta) => { if (!meta.fromCache) clearTimeout(timer); applySnapshot(docs, meta); },
    async err => {
      console.error(err); clearTimeout(timer);
      const code = err && err.code;
      setSync('err', code);
      // „permission-denied“ kommt auch, wenn die Datenbank fehlt oder der Schlüssel Firestore sperrt – genauer nachfragen.
      if (code === 'permission-denied' && store.diagnose) {
        const cause = await store.diagnose(u.uid);
        if (USER === u && ['no-database', 'api-key-blocked'].includes(cause)) setSync('err', cause);
      }
    });
}

async function start() {
  setLang(detectLang());
  try {
    if (local && params.has('test')) store = (await import('./store-memory.js')).createMemoryStore();
    else store = await (await import('./store-firebase.js')).createFirebaseStore({ emulator: local && params.has('emulator') });
  } catch (e) {
    console.error(e);
    app.innerHTML = `<div class="stage"><h1 style="color:var(--red)">${t('noConn')}</h1><p class="sub" style="color:var(--ink)">${t('noConnText')}</p></div>`;
    return;
  }
  store.onAuth(onUser);
}
start();
