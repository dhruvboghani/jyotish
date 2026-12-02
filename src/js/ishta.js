/* Interactive Ishta Devata & Jaimini Karaka Finder */
(() => {
  const cs = cityPicker(() => {});
  const dEl = $('#is-date');
  if (dEl && !dEl.value) { const n = new Date(); dEl.value = `${n.getFullYear() - 25}-06-15`; }

  const DEITY = {
    Sun: { name: 'Lord Surya / Sri Rama / Shiva', mantra: 'ॐ घृणि सूर्याय नमः', note: 'Worship of Surya, Sri Rama, or Lord Shiva awakens inner clarity, leadership, and dharma.' },
    Moon: { name: 'Goddess Parvati / Sri Krishna / Shiva', mantra: 'ॐ सों सोमाय नमः', note: 'Devotion to Devi, Sri Krishna, or Somnath Shiva brings emotional peace and intuition.' },
    Mars: { name: 'Lord Hanuman / Kartikeya / Narasimha', mantra: 'ॐ क्रां क्रीं क्रौं सः भौमाय नमः', note: 'Hanuman Chalisa or Kartikeya worship channels courage, protection, and decisive energy.' },
    Mercury: { name: 'Lord Vishnu / Sri Krishna / Ganesha', mantra: 'ॐ नमो भगवते वासुदेवाय', note: 'Worship of Lord Vishnu or Ganesha sharpens wisdom, speech, and righteous discernment.' },
    Jupiter: { name: 'Lord Dakshinamurthy / Vishnu / Brihaspati', mantra: 'ॐ बृं बृहस्पतये नमः', note: 'Guru, Dattatreya, or Vishnu worship deepens spiritual knowledge, grace, and guidance.' },
    Venus: { name: 'Goddess Lakshmi / Devi / Parashurama', mantra: 'ॐ श्रीं महालक्ष्म्यै नमः', note: 'Worship of Mahalakshmi or Devi nurtures harmony, devotion, and refined prosperity.' },
    Saturn: { name: 'Lord Shiva / Hanuman / Shani Dev', mantra: 'ॐ नमः शिवाय', note: 'Shiva or Hanuman bhakti transforms karmic discipline into steady spiritual strength.' },
    Rahu: { name: 'Goddess Durga / Bhairava / Varaha', mantra: 'ॐ दुं दुर्गायै नमः', note: 'Durga Saptashati or Bhairava worship protects against illusion and grants fearless insight.' },
    Ketu: { name: 'Lord Ganesha / Matsya Avatar / Shiva', mantra: 'ॐ गं गणपतये नमः', note: 'Ganesha worship guides moksha, intuition, and detachment from unnecessary worry.' }
  };

  function run() {
    const J = window.Jyotish; if (!J) return;
    const dv = $('#is-date').value, tv = $('#is-time').value || '12:00';
    if (!dv) return;
    const [year, month, day] = dv.split('-').map(Number), [hour, minute] = tv.split(':').map(Number);
    const c = J.compute({ year, month, day, hour, minute, lat: (cs.city || DEFAULT_PLACE).lat, lon: (cs.city || DEFAULT_PLACE).lon, tzMinutes: cs.offset(year, month, day) });
    const seven = c.planets.filter(p => !['Rahu', 'Ketu'].includes(p.name)).sort((a, b) => b.deg - a.deg);
    const ak = seven[0], amk = seven[1];
    const karakamsha = ak.navamsa;
    const house12 = (karakamsha + 11) % 12;
    const occ12 = c.planets.filter(p => p.navamsa === house12).map(p => p.name);
    const ishtaPlanet = occ12[0] || SIGN_LORD[house12];
    const palanaPlanet = SIGN_LORD[(karakamsha + 5) % 12];
    const d = DEITY[ishtaPlanet] || DEITY.Sun;

    $('#is-res').innerHTML = `
      <section class="card profile" style="margin-top:20px">
        <div>
          <p class="eyebrow">${esc(t('ishtaTool.eye'))}</p>
          <h2>${esc(d.name)}</h2>
          <p class="muted">${esc(d.note)}</p>
          <p class="mono" style="margin-top:12px"><strong>Mantra:</strong> ${esc(d.mantra)}</p>
        </div>
        <div class="facts">
          <div class="fact"><span class="ic">${g(ak.name, 'gimg')}</span><div><dt>Atmakaraka (Soul)</dt><dd>${esc(gn(ak.name))} (${ak.deg.toFixed(2)}°)</dd></div></div>
          <div class="fact"><span class="ic">${g(amk.name, 'gimg')}</span><div><dt>Amatyakaraka (Career)</dt><dd>${esc(gn(amk.name))} (${amk.deg.toFixed(2)}°)</dd></div></div>
          <div class="fact"><span class="ic">${rg(karakamsha, 'rg')}</span><div><dt>Karakamsha (D9 AK)</dt><dd>${esc(rn(karakamsha))}</dd></div></div>
          <div class="fact"><span class="ic">${g(ishtaPlanet, 'gimg')}</span><div><dt>12th from Karakamsha</dt><dd>${esc(rn(house12))} · ${esc(gn(ishtaPlanet))}</dd></div></div>
        </div>
      </section>
      <section class="card pad prose" style="margin-top:20px">
        <h2 class="h3">Jaimini Chara Karakas &amp; Palana Devata</h2>
        <p><strong>Palana Devata (Sustainer):</strong> ${g(palanaPlanet, 'gimg sm')}${esc(gn(palanaPlanet))} (${esc((DEITY[palanaPlanet] || {}).name || '')}) — supports material stability and daily sustenance.</p>
        <p class="muted small">Note: Ishta Devata is traditionally seen from the 12th house from Karakamsha (the Navamsha sign of your highest-degree planet, Atmakaraka).</p>
      </section>`;
  }

  $('#is-form').addEventListener('submit', e => { e.preventDefault(); run(); });
  bindSavedKundali('#is-saved', b => {
    $('#is-name').value = b.name || '';
    $('#is-date').value = isoDay(b.year, b.month, b.day);
    $('#is-time').value = `${pad(b.hour)}:${pad(b.minute)}`;
    if (b.placeLabel || b.placeName) cs.set({ name: b.placeLabel || b.placeName, region: b.region || '', lat: b.lat, lon: b.lon, tz: b.zone || 'Asia/Kolkata' });
    run();
  });
  readyHooks.push(() => { if ($('#is-date').value) run(); });
})();
