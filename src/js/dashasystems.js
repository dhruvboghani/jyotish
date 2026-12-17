/* Yogini Dasha (36y), Jaimini Char Dasha (Rashi), & Ashtottari Dasha (108y) */
(() => {
  const cs = cityPicker(() => {});
  const dEl = $('#ds-date');
  if (dEl && !dEl.value) { const n = new Date(); dEl.value = `${n.getFullYear() - 25}-06-15`; }
  let mode = 'yogini', lastK = null, birthDate = null;

  const YOGINI = [
    ['Mangala', 'Moon', 1], ['Pingala', 'Sun', 2], ['Dhanya', 'Jupiter', 3], ['Bhramari', 'Mars', 4],
    ['Bhadrika', 'Mercury', 5], ['Ulka', 'Saturn', 6], ['Siddha', 'Venus', 7], ['Sankata', 'Rahu', 8]
  ];
  const ASHTOTTARI = [
    ['Sun', 6], ['Moon', 15], ['Mars', 8], ['Mercury', 17], ['Saturn', 10], ['Jupiter', 19], ['Rahu', 12], ['Venus', 21]
  ];
  const fmtD = ms => new Date(ms).toLocaleDateString(LOCALE, { day: 'numeric', month: 'short', year: 'numeric' });
  const YR = 365.2425 * 86400000;

  function render() {
    if (!lastK || !birthDate) return;
    const moonLon = lastK.planets.Moon.lon;
    const nakSpan = 360 / 27, nakIdx = Math.floor(moonLon / nakSpan), remFrac = 1 - (moonLon % nakSpan) / nakSpan;
    const bMs = Date.UTC(birthDate.year, birthDate.month - 1, birthDate.day, birthDate.hour, birthDate.minute);
    const now = Date.now();
    let rows = '';

    if (mode === 'yogini') {
      const startIdx = (nakIdx + 3) % 8;
      let cur = bMs - (1 - remFrac) * YOGINI[startIdx][2] * YR;
      for (let i = 0; i < 16; i++) {
        const [name, lord, yrs] = YOGINI[(startIdx + i) % 8], end = cur + yrs * YR;
        const active = now >= cur && now < end;
        if (end > bMs) rows += `<tr${active ? ' class="live"' : ''}><td><b>${name}</b> (${esc(gn(lord))})</td><td class="num">${yrs} yrs</td><td class="num">${fmtD(Math.max(cur, bMs))} → ${fmtD(end)}</td><td>${active ? '<span class="tag gold">Current</span>' : ''}</td></tr>`;
        cur = end;
      }
    } else if (mode === 'ashtottari') {
      const startIdx = nakIdx % 8;
      let cur = bMs - (1 - remFrac) * ASHTOTTARI[startIdx][1] * YR;
      for (let i = 0; i < 10; i++) {
        const [lord, yrs] = ASHTOTTARI[(startIdx + i) % 8], end = cur + yrs * YR;
        const active = now >= cur && now < end;
        rows += `<tr${active ? ' class="live"' : ''}><td>${g(lord, 'gimg sm')}<b>${esc(gn(lord))}</b></td><td class="num">${yrs} yrs</td><td class="num">${fmtD(Math.max(cur, bMs))} → ${fmtD(end)}</td><td>${active ? '<span class="tag gold">Current</span>' : ''}</td></tr>`;
        cur = end;
      }
    } else {
      const lagnaSign = lastK.lagna.sign;
      const direct = [0, 4, 8, 1, 5, 9].includes(lagnaSign);
      let cur = bMs;
      for (let i = 0; i < 12; i++) {
        const s = direct ? (lagnaSign + i) % 12 : (lagnaSign - i + 12) % 12;
        const lord = window.Jyotish.SIGN_LORD[s];
        const lHouse = lastK.planets[lord].house;
        const yrs = Math.max(1, Math.min(12, direct ? (lHouse === 1 ? 12 : lHouse - 1) : (lHouse === 1 ? 12 : 13 - lHouse)));
        const end = cur + yrs * YR;
        const active = now >= cur && now < end;
        rows += `<tr${active ? ' class="live"' : ''}><td>${rg(s, 'rg sm')}<b>${esc(rn(s))}</b></td><td class="num">${yrs} yrs</td><td class="num">${fmtD(cur)} → ${fmtD(end)}</td><td>${active ? '<span class="tag gold">Current</span>' : ''}</td></tr>`;
        cur = end;
      }
    }

    $('#ds-res').innerHTML = `<div class="card tbl-card"><table><thead><tr><th>Dasha / Rashi</th><th>Duration</th><th>Period</th><th>Status</th></tr></thead><tbody>${rows}</tbody></table></div>`;
  }

  function run() {
    const J = window.Jyotish; if (!J) return;
    const [yr, mo, dy] = ($('#ds-date').value || '1998-06-15').split('-').map(Number);
    const [hr, mn] = ($('#ds-time').value || '12:00').split(':').map(Number);
    const loc = cs.city || DEFAULT_PLACE;
    birthDate = { year: yr, month: mo, day: dy, hour: hr, minute: mn, lat: loc.lat, lon: loc.lon, tzMinutes: cs.offset(yr, mo, dy) };
    lastK = J.compute(birthDate);
    render();
  }

  $$('#ds-tabs button').forEach(b => b.addEventListener('click', () => {
    mode = b.dataset.ds;
    $$('#ds-tabs button').forEach(x => x.setAttribute('aria-pressed', String(x === b)));
    render();
  }));
  $('#ds-form').addEventListener('submit', e => { e.preventDefault(); run(); });
  bindSavedKundali('#ds-saved', b => {
    $('#ds-name').value = b.name || '';
    $('#ds-date').value = isoDay(b.year, b.month, b.day);
    $('#ds-time').value = `${pad(b.hour)}:${pad(b.minute)}`;
    if (b.placeLabel || b.placeName) cs.set({ name: b.placeLabel || b.placeName, region: b.region || '', lat: b.lat, lon: b.lon, tz: b.zone || 'Asia/Kolkata' });
    run();
  });
  readyHooks.push(() => { if ($('#ds-date').value) run(); });
})();
