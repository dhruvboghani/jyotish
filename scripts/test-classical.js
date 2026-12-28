/* Regression tests for lib/classical.js */
const assert = require('assert');
const J = require('../lib/engine.js');
const C = require('../lib/classical.js');

const input = { year: 1998, month: 10, day: 26, hour: 5, minute: 20, lat: 23.0225, lon: 72.5714, tzMinutes: 330 };
const chart = J.compute(input);

// #4 Planet conditions
const cond = C.planetConditions(chart);
assert.strictEqual(cond.length, 9);
assert(cond.every(p => p.dignity && p.avastha && p.tradition === 'Parashari (BPHS)'));

// #5 Functional nature
const fn = C.functionalNature(5); // Virgo lagna
assert(fn.benefics.length >= 1 && fn.malefics.length >= 1);
assert.strictEqual(fn.tradition, 'Parashari');

// #6 Vargottama & Pushkara (navamsha + bhaga)
const badges = C.navamshaBadges(chart, 1);
assert.strictEqual(badges.length, 9);
assert.strictEqual(C.isPushkaraBhaga(0, 21, 1), true);   // Fire 21°
assert.strictEqual(C.isPushkaraBhaga(1, 14, 1), true);   // Earth 14°
assert.strictEqual(C.isPushkaraBhaga(2, 24, 1), true);   // Air 24°
assert.strictEqual(C.isPushkaraBhaga(3, 7, 1), true);    // Water 7°
assert.strictEqual(C.isPushkaraBhaga(0, 5, 1), false);

// #9 Sidereal vs Tropical
const st = C.siderealVsTropical(10, 24.1);
assert.strictEqual(st.siderealSign, 0);
assert.strictEqual(st.tropicalSign, 1);
assert.strictEqual(st.changed, true);

// #14 Jaimini (7 and 8 karakas, A1..A12, karakamsa, rashi drishti)
const j7 = C.jaiminiSummary(chart, 7);
const j8 = C.jaiminiSummary(chart, 8);
assert.strictEqual(j7.karakas.length, 7);
assert.strictEqual(j8.karakas.length, 8);
assert.strictEqual(Object.keys(j7.arudhaPadas).length, 12);
assert(j7.karakamsa >= 0 && j7.karakamsa <= 11);
assert.deepStrictEqual(C.rashiDrishti(2), [5, 8, 11]); // Gemini aspects other dual signs

// #15 Ashtakavarga transit score
const tr = C.ashtakavargaTransitScore(chart.bav, chart.sav, { Jupiter: 4, Saturn: 11 });
assert.strictEqual(tr.length, 2);

// #16 Muhurta score with hard rejections
const good = C.muhurtaScore({ taraBalaOk: true, chandraBalaOk: true, goodYoga: true });
assert.strictEqual(good.score, 100);
assert.strictEqual(good.grade, 'Excellent');
const bad = C.muhurtaScore({ taraBalaOk: true, chandraBalaOk: true, hasBhadra: true });
assert.strictEqual(bad.grade, 'Avoid');
assert(bad.hardRejects.length >= 1);

// #19 Solar Upagrahas
const up = C.solarUpagrahas(10);
assert(Number.isFinite(up.Dhooma) && Number.isFinite(up.Upaketu));

// #20 Bhava Chalit
const bc = C.bhavaChalit(chart);
assert.strictEqual(bc.length, 9);
assert(bc.every(p => p.chalitHouse >= 1 && p.chalitHouse <= 12));

console.log('All classical.js regression tests PASSED');
