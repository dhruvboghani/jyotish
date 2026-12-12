/* Personalised Gochar on Natal Chart + Active Dasha Overlay */
(() => {
  const cs = cityPicker(() => {});
  const dEl = $('#ng-date'), tEl = $('#ng-tdate');
  if (dEl && !dEl.value) { const n = new Date(); dEl.value = `${n.getFullYear() - 25}-06-15`; }
  if (tEl && !tEl.value) tEl.value = new Date().toISOString().slice(0, 10);

  const GOOD_MOON = {
    Sun: [3, 6, 10, 11], Moon: [1, 3, 6, 7, 10, 11], Mars: [3, 6, 11],
    Mercury: [2, 4, 6, 8, 10, 11], Jupiter: [2, 5, 7, 9, 11], Venus: [1, 2, 3, 4, 5, 8, 9, 11, 12],
    Saturn: [3, 6, 11], Rahu: [3, 6, 10, 11], Ketu: [3, 6, 10, 11]
  };

  function run() {
    const J = window.Jyotish; if (!J) return;
    const dv = $('#ng-date').value, tv = $('#ng-time').value || '12:00', tdv = $('#ng-tdate').value;
    if (!dv || !tdv) return;
    const [year, month, day] = dv.split('-').map(Number), [hour, minute] = tv.split(':').map(Number);
    const city = cs.city || DEFAULT_PLACE;
    const c = J.compute({ year, month, day, hour, minute, lat: city.lat, lon: city.lon, tzMinutes: cs.offset(year, month, day) });

    const [ty, tm, td] = tdv.split('-').map(Number);
    const tMs = Date.UTC(ty, tm - 1, td, 6, 30);
    const jdT = tMs / 86400000 + 2440587.5;
    const tr = J.transit(jdT);
    const md = c.dashas.find(d => tMs >= d.start && tMs < d.end);
    const ad = md && md.sub ? md.sub.find(a => tMs >= a.start && tMs < a.end) : null;

    const rows = J.PLANETS.map(p => {
      const lon = tr.lon[p], sign = Math.floor(lon / 30);
      const hLagna = (sign - c.lagna.sign + 12) % 12 + 1;
      const hMoon = (sign - c.P.Moon.sign + 12) % 12 + 1;
      const goodM = (GOOD_MOON[p] || []).includes(hMoon);
      const dashaHit = (md && md.lord === p) || (ad && ad.lord === p);
      return `<tr>
        <td><b>${esc(pn(p))}</b>${dashaHit ? ` <span class="tag gold">Dasha Active</span>` : ''}</td>
        <td>${rg(sign, 'rg sm')}${esc(rn(sign))}</td>
        <td class="num">${hLagna}th</td>
        <td class="num">${hMoon}th</td>
        <td><span class="tag ${goodM ? 'good' : 'warn'}">${goodM ? 'Favourable' : 'Mixed / Caution'}</span></td>
      </tr>`;
    }).join('');

    $('#ng-res').innerHTML = `
      <div class="grid2" style="margin-top:18px">
        <div class="card" style="padding:18px">
          <p class="eyebrow">Natal Reference</p>
          <h2 style="margin:4px 0">Lagna: ${esc(rn(c.lagna.sign))} · Moon: ${esc(rn(c.P.Moon.sign))}</h2>
          <p class="muted">Transit evaluated for ${esc(tdv)} over your birth chart.</p>
        </div>
        <div class="card" style="padding:18px">
          <p class="eyebrow">Active Vimshottari Dasha</p>
          <h2 style="margin:4px 0">${md ? esc(pn(md.lord)) : '—'}${ad ? ' / ' + esc(pn(ad.lord)) : ''}</h2>
          <p class="muted">Planets marked <b>Dasha Active</b> deliver the strongest transit results right now.</p>
        </div>
      </div>
      <div class="card" style="padding:18px;margin-top:18px">
        <h3>Personalised Transit Overlay (9 Grahas)</h3>
        <div class="table-wrap"><table class="table">
          <thead><tr><th>Planet</th><th>Transit Sign</th><th class="num">From Lagna</th><th class="num">From Moon</th><th>Gochar Result</th></tr></thead>
          <tbody>${rows}</tbody>
        </table></div>
      </div>`;
  }

  $('#ng-form').addEventListener('submit', e => { e.preventDefault(); run(); });
  readyHooks.push(() => { if (typeof wireSaved === 'function') wireSaved('#ng-saved', { name: '#ng-name', date: '#ng-date', time: '#ng-time', cs, run }); run(); });
})();
