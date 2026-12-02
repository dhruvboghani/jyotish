/* Interactive Vastu Shastra Direction & Room Checker */
(() => {
  const DIR_INFO = {
    N: { name: 'North (उत्तर)', planet: 'Mercury', deity: 'Kubera', elem: 'Water' },
    NE: { name: 'North-East (ईशान)', planet: 'Jupiter', deity: 'Ishana / Shiva', elem: 'Water / Space' },
    E: { name: 'East (पूर्व)', planet: 'Sun', deity: 'Surya / Indra', elem: 'Air / Light' },
    SE: { name: 'South-East (आग्नेय)', planet: 'Venus', deity: 'Agni', elem: 'Fire' },
    S: { name: 'South (दक्षिण)', planet: 'Mars', deity: 'Yama', elem: 'Earth / Fire' },
    SW: { name: 'South-West (नैऋत्य)', planet: 'Rahu', deity: 'Nairuti / Pitru', elem: 'Earth' },
    W: { name: 'West (पश्चिम)', planet: 'Saturn', deity: 'Varuna', elem: 'Space / Earth' },
    NW: { name: 'North-West (वायव्य)', planet: 'Moon', deity: 'Vayu', elem: 'Air' }
  };
  const RULES = {
    entrance: { best: ['N', 'NE', 'E'], ok: ['W', 'NW'], bad: ['S', 'SE', 'SW'], rem: 'Keep the threshold clean and well-lit, place a Swastika or Toran of mango/ashoka leaves, and avoid shoe racks directly at the door.' },
    kitchen: { best: ['SE'], ok: ['NW', 'E'], bad: ['NE', 'N', 'SW'], rem: 'Face East while cooking, keep water (sink) away from the stove (fire), and use warm cream or terracotta tones.' },
    puja: { best: ['NE'], ok: ['N', 'E'], bad: ['S', 'SW', 'SE'], rem: 'Face East or North while praying, keep the space clutter-free, and light a ghee lamp daily.' },
    bedroom: { best: ['SW'], ok: ['S', 'W'], bad: ['NE', 'SE'], rem: 'Sleep with your head towards South or East, and avoid mirrors directly facing the bed.' },
    study: { best: ['N', 'NE', 'E'], ok: ['W'], bad: ['SW', 'S'], rem: 'Face North or East while studying or working, keep a small green plant on the desk, and ensure bright natural light.' },
    locker: { best: ['N', 'SW'], ok: ['E', 'W'], bad: ['SE', 'NE'], rem: 'Place the safe against the South or West wall so its door opens towards North (Kubera direction).' }
  };

  function run() {
    const room = $('#vs-room').value, dir = $('#vs-dir').value;
    const d = DIR_INFO[dir], r = RULES[room];
    const tone = r.best.includes(dir) ? 'good' : r.ok.includes(dir) ? 'gold' : 'bad';
    const label = tone === 'good' ? 'Highly Auspicious (उत्तम)' : tone === 'gold' ? 'Balanced / Acceptable (मध्यम)' : 'Needs Vastu Remedy (दोष)';
    const bestNames = r.best.map(x => DIR_INFO[x].name).join(', ');
    $('#vs-res').innerHTML = `
      <section class="card profile" style="margin-top:20px">
        <div>
          <p class="eyebrow">${esc(d.name)} · ${esc(d.elem)}</p>
          <h2>${esc($('#vs-room').selectedOptions[0].text)}</h2>
          <p style="margin-top:8px"><span class="tag ${tone}">${esc(label)}</span></p>
          <p style="margin-top:12px"><strong>Ideal Directions:</strong> ${esc(bestNames)}</p>
        </div>
        <div class="facts">
          <div class="fact"><span class="ic">${g(d.planet, 'gimg')}</span><div><dt>Ruling Graha</dt><dd>${esc(gn(d.planet))}</dd></div></div>
          <div class="fact"><span class="ic">${ic('i-pin')}</span><div><dt>Deity / Element</dt><dd>${esc(d.deity)} · ${esc(d.elem)}</dd></div></div>
        </div>
      </section>
      <section class="card pad prose" style="margin-top:20px">
        <h2 class="h3">Vastu Guidance &amp; Simple Remedy</h2>
        <p>${esc(r.rem)}</p>
      </section>`;
  }

  $('#vs-form').addEventListener('submit', e => { e.preventDefault(); run(); });
  $('#vs-room').addEventListener('change', run);
  $('#vs-dir').addEventListener('change', run);
  readyHooks.push(run);
})();
