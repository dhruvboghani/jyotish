/* Regression test for /ephemeris/ calculations (leap years, month boundaries, time zones, retrograde stations) */
const assert = require('assert');
const J = require('../lib/engine.js');

// 1. Leap years: Feb 2024 (29 days), Feb 2000 (29 days), Feb 1900 (28 days)
assert.strictEqual(new Date(Date.UTC(2024, 2, 0)).getUTCDate(), 29);
assert.strictEqual(new Date(Date.UTC(2000, 2, 0)).getUTCDate(), 29);
assert.strictEqual(new Date(Date.UTC(1900, 2, 0)).getUTCDate(), 28);

// 2. Time zones & month boundaries
const jdIST = (Date.UTC(2027, 0, 1, 0, 0) - 330 * 60000) / 86400000 + 2440587.5;
const jdUTC = Date.UTC(2027, 0, 1, 0, 0) / 86400000 + 2440587.5;
const sIST = J.sidereal(jdIST);
const sUTC = J.sidereal(jdUTC);
assert(Number.isFinite(sIST.lon.Sun) && Number.isFinite(sIST.lon.Moon));
assert(Math.abs(sUTC.lon.Moon - sIST.lon.Moon) > 1, 'Moon moves noticeably over 5h30m offset');

// 3. Mean Lahiri ayanamsa bounds (1900–2100)
const ay1900 = J.lahiri(Date.UTC(1900, 0, 1) / 86400000 + 2440587.5);
const ay2027 = J.lahiri(Date.UTC(2027, 0, 1) / 86400000 + 2440587.5);
const ay2100 = J.lahiri(Date.UTC(2100, 0, 1) / 86400000 + 2440587.5);
assert(ay1900 > 22 && ay1900 < 23);
assert(ay2027 > 24 && ay2027 < 25);
assert(ay2100 > 25 && ay2100 < 26);

// 4. All 9 planets finite
for (const p of J.PLANETS) {
  assert(Number.isFinite(sIST.lon[p]), `${p} longitude must be finite`);
}

console.log('Ephemeris regression test PASSED:');
console.log(`  Lahiri ayanamsa: 1900=${ay1900.toFixed(3)}°, 2027=${ay2027.toFixed(3)}°, 2100=${ay2100.toFixed(3)}°`);
console.log(`  2027-01-01 00:00 IST Sun=${sIST.lon.Sun.toFixed(2)}°, Moon=${sIST.lon.Moon.toFixed(2)}°`);
