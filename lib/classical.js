/* Classical Vedic Astrology engine helpers.
   Traditions: Parashari (BPHS / Phaladeepika / Saravali / Brihat Jataka),
   Jaimini Sutras, and Muhurta Chintamani.
   Note: Muhurta 0–100 scoring is Grahavani's own weighted method. */

const CHARA_LABELS_7 = [
  { key: 'AK', name: 'Atmakaraka', meaning: 'Soul & life purpose' },
  { key: 'AmK', name: 'Amatyakaraka', meaning: 'Career & intellect' },
  { key: 'BK', name: 'Bhratrukaraka', meaning: 'Siblings & mentors' },
  { key: 'MK', name: 'Matrukaraka', meaning: 'Mother & comfort' },
  { key: 'PK', name: 'Putrakaraka', meaning: 'Children & creativity' },
  { key: 'GK', name: 'Gnatikaraka', meaning: 'Obstacles & competition' },
  { key: 'DK', name: 'Darakaraka', meaning: 'Spouse & partnerships' }
];
const CHARA_LABELS_8 = [
  ...CHARA_LABELS_7.slice(0, 6),
  { key: 'PiK', name: 'Pitrukaraka', meaning: 'Father & heritage' },
  CHARA_LABELS_7[6]
];

const SIGN_LORD = ['Mars', 'Venus', 'Mercury', 'Moon', 'Sun', 'Mercury', 'Venus', 'Mars', 'Jupiter', 'Saturn', 'Saturn', 'Jupiter'];
const SEVEN_PLANETS = ['Sun', 'Moon', 'Mars', 'Mercury', 'Jupiter', 'Venus', 'Saturn'];
const WAR_PLANETS = ['Mars', 'Mercury', 'Jupiter', 'Venus', 'Saturn'];

// 6. Pushkara Navamsha (0-based navamsha index inside sign)
// Fire (0,4,8): 7th & 9th (6,8); Earth (1,5,9): 3rd & 5th (2,4);
// Air (2,6,10): 6th & 8th (5,7); Water (3,7,11): 1st & 3rd (0,2).
const PUSHKARA_NAVAMSHAS = [[6, 8], [2, 4], [5, 7], [0, 2]];
// Pushkara Bhaga degree by sign element: Fire 21°, Earth 14°, Air 24°, Water 7°
const PUSHKARA_BHAGA = [21, 14, 24, 7];

function norm360(x) { return ((x % 360) + 360) % 360; }
function degIn(p) { return p.deg != null ? p.deg : ((p.lon % 30) + 30) % 30; }

function isPushkaraNavamsha(sign, degInSign) {
  const navIdx = Math.floor(degInSign / (10 / 3)); // 0..8
  return PUSHKARA_NAVAMSHAS[sign % 4].includes(navIdx);
}

function isPushkaraBhaga(sign, degInSign, orb = 1) {
  const target = PUSHKARA_BHAGA[sign % 4];
  return Math.abs(degInSign - target) <= orb;
}

/* 6. Vargottama + Pushkara Navamsha + Pushkara Bhaga */
function navamshaBadges(chart, bhagaOrb = 1) {
  const planets = (chart && chart.planets) || [];
  return planets.map(p => {
    const d1Sign = p.sign;
    const d9Sign = p.navamsa != null ? p.navamsa : Math.floor(norm360(p.lon) / (10 / 3)) % 12;
    const d = degIn(p);
    return {
      name: p.name,
      d1Sign,
      d9Sign,
      vargottama: d1Sign === d9Sign,
      pushkara: isPushkaraNavamsha(d1Sign, d),
      pushkaraBhaga: isPushkaraBhaga(d1Sign, d, bhagaOrb)
    };
  });
}

/* 4. Planet Condition Card: dignity, combustion, retrogression, planetary war, Baladi avastha */
function baladiAvastha(sign, degInSign) {
  const odd = (sign % 2) === 0; // Aries (0) = odd sign (1st)
  const band = Math.min(4, Math.floor(degInSign / 6));
  const names = odd ? ['Bala', 'Kumara', 'Yuva', 'Vriddha', 'Mrita'] : ['Mrita', 'Vriddha', 'Yuva', 'Kumara', 'Bala'];
  return names[band];
}

function planetConditions(chart) {
  const planets = (chart && chart.planets) || [];
  const wars = {};
  for (let i = 0; i < planets.length; i++) {
    const a = planets[i];
    if (!WAR_PLANETS.includes(a.name)) continue;
    for (let j = i + 1; j < planets.length; j++) {
      const b = planets[j];
      if (!WAR_PLANETS.includes(b.name)) continue;
      const diff = Math.abs(norm360(a.lon - b.lon + 180) - 180);
      if (diff <= 1) {
        wars[a.name] = b.name;
        wars[b.name] = a.name;
      }
    }
  }
  return planets.map(p => ({
    name: p.name,
    sign: p.sign,
    house: p.house,
    deg: degIn(p),
    dignity: p.dignity || 'Neutral',
    combust: Boolean(p.combust),
    retro: Boolean(p.retro),
    inWarWith: wars[p.name] || null,
    avastha: baladiAvastha(p.sign, degIn(p)),
    tradition: 'Parashari (BPHS)'
  }));
}

/* 5. Functional Benefics, Malefics & Yogakaraka per Lagna (Parashari lordship rule) */
function functionalNature(lagnaSign) {
  const housesByLord = {};
  for (let h = 1; h <= 12; h++) {
    const s = (lagnaSign + h - 1) % 12;
    const lord = SIGN_LORD[s];
    if (!housesByLord[lord]) housesByLord[lord] = [];
    housesByLord[lord].push(h);
  }
  const kendras = new Set([1, 4, 7, 10]);
  const trikonas = new Set([1, 5, 9]);
  const dusthanas = new Set([6, 8, 12]);
  const benefics = [], malefics = [], neutrals = [], yogakarakas = [];
  for (const p of SEVEN_PLANETS) {
    const hs = housesByLord[p] || [];
    const hasKendra = hs.some(h => h !== 1 && kendras.has(h));
    const hasTrikona = hs.some(h => trikonas.has(h));
    const hasDusthana = hs.some(h => dusthanas.has(h));
    if (hasKendra && hasTrikona) { yogakarakas.push(p); benefics.push(p); }
    else if (hasTrikona && !hasDusthana) benefics.push(p);
    else if (hasDusthana && !hasTrikona) malefics.push(p);
    else neutrals.push(p);
  }
  return { lagnaSign, yogakarakas, benefics, malefics, neutrals, housesByLord, tradition: 'Parashari' };
}

/* 9. Sidereal vs Tropical comparison ("Why did my sign change?") */
function siderealVsTropical(siderealLon, ayanamsa) {
  const sid = norm360(siderealLon);
  const trop = norm360(sid + ayanamsa);
  const sidSign = Math.floor(sid / 30);
  const tropSign = Math.floor(trop / 30);
  return {
    siderealLon: sid,
    tropicalLon: trop,
    ayanamsa,
    siderealSign: sidSign,
    tropicalSign: tropSign,
    changed: sidSign !== tropSign
  };
}

/* 14. Jaimini Chara Karakas (7 or 8), Arudha Padas (A1..A12), Karakamsa, Rashi Drishti */
function jaiminiKarakas(chart, count = 7) {
  const use8 = count === 8;
  const pool = use8 ? [...SEVEN_PLANETS, 'Rahu'] : SEVEN_PLANETS;
  const labels = use8 ? CHARA_LABELS_8 : CHARA_LABELS_7;
  const planets = ((chart && chart.planets) || []).filter(p => pool.includes(p.name));
  const sorted = [...planets].sort((a, b) => {
    const da = a.name === 'Rahu' ? 30 - degIn(a) : degIn(a);
    const db = b.name === 'Rahu' ? 30 - degIn(b) : degIn(b);
    return db - da;
  });
  return sorted.slice(0, labels.length).map((p, i) => ({
    ...labels[i],
    planet: p.name,
    deg: degIn(p),
    sign: p.sign,
    house: p.house
  }));
}

function arudhaOfHouse(chart, houseNum) {
  const lagnaSign = chart.lagna ? chart.lagna.sign : Math.floor(chart.asc / 30);
  const hSign = (lagnaSign + houseNum - 1) % 12;
  const lordName = SIGN_LORD[hSign];
  const lord = (chart.planets || []).find(p => p.name === lordName);
  if (!lord) return hSign;
  const dist = (lord.sign - hSign + 12) % 12;
  let al = (lord.sign + dist) % 12;
  const rel = (al - hSign + 12) % 12;
  if (rel === 0 || rel === 6) al = (al + 9) % 12;
  return al;
}

function rashiDrishti(sign) {
  // Movable (0,3,6,9) aspects fixed except adjacent; Fixed (1,4,7,10) aspects movable except adjacent; Dual (2,5,8,11) aspects other duals.
  const mod = sign % 3;
  if (mod === 0) return [1, 4, 7, 10].filter(s => (s - sign + 12) % 12 !== 1 && (sign - s + 12) % 12 !== 1);
  if (mod === 1) return [0, 3, 6, 9].filter(s => (s - sign + 12) % 12 !== 1 && (sign - s + 12) % 12 !== 1);
  return [2, 5, 8, 11].filter(s => s !== sign);
}

function jaiminiSummary(chart, karakaCount = 7) {
  const karakas = jaiminiKarakas(chart, karakaCount);
  const ak = karakas[0];
  const akPlanet = ak ? (chart.planets || []).find(p => p.name === ak.planet) : null;
  const karakamsa = akPlanet
    ? (akPlanet.navamsa != null ? akPlanet.navamsa : Math.floor(norm360(akPlanet.lon) / (10 / 3)) % 12)
    : null;
  const arudhaPadas = {};
  for (let h = 1; h <= 12; h++) arudhaPadas[`A${h}`] = arudhaOfHouse(chart, h);
  return {
    karakas,
    arudhaLagna: arudhaPadas.A1,
    upapadaLagna: arudhaPadas.A12,
    arudhaPadas,
    karakamsa,
    tradition: 'Jaimini Sutras'
  };
}

/* 15. Ashtakavarga Transit Filter (BPHS / Phaladeepika) */
function ashtakavargaTransitScore(bavByPlanet, savBySign, transits) {
  return Object.entries(transits || {}).map(([planet, sign]) => {
    const bav = bavByPlanet && bavByPlanet[planet] ? bavByPlanet[planet][sign] : null;
    const sav = savBySign ? savBySign[sign] : null;
    let tone = 'mixed';
    if ((bav != null && bav >= 5) || (sav != null && sav >= 30)) tone = 'good';
    else if ((bav != null && bav <= 2) || (sav != null && sav < 25)) tone = 'bad';
    return { planet, sign, bav, sav, tone };
  });
}

/* 16. Muhurta Score 0-100 (Grahavani's own method; hard rejections first, configurable weights) */
function muhurtaScore({
  taraBalaOk = true,
  chandraBalaOk = true,
  hasBhadra = false,
  hasPanchak = false,
  inRahuKaal = false,
  goodYoga = false,
  weights = {}
} = {}) {
  const w = { tara: 20, chandra: 20, yoga: 10, bhadra: 25, panchak: 15, rahuKaal: 20, ...weights };
  const hardRejects = [];
  if (hasBhadra) hardRejects.push('Bhadra (Vishti Karana) active');
  if (inRahuKaal) hardRejects.push('Inside Rahu Kaal');

  let score = 50;
  const reasons = [];
  if (taraBalaOk) { score += w.tara; reasons.push(`+${w.tara} Favourable Tara Bala`); }
  else { score -= Math.round(w.tara * 0.75); reasons.push(`−${Math.round(w.tara * 0.75)} Unfavourable Tara Bala`); }
  if (chandraBalaOk) { score += w.chandra; reasons.push(`+${w.chandra} Strong Chandra Bala`); }
  else { score -= Math.round(w.chandra * 0.75); reasons.push(`−${Math.round(w.chandra * 0.75)} Weak Chandra Bala`); }
  if (goodYoga) { score += w.yoga; reasons.push(`+${w.yoga} Auspicious Siddha/Amrit Yoga`); }
  if (hasBhadra) { score -= w.bhadra; reasons.push(`−${w.bhadra} Bhadra (Vishti Karana) active`); }
  if (hasPanchak) { score -= w.panchak; reasons.push(`−${w.panchak} Panchak period`); }
  if (inRahuKaal) { score -= w.rahuKaal; reasons.push(`−${w.rahuKaal} Inside Rahu Kaal`); }

  score = Math.max(0, Math.min(100, score));
  const grade = hardRejects.length ? 'Avoid' : (score >= 75 ? 'Excellent' : score >= 55 ? 'Good' : score >= 35 ? 'Mixed' : 'Avoid');
  return { score, grade, hardRejects, reasons, method: "Grahavani's own weighted method" };
}

/* 19. Five solar Upagrahas (Dhooma, Vyatipata, Parivesha, Indrachapa, Upaketu) */
function solarUpagrahas(sunLon) {
  const dhooma = norm360(sunLon + 133 + 20 / 60);
  const vyatipata = norm360(360 - dhooma);
  const parivesha = norm360(vyatipata + 180);
  const indrachapa = norm360(360 - parivesha);
  const upaketu = norm360(indrachapa + 16 + 40 / 60);
  return { Dhooma: dhooma, Vyatipata: vyatipata, Parivesha: parivesha, Indrachapa: indrachapa, Upaketu: upaketu };
}

/* 20. Bhava Chalit (equal-house cusp shift from ascendant degree) */
function bhavaChalit(chart) {
  const asc = norm360(chart.asc != null ? chart.asc : (chart.lagna ? chart.lagna.lon : 0));
  const planets = (chart && chart.planets) || [];
  return planets.map(p => {
    const chalitHouse = Math.floor(norm360(p.lon - (asc - 15)) / 30) + 1;
    return { name: p.name, rashiHouse: p.house, chalitHouse, shifted: chalitHouse !== p.house };
  });
}

module.exports = {
  isPushkaraNavamsha,
  isPushkaraBhaga,
  navamshaBadges,
  baladiAvastha,
  planetConditions,
  functionalNature,
  siderealVsTropical,
  jaiminiKarakas,
  arudhaOfHouse,
  rashiDrishti,
  jaiminiSummary,
  ashtakavargaTransitScore,
  muhurtaScore,
  solarUpagrahas,
  bhavaChalit
};
