/* Regression test for KP (Krishnamurti Paddhati) calculations in lib/kp.js */
const assert = require('assert');
const J = require('../lib/engine.js');
const KP = require('../lib/kp.js');

const input = { year: 1947, month: 8, day: 15, hour: 0, minute: 0, lat: 28.6139, lon: 77.2090, tzMinutes: 330 };
const r = J.compute(input);
const res = KP.kp(r, input);

// 1. KP Ayanamsa should be finite and ~0.0958 deg below Lahiri
const trop = J.tropical(r.jd);
const lahiri = J.lahiri(trop.jdTT);
assert(Number.isFinite(res.ayanamsa), 'KP ayanamsa must be finite');
assert(Math.abs((lahiri - res.ayanamsa) - KP.KP_OFFSET) < 1e-9, 'KP offset must match Lahiri - 0.0958°');

// 2. Placidus cusps: 12 cusps, opposite houses 180° apart, no NaNs
assert.strictEqual(res.cusps.length, 12, 'Must have 12 cusps');
for (let i = 0; i < 12; i++) {
  const c = res.cusps[i];
  assert(Number.isFinite(c.lon), `Cusp ${i + 1} longitude must be finite`);
  assert(c.sign && c.star && c.sub, `Cusp ${i + 1} must have sign/star/sub lords`);
  if (i < 6) {
    const opp = res.cusps[i + 6].lon;
    const diff = Math.abs(J.norm(opp - c.lon) - 180);
    assert(diff < 1e-6, `Cusp ${i + 1} and ${i + 7} must be 180° apart (got diff=${diff})`);
  }
}

// 3. Planets: 9 planets, valid house (1..12), finite lon, sign/star/sub lords
assert.strictEqual(res.planets.length, 9, 'Must have 9 planets');
for (const p of res.planets) {
  assert(Number.isFinite(p.lon), `${p.name} longitude must be finite`);
  assert(p.house >= 1 && p.house <= 12, `${p.name} house must be 1..12`);
  assert(p.sign && p.star && p.sub, `${p.name} must have sign/star/sub lords`);
}

// 4. Significators: every planet signifies at least its own house & star lord's house
assert.strictEqual(res.signifies.length, 9, 'Must have significators for 9 planets');
for (const s of res.signifies) {
  assert(s.houses.length >= 1, `${s.name} must signify at least 1 house`);
}

// 5. Ruling planets
const rp = KP.rulingPlanets(Date.UTC(1947, 7, 14, 18, 30), input.lat, input.lon);
assert(rp.lagna.sign && rp.lagna.star && rp.lagna.sub, 'RP lagna lords must be present');
assert(rp.moon.sign && rp.moon.star && rp.moon.sub, 'RP moon lords must be present');

console.log('KP regression test PASSED:');
console.log(`  KP Ayanamsa: ${res.ayanamsa.toFixed(4)}° (Lahiri: ${lahiri.toFixed(4)}°)`);
console.log(`  Cusp 1 (Lagna): ${res.cusps[0].lon.toFixed(2)}° (${res.cusps[0].sign} / ${res.cusps[0].star} / ${res.cusps[0].sub})`);
console.log(`  Cusp 10 (MC):   ${res.cusps[9].lon.toFixed(2)}° (${res.cusps[9].sign} / ${res.cusps[9].star} / ${res.cusps[9].sub})`);
console.log(`  RP Lagna:       ${rp.lagna.sign} / ${rp.lagna.star} / ${rp.lagna.sub}`);
console.log(`  RP Moon:        ${rp.moon.sign} / ${rp.moon.star} / ${rp.moon.sub}`);
