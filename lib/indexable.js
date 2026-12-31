/* Which templated pages search engines may index.
   lib/keep-indexed.json lists pages that already get Google clicks (see scripts/keep-indexed.js).
   While that list is empty nothing changes, so no traffic is dropped by accident. */
const KEEP = new Set(require('./keep-indexed.json'));
const { TOP_CITIES } = require('./seo-data.js');

const THIN = [
  /^learn\/[a-z]+-in-house-\d+\/$/,
  /^learn\/[a-z]+-in-[a-z]+\/$/,
  /^learn\/[a-z]+-mahadasha-[a-z]+-antardasha\/$/,
  /^learn\/[a-z]+-[a-z]+-compatibility\/$/,
  /^numerology\/compatibility\/\d-and-\d\/$/
];
const CITY = /^(?:panchang|rahu-kaal|choghadiya)\/([a-z0-9-]+)\/$/;

function isIndexable(lang, slug) {
  if (!KEEP.size || KEEP.has((lang === 'hi' ? '' : lang + '/') + slug)) return true;
  const city = CITY.exec(slug);
  if (city) return city[1] === 'cities' || TOP_CITIES.includes(city[1]);
  return !THIN.some(re => re.test(slug));
}

module.exports = { isIndexable };
