/* Gandmool Nakshatra, Panchak & Bhadra (Vishti Karana) Checker */
(() => {
  const cs = cityPicker(() => {});
  const dEl = $('#gm-date');
  if (dEl && !dEl.value) dEl.value = new Date().toISOString().slice(0, 10);

  const GANDMOOL = {
    0: 'Ashwini — Pada 1–2 need Shanti; Pada 3–4 are milder.',
    8: 'Ashlesha — Classical Gandmool; 27-day Nakshatra Shanti recommended.',
    9: 'Magha — Pada 1–2 sensitive for parents; Shanti brings balance.',
    17: 'Jyeshtha — Strong Gandmool; perform Gandmool Shanti on 27th day.',
    18: 'Moola — Classical Gandmool; Shanti puja recommended within 27 days.',
    26: 'Revati — Pada 4 is sensitive; Shanti puja brings peace and clarity.'
  };
  const PANCHAK_BY_VARA = [
    ['Rog Panchak', 'Sunday start — watch health and avoid medical negligence.'],
    ['Raj Panchak', 'Monday start — auspicious for government, property & career work.'],
    ['Agni Panchak', 'Tuesday start — avoid fire/electrical risks and construction start.'],
    ['Mixed Panchak', 'Wednesday start — generally neutral for routine auspicious work.'],
    ['Mixed Panchak', 'Thursday start — generally neutral for study & spiritual work.'],
    ['Chor Panchak', 'Friday start — avoid travel with valuables and risky financial deals.'],
    ['Mrityu Panchak', 'Saturday start — avoid major new undertakings and risky travel.']
  ];

  function run() {
    const J = window.Jyotish; if (!J) return;
    const dv = $('#gm-date').value, tv = $('#gm-time').value || '12:00';
    if (!dv) return;
    const [year, month, day] = dv.split('-').map(Number), [hour, minute] = tv.split(':').map(Number);
    const city = cs.city || DEFAULT_PLACE;
    const c = J.compute({ year, month, day, hour, minute, lat: city.lat, lon: city.lon, tzMinutes: cs.offset(year, month, day) });
    const nak = c.P.Moon.nak, pada = c.P.Moon.pada, sign = c.P.Moon.sign;

    const isGand = Object.prototype.hasOwnProperty.call(GANDMOOL, nak);
    const isPanchak = c.P.Moon.lon >= 293.3333333; // Dhanishta 2nd half (293°20') to end of Meena (360°)
    const [pName, pNote] = PANCHAK_BY_VARA[c.panchang.varaIdx];
    const isBhadra = c.panchang.karana === 'Vishti';
    const bhadraVaas = [3, 4, 10, 11].includes(sign) ? 'Prithvi (Earth — active caution)' : [0, 1, 2, 7].includes(sign) ? 'Swarg (Heaven — milder)' : 'Patal (Netherworld — milder)';

    $('#gm-res').innerHTML = `
      <div class="grid2" style="margin-top:18px">
        <div class="card" style="padding:18px">
          <p class="eyebrow">1. Gandmool Nakshatra</p>
          <h2 style="margin:4px 0">${esc(J.NAK[nak])} · Pada ${pada}</h2>
          <p><span class="tag ${isGand ? 'warn' : 'good'}">${isGand ? 'Gandmool Present' : 'No Gandmool'}</span></p>
          <p class="muted" style="margin-top:8px">${isGand ? esc(GANDMOOL[nak]) : 'This Nakshatra is not in the 6 Gandmool Nakshatras (Ashwini, Ashlesha, Magha, Jyeshtha, Moola, Revati).'}</p>
        </div>
        <div class="card" style="padding:18px">
          <p class="eyebrow">2. Panchak Status</p>
          <h2 style="margin:4px 0">${isPanchak ? esc(pName) : 'No Panchak'}</h2>
          <p><span class="tag ${isPanchak ? 'warn' : 'good'}">${isPanchak ? 'Panchak Active' : 'Clear of Panchak'}</span></p>
          <p class="muted" style="margin-top:8px">${isPanchak ? esc(pNote) : 'Moon is outside Dhanishta–Revati (293°20′–360°), so Panchak is not active.'}</p>
        </div>
      </div>
      <div class="card" style="padding:18px;margin-top:18px">
        <p class="eyebrow">3. Bhadra (Vishti Karana)</p>
        <h2 style="margin:4px 0">${esc(c.panchang.karana)} Karana</h2>
        <p><span class="tag ${isBhadra ? 'bad' : 'good'}">${isBhadra ? 'Bhadra Active' : 'No Bhadra'}</span></p>
        <p class="muted" style="margin-top:8px">${isBhadra ? `Vishti Karana (Bhadra) is active. Bhadra Vaas: <b>${esc(bhadraVaas)}</b> — postpone auspicious muhurat ceremonies until Bhadra ends.` : 'Current Karana is not Vishti, so Bhadra Dosha is not active.'}</p>
      </div>`;
  }

  $('#gm-form').addEventListener('submit', e => { e.preventDefault(); run(); });
  readyHooks.push(() => { if (typeof wireSaved === 'function') wireSaved('#gm-saved', { date: '#gm-date', time: '#gm-time', cs, run }); run(); });
})();
