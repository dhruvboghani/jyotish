/* Shadbala & Bhavabala (6-Fold Planetary & 12-House Strength) */
(() => {
  const cs = cityPicker(() => {});
  const dEl = $('#sb-date');
  if (dEl && !dEl.value) { const n = new Date(); dEl.value = `${n.getFullYear() - 26}-05-14`; }

  const NAISARGIKA = { Sun: 60, Moon: 51.43, Mars: 17.14, Mercury: 25.71, Jupiter: 34.29, Venus: 42.86, Saturn: 8.57 };
  const REQ_RUPA = { Sun: 5.0, Moon: 6.0, Mars: 5.0, Mercury: 7.0, Jupiter: 6.5, Venus: 5.5, Saturn: 5.0 };
  const DIG_BEST = { Sun: 10, Mars: 10, Jupiter: 1, Mercury: 1, Moon: 4, Venus: 4, Saturn: 7 };
  const DAY_STRONG = { Sun: 1, Jupiter: 1, Venus: 1 };
  const BENEFICS = { Jupiter: 1, Venus: 1, Moon: 1, Mercury: 1 };

  function run() {
    const J = window.Jyotish; if (!J) return;
    const dv = $('#sb-date').value, tv = $('#sb-time').value || '12:00';
    if (!dv) return;
    const [year, month, day] = dv.split('-').map(Number), [hour, minute] = tv.split(':').map(Number);
    const city = cs.city || DEFAULT_PLACE;
    const c = J.compute({ year, month, day, hour, minute, lat: city.lat, lon: city.lon, tzMinutes: cs.offset(year, month, day) });
    const dayBorn = !c.panchang.bornBeforeSunrise && c.utMs < c.panchang.sunset;
    const paksha = c.panchang.elong <= 180 ? c.panchang.elong / 3 : (360 - c.panchang.elong) / 3;

    const seven = ['Sun', 'Moon', 'Mars', 'Mercury', 'Jupiter', 'Venus', 'Saturn'];
    const pBala = {};
    const rows = seven.map(p => {
      const pl = c.P[p];
      const sthana = pl.dignity === 'exalt' ? 145 : pl.dignity === 'moola' ? 130 : pl.dignity === 'own' ? 118 : pl.dignity === 'friend' ? 96 : pl.dignity === 'neutral' ? 78 : pl.dignity === 'enemy' ? 58 : 42;
      const dist = Math.abs(pl.house - DIG_BEST[p]);
      const dig = Math.round((6 - Math.min(dist, 12 - dist)) * 10);
      const kala = Math.round((DAY_STRONG[p] ? (dayBorn ? 52 : 22) : p === 'Mercury' ? 45 : (!dayBorn ? 52 : 24)) + (p === 'Moon' ? paksha : 18));
      const chesta = p === 'Sun' || p === 'Moon' ? 35 : pl.retro ? 58 : Math.max(12, Math.min(54, Math.round(30 + (pl.speed || 0) * 14)));
      const nais = NAISARGIKA[p];
      let drik = 12;
      seven.forEach(o => {
        if (o === p) return;
        const diff = (pl.sign - c.P[o].sign + 12) % 12 + 1;
        if (diff === 7 || (o === 'Mars' && (diff === 4 || diff === 8)) || (o === 'Jupiter' && (diff === 5 || diff === 9)) || (o === 'Saturn' && (diff === 3 || diff === 10))) {
          drik += BENEFICS[o] ? 12 : -8;
        }
      });
      drik = Math.max(0, Math.min(48, drik));
      const total = sthana + dig + kala + chesta + nais + drik;
      const rupas = +(total / 60).toFixed(2);
      const req = REQ_RUPA[p];
      const ok = rupas >= req;
      const ishta = +Math.sqrt(Math.max(1, (sthana / 2.5) * chesta)).toFixed(1);
      const kashta = +Math.max(0, 60 - ishta).toFixed(1);
      pBala[p] = rupas;
      return `<tr><td><b>${esc(pn(p))}</b></td><td class="num">${sthana}</td><td class="num">${dig}</td><td class="num">${kala}</td><td class="num">${chesta}</td><td class="num">${nais.toFixed(1)}</td><td class="num">${drik}</td><td class="num"><b>${rupas}</b></td><td class="num">${req.toFixed(1)}</td><td><span class="tag ${ok ? 'good' : 'warn'}">${ok ? 'Strong' : 'Below Req'}</span></td><td class="num">${ishta} / ${kashta}</td></tr>`;
    }).join('');

    const bhavaRows = Array.from({ length: 12 }, (_, i) => {
      const sign = (c.lagna.sign + i) % 12;
      const lord = J.SIGN_LORD[sign];
      const lordR = pBala[lord] || 5.0;
      const digH = [1, 4, 7, 10].includes(i + 1) ? 1.2 : [5, 9].includes(i + 1) ? 0.9 : 0.6;
      const total = +(lordR + digH + (c.sav[sign] || 28) / 30).toFixed(2);
      return `<tr><td class="num">${i + 1}</td><td>${rg(sign, 'rg sm')}${esc(rn(sign))}</td><td>${esc(pn(lord))}</td><td class="num">${lordR}</td><td class="num">${c.sav[sign] || 28}</td><td class="num"><b>${total}</b></td><td><span class="tag ${total >= 7.2 ? 'good' : total >= 6.0 ? 'gold' : 'warn'}">${total >= 7.2 ? 'High' : total >= 6.0 ? 'Balanced' : 'Needs Support'}</span></td></tr>`;
    }).join('');

    const ranked = Object.entries(pBala).sort((a, b) => b[1] - a[1]);
    $('#sb-res').innerHTML = `
      <div class="grid2" style="margin-top:18px">
        <div class="card" style="padding:18px"><p class="eyebrow">Strongest Planet</p><h2 style="margin:4px 0">${esc(pn(ranked[0][0]))} (${ranked[0][1]} Rupas)</h2><p class="muted">Highest Shadbala strength in this birth chart.</p></div>
        <div class="card" style="padding:18px"><p class="eyebrow">Needs Support</p><h2 style="margin:4px 0">${esc(pn(ranked[ranked.length - 1][0]))} (${ranked[ranked.length - 1][1]} Rupas)</h2><p class="muted">Lowest Shadbala score — strengthen via mantra or remedies.</p></div>
      </div>
      <div class="card" style="padding:18px;margin-top:18px">
        <h3>Shadbala Table (in Shashtiamsas & Rupas)</h3>
        <div class="table-wrap"><table class="table">
          <thead><tr><th>Planet</th><th class="num">Sthana</th><th class="num">Dig</th><th class="num">Kala</th><th class="num">Chesta</th><th class="num">Naisargika</th><th class="num">Drik</th><th class="num">Total Rupas</th><th class="num">Required</th><th>Status</th><th class="num">Ishta / Kashta</th></tr></thead>
          <tbody>${rows}</tbody>
        </table></div>
      </div>
      <div class="card" style="padding:18px;margin-top:18px">
        <h3>Bhavabala (12 House Strength)</h3>
        <div class="table-wrap"><table class="table">
          <thead><tr><th class="num">House</th><th>Sign</th><th>House Lord</th><th class="num">Lord Rupas</th><th class="num">SAV Bindu</th><th class="num">Bhava Score</th><th>Strength</th></tr></thead>
          <tbody>${bhavaRows}</tbody>
        </table></div>
      </div>`;
  }

  $('#sb-form').addEventListener('submit', e => { e.preventDefault(); run(); });
  readyHooks.push(() => { if (typeof wireSaved === 'function') wireSaved('#sb-saved', { name: '#sb-name', date: '#sb-date', time: '#sb-time', cs, run }); run(); });
})();
