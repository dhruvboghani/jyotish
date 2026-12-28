/* Business / shop Kundali: a chart for the opening or registration moment, read for the business.
   Houses: 1 the business itself, 2 cash and stock, 7 customers and partners, 10 reputation and growth, 11 profit, 6 competition and loans.
   Plus the business name number (Chaldean) against the opening date, good and careful dasha periods, and the next 12 months by transit. */
const bzCity = cityPicker(() => { });
const BZ_LORD = ['Mars', 'Venus', 'Mercury', 'Moon', 'Sun', 'Mercury', 'Venus', 'Mars', 'Jupiter', 'Saturn', 'Saturn', 'Jupiter'];
const BZ_BEN = ['Jupiter', 'Venus', 'Mercury', 'Moon'], BZ_MAL = ['Saturn', 'Mars', 'Rahu', 'Ketu', 'Sun'];
const BZ_AREAS = [['self', 1], ['cash', 2], ['customers', 7], ['growth', 10], ['profit', 11], ['rivals', 6]];
// Editable rules table mapping business categories to primary planets & houses
const BZ_CAT_MAP = {
  tech: { label: 'Tech / IT / Software', planets: ['Mercury', 'Rahu', 'Saturn'], houses: [10, 11, 3] },
  trade: { label: 'Retail / Trading / E-commerce', planets: ['Mercury', 'Venus'], houses: [7, 2, 11] },
  finance: { label: 'Finance / Accounting / FinTech', planets: ['Jupiter', 'Mercury', 'Venus'], houses: [2, 11, 5] },
  food: { label: 'Food / Hospitality / Restaurant', planets: ['Moon', 'Venus', 'Jupiter'], houses: [2, 4, 7] },
  realestate: { label: 'Real Estate / Construction', planets: ['Mars', 'Saturn'], houses: [4, 10, 11] },
  health: { label: 'Healthcare / Wellness', planets: ['Sun', 'Jupiter', 'Moon'], houses: [6, 1, 12] },
  education: { label: 'Education / Coaching / Astrology', planets: ['Jupiter', 'Mercury'], houses: [5, 9, 2] },
  media: { label: 'Media / Creative / Design', planets: ['Venus', 'Mercury', 'Moon'], houses: [3, 5, 10] },
  manufacturing: { label: 'Manufacturing / Machinery', planets: ['Saturn', 'Mars'], houses: [6, 10, 11] },
  consulting: { label: 'Consulting / Advisory', planets: ['Jupiter', 'Mercury', 'Saturn'], houses: [7, 9, 10] }
};
const BZ_OWN_EL = $('#bz-own'), BZ_PARTNER_BOX = $('#bz-partner-box');
if (BZ_OWN_EL && BZ_PARTNER_BOX) BZ_OWN_EL.addEventListener('change', () => { BZ_PARTNER_BOX.hidden = BZ_OWN_EL.value !== 'partnership'; });
const BZ_CLEAR = $('#bz-clear');
if (BZ_CLEAR) BZ_CLEAR.addEventListener('click', () => {
  localStorage.removeItem('gv-bz');
  ['#bz-name', '#bz-date', '#bz-p-name', '#bz-p-date'].forEach(sel => { if ($(sel)) $(sel).value = ''; });
  if ($('#bz-p-consent')) $('#bz-p-consent').checked = false;
  if ($('#bz-notime')) $('#bz-notime').checked = false;
  $('#bz-res').innerHTML = '';
  bzLast = null;
});
(() => { const s = store.get('gv-bz'); if (s) { $('#bz-name').value = s.name || ''; $('#bz-date').value = s.date || ''; $('#bz-time').value = s.time || '10:00'; if (s.status && $('#bz-status')) $('#bz-status').value = s.status; if (s.cat && $('#bz-cat')) $('#bz-cat').value = s.cat; if (s.q && $('#bz-q')) $('#bz-q').value = s.q; if (s.own && $('#bz-own')) { $('#bz-own').value = s.own; if (BZ_PARTNER_BOX) BZ_PARTNER_BOX.hidden = s.own !== 'partnership'; } } })();
bindSavedKundali('#bz-saved', b => {
  $('#bz-name').value = b.name || '';
  $('#bz-date').value = isoDay(b.year, b.month, b.day);
  $('#bz-time').value = `${pad(b.hour)}:${pad(b.minute)}`;
  if (b.placeLabel) bzCity.set({ name: b.placeLabel, lat: b.lat, lon: b.lon, tz: 'Asia/Kolkata' });
}, {
  shouldAutoFill: () => !$('#bz-date').value,
  onNameOnly: fullName => { if (!$('#bz-name').value) $('#bz-name').value = fullName; }
});

function bzRead(c) {
  const P = Object.fromEntries(c.planets.map(p => [p.name, p])), L = c.lagna.sign, lordOf = h => BZ_LORD[(L + h - 1) % 12];
  const dig = p => p.dignity === 'Exalted' ? 2 : p.dignity === 'Own sign' ? 1.5 : p.dignity === 'Debilitated' ? -2 : 0;
  return BZ_AREAS.map(([k, h]) => {
    const lord = lordOf(h), lp = P[lord], why = []; let s = 50;
    const add = (pts, key, params) => { s += pts; why.push({ key, params: params || {}, tone: pts > 0 ? 'good' : 'bad' }); };
    const goodH = h === 6 ? [3, 6, 11, 10] : [1, 2, 4, 5, 7, 9, 10, 11];
    if (goodH.includes(lp.house)) add(12, 'bz.w.lordGood', { g: { g: lord }, h, x: lp.house });
    else if ([6, 8, 12].includes(lp.house) && h !== 6) add(-12, 'bz.w.lordBad', { g: { g: lord }, h, x: lp.house });
    const d = dig(lp); if (d > 0) add(8 * d / 2, 'bz.w.lordStrong', { g: { g: lord } }); if (d < 0) add(-10, 'bz.w.lordWeak', { g: { g: lord } });
    const occ = c.planets.filter(p => p.house === h);
    const ben = occ.filter(p => BZ_BEN.includes(p.name)), mal = occ.filter(p => BZ_MAL.includes(p.name));
    if (ben.length) add(h === 6 ? -4 : 8 * ben.length, h === 6 ? 'bz.w.benIn6' : 'bz.w.benIn', { h, list: { list: ben.map(p => ({ g: p.name })) } });
    if (mal.length) add([3, 6, 10, 11].includes(h) ? 6 * mal.length : -8 * mal.length, [3, 6, 10, 11].includes(h) ? 'bz.w.malOk' : 'bz.w.malIn', { h, list: { list: mal.map(p => ({ g: p.name })) } });
    if (P.Jupiter && [5, 7, 9].includes((h - P.Jupiter.house + 12) % 12 + 1) && h !== 6) add(6, 'bz.w.jupAsp', { h });
    return { k, h, lord, score: Math.max(5, Math.min(98, Math.round(s))), why };
  });
}
function bzTimeline(c) {
  const L = c.lagna.sign, now = Date.now(), lordOf = h => BZ_LORD[(L + h - 1) % 12];
  const good = new Set([lordOf(1), lordOf(2), lordOf(10), lordOf(11), lordOf(5), lordOf(9)]), care = new Set([lordOf(6), lordOf(8), lordOf(12)]);
  const periods = [];
  for (const m of c.dashas) for (const a of m.sub) {
    if (a.end < now || a.start > now + 10 * 365.25 * 864e5) continue;
    const tone = good.has(a.lord) && !care.has(a.lord) ? 'good' : care.has(a.lord) && !good.has(a.lord) ? 'care' : 'mixed';
    periods.push({ md: m.lord, ad: a.lord, start: Math.max(now, a.start), end: a.end, tone });
  }
  const months = [];
  for (let i = 0; i < 12; i++) {
    const d = new Date(now); d.setUTCDate(15); d.setUTCMonth(d.getUTCMonth() + i);
    const lon = window.Jyotish.transit(d.getTime() / 864e5 + 2440587.5).lon, hOf = p => (Math.floor(lon[p] / 30) - L + 12) % 12 + 1;
    const j = hOf('Jupiter'), s = hOf('Saturn'), r = hOf('Rahu');
    let pts = 0; const why = [];
    if ([1, 2, 5, 7, 9, 10, 11].includes(j)) { pts += 1; why.push(['bz.m.jup', { h: j }]); }
    if ([3, 6, 11].includes(s)) { pts += 1; why.push(['bz.m.satGood', { h: s }]); } else if ([1, 2, 7, 8, 12].includes(s)) { pts -= 1; why.push(['bz.m.satBad', { h: s }]); }
    if ([3, 6, 11].includes(r)) { pts += 0.5; why.push(['bz.m.rahuGood', { h: r }]); } else if ([1, 7, 8, 12].includes(r)) { pts -= 0.7; why.push(['bz.m.rahuBad', { h: r }]); }
    months.push({ ms: d.getTime(), tone: pts >= 1 ? 'good' : pts <= -1 ? 'care' : 'mixed', why });
  }
  return { periods: periods.slice(0, 10), months };
}

$('#bz-form').addEventListener('submit', e => {
  e.preventDefault();
  const er = $('#bz-err'); er.textContent = '';
  const name = $('#bz-name').value.trim(), date = $('#bz-date').value, time = $('#bz-time').value || '10:00';
  if (!date) { er.textContent = t('err.date'); return; }
  if (!window.Jyotish) { er.textContent = t('err.server'); return; }
  const status = ($('#bz-status') && $('#bz-status').value) || 'planning';
  const cat = ($('#bz-cat') && $('#bz-cat').value) || 'trade';
  const own = ($('#bz-own') && $('#bz-own').value) || 'sole';
  const q = ($('#bz-q') && $('#bz-q').value) || 'suitable';
  const noTime = Boolean($('#bz-notime') && $('#bz-notime').checked);
  const pDate = ($('#bz-p-date') && $('#bz-p-date').value) || '';
  const pConsent = Boolean($('#bz-p-consent') && $('#bz-p-consent').checked);
  const pName = ($('#bz-p-name') && $('#bz-p-name').value.trim()) || 'Partner';
  const pTime = ($('#bz-p-time') && $('#bz-p-time').value) || '12:00';
  store.set('gv-bz', { name, date, time, status, cat, own, q });
  const [y, mo, d] = date.split('-').map(Number), [h, mi] = time.split(':').map(Number), city = bzCity.city;
  const tzMinutes = bzCity.offset(y, mo, d);
  const c = window.Jyotish.compute({ year: y, month: mo, day: d, hour: h, minute: mi, lat: city.lat, lon: city.lon, tzMinutes });
  let partner = null;
  if (own === 'partnership' && pDate) {
    if (!pConsent) { er.textContent = 'Please confirm partner consent before including their birth details.'; return; }
    const [py, pm, pd] = pDate.split('-').map(Number), [ph, pmi] = pTime.split(':').map(Number);
    partner = { name: pName, c: window.Jyotish.compute({ year: py, month: pm, day: pd, hour: ph, minute: pmi, lat: city.lat, lon: city.lon, tzMinutes }) };
  }
  track('business_kundali', { status, cat, own, q, noTime, hasPartner: Boolean(partner) });
  bzLast = { c, name, y, mo, d, city, status, cat, own, q, noTime, partner }; bzDraw();
});
let bzLast = null;
function bzQuestionAnswer(q, c, areas, nn, fit, catInfo, partner) {
  const P = Object.fromEntries(c.planets.map(p => [p.name, p]));
  const areaByK = Object.fromEntries(areas.map(a => [a.k, a]));
  const h6 = areaByK.rivals ? areaByK.rivals.score : 50;
  const h7 = areaByK.customers ? areaByK.customers.score : 50;
  const h10 = areaByK.growth ? areaByK.growth.score : 50;
  const h11 = areaByK.profit ? areaByK.profit.score : 50;
  const h2 = areaByK.cash ? areaByK.cash.score : 50;
  const strongCatPlanets = catInfo.planets.filter(pl => P[pl] && ['Exalted', 'Own sign', 'Friendly'].includes(P[pl].dignity));
  if (q === 'field') return { a: `Charts favour ${catInfo.label} elements linked with ${catInfo.planets.map(gn).join(', ')}.`, s: [`Key category planets: ${catInfo.planets.map(gn).join(', ')}`, `Primary houses: ${catInfo.houses.map(x => 'H' + x).join(', ')}`], w: strongCatPlanets.length ? [] : ['Category significators are neutral/mixed — rely on experience and gradual testing.'] };
  if (q === 'job_vs_biz') return { a: (h7 + h11) >= (h6 + h10) ? 'Independent trade/business themes (7th & 11th houses) score relatively higher than service themes (6th house).' : 'Structured role/service themes (6th & 10th houses) score relatively higher than partnership/trade (7th house).', s: [`Service H6: ${h6}/100, Career H10: ${h10}/100`, `Customers/Trade H7: ${h7}/100, Gains H11: ${h11}/100`], w: ['Use this as reflection alongside savings, skills, and market demand — never as a reason to quit a job or borrow.'] };
  if (q === 'partnership') {
    if (!partner) return { a: `7th house (partnerships) scores ${h7}/100. Add partner birth details with consent to compare both charts.`, s: [`H7 score: ${h7}/100`], w: ['Define roles, finances, and exit terms in a written legal agreement.'] };
    const m1 = P.Moon.sign, m2 = partner.c.P.Moon.sign, dist = (m2 - m1 + 12) % 12 + 1;
    const goodMoon = [1, 3, 4, 5, 7, 9, 10, 11].includes(dist);
    return { a: goodMoon ? `Moon signs (${rn(m1)} & ${rn(m2)}, ${dist}th apart) show cooperative communication tendencies.` : `Moon signs (${rn(m1)} & ${rn(m2)}, ${dist}th apart) suggest differing working styles that need clear communication.`, s: [`Your H7 score: ${h7}/100`, `Partner H7: ${partner.c.P.Moon.house}`], w: ['Always consult a legal advisor for partnership deeds.'] };
  }
  if (q === 'expansion') return { a: (h10 + h11) >= 115 ? 'Growth (H10) and gains (H11) houses show supportive baseline strength for careful planning.' : 'Cash flow (H2) and competition (H6) suggest a steady, phased approach.', s: [`H2 Cash: ${h2}/100, H10 Growth: ${h10}/100, H11 Gains: ${h11}/100`], w: ['Check your running Dasha and next 12-month transit strip below before committing resources.'] };
  if (q === 'launch') return { a: 'Use the Shubh Muhurat finder for your city to pick a date with clean Tithi, Vara, Nakshatra, and no Rahu Kaal or Bhadra.', s: ['Open /muhurta/ → Business Opening for exact local windows.'], w: ['Astrological timing complements — never replaces — business readiness.'] };
  if (q === 'name') return { a: nn ? `"${$('#bz-name').value.trim()}" calculates to Chaldean number ${nn} (${gn(NU.PLANET[nn])}) — ${t('nu.fit.' + fit)}.` : 'Enter an English business name above to run the Chaldean numerology check.', s: nn ? [`Name number: ${nn}`] : [], w: ['Check trademark and domain availability separately.'] };
  return { a: strongCatPlanets.length ? `${catInfo.label} shows supportive planetary alignment via ${strongCatPlanets.map(gn).join(', ')}.` : `${catInfo.label} shows mixed alignment; practical execution and demand matter most.`, s: [`Primary houses: ${catInfo.houses.map(x => 'H' + x).join(', ')}`, `H10: ${h10}/100, H11: ${h11}/100`], w: ['Guidance only — not financial or legal advice.'] };
}
function bzDraw() {
  if (!bzLast) return;
  const { c, name, y, mo, d, city, cat, q, noTime, partner } = bzLast, P = Object.fromEntries(c.planets.map(p => [p.name, p]));
  const catInfo = BZ_CAT_MAP[cat] || BZ_CAT_MAP.trade;
  const areas = bzRead(c), overall = Math.round(areas.filter(a => a.k !== 'rivals').reduce((s, a) => s + a.score, 0) / 5);
  const mu = NU.mulank(d), bh = NU.bhagyank(d, mo, y);
  const nn = /[a-z]/i.test(name) ? NU.nameNumber(name) : null, fit = nn ? NU.fit(nn, mu, bh) : null;
  const vars = nn && fit !== 'best' ? NU.variants(name, [1, 2, 3, 4, 5, 6, 7, 8, 9].filter(n => NU.fit(n, mu, bh) === 'best'), 6) : [];
  const qa = bzQuestionAnswer(q, c, areas, nn, fit, catInfo, partner);
  const keyGrahas = ['Mercury', 'Jupiter', 'Saturn', 'Sun'].map(pl => P[pl]).filter(Boolean);
  const bySign = Array.from({ length: 12 }, () => []); c.planets.forEach(p => bySign[p.sign].push({ t: ga(p.name), c: COL[p.name], r: p.retro && p.name !== 'Rahu' && p.name !== 'Ketu' }));
  const chart = drawChart({ asc: c.lagna.sign, bySign, title: name || t('bz.chartT'), sub: `${d}/${mo}/${y}` });
  const area = a => `<li><div class="cr-fh"><b>${esc(t('bz.a.' + a.k))}</b><span class="muted small">${esc(t('bz.house', { h: a.h, g: { g: a.lord } }))}</span><span class="num">${a.score}</span></div><div class="meter"><i class="${a.score >= 62 ? 'good' : a.score >= 45 ? 'mixed' : 'bad'}" style="width:${a.score}%"></i></div>
    <ul class="dl-why">${a.why.slice(0, 4).map(w => `<li class="${w.tone}">${esc(t(w.key, w.params))}</li>`).join('')}</ul></li>`;
  const fmtM = new Intl.DateTimeFormat(LOCALE, { month: 'short', year: 'numeric' });
  let timeline = '';
  if (session) {
    const T = bzTimeline(c);
    timeline = `<div class="card cr-card reveal"><h3>${ic('i-cal')}${esc(t('bz.monthsH'))}</h3><ol class="bz-months">${T.months.map(m => `<li class="cm-${m.tone === 'good' ? 'both' : m.tone === 'care' ? 'tense' : 'ok'}" title="${esc(m.why.map(w => t(w[0], w[1])).join(' · '))}"><b>${esc(fmtM.format(new Date(m.ms)))}</b><small>${esc(t('bz.tone.' + m.tone))}</small></li>`).join('')}</ol><p class="muted small">${esc(t('bz.monthsNote'))}</p></div>
      <div class="card cr-card reveal"><h3>${ic('i-loop')}${esc(t('bz.periodsH'))}</h3><ul class="cr-wins">${T.periods.map(p => `<li class="${p.tone === 'good' ? 'jup' : ''}"><span class="num">${esc(fmtM.format(new Date(p.start)))} – ${esc(fmtM.format(new Date(p.end)))}</span><span>${g(p.md, 'gimg sm')}${esc(gn(p.md))}–${esc(gn(p.ad))}</span><span class="tag ${p.tone === 'good' ? 'good' : p.tone === 'care' ? 'bad' : ''}">${esc(t('bz.tone.' + p.tone))}</span></li>`).join('')}</ul></div>`;
  } else timeline = lockCard('business', `<p class="muted small">${esc(t('bz.lockNote'))}</p>`);
  $('#bz-res').innerHTML = `${noTime ? `<div class="card" style="padding:12px 16px;margin-bottom:12px;border-left:4px solid var(--warn,#d97706);"><strong>Birth time unknown:</strong> Lagna, house placements (H2/H6/H7/H10/H11), house lords, D9 and D10 results are unreliable. Treat only sign/numerology notes as indicative.</div>` : ''}
    <div class="card cr-card reveal" style="margin-bottom:12px;">
      <div style="display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:8px;">
        <span class="eyebrow">Guidance summary · ${esc(catInfo.label)}</span>
        <button type="button" class="btn-line no-print" onclick="window.print()">${ic('i-download')}Download PDF</button>
      </div>
      <p style="margin:8px 0;font-size:1.05rem;"><b>${esc(qa.a)}</b></p>
      ${qa.s.length ? `<ul class="dl-why">${qa.s.map(x => `<li class="good">${esc(x)}</li>`).join('')}</ul>` : ''}
      ${qa.w.length ? `<ul class="dl-why">${qa.w.map(x => `<li class="bad">${esc(x)}</li>`).join('')}</ul>` : ''}
      <p class="muted small" style="margin-top:8px;"><strong>Disclaimer:</strong> Astrological guidance only — not financial, investment, or legal advice. Always combine with independent research.</p>
    </div>
    <div class="bz-top"><div class="card bz-chart reveal">${chart}<p class="small">${rg(c.lagna.sign, 'rg sm')} ${esc(t('rl.lagna', { r: { r: c.lagna.sign } }))} · ${esc(t('dl.moonIn', { nk: { nk: P.Moon.nak } }))} · ${esc(city.name)}</p></div>
      <div class="card cr-card reveal"><span class="eyebrow">${esc(t('bz.overall'))}</span><p class="bz-overall"><b>${overall}</b>/100 <span class="tag ${overall >= 62 ? 'good' : overall >= 48 ? 'gold' : 'bad'}">${esc(t('bz.band.' + (overall >= 62 ? 'strong' : overall >= 48 ? 'moderate' : 'care')))}</span></p>
        <h4>Key Business Planets</h4>
        <ul class="dl-why">${keyGrahas.map(gp => `<li>${g(gp.name, 'gimg sm')} <b>${esc(gn(gp.name))}</b>: ${esc(rn(gp.sign))} (H${gp.house}) · ${esc(gp.dignity)} · D9 ${esc(rn(gp.navamsa))}</li>`).join('')}</ul>
        ${nn ? `<h4>${esc(t('bz.nameH'))}</h4><p class="small"><b>${esc(name)}</b> = ${nn} (${esc(gn(NU.PLANET[nn]))}) <span class="tag ${fit === 'best' || fit === 'good' ? 'good' : fit === 'avoid' ? 'bad' : ''}">${esc(t('nu.fit.' + fit))}</span></p><p class="muted small">${esc(t('nu.fitText.' + fit, { n: nn }))}</p>${vars.length ? `<p class="small">${esc(t('nu.variantsH'))}: ${vars.map(v => `<span class="tag good">${esc(v.name)} · ${v.number}</span>`).join(' ')}</p>` : ''}` : `<p class="muted small">${esc(t('bz.noName'))}</p>`}
        <p class="muted small">${esc(t('bz.dateNums', { a: mu, b: bh }))}</p></div></div>
    <div class="card cr-card reveal"><h3>${ic('i-chart')}${esc(t('bz.areasH'))}</h3><ol class="cr-fields bz-areas">${areas.map(area).join('')}</ol></div>
    ${timeline}
    <p class="muted small rem-note">${ic('i-info')}${esc(t('bz.note'))} · <a href="${HOME}muhurta/">Find Business Launch Muhurat →</a></p>`;
  observeReveals();
}
authHooks.push(() => bzDraw());
