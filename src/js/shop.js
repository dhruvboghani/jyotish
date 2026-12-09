/* Vedic Remedies Shop: Rashi Ratna Gemstones, Rudraksha & Energised Yantras */
(() => {
  const PRODUCTS = [
    { cat: 'gem', name: 'Yellow Sapphire (Pukhraj)', planet: 'Jupiter', desc: 'Supports wisdom, marriage harmony, wealth, and Guru strength (Dhanu & Meena Lagna).' },
    { cat: 'gem', name: 'Blue Sapphire (Neelam)', planet: 'Saturn', desc: 'Supports Shani discipline, career breakthroughs, and Sade Sati relief (after trial).' },
    { cat: 'gem', name: 'Emerald (Panna)', planet: 'Mercury', desc: 'Enhances intellect, speech, business acumen, and Budh clarity.' },
    { cat: 'gem', name: 'Red Coral (Moonga)', planet: 'Mars', desc: 'Boosts courage, vitality, property success, and Mangal balance.' },
    { cat: 'rudraksha', name: '5 Mukhi Rudraksha Mala', planet: 'Jupiter', desc: 'Universal daily japa mala for peace, focus, blood-pressure balance, and meditation.' },
    { cat: 'rudraksha', name: '7 Mukhi Rudraksha', planet: 'Saturn', desc: 'Blessed by Goddess Mahalakshmi & Shani Dev for steady wealth and Sade Sati support.' },
    { cat: 'rudraksha', name: '11 Mukhi Rudraksha', planet: 'Mars', desc: 'Associated with Lord Hanuman for courage, protection, and leadership.' },
    { cat: 'yantra', name: 'Shri Yantra (Energised Brass)', planet: 'Venus', desc: 'Sacred geometry for prosperity, Vastu harmony, and positive home energy.' },
    { cat: 'yantra', name: 'Navagraha Yantra', planet: 'Sun', desc: 'Balances all nine planetary influences in the home or office worship space.' },
    { cat: 'yantra', name: 'Vastu Dosh Nivaran Yantra', planet: 'Saturn', desc: 'Supports directional balance and peace for homes or workplaces.' }
  ];
  let curCat = 'all';

  function draw() {
    const shopUrl = (window.KG_CONFIG && window.KG_CONFIG.gemShop) || '';
    const list = PRODUCTS.filter(p => curCat === 'all' || p.cat === curCat);
    $('#sh-grid').innerHTML = `<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(260px,1fr));gap:14px">${list.map(p => `
      <article class="card pad prose" style="margin:0;display:flex;flex-direction:column;justify-content:space-between">
        <div>
          <p class="eyebrow">${g(p.planet, 'gimg sm')} ${esc(gn(p.planet))}</p>
          <h3>${esc(p.name)}</h3>
          <p>${esc(p.desc)}</p>
        </div>
        <div style="margin-top:12px">
          ${shopUrl ? `<a class="btn-cta" href="${esc(shopUrl)}" target="_blank" rel="noopener">View in Store →</a>` : `<a class="btn-line" href="${HOME}rashi-ratna/">Check Suitability First →</a>`}
        </div>
      </article>`).join('')}</div>`;
  }

  $$('#sh-cat button').forEach(b => b.addEventListener('click', () => {
    curCat = b.dataset.cat;
    $$('#sh-cat button').forEach(x => x.setAttribute('aria-pressed', String(x === b)));
    draw();
  }));
  draw();
})();
