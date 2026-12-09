/* FLAMES Love Calculator + Western Sun Sign & Chinese Zodiac Compatibility */
(() => {
  const FLAMES = [
    ['F', 'Friends', 'Warm friendship, easy banter, and strong mutual trust.', 'good'],
    ['L', 'Love', 'Deep romantic spark, emotional attraction, and heartfelt chemistry.', 'good'],
    ['A', 'Affection', 'Gentle care, fondness, and comforting emotional warmth.', 'good'],
    ['M', 'Marriage', 'Long-term stability, commitment, and shared life partnership.', 'good'],
    ['E', 'Enemy / Clash', 'Strong personalities that may clash — patience and empathy are key.', 'warn'],
    ['S', 'Soulmate / Sibling Bond', 'Protective, loyal, and lifelong supportive bond.', 'good']
  ];
  const ZODIAC_CH = ['Rat', 'Ox', 'Tiger', 'Rabbit', 'Dragon', 'Snake', 'Horse', 'Goat', 'Monkey', 'Rooster', 'Dog', 'Pig'];
  const SUN_CUTS = [[1, 20], [2, 19], [3, 21], [4, 20], [5, 21], [6, 21], [7, 23], [8, 23], [9, 23], [10, 23], [11, 22], [12, 22]];
  const SUN_NAMES = ['Capricorn', 'Aquarius', 'Pisces', 'Aries', 'Taurus', 'Gemini', 'Cancer', 'Leo', 'Virgo', 'Libra', 'Scorpio', 'Sagittarius'];

  function sunSign(ds) {
    if (!ds) return null;
    const [y, m, d] = ds.split('-').map(Number);
    let idx = 0;
    for (let i = 0; i < 12; i++) if (m === SUN_CUTS[i][0] && d >= SUN_CUTS[i][1] || m === (SUN_CUTS[i][0] % 12) + 1 && d < SUN_CUTS[(i + 1) % 12][1]) idx = (i + 1) % 12;
    return { name: SUN_NAMES[idx], elem: idx % 4, chinese: ZODIAC_CH[(y - 4) % 12] };
  }

  function calcFlames(a, b) {
    let s1 = a.toLowerCase().replace(/[^a-z]/g, '').split('');
    let s2 = b.toLowerCase().replace(/[^a-z]/g, '').split('');
    for (let i = s1.length - 1; i >= 0; i--) {
      const j = s2.indexOf(s1[i]);
      if (j >= 0) { s1.splice(i, 1); s2.splice(j, 1); }
    }
    const cnt = Math.max(1, s1.length + s2.length);
    const pool = FLAMES.slice();
    let idx = 0;
    while (pool.length > 1) {
      idx = (idx + cnt - 1) % pool.length;
      pool.splice(idx, 1);
    }
    return { res: pool[0], cnt };
  }

  $('#fl-form').addEventListener('submit', e => {
    e.preventDefault();
    const n1 = $('#fl-n1').value.trim(), n2 = $('#fl-n2').value.trim();
    if (!n1 || !n2) { toast('Please enter both names'); return; }
    const { res, cnt } = calcFlames(n1, n2);
    const z1 = sunSign($('#fl-d1').value), z2 = sunSign($('#fl-d2').value);
    let extra = '';
    if (z1 && z2) {
      const sameEl = z1.elem === z2.elem;
      extra = `<div class="facts" style="margin-top:12px">
        <div class="fact"><div><dt>Sun Signs</dt><dd>${esc(z1.name)} &amp; ${esc(z2.name)} (${sameEl ? 'Harmonious Element' : 'Complementary Elements'})</dd></div></div>
        <div class="fact"><div><dt>Chinese Zodiac</dt><dd>${esc(z1.chinese)} &amp; ${esc(z2.chinese)}</dd></div></div>
      </div>`;
    }
    $('#fl-res').innerHTML = `<article class="card pad prose">
      <p class="eyebrow">FLAMES Result (${cnt} unmatched letters)</p>
      <h2>${esc(n1)} + ${esc(n2)} → <span class="tag ${res[3]}">${esc(res[1])}</span></h2>
      <p>${esc(res[2])}</p>${extra}
    </article>`;
  });
})();
