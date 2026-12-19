/* Resolves any Next.js App Router path into (lang, pg) and extracts rendered parts for app/[[...slug]]/page.js. */
const S = require('./site.js');
const { ALL, LANGS, SIGN_SLUG, SITE_URL, BUILD, render } = S;

async function resolveRoute(slugParts) {
  const arr = Array.isArray(slugParts) ? slugParts.filter(Boolean) : [];
  let lang = 'hi';
  let rest = arr;
  if (arr.length && LANGS.includes(arr[0]) && arr[0] !== 'hi') {
    lang = arr[0];
    rest = arr.slice(1);
  }
  const joined = rest.join('/').toLowerCase();

  if (joined && /\.(php|asp|aspx|jsp|env|git|sql|bak|zip|tar|gz|txt|xml|json|ico|png|jpg|css|js)$/i.test(joined)) {
    return null;
  }

  const PC = require('./pages-catalog.js');
  const staticPg = PC.resolvePage(lang, joined);
  if (staticPg) return { lang, pg: staticPg };

  if (rest.length === 2 && (rest[0] === 'panchang' || rest[0] === 'rahu-kaal' || rest[0] === 'choghadiya')) {
    const SP = require('./seo-pages.js'), D = require('./seo-data.js');
    const c = D.CITY[rest[1].toLowerCase()];
    if (c) {
      const fn = rest[0] === 'panchang' ? SP.cityPanchang : rest[0] === 'rahu-kaal' ? SP.cityRahu : SP.cityChogh;
      return { lang, pg: fn(lang, c) };
    }
  }

  if (rest[0] === 'rashifal' && (rest.length === 2 || (rest.length === 3 && (rest[2] === 'weekly' || rest[2] === 'monthly')))) {
    const s = SIGN_SLUG.indexOf(rest[1].toLowerCase());
    if (s >= 0) {
      if (rest.length === 2) return { lang, pg: require('./seo-pages.js').signDaily(lang, s) };
      return { lang, pg: require('./seo-pages2.js').signPeriod(lang, s, rest[2]) };
    }
  }

  if (rest[0] === 'share-market-rashifal') {
    const SMKT = require('./seo-market.js');
    if (rest.length === 1) return { lang, pg: SMKT.marketHubPage(lang) };
    if (rest.length === 2 && rest[1].toLowerCase() === 'weekly') return { lang, pg: SMKT.marketWeeklyPage(lang) };
    if (rest.length === 2) {
      const s = SIGN_SLUG.indexOf(rest[1].toLowerCase());
      if (s >= 0) return { lang, pg: SMKT.marketSignPage(lang, s) };
    }
    return null;
  }

  if (rest.length === 1 && rest[0] === 'muhurat-trading-2027') {
    return { lang, pg: require('./seo-market.js').muhuratTradingPage(lang) };
  }

  if (rest[0] === 'blog') {
    const B = require('./blog.js');
    if (rest.length === 1) return { lang, pg: await B.indexPage(lang, { cat: null, page: 1 }) };
    if (rest.length === 3 && rest[1] === 'category') {
      const cat = B.CATS.includes(rest[2].toLowerCase()) ? rest[2].toLowerCase() : null;
      return cat ? { lang, pg: await B.indexPage(lang, { cat, page: 1 }) } : null;
    }
    if (rest.length === 2 && /^[a-z0-9-]{1,90}$/.test(rest[1].toLowerCase())) {
      const pg = await B.postPage(lang, rest[1].toLowerCase());
      return pg ? { lang, pg } : null;
    }
    return null;
  }

  const GR = require('./guide-router.js');
  const guidePg = GR.resolveGuide(lang, joined);
  if (guidePg) return { lang, pg: guidePg };

  return null;
}

function buildMetadata(lang, pg) {
  const L = ALL[lang];
  const { title: fullTitle, desc } = require('./seo-meta.js').normalizeSeo(lang, pg);
  const canonical = pg.enOnly ? `${SITE_URL}/en/${pg.slug}` : S.url(lang, pg.canonicalSlug || pg.slug);
  const langSlug = l => pg.altSlugs ? (pg.altSlugs[l] || pg.langFallback || '') : pg.slug;
  const languages = pg.enOnly
    ? { 'en-IN': canonical, 'x-default': canonical }
    : Object.fromEntries([
        ...LANGS.map(l => [ALL[l].meta.htmlLang, `${SITE_URL}${ALL[l].meta.path}${langSlug(l)}`]),
        ['x-default', `${SITE_URL}${ALL.hi.meta.path}${langSlug('hi')}`]
      ]);
  return {
    title: fullTitle,
    description: desc,
    alternates: { canonical, languages },
    robots: pg.noindex ? { index: false, follow: true } : { index: true, follow: true },
    openGraph: {
      type: 'website',
      siteName: 'Grahavani',
      title: fullTitle,
      description: desc,
      url: canonical,
      locale: L.meta.ogLocale,
      images: [{ url: pg.ogImage || `${SITE_URL}/og.png`, width: 1200, height: 630, alt: pg.h1 || fullTitle }]
    },
    twitter: {
      card: 'summary_large_image',
      title: fullTitle,
      description: desc,
      images: [pg.ogImage || `${SITE_URL}/og.png`]
    }
  };
}

const FRAG_CACHE = new Map();
function dayKey() { return new Date(Date.now() + 330 * 60000).toISOString().slice(0, 10); }

function renderPageFragments(lang, pg) {
  const ck = `${dayKey()}|${lang}|${pg.id}|${pg.slug || ''}`;
  if (FRAG_CACHE.has(ck)) return FRAG_CACHE.get(ck);
  const fullHtml = render(lang, pg);
  const headMatch = fullHtml.match(/<head>([\s\S]*?)<\/head>/i);
  const bodyMatch = fullHtml.match(/<body([^>]*)>([\s\S]*?)<\/body>/i);
  const rawHead = headMatch ? headMatch[1] : '';
  const bodyAttrs = bodyMatch ? bodyMatch[1] : '';
  const classMatch = bodyAttrs.match(/class="([^"]*)"/);
  const bodyClass = classMatch ? classMatch[1] : `page-${pg.id || 'base'}`;
  const rawBody = bodyMatch ? bodyMatch[2] : '';

  const fontMatch = rawHead.match(/<link rel="stylesheet" href="(https:\/\/fonts\.googleapis\.com[^"]*)">/);
  const rootMatch = rawHead.match(/<style>(:root\{[\s\S]*?)<\/style>/);
  const ldMatch = rawHead.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/);
  const i18nMatch = rawHead.match(/<script defer src="(\/assets\/i18n-[^"]*)"><\/script>/);

  const scriptUrls = [];
  const contentHtml = rawBody.replace(/<script\b[^>]*src="([^"]+)"[^>]*><\/script>\s*/gi, (_, src) => {
    scriptUrls.push(src);
    return '';
  }).trim();

  const out = {
    langHtml: ALL[lang].meta.htmlLang,
    bodyClass,
    fontHref: fontMatch ? fontMatch[1] : null,
    rootCss: rootMatch ? rootMatch[1] : null,
    jsonLd: ldMatch ? ldMatch[1] : null,
    i18nSrc: i18nMatch ? i18nMatch[1] : null,
    scriptUrls,
    contentHtml,
    build: BUILD
  };
  if (FRAG_CACHE.size > 2500) FRAG_CACHE.clear();
  FRAG_CACHE.set(ck, out);
  return out;
}

module.exports = { resolveRoute, buildMetadata, renderPageFragments };
