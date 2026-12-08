/* Dynamic router for all programmatic SEO & Learn guide pages.
   Allows /api/seo to render any single guide page on demand instead of pre-building 4,686 static HTML files. */
const S = require('./site.js');
const D = require('./seo-data.js');
const SP = require('./seo-pages.js');
const SP2 = require('./seo-pages2.js');
const SP3 = require('./seo-pages3.js');
const DR = require('./seo-dreams.js');
const CE = require('./seo-celebs.js');
const LP = require('./learn-pages.js');

const { ALL, E, SIGN_SLUG, PL } = S;
const { S_YEARS, kebab, compatSlug, PLANETS9, festDates } = SP;

let CACHE = null;
function guideMap() {
  if (CACHE) return CACHE;
  const map = new Map();
  const add = (slug, freq, priority, build) => map.set(slug, { slug, freq, priority, build });
  const Y = S_YEARS();

  // Learn: planet in house (108) + lagna (12)
  for (const p of PL) for (let h = 1; h <= 12; h++) add(`learn/${p.toLowerCase()}-in-house-${h}/`, 'yearly', '0.6', l => LP.learnPH(ALL[l], p, h));
  for (let s = 0; s < 12; s++) add(`learn/${SIGN_SLUG[s]}-lagna/`, 'yearly', '0.6', l => LP.learnLagna(ALL[l], s));

  // seo-pages.js
  add('panchang/cities/', 'monthly', '0.8', l => SP.cityIndex(l, 'panchang'));
  add('rahu-kaal/', 'monthly', '0.8', l => SP.cityIndex(l, 'rahu'));
  add('choghadiya/', 'monthly', '0.8', l => SP.cityIndex(l, 'chogh'));
  add('festivals/', 'monthly', '0.9', l => SP.festivalIndex(l));
  add('muhurat/', 'monthly', '0.8', l => SP.muhuratIndex(l));
  add('sade-sati/', 'monthly', '0.8', l => SP.sadeSatiIndex(l));
  for (const y of Y) {
    for (const e of festDates(y)) add(`festivals/${kebab(e.id)}-${y}/`, 'monthly', '0.8', l => SP.festivalPage(l, e.id, y));
    for (const [k, w] of D.VRAT_LISTS) add(`${w}-${y}/`, 'monthly', '0.8', l => SP.vratList(l, k, w, y));
    add(`grahan-${y}/`, 'monthly', '0.8', l => SP.grahanPage(l, y));
    for (const [p, w] of D.MUHURAT) add(`muhurat/${w}-${y}/`, 'monthly', '0.8', l => SP.muhuratPage(l, p, w, y));
    for (let s = 0; s < 12; s++) add(`rashifal/${SIGN_SLUG[s]}/${y}/`, 'monthly', '0.8', l => SP.rashiYearPage(l, s, y));
  }
  for (let s = 0; s < 12; s++) {
    add(`sade-sati/${SIGN_SLUG[s]}/`, 'monthly', '0.7', l => SP.sadeSatiPage(l, s));
    add(`learn/${SIGN_SLUG[s]}-rashi/`, 'yearly', '0.6', l => SP.rashiPage(l, s));
  }
  for (let i = 0; i < 27; i++) add(`learn/${D.NAK_SLUG[i]}-nakshatra/`, 'yearly', '0.6', l => SP.nakshatraPage(l, i));
  for (let a = 0; a < 12; a++) for (let b = a; b < 12; b++) add(`learn/${compatSlug(a, b)}/`, 'yearly', '0.6', l => SP.compatPage(l, a, b));
  for (const d of D.DOSHAS) add(`learn/${d}-dosha/`, 'yearly', '0.6', l => SP.doshaPage(l, d));
  D.GEMS.forEach((g, i) => add(`learn/${g.slug}-gemstone/`, 'yearly', '0.6', l => SP.gemPage(l, i)));
  for (let n = 1; n <= 14; n++) add(`learn/${n}-mukhi-rudraksha/`, 'yearly', '0.6', l => SP.rudrakshaPage(l, n));

  // seo-pages2.js
  for (const id of SP2.PUJA_IDS) add(`puja/${kebab(id)}/`, 'yearly', '0.6', l => SP2.pujaPage(l, id));
  for (const y of Y) {
    add(`calendar/${y}/`, 'monthly', '0.7', l => SP2.yearCalPage(l, y));
    for (let m = 0; m < 12; m++) add(`calendar/${y}/${SP2.MONTH_SLUG[m]}/`, 'monthly', '0.7', l => SP2.monthPage(l, y, m));
    for (const [sl, p] of SP2.GT) add(`transit/${sl}-${y}/`, 'monthly', '0.8', l => SP2.transitPage(l, sl, p, y));
    for (const p of SP2.RT) add(`retrograde/${SP2.PL_SLUG(p)}-${y}/`, 'monthly', '0.7', l => SP2.retroPage(l, p, y));
  }
  add('transit/', 'weekly', '0.8', l => SP2.transitIndex(l));
  for (const p of E.DASHA_ORDER) {
    add(`learn/${SP2.PL_SLUG(p)}-mahadasha/`, 'yearly', '0.7', l => SP2.mahadashaPage(l, p));
    for (const q of E.DASHA_ORDER) add(`learn/${SP2.PL_SLUG(p)}-mahadasha-${SP2.PL_SLUG(q)}-antardasha/`, 'yearly', '0.6', l => SP2.antardashaPage(l, p, q));
  }
  for (const [id, sl] of SP2.YOGAS) add(`learn/${sl}-yoga/`, 'yearly', '0.7', l => SP2.yogaPage(l, id, sl));
  for (const p of PLANETS9) for (let s = 0; s < 12; s++) add(`learn/${SP2.PL_SLUG(p)}-in-${SIGN_SLUG[s]}/`, 'yearly', '0.6', l => SP2.planetSignPage(l, p, s));
  add('baby-names/', 'monthly', '0.7', l => SP2.namesIndex(l));
  for (let i = 0; i < 27; i++) add(`baby-names/${D.NAK_SLUG[i]}-nakshatra/`, 'yearly', '0.6', l => SP2.namesNakPage(l, i));
  for (const x of SP2.LETTERS()) {
    if (x.m >= SP2.MIN_L) add(`baby-names/boy-names-starting-with-${x.l}/`, 'yearly', '0.6', l => SP2.namesLetterPage(l, 'm', x.l));
    if (x.f >= SP2.MIN_L) add(`baby-names/girl-names-starting-with-${x.l}/`, 'yearly', '0.6', l => SP2.namesLetterPage(l, 'f', x.l));
  }

  // seo-pages3.js
  for (const n of SP3.N9) {
    add(`numerology/mulank-${n}/`, 'yearly', '0.7', l => SP3.mulankPage(l, n));
    add(`numerology/bhagyank-${n}/`, 'yearly', '0.7', l => SP3.bhagyankPage(l, n));
  }
  for (const a of SP3.N9) for (const b of SP3.N9) if (a <= b) add(SP3.pairSlug(a, b), 'yearly', '0.6', l => SP3.pairPage(l, a, b));
  for (const y of Y) for (const n of SP3.N9) add(`numerology/mulank-${n}-${y}/`, 'monthly', '0.7', l => SP3.yearPage(l, n, y));
  add('numerology/mobile-number/', 'yearly', '0.7', l => SP3.mobilePage(l));
  add('numerology/name-numerology/', 'yearly', '0.7', l => SP3.nameGuide(l));

  // seo-dreams.js & seo-celebs.js
  add('dreams/', 'monthly', '0.7', l => DR.dreamsHub(l));
  for (const d of DR.LIST) add(`dreams/${d[0]}/`, 'yearly', '0.6', l => DR.dreamPage(l, d));
  add('famous-charts/', 'monthly', '0.6', l => CE.celebHub(l));
  for (const P of CE.LIST) add(`famous-charts/${P.slug}/`, 'yearly', '0.6', l => CE.celebPage(l, P));
  for (const [slugC, country, tzNote] of SP2.NRI_COUNTRIES) add(`nri-kundali/${slugC}/`, 'yearly', '0.6', () => SP2.nriPage('en', slugC, country, tzNote));

  CACHE = map;
  return map;
}

const guideSlugs = () => [...guideMap().values()].map(({ slug, freq, priority }) => ({ slug, freq, priority }));

function resolveGuide(lang, rawSlug) {
  const norm = String(rawSlug || '').replace(/^\/+|\/+$/g, '').toLowerCase();
  if (!norm) return null;
  const entry = guideMap().get(norm + '/');
  return entry ? entry.build(lang) : null;
}

function renderGuide(lang, rawSlug) {
  const pg = resolveGuide(lang, rawSlug);
  return pg ? S.render(lang, pg) : null;
}

module.exports = { guideSlugs, renderGuide, resolveGuide };
