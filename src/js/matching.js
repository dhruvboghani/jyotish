/* Kundali Milan (Ashtakoot) page — guna score for everyone; Porutham and the full report after login. */
const people = {};
['b', 'g'].forEach(p => {
  people[p] = placePicker({ input: p + '-place', suggest: p + '-suggest', meta: p + '-meta', lat: p + '-lat', lon: p + '-lon', off: p + '-off', date: p + '-date', time: p + '-time', err: 'm-err', online: p + '-online' });
});
let myRows = [];
async function fillPickers() {
  const sels = $$('.pick-saved');
  if (!session) { sels.forEach(s => { s.innerHTML = ''; s.hidden = true; }); return; }
  myRows = await loadMyKundalis();
  sels.forEach(s => {
    s.hidden = !myRows.length;
    s.innerHTML = `<option value="">${esc(t('mt.pick'))}</option>` + myRows.map((r, i) => `<option value="${i}">${esc(r.birth.name || t('res.defaultName'))}${r.relation ? ' · ' + esc(t('rel.' + r.relation)) : ''} · ${esc(birthLine(r.birth))}</option>`).join('');
  });
  if (myRows.length && !$('#b-date').value) {
    const selfIdx = myRows.findIndex(r => r.relation === 'self');
    const idx = selfIdx >= 0 ? selfIdx : 0;
    const bSel = sels.find(s => s.dataset.p === 'b');
    if (bSel) bSel.value = String(idx);
    fillPerson('b', myRows[idx].birth);
  }
}
function fillPerson(p, b) {
  $('#' + p + '-name').value = b.name || '';
  $('#' + p + '-date').value = isoDay(b.year, b.month, b.day);
  $('#' + p + '-time').value = `${pad(b.hour)}:${pad(b.minute)}`;
  $('#' + p + '-lat').value = b.lat; $('#' + p + '-lon').value = b.lon; $('#' + p + '-off').value = offStr(b.tzMinutes);
  people[p].set(null, b.placeLabel || ''); people[p].offAuto = false;
  people[p].chosen === null && ($('#' + p + '-meta').innerHTML = `<b>✓</b> ${latStr(b.lat)}, ${lonStr(b.lon)} · UTC${offStr(b.tzMinutes)}`);
}
$$('.pick-saved').forEach(s => s.addEventListener('change', () => { if (s.value !== '') fillPerson(s.dataset.p, myRows[+s.value].birth); }));

function readPerson(p) {
  const date = $('#' + p + '-date').value, time = $('#' + p + '-time').value;
  if (!date) return t('err.date'); if (!time) return t('err.time');
  people[p].pickFirst();
  const lat = parseFloat($('#' + p + '-lat').value), lon = parseFloat($('#' + p + '-lon').value);
  if (!isFinite(lat) || !isFinite(lon)) return t('err.place');
  people[p].autoOffset();
  const off = parseOff($('#' + p + '-off').value); if (off === null) return t('err.offset');
  const [year, month, day] = date.split('-').map(Number), [hour, minute] = time.split(':').map(Number);
  const ch = people[p].chosen;
  return { name: $('#' + p + '-name').value.trim(), year, month, day, hour, minute, lat, lon, tzMinutes: off, placeLabel: ch ? `${ch.name}, ${ch.region}` : ($('#' + p + '-place').value.trim() || latStr(lat) + ', ' + lonStr(lon)) };
}

$('#mform').addEventListener('submit', async e => {
  e.preventDefault();
  const er = $('#m-err'); er.textContent = '';
  const boy = readPerson('b'); if (typeof boy === 'string') { er.textContent = t('mt.boy') + ': ' + boy; return; }
  const girl = readPerson('g'); if (typeof girl === 'string') { er.textContent = t('mt.girl') + ': ' + girl; return; }
  store.set('kg-match', { boy, girl });
  const btn = $('#m-go'), label = btn.textContent;
  btn.setAttribute('aria-busy', 'true'); btn.innerHTML = `<span class="spin"></span>${esc(t('form.working'))}`;
  try { renderMatch(await api('/api/match/', { method: 'POST', body: JSON.stringify({ boy, girl }) })); setTimeout(() => $('#mres').scrollIntoView({ behavior: 'smooth' }), 80); }
  catch (err) { er.textContent = err.status === 401 ? t('members.lockText') : err.data && err.data.error ? err.data.error : t('err.server'); if (err.status === 401) requireLogin('matching'); }
  finally { btn.removeAttribute('aria-busy'); btn.textContent = label; }
});

const V = v => L.names.val[v] || v;
function kVal(k, side) {
  const v = k[side];
  if (k.id === 'tara') return L.names.tara[((v % 9) || 9) - 1];
  if (k.id === 'maitri') return gn(v);
  if (k.id === 'bhakoot') return rn(v);
  return V(v);
}
const TABS = (['ta', 'te', 'kn'].includes(LANG) ? ['porutham', 'ashtakoot', 'report'] : ['ashtakoot', 'porutham', 'report']).concat('month');
const RAJJU_N = ['pada', 'kati', 'nabhi', 'kanta', 'siro'];
function poruthamHtml(p) {
  const val = x => x.id === 'gana' ? `${V(x.boy)} / ${V(x.girl)}` : x.id === 'rasiAdhipati' ? `${gn(x.boy)} / ${gn(x.girl)}` : x.id === 'rajju' ? `${t('pr.rajjuN.' + RAJJU_N[x.boy])} / ${t('pr.rajjuN.' + RAJJU_N[x.girl])}` : x.n != null ? t('pr.count', { n: x.n }) : '';
  const tone = st => st === 'good' ? 'good' : st === 'mid' ? 'warn' : 'bad';
  return `<div class="card pr-sum reveal ${p.mustPass ? '' : 'bad'}"><div class="gnum"><b>${p.good}</b><span>/ 10</span></div><div><h3>${esc(t('mt.v.' + p.verdict))}</h3><p>${esc(t(p.mustPass ? 'pr.passNote' : 'pr.failNote'))}</p></div></div>
    <div class="koota-grid">${p.list.map(x => `<article class="card koota reveal ${tone(x.status)}"><div class="kh"><h3>${esc(t('pr.' + x.id + '.name'))}<small>${esc(t('pr.' + x.id + '.area'))}</small></h3><span class="tag ${tone(x.status)}">${esc(t('pr.st.' + x.status))}</span></div>${val(x) ? `<p class="kv"><span>${esc(t('mt.boy'))} / ${esc(t('mt.girl'))}: <b>${esc(val(x))}</b></span></p>` : ''}<p class="rule">${esc(t('pr.' + x.id + '.rule'))}</p>${['rajju', 'vedha'].includes(x.id) ? `<p class="tag gold">${esc(t('pr.must'))}</p>` : ''}</article>`).join('')}</div>`;
}
function reportHtml(rep, r) {
  const fl = list => `<ul class="factor-list">${list.map(x => `<li class="${x.tone}">${x.tone === 'good' ? ic('i-check') : x.tone === 'bad' ? ic('i-alert') : ic('i-info')}<span>${esc(msg(x.msg))}</span></li>`).join('')}</ul>`;
  const side = (who, d, p) => `<div class="card cp-side reveal"><div class="area-head"><div class="area-score ${d.score >= 66 ? 'strong' : d.score >= 45 ? 'moderate' : 'care'}"><b>${d.score}</b><span>/100</span></div><div><span class="eyebrow">${esc(t('mt.' + who))}</span><h3>${esc(p.name || t('res.defaultName'))}</h3><p class="muted small">${esc(t('cp.sideNote'))}</p></div></div>${fl(d.factors)}</div>`;
  return `<div class="card cp-sum reveal"><div class="area-head"><div class="area-score ${rep.band}"><b>${rep.score}</b><span>/100</span></div><div><h3>${esc(t('cp.title'))}</h3><p><span class="tag ${rep.band === 'strong' ? 'good' : rep.band === 'care' ? 'bad' : 'warn'}">${esc(t('la.band.' + rep.band))}</span> ${esc(t('cp.band.' + rep.band))}</p></div></div><h4>${esc(t('cp.cross'))}</h4>${fl(rep.cross)}</div>
    <div class="cp-grid">${side('boy', rep.boy, r.boy)}${side('girl', rep.girl, r.girl)}</div>`;
}
let lastBasic = false, matchMode = 'marriage', lastMatchRes = null;
$$('#m-mode button').forEach(b => b.addEventListener('click', () => {
  matchMode = b.dataset.mmode || 'marriage';
  $$('#m-mode button').forEach(x => x.setAttribute('aria-pressed', String(x === b)));
  if (lastMatchRes) renderMatch(lastMatchRes);
}));
function synastryBanner(r) {
  if (matchMode === 'marriage') return '';
  const mDist = (r.girl.moonSign - r.boy.moonSign + 12) % 12 + 1;
  const maitri = (r.kootas.find(k => k.id === 'maitri') || {}).score || 0;
  const isBiz = matchMode === 'business';
  const title = isBiz ? 'Business Partner Synastry' : 'Family / Parent–Child Synastry';
  const goodM = [1, 3, 4, 5, 7, 9, 10, 11].includes(mDist);
  const note = isBiz
    ? (maitri >= 4 ? 'Strong Graha Maitri supports shared strategy and decision-making.' : 'Different thinking styles — define clear roles and written agreements.')
    : (goodM ? 'Supportive Moon-sign harmony encourages mutual understanding and warmth.' : 'Different emotional rhythms — patience and clear communication help.');
  return `<div class="card reveal" style="margin-bottom:14px"><span class="eyebrow">${esc(title)}</span><h3>${esc(r.boy.name || t('res.defaultName'))} &amp; ${esc(r.girl.name || t('res.defaultName'))}</h3><p class="muted">${esc(note)}</p><div style="display:flex;flex-wrap:wrap;gap:8px;margin-top:8px"><span class="tag ${maitri >= 4 ? 'good' : 'gold'}">Graha Maitri: ${maitri}/5</span><span class="tag ${goodM ? 'good' : 'warn'}">Moon Harmony: ${mDist}/12</span></div></div>`;
}
function renderMatch(r) {
  lastBasic = !!r.basic; lastMatchRes = r;
  const pct = r.total / r.max, circ = 2 * Math.PI * 52;
  const tone = r.verdict === 'excellent' || r.verdict === 'good' ? 'good' : r.verdict === 'average' ? 'warn' : 'bad';
  const person = (p, who) => `<div class="mperson"><span class="eyebrow">${esc(t('mt.' + who))}</span><b>${esc(p.name || t('res.defaultName'))}</b><span>${esc(t('res.rashiShort', { r: { r: p.moonSign } }))} · ${esc(nk(p.nak))} ${p.pada}</span><span>${esc(t('res.lagnaShort', { r: { r: p.lagna } }))}</span></div>`;
  const rows = r.kootas.map(k => {
    const kt = k.score === k.max ? 'good' : k.score === 0 ? 'bad' : 'warn';
    return `<article class="card koota reveal ${kt}"><div class="kh"><h3>${esc(t('kt.' + k.id + '.name'))}<small>${esc(t('kt.' + k.id + '.area'))}</small></h3><span class="kscore"><b>${k.score}</b>/${k.max}</span></div>
      <div class="meter"><i class="${kt === 'warn' ? 'mixed' : kt}" style="width:${k.score / k.max * 100}%"></i></div>
      <p class="kv"><span>${esc(t('mt.boy'))}: <b>${esc(kVal(k, 'boy'))}</b></span><span>${esc(t('mt.girl'))}: <b>${esc(kVal(k, 'girl'))}</b></span>${k.distance ? `<span>${esc(t('kt.distance', { a: k.distance[0], b: k.distance[1] }))}</span>` : ''}</p>
      <p class="rule">${esc(t('kt.' + k.id + '.rule'))}</p>${k.cancelled ? `<p class="tag good">${esc(t('kt.cancelled'))}</p>` : ''}</article>`;
  }).join('');
  const mg = r.manglik, md = d => d ? [d.lagna && t('mt.fromLagna', { h: d.houseL }), d.moon && t('mt.fromMoon', { h: d.houseM }), d.venus && t('mt.fromVenus', { h: d.houseV })].filter(Boolean).join(', ') : '';
  $('#mres').innerHTML = `
    ${synastryBanner(r)}
    <div class="card mscore reveal"><div class="gauge"><svg viewBox="0 0 120 120" role="img" aria-label="${r.total}/36"><circle class="bg" cx="60" cy="60" r="52"/><circle class="fg ${tone}" id="mfg" cx="60" cy="60" r="52" stroke-dasharray="${circ}" stroke-dashoffset="${circ}"/></svg><div class="gnum"><b>${r.total}</b><span>/ 36</span></div></div>
      <div><span class="eyebrow">${esc(t('mt.result'))}</span><h2 class="${tone}">${esc(t('mt.v.' + r.verdict))}</h2><p>${esc(t('mt.vt.' + r.verdict))}</p><div class="mpair">${person(r.boy, 'boy')}<span class="heart">${ic('i-heart')}</span>${person(r.girl, 'girl')}</div></div></div>
    <div class="card manglik reveal ${mg.status === 'one' ? 'warn' : 'good'}"><h3>${esc(t('mt.manglik'))}</h3><p><b>${esc(t('mt.boy'))}:</b> ${esc(mg.boy ? t('mt.isManglik') + ' (' + md(mg.boyDetail) + ')' : t('mt.notManglik'))}</p><p><b>${esc(t('mt.girl'))}:</b> ${esc(mg.girl ? t('mt.isManglik') + ' (' + md(mg.girlDetail) + ')' : t('mt.notManglik'))}</p><p class="muted">${esc(t('mt.m.' + mg.status))}</p></div>
    <div class="seg mt-tabs no-print" role="tablist">${TABS.map((k, i) => `<button type="button" data-tab="${k}" aria-pressed="${i === 0}">${esc(t('mt.tab.' + k))}</button>`).join('')}</div>
    <div class="mt-pane" data-pane="ashtakoot"><h3 class="sub-h">${esc(t('mt.kootas'))}</h3><div class="koota-grid">${rows}</div></div>
    <div class="mt-pane" data-pane="porutham">${r.basic ? lockCard('matching') : poruthamHtml(r.porutham)}</div>
    <div class="mt-pane" data-pane="report">${r.basic ? lockCard('matching') : reportHtml(r.report, r)}</div>
    <div class="mt-pane" data-pane="month">${r.month ? monthHtml(r.month, r) : lockCard('couple')}</div>
    <p class="muted small">${esc(t('mt.disclaimer'))}</p>`;
  const show = k => { $$('.mt-tabs button').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.tab === k))); $$('.mt-pane').forEach(p => { p.hidden = p.dataset.pane !== k; }); };
  $$('.mt-tabs button').forEach(b => b.addEventListener('click', () => show(b.dataset.tab)));
  show(TABS[0]);
  requestAnimationFrame(() => { const fg = $('#mfg'); if (fg) fg.style.strokeDashoffset = circ * (1 - pct); });
  observeReveals();
}

const lastMatch = store.get('kg-match');
if (lastMatch) { fillPerson('b', lastMatch.boy); fillPerson('g', lastMatch.girl); }
readyHooks.push(s => { fillPickers(); $('#m-lock').hidden = !!s; });
authHooks.push((ev, s) => { fillPickers(); $('#m-lock').hidden = !!s; if (s && lastBasic && ev === 'SIGNED_IN') $('#mform').requestSubmit(); });

// ---------- Best match among saved profiles ----------
async function fillRank() {
  const sel = $('#mr-who'); if (!sel) return;
  if (!session) { $('#mrank').hidden = true; return; }
  const rows = myRows.length ? myRows : await loadMyKundalis();
  $('#mrank').hidden = rows.length < 2;
  sel.innerHTML = rows.map((r, i) => `<option value="${i}">${esc(r.birth.name || t('res.defaultName'))}${r.relation ? ' · ' + esc(t('rel.' + r.relation)) : ''}</option>`).join('');
}
$('#mr-go').addEventListener('click', async () => {
  if (!requireLogin('matching')) return;
  const rows = myRows.length ? myRows : await loadMyKundalis(), i = +$('#mr-who').value, me = rows[i]; if (!me) return;
  const box = $('#mr-res'); box.innerHTML = '<div style="padding:20px;text-align:center"><span class="spin"></span></div>';
  try {
    const r = await api('/api/match/', { method: 'POST', body: JSON.stringify({ rank: { birth: me.birth, as: $('#mr-as').value }, candidates: rows.filter((_, j) => j !== i).map(x => ({ ...x.birth, id: x.id })) }) });
    box.innerHTML = `<ol class="mr-list">${r.ranked.map((x, k) => `<li class="${k === 0 ? 'best' : ''}"><span class="mr-n">${k + 1}</span><b>${esc(x.name || t('res.defaultName'))}</b>
      <span class="mr-g"><b class="num">${x.effective}</b>/36${x.effective !== x.total ? ` <small>(${esc(t('mr.raw', { n: x.total }))})</small>` : ''}</span>
      <span class="tag ${x.porutham.mustPass ? 'good' : 'bad'}">${esc(t('mr.porutham', { n: x.porutham.good }))}</span>
      <span class="tag ${x.manglik === 'one' ? 'warn' : ''}">${esc(t('mr.manglik.' + x.manglik))}</span>
      <span class="tag ${x.band === 'strong' ? 'good' : x.band === 'care' ? 'bad' : 'warn'}">${esc(t('mr.compat', { n: x.compat }))}</span></li>`).join('')}</ol><p class="muted small">${esc(t('mr.note'))}</p>`;
  } catch (e) { box.innerHTML = `<p class="err">${esc(t('err.server'))}</p>`; }
});
readyHooks.push(() => { fillPickers(); fillRank(); });
authHooks.push(() => { fillPickers(); fillRank(); });

// ---------- Couple's month ahead (members) ----------
function monthHtml(M, r) {
  const names = [r.boy.name || t('mt.boy'), r.girl.name || t('mt.girl')];
  const df = new Intl.DateTimeFormat(LOCALE, { weekday: 'short', day: 'numeric', month: 'short' }), dd = new Intl.DateTimeFormat(LOCALE, { day: 'numeric' });
  const cell = d => `<li class="cm-${d.tone}" title="${esc(df.format(new Date(d.ms)))} · ${esc(t('cm.tone.' + d.tone))}"><b>${esc(dd.format(new Date(d.ms)))}</b><small>${esc(nk(d.nak))}</small></li>`;
  const line = d => `<li><b>${esc(df.format(new Date(d.ms)))}</b> <span class="muted small">${esc(nk(d.nak))}</span></li>`;
  const tr = (x, p) => `<span class="tag ${x.good ? 'good' : 'bad'}">${esc(t('cm.transit', { g: { g: p }, h: x.h }))}</span>`;
  const person = (x, i) => `<div class="card cm-person"><b>${esc(names[i])}</b><p class="small">${x.md ? `${g(x.md, 'gimg sm')} ${esc(t('nd.dashaLine', { md: { g: x.md }, ad: { g: x.ad } }))}` : ''}</p>${x.next ? `<p class="small muted">${esc(t('cm.next', { g: { g: x.next.lord }, d: df.format(new Date(x.next.start)) }))}</p>` : ''}<div class="cm-tr">${tr(x.jup, 'Jupiter')}${tr(x.sat, 'Saturn')}${tr(x.ven, 'Venus')}</div></div>`;
  return `<div class="card cm-sum reveal"><h3>${ic('i-cal')}${esc(t('cm.title'))}</h3><p>${esc(t('cm.sum', { a: M.both, b: M.tense }))}</p>
      <div class="cm-legend"><span class="cm-both">${esc(t('cm.tone.both'))}</span><span class="cm-ok">${esc(t('cm.tone.ok'))}</span><span class="cm-one">${esc(t('cm.tone.one'))}</span><span class="cm-tense">${esc(t('cm.tone.tense'))}</span></div>
      <ol class="cm-cal">${M.days.map(cell).join('')}</ol></div>
    <div class="cm-cols"><div class="card cm-list reveal"><h4>${esc(t('cm.bestH'))}</h4><ul>${M.days.filter(d => d.tone === 'both').slice(0, 8).map(line).join('') || `<li class="muted">${esc(t('cm.noneBest'))}</li>`}</ul></div>
      <div class="card cm-list reveal"><h4>${esc(t('cm.tenseH'))}</h4><ul>${M.days.filter(d => d.tone === 'tense').slice(0, 8).map(line).join('') || `<li class="muted">${esc(t('cm.noneTense'))}</li>`}</ul></div></div>
    <h3 class="sub-h">${esc(t('cm.eachH'))}</h3><div class="cm-cols">${M.info.map(person).join('')}</div>
    <p class="muted small">${esc(t('cm.note'))}</p>`;
}
