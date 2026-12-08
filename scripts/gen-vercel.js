/* Writes the rewrites for the server-rendered search pages into vercel.json, from the city and sign lists.
   Run after adding a city: node scripts/gen-vercel.js  (build.js fails if vercel.json is out of date). */
const fs = require('fs'), path = require('path');
const D = require('../lib/seo-data.js'), { SIGN_SLUG } = require('../lib/site.js');
const file = path.join(__dirname, '..', 'vercel.json');
function rewrites() {
  const cities = D.CITIES.map(c => c.slug).join('|'), signs = SIGN_SLUG.join('|'), langs = 'en|gu|ta|te|kn';
  const out = [];
  for (const [pre, t] of [['panchang', 'panchang'], ['rahu-kaal', 'rahu'], ['choghadiya', 'chogh']]) {
    out.push({ source: `/${pre}/:slug(${cities})/`, destination: `/api/[fn]?fn=seo&t=${t}&lang=hi&slug=:slug` });
    out.push({ source: `/:lang(${langs})/${pre}/:slug(${cities})/`, destination: `/api/[fn]?fn=seo&t=${t}&lang=:lang&slug=:slug` });
  }
  out.push({ source: `/rashifal/:slug(${signs})/`, destination: '/api/[fn]?fn=seo&t=rashi&lang=hi&slug=:slug' });
  out.push({ source: `/:lang(${langs})/rashifal/:slug(${signs})/`, destination: '/api/[fn]?fn=seo&t=rashi&lang=:lang&slug=:slug' });
  for (const [kind, t] of [['weekly', 'rweek'], ['monthly', 'rmonth']]) {
    out.push({ source: `/rashifal/:slug(${signs})/${kind}/`, destination: `/api/[fn]?fn=seo&t=${t}&lang=hi&slug=:slug` });
    out.push({ source: `/:lang(${langs})/rashifal/:slug(${signs})/${kind}/`, destination: `/api/[fn]?fn=seo&t=${t}&lang=:lang&slug=:slug` });
  }
  out.push({ source: '/sitemap-daily.xml', destination: '/api/[fn]?fn=seo&t=sitemap' });
  // Blog: index, categories and posts, all rendered from the database
  out.push({ source: '/blog/', destination: '/api/[fn]?fn=seo&t=blog&lang=hi' });
  out.push({ source: `/:lang(${langs})/blog/`, destination: '/api/[fn]?fn=seo&t=blog&lang=:lang' });
  out.push({ source: '/blog/category/:slug([a-z]+)/', destination: '/api/[fn]?fn=seo&t=blog&lang=hi&slug=:slug' });
  out.push({ source: `/:lang(${langs})/blog/category/:slug([a-z]+)/`, destination: '/api/[fn]?fn=seo&t=blog&lang=:lang&slug=:slug' });
  out.push({ source: '/blog/:slug([a-z0-9-]+)/', destination: '/api/[fn]?fn=seo&t=post&lang=hi&slug=:slug' });
  out.push({ source: `/:lang(${langs})/blog/:slug([a-z0-9-]+)/`, destination: '/api/[fn]?fn=seo&t=post&lang=:lang&slug=:slug' });
  out.push({ source: '/sitemap-blog.xml', destination: '/api/[fn]?fn=seo&t=blogmap' });
  // Dynamic language pages & programmatic SEO / Learn guides: served on demand and cached at the edge
  out.push({ source: `/:lang(${langs})/`, destination: '/api/[fn]?fn=seo&t=page&lang=:lang&slug=' });
  out.push({ source: `/:lang(${langs})/:slug((?!api/|assets/).+/)`, destination: '/api/[fn]?fn=seo&t=guide&lang=:lang&slug=:slug' });
  out.push({ source: '/:slug((?!api/|assets/|en/|gu/|ta/|te/|kn/).+/)', destination: '/api/[fn]?fn=seo&t=guide&lang=hi&slug=:slug' });
  return out;
}
function merged() {
  const v = JSON.parse(fs.readFileSync(file, 'utf8'));
  v.rewrites = [...(v.rewrites || []).filter(r => !/fn=seo/.test(r.destination)), ...rewrites()];
  const hiRedirects = [
    { source: '/hi/', destination: '/', permanent: true },
    { source: '/hi/:path*/', destination: '/:path*/', permanent: true }
  ];
  const existing = new Set((v.redirects || []).map(r => r.source));
  v.redirects = [...(v.redirects || []), ...hiRedirects.filter(r => !existing.has(r.source))];
  return JSON.stringify(v, null, 2) + '\n';
}
if (require.main === module) { fs.writeFileSync(file, merged()); console.log('vercel.json rewrites updated'); }
module.exports = { merged, file };
