import { esc, fmtDate, unpack, snowSvg } from './core.js';
import { t, setLang, detectLang, langSelectHtml } from './i18n.js';

const app = document.getElementById('app');
let opened = false;

function frame(inner) {
  return `<div class="stage" style="position:relative">${snowSvg(60)}<div class="langbar">${langSelectHtml()}</div>${inner}</div>`;
}

export function notice() {
  document.body.className = 'red';
  document.title = t('guestTitle');
  app.innerHTML = frame(`<h1 style="position:relative">${t('xmas')}</h1><p class="sub" style="position:relative">${t('noticeText')}</p>`);
}

export function guestView(token) {
  document.body.className = 'red';
  document.title = t('guestTitle');
  const o = unpack(token);
  if (!Array.isArray(o) || !o[1] || !o[2]) {
    app.innerHTML = frame(`<h1 style="position:relative">${t('oops')}</h1><p class="sub" style="position:relative">${t('badLink')}</p>`);
    return;
  }
  const [tt, g, r, b, d, n, da, org] = o;
  app.innerHTML = frame(`
    <div style="position:relative;display:flex;flex-direction:column;gap:10px;align-items:center">
      <h1>${esc(t('hello', g))}</h1>
      <p class="sub">${org ? esc(t('guestSubOrg', org, tt)) : esc(t('guestSub', tt))}</p>
    </div>
    <div class="envl${opened ? ' open' : ''}" id="envl" style="position:relative">
      <div class="e-back"></div>
      <div class="e-letter"><small>${t('youGiveTo')}</small><b>${esc(r)}</b></div>
      <div class="e-front"></div><div class="e-flap"></div><span class="e-seal">★</span>
    </div>
    <div id="after" style="position:relative;display:flex;flex-direction:column;gap:14px;align-items:center;width:100%"></div>`);
  const after = document.getElementById('after');
  const showResult = animate => {
    const meta = [b ? `<span>${t('budgetHtml', esc(b))}</span>` : '', d ? `<span>${t('giftDayHtml', esc(fmtDate(d)))}</span>` : ''].join('');
    after.innerHTML = `<div class="reveal${animate ? ' pop' : ''}"${animate ? ' style="animation-delay:.9s;animation-fill-mode:backwards"' : ''}>
      <p style="margin:0;font-size:18px">${t('youGiveSentence', esc(r))}</p>
      ${meta ? `<div class="meta">${meta}</div>` : ''}
      <p class="hint">${t('psst')}</p>
      ${n ? `<p class="hint">${esc(t('roundNoOn', n, da ? fmtDate(da) : ''))}</p>` : ''}</div>`;
  };
  if (opened) { showResult(false); return; }
  after.innerHTML = `<button class="pri" id="openEnv">${t('openEnv')}</button><p class="note">${t('lookAlone')}</p>`;
  document.getElementById('openEnv').addEventListener('click', () => {
    opened = true;
    document.getElementById('envl').classList.add('open');
    showResult(true);
  });
}

function token() { const h = location.hash.slice(1); return h.startsWith('w-') ? h.slice(2) : null; }
function route() {
  const tok = token();
  if (tok) guestView(tok); else notice();
}

// Sprache: eigene Auswahl → Sprache aus dem Link (von der Spielleitung gewählt) → Browsersprache.
const payload = token() && unpack(token());
setLang(detectLang(Array.isArray(payload) ? payload[8] : undefined));

app.addEventListener('change', e => {
  if (e.target.id !== 'lang') return;
  setLang(e.target.value, true);
  route();
  const sel = document.getElementById('lang'); sel && sel.focus();
});
window.addEventListener('hashchange', () => { opened = false; route(); });
route();
