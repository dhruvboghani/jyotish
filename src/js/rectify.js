/* Birth-Time Rectification Helper (±2 hours Lagna & Navamsha D9 windows) */
(() => {
  const cs = cityPicker(() => {});
  const dEl = $('#rc-date');
  if (dEl && !dEl.value) { const n = new Date(); dEl.value = `${n.getFullYear() - 25}-06-15`; }

  function run() {
    const J = window.Jyotish; if (!J) return;
    const dv = $('#rc-date').value, tv = $('#rc-time').value || '12:00';
    if (!dv) return;
    const [year, month, day] = dv.split('-').map(Number), [hour, minute] = tv.split(':').map(Number);
    const city = cs.city || DEFAULT_PLACE, tz = cs.offset(year, month, day);
    const baseMin = hour * 60 + minute;
    const rows = [];
    let prev = null;
    for (let dm = -120; dm <= 120; dm += 2) {
      const tot = ((baseMin + dm) % 1440 + 1440) % 1440;
      const hh = Math.floor(tot / 60), mm = tot % 60;
      const c = J.compute({ year, month, day, hour: hh, minute: mm, lat: city.lat, lon: city.lon, tzMinutes: tz });
      const key = `${c.lagna.sign}:${c.lagna.navamsa}`;
      const label = `${pad(hh)}:${pad(mm)}`;
      if (!prev || prev.key !== key) {
        if (prev) prev.to = label;
        prev = { key, from: label, to: label, lagna: c.lagna.sign, d9: c.lagna.navamsa, active: false };
        rows.push(prev);
      } else {
        prev.to = label;
      }
      if (dm === 0) prev.active = true;
    }

    const trs = rows.map(r => `<tr class="${r.active ? 'now' : ''}"><td>${r.from} – ${r.to}</td><td>${rg(r.lagna, 'rg sm')}${esc(rn(r.lagna))}</td><td>${rg(r.d9, 'rg sm')}${esc(rn(r.d9))}</td><td>${r.active ? `<span class="tag gold">Entered Time</span>` : ''}</td></tr>`).join('');
    $('#rc-res').innerHTML = `
      <div class="card tbl-card" style="margin-top:18px">
        <h2 class="h3" style="margin-bottom:10px">Lagna &amp; Navamsha (D9) Windows (±2 Hours)</h2>
        <table><thead><tr><th>Time Window</th><th>Lagna (D1)</th><th>Navamsha (D9)</th><th></th></tr></thead><tbody>${trs}</tbody></table>
      </div>`;
  }

  $('#rc-form').addEventListener('submit', e => { e.preventDefault(); run(); });
  bindSavedKundali('#rc-saved', b => {
    $('#rc-date').value = isoDay(b.year, b.month, b.day);
    $('#rc-time').value = `${pad(b.hour)}:${pad(b.minute)}`;
    if (b.placeLabel || b.placeName) cs.set({ name: b.placeLabel || b.placeName, region: b.region || '', lat: b.lat, lon: b.lon, tz: b.zone || 'Asia/Kolkata' });
    run();
  });
  readyHooks.push(() => { if ($('#rc-date').value) run(); });
})();
