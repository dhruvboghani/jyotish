// GET /api/seo?t=panchang|rahu|chogh|rashi&lang=en&slug=<city or sign>   — server-rendered daily pages
// GET /api/seo?t=sitemap                                                  — sitemap of those pages, lastmod today
// Public URLs (/panchang/delhi/, /hi/rahu-kaal/surat/, /rashifal/mesha/ …) are rewritten here by vercel.json.
// Pages are cached at the edge until the next local midnight, so each one is computed about once a day.
const S = require('../site.js');

const untilMidnight = tzMin => { const now = Date.now(), loc = new Date(now + tzMin * 60000); const next = Date.UTC(loc.getUTCFullYear(), loc.getUTCMonth(), loc.getUTCDate() + 1) - tzMin * 60000; return Math.max(60, Math.round((next - now) / 1000) + 30); };
const send = (res, status, type, body, sMaxAge) => {
  res.setHeader('Content-Type', type);
  if (status === 200) {
    const edgeAge = Math.max(Number(sMaxAge) || 0, 14400);
    const cc = `public, max-age=3600, s-maxage=${edgeAge}, stale-while-revalidate=604800`;
    res.setHeader('Cache-Control', cc);
    res.setHeader('CDN-Cache-Control', `public, s-maxage=${edgeAge}, stale-while-revalidate=604800`);
  } else {
    res.setHeader('Cache-Control', 'public, max-age=3600, s-maxage=86400, stale-while-revalidate=604800');
    res.setHeader('CDN-Cache-Control', 'public, s-maxage=86400, stale-while-revalidate=604800');
  }
  if (typeof res.status === 'function') res.status(status); else res.statusCode = status;
  if (typeof res.send === 'function') return res.send(body);
  return res.end(body);
};

// Warm-instance LRU cache so repeated bot/user hits across query variants don't recompute astronomy/HTML
const MEM_CACHE = new Map();
function memGet(k) {
  const v = MEM_CACHE.get(k);
  if (!v) return null;
  if (v.exp && Date.now() > v.exp) { MEM_CACHE.delete(k); return null; }
  MEM_CACHE.delete(k); MEM_CACHE.set(k, v);
  return v;
}
function memSet(k, v, ttlSec) {
  if (MEM_CACHE.size >= 120) MEM_CACHE.delete(MEM_CACHE.keys().next().value);
  MEM_CACHE.set(k, { ...v, exp: Date.now() + Math.min(ttlSec, 86400) * 1000 });
}

function notFound(lang) {
  const L = S.ALL[lang];
  const pg = { id: 'notfound', slug: '', title: L.seo.cp.allCities, desc: L.seo.cp.indexLede, noindex: true, bundle: 'base', body: `<main class="wrap page"><div class="page-hero"><h1>404</h1><p class="lede"><a href="${L.meta.path}panchang/cities/">${S.esc(L.seo.cp.allCities)}</a> · <a href="${L.meta.path}rashifal/">${S.esc(L.pages.rashifal.name)}</a></p></div></main>` };
  return S.render(lang, pg);
}

function sitemap() {
  const { isIndexable } = require('../indexable.js');
  const SP = require('../seo-pages.js'), SP2 = require('../seo-pages2.js');
  const nowIst = new Date(Date.now() + 330 * 60000);
  const today = nowIst.toISOString().slice(0, 10);
  const mon = new Date(nowIst.getTime() - ((nowIst.getUTCDay() + 6) % 7) * 86400000).toISOString().slice(0, 10);
  const urls = [...SP.dailySlugs(), ...SP2.dailySlugs2()].flatMap(slug => {
    const isDaily = /^panchang\//.test(slug) || (/^rashifal\//.test(slug) && !/\/(weekly|monthly)\/$/.test(slug));
    const mod = isDaily ? today : mon, freq = isDaily ? 'daily' : 'weekly';
    return S.LANGS.filter(l => isIndexable(l, slug)).map(l => `  <url>
    <loc>${S.url(l, slug)}</loc>
    <lastmod>${mod}</lastmod>
    <changefreq>${freq}</changefreq>
    <priority>${/^panchang\//.test(slug) || /^rashifal\//.test(slug) ? '0.8' : '0.7'}</priority>
${S.LANGS.filter(a => isIndexable(a, slug)).map(a => `    <xhtml:link rel="alternate" hreflang="${S.ALL[a].meta.htmlLang}" href="${S.url(a, slug)}"/>`).join('\n')}
    <xhtml:link rel="alternate" hreflang="x-default" href="${S.url('hi', slug)}"/>
  </url>`);
  });
  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">\n${urls.join('\n')}\n</urlset>\n`;
}

module.exports = async (req, res) => {
  const q = req.query || Object.fromEntries(new URL(req.url, 'http://x').searchParams);
  const lang = S.LANGS.includes(q.lang) ? q.lang : 'hi', t = String(q.t || ''), slug = String(q.slug || '').toLowerCase();
  try {
    // Fast-reject obvious scanner / non-page paths before loading heavy SEO modules
    if (t === 'guide' && (!slug || /\.(php|asp|aspx|jsp|env|git|sql|bak|zip|tar|gz|txt|xml|json|ico|png|jpg|css|js)\/?$/i.test(slug) || /^wp-/.test(slug))) {
      return send(res, 404, 'text/plain; charset=utf-8', 'Not found');
    }
    // Blog (posts from the database; cached 5 minutes at the edge so a new post shows up quickly)
    if (t === 'blog' || t === 'post' || t === 'blogmap') {
      const B = require('../blog.js');
      if (t === 'blogmap') return send(res, 200, 'application/xml; charset=utf-8', await B.sitemap(), 900);
      if (t === 'post') { const pg = /^[a-z0-9-]{1,90}$/.test(slug) ? await B.postPage(lang, slug) : null; return pg ? send(res, 200, 'text/html; charset=utf-8', S.render(lang, pg), 300) : send(res, 404, 'text/html; charset=utf-8', notFound(lang)); }
      const cat = B.CATS.includes(slug) ? slug : null; if (slug && !cat) return send(res, 404, 'text/html; charset=utf-8', notFound(lang));
      const page = Math.max(1, Math.min(200, parseInt(q.p, 10) || 1));
      return send(res, 200, 'text/html; charset=utf-8', S.render(lang, await B.indexPage(lang, { cat, page })), 300);
    }
    const dayKey = new Date(Date.now() + 330 * 60000).toISOString().slice(0, 10);
    const ck = (t === 'guide' || t === 'page') ? `g|${lang}|${slug}` : `${t}|${lang}|${slug}|${dayKey}`;
    const hit = memGet(ck);
    if (hit) return send(res, hit.status, hit.type, hit.body, hit.age);

    if (t === 'page' || t === 'guide') {
      const PC = require('../pages-catalog.js');
      let html = PC.renderPage(lang, slug);
      if (!html && t === 'guide') html = require('../guide-router.js').renderGuide(lang, slug);
      if (!html) return send(res, 404, 'text/html; charset=utf-8', notFound(lang));
      memSet(ck, { status: 200, type: 'text/html; charset=utf-8', body: html, age: 2592000 }, 86400);
      return send(res, 200, 'text/html; charset=utf-8', html, 2592000);
    }
    if (t === 'sitemap') {
      const xml = sitemap(), age = untilMidnight(330);
      memSet(ck, { status: 200, type: 'application/xml; charset=utf-8', body: xml, age }, age);
      return send(res, 200, 'application/xml; charset=utf-8', xml, age);
    }
    if (t === 'panchang' || t === 'rahu' || t === 'chogh') {
      const SP = require('../seo-pages.js'), D = require('../seo-data.js');
      const fn = t === 'panchang' ? SP.cityPanchang : t === 'rahu' ? SP.cityRahu : SP.cityChogh;
      const c = D.CITY[slug]; if (!c) return send(res, 404, 'text/html; charset=utf-8', notFound(lang));
      const html = S.render(lang, fn(lang, c)), age = untilMidnight(D.cityToday(c).tz);
      memSet(ck, { status: 200, type: 'text/html; charset=utf-8', body: html, age }, age);
      return send(res, 200, 'text/html; charset=utf-8', html, age);
    }
    if (t === 'rweek' || t === 'rmonth') {
      const SP2 = require('../seo-pages2.js');
      const s = S.SIGN_SLUG.indexOf(slug); if (s < 0) return send(res, 404, 'text/html; charset=utf-8', notFound(lang));
      const html = S.render(lang, SP2.signPeriod(lang, s, t === 'rweek' ? 'weekly' : 'monthly')), age = untilMidnight(330);
      memSet(ck, { status: 200, type: 'text/html; charset=utf-8', body: html, age }, age);
      return send(res, 200, 'text/html; charset=utf-8', html, age);
    }
    if (t === 'rashi') {
      const SP = require('../seo-pages.js');
      const s = S.SIGN_SLUG.indexOf(slug); if (s < 0) return send(res, 404, 'text/html; charset=utf-8', notFound(lang));
      const html = S.render(lang, SP.signDaily(lang, s)), age = untilMidnight(330);
      memSet(ck, { status: 200, type: 'text/html; charset=utf-8', body: html, age }, age);
      return send(res, 200, 'text/html; charset=utf-8', html, age);
    }
    return send(res, 404, 'text/html; charset=utf-8', notFound(lang));
  } catch (e) {
    console.error('seo page', t, slug, lang, e);
    return send(res, 500, 'text/plain; charset=utf-8', 'Error');
  }
};
module.exports.notFound = notFound;
