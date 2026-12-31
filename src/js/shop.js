/* Vedic Remedies Shop: 60 Rashi Ratna Gemstones, Rudraksha, Yantras, Puja Items, Books & Vastu Remedies (Amazon Affiliate: grahavanii-21) */
(() => {
  const PRODUCTS = [
    // Gemstones (12)
    { cat: 'gem', name: 'Yellow Sapphire (Pukhraj)', planet: 'Jupiter', desc: 'Supports wisdom, marriage harmony, wealth, and Guru strength.' },
    { cat: 'gem', name: 'Blue Sapphire (Neelam)', planet: 'Saturn', desc: 'Supports Shani discipline, career breakthroughs, and Sade Sati relief (after trial).' },
    { cat: 'gem', name: 'Emerald (Panna)', planet: 'Mercury', desc: 'Enhances intellect, speech, business acumen, and Budh clarity.' },
    { cat: 'gem', name: 'Red Coral (Moonga)', planet: 'Mars', desc: 'Boosts courage, vitality, property success, and Mangal balance.' },
    { cat: 'gem', name: 'Natural Ruby (Manik)', planet: 'Sun', desc: 'Supports leadership, confidence, health, and Sun strength.' },
    { cat: 'gem', name: 'Natural Pearl (Moti)', planet: 'Moon', desc: 'Promotes emotional calm, peace of mind, and Moon balance.' },
    { cat: 'gem', name: 'Hessonite Garnet (Gomed)', planet: 'Rahu', desc: 'Helps clarity, focus, and stabilising Rahu periods.' },
    { cat: 'gem', name: 'Cat Eye (Lehsunia)', planet: 'Ketu', desc: 'Supports intuition, spiritual focus, and Ketu dasha balance.' },
    { cat: 'gem', name: 'White Opal Stone', planet: 'Venus', desc: 'Supports creativity, comfort, luxury, and Venus harmony.' },
    { cat: 'gem', name: 'Amethyst (Jamunia)', planet: 'Saturn', desc: 'Gentle Saturn substitute for calm focus and steady discipline.' },
    { cat: 'gem', name: 'Citrine (Sunela)', planet: 'Jupiter', desc: 'Affordable Jupiter substitute for optimism and abundance.' },
    { cat: 'gem', name: 'Turquoise (Firoza)', planet: 'Jupiter', desc: 'Traditional stone for protection, travel, and smooth communication.' },

    // Rudraksha (14)
    { cat: 'rudraksha', name: '1 Mukhi Rudraksha', planet: 'Sun', desc: 'Associated with Lord Shiva for spiritual clarity and detachment.' },
    { cat: 'rudraksha', name: '2 Mukhi Rudraksha', planet: 'Moon', desc: 'Supports harmony in relationships, marriage, and emotional balance.' },
    { cat: 'rudraksha', name: '3 Mukhi Rudraksha', planet: 'Mars', desc: 'Supports energy, self-confidence, and overcoming past obstacles.' },
    { cat: 'rudraksha', name: '4 Mukhi Rudraksha', planet: 'Mercury', desc: 'Supports students, speech, memory, and analytical skills.' },
    { cat: 'rudraksha', name: '5 Mukhi Rudraksha Mala', planet: 'Jupiter', desc: 'Universal daily japa mala for peace, focus, and meditation.' },
    { cat: 'rudraksha', name: '6 Mukhi Rudraksha', planet: 'Venus', desc: 'Supports willpower, creativity, charm, and steady focus.' },
    { cat: 'rudraksha', name: '7 Mukhi Rudraksha', planet: 'Saturn', desc: 'Blessed by Goddess Mahalakshmi & Shani Dev for steady wealth and Sade Sati.' },
    { cat: 'rudraksha', name: '8 Mukhi Rudraksha', planet: 'Rahu', desc: 'Associated with Lord Ganesha for removing obstacles in new work.' },
    { cat: 'rudraksha', name: '9 Mukhi Rudraksha', planet: 'Ketu', desc: 'Associated with Goddess Durga for courage and protection.' },
    { cat: 'rudraksha', name: '10 Mukhi Rudraksha', planet: 'Moon', desc: 'Traditional protective bead associated with Lord Vishnu.' },
    { cat: 'rudraksha', name: '11 Mukhi Rudraksha', planet: 'Mars', desc: 'Associated with Lord Hanuman for courage, protection, and leadership.' },
    { cat: 'rudraksha', name: '12 Mukhi Rudraksha', planet: 'Sun', desc: 'Supports radiance, leadership, and vitality.' },
    { cat: 'rudraksha', name: 'Gauri Shankar Rudraksha', planet: 'Moon', desc: 'Naturally joined pair revered for family and marital harmony.' },
    { cat: 'rudraksha', name: 'Ganesh Rudraksha', planet: 'Ketu', desc: 'Supports new beginnings, wisdom, and smooth progress.' },

    // Yantras (10)
    { cat: 'yantra', name: 'Shri Yantra (Energised Brass)', planet: 'Venus', desc: 'Sacred geometry for prosperity, Vastu harmony, and positive energy.' },
    { cat: 'yantra', name: 'Navagraha Yantra', planet: 'Sun', desc: 'Balances all nine planetary influences in the home or office.' },
    { cat: 'yantra', name: 'Vastu Dosh Nivaran Yantra', planet: 'Saturn', desc: 'Supports directional balance and peace for homes or workplaces.' },
    { cat: 'yantra', name: 'Kuber Yantra Brass', planet: 'Mercury', desc: 'Traditional symbol for organised wealth and business growth.' },
    { cat: 'yantra', name: 'Mahamrityunjaya Yantra', planet: 'Sun', desc: 'Revered for spiritual protection, strength, and peace.' },
    { cat: 'yantra', name: 'Surya Yantra Copper', planet: 'Sun', desc: 'Supports Sun strength, confidence, and career recognition.' },
    { cat: 'yantra', name: 'Shani Yantra Brass', planet: 'Saturn', desc: 'Traditional remedy plate during Sade Sati and Shani Dhaiya.' },
    { cat: 'yantra', name: 'Rahu Ketu Yantra', planet: 'Rahu', desc: 'Used to bring grounding during Rahu/Ketu transits and dashas.' },
    { cat: 'yantra', name: 'Baglamukhi Yantra', planet: 'Mars', desc: 'Revered for focus, protection, and overcoming difficult phases.' },
    { cat: 'yantra', name: 'Vyapar Vriddhi Yantra', planet: 'Mercury', desc: 'Popular for shops, offices, and business counters.' },

    // Puja & Japa Essentials (12)
    { cat: 'puja', name: 'Tulsi Japa Mala 108 Beads', planet: 'Jupiter', desc: 'Traditional 108-bead mala for Vishnu, Krishna, and daily mantra japa.' },
    { cat: 'puja', name: 'Sandalwood (Chandan) Japa Mala', planet: 'Moon', desc: 'Fragrant mala for calm meditation and evening prayers.' },
    { cat: 'puja', name: 'Sphatik (Crystal) Japa Mala', planet: 'Venus', desc: 'Cooling quartz mala for focus, clarity, and Devi/Shiva sadhana.' },
    { cat: 'puja', name: 'Karungali (Ebony) Mala', planet: 'Saturn', desc: 'Traditional black ebony wood mala for Shani and grounding.' },
    { cat: 'puja', name: 'Brass Diya Oil Lamp Set', planet: 'Sun', desc: 'Classic temple-style brass diya for daily morning and evening aarti.' },
    { cat: 'puja', name: 'Copper Kalash Lota', planet: 'Sun', desc: 'Ideal for morning Surya Arghya and daily puja rituals.' },
    { cat: 'puja', name: 'Pure Bhimseni Camphor', planet: 'Jupiter', desc: 'Natural camphor for aarti, air freshness, and serene worship.' },
    { cat: 'puja', name: 'Natural Loban Dhoop Cones', planet: 'Saturn', desc: 'Traditional resin incense for evening cleansing and meditation.' },
    { cat: 'puja', name: 'Brass Puja Bell (Ghanti)', planet: 'Mercury', desc: 'Clear-toned ritual bell for home temples and aarti.' },
    { cat: 'puja', name: 'Gomti Chakra Set (11 pcs)', planet: 'Venus', desc: 'Traditional auspicious shells kept in home temples and lockers.' },
    { cat: 'puja', name: 'Yellow Cowrie (Kaudi) Shells', planet: 'Jupiter', desc: 'Used in Lakshmi puja, Diwali, and prosperity traditions.' },
    { cat: 'puja', name: 'Dakshinavarti Shankh', planet: 'Moon', desc: 'Right-handed conch shell revered for auspicious home energy.' },

    // Vastu & Home Harmony (6)
    { cat: 'vastu', name: 'Vastu Brass Pyramid', planet: 'Sun', desc: 'Compact pyramid placed in rooms or workspaces for directional balance.' },
    { cat: 'vastu', name: 'Feng Shui / Vastu Tortoise', planet: 'Saturn', desc: 'Traditional symbol for stability, patience, and steady progress.' },
    { cat: 'vastu', name: 'Crystal Lotus Showpiece', planet: 'Venus', desc: 'Brings clarity, light, and harmony to desks or living spaces.' },
    { cat: 'vastu', name: 'Himalayan Rock Salt Lamp', planet: 'Moon', desc: 'Warm ambient glow for calm evenings and restful spaces.' },
    { cat: 'vastu', name: 'Copper Sun Wall Hanging', planet: 'Sun', desc: 'Classic East-wall Vastu accent symbolising warmth and vitality.' },
    { cat: 'vastu', name: 'Black Tourmaline Bracelet', planet: 'Saturn', desc: 'Popular grounding crystal worn daily for balance and focus.' },

    // Vedic Astrology Books (6)
    { cat: 'books', name: 'Brihat Parashara Hora Shastra Book', planet: 'Jupiter', desc: 'Foundational classical text of Parashari Vedic astrology.' },
    { cat: 'books', name: 'Phaladeepika Astrology Book', planet: 'Jupiter', desc: 'Classic guide to interpreting houses, planets, and dashas.' },
    { cat: 'books', name: 'Light on Life Vedic Astrology Book', planet: 'Mercury', desc: 'Modern, clear introduction to Jyotish by Hart de Fouw & Robert Svoboda.' },
    { cat: 'books', name: 'How to Judge a Horoscope BV Raman', planet: 'Jupiter', desc: 'Practical house-by-house analysis with classical chart examples.' },
    { cat: 'books', name: 'KP Astrology Reader Book', planet: 'Mercury', desc: 'Core reference for Krishnamurti Paddhati cuspal sub-lords.' },
    { cat: 'books', name: 'Lal Kitab Remedies Book', planet: 'Saturn', desc: 'Popular traditional remedies and house-based readings.' }
  ];

  let curCat = 'all';

  function draw() {
    const shopTpl = (window.KG_CONFIG && window.KG_CONFIG.gemShop) || 'https://www.amazon.in/s?k={q}&tag=grahavanii-21';
    const shopLink = q => shopTpl.replace('{q}', encodeURIComponent(q));
    const list = PRODUCTS.filter(p => curCat === 'all' || p.cat === curCat);
    $('#sh-grid').innerHTML = `<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(260px,1fr));gap:14px">${list.map(p => `
      <article class="card pad prose" style="margin:0;display:flex;flex-direction:column;justify-content:space-between">
        <div>
          <p class="eyebrow">${g(p.planet, 'gimg sm')} ${esc(gn(p.planet))}</p>
          <h3>${esc(p.name)}</h3>
          <p>${esc(p.desc)}</p>
        </div>
        <div style="margin-top:12px">
          <a class="btn-cta" href="${esc(shopLink(p.name))}" target="_blank" rel="noopener sponsored">Buy on Amazon →</a>
        </div>
      </article>`).join('')}</div>
      <p class="muted small" style="margin-top:14px">Showing ${list.length} of ${PRODUCTS.length} products.</p>`;
  }

  $$('#sh-cat button').forEach(b => b.addEventListener('click', () => {
    curCat = b.dataset.cat;
    $$('#sh-cat button').forEach(x => x.setAttribute('aria-pressed', String(x === b)));
    draw();
  }));
  draw();
})();
