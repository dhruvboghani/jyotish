/* KP System (Krishnamurti Paddhati): KP Ayanamsa, 12 Cuspal Sub-Lords, Planet Significators & 1-249 Horary */
(() => {
  const cs = cityPicker(() => {});
  const dEl = $('#kp-date');
  if (dEl && !dEl.value) { const n = new Date(); dEl.value = `${n.getFullYear() - 25}-06-15`; }

  const KP_ORDER = ['Ketu', 'Venus', 'Sun', 'Moon', 'Mars', 'Rahu', 'Jupiter', 'Saturn', 'Mercury'];
  const KP_YRS = { Ketu: 7, Venus: 20, Sun: 6, Moon: 10, Mars: 7, Rahu: 18, Jupiter: 16, Saturn: 19, Mercury: 17 };
  const NAK_SPAN = 360 / 27;

  function subLordOf(deg) {
    const d = ((deg % 360) + 360) % 360;
    const nakIdx = Math.floor(d / NAK_SPAN);
    const starLord = KP_ORDER[nakIdx % 9];
    const startIdx = nakIdx % 9;
    let rem = d - nakIdx * NAK_SPAN;
    for (let i = 0; i < 9; i++) {
      const p = KP_ORDER[(startIdx + i) % 9];
      const span = NAK_SPAN * (KP_YRS[p] / 120);
      if (rem <= span + 1e-9 || i === 8) return { starLord, subLord: p, nakIdx };
      rem -= span;
    }
    return { starLord, subLord: starLord, nakIdx };
  }

  function run() {
    const J = window.Jyotish; if (!J) return;
    const [yr, mo, dy] = ($('#kp-date').value || '1998-06-15').split('-').map(Number);
    const [hr, mn] = ($('#kp-time').value || '12:00').split(':').map(Number);
    const loc = cs.city || DEFAULT_PLACE;
    const horary = parseInt($('#kp-horary').value, 10);
    const useHorary = Number.isFinite(horary) && horary >= 1 && horary <= 249;

    const birth = { year: yr, month: mo, day: dy, hour: hr, minute: mn, lat: loc.lat, lon: loc.lon, tzMinutes: cs.offset(yr, mo, dy) };
    const k = J.compute(birth);
    const kpShift = -0.1; // KP New Ayanamsa offset vs Lahiri (~6 arcmin)
    const ascLon = useHorary ? ((horary - 1) * (360 / 249)) : ((k.lagna.lon + kpShift + 360) % 360);
    const cusps = Array.from({ length: 12 }, (_, i) => {
      const lon = (ascLon + i * 30) % 360;
      const sg = Math.floor(lon / 30);
      const sl = J.SIGN_LORD[sg];
      const { starLord, subLord } = subLordOf(lon);
      return { h: i + 1, lon, sg, signLord: sl, starLord, subLord };
    });

    const pRows = J.PLANETS.map(p => {
      const pLon = (k.planets[p].lon + kpShift + 360) % 360;
      const sg = Math.floor(pLon / 30);
      const house = Math.floor(((pLon - ascLon + 360) % 360) / 30) + 1;
      const { starLord, subLord } = subLordOf(pLon);
      const owned = [];
      for (let h = 0; h < 12; h++) if (J.SIGN_LORD[(Math.floor(ascLon / 30) + h) % 12] === p) owned.push(h + 1);
      return `<tr><td>${g(p, 'gimg sm')}<b>${esc(gn(p))}</b></td><td class="num">${esc(rn(sg))} ${(pLon % 30).toFixed(2)}°</td><td class="num">H${house}</td><td>${esc(gn(starLord))}</td><td><span class="tag gold">${esc(gn(subLord))}</span></td><td class="num">${esc([...new Set([house, ...owned])].sort((a, b) => a - b).join(', '))}</td></tr>`;
    }).join('');

    const cRows = cusps.map(c => `<tr><td class="num"><b>House ${c.h}</b></td><td>${rg(c.sg, 'rg sm')} ${esc(rn(c.sg))} ${(c.lon % 30).toFixed(2)}°</td><td>${esc(gn(c.signLord))}</td><td>${esc(gn(c.starLord))}</td><td><span class="tag gold">${esc(gn(c.subLord))}</span></td></tr>`).join('');

    const nowMs = Date.now(), wd = new Date(nowMs + 330 * 60000).getUTCDay();
    const dayLord = ['Sun', 'Moon', 'Mars', 'Mercury', 'Jupiter', 'Venus', 'Saturn'][wd];
    const nowTr = J.transit(nowMs / 86400000 + 2440587.5).lon;
    const moonSub = subLordOf(nowTr.Moon);

    $('#kp-res').innerHTML = `
      <section class="card pad">
        <p class="eyebrow">${useHorary ? `KP Horary #${horary}` : 'KP Natal System'}</p>
        <h2>${esc($('#kp-name').value.trim() || t('res.defaultName'))}</h2>
        <div class="facts" style="margin-top:12px">
          <div class="fact"><span class="ic">${rg(Math.floor(ascLon / 30), 'rg')}</span><div><dt>KP Lagna / Cusp 1</dt><dd>${esc(rn(Math.floor(ascLon / 30)))} (${esc(gn(cusps[0].subLord))} Sub)</dd></div></div>
          <div class="fact"><span class="ic">${g(dayLord, 'gimg')}</span><div><dt>Ruling Planets (Now)</dt><dd>Day: ${esc(gn(dayLord))} · Moon Star: ${esc(gn(moonSub.starLord))}</dd></div></div>
        </div>
      </section>
      <h2 class="sub-h">12 Cuspal Sub-Lords (Bhava Sandhi)</h2>
      <div class="card tbl-card"><table><thead><tr><th>Cusp</th><th>Sign &amp; Degree</th><th>Sign Lord</th><th>Star Lord</th><th>Sub-Lord</th></tr></thead><tbody>${cRows}</tbody></table></div>
      <h2 class="sub-h">KP Planets &amp; House Significators</h2>
      <div class="card tbl-card"><table><thead><tr><th>Planet</th><th>KP Position</th><th>Occ.</th><th>Star Lord</th><th>Sub-Lord</th><th>Signifies Houses</th></tr></thead><tbody>${pRows}</tbody></table></div>`;
  }

  $('#kp-form').addEventListener('submit', e => { e.preventDefault(); run(); });
  bindSavedKundali('#kp-saved', b => {
    $('#kp-name').value = b.name || '';
    $('#kp-date').value = isoDay(b.year, b.month, b.day);
    $('#kp-time').value = `${pad(b.hour)}:${pad(b.minute)}`;
    if (b.placeLabel || b.placeName) cs.set({ name: b.placeLabel || b.placeName, region: b.region || '', lat: b.lat, lon: b.lon, tz: b.zone || 'Asia/Kolkata' });
    run();
  });
  readyHooks.push(() => { if ($('#kp-date').value) run(); });
})();
