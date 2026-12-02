/* Interactive Rajayoga & Pancha Mahapurusha Yoga Finder */
(() => {
  const cs = cityPicker(() => {});
  const dEl = $('#ry-date');
  if (dEl && !dEl.value) { const n = new Date(); dEl.value = `${n.getFullYear() - 25}-06-15`; }

  const OWN = { Sun: [4], Moon: [3], Mars: [0, 7], Mercury: [2, 5], Jupiter: [8, 11], Venus: [1, 6], Saturn: [9, 10] };
  const EXALT = { Sun: 0, Moon: 1, Mars: 9, Mercury: 5, Jupiter: 3, Venus: 11, Saturn: 6 };
  const PMY = { Mars: 'Ruchaka Yoga', Mercury: 'Bhadra Yoga', Jupiter: 'Hamsa Yoga', Venus: 'Malavya Yoga', Saturn: 'Shasha Yoga' };

  function run() {
    const J = window.Jyotish; if (!J) return;
    const dv = $('#ry-date').value, tv = $('#ry-time').value || '12:00';
    if (!dv) return;
    const [year, month, day] = dv.split('-').map(Number), [hour, minute] = tv.split(':').map(Number);
    const c = J.compute({ year, month, day, hour, minute, lat: (cs.city || DEFAULT_PLACE).lat, lon: (cs.city || DEFAULT_PLACE).lon, tzMinutes: cs.offset(year, month, day) });
    const byName = Object.fromEntries(c.planets.map(p => [p.name, p]));
    const yogas = [];

    // 1. Pancha Mahapurusha
    for (const [pl, yName] of Object.entries(PMY)) {
      const p = byName[pl];
      if ([1, 4, 7, 10].includes(p.house) && (OWN[pl].includes(p.sign) || EXALT[pl] === p.sign)) {
        yogas.push({ name: yName, planet: pl, tone: 'good', desc: `${gn(pl)} in ${rn(p.sign)} (house ${p.house}) in own/exalted sign — grants leadership, strength, and lasting achievement.` });
      }
    }
    // 2. Gajakesari
    const jFromM = (byName.Jupiter.sign - byName.Moon.sign + 12) % 12 + 1;
    if ([1, 4, 7, 10].includes(jFromM)) {
      yogas.push({ name: 'Gajakesari Yoga', planet: 'Jupiter', tone: 'good', desc: `Jupiter is in Kendra (house ${jFromM}) from Moon — bestows wisdom, respect, and steady growth.` });
    }
    // 3. Budhaditya
    if (byName.Sun.sign === byName.Mercury.sign) {
      yogas.push({ name: 'Budhaditya Yoga', planet: 'Mercury', tone: 'good', desc: `Sun and Mercury conjoin in ${rn(byName.Sun.sign)} (house ${byName.Sun.house}) — sharp intellect and analytical skill.` });
    }
    // 4. Kendra-Trikona Rajayoga
    const lordOf = h => SIGN_LORD[(c.lagna.sign + h - 1) % 12];
    const kendraL = [1, 4, 7, 10].map(lordOf), trikL = [1, 5, 9].map(lordOf);
    for (const k of [...new Set(kendraL)]) for (const tr of [...new Set(trikL)]) {
      if (k !== tr && byName[k].sign === byName[tr].sign) {
        yogas.push({ name: 'Kendra–Trikona Rajayoga', planet: k, tone: 'good', desc: `${gn(k)} (Kendra lord) & ${gn(tr)} (Trikona lord) conjoin in ${rn(byName[k].sign)} (house ${byName[k].house}).` });
      }
    }
    // 5. Vipreet Rajayoga
    for (const h of [6, 8, 12]) {
      const ld = lordOf(h), p = byName[ld];
      if ([6, 8, 12].includes(p.house) && p.house !== h) {
        yogas.push({ name: 'Vipreet Rajayoga', planet: ld, tone: 'gold', desc: `${h}th lord ${gn(ld)} in house ${p.house} — turns obstacles into sudden breakthroughs.` });
      }
    }

    const cards = yogas.length
      ? yogas.map(y => `<article class="card graha" style="--gc:${COL[y.planet] || 'var(--gold)'}"><div class="top">${g(y.planet, 'gimg')}<h3 style="margin:0">${esc(y.name)}<small>${esc(gn(y.planet))}</small></h3><span class="tag verdict ${y.tone}">${y.tone === 'good' ? 'Present' : 'Special'}</span></div><p class="read">${esc(y.desc)}</p></article>`).join('')
      : `<div class="card pad"><p class="muted">No major classical Rajayoga or Pancha Mahapurusha combination formed in D1; check planetary strengths and running Dasha for supportive periods.</p></div>`;

    $('#ry-res').innerHTML = `
      <section class="card profile" style="margin-top:20px">
        <div>
          <p class="eyebrow">${esc(t('rajayogaTool.eye'))}</p>
          <h2>${esc($('#ry-name').value.trim() || t('res.defaultName'))}</h2>
          <p class="muted">${rg(c.lagna.sign, 'rg sm')} ${esc(rn(c.lagna.sign))} Lagna · ${yogas.length} Rajayoga(s) found</p>
        </div>
      </section>
      <div class="graha-grid" style="margin-top:20px">${cards}</div>`;
  }

  $('#ry-form').addEventListener('submit', e => { e.preventDefault(); run(); });
  bindSavedKundali('#ry-saved', b => {
    $('#ry-name').value = b.name || '';
    $('#ry-date').value = isoDay(b.year, b.month, b.day);
    $('#ry-time').value = `${pad(b.hour)}:${pad(b.minute)}`;
    if (b.placeLabel || b.placeName) cs.set({ name: b.placeLabel || b.placeName, region: b.region || '', lat: b.lat, lon: b.lon, tz: b.zone || 'Asia/Kolkata' });
    run();
  });
  readyHooks.push(() => { if ($('#ry-date').value) run(); });
})();
