/* Trust & GEO pages: /methodology/, /about/, /contact/, /editorial-policy/. */
const S = require('./site.js');
const { esc, url } = S;

const SUPPORT_EMAIL = process.env.SUPPORT_EMAIL || 'support@grahavani.dhruvboghani.com';
const PUBLISHED = '2026-11-20';
const MODIFIED = '2026-12-01';

function trustPage(L, id, slug, title, desc, h1, eyebrow, lede, bodyHtml, extra = {}) {
  const base = L.meta.path;
  const body = `<main class="wrap page article">
  <nav class="crumbs" aria-label="breadcrumb"><a href="${base}">${esc(L.brand.name)}</a> › <span>${esc(h1)}</span></nav>
  <div class="article-head"><div><p class="eyebrow">${esc(eyebrow)}</p><h1>${esc(h1)}</h1><p class="lede">${esc(lede)}</p><p class="muted small" style="margin-top:8px">By <strong>Dhruv Boghani</strong> · Last updated <time datetime="${MODIFIED}">1 Dec 2026</time></p></div></div>
  <div class="card prose">${bodyHtml}</div>
  <div class="card cta-card"><div><b>Generate your free Janma Kundali with the same astronomical engine.</b></div><a class="btn-cta" href="${base}">Open Kundali Calculator</a></div>
</main>`;
  return {
    id,
    slug,
    article: true,
    bundle: 'base',
    priority: id === 'methodology' ? '0.8' : '0.5',
    freq: 'monthly',
    title: `${title} — ${L.brand.name}`,
    desc,
    h1,
    body,
    datePublished: PUBLISHED,
    dateModified: MODIFIED,
    authorName: 'Dhruv Boghani',
    crumbs: L2 => [{ name: h1, item: url(L2.meta.code, slug) }],
    ...extra
  };
}

function methodologyPage(L) {
  const html = `
<h2>1. What We Calculate</h2>
<p>Grahavani computes sidereal planetary longitudes for all nine grahas (Sun, Moon, Mars, Mercury, Jupiter, Venus, Saturn, Rahu, and Ketu), Lagna (Ascendant), Equal/Sripati house cusps, Navamsha (D9) and divisional charts (D2–D60), Vimshottari Mahadasha/Antardasha/Pratyantardasha timelines, Ashtakavarga, daily Panchang (Tithi, Nakshatra, Yoga, Karana, Vara), Rahu Kaal, Choghadiya, and 36-point Ashtakoota Kundali Milan.</p>

<h2>2. Ephemeris and Astronomical Method</h2>
<p>All calculations run on Grahavani's deterministic JavaScript astronomical engine (<code>lib/engine.js</code>) using analytical orbital mathematics aligned with NASA JPL DE405 principles. Longitudes are converted from the tropical ecliptic to the sidereal (Nirayana) zodiac using the <strong>Chitra Paksha (Lahiri) Ayanamsha</strong>, following the Indian Calendar Reform Committee reference (~24° 14′).</p>

<h2>3. Accuracy Test Results</h2>
<p>Every release is benchmarked against Swiss Ephemeris across test dates spanning 1900–2100:</p>
<table>
  <thead><tr><th>Body / Point</th><th>Max Deviation vs Swiss Ephemeris</th><th>Reference Frame</th></tr></thead>
  <tbody>
    <tr><td>Moon &amp; Lagna</td><td>Within ~1′ (1 arcminute)</td><td>Geocentric Sidereal (Lahiri)</td></tr>
    <tr><td>Sun, Mercury, Venus, Mars</td><td>Within ~3.5′</td><td>Geocentric Sidereal (Lahiri)</td></tr>
    <tr><td>Jupiter, Saturn, Rahu, Ketu</td><td>Within ~3.5′</td><td>Mean / True Node Sidereal</td></tr>
  </tbody>
</table>

<h2>4. Time Zone &amp; Historical Offset Handling</h2>
<p>Birth charts convert local civil time to Universal Time (UT / Julian Day) using historical IANA time-zone rules, including Indian Standard Time (+05:30), India 1942–1945 war time (+06:30), and Daylight Saving Time (DST) transitions for births outside India.</p>

<h2>5. Classical Jyotish Rules Used</h2>
<p>Yogas, doshas (including Mangal Dosha from Lagna, Moon, and Venus), Ashtakoota Guna Milan (with Nadi and Bhakoot cancellation rules), and planetary dignity (exaltation, debilitation, own sign, Digbala) follow classical Parashari principles grounded in <em>Brihat Parashara Hora Shastra</em> (BPHS) and standard Panchang Siddhanta conventions.</p>

<h2>6. Limits of Astronomical Calculation</h2>
<p>Lagna and house cusps shift roughly 1° every 4 minutes; an inaccurate birth time can change the Ascendant or Navamsha. Jyotish interpretations are traditional frameworks for reflection and planning — not deterministic guarantees.</p>

<h2>7. Calculation Changelog</h2>
<ul>
  <li><strong>Dec 2026:</strong> Added on-demand edge-cached rendering for 781 guide pages per language and updated 2026–2027 Panchang &amp; festival tables.</li>
  <li><strong>Nov 2026:</strong> Verified Moon and Lagna accuracy within 1′ against Swiss Ephemeris across 1900–2100.</li>
</ul>`;
  return trustPage(
    L,
    'methodology',
    'methodology/',
    'Methodology & Astronomical Accuracy',
    'How Grahavani calculates Kundali, Lagna, Panchang, and Dasha using Lahiri ayanamsa, orbital math, and BPHS rules.',
    'Methodology & Astronomical Accuracy',
    'GEO & Calculation Reference',
    'How Grahavani computes sidereal charts, Panchang timings, and classical Jyotish rules — and how we benchmark accuracy.',
    html
  );
}

function aboutPage(L) {
  const html = `
<h2>Who Built Grahavani</h2>
<p>Grahavani was created by <strong>Dhruv Boghani</strong>, a senior full-stack and AI engineer, to make authentic Vedic Jyotish calculations transparent, fast, and free across Indian languages.</p>

<h2>Why We Built It</h2>
<p>Many online Kundali tools hide their math behind paywalls or approximate birth times inaccurately. Grahavani computes every chart deterministically using sidereal orbital mathematics, Lahiri ayanamsa, and classical Parashari rules — with zero login required for core calculations and full support for English, Hindi, Gujarati, Tamil, Telugu, and Kannada.</p>

<h2>Classical Sources</h2>
<p>Planetary dignities, yogas, dasha periods, and panchang rules follow established Vedic texts including <em>Brihat Parashara Hora Shastra</em> (BPHS), <em>Phaladeepika</em>, <em>Muhurta Chintamani</em>, and the Government of India Calendar Reform Committee's Chitra Paksha ayanamsa standard.</p>

<h2>Contact</h2>
<p>Questions, bug reports, or feedback? Email <a href="mailto:${esc(SUPPORT_EMAIL)}">${esc(SUPPORT_EMAIL)}</a> or visit our <a href="${L.meta.path}contact/">Contact page</a>.</p>`;
  return trustPage(
    L,
    'about',
    'about/',
    'About Grahavani',
    'About Grahavani, its creator Dhruv Boghani, our astronomical engine, and classical Vedic Jyotish sources.',
    'About Grahavani',
    'About Us',
    'Transparent Vedic astrology calculations built for accuracy, speed, and accessibility in 6 languages.',
    html
  );
}

function contactPage(L) {
  const html = `
<h2>Get in Touch</h2>
<p>For calculation questions, bug reports, data deletion requests, or partnerships, write to us at:</p>
<p><strong>Email:</strong> <a href="mailto:${esc(SUPPORT_EMAIL)}">${esc(SUPPORT_EMAIL)}</a></p>

<h2>Response Time</h2>
<p>We review all messages and typically respond within <strong>24–48 business hours</strong>.</p>

<h2>Reporting a Calculation Issue</h2>
<p>If a chart or Panchang timing looks unexpected, please include the birth date, birth time, city/coordinates, and the page URL so we can reproduce and verify it against our ephemeris benchmark.</p>`;
  return trustPage(
    L,
    'contact',
    'contact/',
    'Contact Grahavani',
    'Contact Grahavani support for calculation questions, feedback, or data requests.',
    'Contact Grahavani',
    'Support',
    'Reach the Grahavani team for support, feedback, or calculation inquiries.',
    html
  );
}

function editorialPolicyPage(L) {
  const html = `
<h2>How Guides &amp; Rules Are Written</h2>
<p>All astrological guides, yoga definitions, dosha checks, and panchang explanations on Grahavani are structured around classical Jyotish texts (<em>Brihat Parashara Hora Shastra</em>, <em>Muhurta Chintamani</em>, <em>Swapna Chintamani</em>) and verified against deterministic engine outputs.</p>

<h2>Accuracy &amp; Updates</h2>
<p>Astronomical tables (tithi, nakshatra, eclipses, transits, and festival dates) are generated directly from <code>lib/engine.js</code> and updated ahead of each calendar year. We do not publish fabricated horoscopes or unverified planetary claims.</p>

<h2>Guidance-Only Disclaimer</h2>
<p>Vedic astrology, Panchang, Samudrika Shastra (face, palm, mole, and related readings), and numerology are traditional interpretive systems. All readings on Grahavani are provided for <strong>guidance, education, and personal reflection only</strong> — never as a substitute for qualified medical, legal, financial, or psychological advice.</p>`;
  return trustPage(
    L,
    'editorial-policy',
    'editorial-policy/',
    'Editorial Policy',
    'How Grahavani writes, verifies, and updates Vedic astrology guides and readings.',
    'Editorial Policy',
    'Trust & Standards',
    'Our standards for classical sourcing, astronomical verification, and responsible guidance.',
    html
  );
}

function trustPagesFor(L) {
  return [
    methodologyPage(L),
    aboutPage(L),
    contactPage(L),
    editorialPolicyPage(L)
  ];
}

module.exports = { trustPagesFor };
