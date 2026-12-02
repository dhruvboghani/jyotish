/* Interactive Shani Sade Sati & Dhaiya Calculator */
(() => {
  const cs = cityPicker(() => {});
  const dEl = $('#ss-date');
  if (dEl && !dEl.value) { const n = new Date(); dEl.value = `${n.getFullYear() - 25}-06-15`; }

  const SAT_UPAY = [
    'ॐ शं शनैश्चराय नमः मंत्र का शनिवार को 108 बार जप करें।',
    'शनिवार की शाम पीपल के पेड़ के नीचे सरसों के तेल का दीपक जलाएं।',
    'हनुमान चालीसा का नियमित पाठ करें और जरूरतमंदों को काले तिल, उड़द या कंबल दान करें।',
    'कर्म, अनुशासन और सत्यनिष्ठा बनाए रखें — शनि परिश्रम का शुभ फल देते हैं।'
  ];

  function saturnWindows(moonSign, birthYear) {
    const J = window.Jyotish; if (!J) return [];
    const DAY = 86400000;
    const fromMs = Date.UTC(Math.max(1930, birthYear), 0, 1);
    const toMs = Date.UTC(Math.min(2095, birthYear + 90), 0, 1);
    const signAt = ms => Math.floor(J.transit(ms / DAY + 2440587.5).lon.Saturn / 30);
    const segs = [];
    let ms = fromMs, cur = signAt(ms), start = ms;
    while (ms < toMs) {
      const m2 = ms + 10 * DAY, s2 = signAt(m2);
      if (s2 !== cur) {
        let lo = ms, hi = m2;
        for (let i = 0; i < 20; i++) { const mid = (lo + hi) / 2; if (signAt(mid) === cur) lo = mid; else hi = mid; }
        segs.push({ sign: cur, start, end: hi });
        cur = s2; start = hi;
      }
      ms = m2;
    }
    segs.push({ sign: cur, start, end: toMs });
    return segs.map(x => {
      const h = (x.sign - moonSign + 12) % 12 + 1;
      const type = [12, 1, 2].includes(h) ? (h === 12 ? 'Rising (12th)' : h === 1 ? 'Peak (1st)' : 'Setting (2nd)') : (h === 4 || h === 8) ? `Dhaiya (${h}th)` : null;
      return type ? { ...x, h, type, isSade: [12, 1, 2].includes(h) } : null;
    }).filter(Boolean);
  }

  function run() {
    const J = window.Jyotish; if (!J) return;
    const dv = $('#ss-date').value, tv = $('#ss-time').value || '12:00';
    if (!dv) return;
    const [year, month, day] = dv.split('-').map(Number), [hour, minute] = tv.split(':').map(Number);
    const c = J.compute({ year, month, day, hour, minute, lat: (cs.city || DEFAULT_PLACE).lat, lon: (cs.city || DEFAULT_PLACE).lon, tzMinutes: cs.offset(year, month, day) });
    const moonSign = c.P.Moon.sign;
    const nowMs = Date.now(), nowSat = Math.floor(J.transit(nowMs / 86400000 + 2440587.5).lon.Saturn / 30);
    const hNow = (nowSat - moonSign + 12) % 12 + 1;
    const isSade = [12, 1, 2].includes(hNow), isDhaiya = hNow === 4 || hNow === 8;
    const statusTone = isSade ? 'bad' : isDhaiya ? 'warn' : 'good';
    const statusText = isSade
      ? (hNow === 12 ? 'Sade Sati · Rising Phase (12th from Moon)' : hNow === 1 ? 'Sade Sati · Peak Phase (1st from Moon)' : 'Sade Sati · Setting Phase (2nd from Moon)')
      : isDhaiya ? `Shani Dhaiya (${hNow}th from Moon)` : 'No Sade Sati or Dhaiya active now';

    const wins = saturnWindows(moonSign, year);
    const rows = wins.map(w => {
      const active = nowMs >= w.start && nowMs <= w.end;
      const tone = active ? 'gold' : w.end < nowMs ? '' : 'good';
      return `<tr class="${active ? 'now' : ''}"><td><span class="tag ${w.isSade ? 'bad' : 'warn'}">${esc(w.type)}</span></td><td>${rg(w.sign, 'rg sm')}${esc(rn(w.sign))}</td><td class="num">${fDate(w.start, 330)} → ${fDate(w.end, 330)}</td><td>${active ? `<span class="tag gold">${esc(t('sec.dasha.now'))}</span>` : w.end < nowMs ? 'Past' : 'Upcoming'}</td></tr>`;
    }).join('');

    $('#ss-res').innerHTML = `
      <section class="card profile" style="margin-top:20px">
        <div>
          <p class="eyebrow">${esc(t('sadesatiTool.eye'))}</p>
          <h2>${esc($('#ss-name').value.trim() || t('res.defaultName'))}</h2>
          <p class="muted">${rg(moonSign, 'rg sm')} ${esc(t('res.rashi'))}: <strong>${esc(rn(moonSign))}</strong> · ${g('Saturn', 'gimg sm')} ${esc(gn('Saturn'))}: <strong>${esc(rn(nowSat))}</strong></p>
          <p style="margin-top:12px"><span class="tag ${statusTone}">${esc(statusText)}</span></p>
        </div>
        <div class="facts">
          <div class="fact"><span class="ic">${rg(moonSign, 'rg')}</span><div><dt>${esc(t('res.rashi'))}</dt><dd>${esc(rn(moonSign))}</dd></div></div>
          <div class="fact"><span class="ic">${g('Saturn', 'gimg')}</span><div><dt>${esc(gn('Saturn'))} (${esc(t('sec.dasha.now'))})</dt><dd>${esc(rn(nowSat))} (${hNow}th)</dd></div></div>
        </div>
      </section>
      <section class="card" style="margin-top:18px">
        <h2 class="h3">${esc(t('sadesatiTool.timelineH'))}</h2>
        <div class="tbl-card" style="margin-top:10px"><table><thead><tr><th>Phase</th><th>${esc(gn('Saturn'))}</th><th>Period</th><th>Status</th></tr></thead><tbody>${rows}</tbody></table></div>
      </section>
      <section class="card prose" style="margin-top:18px">
        <h2 class="h3">${esc(t('sadesatiTool.remediesH'))}</h2>
        <ul>${SAT_UPAY.map(u => `<li>${esc(u)}</li>`).join('')}</ul>
      </section>`;
  }

  $('#ss-form').addEventListener('submit', e => { e.preventDefault(); run(); });
  bindSavedKundali('#ss-saved', b => {
    $('#ss-name').value = b.name || '';
    $('#ss-date').value = isoDay(b.year, b.month, b.day);
    $('#ss-time').value = `${pad(b.hour)}:${pad(b.minute)}`;
    if (b.placeLabel || b.placeName) cs.set({ name: b.placeLabel || b.placeName, region: b.region || '', lat: b.lat, lon: b.lon, tz: b.zone || 'Asia/Kolkata' });
    run();
  });
  readyHooks.push(() => { if ($('#ss-date').value) run(); });
})();
