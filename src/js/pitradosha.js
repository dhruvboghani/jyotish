/* Interactive Pitra Dosha Checker */
(() => {
  const cs = cityPicker(() => {});
  const dEl = $('#pd-date');
  if (dEl && !dEl.value) { const n = new Date(); dEl.value = `${n.getFullYear() - 25}-06-15`; }

  function run() {
    const J = window.Jyotish; if (!J) return;
    const dv = $('#pd-date').value, tv = $('#pd-time').value || '12:00';
    if (!dv) return;
    const [year, month, day] = dv.split('-').map(Number), [hour, minute] = tv.split(':').map(Number);
    const c = J.compute({ year, month, day, hour, minute, lat: (cs.city || DEFAULT_PLACE).lat, lon: (cs.city || DEFAULT_PLACE).lon, tzMinutes: cs.offset(year, month, day) });
    const byName = Object.fromEntries(c.planets.map(p => [p.name, p]));
    const sun = byName.Sun, moon = byName.Moon, rahu = byName.Rahu, ketu = byName.Ketu, sat = byName.Saturn, jup = byName.Jupiter;
    const ninthSign = (c.lagna.sign + 8) % 12, ninthLord = SIGN_LORD[ninthSign], l9 = byName[ninthLord];
    const hits = [];
    if (sun.sign === rahu.sign || sun.sign === ketu.sign) hits.push(`Sun conjoined ${sun.sign === rahu.sign ? 'Rahu' : 'Ketu'} in ${rn(sun.sign)} (house ${sun.house})`);
    if (sun.sign === sat.sign) hits.push(`Sun conjoined Saturn in ${rn(sun.sign)} (house ${sun.house})`);
    if (moon.sign === rahu.sign || moon.sign === ketu.sign) hits.push(`Moon conjoined ${moon.sign === rahu.sign ? 'Rahu' : 'Ketu'} in ${rn(moon.sign)} (house ${moon.house})`);
    if ([rahu.house, ketu.house, sat.house].includes(9)) hits.push(`9th house occupied by ${[rahu, ketu, sat].filter(p => p.house === 9).map(p => gn(p.name)).join(' & ')}`);
    if (l9 && (l9.sign === rahu.sign || l9.sign === ketu.sign || [6, 8, 12].includes(l9.house))) hits.push(`9th lord ${gn(ninthLord)} in house ${l9.house} / afflicted`);

    const present = hits.length > 0;
    const jupBless = jup.house === 9 || (jup.house - 1 + 4) % 12 + 1 === 9 || (jup.house - 1 + 8) % 12 + 1 === 9 || jup.sign === sun.sign;
    const rem = [
      'Offer water and black sesame (Tarpan) on Amavasya and during Pitru Paksha.',
      'Feed cows, crows, or needy people with reverence in memory of ancestors.',
      'Water a Peepal tree and light a sesame/mustard oil lamp on Saturdays.',
      'Serve and respect parents and elders daily — the highest Pitra seva.'
    ];

    $('#pd-res').innerHTML = `
      <section class="card profile" style="margin-top:20px">
        <div>
          <p class="eyebrow">${esc(t('pitraTool.eye'))}</p>
          <h2>${esc($('#pd-name').value.trim() || t('res.defaultName'))}</h2>
          <p style="margin-top:8px"><span class="tag ${present ? (jupBless ? 'gold' : 'bad') : 'good'}">${present ? (jupBless ? 'Pitra Dosha Present (Mild / Jupiter Aspect)' : 'Pitra Dosha Indicated') : 'No Pitra Dosha Indicated'}</span></p>
          <p class="muted" style="margin-top:10px">${present ? hits.map(esc).join(' · ') : 'Sun, Moon, and 9th house/lord are free from Rahu, Ketu, and Saturn conjunctions.'}</p>
        </div>
        <div class="facts">
          <div class="fact"><span class="ic">${g('Sun', 'gimg')}</span><div><dt>${esc(gn('Sun'))} (Pitra)</dt><dd>${esc(rn(sun.sign))} · H${sun.house}</dd></div></div>
          <div class="fact"><span class="ic">${rg(ninthSign, 'rg')}</span><div><dt>9th House (Dharma)</dt><dd>${esc(rn(ninthSign))} · ${esc(gn(ninthLord))}</dd></div></div>
        </div>
      </section>
      <section class="card pad prose" style="margin-top:20px">
        <h2 class="h3">Traditional Pitra Upay (Remedies)</h2>
        <ul>${rem.map(r => `<li>${esc(r)}</li>`).join('')}</ul>
      </section>`;
  }

  $('#pd-form').addEventListener('submit', e => { e.preventDefault(); run(); });
  bindSavedKundali('#pd-saved', b => {
    $('#pd-name').value = b.name || '';
    $('#pd-date').value = isoDay(b.year, b.month, b.day);
    $('#pd-time').value = `${pad(b.hour)}:${pad(b.minute)}`;
    if (b.placeLabel || b.placeName) cs.set({ name: b.placeLabel || b.placeName, region: b.region || '', lat: b.lat, lon: b.lon, tz: b.zone || 'Asia/Kolkata' });
    run();
  });
  readyHooks.push(() => { if ($('#pd-date').value) run(); });
})();
