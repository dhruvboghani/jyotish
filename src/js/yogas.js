/* Yoga & Raj Yoga Analyzer */
(() => {
  const form = $('#yg-form'), res = $('#yg-res');
  if (!form || !res) return;

  const ygCity = cityPicker(() => {});
  bindSavedKundali('#yg-saved', b => {
    $('#yg-name').value = b.name || '';
    $('#yg-date').value = isoDay(b.year, b.month, b.day);
    $('#yg-time').value = `${pad(b.hour)}:${pad(b.minute)}`;
    if (b.placeLabel) ygCity.set({ name: b.placeLabel, lat: b.lat, lon: b.lon, tz: 'Asia/Kolkata' });
  });

  form.addEventListener('submit', e => {
    e.preventDefault();
    if (!window.Jyotish) {
      alert('Astrology calculation engine is loading, please try again in a moment.');
      return;
    }
    const dateVal = $('#yg-date').value, timeVal = $('#yg-time').value || '12:00';
    if (!dateVal) { alert('Please enter date of birth'); return; }

    const c = ygCity.city || DEFAULT_PLACE;
    const [y, m, d] = dateVal.split('-').map(Number);
    const [hh, mm] = timeVal.split(':').map(Number);
    const tzMinutes = tzOffsetMinutes(c.tz || 'Asia/Kolkata', y, m, d, hh, mm);

    const out = window.Jyotish.compute({ year: y, month: m, day: d, hour: hh, minute: mm, lat: c.lat, lon: c.lon, tzMinutes });
    const P = out.P, lagnaSign = out.lagna.sign, lordOf = h => SIGN_LORD[(lagnaSign + h - 1) % 12];

    const yogas = [];

    // 1. Gajakesari Yoga
    const jFromM = (P.Jupiter.sign - P.Moon.sign + 12) % 12 + 1;
    if ([1, 4, 7, 10].includes(jFromM)) {
      yogas.push({ name: 'Gajakesari Yoga (गजकेसरी योग)', cat: 'Raj Yoga', desc: 'Jupiter is in a Kendra (1st, 4th, 7th, or 10th) from the Moon. Bestows noble character, public respect, lasting prosperity, and intellectual eloquence.' });
    }

    // 2. Budhaditya Yoga
    if (P.Sun.sign === P.Mercury.sign && Math.abs(P.Sun.deg - P.Mercury.deg) > 3) {
      yogas.push({ name: 'Budhaditya Yoga (बुधादित्य योग)', cat: 'Intellect & Status', desc: 'Sun and Mercury conjunct in the same sign without severe combustion. Confers sharp intellect, administrative flair, and mathematical brilliance.' });
    }

    // 3. Panch Mahapurusha Yogas
    const isKendra = h => [1, 4, 7, 10].includes(h);
    if (isKendra(P.Mars.house) && [0, 7, 9].includes(P.Mars.sign)) {
      yogas.push({ name: 'Ruchaka Yoga (रुचक योग - मंगल)', cat: 'Maha Purusha Yoga', desc: 'Mars is in a Kendra in own or exaltation sign. Grants immense courage, athletic vitality, land/property ownership, and tactical leadership.' });
    }
    if (isKendra(P.Mercury.house) && [2, 5].includes(P.Mercury.sign)) {
      yogas.push({ name: 'Bhadra Yoga (भद्र योग - बुध)', cat: 'Maha Purusha Yoga', desc: 'Mercury is in a Kendra in Gemini or Virgo. Confers exceptional analytical intellect, scholarly eloquence, and commercial success.' });
    }
    if (isKendra(P.Jupiter.house) && [3, 8, 11].includes(P.Jupiter.sign)) {
      yogas.push({ name: 'Hamsa Yoga (हंस योग - गुरु)', cat: 'Maha Purusha Yoga', desc: 'Jupiter is in a Kendra in Cancer, Sagittarius, or Pisces. Bestows noble wisdom, spiritual purity, righteous conduct, and high societal reverence.' });
    }
    if (isKendra(P.Venus.house) && [1, 6, 11].includes(P.Venus.sign)) {
      yogas.push({ name: 'Malavya Yoga (मालव्य योग - शुक्र)', cat: 'Maha Purusha Yoga', desc: 'Venus is in a Kendra in Taurus, Libra, or Pisces. Grants aesthetic mastery, luxurious conveyances, charm, artistic flair, and domestic bliss.' });
    }
    if (isKendra(P.Saturn.house) && [6, 9, 10].includes(P.Saturn.sign)) {
      yogas.push({ name: 'Sasa Yoga (शश योग - शनि)', cat: 'Maha Purusha Yoga', desc: 'Saturn is in a Kendra in Libra, Capricorn, or Aquarius. Grants iron discipline, authority over masses, organizational perseverance, and enduring legacy.' });
    }

    // 4. Dharma-Karmadhipati Yoga
    const l9 = lordOf(9), l10 = lordOf(10);
    if (P[l9] && P[l10] && (P[l9].sign === P[l10].sign || P[l9].house === 10 || P[l10].house === 9)) {
      yogas.push({ name: 'Dharma-Karmadhipati Yoga (धर्म-कर्माधिपति योग)', cat: 'Supreme Raj Yoga', desc: 'Lords of the 9th (fortune) and 10th (career) houses are intimately connected. One of the highest yogas for career fame, executive power, and public triumph.' });
    }

    // 5. Vipareeta Raj Yoga
    const dusthana = [6, 8, 12];
    const l6 = lordOf(6), l8 = lordOf(8), l12 = lordOf(12);
    if (dusthana.includes(P[l6].house) || dusthana.includes(P[l8].house) || dusthana.includes(P[l12].house)) {
      yogas.push({ name: 'Vipareeta Raj Yoga (विपरीत राजयोग)', cat: 'Crisis into Triumph', desc: 'Lords of challenging dusthana houses occupy dusthana houses. Turns competitive crises and unexpected twists into sudden breakthroughs.' });
    }

    // 6. Amala Yoga
    const bIn10 = out.planets.filter(p => p.house === 10 && ['Jupiter', 'Venus', 'Mercury'].includes(p.name));
    if (bIn10.length) {
      yogas.push({ name: 'Amala Yoga (अमला योग)', cat: 'Stainless Reputation', desc: 'Natural benefic planet occupies the 10th house of career. Bestows unblemished professional reputation, ethical success, and enduring respect.' });
    }

    // Classical insights: Vargottama/Pushkara, Functional nature, Jaimini, Planet conditions
    const PUSHKARA_NAV = [[6, 8], [2, 4], [5, 7], [0, 2]];
    const PUSHKARA_BHAGA = [21, 14, 24, 7];
    const SEVEN = ['Sun', 'Moon', 'Mars', 'Mercury', 'Jupiter', 'Venus', 'Saturn'];
    const CHARA_K = ['AK (Atmakaraka)', 'AmK (Amatyakaraka)', 'BK (Bhratrukaraka)', 'MK (Matrukaraka)', 'PK (Putrakaraka)', 'GK (Gnatikaraka)', 'DK (Darakaraka)'];
    const baladi = (s, d) => { const odd = (s % 2) === 0; const b = Math.min(4, Math.floor(d / 6)); return (odd ? ['Bala', 'Kumara', 'Yuva', 'Vriddha', 'Mrita'] : ['Mrita', 'Vriddha', 'Yuva', 'Kumara', 'Bala'])[b]; };
    const badges = out.planets.map(p => {
      const navIdx = Math.floor(p.deg / (10 / 3));
      const vargottama = p.sign === p.navamsa;
      const pushkara = PUSHKARA_NAV[p.sign % 4].includes(navIdx);
      const bhaga = Math.abs(p.deg - PUSHKARA_BHAGA[p.sign % 4]) <= 1;
      return { name: p.name, vargottama, pushkara, bhaga, avastha: baladi(p.sign, p.deg), dignity: p.dignity || 'Neutral', combust: p.combust, retro: p.retro, house: p.house, sign: p.sign, deg: p.deg };
    });
    const karakas = out.planets.filter(p => SEVEN.includes(p.name)).sort((a, b) => b.deg - a.deg).map((p, i) => ({ label: CHARA_K[i], name: p.name, deg: p.deg, sign: p.sign, house: p.house }));
    const arudha = hNum => {
      const hSign = (lagnaSign + hNum - 1) % 12, lName = SIGN_LORD[hSign], lp = P[lName];
      if (!lp) return hSign;
      let al = (lp.sign + (lp.sign - hSign + 12) % 12) % 12;
      const rel = (al - hSign + 12) % 12;
      if (rel === 0 || rel === 6) al = (al + 9) % 12;
      return al;
    };
    const alSign = arudha(1), ulSign = arudha(12);
    // #9 Sidereal vs Tropical ("Why did my sign change?")
    const sunTropLon = (P.Sun.lon + (out.ayanamsa || 24.1)) % 360;
    const moonTropLon = (P.Moon.lon + (out.ayanamsa || 24.1)) % 360;
    const ascTropLon = (out.asc + (out.ayanamsa || 24.1)) % 360;
    const stRows = [
      ['Sun', P.Sun.sign, Math.floor(sunTropLon / 30)],
      ['Moon', P.Moon.sign, Math.floor(moonTropLon / 30)],
      ['Lagna', lagnaSign, Math.floor(ascTropLon / 30)]
    ];
    // #19 Solar Upagrahas
    const n360 = x => ((x % 360) + 360) % 360;
    const dhooma = n360(P.Sun.lon + 133 + 20 / 60);
    const vyatipata = n360(360 - dhooma);
    const parivesha = n360(vyatipata + 180);
    const indrachapa = n360(360 - parivesha);
    const upaketu = n360(indrachapa + 16 + 40 / 60);
    const upagrahas = [['Dhooma', dhooma], ['Vyatipata', vyatipata], ['Parivesha', parivesha], ['Indrachapa', indrachapa], ['Upaketu', upaketu]];
    // #20 Bhava Chalit (cuspal house shift)
    const chalitShifts = out.planets.map(p => {
      const ch = Math.floor(n360(p.lon - (out.asc - 15)) / 30) + 1;
      return { name: p.name, rashiH: p.house, chalitH: ch, shifted: ch !== p.house };
    });
    const fnBenefics = [], fnMalefics = [], yogakarakas = [];
    const kendras = new Set([1, 4, 7, 10]), trikonas = new Set([1, 5, 9]), dusthanas = new Set([6, 8, 12]);
    for (const p of SEVEN) {
      const hs = [];
      for (let h = 1; h <= 12; h++) if (SIGN_LORD[(lagnaSign + h - 1) % 12] === p) hs.push(h);
      const hasK = hs.some(h => h !== 1 && kendras.has(h)), hasT = hs.some(h => trikonas.has(h)), hasD = hs.some(h => dusthanas.has(h));
      if (hasK && hasT) { yogakarakas.push(p); fnBenefics.push(p); }
      else if (hasT && !hasD) fnBenefics.push(p);
      else if (hasD && !hasT) fnMalefics.push(p);
    }

    res.innerHTML = `
      <div class="yogas-results reveal" style="margin-top:1.5rem;">
        <div class="card pq-verdict good">
          <span class="eyebrow">${esc(out.avakahada.rashi)} Rashi · ${esc(out.avakahada.nak)} Nakshatra</span>
          <h2>${yogas.length} Auspicious Yogas Detected</h2>
          <p>Planetary combinations present in your birth chart that shape your strengths, wealth, and destiny.</p>
        </div>

        <div class="card details-card reveal" style="margin-top:1.5rem;">
          <div class="details-card-header" style="display:flex;flex-wrap:wrap;gap:0.75rem;justify-content:space-between;align-items:center;">
            <div>
              <h3>Detailed Analysis of Formed Yogas</h3>
              <p class="muted small">Classical Vedic combinations with planetary impact on personality, wealth, and status.</p>
            </div>
            <input type="search" id="yg-search" placeholder="${esc(t('classical.searchPh'))}" style="max-width:260px;" aria-label="${esc(t('classical.searchPh'))}">
          </div>
          <ul class="factor-list" id="yg-list">
            ${yogas.map(y => `
              <li class="good" data-text="${esc((y.name + ' ' + y.cat + ' ' + y.desc).toLowerCase())}" style="align-items:flex-start;">
                ${toneIcon('good')}
                <div>
                  <div style="display:flex;align-items:center;gap:0.5rem;">
                    <strong>${esc(y.name)}</strong>
                    <span class="tag gold">${esc(y.cat)}</span>
                  </div>
                  <p class="small muted" style="margin:0.25rem 0 0;">${esc(y.desc)}</p>
                </div>
              </li>
            `).join('')}
          </ul>
        </div>

        <div class="card details-card reveal" style="margin-top:1.5rem;">
          <h3>${esc(t('classical.insightsH'))}</h3>
          <div class="facts" style="margin-top:12px">
            <div class="fact"><div><dt>${esc(t('classical.yogakaraka'))}</dt><dd>${esc(yogakarakas.map(gn).join(', ') || t('classical.none'))}</dd></div></div>
            <div class="fact"><div><dt>${esc(t('classical.fnBenefics'))}</dt><dd>${esc(fnBenefics.map(gn).join(', ') || '—')}</dd></div></div>
            <div class="fact"><div><dt>${esc(t('classical.fnMalefics'))}</dt><dd>${esc(fnMalefics.map(gn).join(', ') || '—')}</dd></div></div>
            <div class="fact"><div><dt>${esc(t('classical.alUl'))}</dt><dd>AL: ${esc(rn(alSign))} · UL: ${esc(rn(ulSign))}</dd></div></div>
          </div>
        </div>

        <div class="card tbl-card reveal" style="margin-top:1.5rem;">
          <h3 style="padding:14px 16px 0;">${esc(t('classical.condH'))}</h3>
          <table><thead><tr><th>${esc(t('classical.planet'))}</th><th>${esc(t('classical.houseDeg'))}</th><th>${esc(t('classical.dignity'))}</th><th>${esc(t('classical.avastha'))}</th><th>${esc(t('classical.flags'))}</th></tr></thead><tbody>
            ${badges.map(b => `<tr><td>${g(b.name, 'gimg sm')}<b>${esc(gn(b.name))}</b></td><td class="num">H${b.house} · ${esc(rn(b.sign))} ${b.deg.toFixed(1)}°</td><td>${esc(b.dignity)}</td><td>${esc(b.avastha)}</td><td>${[b.vargottama ? `<span class="tag gold">${esc(t('classical.vargottama'))}</span>` : '', b.pushkara ? `<span class="tag good">${esc(t('classical.pushkara'))}</span>` : '', b.bhaga ? `<span class="tag good">${esc(t('classical.bhaga'))}</span>` : '', b.retro ? '<span class="tag">R</span>' : '', b.combust ? `<span class="tag bad">${esc(t('classical.combust'))}</span>` : ''].filter(Boolean).join(' ') || '—'}</td></tr>`).join('')}
          </tbody></table>
        </div>

        <div class="card tbl-card reveal" style="margin-top:1.5rem;">
          <h3 style="padding:14px 16px 0;">${esc(t('classical.jaiminiH'))}</h3>
          <table><thead><tr><th>${esc(t('classical.karaka'))}</th><th>${esc(t('classical.planet'))}</th><th>${esc(t('classical.signDeg'))}</th><th>${esc(t('classical.house'))}</th></tr></thead><tbody>
            ${karakas.map(k => `<tr><td><b>${esc(k.label)}</b></td><td>${g(k.name, 'gimg sm')}${esc(gn(k.name))}</td><td class="num">${esc(rn(k.sign))} ${k.deg.toFixed(2)}°</td><td class="num">H${k.house}</td></tr>`).join('')}
          </tbody></table>
        </div>

        <div class="card tbl-card reveal" style="margin-top:1.5rem;">
          <h3 style="padding:14px 16px 0;">${esc(t('classical.stH'))}</h3>
          <p class="muted small" style="padding:0 16px;">${esc(t('classical.offset'))}: <b>${(out.ayanamsa || 24.1).toFixed(2)}°</b></p>
          <table><thead><tr><th>${esc(t('classical.point'))}</th><th>${esc(t('classical.sidereal'))}</th><th>${esc(t('classical.tropical'))}</th><th>${esc(t('classical.status'))}</th></tr></thead><tbody>
            ${stRows.map(([lbl, ss, ts]) => `<tr><td><b>${esc(lbl)}</b></td><td>${esc(rn(ss))}</td><td>${esc(rn(ts))}</td><td>${ss !== ts ? `<span class="tag gold">${esc(t('classical.changed'))}</span>` : `<span class="tag">${esc(t('classical.same'))}</span>`}</td></tr>`).join('')}
          </tbody></table>
        </div>

        <div class="card tbl-card reveal" style="margin-top:1.5rem;">
          <h3 style="padding:14px 16px 0;">${esc(t('classical.chalitH'))}</h3>
          <table><thead><tr><th>${esc(t('classical.planet'))}</th><th>${esc(t('classical.rashiHouse'))}</th><th>${esc(t('classical.chalitHouse'))}</th><th>${esc(t('classical.status'))}</th></tr></thead><tbody>
            ${chalitShifts.map(c => `<tr><td>${g(c.name, 'gimg sm')}<b>${esc(gn(c.name))}</b></td><td class="num">H${c.rashiH}</td><td class="num">H${c.chalitH}</td><td>${c.shifted ? `<span class="tag gold">${esc(t('classical.shifted'))}</span>` : `<span class="tag">${esc(t('classical.same'))}</span>`}</td></tr>`).join('')}
          </tbody></table>
          <p class="muted small" style="padding:10px 16px 14px;"><b>${esc(t('classical.upagrahas'))}:</b> ${upagrahas.map(([n, lon]) => `${esc(n)}: ${esc(rn(Math.floor(lon / 30)))} ${(lon % 30).toFixed(1)}°`).join(' · ')}</p>
        </div>
      </div>
    `;
    const ygSearch = $('#yg-search');
    if (ygSearch) ygSearch.addEventListener('input', () => {
      const q = ygSearch.value.trim().toLowerCase();
      res.querySelectorAll('#yg-list > li').forEach(li => { li.hidden = Boolean(q && !li.dataset.text.includes(q)); });
    });
    observeReveals();
    res.scrollIntoView({ behavior: 'smooth', block: 'start' });
  });
})();
