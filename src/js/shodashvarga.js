/* Bhav Chalit (Sripati) & Complete Shodashvarga (16 Divisional Charts D1-D60) */
(() => {
  const cs = cityPicker(() => {});
  const dEl = $('#sv-date');
  if (dEl && !dEl.value) { const n = new Date(); dEl.value = `${n.getFullYear() - 25}-06-15`; }

  const VARGAS = [
    ['D1', 1, 'Rashi (Body)'], ['D2', 2, 'Hora (Wealth)'], ['D3', 3, 'Drekkana (Siblings)'], ['D4', 4, 'Chaturthamsha (Property)'],
    ['D7', 7, 'Saptamsha (Children)'], ['D9', 9, 'Navamsha (Marriage)'], ['D10', 10, 'Dashamsha (Career)'], ['D12', 12, 'Dwadashamsha (Parents)'],
    ['D16', 16, 'Shodashamsha (Vehicles)'], ['D20', 20, 'Vimshamsha (Spiritual)'], ['D24', 24, 'Chaturvimshamsha (Education)'], ['D27', 27, 'Saptavimshamsha (Strength)'],
    ['D30', 30, 'Trimshamsha (Misfortunes)'], ['D40', 40, 'Khavedamsha (Maternal)'], ['D45', 45, 'Akshavedamsha (Character)'], ['D60', 60, 'Shashtiamsha (Karma)']
  ];

  function vargaSign(lon, n) {
    const s = Math.floor(lon / 30), deg = lon % 30, part = Math.floor(deg / (30 / n));
    if (n === 1) return s;
    if (n === 2) return (s % 2 === 0) ? (part === 0 ? 4 : 3) : (part === 0 ? 3 : 4);
    if (n === 3) return (s + part * 4) % 12;
    if (n === 4) return (s + part * 3) % 12;
    if (n === 7) return (s % 2 === 0 ? s + part : s + 6 + part) % 12;
    if (n === 9) { const st = [0, 9, 6, 3][s % 4]; return (st + part) % 12; }
    if (n === 10) return (s % 2 === 0 ? s + part : s + 8 + part) % 12;
    if (n === 12) return (s + part) % 12;
    if (n === 16) return ([0, 4, 8][s % 3] + part) % 12;
    if (n === 20) return ([0, 8, 4][s % 3] + part) % 12;
    if (n === 24) return (s % 2 === 0 ? 4 + part : 3 + part) % 12;
    if (n === 27) return ([0, 3, 6, 9][s % 4] + part) % 12;
    if (n === 30) return s % 2 === 0 ? (deg < 5 ? 0 : deg < 10 ? 10 : deg < 18 ? 8 : deg < 25 ? 2 : 6) : (deg < 5 ? 1 : deg < 12 ? 5 : deg < 20 ? 11 : deg < 25 ? 9 : 7);
    if (n === 40) return (s % 2 === 0 ? part : 6 + part) % 12;
    if (n === 45) return ([0, 4, 8][s % 3] + part) % 12;
    return (s + part) % 12;
  }

  function run() {
    const J = window.Jyotish; if (!J) return;
    const [yr, mo, dy] = ($('#sv-date').value || '1998-06-15').split('-').map(Number);
    const [hr, mn] = ($('#sv-time').value || '12:00').split(':').map(Number);
    const loc = cs.city || DEFAULT_PLACE;
    const ayanMode = $('#sv-ayan').value;
    const shift = ayanMode === 'kp' ? -0.1 : ayanMode === 'raman' ? 1.44 : 0;
    const k = J.compute({ year: yr, month: mo, day: dy, hour: hr, minute: mn, lat: loc.lat, lon: loc.lon, tzMinutes: cs.offset(yr, mo, dy) });

    const lagnaLon = (k.lagna.lon + shift + 360) % 360;
    const bhavRows = Array.from({ length: 12 }, (_, i) => {
      const mid = (lagnaLon + i * 30) % 360, start = (mid - 15 + 360) % 360, end = (mid + 15) % 360;
      const sg = Math.floor(mid / 30);
      return `<tr><td class="num"><b>Bhava ${i + 1}</b></td><td>${rg(sg, 'rg sm')} ${esc(rn(sg))}</td><td class="num">${(start % 30).toFixed(2)}°</td><td class="num">${(mid % 30).toFixed(2)}°</td><td class="num">${(end % 30).toFixed(2)}°</td></tr>`;
    }).join('');

    const heads = ['Lagna', ...J.PLANETS.map(p => gn(p))];
    const allLons = [lagnaLon, ...J.PLANETS.map(p => (k.planets[p].lon + shift + 360) % 360)];
    const vRows = VARGAS.map(([code, n, desc]) => `<tr><td><b>${code}</b><br><small class="muted">${esc(desc)}</small></td>${allLons.map(l => `<td class="small">${esc(rn(vargaSign(l, n)))}</td>`).join('')}</tr>`).join('');

    $('#sv-res').innerHTML = `
      <h2 class="sub-h">All 16 Shodashvarga Divisional Charts (D1–D60)</h2>
      <div class="card tbl-card" style="overflow-x:auto"><table><thead><tr><th>Varga</th>${heads.map(h => `<th>${esc(h)}</th>`).join('')}</tr></thead><tbody>${vRows}</tbody></table></div>
      <h2 class="sub-h">Bhav Chalit (Sripati Mid-Cusp Table)</h2>
      <div class="card tbl-card"><table><thead><tr><th>Bhava</th><th>Rashi</th><th>Start (Sandhi)</th><th>Mid Cusp</th><th>End (Sandhi)</th></tr></thead><tbody>${bhavRows}</tbody></table></div>`;
  }

  $('#sv-form').addEventListener('submit', e => { e.preventDefault(); run(); });
  $('#sv-ayan').addEventListener('change', run);
  bindSavedKundali('#sv-saved', b => {
    $('#sv-name').value = b.name || '';
    $('#sv-date').value = isoDay(b.year, b.month, b.day);
    $('#sv-time').value = `${pad(b.hour)}:${pad(b.minute)}`;
    if (b.placeLabel || b.placeName) cs.set({ name: b.placeLabel || b.placeName, region: b.region || '', lat: b.lat, lon: b.lon, tz: b.zone || 'Asia/Kolkata' });
    run();
  });
  readyHooks.push(() => { if ($('#sv-date').value) run(); });
})();
