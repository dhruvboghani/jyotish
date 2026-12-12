/* Interactive Vedic Jyotish Quiz */
(() => {
  const Q = [
    { q: 'Which planet is exalted in Aries (Mesha) at 10°?', opts: ['Mars', 'Sun', 'Jupiter', 'Saturn'], ans: 1, exp: 'Sun (Surya) reaches peak exaltation in Aries (Mesha) at 10°.' },
    { q: 'Which houses are known as the 4 Kendra (angular) houses?', opts: ['1, 5, 9, 12', '1, 4, 7, 10', '2, 6, 10, 11', '3, 6, 8, 12'], ans: 1, exp: 'Houses 1, 4, 7, and 10 are Kendras — the pillars of the horoscope.' },
    { q: 'Which combination forms a classic Parashari Rajayoga?', opts: ['6th & 8th lords together', 'Kendra lord & Trikona lord', '2nd & 12th lords', 'Rahu & Ketu in 1st'], ans: 1, exp: 'Association of a Kendra lord (1,4,7,10) with a Trikona lord (1,5,9) forms Rajayoga.' },
    { q: 'In Vimshottari Mahadasha, which planet has the longest 20-year period?', opts: ['Saturn (19y)', 'Rahu (18y)', 'Venus (20y)', 'Jupiter (16y)'], ans: 2, exp: 'Venus (Shukra) Mahadasha spans 20 years, the longest in the 120-year cycle.' },
    { q: 'How many total Gunas are evaluated in Ashtakoota Kundali Milan?', opts: ['27', '32', '36', '108'], ans: 2, exp: 'Ashtakoota evaluates 8 Kootas totaling 36 Gunas (minimum 18 recommended).' },
    { q: 'Shani Sade Sati occurs when Saturn transits which houses from the Natal Moon?', opts: ['4th and 8th', '12th, 1st, and 2nd', '5th and 9th', '3rd, 6th, and 11th'], ans: 1, exp: 'Sade Sati lasts ~7.5 years as Saturn transits the 12th, 1st, and 2nd houses from Moon.' },
    { q: 'Which five limbs make up the Hindu Panchang?', opts: ['Rashi, Lagna, Dasha, Yoga, Bala', 'Tithi, Vara, Nakshatra, Yoga, Karana', 'Sun, Moon, Mars, Mercury, Guru', 'Hora, Rahu, Gulika, Abhijit, Choghadiya'], ans: 1, exp: 'Panchang means five limbs: Tithi, Vara (weekday), Nakshatra, Yoga, and Karana.' },
    { q: 'How many Nakshatras are in the Vedic zodiac (each 13°20′)?', opts: ['12', '24', '27', '30'], ans: 2, exp: 'There are 27 Nakshatras of 13°20′ each (360° ÷ 27).' },
    { q: 'Which planet gets Dig Bala (directional strength) in the 10th house?', opts: ['Moon & Venus', 'Jupiter & Mercury', 'Sun & Mars', 'Saturn'], ans: 2, exp: 'Sun and Mars gain full directional strength (Dig Bala) in the 10th house (South/Midheaven).' },
    { q: 'Which Karana is known as Bhadra and generally avoided for auspicious starts?', opts: ['Bava', 'Balava', 'Vishti', 'Taitila'], ans: 2, exp: 'Vishti Karana is called Bhadra and is avoided for auspicious Muhurat ceremonies.' }
  ];

  let idx = 0, score = 0, picked = null;
  const box = $('#jq-box');

  function render() {
    if (!box) return;
    if (idx >= Q.length) {
      box.innerHTML = `<p class="eyebrow">Quiz Complete</p><h2 style="margin:6px 0">Score: ${score} / ${Q.length}</h2>
        <p class="muted">${score >= 8 ? 'Excellent command of classical Jyotish!' : score >= 5 ? 'Good foundation — explore Learn Jyotish to master more concepts.' : 'Great start — check our Learn Jyotish guides and try again!'}</p>
        <div style="display:flex;gap:12px;margin-top:16px;flex-wrap:wrap">
          <button class="btn-cta" type="button" id="jq-restart">Play Again</button>
          <a class="btn-line" href="/learn/">Explore Learn Jyotish</a>
        </div>`;
      $('#jq-restart').addEventListener('click', () => { idx = 0; score = 0; picked = null; render(); });
      return;
    }
    const cur = Q[idx];
    const optsHtml = cur.opts.map((o, i) => {
      const cls = picked === null ? 'btn-line' : i === cur.ans ? 'btn-cta' : i === picked ? 'btn-line' : 'btn-line';
      const st = picked !== null && i === picked && i !== cur.ans ? 'border-color:#c62828;color:#c62828;' : '';
      return `<button type="button" class="${cls}" data-i="${i}" style="justify-content:flex-start;text-align:left;padding:12px 16px;${st}" ${picked !== null ? 'disabled' : ''}>${i + 1}. ${esc(o)}</button>`;
    }).join('');

    box.innerHTML = `<div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:10px">
        <span class="eyebrow" style="margin:0">Question ${idx + 1} of ${Q.length}</span>
        <span class="tag gold">Score: ${score}</span>
      </div>
      <h2 style="margin:6px 0 16px">${esc(cur.q)}</h2>
      <div style="display:grid;gap:10px">${optsHtml}</div>
      ${picked !== null ? `<div class="card" style="margin-top:16px;padding:14px;background:var(--bg)">
        <p><b>${picked === cur.ans ? 'Correct!' : 'Not quite.'}</b> ${esc(cur.exp)}</p>
        <button class="btn-cta" type="button" id="jq-next" style="margin-top:10px">${idx + 1 < Q.length ? 'Next Question →' : 'See Result →'}</button>
      </div>` : ''}`;

    box.querySelectorAll('button[data-i]').forEach(b => b.addEventListener('click', () => {
      picked = Number(b.getAttribute('data-i'));
      if (picked === cur.ans) score++;
      render();
    }));
    const nxt = $('#jq-next');
    if (nxt) nxt.addEventListener('click', () => { idx++; picked = null; render(); });
  }

  readyHooks.push(render);
})();
