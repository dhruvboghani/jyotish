/* Lal Kitab Kundali, Karmic Debts (Rin) & Traditional Remedies (Upay) */
(() => {
  const cs = cityPicker(() => {});
  const dEl = $('#lk-date');
  if (dEl && !dEl.value) { const n = new Date(); dEl.value = `${n.getFullYear() - 25}-06-15`; }

  const LK_UPAY = {
    Sun: 'Offer water (Arghya) to the rising Sun in a copper vessel and respect father/elders.',
    Moon: 'Seek blessings from mother, keep a silver coin in wallet, and avoid wasting water.',
    Mars: 'Distribute sweet food (gur/roti) on Tuesdays and avoid anger or harsh speech.',
    Mercury: 'Feed green fodder to cows on Wednesdays and keep promises cleanly.',
    Jupiter: 'Apply saffron/turmeric tilak on forehead and serve teachers or elders on Thursdays.',
    Venus: 'Maintain cleanliness, wear clean bright clothes, and feed white sweets on Fridays.',
    Saturn: 'Light a mustard oil diya under a Peepal tree on Saturday evening and help workers.',
    Rahu: 'Keep a small square piece of silver with you and keep the kitchen/stairs clutter-free.',
    Ketu: 'Feed stray dogs, offer black-white sesame seeds on Saturdays, and stay humble.'
  };

  function run() {
    const J = window.Jyotish; if (!J) return;
    const [yr, mo, dy] = ($('#lk-date').value || '1998-06-15').split('-').map(Number);
    const [hr, mn] = ($('#lk-time').value || '12:00').split(':').map(Number);
    const loc = cs.city || DEFAULT_PLACE;
    const k = J.compute({ year: yr, month: mo, day: dy, hour: hr, minute: mn, lat: loc.lat, lon: loc.lon, tzMinutes: cs.offset(yr, mo, dy) });

    // In Lal Kitab, House 1 is always Mesha (fixed Kaal Purush Bhava) based on natal house placements
    const byH = Object.fromEntries(Array.from({ length: 12 }, (_, i) => [i + 1, []]));
    for (const p of J.PLANETS) byH[k.planets[p].house].push(p);

    const rows = J.PLANETS.map(p => {
      const h = k.planets[p].house;
      const good = [1, 2, 4, 5, 7, 9, 10, 11].includes(h);
      return `<tr><td>${g(p, 'gimg sm')}<b>${esc(gn(p))}</b></td><td class="num">House ${h}</td><td><span class="tag ${good ? 'good' : 'warn'}">${good ? 'Benefic / Nek' : 'Needs Care / Mand'}</span></td><td class="small">${esc(LK_UPAY[p])}</td></tr>`;
    }).join('');

    const rins = [];
    if (byH[2].includes('Jupiter') || byH[5].includes('Mercury') || byH[9].includes('Rahu') || byH[12].includes('Venus')) rins.push(['Pitra Rin (Ancestral Debt)', 'Worship ancestors, donate to temple repairs, and support family unity.']);
    if (byH[2].includes('Sun') || byH[7].includes('Sun') || byH[7].includes('Rahu')) rins.push(['Stri Rin (Spouse Debt)', 'Respect your spouse and women in the family; donate wheat/copper on Sundays.']);
    if (byH[4].includes('Ketu') || byH[4].includes('Rahu')) rins.push(['Matri Rin (Mother Debt)', 'Serve your mother sincerely and offer milk/rice near flowing water.']);
    if (!rins.length) rins.push(['No Major Karmic Rin Detected', 'Continue honest work, gratitude toward elders, and regular charity.']);

    const grid = Array.from({ length: 12 }, (_, i) => {
      const h = i + 1;
      return `<div class="card" style="padding:10px"><small class="muted">House ${h}</small><div>${byH[h].length ? byH[h].map(p => `<span class="tag">${esc(gn(p))}</span>`).join(' ') : '<span class="muted small">—</span>'}</div></div>`;
    }).join('');

    $('#lk-res').innerHTML = `
      <section class="card pad">
        <p class="eyebrow">Lal Kitab Varshaphal &amp; Kundali</p>
        <h2>${esc($('#lk-name').value.trim() || t('res.defaultName'))}</h2>
        <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(140px,1fr));gap:10px;margin-top:12px">${grid}</div>
      </section>
      <h2 class="sub-h">Karmic Debts (Lal Kitab Rin)</h2>
      <div class="card pad prose">${rins.map(([ti, desc]) => `<p><b>${esc(ti)}:</b> ${esc(desc)}</p>`).join('')}</div>
      <h2 class="sub-h">Planet Placements &amp; Lal Kitab Upay</h2>
      <div class="card tbl-card"><table><thead><tr><th>Planet</th><th>Lal Kitab House</th><th>Status</th><th>Traditional Upay</th></tr></thead><tbody>${rows}</tbody></table></div>`;
  }

  $('#lk-form').addEventListener('submit', e => { e.preventDefault(); run(); });
  bindSavedKundali('#lk-saved', b => {
    $('#lk-name').value = b.name || '';
    $('#lk-date').value = isoDay(b.year, b.month, b.day);
    $('#lk-time').value = `${pad(b.hour)}:${pad(b.minute)}`;
    if (b.placeLabel || b.placeName) cs.set({ name: b.placeLabel || b.placeName, region: b.region || '', lat: b.lat, lon: b.lon, tz: b.zone || 'Asia/Kolkata' });
    run();
  });
  readyHooks.push(() => { if ($('#lk-date').value) run(); });
})();
