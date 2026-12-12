/* Daily Tara Bala, Chandra Bala & Gowri Nalla Neram */
(() => {
  const cs = cityPicker(() => {});
  const dEl = $('#tb-date');
  if (dEl && !dEl.value) dEl.value = new Date().toISOString().slice(0, 10);

  const TARAS = [
    ['Janma', 'warn', 'Caution — avoid major new risks; good for routine spiritual work.'],
    ['Sampat', 'good', 'Very auspicious — supports wealth, business, and new starts.'],
    ['Vipat', 'bad', 'Caution — watch for delays, arguments, or sudden obstacles.'],
    ['Kshema', 'good', 'Favourable — brings comfort, health, and steady progress.'],
    ['Pratyak', 'bad', 'Obstacle-prone — avoid confrontations and risky decisions.'],
    ['Sadhana', 'good', 'Highly productive — best for hard work, study, and achievements.'],
    ['Naidhana', 'bad', 'Sensitive — postpone major travel, surgery, or big commitments.'],
    ['Mitra', 'good', 'Supportive — great for partnerships, meetings, and teamwork.'],
    ['Parama Mitra', 'good', 'Best Tara — auspicious for all important undertakings.']
  ];

  // Classical Gowri Panchangam (8 day slots starting at sunrise, 0=Sun..6=Sat)
  const GOWRI_DAY = [
    ['Udyoga', 'Amirdha', 'Rogam', 'Labha', 'Dhana', 'Visham', 'Shubha', 'Soram'],
    ['Amirdha', 'Rogam', 'Labha', 'Dhana', 'Visham', 'Shubha', 'Soram', 'Udyoga'],
    ['Rogam', 'Labha', 'Dhana', 'Visham', 'Shubha', 'Soram', 'Udyoga', 'Amirdha'],
    ['Labha', 'Dhana', 'Visham', 'Shubha', 'Soram', 'Udyoga', 'Amirdha', 'Rogam'],
    ['Dhana', 'Visham', 'Shubha', 'Soram', 'Udyoga', 'Amirdha', 'Rogam', 'Labha'],
    ['Visham', 'Shubha', 'Soram', 'Udyoga', 'Amirdha', 'Rogam', 'Labha', 'Dhana'],
    ['Shubha', 'Soram', 'Udyoga', 'Amirdha', 'Rogam', 'Labha', 'Dhana', 'Visham']
  ];
  const GOOD_GOWRI = { Amirdha: 1, Shubha: 1, Labha: 1, Dhana: 1, Udyoga: 1 };
  const hm = ms => { const d = new Date(ms + 330 * 60000); return String(d.getUTCHours()).padStart(2, '0') + ':' + String(d.getUTCMinutes()).padStart(2, '0'); };

  function run() {
    const J = window.Jyotish; if (!J) return;
    const dv = $('#tb-date').value;
    if (!dv) return;
    const [year, month, day] = dv.split('-').map(Number);
    const city = cs.city || DEFAULT_PLACE;
    const c = J.compute({ year, month, day, hour: 9, minute: 0, lat: city.lat, lon: city.lon, tzMinutes: cs.offset(year, month, day) });
    const bNak = Number($('#tb-nak').value) || 0, bRashi = Number($('#tb-rashi').value) || 0;
    const tNak = c.P.Moon.nak, tRashi = c.P.Moon.sign;

    const taraIdx = (tNak - bNak + 27) % 9;
    const [tName, tTone, tDesc] = TARAS[taraIdx];
    const chPos = (tRashi - bRashi + 12) % 12 + 1;
    const chGood = [1, 3, 6, 7, 10, 11].includes(chPos);
    const chTone = chGood ? 'good' : chPos === 8 ? 'bad' : 'warn';
    const chDesc = chPos === 8 ? 'Chandrashtama (8th Moon) — stay calm, avoid rush and big decisions.' : chGood ? `Auspicious Chandra Bala (${chPos}th from Janma Rashi).` : `Moderate/Cautious Chandra Bala (${chPos}th from Janma Rashi).`;

    const span = (c.panchang.sunset - c.panchang.sunrise) / 8;
    const slots = GOWRI_DAY[c.panchang.varaIdx].map((label, i) => {
      const s = c.panchang.sunrise + i * span, e = s + span;
      const ok = !!GOOD_GOWRI[label];
      return `<tr><td class="num">${hm(s)} – ${hm(e)}</td><td><b>${label}</b></td><td><span class="tag ${ok ? 'good' : 'bad'}">${ok ? 'Nalla Neram (Good)' : 'Avoid'}</span></td></tr>`;
    }).join('');

    $('#tb-res').innerHTML = `
      <div class="grid2" style="margin-top:18px">
        <div class="card" style="padding:18px">
          <p class="eyebrow">Tara Bala (${taraIdx + 1} of 9)</p>
          <h2 style="margin:4px 0">${esc(tName)} Tara</h2>
          <p><span class="tag ${tTone}">${tTone === 'good' ? 'Auspicious' : tTone === 'bad' ? 'Avoid / Caution' : 'Neutral'}</span></p>
          <p class="muted" style="margin-top:8px">Today's Nakshatra: <b>${esc(J.NAK[tNak])}</b> · ${esc(tDesc)}</p>
        </div>
        <div class="card" style="padding:18px">
          <p class="eyebrow">Chandra Bala</p>
          <h2 style="margin:4px 0">${chPos}th House from Moon</h2>
          <p><span class="tag ${chTone}">${chGood ? 'Favourable' : chPos === 8 ? 'Chandrashtama' : 'Moderate'}</span></p>
          <p class="muted" style="margin-top:8px">Today's Moon: ${rg(tRashi, 'rg sm')}<b>${esc(rn(tRashi))}</b> · ${esc(chDesc)}</p>
        </div>
      </div>
      <div class="card" style="padding:18px;margin-top:18px">
        <h3>Gowri Nalla Neram — ${esc(c.panchang.vara)} (${esc(dv)})</h3>
        <div class="table-wrap"><table class="table">
          <thead><tr><th>Time (IST)</th><th>Gowri Period</th><th>Status</th></tr></thead>
          <tbody>${slots}</tbody>
        </table></div>
      </div>`;
  }

  readyHooks.push(() => {
    const J = window.Jyotish;
    if (J) {
      $('#tb-nak').innerHTML = J.NAK.map((n, i) => `<option value="${i}">${i + 1}. ${esc(n)}</option>`).join('');
      $('#tb-rashi').innerHTML = J.SIGNS.map((_, i) => `<option value="${i}">${i + 1}. ${esc(rn(i))}</option>`).join('');
    }
    if (typeof wireSaved === 'function') {
      wireSaved('#tb-saved', {
        onPick(ch) {
          if (!J || !ch) return;
          const comp = J.compute({ year: ch.year, month: ch.month, day: ch.day, hour: ch.hour, minute: ch.minute, lat: ch.lat, lon: ch.lon, tzMinutes: ch.tzMinutes || 330 });
          $('#tb-nak').value = String(comp.P.Moon.nak);
          $('#tb-rashi').value = String(comp.P.Moon.sign);
          run();
        }
      });
    }
    $('#tb-form').addEventListener('submit', e => { e.preventDefault(); run(); });
    run();
  });
})();
