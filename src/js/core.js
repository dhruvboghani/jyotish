/* Grahavani — shared browser code used by every page: i18n, formatting, icons, Supabase login,
   account menu, history, saved charts, admin panel, place picker and mobile navigation.
   build.js concatenates core.js + the page's own scripts inside one function scope. */
const L = window.I18N, LANG = L.meta.code, LOCALE = L.meta.locale, HOME = L.meta.path;
const cfg = window.KG_CONFIG || {};
const INITIAL_HASH = location.hash, INITIAL_SEARCH = location.search;
const sb = cfg.supabaseUrl && cfg.supabaseAnonKey && window.supabase ? window.supabase.createClient(cfg.supabaseUrl, cfg.supabaseAnonKey) : null;
const PLACES = window.PLACES || [];
const $ = s => document.querySelector(s);
const $$ = s => Array.from(document.querySelectorAll(s));
const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const ORDER = ['Sun', 'Moon', 'Mars', 'Mercury', 'Jupiter', 'Venus', 'Saturn', 'Rahu', 'Ketu'];
const SIGN_LORD = ['Mars', 'Venus', 'Mercury', 'Moon', 'Sun', 'Mercury', 'Venus', 'Mars', 'Jupiter', 'Saturn', 'Saturn', 'Jupiter'];
const DASHA_ORDER = ['Ketu', 'Venus', 'Sun', 'Moon', 'Mars', 'Rahu', 'Jupiter', 'Saturn', 'Mercury'];
const DASHA_YEARS = { Ketu: 7, Venus: 20, Sun: 6, Moon: 10, Mars: 7, Rahu: 18, Jupiter: 16, Saturn: 19, Mercury: 17 };
const GOCHAR_GOOD = { Sun: [3, 6, 10, 11], Moon: [1, 3, 6, 7, 10, 11], Mars: [3, 6, 11], Mercury: [2, 4, 6, 8, 10, 11], Jupiter: [2, 5, 7, 9, 11], Venus: [1, 2, 3, 4, 5, 8, 9, 11, 12], Saturn: [3, 6, 11], Rahu: [3, 6, 11], Ketu: [3, 6, 11] };
const COL = { Sun: '#C25A0E', Moon: '#56627E', Mars: '#C2311F', Mercury: '#1C7E4B', Jupiter: '#9A6F00', Venus: '#B83C74', Saturn: '#2B47B8', Rahu: '#3E4559', Ketu: '#7A4A2C' };
const DEFAULT_PLACE = { name: 'New Delhi', region: 'Delhi, India', lat: 28.6139, lon: 77.209, tz: 'Asia/Kolkata' };

// ---------- i18n ----------
const get = path => path.split('.').reduce((o, k) => (o == null ? undefined : o[k]), L);
function t(key, params) {
  let s = get(key);
  if (s == null) { console.warn('[i18n] missing', key); return key; }
  if (typeof s !== 'string') return s;
  return params ? s.replace(/\{(\w+)\}/g, (m, k) => (k in params ? val(params[k]) : m)) : s;
}
function val(v) {
  if (v == null) return '';
  if (typeof v !== 'object') return String(v);
  if (v.g) return gn(v.g);
  if (v.r !== undefined) return rn(v.r);
  if (v.nk !== undefined) return nk(v.nk);
  if (v.list) return joinList(v.list.map(val));
  if (v.k) return t(v.k, v.p || {});
  return '';
}
const gn = g => L.names.graha[g], ga = g => L.names.grahaAb[g], rn = i => L.names.rashi[i], nk = i => L.names.nak[i];
function joinList(arr) { try { return new Intl.ListFormat(LOCALE, { style: 'long', type: 'conjunction' }).format(arr); } catch (e) { return arr.join(', '); } }
const msg = m => t(m[0], m[1]);

// ---------- Formatting ----------
const pad = n => String(n).padStart(2, '0');
const dm = x => { let d = Math.floor(x), m = Math.round((x - d) * 60); if (m === 60) { d++; m = 0; } return `${d}°${pad(m)}′`; };
const dms = x => { const d = Math.floor(x), mf = (x - d) * 60, m = Math.floor(mf), s = Math.floor((mf - m) * 60); return `${d}°${pad(m)}′${pad(s)}″`; };
const offStr = min => { const s = min < 0 ? '−' : '+', a = Math.abs(min); return `${s}${pad(Math.floor(a / 60))}:${pad(Math.round(a % 60))}`; };
const parseOff = s => { const m = String(s).trim().replace('−', '-').match(/^(?:UTC|GMT)?\s*([+-])?\s*(\d{1,2})(?::?(\d{2}))?$/i); if (!m) return null; const v = (+m[2]) * 60 + (+(m[3] || 0)); return m[1] === '-' ? -v : v; };
const mkFmt = o => { try { return new Intl.DateTimeFormat(LOCALE, { ...o, timeZone: 'UTC' }); } catch (e) { return new Intl.DateTimeFormat('en-IN', { ...o, timeZone: 'UTC' }); } };
const dateFmt = mkFmt({ day: 'numeric', month: 'short', year: 'numeric' }), longDateFmt = mkFmt({ weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });
const dayMonthFmt = mkFmt({ day: 'numeric', month: 'short' }), monthFmt = mkFmt({ month: 'long', year: 'numeric' }), weekdayFmt = mkFmt({ weekday: 'short' });
const fDate = (ms, tz) => dateFmt.format(new Date(ms + tz * 60000));
const fTime = (ms, tz) => { const d = new Date(ms + tz * 60000); return `${pad(d.getUTCHours())}:${pad(d.getUTCMinutes())}`; };
const isoDay = (y, m, d) => `${y}-${pad(m)}-${pad(d)}`;
const jdMs = jd => (jd - 2440587.5) * 86400000;
const ymd = yrs => { const y = Math.floor(yrs), mf = (yrs - y) * 12, m = Math.floor(mf), d = Math.round((mf - m) * 30.4375); return t('sec.dasha.ymd', { y, m, d }); };
const latStr = v => `${Math.abs(v).toFixed(4)}°${v >= 0 ? 'N' : 'S'}`, lonStr = v => `${Math.abs(v).toFixed(4)}°${v >= 0 ? 'E' : 'W'}`;
const SPRITE_HREF = '#';
const g = (name, cls = 'gimg') => `<svg class="${cls}" viewBox="0 0 64 64" aria-hidden="true"><use href="${SPRITE_HREF}gr-${name}"/></svg>`;
const gimg = (name, cls = 'gimg') => g(name, cls);
const rg = (s, cls = 'rg') => `<svg class="${cls}" viewBox="0 0 24 24" aria-hidden="true"><use href="${SPRITE_HREF}rs-${s}"/></svg>`;
const ic = (id, cls = '') => `<svg class="${cls}" viewBox="0 0 24 24" aria-hidden="true"><use href="${SPRITE_HREF}${id}"/></svg>`;
const toneIcon = tn => tn === 'good' ? ic('i-check') : tn === 'bad' ? ic('i-alert') : ic('i-info');
async function bindSavedKundali(selId, onFill, opts = {}) {
  const sel = $(selId); if (!sel) return;
  const sync = async () => {
    if (!session) {
      sel._rows = [];
      sel.innerHTML = '';
      sel.hidden = true;
      return;
    }
    try {
      const rows = await loadMyKundalis();
      sel._rows = rows || [];
      if (!rows || !rows.length) {
        sel.innerHTML = '';
        sel.hidden = true;
        const fullName = session.user && session.user.user_metadata && session.user.user_metadata.full_name;
        if (fullName && opts.onNameOnly) opts.onNameOnly(fullName);
        return;
      }
      sel.hidden = false;
      sel.innerHTML = `<option value="">${esc(t('mt.pick'))}</option>` + rows.map((r, i) => `<option value="${i}">${esc(r.birth.name || t('res.defaultName'))}${r.relation ? ' · ' + esc(t('rel.' + r.relation)) : ''} · ${esc(birthLine(r.birth))}</option>`).join('');
      if (!sel.dataset.bound) {
        sel.dataset.bound = '1';
        sel.addEventListener('change', () => {
          if (sel.value !== '' && sel._rows && sel._rows[+sel.value]) {
            const r = sel._rows[+sel.value];
            onFill(r.birth, r);
          }
        });
      }
      if (opts.autoFill !== false && (!opts.shouldAutoFill || opts.shouldAutoFill())) {
        const selfIdx = rows.findIndex(r => r.relation === 'self');
        const idx = selfIdx >= 0 ? selfIdx : 0;
        sel.value = String(idx);
        onFill(rows[idx].birth, rows[idx]);
      }
    } catch (e) { sel.hidden = true; }
  };
  readyHooks.push(sync);
  authHooks.push(sync);
  if (session) sync();
}
const starRow = n => `<span class="stars" aria-label="${n}/5">${'★'.repeat(n)}<i>${'★'.repeat(5 - n)}</i></span>`;
const syllables = (n, pada) => L.names.syll[n].map((s, i) => i === pada - 1 ? `<b style="color:var(--gold-deep)">${esc(s)}</b>` : esc(s)).join(', ');
function toast(text) { const el = document.createElement('div'); el.className = 'toast'; el.setAttribute('role', 'status'); el.textContent = text; document.body.appendChild(el); setTimeout(() => el.remove(), 2800); }
const store = { get(k, d = null) { try { const v = localStorage.getItem(k); return v == null ? d : JSON.parse(v); } catch (e) { return d; } }, set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { } }, del(k) { try { localStorage.removeItem(k); } catch (e) { } } };

function tzOffsetMinutes(tz, y, mo, d, h, mi) {
  const fmt = new Intl.DateTimeFormat('en-US', { timeZone: tz, hourCycle: 'h23', year: 'numeric', month: 'numeric', day: 'numeric', hour: 'numeric', minute: 'numeric', second: 'numeric' });
  const offAt = ms => { const p = {}; for (const x of fmt.formatToParts(new Date(ms))) p[x.type] = x.value; return (Date.UTC(+p.year, +p.month - 1, +p.day, +p.hour % 24, +p.minute, +p.second) - ms) / 60000; };
  const guess = Date.UTC(y, mo - 1, d, h, mi); let off = offAt(guess); off = offAt(guess - off * 60000); return off;
}
// "today" in a given offset
function todayIn(tz) { const d = new Date(Date.now() + tz * 60000); return { y: d.getUTCFullYear(), m: d.getUTCMonth() + 1, d: d.getUTCDate() }; }

// ---------- Header: language, mobile menu ----------
const langSel = $('#lang');
if (langSel) langSel.addEventListener('change', () => { store.set('kg-lang', langSel.value); track('lang_change', { to: langSel.value }); ACT.flush(); location.href = langSel.selectedOptions[0].dataset.href + (location.search || '') + (location.hash || ''); });
const navBtn = $('#navbtn'), topNav = $('.topnav');
if (navBtn && topNav) {
  const setOpen = o => { navBtn.setAttribute('aria-expanded', String(o)); document.body.classList.toggle('nav-open', o); };
  navBtn.addEventListener('click', () => setOpen(!document.body.classList.contains('nav-open')));
  topNav.addEventListener('click', e => { if (e.target.closest('.navdrop-menu a')) setOpen(false); });
  document.addEventListener('keydown', e => { if (e.key === 'Escape' && document.body.classList.contains('nav-open')) setOpen(false); });
}
document.addEventListener('click', e => {
  const btn = e.target.closest('.navdrop-btn');
  if (btn) {
    const drop = btn.closest('.navdrop'), was = drop.classList.contains('open');
    $$('.navdrop.open').forEach(d => { d.classList.remove('open'); const b = d.querySelector('.navdrop-btn'); if (b) b.setAttribute('aria-expanded', 'false'); });
    if (!was) { drop.classList.add('open'); btn.setAttribute('aria-expanded', 'true'); }
    return;
  }
  if (!e.target.closest('.navdrop') || e.target.closest('.navdrop-menu a')) {
    $$('.navdrop.open').forEach(d => { d.classList.remove('open'); const b = d.querySelector('.navdrop-btn'); if (b) b.setAttribute('aria-expanded', 'false'); });
  }
});
document.addEventListener('keydown', e => {
  if (e.key === 'Escape') $$('.navdrop.open').forEach(d => { d.classList.remove('open'); const b = d.querySelector('.navdrop-btn'); if (b) b.setAttribute('aria-expanded', 'false'); });
});

// Header fit: drop icons and labels first, then move the menu into the drawer — never a scrolling menu.
function fitHeader() {
  const bar = $('.topbar .wrap'), nav = $('.topnav'); if (!bar || !nav) return;
  const cls = document.body.classList;
  const over = () => bar.scrollWidth > bar.clientWidth + 1 || nav.scrollWidth > nav.clientWidth + 1 || [...bar.children].reduce((w, el) => w + (el.offsetParent ? el.getBoundingClientRect().width : 0), 0) > bar.clientWidth - 24;
  cls.remove('nav-tight', 'nav-collapsed');
  if (innerWidth <= 980) { cls.add('nav-collapsed'); return; }
  if (over()) cls.add('nav-tight');
  if (over()) cls.add('nav-collapsed');
}
let fitT = null;
addEventListener('resize', () => { clearTimeout(fitT); fitT = setTimeout(fitHeader, 80); });
if (document.fonts && document.fonts.ready) document.fonts.ready.then(fitHeader);
fitHeader();

// ---------- Place picker (reusable) ----------
// ids: { input, suggest, meta, lat?, lon?, off?, date?, time?, err?, online? } ; onPick(place)
function placePicker(ids, onPick) {
  const el = k => ids[k] ? document.getElementById(ids[k]) : null;
  const input = el('input'), sug = el('suggest'), meta = el('meta');
  const st = { chosen: null, offAuto: true, matches: [], active: -1 };
  const showMeta = () => { if (meta) meta.innerHTML = st.chosen ? `<b>✓ ${esc(st.chosen.name)}</b> · ${latStr(st.chosen.lat)}, ${lonStr(st.chosen.lon)}${st.chosen.tz ? ' · ' + esc(st.chosen.tz) : ''}` : ''; };
  const autoOffset = () => {
    const off = el('off'); if (!off || !st.chosen || !st.chosen.tz || !st.offAuto) return;
    const [y, mo, d] = ((el('date') && el('date').value) || '2000-01-01').split('-').map(Number), [h, mi] = ((el('time') && el('time').value) || '12:00').split(':').map(Number);
    try { off.value = offStr(tzOffsetMinutes(st.chosen.tz, y, mo, d, h, mi)); } catch (e) { }
  };
  const close = () => { sug.hidden = true; input.setAttribute('aria-expanded', 'false'); st.active = -1; };
  const render = () => { sug.innerHTML = st.matches.map((p, i) => `<li role="option" aria-selected="${i === st.active}" data-i="${i}">${esc(p.name)}<small>${esc(p.region)}</small></li>`).join(''); sug.hidden = !st.matches.length; input.setAttribute('aria-expanded', String(!!st.matches.length)); };
  const choose = p => { try { track('place_pick', { q: (input.value || '').slice(0, 80), place: `${p.name}, ${p.region}`, field: ids.input }); } catch (e) { } st.chosen = p; input.value = `${p.name}, ${p.region}`; if (el('lat')) el('lat').value = p.lat; if (el('lon')) el('lon').value = p.lon; st.offAuto = true; autoOffset(); showMeta(); close(); if (onPick) onPick(p); };
  input.addEventListener('input', () => {
    st.chosen = null; showMeta();
    const q = input.value.trim().toLowerCase().split(',')[0].trim();
    if (q.length < 2) { st.matches = []; render(); return; }
    const starts = PLACES.filter(p => p.name.toLowerCase().startsWith(q)), has = PLACES.filter(p => !starts.includes(p) && (p.name + ' ' + p.region).toLowerCase().includes(q));
    st.matches = [...starts, ...has].slice(0, 8); st.active = st.matches.length ? 0 : -1; render();
  });
  input.addEventListener('keydown', e => {
    if (sug.hidden) return;
    if (e.key === 'ArrowDown') { st.active = Math.min(st.matches.length - 1, st.active + 1); render(); e.preventDefault(); }
    else if (e.key === 'ArrowUp') { st.active = Math.max(0, st.active - 1); render(); e.preventDefault(); }
    else if (e.key === 'Enter' && st.active >= 0) { choose(st.matches[st.active]); e.preventDefault(); }
    else if (e.key === 'Escape') close();
  });
  sug.addEventListener('mousedown', e => { const li = e.target.closest('li'); if (li) { e.preventDefault(); choose(st.matches[+li.dataset.i]); } });
  input.addEventListener('blur', () => setTimeout(close, 120));
  if (el('date')) el('date').addEventListener('change', autoOffset);
  if (el('time')) el('time').addEventListener('change', autoOffset);
  if (el('off')) el('off').addEventListener('input', () => { st.offAuto = false; });
  ['lat', 'lon'].forEach(k => { if (el(k)) el(k).addEventListener('input', () => { if (st.chosen) { st.chosen = { ...st.chosen, lat: +el('lat').value, lon: +el('lon').value }; showMeta(); } }); });
  if (el('online')) el('online').addEventListener('click', async () => {
    const q = input.value.trim().split(',')[0], err = el('err') || { textContent: '' };
    if (!q) { err.textContent = t('err.typeFirst'); return; }
    err.textContent = t('err.looking');
    try {
      const res = await fetch('https://geocoding-api.open-meteo.com/v1/search?count=8&language=' + (LANG === 'en' ? 'en' : LANG) + '&name=' + encodeURIComponent(q));
      const js = await res.json();
      if (!js.results || !js.results.length) { err.textContent = t('err.notFound', { q }); return; }
      st.matches = js.results.map(r => ({ name: r.name, region: [r.admin1, r.country].filter(Boolean).join(', '), lat: r.latitude, lon: r.longitude, tz: r.timezone }));
      st.active = 0; render(); err.textContent = ''; input.focus();
    } catch (e) { err.textContent = t('err.lookupFail'); }
  });
  return {
    get chosen() { return st.chosen; }, get offAuto() { return st.offAuto; }, set offAuto(v) { st.offAuto = v; }, get matches() { return st.matches; },
    choose, autoOffset, showMeta,
    set(place, label) { st.chosen = place || null; input.value = label != null ? label : place ? `${place.name}, ${place.region}` : ''; showMeta(); },
    pickFirst() { if (!st.chosen && st.matches.length && input.value.trim()) choose(st.matches[0]); }
  };
}

// ---------- Modal ----------
const modal = $('#modal');
function closeModal() { modal.innerHTML = ''; document.body.style.overflow = ''; }
function openModal(html, wide) {
  modal.innerHTML = `<div class="modal" role="dialog" aria-modal="true"><div class="box${wide === 'admin' ? ' admin' : wide ? ' wide' : ''}"><button class="x" type="button" aria-label="${esc(t('auth.close'))}">×</button>${html}</div></div>`;
  document.body.style.overflow = 'hidden';
  modal.querySelector('.x').onclick = closeModal;
  modal.querySelector('.modal').addEventListener('mousedown', e => { if (e.target.classList.contains('modal')) closeModal(); });
  const first = modal.querySelector('input'); if (first) first.focus();
}
document.addEventListener('keydown', e => { if (e.key === 'Escape' && modal && modal.innerHTML) closeModal(); });

// ---------- Session ----------
let session = null, isAdmin = false, isSuper = false;
const authHooks = [];           // page code: authHooks.push((event, session, wasLoggedIn) => …)
const readyHooks = [];          // page code: readyHooks.push(session => …) runs once after the session is known
const authHeaders = () => session ? { Authorization: 'Bearer ' + session.access_token } : {};
// In the Android app (window.GV_APP, see mobile/src/app-bridge.js) pages are local files, so API calls go to
// KG_CONFIG.apiBase; with no connection, window.GV_OFFLINE runs the same calculations on the phone.
const APP = window.GV_APP || null, API_BASE = (window.KG_CONFIG && window.KG_CONFIG.apiBase) || '';
const apiUrl = path => API_BASE + path;
const SITE_ORIGIN = API_BASE || location.origin; // public address for links people share
let offlineToastShown = false;
async function offlineApi(path, opts) {
  const out = await window.GV_OFFLINE.handle(path, { method: opts.method || 'GET', body: opts.body, headers: { ...authHeaders(), 'X-KG-Free': store.get('kg-free-token') || '' } });
  if (!out) { const err = new Error(t('app.needNet')); err.status = 503; err.data = { error: t('app.needNet') }; throw err; }
  if (out.trialToken) store.set('kg-free-token', out.trialToken);
  if (!offlineToastShown) { offlineToastShown = true; toast(t('app.offline')); }
  if (out.status >= 400) { const err = new Error((out.data && out.data.error) || 'HTTP ' + out.status); err.status = out.status; err.data = out.data; throw err; }
  return out.data;
}
async function api(path, opts = {}) {
  const t0 = performance.now();
  try { const out = await apiRaw(path, opts); trackApi(path, opts, performance.now() - t0, 200, APP && navigator.onLine === false); return out; }
  catch (e) { trackApi(path, opts, performance.now() - t0, e.status || 0); throw e; }
}
async function apiRaw(path, opts = {}) {
  const canOffline = APP && window.GV_OFFLINE;
  if (canOffline && navigator.onLine === false) return offlineApi(path, opts);
  const trial = APP ? store.get('kg-free-token') : null;
  let res;
  try { res = await fetch(apiUrl(path), { ...opts, headers: { 'Content-Type': 'application/json', ...authHeaders(), ...(trial ? { 'X-KG-Free': trial } : {}), ...(opts.headers || {}) } }); }
  catch (e) { if (canOffline) return offlineApi(path, opts); throw e; }
  if (APP) { const tk = res.headers.get('X-KG-Free'); if (tk) store.set('kg-free-token', tk); }
  let data = null; try { data = await res.json(); } catch (e) { }
  if (!res.ok) { const err = new Error((data && data.error) || 'HTTP ' + res.status); err.status = res.status; err.data = data; throw err; }
  return data;
}
// ---------- Activity log (stored in Supabase through /api/log; read only by the super admin) ----------
const ACT = (() => {
  const rid = () => (crypto.randomUUID ? crypto.randomUUID() : Date.now().toString(36) + Math.random().toString(36).slice(2)).slice(0, 36);
  let visitor = store.get('kg-vid'); if (!visitor) { visitor = rid(); store.set('kg-vid', visitor); }
  let tab = null; try { tab = sessionStorage.getItem('kg-sid'); if (!tab) { tab = rid(); sessionStorage.setItem('kg-sid', tab); } } catch (e) { tab = rid(); }
  const ua = navigator.userAgent || '';
  const os = /Android/.test(ua) ? 'Android' : /iPhone|iPad|iPod/.test(ua) ? 'iOS' : /Windows/.test(ua) ? 'Windows' : /Mac OS X/.test(ua) ? 'macOS' : /Linux/.test(ua) ? 'Linux' : 'Other';
  const br = /Edg\//.test(ua) ? 'Edge' : /SamsungBrowser/.test(ua) ? 'Samsung' : /OPR\//.test(ua) ? 'Opera' : /Firefox\//.test(ua) ? 'Firefox' : /Chrome\//.test(ua) ? 'Chrome' : /Safari\//.test(ua) ? 'Safari' : 'Other';
  const device = `${os} · ${APP ? 'App' : br} · ${/Mobi|Android|iPhone/.test(ua) ? 'mobile' : 'desktop'}`;
  const page = () => location.pathname.replace(/index\.html$/, '') + (location.search || '');
  const ref = (() => { try { const r = document.referrer && new URL(document.referrer); return r && r.host !== location.host ? r.host + r.pathname.slice(0, 60) : null; } catch (e) { return null; } })();
  let queue = [], timer = null, errs = 0;
  const send = (beacon) => {
    clearTimeout(timer); timer = null;
    if (!queue.length) return;
    const payload = JSON.stringify({ events: queue.splice(0, 25), token: session ? session.access_token : null });
    const url = apiUrl('/api/log/');
    try {
      if (beacon && navigator.sendBeacon && navigator.sendBeacon(url, new Blob([payload], { type: 'text/plain' }))) { if (queue.length) send(beacon); return; }
      fetch(url, { method: 'POST', body: payload, headers: { 'Content-Type': 'text/plain' }, keepalive: true }).catch(() => { });
    } catch (e) { }
    if (queue.length) send(beacon);
  };
  const track = (event, detail) => {
    if (navigator.webdriver || /bot|crawl|spider|slurp|preview|headless|lighthouse/i.test(ua)) return; // automated browsers & crawlers
    if (event === 'page_view') {
      try {
        const p = page(), seen = sessionStorage.getItem('kg-pv') || '';
        if (seen.split('|').includes(p)) return;
        sessionStorage.setItem('kg-pv', (seen ? seen + '|' + p : p).slice(-800));
      } catch (e) { }
    }
    queue.push({ event, detail: detail || undefined, page: page(), lang: LANG, platform: APP ? 'app' : 'web', device, visitor, session: tab, referrer: ref });
    if (queue.length >= 20) send(false); else if (!timer) timer = setTimeout(() => send(false), 10000);
  };
  addEventListener('pagehide', () => send(true));
  document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'hidden') send(true); });
  addEventListener('error', e => { if (errs++ < 3) track('js_error', { msg: String(e.message || '').slice(0, 200), src: String(e.filename || '').split('/').pop().slice(0, 60), line: e.lineno || 0 }); });
  addEventListener('unhandledrejection', e => { if (errs++ < 3) track('js_error', { msg: String((e.reason && e.reason.message) || e.reason || '').slice(0, 200) }); });
  document.addEventListener('click', e => {
    const a = e.target.closest && e.target.closest('a[href]'); if (!a) return;
    const h = a.getAttribute('href');
    if (/\.apk$/.test(h)) track('app_download');
    else if (/wa\.me|whatsapp/.test(h)) track('share', { via: 'whatsapp' });
    else if (/^https?:/.test(h) && !h.startsWith(location.origin) && !(API_BASE && h.startsWith(API_BASE))) track('outbound', { to: h.slice(0, 120) });
  }, true);
  return { track, flush: () => send(true) };
})();
const track = ACT.track;
// What was typed into a tool: request body + query string, without secrets, long values trimmed
const ACT_SECRET = /pass|token|secret|auth|otp|cvv|card/i;
function actClean(v, depth = 0) {
  if (v == null) return v;
  if (typeof v === 'string') return v.length > 300 ? v.slice(0, 300) + '…' : v;
  if (typeof v !== 'object') return v;
  if (depth > 3) return undefined;
  if (Array.isArray(v)) return v.slice(0, 30).map(x => actClean(x, depth + 1));
  const o = {}; for (const [k, x] of Object.entries(v)) if (!ACT_SECRET.test(k)) o[k] = actClean(x, depth + 1); return o;
}
function actInput(path, opts) {
  let body = null; try { body = opts.body ? JSON.parse(opts.body) : null; } catch (e) { body = typeof opts.body === 'string' ? opts.body.slice(0, 300) : null; }
  const qs = path.includes('?') ? Object.fromEntries(new URLSearchParams(path.split('?')[1])) : null;
  const all = { ...(qs || {}), ...(body && typeof body === 'object' ? body : body ? { body } : {}) };
  return Object.keys(all).length ? actClean(all) : null;
}
// Every form submitted on the site (except login): its fields, without passwords
const actFieldName = el => el.id || el.name || el.dataset.k || el.getAttribute('aria-label') || el.placeholder || el.type;
function actFields(form) {
  const out = {};
  form.querySelectorAll('input, select, textarea').forEach(el => {
    if (el.type === 'password' || el.type === 'hidden' || el.type === 'file' || el.type === 'submit' || el.type === 'button' || ACT_SECRET.test(actFieldName(el))) return;
    if ((el.type === 'checkbox' || el.type === 'radio') && !el.checked) return;
    let v = el.tagName === 'SELECT' ? (el.selectedOptions[0] ? el.selectedOptions[0].textContent.trim() : el.value) : el.value;
    if (v === '' || v == null) return;
    out[actFieldName(el)] = String(v).slice(0, 300);
  });
  return out;
}
document.addEventListener('submit', e => {
  const f = e.target; if (!(f instanceof HTMLFormElement) || f.id === 'authform' || f.closest('.admin, .box.admin')) return;
  const fields = actFields(f); if (!Object.keys(fields).length) return;
  track('form_submit', { form: f.id || f.className.split(' ')[0] || 'form', fields });
}, true);
// API calls name the tool that was used (kundali, match, names, muhurta …)
const API_EVENT = { kundali: 'kundali', match: 'matching', names: 'names', muhurta: 'muhurta', prashna: 'prashna', varshaphal: 'varshaphal', panchang: 'panchang', calendar: 'calendar', rashifal: 'rashifal', tithi: 'tithi', vrat: 'vrat', festival: 'festival', eclipses: 'eclipses', family: 'family', share: 'share', ics: 'calendar_export', 'push-test': 'push_test' };
function trackApi(path, opts, ms, status, offline) {
  const name = (path.match(/^\/api\/([\w-]+)/) || [])[1];
  if (!name || name === 'log' || name === 'signup' || name === 'chat') return;
  const method = (opts.method || 'GET').toUpperCase();
  const detail = { api: name, method, status, ms: Math.round(ms) }; if (offline) detail.offline = true;
  const input = actInput(path, opts); if (input) detail.input = input;
  track(status >= 400 || status === 0 ? 'api_error' : (API_EVENT[name] || name), detail);
}
// Open a chart on the Kundali page (or here, when the page can show charts itself)
let openChartHere = null;
function openChart(birth, opts = {}) {
  if (openChartHere) return openChartHere(birth, opts);
  store.set('kg-last', { input: birth, place: null, offAuto: false });
  if (opts.save === false) store.set('kg-open-nosave', true);
  location.href = HOME + '#report';
}

const GOOGLE_LOGIN = false; // "Continue with Google" is switched off for now; set true to show it again
const GOOGLE = '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="#EA4335" d="M12 10.2v3.9h5.5c-.2 1.3-1.6 3.8-5.5 3.8-3.3 0-6-2.7-6-6.1s2.7-6.1 6-6.1c1.9 0 3.1.8 3.8 1.5l2.6-2.5C16.8 3.2 14.6 2.2 12 2.2 6.6 2.2 2.2 6.6 2.2 12s4.4 9.8 9.8 9.8c5.7 0 9.4-4 9.4-9.6 0-.6-.1-1.1-.2-1.6H12z"/></svg>';
const redirectTo = () => SITE_ORIGIN + location.pathname.replace(/index\.html$/, "");

// Members-only features call this; it explains why login is needed, then opens signup.
function requireLogin(featureKey) {
  if (session) return true;
  authModal('signup', featureKey);
  return false;
}

function authModal(mode, featureKey) {
  if (!sb) { openModal(`<h2>${esc(t('auth.loginTitle'))}</h2><p class="muted">${esc(t('auth.unavailable'))}</p>`); return; }
  const signup = mode === 'signup';
  const why = featureKey ? `<div class="premium-why">${ic('i-star')}<span><b>${esc(t('members.title'))}</b>${esc(t('members.why', { f: t('members.f.' + featureKey) }))}</span></div>` : '';
  const benefits = signup && Array.isArray(L.auth && L.auth.benefits) ? `<div class="auth-benefits"><b>${esc(t('auth.benefitsTitle'))}</b><ul>${L.auth.benefits.map(b => `<li>${ic('i-check')}<span>${esc(b)}</span></li>`).join('')}</ul></div>` : '';
  openModal(`<h2>${esc(t(signup ? 'auth.signupTitle' : 'auth.loginTitle'))}</h2><p class="muted">${esc(t('gate.free'))}</p>${why}${benefits}
    ${APP || !GOOGLE_LOGIN ? '' : `<button type="button" class="btn-line google" id="g-btn">${GOOGLE}${esc(t('auth.google'))}</button>
    <p class="or">${esc(t('auth.or'))}</p>`}
    <form id="authform" novalidate>
      ${signup ? `<div class="field"><label for="a-name">${esc(t('auth.nameField'))}</label><input id="a-name" type="text" autocomplete="name"></div>` : ''}
      <div class="field"><label for="a-email">${esc(t('auth.email'))}</label><input id="a-email" type="email" autocomplete="email" required></div>
      <div class="field"><label for="a-pass">${esc(t('auth.password'))}</label><input id="a-pass" type="password" autocomplete="${signup ? 'new-password' : 'current-password'}" minlength="6" required>${signup ? `<span class="place-meta">${esc(t('auth.passwordHint'))}</span>` : ''}</div>
      <p class="err" id="a-err" role="alert"></p>
      <button class="btn-cta go" type="submit">${esc(t(signup ? 'auth.signup' : 'auth.login'))}</button>
    </form>
    <div class="links">${signup ? `<span>${esc(t('auth.haveAccount'))} <button class="linkbtn" type="button" data-auth="login"${featureKey ? ` data-feature="${featureKey}"` : ''}>${esc(t('auth.toLogin'))}</button></span>` : `<button class="linkbtn" type="button" id="forgot">${esc(t('auth.forgot'))}</button><span>${esc(t('auth.noAccount'))} <button class="linkbtn" type="button" data-auth="signup"${featureKey ? ` data-feature="${featureKey}"` : ''}>${esc(t('auth.toSignup'))}</button></span>`}</div>`);
  if ($('#g-btn')) $('#g-btn').onclick = () => { track('login_start', { via: 'google' }); ACT.flush(); return sb.auth.signInWithOAuth({ provider: 'google', options: { redirectTo: redirectTo() } }); };
  const fp = $('#forgot');
  if (fp) fp.onclick = async () => {
    const email = $('#a-email').value.trim(), er = $('#a-err');
    if (!email) { er.textContent = t('auth.needEmail'); return; }
    const { error } = await sb.auth.resetPasswordForEmail(email, { redirectTo: redirectTo() });
    track('password_reset', { ok: !error });
    er.className = error ? 'err' : 'ok'; er.textContent = error ? error.message : t('auth.resetSent', { email });
  };
  $('#authform').addEventListener('submit', async e => {
    e.preventDefault();
    const email = $('#a-email').value.trim(), password = $('#a-pass').value, er = $('#a-err'), btn = e.target.querySelector('button[type=submit]');
    er.className = 'err'; er.textContent = '';
    if (!email || password.length < 6) { er.textContent = t('auth.invalid'); return; }
    btn.setAttribute('aria-busy', 'true');
    if (signup) {
      const fullName = ($('#a-name').value || '').trim();
      // 1) Instant account (already confirmed) through our server, then log straight in.
      let direct = null;
      try {
        const r = await fetch(apiUrl('/api/signup/'), { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ email, password, name: fullName, lang: LANG }) });
        direct = { status: r.status, data: await r.json().catch(() => ({})) };
      } catch (e) { }
      if (direct && direct.status === 200) {
        const { error } = await sb.auth.signInWithPassword({ email, password });
        btn.removeAttribute('aria-busy');
        if (error) { er.textContent = error.message; return; }
        closeModal(); return;
      }
      if (direct && direct.status === 409) {
        // Already registered: try logging in with the password they typed.
        const { error } = await sb.auth.signInWithPassword({ email, password });
        btn.removeAttribute('aria-busy');
        if (error) { er.textContent = t('auth.exists'); return; }
        closeModal(); return;
      }
      if (direct && direct.status === 400) { btn.removeAttribute('aria-busy'); er.textContent = direct.data.error === 'weak_password' || direct.data.error === 'invalid_email' ? t('auth.invalid') : (direct.data.error || t('auth.invalid')); return; }
      // 2) Fallback: normal Supabase sign-up (direct login when "Confirm email" is off in Supabase).
      const { data, error } = await sb.auth.signUp({ email, password, options: { data: { full_name: fullName, lang: LANG }, emailRedirectTo: redirectTo() } });
      if (!error && !data.session) {
        const s2 = await sb.auth.signInWithPassword({ email, password });
        if (!s2.error) { btn.removeAttribute('aria-busy'); closeModal(); return; }
      }
      btn.removeAttribute('aria-busy');
      if (error) { track('signup_failed', { email: email.slice(0, 80), reason: String(error.message).slice(0, 80) }); er.textContent = error.message; return; }
      if (!data.session) { er.textContent = t('auth.signupOff'); return; }
    } else {
      const { error } = await sb.auth.signInWithPassword({ email, password });
      btn.removeAttribute('aria-busy');
      if (error) { track('login_failed', { email: email.slice(0, 80), reason: String(error.message).slice(0, 80) }); er.textContent = error.message; return; }
    }
    closeModal();
  });
}
function newPasswordModal() {
  openModal(`<h2>${esc(t('auth.newPassTitle'))}</h2><form id="npform" novalidate><div class="field"><label for="np">${esc(t('auth.newPass'))}</label><input id="np" type="password" autocomplete="new-password" minlength="6"></div><p class="err" id="np-err"></p><button class="btn-cta go" type="submit">${esc(t('auth.savePass'))}</button></form>`);
  $('#npform').addEventListener('submit', async e => {
    e.preventDefault();
    const { error } = await sb.auth.updateUser({ password: $('#np').value });
    if (error) { $('#np-err').textContent = error.message; return; }
    closeModal(); toast(t('auth.passSaved'));
  });
}
function readAuthError() {
  const h = new URLSearchParams(INITIAL_HASH.slice(1)), q = new URLSearchParams(INITIAL_SEARCH);
  const err = h.get('error') || q.get('error'), code = h.get('error_code') || q.get('error_code');
  if (!err && !code) return null;
  history.replaceState(null, '', location.pathname + (q.get('t') ? '?t=' + q.get('t') : ''));
  return { code: code || err };
}
async function resend(email, er) {
  const { error } = await sb.auth.resend({ type: 'signup', email, options: { emailRedirectTo: redirectTo() } });
  er.className = error ? 'err' : 'ok';
  er.textContent = error ? error.message : t('auth.resent', { email });
}
function linkErrorModal(info) {
  openModal(`<h2>${esc(t('auth.linkTitle'))}</h2><p class="muted">${esc(t(info.code === 'otp_expired' ? 'auth.linkExpired' : 'auth.linkError'))}</p>
    <form id="rsform" novalidate><div class="field"><label for="rs-email">${esc(t('auth.email'))}</label><input id="rs-email" type="email" autocomplete="email"></div>
    <p class="err" id="rs-err" role="alert"></p><button class="btn-cta go" type="submit">${esc(t('auth.resend'))}</button></form>
    <div class="links"><span>${esc(t('auth.haveAccount'))} <button class="linkbtn" type="button" data-auth="login">${esc(t('auth.toLogin'))}</button></span></div>`);
  $('#rsform').addEventListener('submit', async e => {
    e.preventDefault();
    const email = $('#rs-email').value.trim(), er = $('#rs-err');
    if (!email) { er.className = 'err'; er.textContent = t('auth.needEmail'); return; }
    await resend(email, er);
  });
}

// ---------- My Kundalis (family profiles) ----------
const RELATIONS = ['self', 'spouse', 'father', 'mother', 'son', 'daughter', 'brother', 'sister', 'friend', 'other'];
const birthLine = b => `${pad(b.day)}/${pad(b.month)}/${b.year} · ${pad(b.hour)}:${pad(b.minute)}`;
async function loadMyKundalis() {
  if (!session) return [];
  let { data, error } = await sb.from('kundalis').select('id,name,birth,relation,updated_at').eq('user_id', session.user.id).order('updated_at', { ascending: false }).limit(200);
  if (error && /relation/.test(error.message)) ({ data, error } = await sb.from('kundalis').select('id,name,birth,updated_at').eq('user_id', session.user.id).order('updated_at', { ascending: false }).limit(200));
  if (error) return store.get('kg-saved-cache', []);
  store.set('kg-saved-cache', data || []);
  return data || [];
}
async function savedModal() {
  openModal(`<h2>${esc(t('saved.title'))}</h2><p class="muted">${esc(t('saved.lede'))}</p><div id="savedwrap"><span class="spin"></span></div>`, true);
  const rows = await loadMyKundalis();
  const wrap = $('#savedwrap'); if (!wrap) return;
  if (!rows.length) { wrap.innerHTML = `<p class="empty">${esc(t('saved.empty'))}</p>`; return; }
  const groups = {};
  rows.forEach(r => { const k = r.relation || 'none'; (groups[k] = groups[k] || []).push(r); });
  const order = [...RELATIONS, 'none'].filter(k => groups[k]);
  const relSel = r => `<select class="relsel" data-rel="${r.id}" aria-label="${esc(t('rel.label'))}"><option value="">${esc(t('rel.none'))}</option>${RELATIONS.map(x => `<option value="${x}"${r.relation === x ? ' selected' : ''}>${esc(t('rel.' + x))}</option>`).join('')}</select>`;
  wrap.innerHTML = order.map(k => `<h3 class="grp">${esc(k === 'none' ? t('rel.unsorted') : t('rel.' + k))} <small>${groups[k].length}</small></h3><ul class="saved-list">${groups[k].map(r => { const b = r.birth; return `<li data-id="${r.id}"><span class="rgic">${esc(((b.name || '?').trim().charAt(0) || '?').toUpperCase())}</span><div><b>${esc(b.name || t('res.defaultName'))}</b><span>${esc(birthLine(b))} · ${esc(b.placeLabel || '')}</span>${'relation' in r ? relSel(r) : ''}</div><button class="btn-line" type="button" data-open>${esc(t('saved.open'))}</button><button class="del" type="button" data-del>${esc(t('saved.delete'))}</button></li>`; }).join('')}</ul>`).join('');
  wrap.addEventListener('change', async e => {
    const s = e.target.closest('.relsel'); if (!s) return;
    const { error } = await sb.from('kundalis').update({ relation: s.value || null }).eq('id', s.dataset.rel);
    if (!error) toast(t('rel.saved'));
  });
  wrap.addEventListener('click', async e => {
    const li = e.target.closest('li[data-id]'); if (!li || e.target.closest('select')) return;
    const row = rows.find(r => r.id === li.dataset.id);
    if (e.target.closest('[data-open]')) { closeModal(); openChart({ ...row.birth, relation: row.relation || undefined }); }
    if (e.target.closest('[data-del]')) { const { error } = await sb.from('kundalis').delete().eq('id', row.id); if (!error) { li.remove(); toast(t('saved.deleted')); } }
  });
}

// Fill a <select> with the member's saved Kundalis; returns the rows
async function fillKundaliSelect(sel, placeholder) {
  const rows = await loadMyKundalis();
  sel.innerHTML = `<option value="">${esc(placeholder)}</option>` + rows.map((r, i) => `<option value="${i}">${esc(r.birth.name || t('res.defaultName'))}${r.relation ? ' · ' + esc(t('rel.' + r.relation)) : ''} · ${esc(birthLine(r.birth))}</option>`).join('');
  return rows;
}

// ---------- History: every Kundali entered ----------
const HKEY = 'kg-history', HMAX = 100;
const readLocal = () => store.get(HKEY, []);
const writeLocal = list => store.set(HKEY, list.slice(0, HMAX));
function summaryOf(data) {
  if (data.preview) return { lagna: data.preview.lagna.sign, moon: data.preview.moon.sign, nak: data.preview.moon.nak, pada: data.preview.moon.pada };
  if (data.chart) { const m = data.chart.planets.find(p => p.name === 'Moon'); return { lagna: data.chart.lagna.sign, moon: m.sign, nak: m.nak, pada: m.pada }; }
  return null;
}
function addLocalHistory(input, data) {
  const { log, lang, save, relation, ...birth } = input;
  const list = readLocal();
  list.unshift({ id: 'l' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6), name: birth.name || null, birth, summary: summaryOf(data), lang: LANG, created_at: new Date().toISOString(), locked: !!data.locked });
  writeLocal(list);
}
async function moveLocalHistory(s) {
  const list = readLocal();
  if (!list.length || !s) return;
  const rows = list.map(h => ({ user_id: s.user.id, name: h.name, birth: h.birth, summary: h.summary, lang: h.lang, source: 'session', created_at: h.created_at }));
  const { error } = await sb.from('kundali_history').insert(rows);
  if (!error) store.del(HKEY);
}
async function loadHistory() {
  if (!session) return { rows: readLocal(), local: true };
  const { data, error } = await sb.from('kundali_history').select('id,name,birth,summary,lang,created_at').eq('user_id', session.user.id).order('created_at', { ascending: false }).limit(500);
  return { rows: data || [], local: false, error };
}
const histWhen = v => new Date(v).toLocaleString(LOCALE, { day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' });
const histSum = sm => sm ? `${t('res.lagnaShort', { r: { r: sm.lagna } })} · ${t('res.rashiShort', { r: { r: sm.moon } })} · ${nk(sm.nak)}` : '';
async function historyModal() {
  openModal(`<h2>${esc(t('history.title'))}</h2><p class="muted" id="h-note"></p>
    <div class="field" style="margin-top:12px"><input id="h-q" type="search" placeholder="${esc(t('history.search'))}" aria-label="${esc(t('history.search'))}"></div>
    <ul class="saved-list hist-list" id="h-list"><li><span class="spin"></span></li></ul>
    <div class="links"><span id="h-count"></span><button class="linkbtn" type="button" id="h-clear">${esc(t('history.clear'))}</button></div>`, true);
  const { rows, local, error } = await loadHistory();
  const list = $('#h-list'); if (!list) return;
  $('#h-note').innerHTML = local ? `${esc(t('history.localNote'))} <button class="linkbtn" type="button" data-auth="signup">${esc(t('trial.cta'))}</button>` : esc(t('history.accountNote'));
  let items = rows;
  const draw = () => {
    const q = ($('#h-q').value || '').trim().toLowerCase();
    const shown = items.filter(h => !q || [h.name, h.birth.placeLabel, birthLine(h.birth)].join(' ').toLowerCase().includes(q));
    $('#h-count').textContent = t('history.count', { n: items.length });
    $('#h-clear').hidden = !items.length;
    if (error) { list.innerHTML = `<li><span>${esc(error.message)}</span></li>`; return; }
    list.innerHTML = shown.map(h => `<li data-id="${esc(h.id)}"><span class="rgic">${esc(((h.name || '?').trim().charAt(0) || '?').toUpperCase())}</span>
      <div><b>${esc(h.name || t('res.defaultName'))}</b><span>${esc(birthLine(h.birth))} · ${esc(h.birth.placeLabel || '')}</span><span class="hs">${esc(histSum(h.summary))}</span><span class="hw">${ic('i-clock')}${esc(histWhen(h.created_at))}${h.locked ? ` · <em>${esc(t('history.locked'))}</em>` : ''}</span></div>
      <button class="btn-line" type="button" data-open>${esc(t('saved.open'))}</button><button class="del" type="button" data-del aria-label="${esc(t('saved.delete'))}">${esc(t('saved.delete'))}</button></li>`).join('') || `<li><span>${esc(t(items.length ? 'history.noMatch' : 'history.empty'))}</span></li>`;
  };
  $('#h-q').addEventListener('input', draw);
  list.addEventListener('click', async e => {
    const li = e.target.closest('li[data-id]'); if (!li) return;
    const h = items.find(x => String(x.id) === li.dataset.id);
    if (e.target.closest('[data-open]')) { closeModal(); openChart(h.birth); }
    if (e.target.closest('[data-del]')) {
      if (local) { items = items.filter(x => x !== h); writeLocal(items); }
      else { const { error: er } = await sb.from('kundali_history').delete().eq('id', h.id); if (er) return; items = items.filter(x => x !== h); }
      draw();
    }
  });
  const clr = $('#h-clear');
  clr.addEventListener('click', async () => {
    if (!clr.dataset.sure) { clr.dataset.sure = '1'; clr.textContent = t('history.clearSure'); return; }
    if (local) writeLocal([]);
    else { const { error: er } = await sb.from('kundali_history').delete().eq('user_id', session.user.id); if (er) return; }
    items = []; clr.removeAttribute('data-sure'); clr.textContent = t('history.clear'); draw();
  });
  draw();
}
if ($('#histbtn')) $('#histbtn').addEventListener('click', historyModal);

// The free chart made before signing up is copied into the new account once.
async function saveTrialChart(s) {
  const trial = store.get('kg-trial'); store.del('kg-trial');
  if (!trial || !s) return;
  try { await fetch(apiUrl('/api/kundali/'), { method: 'POST', headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + s.access_token }, body: JSON.stringify(trial) }); } catch (e) { }
}

// ---------- Admin panel (accounts listed in public.admins) ----------
async function checkAdmin() {
  isAdmin = false; isSuper = false;
  if (!sb || !session) return;
  try { const { data, error } = await sb.rpc('is_admin'); isAdmin = !error && data === true; } catch (e) { }
  if (isAdmin) try { const { data, error } = await sb.rpc('is_superadmin'); isSuper = !error && data === true; } catch (e) { }
}

// ---------- Account menu ----------
function renderAuthSlot() {
  const slot = $('#authslot'); if (!slot) return;
  if (!session) { slot.innerHTML = `<button class="btn-line" type="button" data-auth="login">${esc(t('nav.login'))}</button>`; return; }
  const u = session.user, nm = (u.user_metadata && (u.user_metadata.full_name || u.user_metadata.name)) || u.email;
  slot.innerHTML = `<span class="user"><button type="button" id="userbtn" aria-haspopup="true" aria-expanded="false"><span class="av">${esc(String(nm).charAt(0).toUpperCase())}</span><span class="nm">${esc(nm)}</span></button>
    <div class="menu" id="usermenu" hidden><div class="who">${esc(u.email || '')}</div><button type="button" data-menu="saved">${ic('i-users')}${esc(t('nav.myCharts'))}</button><button type="button" data-menu="brand">${ic('i-star')}${esc(t('st.brandTitle'))}</button><a href="${HOME}family/" class="menu-link">${ic('i-users')}${esc(t('nav.family'))}</a><a href="${HOME}matching/" class="menu-link">${ic('i-heart')}${esc(t('nav.matching'))}</a><a href="${HOME}names/" class="menu-link">${ic('i-star')}${esc(t('nav.names'))}</a><a href="${HOME}muhurta/" class="menu-link">${ic('i-cal')}${esc(t('nav.muhurta'))}</a><a href="${HOME}sadhana/" class="menu-link">${ic('i-check')}${esc(t('nav.sadhana'))}</a><a href="${HOME}settings/" class="menu-link">${ic('i-shield')}${esc(t('nav.settings'))}</a>${isAdmin ? `<button type="button" data-menu="admin">${ic('i-shield')}${esc(t('admin.title'))}</button>` : ''}<button type="button" data-menu="logout">${ic('i-logout')}${esc(t('nav.logout'))}</button></div></span>`;
  const btn = $('#userbtn'), menu = $('#usermenu');
  btn.onclick = () => { menu.hidden = !menu.hidden; btn.setAttribute('aria-expanded', String(!menu.hidden)); };
  menu.onclick = async e => {
    const m = e.target.closest('[data-menu]'); if (!m) return; menu.hidden = true;
    if (m.dataset.menu === 'saved') savedModal();
    if (m.dataset.menu === 'brand') brandModal();
    if (m.dataset.menu === 'admin') { track('admin_open'); location.href = HOME + 'admin/'; }
    if (m.dataset.menu === 'logout') { track('logout'); ACT.flush(); await sb.auth.signOut(); }
  };
}
document.addEventListener('click', e => {
  if (!e.target.closest('.user')) { const m = $('#usermenu'); if (m) m.hidden = true; }
  const a = e.target.closest('[data-auth]'); if (a) authModal(a.dataset.auth, a.dataset.feature);
});

// ---------- Account settings (branding, reminders, calendar feed) ----------
let settingsCache = null;
async function loadSettings(force) {
  if (!sb || !session) return null;
  if (settingsCache && !force) return settingsCache;
  const { data, error } = await sb.from('user_settings').select('brand,reminders,feed_token').eq('user_id', session.user.id).maybeSingle();
  settingsCache = error ? { error } : (data || {});
  return settingsCache;
}
async function saveSettings(patch) {
  const { error } = await sb.from('user_settings').upsert({ user_id: session.user.id, ...patch, updated_at: new Date().toISOString() }, { onConflict: 'user_id' });
  if (!error) settingsCache = { ...(settingsCache || {}), ...patch };
  return error;
}
authHooks.push((ev, s) => { settingsCache = null; maybePromptBrand(s); });

async function brandModal() {
  if (!session) { authModal('login', 'settings'); return; }
  const s = await loadSettings(true) || {};
  const b = s.brand || {};
  let logo = b.logo || null;
  openModal(`<h2>${esc(t('st.brandTitle'))}</h2><p class="muted">${esc(t('st.brandLede'))}</p>
    <form id="bm-form" novalidate class="st-form" style="margin-top:14px">
      <label class="chk"><input type="checkbox" id="bm-on"${b.enabled ? ' checked' : ''}><span>${esc(t('st.brandOn'))}</span></label>
      <div class="row2">
        <div class="field"><label for="bm-name">${esc(t('st.bName'))}</label><input id="bm-name" type="text" maxlength="80" value="${esc(b.name || '')}"></div>
        <div class="field"><label for="bm-phone">${esc(t('st.phone'))}</label><input id="bm-phone" type="tel" maxlength="40" value="${esc(b.phone || '')}"></div>
      </div>
      <div class="row2">
        <div class="field"><label for="bm-email">${esc(t('auth.email'))}</label><input id="bm-email" type="email" maxlength="80" value="${esc(b.email || '')}"></div>
        <div class="field"><label for="bm-web">${esc(t('st.bWeb'))}</label><input id="bm-web" type="text" maxlength="80" value="${esc(b.website || '')}"></div>
      </div>
      <div class="field"><label for="bm-addr">${esc(t('st.bAddr'))}</label><input id="bm-addr" type="text" maxlength="160" value="${esc(b.address || '')}"></div>
      <div class="field"><label for="bm-logo">${esc(t('st.bLogo'))}</label><input id="bm-logo" type="file" accept="image/png,image/jpeg,image/webp,image/svg+xml"><div class="logo-prev" id="bm-prev">${logo ? `<img src="${esc(logo)}" alt="">` : ''}</div><button class="linkbtn" type="button" id="bm-clear">${esc(t('st.bClear'))}</button></div>
      <div style="display:flex;gap:10px;flex-wrap:wrap;margin-top:6px">
        <button class="btn-cta" type="submit">${esc(t('st.save'))}</button>
        <button class="btn-line" type="button" id="bm-skip">${esc(t('app.later') || 'Later')}</button>
      </div>
    </form>`, true);
  $('#bm-logo').onchange = e => {
    const f = e.target.files[0]; if (!f) return;
    const img = new Image(), u = URL.createObjectURL(f);
    img.onload = () => {
      const sc = Math.min(1, 320 / img.width, 160 / img.height), c = document.createElement('canvas');
      c.width = Math.round(img.width * sc); c.height = Math.round(img.height * sc);
      c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
      logo = c.toDataURL('image/png'); if (logo.length > 220000) logo = c.toDataURL('image/jpeg', 0.85);
      $('#bm-prev').innerHTML = `<img src="${logo}" alt="">`; URL.revokeObjectURL(u);
    };
    img.src = u;
  };
  $('#bm-clear').onclick = () => { logo = null; $('#bm-prev').innerHTML = ''; $('#bm-logo').value = ''; };
  $('#bm-skip').onclick = () => { if (session) store.set('kg-brand-prompted-' + session.user.id, '1'); closeModal(); };
  $('#bm-form').onsubmit = async e => {
    e.preventDefault();
    const brand = { enabled: $('#bm-on').checked, name: $('#bm-name').value.trim(), phone: $('#bm-phone').value.trim(), email: $('#bm-email').value.trim(), website: $('#bm-web').value.trim(), address: $('#bm-addr').value.trim(), logo };
    const err = await saveSettings({ brand });
    if (err) { toast(/relation|exist/.test(err.message) ? t('notes.setup') : err.message); return; }
    if (session) store.set('kg-brand-prompted-' + session.user.id, '1');
    toast(t('st.saved'));
    closeModal();
    window.dispatchEvent(new CustomEvent('gv:brand-updated'));
  };
}

let brandPromptChecked = false;
async function maybePromptBrand(s) {
  if (brandPromptChecked || !s || !s.user || !sb) return;
  if (/\/(settings|admin)\//.test(location.pathname)) return;
  const key = 'kg-brand-prompted-' + s.user.id;
  if (store.get(key) === '1') { brandPromptChecked = true; return; }
  brandPromptChecked = true;
  const st = await loadSettings();
  if (!st || st.error) return;
  store.set(key, '1');
  if (!(st.brand && st.brand.enabled) && !(modal && modal.innerHTML)) brandModal();
}

// ---------- Read aloud (Rashifal) ----------
// Browser speech synthesis on the web; the phone's text-to-speech engine in the app (Android WebView has none).
const SPEECH_LANG = { en: 'en-IN', hi: 'hi-IN', gu: 'gu-IN', ta: 'ta-IN', te: 'te-IN', kn: 'kn-IN' };
let speakRun = 0;
function speechChunks(text) {
  const parts = (String(text).replace(/\s+/g, ' ').match(/[^.!?।॥]+[.!?।॥]*/g) || []).map(x => x.trim()), out = [];
  for (const p of parts) { if (out.length && (out[out.length - 1] + ' ' + p).length < 220) out[out.length - 1] += ' ' + p; else out.push(p); }
  return out.filter(Boolean);
}
function voiceFor(lang) {
  const vs = ('speechSynthesis' in window && speechSynthesis.getVoices()) || [], l = lang.toLowerCase();
  return vs.find(v => v.lang.replace('_', '-').toLowerCase() === l) || vs.find(v => v.lang.toLowerCase().startsWith(l.slice(0, 2))) || null;
}
async function speak(text, onEnd) {
  stopSpeak();
  const run = ++speakRun, lang = SPEECH_LANG[LANG] || 'en-IN', done = () => { if (run === speakRun && onEnd) onEnd(); };
  if (APP && APP.speak) {
    const r = await APP.speak(text, lang).catch(() => ({ ok: false }));
    if (r && r.ok === false && run === speakRun) toast(t('lis.noVoice'));
    done(); return;
  }
  if (!('speechSynthesis' in window)) { toast(t('lis.noSupport')); done(); return; }
  if (!speechSynthesis.getVoices().length) await new Promise(r => { speechSynthesis.onvoiceschanged = r; setTimeout(r, 800); });
  let v = voiceFor(lang); if (v && !(v instanceof SpeechSynthesisVoice)) v = null;
  if (!v && LANG !== 'en') toast(t('lis.noVoice'));
  const chunks = speechChunks(text);
  chunks.forEach((c, i) => {
    const u = new SpeechSynthesisUtterance(c); u.lang = lang; try { if (v) u.voice = v; } catch (e) { } u.rate = 0.95;
    if (i === chunks.length - 1) u.onend = done;
    u.onerror = e => { if (e.error !== 'interrupted' && e.error !== 'canceled') done(); };
    speechSynthesis.speak(u);
  });
}
function stopSpeak() { speakRun++; if (APP && APP.stopSpeak) APP.stopSpeak(); if ('speechSynthesis' in window) speechSynthesis.cancel(); }
addEventListener('pagehide', () => stopSpeak());

// ---------- Reveal-on-scroll ----------
let io = null;
function observeReveals() {
  if (!('IntersectionObserver' in window)) return;
  if (io) io.disconnect();
  io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }), { rootMargin: '0px 0px 120px 0px' });
  $$('.reveal, .graha, .bhava').forEach(el => io.observe(el));
}

// Members-only placeholder card
function lockCard(featureKey, extra = '') {
  return `<div class="card lock-card reveal"><span class="lock">${ic('i-lock')}</span><div><b>${esc(t('members.f.' + featureKey))}</b><p>${esc(t('members.lockText'))}</p>${extra}</div><button class="btn-cta" type="button" data-auth="signup" data-feature="${featureKey}">${esc(t('members.cta'))}</button></div>`;
}

// Service worker for browser notifications
if (!APP && 'serviceWorker' in navigator && location.protocol !== 'file:') addEventListener('load', () => { navigator.serviceWorker.register('/sw.js').catch(() => { }); });

// ---------- Boot ----------
async function boot() {
  if (sb) {
    const { data } = await sb.auth.getSession();
    session = data.session;
    if (session && /type=(signup|magiclink|email)/.test(INITIAL_HASH)) setTimeout(() => toast(t('auth.confirmed')), 300);
    sb.auth.onAuthStateChange((event, s) => {
      const was = !!session; session = s;
      if (event === 'SIGNED_OUT' || !s) store.del('kg-saved-cache');
      renderAuthSlot(); fitHeader(); checkAdmin().then(() => { renderAuthSlot(); fitHeader(); });
      if (event === 'PASSWORD_RECOVERY') newPasswordModal();
      if (event === 'SIGNED_IN' && !was && s && s.user) { const isNew = Date.now() - new Date(s.user.created_at).getTime() < 3 * 60000; track(isNew ? 'signup' : 'login', { via: (s.user.app_metadata && s.user.app_metadata.provider) || 'email' }); }
      if (event === 'SIGNED_IN' && !was) { saveTrialChart(s); moveLocalHistory(s); if (modal.querySelector('#authform')) closeModal(); }
      authHooks.forEach(f => { try { f(event, s, was); } catch (e) { console.error(e); } });
    });
  }
  await checkAdmin();
  renderAuthSlot(); fitHeader();
  const linkErr = readAuthError();
  if (linkErr && sb) linkErrorModal(linkErr);
  readyHooks.forEach(f => { try { f(session); } catch (e) { console.error(e); } });
  if (!session && sb && !linkErr && !store.get('kg-signup-prompted') && !/\/(share|admin)\//.test(location.pathname) && !(modal && modal.innerHTML)) {
    store.set('kg-signup-prompted', '1');
    setTimeout(() => { if (!session && !(modal && modal.innerHTML)) authModal('signup'); }, 1200);
  }
  track('page_view', { title: document.title.split('|')[0].trim().slice(0, 90) });
  initChatbot();
  if (APP && APP.attach) APP.attach({ t, L, LANG, LOCALE, HOME, store, toast, sb, api, openChart, closeModal, authHooks, getSession: () => session, modalOpen: () => !!(modal && modal.innerHTML) });
}

function initChatbot() {
  if ((window.KG_CONFIG && window.KG_CONFIG.chatbot === false) || /\/(admin|share)\//.test(location.pathname)) return;
  const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
  const wrap = document.createElement('div');
  wrap.className = 'gv-chat no-print';
  wrap.innerHTML = `
    <button type="button" class="gv-chat-fab" id="gv-chat-fab" aria-expanded="false" aria-label="Ask Grahavani">
      <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2l2.2 6.8L21 11l-6.8 2.2L12 20l-2.2-6.8L3 11l6.8-2.2z" fill="currentColor"/></svg>
    </button>
    <section class="gv-chat-box" id="gv-chat-box" hidden aria-label="Grahavani Assistant">
      <span class="gv-handle" aria-hidden="true"></span>
      <header class="gv-chat-hd">
        <div class="gv-chat-brand">
          <span class="gv-chat-av"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2l2.2 6.8L21 11l-6.8 2.2L12 20l-2.2-6.8L3 11l6.8-2.2z" fill="currentColor"/></svg></span>
          <div><b>${esc(t('brand.name'))}</b><small id="gv-chat-sub">${LANG === 'hi' ? 'आपकी कुंडली के साथ' : 'Instant Chart & Panchang'}</small></div>
        </div>
        <div style="display:flex;gap:6px;align-items:center">
          <button type="button" class="gv-chat-x" id="gv-chat-clr" title="Clear chat" aria-label="Clear chat" style="background:#EEF0FA;color:var(--ink-2);font-size:14px">↺</button>
          <button type="button" class="gv-chat-x" id="gv-chat-x" aria-label="Close">×</button>
        </div>
      </header>
      <div class="gv-chat-dob" id="gv-chat-dob" hidden>
        <input type="date" id="gv-dob-d" aria-label="Birth Date">
        <input type="time" id="gv-dob-t" value="12:00" aria-label="Birth Time">
        <button type="button" class="btn-cta" id="gv-dob-save">Save</button>
      </div>
      <div class="gv-chat-msgs" id="gv-chat-msgs">
        <div class="gv-msg bot">
          <p class="gv-hi-txt">Ask any short or long question about <b>Marriage, Career, Dasha, Manglik, Sade Sati, Panchang</b> or <b>Dreams</b>.</p>
          <div class="gv-chips">
            <button type="button" data-q="Marriage & 7th house">Marriage</button>
            <button type="button" data-q="Career & Dasha">Career &amp; Dasha</button>
            <button type="button" data-q="Am I Manglik or in Sade Sati?">Manglik &amp; Sade Sati</button>
            <button type="button" data-q="Today Panchang & Rahu Kaal">Today's Rahu Kaal</button>
            <button type="button" data-q="Dream meaning snake">Dream: Snake</button>
          </div>
        </div>
      </div>
      <div class="gv-voice-ov" id="gv-voice-ov" hidden>
        <div class="gv-voice-ring"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 14a3 3 0 003-3V5a3 3 0 10-6 0v6a3 3 0 003 3zm5-3a5 5 0 01-10 0H5a7 7 0 006 6.92V21h2v-3.08A7 7 0 0019 11h-2z" fill="currentColor"/></svg></div>
        <small>Listening…</small>
        <p id="gv-voice-txt">Speak your question…</p>
        <div class="gv-voice-btns">
          <button type="button" class="gv-vlang on" data-vl="en-IN">English</button>
          <button type="button" class="gv-vlang" data-vl="hi-IN">हिन्दी</button>
          <button type="button" class="gv-vstop" id="gv-vstop">Stop</button>
        </div>
      </div>
      <form class="gv-chat-form" id="gv-chat-form">
        <button type="button" class="gv-plus" id="gv-chat-dob-btn" title="Set Birth Details" aria-label="Set Birth Details">+</button>
        <input type="text" id="gv-chat-in" placeholder="${LANG === 'hi' ? 'कुछ भी पूछें…' : 'Ask anything…'}" maxlength="600" autocomplete="off">
        ${SR ? '<button type="button" class="gv-mic" id="gv-mic" aria-label="Voice input"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 14a3 3 0 003-3V5a3 3 0 10-6 0v6a3 3 0 003 3zm5-3a5 5 0 01-10 0H5a7 7 0 006 6.92V21h2v-3.08A7 7 0 0019 11h-2z" fill="currentColor"/></svg></button>' : ''}
        <button type="submit" class="gv-send" aria-label="Send"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 19V5M6 11l6-6 6 6" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg></button>
      </form>
    </section>`;
  document.body.appendChild(wrap);

  const fab = $('#gv-chat-fab'), box = $('#gv-chat-box'), msgs = $('#gv-chat-msgs'), inp = $('#gv-chat-in'), dobBar = $('#gv-chat-dob');
  const HIST_KEY = 'gv-chat-hist', BIRTH_KEY = 'gv-chat-birth';
  const readHist = () => { try { return JSON.parse(sessionStorage.getItem(HIST_KEY) || '[]'); } catch (e) { return []; } };
  const saveHist = arr => { try { sessionStorage.setItem(HIST_KEY, JSON.stringify(arr.slice(-30))); } catch (e) {} };
  const readBirth = () => { try { return JSON.parse(sessionStorage.getItem(BIRTH_KEY) || 'null'); } catch (e) { return null; } };
  const saveBirth = b => { try { if (b) sessionStorage.setItem(BIRTH_KEY, JSON.stringify(b)); } catch (e) {} };
  const welcomeHtml = msgs.innerHTML;
  const toggle = o => { box.hidden = !o; fab.setAttribute('aria-expanded', String(o)); if (o) { msgs.scrollTop = msgs.scrollHeight; setTimeout(() => inp.focus(), 80); } };
  fab.addEventListener('click', () => toggle(box.hidden));
  $('#gv-chat-x').addEventListener('click', () => toggle(false));
  $('#gv-chat-clr').addEventListener('click', () => { try { sessionStorage.removeItem(HIST_KEY); } catch (e) {} msgs.innerHTML = welcomeHtml; });
  $('#gv-chat-dob-btn').addEventListener('click', () => { dobBar.hidden = !dobBar.hidden; });
  $('#gv-dob-save').addEventListener('click', () => {
    const dv = $('#gv-dob-d').value, tv = $('#gv-dob-t').value || '12:00';
    if (!dv) return;
    const [year, month, day] = dv.split('-').map(Number), [hour, minute] = tv.split(':').map(Number);
    saveBirth({ year, month, day, hour, minute, lat: 28.6139, lon: 77.209, tzMinutes: 330 });
    dobBar.hidden = true;
    toast('Birth details saved for chat');
  });

  if (SR) {
    let rec = null, vLang = LANG === 'hi' ? 'hi-IN' : 'en-IN';
    const ov = $('#gv-voice-ov'), vTxt = $('#gv-voice-txt');
    const stopVoice = () => { ov.hidden = true; if (rec) { try { rec.stop(); } catch (e) {} rec = null; } };
    $('#gv-mic').addEventListener('click', () => {
      ov.hidden = false; vTxt.textContent = 'Speak your question…';
      rec = new SR(); rec.lang = vLang; rec.interimResults = true;
      rec.onresult = ev => {
        const txt = [...ev.results].map(x => x[0].transcript).join(' ');
        vTxt.textContent = txt;
        if (ev.results[ev.results.length - 1].isFinal) { stopVoice(); sendQ(txt); }
      };
      rec.onerror = stopVoice; rec.onend = () => { ov.hidden = true; };
      rec.start();
    });
    $('#gv-vstop').addEventListener('click', stopVoice);
    ov.querySelectorAll('[data-vl]').forEach(b => b.addEventListener('click', () => {
      vLang = b.getAttribute('data-vl');
      ov.querySelectorAll('[data-vl]').forEach(x => x.classList.toggle('on', x === b));
    }));
  }

  function renderBento(b, ui) {
    if (!b) return '';
    const u = ui || {}, r = 18, c = 2 * Math.PI * r, dash = (c * (b.score / 100)).toFixed(1);
    return `<div class="gv-bento">
      <div class="gv-b-score"><svg viewBox="0 0 44 44"><circle cx="22" cy="22" r="${r}" fill="none" stroke="rgba(99,102,241,.2)" stroke-width="5"/><circle cx="22" cy="22" r="${r}" fill="none" stroke="#6366F1" stroke-width="5" stroke-linecap="round" stroke-dasharray="${dash} ${c.toFixed(1)}" transform="rotate(-90 22 22)"/></svg><div><small>${esc(u.todayScore || "Today's Score")}</small><b>${b.score} / 100</b></div></div>
      <div class="gv-b-grid">
        <div class="gv-bt peach"><small>${esc(u.lagna || 'Lagna')}</small><b>${esc(b.lagna)}</b></div>
        <div class="gv-bt mint"><small>${esc(u.moonSign || 'Moon Sign')}</small><b>${esc(b.moon)}</b></div>
        <div class="gv-bt gold"><small>${esc(u.dasha || 'Dasha')}</small><b>${esc(b.dasha)}</b></div>
        <div class="gv-bt rose"><small>${esc(u.rahuKaal || 'Rahu Kaal')}</small><b>${esc(b.rahu)}</b></div>
      </div>
    </div>`;
  }

  async function sendQ(text) {
    const q = String(text || '').trim();
    if (!q) return;
    const uDiv = document.createElement('div');
    uDiv.className = 'gv-msg user';
    uDiv.textContent = q;
    msgs.appendChild(uDiv);

    const bDiv = document.createElement('div');
    bDiv.className = 'gv-msg bot';
    bDiv.innerHTML = `<div class="gv-steps">
      <div class="gv-step done"><i>✓</i><span>Checking birth details</span></div>
      <div class="gv-step done"><i>✓</i><span>Computing planetary positions</span></div>
      <div class="gv-step spin-s"><i></i><span>Reading Dasha &amp; timings…</span></div>
    </div>`;
    msgs.appendChild(bDiv);
    msgs.scrollTop = msgs.scrollHeight;

    try {
      const t0 = performance.now();
      const last = store.get('kg-last');
      const sesBirth = readBirth() || (last && last.input ? last.input : null);
      const r = await api('/api/chat/', { method: 'POST', body: JSON.stringify({ q, lang: LANG, birth: sesBirth }) });
      const ui = r.ui || {};
      if (r.resolvedBirth) saveBirth(r.resolvedBirth);
      const ansTxt = (r.sections || []).map(s => `${s.title}: ${s.text}`).join(' | ').slice(0, 500);
      track('chat', { q: q.slice(0, 300), lang: r.lang || LANG, pageLang: LANG, ms: Math.round(performance.now() - t0), birth: r.resolvedBirth || sesBirth || undefined, chart: r.chartLabel || undefined, needBirth: r.needBirth || undefined, needSign: r.needSign || undefined, answer: ansTxt || undefined });
      if (r.needBirth || r.needSign) {
        let saved = [];
        if (session) { try { saved = await loadMyKundalis(); } catch (e) { saved = []; } }
        const savedHtml = saved && saved.length
          ? `<div class="gv-saved-pick"><b>${esc(ui.selectKundali || 'Select a Kundali for this question:')}</b><div class="gv-chips">${saved.slice(0, 8).map((row, idx) => `<button type="button" data-kidx="${idx}">${esc(row.birth.name || t('res.defaultName'))}${row.relation ? ' · ' + esc(t('rel.' + row.relation)) : ''}</button>`).join('')}</div></div>`
          : '';
        const signsHtml = r.needSign && r.signs
          ? `<div class="gv-saved-pick"><b>${esc(ui.selectRashi || 'Select your Rashi (Moon Sign):')}</b><div class="gv-chips">${r.signs.map(s => `<button type="button" data-rsign="${esc(s.en)}">${esc(s.label)}</button>`).join('')}</div></div>`
          : '';
        bDiv.innerHTML = `<div class="gv-sec">${savedHtml}${signsHtml}<b>${esc(savedHtml || signsHtml ? (ui.orEnterBirth || 'Or enter birth details') : (ui.enterBirth || 'Enter your birth details'))}</b><p>${esc(ui.fillBirth || 'Fill in DOB, time & city to answer')} <em>"${esc(q)}"</em>:</p>
          <form class="gv-inline-dob">
            <div class="gv-dob-row"><input type="date" name="d" required aria-label="Birth Date"><input type="time" name="t" value="12:00" required aria-label="Birth Time"></div>
            <div class="gv-dob-row"><input type="text" name="c" placeholder="${esc(ui.cityPlaceholder || 'City (e.g. Delhi, Mumbai)')}" value="Delhi" aria-label="Birth City"><button type="submit" class="btn-cta">${esc(ui.getAnswer || 'Get Answer →')}</button></div>
          </form></div>`;
        if (r.needSign && r.signs) {
          bDiv.querySelectorAll('[data-rsign]').forEach(btn => btn.addEventListener('click', () => {
            sendQ(`${btn.getAttribute('data-rsign')} — ${q}`);
          }));
        }
        if (saved && saved.length) {
          bDiv.querySelectorAll('[data-kidx]').forEach(btn => btn.addEventListener('click', () => {
            const row = saved[+btn.getAttribute('data-kidx')];
            if (!row || !row.birth) return;
            const b = row.birth;
            saveBirth({ year: b.year, month: b.month, day: b.day, hour: b.hour, minute: b.minute, lat: b.lat, lon: b.lon, tzMinutes: b.tzMinutes || 330 });
            sendQ(q);
          }));
        }
        bDiv.querySelector('.gv-inline-dob').addEventListener('submit', ev => {
          ev.preventDefault();
          const f = ev.target, dv = f.d.value, tv = f.t.value || '12:00', cv = (f.c.value || 'Delhi').trim();
          if (!dv) return;
          const [year, month, day] = dv.split('-').map(Number), [hour, minute] = tv.split(':').map(Number);
          saveBirth({ year, month, day, hour, minute, lat: 28.6139, lon: 77.209, tzMinutes: 330 });
          sendQ(`${String(day).padStart(2, '0')}-${String(month).padStart(2, '0')}-${year} ${tv} ${cv} — ${q}`);
        });
      } else {
        const openLbl = ui.openTool || 'Open full tool →';
        const cards = (r.sections || []).map(s => `<div class="gv-sec"><b>${esc(s.title)}</b><p>${esc(s.text).replace(/\*\*(.+?)\*\*/g, '<b>$1</b>').replace(/\n/g, '<br>')}</p>${s.link ? `<a class="gv-link" href="${esc(s.link)}">${esc(openLbl)}</a>` : ''}</div>`).join('');
        const chipList = (ui.chips && ui.chips.length) ? ui.chips : [['Mulank 8', 'Mulank 8'], ['Kal ka rashifal', 'Kal ka Rashifal'], ['Today Shubh Muhurat & Choghadiya', 'Muhurat'], ['Upcoming Ekadashi & Festivals', 'Festivals'], ['Marriage & 7th house', 'Marriage'], ['Dream meaning snake', 'Dreams']];
        const topicChips = r.needTopic ? `<div class="gv-chips">${chipList.map(([cq, cl]) => `<button type="button" data-q="${esc(cq)}">${esc(cl)}</button>`).join('')}</div>` : '';
        bDiv.innerHTML = `${renderBento(r.bento, ui)}${cards}${topicChips}`;
        const hist = readHist();
        hist.push({ q, bento: r.bento || null, sections: r.sections || [], ui: r.ui || null });
        saveHist(hist);
      }
    } catch (e) {
      bDiv.innerHTML = `<p class="err">${esc(e.message || 'Could not answer right now.')}</p>`;
    }
    msgs.scrollTop = msgs.scrollHeight;
  }

  readHist().forEach(item => {
    const uDiv = document.createElement('div');
    uDiv.className = 'gv-msg user';
    uDiv.textContent = item.q;
    msgs.appendChild(uDiv);
    const bDiv = document.createElement('div');
    bDiv.className = 'gv-msg bot';
    const openLbl = (item.ui && item.ui.openTool) || 'Open full tool →';
    const cards = (item.sections || []).map(s => `<div class="gv-sec"><b>${esc(s.title)}</b><p>${esc(s.text).replace(/\*\*(.+?)\*\*/g, '<b>$1</b>').replace(/\n/g, '<br>')}</p>${s.link ? `<a class="gv-link" href="${esc(s.link)}">${esc(openLbl)}</a>` : ''}</div>`).join('');
    bDiv.innerHTML = `${renderBento(item.bento, item.ui)}${cards}`;
    msgs.appendChild(bDiv);
  });

  $('#gv-chat-form').addEventListener('submit', e => { e.preventDefault(); const v = inp.value; inp.value = ''; sendQ(v); });
  msgs.addEventListener('click', e => { const ch = e.target.closest('[data-q]'); if (ch) sendQ(ch.getAttribute('data-q')); });
}
