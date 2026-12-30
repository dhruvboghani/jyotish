/* Shared page renderer: the static build (build.js) and the server-rendered daily pages (lib/routes/seo.js)
   produce identical layout, head tags, structured data and navigation from the same locale files. */
const fs = require('fs');
const path = require('path');

const ROOT = fs.existsSync(path.join(process.cwd(), 'locales', 'en.json')) ? process.cwd() : path.join(__dirname, '..');
const SITE_URL = (process.env.SITE_URL || 'https://grahavanii.com').replace(/\/$/, '');
const LANGS = ['hi', 'en', 'gu', 'ta', 'te', 'kn'];
let BUNDLED = null;
try { BUNDLED = require('./bundled-files.js'); } catch (e) { }
const readBuildId = () => { if (BUNDLED && BUNDLED['.build-id']) return String(BUNDLED['.build-id']).trim(); try { return fs.readFileSync(path.join(ROOT, '.build-id'), 'utf8').trim(); } catch (e) { return ''; } };
const BUILD = process.env.GV_BUILD || (process.env.VERCEL_GIT_COMMIT_SHA || '').slice(0, 10) || readBuildId() || Date.now().toString(36);
const CACHE = {};
const read = p => CACHE[p] || (CACHE[p] = (BUNDLED && BUNDLED[p]) ? BUNDLED[p] : fs.readFileSync(path.join(ROOT, p), 'utf8'));
const json = p => JSON.parse(read(p));
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const isObj = v => v && typeof v === 'object' && !Array.isArray(v);
function merge(a, b) { const o = { ...a }; for (const k of Object.keys(b || {})) o[k] = isObj(a[k]) && isObj(b[k]) ? merge(a[k], b[k]) : b[k]; return o; }
const deepMap = (v, f) => Array.isArray(v) ? v.map(x => deepMap(x, f)) : isObj(v) ? Object.fromEntries(Object.entries(v).map(([k, x]) => [k, deepMap(x, f)])) : typeof v === 'string' ? f(v) : v;

const { translit } = require('./translit.js');

// ---- Locales ----
const EN = json('locales/en.json'), SKT = json('locales/_sanskrit.json');
function locale(lang) {
  if (lang === 'en') return EN;
  const own = json(`locales/${lang}.json`);
  const fromSanskrit = { names: deepMap({ yoga27: SKT.yoga27, karana: SKT.karana, val: SKT.val, houseName: SKT.houseName, syll: SKT.syll, mantra: SKT.mantra, samvatsara: SKT.samvatsara, japaMantra: SKT.japaMantra }, s => translit(lang, s)) };
  return merge(merge(EN, fromSanskrit), own);
}
const ALL = Object.fromEntries(LANGS.map(l => [l, locale(l)]));

// ---- Fonts per language ----
const FONTS = {
  en: { families: [], body: "'Hind'", display: "'Marcellus'" },
  hi: { families: ['Tiro+Devanagari+Hindi'], body: "'Hind'", display: "'Marcellus', 'Tiro Devanagari Hindi'" },
  gu: { families: ['Hind+Vadodara:wght@400;500;600;700'], body: "'Hind Vadodara', 'Hind'", display: "'Marcellus', 'Hind Vadodara'", bold: true },
  ta: { families: ['Hind+Madurai:wght@400;500;600;700'], body: "'Hind Madurai', 'Hind'", display: "'Marcellus', 'Hind Madurai'", bold: true },
  te: { families: ['Hind+Guntur:wght@400;500;600;700'], body: "'Hind Guntur', 'Hind'", display: "'Marcellus', 'Hind Guntur'", bold: true },
  kn: { families: ['Noto+Sans+Kannada:wght@400;500;600;700'], body: "'Noto Sans Kannada', 'Hind'", display: "'Marcellus', 'Noto Sans Kannada'", bold: true }
};

const E = require('./engine.js');

// ---- Pages ----
const SIGN_SLUG = ['mesha', 'vrishabha', 'mithuna', 'karka', 'simha', 'kanya', 'tula', 'vrishchika', 'dhanu', 'makara', 'kumbha', 'meena'];
const PL = ['Sun', 'Moon', 'Mars', 'Mercury', 'Jupiter', 'Venus', 'Saturn', 'Rahu', 'Ketu'];
const BENEFIC = { Moon: 1, Mercury: 1, Jupiter: 1, Venus: 1 };
const DIGBALA = { Sun: 10, Mars: 10, Jupiter: 1, Mercury: 1, Moon: 4, Venus: 4, Saturn: 7 };
const GOCHAR_GOOD = { Sun: [3, 6, 10, 11], Moon: [1, 3, 6, 7, 10, 11], Mars: [3, 6, 11], Mercury: [2, 4, 6, 8, 10, 11], Jupiter: [2, 5, 7, 9, 11], Venus: [1, 2, 3, 4, 5, 8, 9, 11, 12], Saturn: [3, 6, 11], Rahu: [3, 6, 11], Ketu: [3, 6, 11] };
const NAVS = [['', 'kundali', 'i-chart'], ['matching/', 'matching', 'i-heart'], ['panchang/', 'panchang', 'i-sun'], ['calendar/', 'calendar', 'i-cal'], ['rashifal/', 'rashifal', 'i-star'], ['learn/', 'learn', 'i-book']];
const NAVS_MORE = [['face-reading/', 'face', 'i-image'], ['palm-reading/', 'palm', 'i-hand'], ['mole-reading/', 'moles', 'i-dot'], ['forehead-reading/', 'forehead', 'i-star'], ['signature-reading/', 'signature', 'i-pen'], ['thumb-reading/', 'thumb', 'i-fingerprint'], ['foot-reading/', 'foot', 'i-foot'], ['eye-reading/', 'eye', 'i-eye'], ['dream-calculator/', 'dreamcalc', 'i-lamp'], ['family/', 'family', 'i-users'], ['names/', 'names', 'i-star'], ['muhurta/', 'muhurta', 'i-cal'], ['numerology/', 'numerology', 'i-num'], ['sadhana/', 'sadhana', 'i-check'], ['puja/', 'puja', 'i-lamp'], ['vrat/', 'vrat', 'i-cal'], ['eclipses/', 'eclipses', 'i-half'], ['japa/', 'japa', 'i-mala'], ['tithi-dates/', 'tithi', 'i-lamp'], ['prashna/', 'prashna', 'i-question'], ['biodata/', 'biodata', 'i-doc'], ['delivery-muhurat/', 'delivery', 'i-heart'], ['business-kundali/', 'business', 'i-chart'], ['dreams/', 'dreams', 'i-book'], ['famous-charts/', 'celebs', 'i-star'], ['blog/', 'blog', 'i-doc'], ['download/', 'download', 'i-download'], ['settings/', 'settings', 'i-shield'], ['gochar/', 'gochar', 'i-loop'], ['mangal-dosha/', 'mangal', 'i-alert'], ['lagna/', 'lagna', 'i-rise'], ['love-match/', 'love', 'i-heart'], ['dasha-planner/', 'dasha', 'i-clock'], ['yogas/', 'yogas', 'i-yoga'], ['navamsha/', 'navamsha', 'i-chart'], ['ashtakavarga/', 'ashtakavarga', 'i-num'], ['varshphal/', 'varshphal', 'i-sun'], ['rashi-ratna/', 'ratna', 'i-star'], ['sarpa-dosha/', 'sarpa', 'i-half'], ['hora-time/', 'hora', 'i-cal'], ['sade-sati-calculator/', 'sadesatiTool', 'i-clock'], ['ishta-devata/', 'ishtaTool', 'i-lamp'], ['vastu/', 'vastuTool', 'i-house'], ['widget/', 'widgetTool', 'i-link'], ['pitra-dosha/', 'pitraTool', 'i-alert'], ['rajayoga/', 'rajayogaTool', 'i-yoga'], ['compare/', 'compareTool', 'i-users'], ['rectify/', 'rectifyTool', 'i-clock'], ['kp-system/', 'kpTool', 'i-chart'], ['lal-kitab/', 'lalkitabTool', 'i-book'], ['shodashvarga/', 'shodashvargaTool', 'i-chart'], ['dasha-systems/', 'dashasystemsTool', 'i-clock'], ['tarot/', 'tarotTool', 'i-star'], ['ramshalaka/', 'ramshalakaTool', 'i-lamp'], ['hanuman-prashna/', 'hanumanTool', 'i-lamp'], ['flames/', 'flamesTool', 'i-heart'], ['calculators/', 'calculatorsTool', 'i-num'], ['shop/', 'shopTool', 'i-star'], ['shadbala/', 'shadbalaTool', 'i-chart'], ['tara-bala/', 'tarabalaTool', 'i-star'], ['gandmool-panchak/', 'gandmoolTool', 'i-alert'], ['natal-gochar/', 'natalgocharTool', 'i-loop'], ['jyotish-quiz/', 'quizTool', 'i-book'], ['ephemeris/', 'ephemeris', 'i-cal']];
const BUNDLES = { face: ['core', 'face'], palm: ['core', 'palm'], moles: ['core', 'moles'], forehead: ['core', 'forehead'], signature: ['core', 'signature'], thumb: ['core', 'thumb'], foot: ['core', 'foot'], eye: ['core', 'eye'], dreamcalc: ['core', 'dreamcalc'], home: ['core', 'sharecard', 'report', 'sadhana-core', 'report-plus', 'report-more', 'lifeplus', 'nadi', 'ask', 'home'], panchang: ['core', 'sharecard', 'report', 'city', 'daytime', 'panchang'], calendar: ['core', 'city', 'calendar'], rashifal: ['core', 'sharecard', 'rashifal'], matching: ['core', 'matching'], share: ['core', 'sharecard', 'report', 'sadhana-core', 'report-plus', 'report-more', 'lifeplus', 'nadi', 'share'], names: ['core', 'names'], numerology: ['core', 'numcore', 'numerology'], muhurta: ['core', 'city', 'muhurta'], family: ['core', 'family'], sadhana: ['core', 'sadhana-core', 'sadhana'], today: ['core', 'sharecard', 'report', 'sadhana-core', 'daytime', 'today'], me: ['core', 'sadhana-core', 'me'], settings: ['core', 'city', 'settings'], japa: ['core', 'sadhana-core', 'japa'], tithi: ['core', 'city', 'tithi'], prashna: ['core', 'report', 'city', 'prashna'], biodata: ['core', 'city', 'biodata'], puja: ['core', 'city', 'puja'], vrat: ['core', 'city', 'vrat'], eclipses: ['core', 'city', 'eclipses'], delivery: ['core', 'city', 'delivery'], business: ['core', 'report', 'city', 'numcore', 'business'], admin: ['core', 'admin'], base: ['core'], gochar: ['core', 'report', 'gochar'], mangal: ['core', 'city', 'mangal'], lagna: ['core', 'report', 'city', 'lagna'], love: ['core', 'city', 'love'], dasha: ['core', 'city', 'dasha'], yogas: ['core', 'city', 'yogas'], navamsha: ['core', 'report', 'city', 'navamsha'], ashtakavarga: ['core', 'city', 'ashtakavarga'], varshphal: ['core', 'city', 'varshphal'], ratna: ['core', 'city', 'ratna'], sarpa: ['core', 'city', 'sarpa'], hora: ['core', 'city', 'hora'], sadesati: ['core', 'city', 'sadesati'], ishta: ['core', 'city', 'ishta'], vastu: ['core', 'vastu'], widget: ['core', 'widget'], pitradosha: ['core', 'city', 'pitradosha'], rajayoga: ['core', 'city', 'rajayoga'], compare: ['core', 'compare'], rectify: ['core', 'city', 'rectify'], kp: ['core', 'city', 'kp'], lalkitab: ['core', 'city', 'lalkitab'], shodashvarga: ['core', 'city', 'shodashvarga'], dashasystems: ['core', 'city', 'dashasystems'], tarot: ['core', 'tarot'], ramshalaka: ['core', 'ramshalaka'], hanumanprashna: ['core', 'hanumanprashna'], flames: ['core', 'flames'], calculators: ['core', 'city', 'calculators'], shop: ['core', 'shop'], shadbala: ['core', 'city', 'shadbala'], tarabala: ['core', 'city', 'tarabala'], gandmool: ['core', 'city', 'gandmool'], natalgochar: ['core', 'city', 'natalgochar'], quiz: ['core', 'quiz'], ephemeris: ['core', 'ephemeris'] };
const PLACES_PAGES = new Set(['home', 'panchang', 'calendar', 'matching', 'muhurta', 'settings', 'tithi', 'prashna', 'biodata', 'puja', 'vrat', 'eclipses', 'delivery', 'business', 'mangal', 'lagna', 'love', 'dasha', 'yogas', 'navamsha', 'ashtakavarga', 'varshphal', 'ratna', 'sarpa', 'hora', 'sadesati', 'ishta', 'pitradosha', 'rajayoga', 'rectify', 'kp', 'lalkitab', 'shodashvarga', 'dashasystems', 'calculators', 'shadbala', 'tarabala', 'gandmool', 'natalgochar', 'ephemeris']);
const ENGINE_PAGES = new Set(['home', 'share', 'today', 'biodata', 'eclipses', 'delivery', 'business', 'gochar', 'mangal', 'lagna', 'love', 'dasha', 'yogas', 'navamsha', 'ashtakavarga', 'varshphal', 'ratna', 'sarpa', 'hora', 'panchang', 'sadesati', 'ishta', 'pitradosha', 'rajayoga', 'compare', 'rectify', 'kp', 'lalkitab', 'shodashvarga', 'dashasystems', 'calculators', 'shadbala', 'tarabala', 'gandmool', 'natalgochar', 'ephemeris']);
const FOOT_GROUPS = [
  ['charts', ['kundali', 'matching', 'lagna', 'navamsha', 'shodashvargaTool', 'ashtakavarga', 'shadbalaTool', 'compareTool', 'rectifyTool', 'business', 'celebs']],
  ['panchang', ['panchang', 'calendar', 'rashifal', 'muhurta', 'hora', 'tarabalaTool', 'gandmoolTool', 'tithi', 'vrat', 'eclipses', 'delivery', 'varshphal', 'ephemeris']],
  ['remedies', ['gochar', 'natalgocharTool', 'sadesatiTool', 'mangal', 'sarpa', 'pitraTool', 'dasha', 'dashasystemsTool', 'yogas', 'rajayogaTool', 'kpTool', 'lalkitabTool', 'ishtaTool', 'ratna', 'vastuTool']],
  ['divination', ['face', 'palm', 'moles', 'forehead', 'signature', 'thumb', 'foot', 'eye', 'prashna', 'tarotTool', 'ramshalakaTool', 'hanumanTool', 'love', 'flamesTool', 'numerology', 'names', 'dreams', 'dreamcalc', 'biodata', 'calculatorsTool']],
  ['learn', ['learn', 'quizTool', 'blog', 'puja', 'japa', 'sadhana', 'family', 'widgetTool', 'shopTool', 'download', 'settings']]
];

const url = (l, slug = '') => SITE_URL + ALL[l].meta.path + slug;
const tr = (L, key, params) => {
  let v = key.split('.').reduce((o, k) => (o == null ? undefined : o[k]), L);
  if (v == null) throw new Error(`Missing translation "${key}" for ${L.meta.code}`);
  if (params) v = v.replace(/\{(\w+)\}/g, (m, k) => (k in params ? params[k] : m));
  return v;
};
const list = (L, arr) => { try { return new Intl.ListFormat(L.meta.locale, { style: 'long', type: 'conjunction' }).format(arr); } catch (e) { return arr.join(', '); } };

// Runtime strings for the browser: one cached file per language (content-hashed name), instead of ~180 KB inlined in every page
const I18N_CACHE = {};
function i18nFile(lang) {
  if (I18N_CACHE[lang]) return I18N_CACHE[lang];
  const L = ALL[lang], { static: _s, faq: _f, info: _i, lp: _lp, legal, tools: _t, pages: _p, seo: _seo, ...rest } = L;
  const content = `window.I18N=${JSON.stringify({ ...rest, legal: { privacyTitle: legal.privacyTitle, termsTitle: legal.termsTitle } }).replace(/</g, '\\u003c')};\n`;
  const h = require('crypto').createHash('sha1').update(content).digest('hex').slice(0, 10);
  return (I18N_CACHE[lang] = { name: `i18n-${lang}-${h}.js`, content });
}
function head(lang, pg) {
  const L = ALL[lang], f = FONTS[lang], here = pg.enOnly ? (SITE_URL + '/en/' + pg.slug) : url(lang, pg.canonicalSlug || pg.slug);
  // Pages that exist only in some languages (blog posts) list just those as alternates
  const alts = pg.enOnly ? ['en'] : (pg.altSlugs ? Object.keys(pg.altSlugs).filter(l => LANGS.includes(l)) : LANGS), slugFor = l => pg.altSlugs ? pg.altSlugs[l] : pg.slug;
  const fam = ['Marcellus', 'Hind:wght@400;500;600;700', 'IBM+Plex+Mono:wght@400;500', 'Tiro+Devanagari+Sanskrit', ...f.families].map(x => 'family=' + x).join('&');
  const alternates = pg.enOnly
    ? `<link rel="alternate" hreflang="en-IN" href="${SITE_URL}/en/${pg.slug}">\n<link rel="alternate" hreflang="x-default" href="${SITE_URL}/en/${pg.slug}">`
    : alts.map(l => `<link rel="alternate" hreflang="${ALL[l].meta.htmlLang}" href="${url(l, slugFor(l))}">`).join('\n') + `\n<link rel="alternate" hreflang="x-default" href="${url(alts.includes('hi') ? 'hi' : lang, slugFor(alts.includes('hi') ? 'hi' : lang))}">`;
  const crumbs = [{ name: L.brand.name, item: url(lang) }].concat(pg.crumbs ? pg.crumbs(L) : []);
  const SUF = ' | ' + L.brand.name;
  const fitTitle = s => { const x = String(s || ''); return x.length <= 60 ? x : (x.endsWith(SUF) && x.length - SUF.length <= 60) ? x.slice(0, -SUF.length) : x.slice(0, 58).replace(/\s+\S*$/, '') + '…'; };
  const fitDesc = s => { const x = String(s || ''); return x.length <= 160 ? x : x.slice(0, 157).replace(/\s+\S*$/, '') + '…'; };
  const title = fitTitle(pg.title), desc = fitDesc(pg.desc);
  const TOOL_IDS = new Set(['home', 'matching', 'panchang', 'calendar', 'rashifal', 'names', 'numerology', 'muhurta', 'puja', 'vrat', 'eclipses', 'japa', 'tithi', 'prashna', 'biodata', 'delivery', 'business', 'dreams', 'famous-charts']);
  const isTool = TOOL_IDS.has(pg.id);

  const graph = [
    {
      '@type': 'WebSite',
      '@id': SITE_URL + '/#site',
      name: 'Grahavani',
      alternateName: ['Grahavani Astrology', 'ग्रहवाणी'],
      url: SITE_URL + '/',
      inLanguage: LANGS.map(l => ALL[l].meta.htmlLang),
      publisher: { '@id': SITE_URL + '/#org' }
    },
    {
      '@type': 'Organization',
      '@id': SITE_URL + '/#org',
      name: 'Grahavani',
      url: SITE_URL + '/',
      logo: { '@type': 'ImageObject', url: SITE_URL + '/icon-512.png', width: 512, height: 512 },
      knowsAbout: [
        'Vedic Astrology', 'Kundali Matching', 'Panchang', 'Rashifal & Horoscopes', 'Shubh Muhurta',
        'Numerology', 'Swapna Shastra', 'Vrat & Upvaas', 'Nakshatras', 'Graha Gochar',
        'Drik Ganita', 'Lahiri Ayanamsha', 'Vimshottari Dasha', 'Ashtakoot Guna Milan'
      ],
      sameAs: [
        ...(SOCIAL.instagram ? [SOCIAL.instagram.url] : []),
        ...(SOCIAL.facebook ? [SOCIAL.facebook.url] : [])
      ]
    }
  ];

  if (isTool) {
    graph.push({
      '@type': 'WebApplication',
      '@id': here + '#app',
      name: pg.h1 || pg.title || L.brand.name,
      url: here,
      description: pg.desc,
      inLanguage: L.meta.htmlLang,
      applicationCategory: 'LifestyleApplication',
      operatingSystem: 'All',
      browserRequirements: 'Requires JavaScript. Requires HTML5.',
      isAccessibleForFree: true,
      offers: { '@type': 'Offer', price: '0', priceCurrency: 'INR' },
      featureList: [
        'Astronomical formula calculations tested against Swiss Ephemeris (1900–2100)',
        'Moon and Lagna within ~1′, other planets within ~3.5′',
        'Chitra Paksha / Lahiri Ayanamsha (~24° 14′)',
        '36 Guna Milan with Nadi and Bhakoot dosha exceptions',
        'Real-time Sunrise, Sunset & Choghadiya table',
        'Available in 6 Indian languages'
      ]
    });
  }

  if (pg.id === 'home') {
    graph.push({
      '@type': 'FAQPage',
      '@id': here + '#faq',
      inLanguage: L.meta.htmlLang,
      mainEntity: L.faq.map(q => ({ '@type': 'Question', name: q.q, acceptedAnswer: { '@type': 'Answer', text: q.a } }))
    });
  } else {
    graph.push({
      '@type': pg.article ? 'Article' : 'WebPage',
      '@id': here + '#page',
      [pg.article ? 'headline' : 'name']: pg.h1 || pg.title,
      description: pg.desc,
      url: here,
      inLanguage: L.meta.htmlLang,
      isPartOf: { '@id': SITE_URL + '/#site' },
      speakable: {
        '@type': 'SpeakableSpecification',
        cssSelector: ['h1', '.lede', '.prose > p:first-of-type', '.ans']
      },
      ...(pg.article ? { mainEntityOfPage: here, image: SITE_URL + '/og.png', ...(pg.datePublished ? { datePublished: pg.datePublished } : {}), ...(pg.dateModified ? { dateModified: pg.dateModified } : {}), author: pg.authorName ? { '@type': 'Person', name: pg.authorName } : { '@type': 'Organization', name: 'Grahavani', url: SITE_URL + '/' }, publisher: { '@id': SITE_URL + '/#org' } } : {})
    });
    graph.push({ '@type': 'BreadcrumbList', itemListElement: crumbs.map((c, i) => ({ '@type': 'ListItem', position: i + 1, name: c.name, item: c.item })) });
    if (pg.faq && pg.faq.length) graph.push({ '@type': 'FAQPage', '@id': here + '#faq', inLanguage: L.meta.htmlLang, mainEntity: pg.faq.map(q => ({ '@type': 'Question', name: q.q, acceptedAnswer: { '@type': 'Answer', text: q.a } })) });
    if (pg.howto) graph.push({ '@type': 'HowTo', '@id': here + '#howto', name: pg.howto.name, inLanguage: L.meta.htmlLang, image: SITE_URL + '/og.png', supply: pg.howto.supply.map(x => ({ '@type': 'HowToSupply', name: x })), step: pg.howto.steps.map((x, i) => ({ '@type': 'HowToStep', position: i + 1, name: x.split(/[.,।]/)[0].slice(0, 80), text: x })) });
    if (pg.event) graph.push({ '@type': 'Event', '@id': here + '#event', name: pg.event.name, startDate: pg.event.startDate, endDate: pg.event.endDate, description: pg.event.description, inLanguage: L.meta.htmlLang, image: SITE_URL + '/og.png', eventAttendanceMode: 'https://schema.org/OfflineEventAttendanceMode', eventStatus: 'https://schema.org/EventScheduled', location: { '@type': 'Place', name: 'India', address: { '@type': 'PostalAddress', addressCountry: 'IN' } }, organizer: { '@id': SITE_URL + '/#org' } });
  }
  const ogLocales = pg.enOnly ? '' : LANGS.filter(l => l !== lang).map(l => `<meta property="og:locale:alternate" content="${ALL[l].meta.ogLocale}">`).join('\n');
  const bingCode = process.env.BING_SITE_VERIFICATION || 'FB5281CB6A82F7D54D3D10A6B0A20355';
  const verify = (process.env.GOOGLE_SITE_VERIFICATION ? `<meta name="google-site-verification" content="${esc(process.env.GOOGLE_SITE_VERIFICATION)}">\n` : '') + `<meta name="msvalidate.01" content="${esc(bingCode)}">\n`;
  return `${pg.id === 'home' ? verify : ''}<title>${esc(title)}</title>
<meta name="description" content="${esc(desc)}">
<meta name="author" content="Grahavani">
<meta name="publisher" content="Grahavani">
<meta name="robots" content="${pg.noindex ? 'noindex, nofollow' : 'index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1'}">
<meta name="googlebot" content="${pg.noindex ? 'noindex, nofollow' : 'index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1'}">
<link rel="canonical" href="${here}">
${alternates}
<meta property="og:type" content="${pg.article ? 'article' : 'website'}">
<meta property="og:site_name" content="Grahavani">
<meta property="og:title" content="${esc(title)}">
<meta property="og:description" content="${esc(desc)}">
<meta property="og:url" content="${here}">
${pg.ogImage ? `<meta property="og:image" content="${esc(pg.ogImage)}">` : `<meta property="og:image" content="${SITE_URL}/og.png">
<meta property="og:image:width" content="1200"><meta property="og:image:height" content="630">`}
<meta property="og:image:alt" content="${esc(pg.h1 || title)}">
<meta property="og:locale" content="${L.meta.ogLocale}">
${ogLocales}
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:title" content="${esc(title)}">
<meta name="twitter:description" content="${esc(desc)}">
<meta name="twitter:image" content="${SITE_URL}/og.png">
<meta name="twitter:image:alt" content="${esc(pg.h1 || pg.title)}">
<meta name="theme-color" content="#16173B">
<link rel="icon" href="/favicon.svg" type="image/svg+xml">
<link rel="manifest" href="/manifest.webmanifest">
<link rel="apple-touch-icon" href="/apple-touch-icon.png">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="preconnect" href="https://cdn.jsdelivr.net" crossorigin>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?${fam}&display=swap">
<style>:root{--f-body:${f.body}, system-ui, -apple-system, 'Segoe UI', sans-serif;--f-display:${f.display}, Georgia, serif}${f.bold ? '.hero h1,.page-hero h1,.sec-head h2,.profile h2,.graha h3,.now-card h3,.gate h3,.modal h2,.formcard h2,.article h1,.article h2{font-weight:600;letter-spacing:0}' : ''}</style>
<script type="application/ld+json">${JSON.stringify({ '@context': 'https://schema.org', '@graph': graph }).replace(/</g, '\\u003c')}</script>
<script defer src="/assets/${i18nFile(lang).name}"></script>`;
}

const icon = spec => {
  const [kind, v] = spec.split(':');
  if (kind === 'gr') return `<svg class="gimg" viewBox="0 0 64 64" aria-hidden="true"><use href="#gr-${v}"/></svg>`;
  if (kind === 'rs') return `<svg class="ui" viewBox="0 0 24 24" aria-hidden="true"><use href="#rs-${v}"/></svg>`;
  return `<svg class="ui" viewBox="0 0 24 24" aria-hidden="true"><use href="#${v}"/></svg>`;
};
const gimg = (p, cls = 'gimg') => `<svg class="${cls}" viewBox="0 0 64 64" aria-hidden="true"><use href="#gr-${p}"/></svg>`;
// Android / iPhone app download badges (hidden inside the app itself)
const SOCIAL = require('./social-links.js').links();
const followRow = L => (SOCIAL.instagram || SOCIAL.facebook) ? `<div class="follow-row no-print"><span>${esc(L.foot.follow)}</span>${SOCIAL.instagram ? `<a class="follow ig" href="${esc(SOCIAL.instagram.url)}" target="_blank" rel="noopener me" aria-label="Instagram">${icon('i:i-instagram')}<b>@${esc(SOCIAL.instagram.handle)}</b></a>` : ''}${SOCIAL.facebook ? `<a class="follow fb" href="${esc(SOCIAL.facebook.url)}" target="_blank" rel="noopener me" aria-label="Facebook">${icon('i:i-facebook')}<b>Facebook</b></a>` : ''}</div>` : '';
const appBadges = L => followRow(L) + `<div class="app-badges no-print"><a class="app-badge" href="/app.apk" download="grahavani.apk" title="${esc(L.dl.button)}">${icon('i:i-android')}<span><small>${esc(L.dl.getOn)}</small><b>Android</b></span></a><a class="app-badge soon" href="${L.meta.path}download/" title="${esc(L.dl.ios)}">${icon('i:i-phone')}<span><small>${esc(L.dl.soon)}</small><b>iPhone</b></span></a></div>`;
const infoHtml = arr => (arr || []).map(a => `<article class="card"><h2 class="h3">${esc(a.h)}</h2>${a.p.map(p => `<p>${esc(p)}</p>`).join('')}</article>`).join('');
const cityHtml = L => `<div class="field cityfield"><label for="c-place">${esc(L.pp.city)}</label><input id="c-place" type="text" role="combobox" aria-expanded="false" aria-controls="c-suggest" aria-autocomplete="list" placeholder="${esc(L.form.placePh)}"><div class="place-meta" id="c-meta"></div><ul id="c-suggest" class="suggest" role="listbox" hidden></ul><button type="button" class="linkbtn" id="c-online">${esc(L.form.lookup)}</button><p class="err" id="c-err" role="alert"></p></div>`;
const personHtml = (L, p) => `<fieldset class="card mperson-form"><legend>${icon('i:i-users')}${esc(L.mt[p === 'b' ? 'boy' : 'girl'])}</legend>
  <select class="pick-saved" data-p="${p}" hidden aria-label="${esc(L.mt.pick)}"></select>
  <div class="field"><label for="${p}-name">${esc(L.form.name)}</label><input id="${p}-name" type="text" placeholder="${esc(L.form.namePh)}"></div>
  <div class="row2"><div class="field"><label for="${p}-date">${esc(L.form.date)}</label><input id="${p}-date" type="date"></div><div class="field"><label for="${p}-time">${esc(L.form.time)}</label><input id="${p}-time" type="time" step="60"></div></div>
  <div class="field"><label for="${p}-place">${esc(L.form.place)}</label><input id="${p}-place" type="text" role="combobox" aria-expanded="false" aria-controls="${p}-suggest" aria-autocomplete="list" placeholder="${esc(L.form.placePh)}"><div class="place-meta" id="${p}-meta"></div><ul id="${p}-suggest" class="suggest" role="listbox" hidden></ul><button type="button" class="linkbtn" id="${p}-online">${esc(L.form.lookup)}</button></div>
  <input type="hidden" id="${p}-lat"><input type="hidden" id="${p}-lon"><input type="hidden" id="${p}-off"></fieldset>`;

// Links into the search pages (lazy: seo-pages.js requires this module)
const seoLinks = (lang, id) => { try { return require('./seo-pages.js').hubLinks(lang, id); } catch (e) { if (process.env.GV_STRICT) throw e; return ''; } };
function render(lang, pg) {
  const L = ALL[lang], base = L.meta.path;
  const langSlug = l => pg.enOnly ? (l === 'en' ? pg.slug : '') : (pg.altSlugs ? (pg.altSlugs[l] || pg.langFallback || '') : pg.slug);
  const navActive = /^learn-/.test(pg.id) ? 'learn/' : pg.slug;
  const navLink = ([slug, key, ico]) => `<a href="${base}${slug}"${slug === navActive ? ' aria-current="page"' : ''}>${icon('i:' + ico)}<span>${esc(L.nav[key])}</span></a>`;
  const allNavItems = NAVS.concat(NAVS_MORE);
  const byKey = Object.fromEntries(allNavItems.map(it => [it[1], it]));
  const footCols = FOOT_GROUPS.map(([gKey, keys]) => {
    const links = keys.map(k => byKey[k]).filter(Boolean).map(navLink).join('');
    const trust = gKey === 'learn' ? `<a href="/en/methodology/"><span>${esc(L.footer.methodology)}</span></a><a href="/en/about/"><span>${esc(L.footer.about)}</span></a><a href="/en/editorial-policy/"><span>${esc(L.footer.editorial)}</span></a><a href="/en/contact/"><span>${esc(L.footer.contact)}</span></a><a href="${base}privacy/"><span>${esc(L.legal.privacyTitle)}</span></a><a href="${base}terms/"><span>${esc(L.legal.termsTitle)}</span></a>` : '';
    return `<div class="footcol"><h4>${esc(L.footer.groups[gKey])}</h4>${links}${trust}</div>`;
  }).join('');
  const nav = FOOT_GROUPS.map(([gKey, keys], gi) => {
    const items = keys.map(k => byKey[k]).filter(Boolean);
    const hasActive = items.some(([slug]) => slug === navActive);
    const links = items.map(navLink).join('');
    return `<div class="navdrop${gi >= 3 ? ' right' : ''}${hasActive ? ' active' : ''}"><button type="button" class="navdrop-btn" aria-expanded="false"${hasActive ? ' aria-current="true"' : ''}><span>${esc(L.footer.groups[gKey])}</span><svg class="chev" viewBox="0 0 24 24" aria-hidden="true"><use href="#i-chev"/></svg></button><div class="navdrop-menu${items.length > 10 ? ' cols2' : ''}">${links}</div></div>`;
  }).join('');
  const navAll = FOOT_GROUPS.map(([gKey, keys], gi) => {
    const items = keys.map(k => byKey[k]).filter(Boolean);
    const hasActive = items.some(([slug]) => slug === navActive);
    const links = items.map(navLink).join('');
    return `<details class="drawgroup"${hasActive || gi === 0 ? ' open' : ''}><summary><span>${esc(L.footer.groups[gKey])}</span><svg class="chev" viewBox="0 0 24 24" aria-hidden="true"><use href="#i-chev"/></svg></summary><div class="drawgroup-links">${links}</div></details>`;
  }).join('');
  let body = pg.body || read(`src/pages/${pg.id}.html`);
  if (pg.toolFaq && pg.faq && pg.faq.length) { const fq = `<section class="tool-faq no-print"><h2 class="sub-h">${esc(L.seo.faqH)}</h2><div class="faq">${pg.faq.map((q, i) => `<details${i === 0 ? ' open' : ''}><summary>${esc(q.q)}<svg viewBox="0 0 24 24" aria-hidden="true"><use href="#i-chev"/></svg></summary><div class="ans">${esc(q.a)}</div></details>`).join('')}</div></section>`; const at = body.lastIndexOf('</main>'); body = at >= 0 ? body.slice(0, at) + fq + body.slice(at) : body + fq; }
  if (new Set(['face', 'palm', 'moles', 'forehead', 'signature', 'thumb', 'foot', 'eye']).has(pg.id)) {
    const disc = `<p class="muted small no-print" style="margin-top:20px">Disclaimer: Readings follow classical Samudrika Shastra rules for guidance and reflection only, and are not a substitute for medical, legal, or financial advice.</p>`;
    const at = body.lastIndexOf('</main>');
    body = at >= 0 ? body.slice(0, at) + disc + body.slice(at) : body + disc;
  }
  body = body.replace('<!--CITY-->', cityHtml(L)).replace('<!--APPBADGES-->', appBadges(L))
    .replace('<!--PERSON:b-->', personHtml(L, 'b')).replace('<!--PERSON:g-->', personHtml(L, 'g'))
    .replace('<!--INFO-->', infoHtml(L.info[pg.id]))
    .replace(/<!--SEOLINKS:(\w+)-->/g, (m, id) => seoLinks(lang, id))
    .replace('<!--RELOPTS-->', ['self', 'spouse', 'father', 'mother', 'son', 'daughter', 'brother', 'sister', 'friend', 'other'].map(r => `<option value="${r}">${esc(L.rel[r])}</option>`).join(''))
    .replace('<!--TOOLS-->', NAVS.slice(1).concat(NAVS_MORE.slice(0, 3)).map(([slug, key, ico]) => `<a class="card tool" href="${base}${slug}"><span class="fi">${icon('i:' + ico)}</span><h3>${esc(L.tools[key].h)}</h3><p>${esc(L.tools[key].p)}</p><span class="go-arrow">→</span></a>`).join(''))
    .replace('<!--FEATURES-->', () => L.static.features.map(f => `<article class="card feature"><span class="fi">${icon(f.icon)}</span><h3>${esc(f.h)}</h3><p>${esc(f.p)}</p></article>`).join(''))
    .replace('<!--ABOUT-->', () => L.static.about.map(a => `<article class="card"><h3>${esc(a.h)}</h3>${a.p.map(p => `<p>${esc(p)}</p>`).join('')}</article>`).join(''))
    .replace('<!--FAQ-->', () => L.faq.map((q, i) => `<details${i === 0 ? ' open' : ''}><summary>${esc(q.q)}<svg viewBox="0 0 24 24" aria-hidden="true"><use href="#i-chev"/></svg></summary><div class="ans">${esc(q.a)}</div></details>`).join(''));
  const scripts = (PLACES_PAGES.has(pg.bundle) ? `<script src="/assets/places.js?v=${BUILD}" defer></script>\n` : '') + (ENGINE_PAGES.has(pg.bundle) ? `<script src="/assets/engine.js?v=${BUILD}" defer></script>\n` : '') + `<script src="/assets/${pg.bundle}.js?v=${BUILD}" defer></script>`;
  let html = read('src/layout.html');
  html = html.replace('<!--APPBADGES-->', () => appBadges(L)).replace('<!--FOOTSEO-->', () => seoLinks(lang, 'footer')).replace('<!--HEAD-->', () => head(lang, pg))
    .replace('<!--SPRITE-->', () => read('src/sprite.svg').replace(/<!--[\s\S]*?-->/g, '').replace(/>\s+</g, '><').replace(/\s{2,}/g, ' ').trim())
    .replace('<!--PAGEID-->', pg.id)
    .replace('<!--NAV-->', () => nav).replace('<!--NAVALL-->', () => navAll).replace('<!--FOOTNAV-->', () => footCols)
    .replace('<!--NEWHREF-->', pg.id === 'home' ? '#top' : base)
    .replace('<!--LANGOPTS-->', LANGS.map(l => `<option value="${l}" data-href="${ALL[l].meta.path}${langSlug(l)}"${l === lang ? ' selected' : ''}>${esc(ALL[l].meta.langName)}</option>`).join(''))
    .replace('<!--LANGLINKS-->', LANGS.map(l => `<a href="${ALL[l].meta.path}${langSlug(l)}" hreflang="${ALL[l].meta.htmlLang}" lang="${ALL[l].meta.htmlLang}" style="margin:0 6px">${esc(ALL[l].meta.langName)}</a>`).join(''))
    .replace('<!--BODY-->', () => body)
    .replace('<!--SCRIPTS-->', scripts);
  return html.replace(/\{\{([\w.]+)\}\}/g, (m, key) => key === 'build' ? BUILD : key === 'home' ? base : esc(tr(L, key)));
}


module.exports = { i18nFile, ROOT, SITE_URL, LANGS, BUILD, ALL, FONTS, E, SIGN_SLUG, PL, BENEFIC, DIGBALA, GOCHAR_GOOD, NAVS, NAVS_MORE, BUNDLES, PLACES_PAGES,
  read, json, esc, isObj, merge, deepMap, translit, url, tr, list, head, icon, gimg, appBadges, infoHtml, cityHtml, personHtml, render };
