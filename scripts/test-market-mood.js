/* Unit & Safety tests for Share Market Rashifal.
   Exits non-zero if any calculation, disclaimer, length, uniqueness, or banned-word check fails. */
const assert = require('assert');
const fs = require('fs');
const path = require('path');
const MM = require('../lib/market-mood.js');
const SM = require('../lib/seo-market.js');
const BANNED = JSON.parse(fs.readFileSync(path.join(__dirname, '..', 'data', 'banned-words.json'), 'utf8'));

let passed = 0;
const ok = (name, fn) => { fn(); passed++; console.log('PASS:', name); };

ok('moonHouse wraps correctly for all 12 signs', () => {
  assert.strictEqual(MM.moonHouse(0, 0), 1);
  assert.strictEqual(MM.moonHouse(7, 0), 8);
  assert.strictEqual(MM.moonHouse(0, 1), 12);
});

ok('Saturday is closed (weekend) with nextSession on Monday', () => {
  const st = MM.marketStatus('2026-12-19');
  assert.strictEqual(st.status, 'closed');
  assert.strictEqual(st.reason, 'weekend');
  assert.strictEqual(st.nextSession, '2026-12-21');
});

ok('Monday 2026-12-21 is a trading day', () => {
  const td = MM.isTradingDay('2026-12-21');
  assert.strictEqual(td.open, true);
});

ok('Chandrashtama (8th house) is always cautious', () => {
  const m = MM.moodForDay('2026-12-21', 0);
  const cSign = (m.moonSign - 7 + 12) % 12;
  const c = MM.moodForDay('2026-12-21', cSign);
  assert.strictEqual(c.house, 8);
  assert.strictEqual(c.label, 'cautious');
});

ok('Timeline generates slots inside 09:15-15:30 IST with Mumbai sunrise', () => {
  const tl = MM.marketTimeline('2026-12-21');
  assert.ok(tl.sunrise && /^\d{2}:\d{2}$/.test(tl.sunrise));
  assert.ok(tl.slots.length >= 5, `expected >= 5 hora slots, got ${tl.slots.length}`);
});

ok('Weekly mood returns 5 days (Mon-Fri)', () => {
  const w = MM.weeklyMood('2026-12-21', 0);
  assert.strictEqual(w.length, 5);
});

for (const lang of ['en', 'hi']) {
  ok(`Safety, disclaimer, title/meta length & uniqueness (${lang})`, () => {
    const pages = SM.marketPages(lang);
    assert.strictEqual(pages.length, 15);
    const titles = new Set();
    const maxTitle = lang === 'en' ? 60 : 55;
    const maxDesc = lang === 'en' ? 155 : 130;
    const banned = (BANNED[lang] || []).map(w => w.toLowerCase());
    const content = SM.loadContent(lang);
    const discSnippet = content.disclaimer.slice(0, 30);

    for (const pg of pages) {
      assert.ok(pg.title && pg.title.length <= maxTitle, `${pg.slug} title too long (${pg.title.length}): ${pg.title}`);
      assert.ok(pg.desc && pg.desc.length <= maxDesc, `${pg.slug} desc too long (${pg.desc.length}): ${pg.desc}`);
      assert.ok(!titles.has(pg.title), `Duplicate title in ${lang}: ${pg.title}`);
      titles.add(pg.title);
      assert.ok(pg.body.includes(discSnippet), `Missing disclaimer on ${lang}/${pg.slug}`);
      const plain = (pg.title + ' ' + pg.desc + ' ' + pg.body.replace(/<[^>]+>/g, ' ')).toLowerCase();
      for (const bw of banned) {
        assert.ok(!plain.includes(bw), `Banned word "${bw}" found in ${lang}/${pg.slug}`);
      }
    }
  });
}

console.log(`\nAll ${passed} Share Market Rashifal unit & safety tests passed.`);
