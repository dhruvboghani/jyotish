/* KP System (Krishnamurti Paddhati): KP Ayanamsa, Placidus Cuspal Sub-Lords, A/B/C/D Significators, Ruling Planets & 1-249 Horary */
(() => {
  const cs = cityPicker(() => {});
  const dEl = $('#kp-date');
  if (dEl && !dEl.value) { const n = new Date(); dEl.value = `${n.getFullYear() - 25}-06-15`; }

  const D2R = Math.PI / 180, R2D = 180 / Math.PI;
  const KP_OFFSET = 0.0958; // KP (Krishnamurti) = Lahiri − 0°5′45″
  const KP_ORDER = ['Ketu', 'Venus', 'Sun', 'Moon', 'Mars', 'Rahu', 'Jupiter', 'Saturn', 'Mercury'];
  const KP_YRS = { Ketu: 7, Venus: 20, Sun: 6, Moon: 10, Mars: 7, Rahu: 18, Jupiter: 16, Saturn: 19, Mercury: 17 };
  const NAK_SPAN = 360 / 27;
  const sin = x => Math.sin(x * D2R), cos = x => Math.cos(x * D2R), tan = x => Math.tan(x * D2R);

  function lords(deg) {
    const J = window.Jyotish;
    const d = J.norm(deg);
    const sign = Math.floor(d / 30);
    const nakIdx = Math.floor(d / NAK_SPAN);
    const starIdx = nakIdx % 9;
    let off = d - nakIdx * NAK_SPAN, subIdx = starIdx;
    for (let k = 0; k < 9; k++) {
      subIdx = (starIdx + k) % 9;
      const len = NAK_SPAN * KP_YRS[KP_ORDER[subIdx]] / 120;
      if (off < len || k === 8) break;
      off -= len;
    }
    return { sign: J.SIGN_LORD[sign], star: KP_ORDER[starIdx], sub: KP_ORDER[subIdx], signIdx: sign, nakIdx };
  }

  // Ecliptic longitude of the point on the ecliptic with right ascension `ra`
  function eclFromRa(ra, eps) {
    return window.Jyotish.norm(Math.atan2(sin(ra), cos(ra) * cos(eps)) * R2D);
  }

  // Placidus (semi-arc) cusps (tropical). Matches lib/kp.js.
  function placidus(jdUT, lat, lon) {
    const J = window.Jyotish;
    const a = J.ascendant(jdUT, lat, lon), ramc = a.lst, eps = a.eps;
    const cusp = (fraction, above) => {
      let lam = eclFromRa(ramc + (above ? 90 * fraction : 180 - 90 * fraction), eps);
      for (let i = 0; i < 30; i++) {
        const dec = Math.asin(sin(eps) * sin(lam)) * R2D;
        const x = tan(lat) * tan(dec);
        const ad = Math.abs(x) >= 1 ? 90 * Math.sign(x) : Math.asin(x) * R2D;
        const ra = above ? ramc + fraction * (90 + ad) : ramc + 180 - fraction * (90 - ad);
        const next = eclFromRa(ra, eps);
        if (Math.abs(J.norm(next - lam + 180) - 180) < 1e-7) { lam = next; break; }
        lam = next;
      }
      return lam;
    };
    const c = new Array(12);
    c[0] = a.asc; c[9] = a.mc;
    c[10] = cusp(1 / 3, true); c[11] = cusp(2 / 3, true);
    c[1] = cusp(2 / 3, false); c[2] = cusp(1 / 3, false);
    for (const i of [0, 1, 2, 9, 10, 11]) c[(i + 6) % 12] = J.norm(c[i] + 180);
    return c;
  }

  // Exact starting longitude of KP Horary number (1..249)
  function horaryAsc(num) {
    let idx = 0;
    for (let nak = 0; nak < 27; nak++) {
      const starIdx = nak % 9;
      let cur = nak * NAK_SPAN;
      for (let k = 0; k < 9; k++) {
        const subIdx = (starIdx + k) % 9;
        const len = NAK_SPAN * KP_YRS[KP_ORDER[subIdx]] / 120;
        const next = cur + len;
        const signA = Math.floor(cur / 30), signB = Math.floor((next - 1e-9) / 30);
        if (signA !== signB) {
          idx++;
          if (idx === num) return cur;
          idx++;
          if (idx === num) return signB * 30;
        } else {
          idx++;
          if (idx === num) return cur;
        }
        cur = next;
      }
    }
    return 0;
  }

  function run() {
    const J = window.Jyotish; if (!J) return;
    const [yr, mo, dy] = ($('#kp-date').value || '1998-06-15').split('-').map(Number);
    const [hr, mn] = ($('#kp-time').value || '12:00').split(':').map(Number);
    const loc = cs.city;
    if (!loc || !isFinite(loc.lat) || !isFinite(loc.lon)) return;
    const tzMinutes = cs.offset(yr, mo, dy);
    const horary = parseInt($('#kp-horary').value, 10);
    const useHorary = Number.isFinite(horary) && horary >= 1 && horary <= 249;

    const birth = { year: yr, month: mo, day: dy, hour: hr, minute: mn, lat: loc.lat, lon: loc.lon, tzMinutes };
    const r = J.compute(birth);
    const trop = J.tropical(r.jd);
    const ay = J.lahiri(trop.jdTT) - KP_OFFSET;

    const cuspsTrop = placidus(r.jd, loc.lat, loc.lon);
    let cusps = cuspsTrop.map(x => J.norm(x - ay));
    if (useHorary) {
      const hAsc = horaryAsc(horary);
      const shift = hAsc - cusps[0];
      cusps = cusps.map(x => J.norm(x + shift));
    }

    const inHouse = lon => {
      for (let h = 0; h < 12; h++) {
        const a = cusps[h], b = cusps[(h + 1) % 12], span = J.norm(b - a);
        if (J.norm(lon - a) < span) return h + 1;
      }
      return 1;
    };

    const planets = J.PLANETS.map(name => {
      const lon = J.norm(trop.lon[name] - ay);
      const l = lords(lon);
      return { name, lon, house: inHouse(lon), ...l, retro: r.P[name] ? r.P[name].retro : false };
    });
    const byName = Object.fromEntries(planets.map(p => [p.name, p]));
    const inStarOf = lord => planets.filter(p => p.star === lord).map(p => p.name);

    const houses = cusps.map((lon, i) => {
      const l = lords(lon);
      const occ = planets.filter(p => p.house === i + 1).map(p => p.name);
      const A = [...new Set(occ.flatMap(inStarOf))];
      const C = inStarOf(l.sign);
      return { house: i + 1, lon, ...l, A, B: occ, C, D: [l.sign] };
    });

    const ownsHouses = name => houses.filter(h => h.sign === name).map(h => h.house);
    const pRows = planets.map(p => {
      const sl = byName[p.star];
      const set = new Set([sl.house, ...ownsHouses(sl.name), p.house, ...ownsHouses(p.name)]);
      const sig = [...set].sort((a, b) => a - b).join(', ');
      return `<tr><td>${g(p.name, 'gimg sm')}<b>${esc(gn(p.name))}${p.retro && p.name !== 'Rahu' && p.name !== 'Ketu' ? ' (R)' : ''}</b></td><td class="num">${esc(rn(p.signIdx))} ${(p.lon % 30).toFixed(2)}°</td><td class="num">H${p.house}</td><td>${esc(gn(p.star))}</td><td><span class="tag gold">${esc(gn(p.sub))}</span></td><td class="num">${esc(sig)}</td></tr>`;
    }).join('');

    const cRows = houses.map(c => {
      const sigs = [
        c.A.length ? `A:${c.A.map(gn).join(',')}` : '',
        c.B.length ? `B:${c.B.map(gn).join(',')}` : '',
        c.C.length ? `C:${c.C.map(gn).join(',')}` : '',
        `D:${c.D.map(gn).join(',')}`
      ].filter(Boolean).join(' · ');
      return `<tr><td class="num"><b>House ${c.house}</b></td><td>${rg(c.signIdx, 'rg sm')} ${esc(rn(c.signIdx))} ${(c.lon % 30).toFixed(2)}°</td><td>${esc(gn(c.sign))}</td><td>${esc(gn(c.star))}</td><td><span class="tag gold">${esc(gn(c.sub))}</span></td><td class="small">${esc(sigs)}</td></tr>`;
    }).join('');

    const nowMs = Date.now();
    const nowJd = nowMs / 86400000 + 2440587.5;
    const nowTrop = J.tropical(nowJd);
    const nowAy = J.lahiri(nowTrop.jdTT) - KP_OFFSET;
    const wd = new Date(nowMs + tzMinutes * 60000).getUTCDay();
    const dayLord = ['Sun', 'Moon', 'Mars', 'Mercury', 'Jupiter', 'Venus', 'Saturn'][wd];
    const rpLagna = lords(J.norm(J.ascendant(nowJd, loc.lat, loc.lon).asc - nowAy));
    const rpMoon = lords(J.norm(nowTrop.lon.Moon - nowAy));

    $('#kp-res').innerHTML = `
      <section class="card pad">
        <p class="eyebrow">${useHorary ? `KP Horary #${horary}` : 'KP Natal System (Placidus)'}</p>
        <h2>${esc($('#kp-name').value.trim() || t('res.defaultName'))}</h2>
        <div class="facts" style="margin-top:12px">
          <div class="fact"><span class="ic">${rg(houses[0].signIdx, 'rg')}</span><div><dt>KP Lagna / Cusp 1</dt><dd>${esc(rn(houses[0].signIdx))} ${(houses[0].lon % 30).toFixed(2)}° (${esc(gn(houses[0].sub))} Sub)</dd></div></div>
          <div class="fact"><span class="ic">${g(dayLord, 'gimg')}</span><div><dt>KP Ayanamsa</dt><dd class="num">${ay.toFixed(4)}° (Lahiri − 0°5′45″)</dd></div></div>
          <div class="fact"><span class="ic">${g(rpLagna.star, 'gimg')}</span><div><dt>Ruling Planets (Lagna)</dt><dd>${esc(gn(rpLagna.sign))} / ${esc(gn(rpLagna.star))} / ${esc(gn(rpLagna.sub))}</dd></div></div>
          <div class="fact"><span class="ic">${g(rpMoon.star, 'gimg')}</span><div><dt>Ruling Planets (Moon &amp; Day)</dt><dd>${esc(gn(dayLord))} · ${esc(gn(rpMoon.sign))} / ${esc(gn(rpMoon.star))} / ${esc(gn(rpMoon.sub))}</dd></div></div>
        </div>
      </section>
      <h2 class="sub-h">12 Placidus Cuspal Sub-Lords &amp; Significators</h2>
      <div class="card tbl-card"><table><thead><tr><th>Cusp</th><th>Sign &amp; Degree</th><th>Sign Lord</th><th>Star Lord</th><th>Sub-Lord</th><th>A/B/C/D</th></tr></thead><tbody>${cRows}</tbody></table></div>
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
