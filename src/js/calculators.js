/* Quick Calculators: Moon Sign, Sun Sign, Nakshatra, Lagna, Chaldean & Pythagorean Numerology, Chinese Zodiac & Ghati/Pal */
(() => {
  const cs = cityPicker(() => {});
  const dEl = $('#qc-date');
  if (dEl && !dEl.value) { const n = new Date(); dEl.value = `${n.getFullYear() - 25}-06-15`; }

  const CHALDEAN = { a:1,i:1,j:1,q:1,y:1, b:2,k:2,r:2, c:3,g:3,l:3,s:3, d:4,m:4,t:4, e:5,h:5,n:5,x:5, u:6,v:6,w:6, o:7,z:7, f:8,p:8 };
  const PYTHAG = { a:1,j:1,s:1, b:2,k:2,t:2, c:3,l:3,u:3, d:4,m:4,v:4, e:5,n:5,w:5, f:6,o:6,x:6, g:7,p:7,y:7, h:8,q:8,z:8, i:9,r:9 };
  const reduce9 = n => { while (n > 9 && n !== 11 && n !== 22) n = String(n).split('').reduce((a, b) => a + +b, 0); return n; };
  const ZODIAC_CH = ['Rat', 'Ox', 'Tiger', 'Rabbit', 'Dragon', 'Snake', 'Horse', 'Goat', 'Monkey', 'Rooster', 'Dog', 'Pig'];

  function nameSum(name, map) {
    let total = 0;
    for (const ch of String(name || '').toLowerCase()) if (map[ch]) total += map[ch];
    return { total, root: reduce9(total) };
  }

  function run() {
    const J = window.Jyotish; if (!J) return;
    const [yr, mo, dy] = ($('#qc-date').value || '1998-06-15').split('-').map(Number);
    const [hr, mn] = ($('#qc-time').value || '12:00').split(':').map(Number);
    const loc = cs.city || DEFAULT_PLACE;
    const k = J.compute({ year: yr, month: mo, day: dy, hour: hr, minute: mn, lat: loc.lat, lon: loc.lon, tzMinutes: cs.offset(yr, mo, dy) });

    const name = $('#qc-name').value.trim() || t('res.defaultName');
    const ch = nameSum(name, CHALDEAN), py = nameSum(name, PYTHAG);
    const chinese = ZODIAC_CH[(yr - 4) % 12];

    const [gh, gm] = ($('#qc-ghati').value || '06:00').split(':').map(Number);
    const minsAfter = (gh || 0) * 60 + (gm || 0);
    const totalPals = Math.round(minsAfter * 2.5);
    const ghati = Math.floor(totalPals / 60), pal = totalPals % 60;

    $('#qc-res').innerHTML = `
      <div class="facts">
        <div class="fact"><span class="ic">${rg(k.planets.Moon.sign, 'rg')}</span><div><dt>Moon Sign (Chandra Rashi)</dt><dd>${esc(rn(k.planets.Moon.sign))}</dd></div></div>
        <div class="fact"><span class="ic">${rg(k.lagna.sign, 'rg')}</span><div><dt>Lagna (Ascendant)</dt><dd>${esc(rn(k.lagna.sign))}</dd></div></div>
        <div class="fact"><span class="ic">${rg(k.planets.Sun.sign, 'rg')}</span><div><dt>Vedic Sun Sign</dt><dd>${esc(rn(k.planets.Sun.sign))}</dd></div></div>
        <div class="fact"><div><dt>Birth Nakshatra</dt><dd>${esc(L.names.nak[k.planets.Moon.nakshatra])} (Pada ${k.planets.Moon.pada})</dd></div></div>
        <div class="fact"><div><dt>Chaldean Name Number</dt><dd>${ch.total} → <b>${ch.root}</b></dd></div></div>
        <div class="fact"><div><dt>Pythagorean Name Number</dt><dd>${py.total} → <b>${py.root}</b></dd></div></div>
        <div class="fact"><div><dt>Chinese Zodiac</dt><dd>${esc(chinese)}</dd></div></div>
        <div class="fact"><div><dt>Vedic Time (Ghati : Pal)</dt><dd class="num">${ghati} Ghati ${pal} Pal</dd></div></div>
      </div>`;
  }

  $('#qc-form').addEventListener('submit', e => { e.preventDefault(); run(); });
  bindSavedKundali('#qc-saved', b => {
    $('#qc-name').value = b.name || '';
    $('#qc-date').value = isoDay(b.year, b.month, b.day);
    $('#qc-time').value = `${pad(b.hour)}:${pad(b.minute)}`;
    if (b.placeLabel || b.placeName) cs.set({ name: b.placeLabel || b.placeName, region: b.region || '', lat: b.lat, lon: b.lon, tz: b.zone || 'Asia/Kolkata' });
    run();
  });
  readyHooks.push(() => { if ($('#qc-date').value) run(); });
})();
