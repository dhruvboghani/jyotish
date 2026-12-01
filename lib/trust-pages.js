/* Trust & GEO pages: /methodology/, /about/, /contact/, /editorial-policy/ (English-only). */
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
    enOnly: true,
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
<p>All calculations run on Grahavani's deterministic JavaScript astronomical engine (<code>lib/engine.js</code>) using analytical orbital formulas (VSOP87-style series for the Sun and planets, ELP-2000-style lunar terms, and Meeus solar/lunar algorithms). Tropical ecliptic longitudes are converted to the sidereal (Nirayana) zodiac using the <strong>Chitra Paksha (Lahiri) Ayanamsha</strong>, following the Government of India Calendar Reform Committee reference (~24° 14′).</p>

<h2>3. Accuracy Comparison vs. Swiss Ephemeris</h2>
<p>We compare <code>lib/engine.js</code> outputs against Swiss Ephemeris reference longitudes across sample dates spanning 1900–2100:</p>
<table>
  <thead><tr><th>Body / Point</th><th>Observed Max Deviation (1900–2100)</th><th>Reference Frame</th></tr></thead>
  <tbody>
    <tr><td>Moon &amp; Lagna</td><td>Within ~1′ (1 arcminute)</td><td>Geocentric Sidereal (Lahiri)</td></tr>
    <tr><td>Sun, Mercury, Venus, Mars</td><td>Within ~3.5′</td><td>Geocentric Sidereal (Lahiri)</td></tr>
    <tr><td>Jupiter, Saturn, Rahu, Ketu</td><td>Within ~3.5′</td><td>Mean / True Node Sidereal</td></tr>
  </tbody>
</table>
<p>For practical Kundali reading, 1′–3.5′ of planetary arc is well below the width of a Nakshatra (13° 20′) or a Navamsha (3° 20′), though births within seconds of a sign or nakshatra cusp should always be verified with exact birth-time rectification.</p>

<h2>4. Time Zone &amp; Historical Offset Handling</h2>
<p>Birth charts convert local civil time to Universal Time (UT / Julian Day) using historical IANA time-zone rules, including Indian Standard Time (+05:30), India 1942–1945 war time (+06:30), and Daylight Saving Time (DST) transitions for births outside India.</p>

<h2>5. Classical Jyotish Rules Used</h2>
<p>Yogas, doshas (including Mangal Dosha from Lagna, Moon, and Venus), Ashtakoota Guna Milan (with Nadi and Bhakoot cancellation rules), and planetary dignity (exaltation, debilitation, own sign, Digbala) follow classical Parashari principles grounded in <em>Brihat Parashara Hora Shastra</em> (BPHS) and standard Panchang Siddhanta conventions.</p>

<h2>6. Limits of Astronomical Calculation</h2>
<p>Lagna and house cusps shift roughly 1° every 4 minutes; an inaccurate birth time can change the Ascendant or Navamsha. Jyotish interpretations are traditional frameworks for reflection and planning — not deterministic guarantees or a substitute for medical, legal, or financial advice.</p>

<h2>7. Calculation Changelog</h2>
<ul>
  <li><strong>Dec 2026:</strong> Added on-demand edge-cached rendering for guide pages and updated 2026–2027 Panchang &amp; festival tables.</li>
  <li><strong>Nov 2026:</strong> Verified Moon and Lagna within ~1′ and other planets within ~3.5′ against Swiss Ephemeris across 1900–2100.</li>
</ul>`;
  return trustPage(
    L,
    'methodology',
    'methodology/',
    'Methodology & Astronomical Accuracy',
    'How Grahavani calculates Kundali, Lagna, Panchang, and Dasha using Lahiri ayanamsa, orbital formulas, and BPHS rules.',
    'Methodology & Astronomical Accuracy',
    'Calculation Reference',
    'How Grahavani computes sidereal charts, Panchang timings, and classical Jyotish rules — and how our formulas compare with Swiss Ephemeris.',
    html
  );
}

function aboutPage(L) {
  const html = `
<h2>Who Built Grahavani</h2>
<p>Grahavani was created by <strong>Dhruv Boghani</strong>, a senior full-stack and AI engineer, to make authentic Vedic Jyotish calculations transparent, fast, and free across Indian languages.</p>

<h2>Why We Built It</h2>
<p>Many online Kundali tools hide their calculations behind paywalls, add unnecessary clutter, or handle historical time zones and Daylight Saving Time inaccurately. Grahavani computes every chart deterministically in pure JavaScript using sidereal orbital formulas, Chitra Paksha (Lahiri) ayanamsa, and classical Parashari rules — with zero login required for core calculations and full localization across English, Hindi, Gujarati, Tamil, Telugu, and Kannada.</p>

<h2>What Makes Grahavani Different</h2>
<ul>
  <li><strong>Openly documented math:</strong> Our <a href="/methodology/">Methodology page</a> explains the exact orbital formulas, ayanamsa, and accuracy bounds tested against Swiss Ephemeris (1900–2100).</li>
  <li><strong>Complete Jyotish toolkit:</strong> Beyond the Janma Kundali, Grahavani provides 36-Guna Kundali Milan, Mangal Dosha checks, Vimshottari Mahadasha &amp; Antardasha timelines, Ashtakavarga, Navamsha (D9) and divisional charts, daily Panchang for 142 cities, and Shubh Muhurat calendars.</li>
  <li><strong>Privacy-first:</strong> Birth details stay in your browser unless you explicitly choose to save a chart to your account.</li>
</ul>

<h2>Classical Sources</h2>
<p>Planetary dignities, yogas, dasha periods, and panchang rules follow established Vedic texts including <em>Brihat Parashara Hora Shastra</em> (BPHS), <em>Phaladeepika</em>, <em>Muhurta Chintamani</em>, and the Government of India Calendar Reform Committee's Chitra Paksha ayanamsa standard.</p>

<h2>Contact</h2>
<p>Questions, bug reports, or feedback? Email <a href="mailto:${esc(SUPPORT_EMAIL)}">${esc(SUPPORT_EMAIL)}</a> or visit our <a href="/contact/">Contact page</a>.</p>`;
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
<p>We welcome feedback, bug reports, feature suggestions, and data-deletion requests from users, astrologers, and researchers.</p>
<p><strong>Support Email:</strong> <a href="mailto:${esc(SUPPORT_EMAIL)}">${esc(SUPPORT_EMAIL)}</a></p>

<h2>Response Time</h2>
<p>We review all incoming messages and typically respond within <strong>24–48 business hours</strong>.</p>

<h2>Reporting a Calculation or Panchang Issue</h2>
<p>If a chart, Lagna degree, Dasha date, or Panchang timing looks unexpected, please include the following details so we can reproduce and verify it against our ephemeris reference:</p>
<ul>
  <li><strong>Birth or query date and time</strong> (including AM/PM or 24-hour format)</li>
  <li><strong>City, state, and country</strong> (or exact latitude/longitude and UTC offset)</li>
  <li><strong>Page URL</strong> and the specific field or section that looked off</li>
</ul>

<h2>Privacy &amp; Account Requests</h2>
<p>If you created an account to save Kundali profiles and want your saved data exported or permanently deleted, email us from your registered address or use the account controls in <a href="/settings/">Settings</a>. See our <a href="/privacy/">Privacy Policy</a> for full details.</p>`;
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
<p>All astrological guides, yoga definitions, dosha checks, and panchang explanations on Grahavani are structured around classical Jyotish texts (<em>Brihat Parashara Hora Shastra</em>, <em>Phaladeepika</em>, <em>Muhurta Chintamani</em>, and <em>Swapna Chintamani</em>) and verified against deterministic outputs from our astronomical engine.</p>

<h2>Astronomical &amp; Calendar Verification</h2>
<p>Astronomical tables — including Tithi, Nakshatra, Yoga, Karana, Rahu Kaal, Choghadiya, eclipses, planetary transits, and festival dates — are computed directly from <code>lib/engine.js</code> and updated ahead of each calendar year. We do not publish fabricated horoscopes, generic copy-pasted predictions, or unverified planetary claims.</p>

<h2>Multilingual Standards</h2>
<p>Grahavani serves users in English, Hindi, Gujarati, Tamil, Telugu, and Kannada. Traditional Sanskrit and Jyotish terms (such as Lagna, Nakshatra, Rashi, Mahadasha, and Tithi) are preserved alongside clear explanations in each language. Where a specialized page is available only in English, it is published strictly under the canonical English URL rather than duplicated across language prefixes.</p>

<h2>Corrections &amp; Updates</h2>
<p>When calculation formulas, time-zone rules, or classical interpretations are refined, the updated date is reflected on the page and in our <a href="/methodology/">Methodology changelog</a>. Readers can report any discrepancy via our <a href="/contact/">Contact page</a>.</p>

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
