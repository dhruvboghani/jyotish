/* Grahavani — static build for Vercel.
   Generates one SEO-ready page per language (/, /hi/, /gu/, /ta/, /te/, /kn/) into ./public,
   plus config.js (Supabase public keys from env), sitemap.xml and robots.txt. */
const fs = require('fs');
const path = require('path');

// One id per deploy for ?v= cache busting; the server-rendered pages read the same id
if (!process.env.GV_BUILD) process.env.GV_BUILD = (process.env.VERCEL_GIT_COMMIT_SHA || '').slice(0, 10) || Date.now().toString(36);
fs.writeFileSync(path.join(__dirname, '.build-id'), process.env.GV_BUILD);
const S = require('./lib/site.js');
const { ROOT, SITE_URL, LANGS, BUILD, ALL, BUNDLES, read, url, render } = S;
const OUT = path.join(ROOT, 'public');
const { pagesFor } = require('./lib/pages-catalog.js');
{ // compare the rewrites only: the platform may reformat vercel.json in its build checkout
  const G = require('./scripts/gen-vercel.js'), rw = t => JSON.stringify((JSON.parse(t).rewrites || []).filter(r => /fn=seo/.test(r.destination)));
  if (rw(fs.readFileSync(G.file, 'utf8')) !== rw(G.merged())) { const m = 'vercel.json rewrites are out of date: run node scripts/gen-vercel.js'; if (process.env.VERCEL) console.warn('Warning: ' + m); else throw new Error(m); } }
const PUBLIC_KEY = process.env.SUPABASE_PUBLISHABLE_KEY || process.env.SUPABASE_ANON_KEY || '';
if (/^sb_secret_|service_role/.test(PUBLIC_KEY)) throw new Error('A Supabase SECRET key was given as the public key. Use the publishable (sb_publishable_…) key instead.');

// ---- Write output ----
try {
  fs.rmSync(OUT, { recursive: true, force: true, maxRetries: 5, retryDelay: 200 });
} catch (e) {
  try {
    for (const f of fs.readdirSync(OUT)) fs.rmSync(path.join(OUT, f), { recursive: true, force: true, maxRetries: 3, retryDelay: 100 });
  } catch (err) {}
}
fs.mkdirSync(path.join(OUT, 'assets'), { recursive: true });
const sitemap = [];
let count = 0;
// Build one static file per page (canonical Hindi + English-only trust pages); other languages render dynamically via /api/seo and cache at Edge CDN
const PAGESETS = { hi: pagesFor(ALL.hi), en: pagesFor(ALL.en) };
const LASTMOD_FILE = path.join(ROOT, 'seo-lastmod.json');
const lastmodOld = fs.existsSync(LASTMOD_FILE) ? JSON.parse(fs.readFileSync(LASTMOD_FILE, 'utf8')) : {};
const lastmod = { ...lastmodOld }, changed = [];
const todayIso = new Date(Date.now() + 330 * 60000).toISOString().slice(0, 10);
const stripChrome = h => h.replace(/<(header|footer|nav)[\s\S]*?<\/\1>/g, '');
const hashOf = html => require('crypto').createHash('sha1').update(stripChrome(html).split(BUILD).join('')).digest('base64').slice(0, 16);
const assertCleanHtml = (html, label) => {
  const visible = html.replace(/<script[\s\S]*?<\/script>/g, '').replace(/<style[\s\S]*?<\/style>/g, '').replace(/<[^>]+>/g, ' ');
  const m = visible.match(/\[object Object\]|\bundefined\b|\bNaN\b|\{\{/);
  if (m) throw new Error(`Build guard failed on ${label}: found "${m[0]}"`);
};
const staticPages = [
  ...PAGESETS.hi.map(pg => ['hi', pg]),
  ...PAGESETS.en.filter(pg => pg.enOnly).map(pg => ['en', pg])
];
for (const [l, pg] of staticPages) {
  const dir = path.join(OUT, pg.slug);
  fs.mkdirSync(dir, { recursive: true });
  const html = render(l, pg);
  assertCleanHtml(html, l + ':' + pg.slug);
  fs.writeFileSync(path.join(dir, 'index.html'), html);
  if (!pg.noindex) {
    const key = l + ':' + pg.slug, h = hashOf(html), prev = lastmodOld[key];
    lastmod[key] = prev && prev[0] === h ? prev : [h, todayIso];
    if (lastmod[key][1] === todayIso) changed.push(url(l, pg.slug));
  }
  count++;
}
const GR = require('./lib/guide-router.js');
const guidePages = GR.guideSlugs();
const fullGuides = process.env.GV_FULL_BUILD === '1';
for (const pg of guidePages) {
  const key = 'guide:' + pg.slug, prev = lastmodOld[key];
  if (!fullGuides && prev) { lastmod[key] = prev; continue; }
  const html = GR.renderGuide('en', pg.slug) || '';
  if (html) assertCleanHtml(html, 'guide:' + pg.slug);
  const h = hashOf(html);
  lastmod[key] = prev && prev[0] === h ? prev : [h, todayIso];
}
fs.writeFileSync(LASTMOD_FILE, JSON.stringify(lastmod, null, 0).replace(/\],"/g, '],\n"') + '\n');
fs.writeFileSync(path.join(ROOT, '.indexnow-urls'), changed.join('\n'));
for (const pg of PAGESETS.hi) if (!pg.noindex) sitemap.push(pg);
for (const pg of PAGESETS.en) if (!pg.noindex && pg.enOnly) sitemap.push(pg);
fs.writeFileSync(path.join(OUT, '404.html'), require('./lib/routes/seo.js').notFound('hi'));
for (const [name, parts] of Object.entries(BUNDLES)) {
  const src = parts.map(p => `// ---- ${p}.js ----\n` + read(`src/js/${p}.js`)).join('\n');
  fs.writeFileSync(path.join(OUT, 'assets', name + '.js'), `(function () {\n'use strict';\nconst ASSET_V = ${JSON.stringify(BUILD)};\n${src}\nboot();\n})();\n`);
}
for (const l of LANGS) { const f = S.i18nFile(l); fs.writeFileSync(path.join(OUT, 'assets', f.name), f.content); }
const minCss = s => s.replace(/\/\*[\s\S]*?\*\//g, '').replace(/\s+/g, ' ').replace(/\s*([{}:;,])\s*/g, '$1').replace(/;}/g, '}').trim();
const minSvg = s => s.replace(/<!--[\s\S]*?-->/g, '').replace(/>\s+</g, '><').replace(/\s{2,}/g, ' ').trim();
for (const f of ['places.js', 'reelmaker.js']) fs.copyFileSync(path.join(ROOT, 'src', f), path.join(OUT, 'assets', f));
fs.writeFileSync(path.join(OUT, 'assets', 'styles.css'), minCss(read('src/styles.css')));
fs.writeFileSync(path.join(OUT, 'assets', 'sprite.svg'), minSvg(read('src/sprite.svg')));
fs.copyFileSync(path.join(ROOT, 'node_modules', 'mp4-muxer', 'build', 'mp4-muxer.js'), path.join(OUT, 'assets', 'mp4-muxer.js')); // admin daily reels (MP4 in the browser)
fs.copyFileSync(path.join(ROOT, 'lib', 'engine.js'), path.join(OUT, 'assets', 'engine.js')); // same maths in the browser for the live sky wheel
fs.cpSync(path.join(ROOT, 'static'), OUT, { recursive: true }); // icons, manifest, sw.js, music/ for reels

fs.writeFileSync(path.join(OUT, 'config.js'), `window.KG_CONFIG=${JSON.stringify({ supabaseUrl: process.env.SUPABASE_URL || '', supabaseAnonKey: PUBLIC_KEY, vapidPublicKey: process.env.VAPID_PUBLIC_KEY || '', gemShop: process.env.GEM_SHOP_URL || '', social: require('./lib/social-links.js').links() })};\n`);

const today = new Date().toISOString().slice(0, 10);
const urlXml = (slug, enOnly) => (enOnly ? ['en'] : LANGS).map(l => `  <url>
    <loc>${enOnly ? `${SITE_URL}/${slug}` : url(l, slug)}</loc>
    <lastmod>${(lastmod[l + ':' + slug] || lastmod['guide:' + slug] || [0, todayIso])[1]}</lastmod>
${enOnly ? `    <xhtml:link rel="alternate" hreflang="en-IN" href="${SITE_URL}/${slug}"/>\n    <xhtml:link rel="alternate" hreflang="x-default" href="${SITE_URL}/${slug}"/>` : LANGS.map(a => `    <xhtml:link rel="alternate" hreflang="${ALL[a].meta.htmlLang}" href="${url(a, slug)}"/>`).join('\n') + `\n    <xhtml:link rel="alternate" hreflang="x-default" href="${url('hi', slug)}"/>`}
  </url>`).join('\n');
const urlset = body => `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">\n${body}\n</urlset>\n`;
fs.writeFileSync(path.join(OUT, 'sitemap-pages.xml'), urlset(sitemap.map(pg => urlXml(pg.slug, pg.enOnly)).join('\n')));
fs.writeFileSync(path.join(OUT, 'sitemap-guides.xml'), urlset(guidePages.map(pg => urlXml(pg.slug, false)).join('\n')));
// sitemap-daily.xml (city panchang, Rahu Kaal, Choghadiya, daily rashifal) is served by /api/seo so its lastmod is always today
const newest = arr => arr.reduce((m, pg) => LANGS.reduce((mm, l) => { const d = (lastmod[l + ':' + pg.slug] || [0, ''])[1]; return d > mm ? d : mm; }, m), '');
const newestGuide = guidePages.reduce((m, pg) => { const d = (lastmod['guide:' + pg.slug] || [0, ''])[1]; return d > m ? d : m; }, '');
fs.writeFileSync(path.join(OUT, 'sitemap.xml'), `<?xml version="1.0" encoding="UTF-8"?>
<sitemapindex xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${[['sitemap-pages.xml', newest(sitemap)], ['sitemap-guides.xml', newestGuide], ['sitemap-daily.xml', todayIso], ['sitemap-blog.xml', todayIso]].map(([f, d]) => `  <sitemap><loc>${SITE_URL}/${f}</loc><lastmod>${d || todayIso}</lastmod></sitemap>`).join('\n')}
</sitemapindex>
`);
fs.writeFileSync(path.join(OUT, 'robots.txt'), `User-agent: Googlebot
Allow: /
Disallow: /api/
Disallow: /share/
Disallow: /admin/

User-agent: Bingbot
User-agent: Applebot
User-agent: OAI-SearchBot
User-agent: ChatGPT-User
User-agent: Perplexity-User
User-agent: Claude-SearchBot
User-agent: Claude-User
Crawl-delay: 5
Allow: /
Disallow: /api/
Disallow: /share/
Disallow: /admin/

User-agent: GPTBot
User-agent: ClaudeBot
User-agent: PerplexityBot
User-agent: Google-Extended
User-agent: Applebot-Extended
User-agent: CCBot
User-agent: Bytespider
User-agent: Amazonbot
Disallow: /

User-agent: *
Crawl-delay: 5
Allow: /
Disallow: /api/
Disallow: /share/
Disallow: /admin/

Sitemap: ${SITE_URL}/sitemap.xml
`);

const missing = [];
if (!process.env.SUPABASE_URL || !PUBLIC_KEY) missing.push('SUPABASE_URL / SUPABASE_PUBLISHABLE_KEY (login will be disabled)');
if (!process.env.SITE_URL) missing.push('SITE_URL (using ' + SITE_URL + ' for canonical URLs and sitemap)');
console.log(`Built ${count} pages in ${LANGS.length} languages into ./public (build ${BUILD}).`);
if (missing.length) console.warn('Note: env not set → ' + missing.join('; '));
