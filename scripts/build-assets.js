/* Builds static assets, i18n bundles, config.js, sitemaps, and robots.txt into ./public for Next.js. */
const fs = require('fs');
const path = require('path');

if (!process.env.GV_BUILD) process.env.GV_BUILD = (process.env.VERCEL_GIT_COMMIT_SHA || '').slice(0, 10) || Date.now().toString(36);
fs.writeFileSync(path.join(__dirname, '..', '.build-id'), process.env.GV_BUILD);

// Bundle runtime templates and locales into lib/bundled-files.js so Next.js serverless routes never fail with ENOENT on Vercel
{
  const rootDir = path.join(__dirname, '..');
  const bundled = {
    '.build-id': process.env.GV_BUILD,
    'src/layout.html': fs.readFileSync(path.join(rootDir, 'src', 'layout.html'), 'utf8'),
    'src/sprite.svg': fs.readFileSync(path.join(rootDir, 'src', 'sprite.svg'), 'utf8')
  };
  for (const f of fs.readdirSync(path.join(rootDir, 'src', 'pages'))) {
    if (f.endsWith('.html')) bundled['src/pages/' + f] = fs.readFileSync(path.join(rootDir, 'src', 'pages', f), 'utf8');
  }
  for (const f of fs.readdirSync(path.join(rootDir, 'locales'))) {
    if (f.endsWith('.json')) bundled['locales/' + f] = fs.readFileSync(path.join(rootDir, 'locales', f), 'utf8');
  }
  fs.writeFileSync(path.join(rootDir, 'lib', 'bundled-files.js'), 'module.exports = ' + JSON.stringify(bundled) + ';\n');
}

const S = require('../lib/site.js');
const { ROOT, SITE_URL, LANGS, BUILD, ALL, BUNDLES, read, url } = S;
const OUT = path.join(ROOT, 'public');
const PUBLIC_KEY = process.env.SUPABASE_PUBLISHABLE_KEY || process.env.SUPABASE_ANON_KEY || '';
if (/^sb_secret_|service_role/.test(PUBLIC_KEY)) throw new Error('A Supabase SECRET key was given as the public key. Use the publishable (sb_publishable_…) key instead.');

const { pagesFor } = require('../lib/pages-catalog.js');
const GR = require('../lib/guide-router.js');

try {
  fs.rmSync(OUT, { recursive: true, force: true, maxRetries: 5, retryDelay: 200 });
} catch (e) {
  try {
    for (const f of fs.readdirSync(OUT)) fs.rmSync(path.join(OUT, f), { recursive: true, force: true, maxRetries: 3, retryDelay: 100 });
  } catch (err) { }
}
fs.mkdirSync(path.join(OUT, 'assets'), { recursive: true });

for (const [name, parts] of Object.entries(BUNDLES)) {
  const src = parts.map(p => `// ---- ${p}.js ----\n` + read(`src/js/${p}.js`)).join('\n');
  fs.writeFileSync(path.join(OUT, 'assets', name + '.js'), `(function () {\n'use strict';\nconst ASSET_V = ${JSON.stringify(BUILD)};\n${src}\nboot();\n})();\n`);
}
for (const l of LANGS) {
  const f = S.i18nFile(l);
  fs.writeFileSync(path.join(OUT, 'assets', f.name), f.content);
}
const minCss = s => s.replace(/\/\*[\s\S]*?\*\//g, '').replace(/\s+/g, ' ').replace(/\s*([{}:;,])\s*/g, '$1').replace(/;}/g, '}').trim();
const minSvg = s => s.replace(/<!--[\s\S]*?-->/g, '').replace(/>\s+</g, '><').replace(/\s{2,}/g, ' ').trim();
for (const f of ['places.js', 'reelmaker.js']) fs.copyFileSync(path.join(ROOT, 'src', f), path.join(OUT, 'assets', f));
fs.writeFileSync(path.join(OUT, 'assets', 'styles.css'), minCss(read('src/styles.css')));
fs.writeFileSync(path.join(OUT, 'assets', 'sprite.svg'), minSvg(read('src/sprite.svg')));
fs.copyFileSync(path.join(ROOT, 'node_modules', 'mp4-muxer', 'build', 'mp4-muxer.js'), path.join(OUT, 'assets', 'mp4-muxer.js'));
fs.copyFileSync(path.join(ROOT, 'lib', 'engine.js'), path.join(OUT, 'assets', 'engine.js'));
fs.cpSync(path.join(ROOT, 'static'), OUT, { recursive: true });

fs.writeFileSync(path.join(OUT, 'config.js'), `window.KG_CONFIG=${JSON.stringify({ supabaseUrl: process.env.SUPABASE_URL || '', supabaseAnonKey: PUBLIC_KEY, vapidPublicKey: process.env.VAPID_PUBLIC_KEY || '', gemShop: process.env.GEM_SHOP_URL || 'https://www.amazon.in/s?k={q}&tag=grahavanii-21', chatbot: !/^(0|false|no|off)$/i.test(process.env.ENABLE_CHATBOT || 'true'), social: require('../lib/social-links.js').links() })};\n`);

const PAGESETS = { hi: pagesFor(ALL.hi), en: pagesFor(ALL.en) };
const sitemap = [
  ...PAGESETS.hi.filter(pg => !pg.noindex),
  ...PAGESETS.en.filter(pg => !pg.noindex && pg.enOnly)
];
const guidePages = GR.guideSlugs();
const LASTMOD_FILE = path.join(ROOT, 'seo-lastmod.json');
const lastmod = fs.existsSync(LASTMOD_FILE) ? JSON.parse(fs.readFileSync(LASTMOD_FILE, 'utf8')) : {};
const todayIso = new Date(Date.now() + 330 * 60000).toISOString().slice(0, 10);

const { isIndexable } = require('../lib/indexable.js');
const urlXml = (slug, enOnly) => (enOnly ? ['en'] : LANGS.filter(l => isIndexable(l, slug))).map(l => `  <url>
    <loc>${enOnly ? `${SITE_URL}/en/${slug}` : url(l, slug)}</loc>
    <lastmod>${(lastmod[l + ':' + slug] || lastmod['guide:' + slug] || [0, todayIso])[1]}</lastmod>
${enOnly ? '' : LANGS.filter(a => isIndexable(a, slug)).map(a => `    <xhtml:link rel="alternate" hreflang="${ALL[a].meta.htmlLang}" href="${url(a, slug)}"/>`).join('\n') + `\n    <xhtml:link rel="alternate" hreflang="x-default" href="${url('hi', slug)}"/>\n`}  </url>`).join('\n');
const urlset = body => `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">\n${body}\n</urlset>\n`;
fs.writeFileSync(path.join(OUT, 'sitemap-pages.xml'), urlset(sitemap.map(pg => urlXml(pg.slug, pg.enOnly)).join('\n')));
fs.writeFileSync(path.join(OUT, 'sitemap-guides.xml'), urlset(guidePages.map(pg => urlXml(pg.slug, false)).filter(Boolean).join('\n')));

const newest = arr => arr.reduce((m, pg) => LANGS.reduce((mm, l) => { const d = (lastmod[l + ':' + pg.slug] || [0, ''])[1]; return d > mm ? d : mm; }, m), '');
const newestGuide = guidePages.reduce((m, pg) => { const d = (lastmod['guide:' + pg.slug] || [0, ''])[1]; return d > m ? d : m; }, '');
fs.writeFileSync(path.join(OUT, 'sitemap.xml'), `<?xml version="1.0" encoding="UTF-8"?>
<sitemapindex xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${[['sitemap-pages.xml', newest(sitemap)], ['sitemap-guides.xml', newestGuide], ['sitemap-daily.xml', todayIso], ['sitemap-blog.xml', todayIso]].map(([f, d]) => `  <sitemap><loc>${SITE_URL}/${f}</loc><lastmod>${d || todayIso}</lastmod></sitemap>`).join('\n')}
</sitemapindex>
`);

fs.writeFileSync(path.join(OUT, 'robots.txt'), `# Search engines
User-agent: Googlebot
User-agent: Googlebot-Image
User-agent: Bingbot
User-agent: Applebot
User-agent: DuckDuckBot
User-agent: YandexBot
User-agent: Baiduspider

# AI search and user requests
User-agent: OAI-SearchBot
User-agent: ChatGPT-User
User-agent: PerplexityBot
User-agent: Perplexity-User
User-agent: Claude-SearchBot
User-agent: Claude-User
User-agent: DuckAssistBot
User-agent: MistralAI-User

# AI training
User-agent: GPTBot
User-agent: ClaudeBot
User-agent: Google-Extended
User-agent: Applebot-Extended
User-agent: CCBot
User-agent: Bytespider
User-agent: Amazonbot
User-agent: Meta-ExternalAgent

# Social and ads
User-agent: facebookexternalhit
User-agent: Twitterbot
User-agent: LinkedInBot
User-agent: AdsBot-Google

Allow: /
Disallow: /api/
Disallow: /share/
Disallow: /admin/

# All other bots
User-agent: *
Allow: /
Disallow: /api/
Disallow: /share/
Disallow: /admin/

Sitemap: ${SITE_URL}/sitemap.xml
`);

console.log(`Built Next.js assets, sitemaps, and config.js into ./public (build ${BUILD}).`);
