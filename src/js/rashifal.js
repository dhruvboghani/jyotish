/* Daily Rashifal page: transits for today / tomorrow / a chosen date, read from each Moon sign. */
const myMoon = store.get('kg-moon');
const rDate = $('#r-date');
const tdy = todayIn(330);
const dayStr = n => { const x = new Date(Date.UTC(tdy.y, tdy.m - 1, tdy.d + n)); return isoDay(x.getUTCFullYear(), x.getUTCMonth() + 1, x.getUTCDate()); };
rDate.value = dayStr(0);
$$('#r-tabs button').forEach(b => b.addEventListener('click', () => { $$('#r-tabs button').forEach(x => x.setAttribute('aria-pressed', String(x === b))); rDate.value = dayStr(+b.dataset.n); loadR(); }));
rDate.addEventListener('change', () => { $$('#r-tabs button').forEach(x => x.setAttribute('aria-pressed', 'false')); loadR(); });
let seqR = 0, lastR = null, playing = null;
// Spoken text for one sign: name, the Moon's message, the four areas, and what supports or needs care
function spokenSign(data, sign) {
  const s = data.signs.find(x => x.sign === sign); if (!s) return '';
  const good = s.items.filter(i => i.good), bad = s.items.filter(i => !i.good && i.planet !== 'Moon');
  return [t('lis.intro', { r: { r: sign }, d: $('#r-when').textContent }), t('rf.moon.' + (s.moonHouse - 1)), s.chandrashtama ? t('rf.chandrashtama') : '',
    t('lis.areas', { c: s.area.career, m: s.area.money, l: s.area.love, h: s.area.health, n: s.stars }),
    good.length ? t('lis.support', { x: joinList(good.map(i => gn(i.planet))) }) : '', bad.length ? t('lis.caution', { x: joinList(bad.map(i => gn(i.planet))) }) : ''
  ].filter(Boolean).map(x => /[.!?।]$/.test(x) ? x : x + '.').join(' ');
}
function setPlaying(btn) {
  $$('[data-listen]').forEach(b => { const on = b === btn; b.classList.toggle('on', on); b.querySelector('span').textContent = t(on ? 'lis.stop' : 'lis.listen'); b.querySelector('use').setAttribute('href', on ? '#i-stop' : '#i-speaker'); });
  playing = btn;
}
document.addEventListener('click', e => {
  const b = e.target.closest('[data-listen]'); if (!b || !lastR) return;
  if (playing === b) { stopSpeak(); setPlaying(null); return; }
  const sign = b.dataset.listen === 'mine' ? (myMoon && myMoon.sign) : +b.dataset.listen;
  setPlaying(b);
  speak(spokenSign(lastR, sign), () => { if (playing === b) setPlaying(null); });
});
if (myMoon && myMoon.sign != null) { const hb = $('#r-when'); if (hb) hb.insertAdjacentHTML('afterend', `<button type="button" class="btn-line listen-mine no-print" data-listen="mine">${ic('i-speaker')}<span>${esc(t('lis.listen'))}</span> · ${esc(rn(myMoon.sign))}</button>`); }
document.addEventListener('click', e => {
  const b = e.target.closest('[data-card]'); if (!b || !lastR) return;
  if (b.dataset.card === 'all') shareRashifalAll(lastR); else shareRashifalCard(lastR, +b.dataset.card);
});
const stars = n => `<span class="stars" aria-label="${n}/5">${'★'.repeat(n)}<i>${'★'.repeat(5 - n)}</i></span>`;
const ord = h => t('rf.house', { h });
const R_SLUGS = ['mesha', 'vrishabha', 'mithuna', 'karka', 'simha', 'kanya', 'tula', 'vrishchika', 'dhanu', 'makara', 'kumbha', 'meena'];
async function loadR() {
  stopSpeak(); if (playing) setPlaying(null);
  const my = ++seqR, box = $('#rbox');
  box.innerHTML = '<div class="card" style="padding:40px;text-align:center"><span class="spin"></span></div>';
  try {
    const data = await api('/api/rashifal/?date=' + rDate.value);
    if (my !== seqR) return;
    const [y, m, d] = data.date.split('-').map(Number);
    $('#r-when').textContent = longDateFmt.format(new Date(Date.UTC(y, m - 1, d)));
    const pos = ORDER.map(p => `<span class="tag">${g(p, 'gimg sm')}${esc(ga(p))} ${esc(rn(data.positions[p].sign))}${data.positions[p].retro && p !== 'Rahu' && p !== 'Ketu' ? ' R' : ''}</span>`).join('');
    let signs = data.signs.slice();
    if (myMoon && myMoon.sign != null) signs = [signs[myMoon.sign], ...signs.filter(s => s.sign !== myMoon.sign)];
    box.innerHTML = `<div class="card r-share no-print reveal"><div><b>${esc(t('sc.allH'))}</b><p class="muted small">${esc(t('sc.allLede'))}</p></div><button type="button" class="btn-cta" data-card="all">${ic('i-whatsapp')}${esc(t('sc.allBtn'))}</button></div><div class="card r-pos reveal"><b>${esc(t('rf.positions'))}</b><div class="meta">${pos}</div></div><div class="rgrid">${signs.map(s => {
      const good = s.items.filter(i => i.good), bad = s.items.filter(i => !i.good && i.planet !== 'Moon');
      const mine = myMoon && myMoon.sign === s.sign;
      const rSlug = R_SLUGS[s.sign], rUrl = `${HOME}rashifal/${rSlug}/`, yr = tdy.y;
      return `<article class="card rcard reveal${mine ? ' mine' : ''}${s.chandrashtama ? ' warn' : ''}" id="rs${s.sign}"><div class="rh">${rg(s.sign, 'rg big')}<div><h3><a href="${rUrl}" style="color:inherit;text-decoration:none">${esc(rn(s.sign))}</a></h3><small>${esc(t('res.lord', { g: { g: SIGN_LORD[s.sign] } }))}</small></div>${stars(s.stars)}</div>
        <div class="r-acts no-print"><button type="button" class="listen" data-listen="${s.sign}" aria-label="${esc(t('lis.listen'))} · ${esc(rn(s.sign))}">${ic('i-speaker')}<span>${esc(t('lis.listen'))}</span></button><button type="button" class="listen r-card" data-card="${s.sign}" aria-label="${esc(t('sc.button'))} · ${esc(rn(s.sign))}">${ic('i-whatsapp')}<span>${esc(t('sc.button'))}</span></button></div>
        ${mine ? `<span class="tag gold">${esc(t('rf.yours', { n: myMoon.name || t('res.defaultName') }))}</span>` : ''}
        <p class="rmoon">${esc(t('rf.moon.' + (s.moonHouse - 1)))}</p>
        ${s.chandrashtama ? `<p class="tag bad">${esc(t('rf.chandrashtama'))}</p>` : ''}
        <dl class="areas">${['career', 'money', 'love', 'health'].map(a => `<div><dt>${esc(t('rf.area.' + a))}</dt><dd>${stars(s.area[a])}</dd></div>`).join('')}</dl>
        <p class="rsupport">${good.length ? `<b class="good">${esc(t('rf.support'))}</b> ${esc(joinList(good.map(i => gn(i.planet) + ' (' + ord(i.house) + ')')))}` : ''}${bad.length ? `<br><b class="bad">${esc(t('rf.caution'))}</b> ${esc(joinList(bad.map(i => gn(i.planet) + ' (' + ord(i.house) + ')')))}` : ''}</p>
        <div class="meta no-print" style="margin-top:10px;padding-top:10px;border-top:1px solid var(--line,#eee6d8)"><a class="tag gold" href="${rUrl}">Daily</a><a class="tag" href="${rUrl}weekly/">Weekly</a><a class="tag" href="${rUrl}monthly/">Monthly</a><a class="tag" href="${rUrl}${yr}/">${yr}</a><a class="tag" href="${rUrl}${yr + 1}/">${yr + 1}</a></div></article>`;
    }).join('')}</div><p class="muted small">${esc(t('rf.note'))}</p>`;
    lastR = data;
    observeReveals();
  } catch (e) { box.innerHTML = `<p class="err">${esc(t('err.server'))}</p>`; }
}
loadR();
