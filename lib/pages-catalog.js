/* Shared page catalog for static build (build.js) and dynamic language rendering (lib/routes/seo.js). */
const S = require('./site.js');
const { ALL, E, SIGN_SLUG, PL, BENEFIC, DIGBALA, GOCHAR_GOOD, BUNDLES, esc, url, tr, list, gimg, render } = S;

function learnPH(L, planet, h) {
  const g = L.names.graha[planet], n = L.lp.ord[h - 1], hn = L.names.houseName[h - 1];
  const cls = [1, 4, 7, 10].includes(h) ? 'kendra' : [5, 9].includes(h) ? 'trikona' : [6, 8, 12].includes(h) ? 'dusthana' : [3, 11].includes(h) ? 'upachaya' : 'maraka';
  const paras = [tr(L, 'lp.intro', { g, kk: L.names.karaka[planet], n, hn, m: L.names.house[h - 1] }), L.lp.nat[BENEFIC[planet] ? 'ben' : 'mal'][h - 1], tr(L, 'lp.cls.' + cls, { n })];
  if (DIGBALA[planet] === h) paras.push(tr(L, 'lp.digbala', { g, n }));
  else if (DIGBALA[planet] && (DIGBALA[planet] + 5) % 12 + 1 === h) paras.push(tr(L, 'lp.digWeak', { g, n }));
  const ex = E.EXALT[planet], deb = (ex + 6) % 12;
  paras.push(E.OWN[planet] ? tr(L, 'lp.strong', { g, ex: L.names.rashi[ex], own: list(L, E.OWN[planet].map(s => L.names.rashi[s])) }) : tr(L, 'lp.strongNode', { g, ex: L.names.rashi[ex] }));
  paras.push(tr(L, planet === 'Sun' ? 'lp.weakSun' : 'lp.weak', { g, deb: L.names.rashi[deb] }));
  const gochar = tr(L, GOCHAR_GOOD[planet].includes(h) ? 'lp.gocharFav' : 'lp.gocharUnfav', { g, n });
  const title = tr(L, 'lp.phTitle', { g, n }), h1 = tr(L, 'lp.phH1', { g, n });
  const others = Array.from({ length: 12 }, (_, i) => i + 1).map(x => x === h ? `<span class="tag gold">${esc(L.lp.ord[x - 1])}</span>` : `<a class="tag" href="${L.meta.path}learn/${planet.toLowerCase()}-in-house-${x}/">${esc(L.lp.ord[x - 1])}</a>`).join('');
  const sameHouse = PL.filter(p => p !== planet).map(p => `<a class="tag" href="${L.meta.path}learn/${p.toLowerCase()}-in-house-${h}/">${gimg(p, 'gimg sm')}${esc(L.names.graha[p])}</a>`).join('');
  const body = `<main class="wrap page article">
  <nav class="crumbs" aria-label="breadcrumb"><a href="${L.meta.path}">${esc(L.brand.name)}</a> › <a href="${L.meta.path}learn/">${esc(L.lp.indexH1)}</a> › <span>${esc(h1)}</span></nav>
  <div class="article-head">${gimg(planet, 'gimg xl')}<div><p class="eyebrow">${esc(L.lp.phSection)} · ${esc(tr(L, 'lp.clsName.' + cls))}</p><h1>${esc(h1)}</h1><p class="lede">${esc(L.names.grahaAlt[planet])} · ${esc(hn)} ${esc(L.lp.bhava)}</p></div></div>
  <div class="card prose">${paras.map(p => `<p>${esc(p)}</p>`).join('')}<h2>${esc(L.lp.gocharH)}</h2><p>${esc(gochar)}</p><p class="muted small">${esc(L.lp.disclaimer)}</p></div>
  <div class="card cta-card"><div><b>${esc(tr(L, 'lp.cta', { g }))}</b></div><a class="btn-cta" href="${L.meta.path}">${esc(L.lp.ctaBtn)}</a></div>
  <h2 class="sub-h">${esc(tr(L, 'lp.otherHouses', { g }))}</h2><div class="meta linkrow">${others}</div>
  <h2 class="sub-h">${esc(tr(L, 'lp.otherPlanets', { n }))}</h2><div class="meta linkrow">${sameHouse}</div>
</main>`;
  return { title, h1, desc: tr(L, 'lp.phDesc', { g, n, m: L.names.house[h - 1] }), body, crumbs: L2 => [{ name: L2.lp.indexH1, item: url(L2.meta.code, 'learn/') }, { name: h1, item: url(L2.meta.code, `learn/${planet.toLowerCase()}-in-house-${h}/`) }] };
}

function learnLagna(L, s) {
  const r = L.names.rashi[s], lordOf = h => E.SIGN_LORD[(s + h - 1) % 12];
  const uniq = a => [...new Set(a)];
  const tri = uniq([1, 5, 9].map(lordOf)), bad = uniq([3, 6, 11].map(lordOf)).filter(p => !tri.includes(p));
  const yk = PL.slice(0, 7).find(p => { const hs = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12].filter(h => lordOf(h) === p); return hs.some(h => [4, 7, 10].includes(h)) && hs.some(h => [5, 9].includes(h)); });
  const gl = a => list(L, a.map(p => L.names.graha[p]));
  const paras = [
    tr(L, 'lp.lgIntro', { r }) + ' ' + L.names.lagnaTrait[s],
    tr(L, 'lp.lgLord', { r, g: L.names.graha[E.SIGN_LORD[s]], el: L.lp.elem[s % 4], q: L.lp.qual[s % 3] }),
    tr(L, 'lp.lgBen', { r, list: gl(tri) }),
    bad.length ? tr(L, 'lp.lgMal', { list: gl(bad) }) : '',
    yk ? tr(L, 'lp.lgYk', { g: L.names.graha[yk] }) : tr(L, 'lp.lgNoYk', { r })
  ].filter(Boolean);
  const h1 = tr(L, 'lp.lgH1', { r });
  const signs = SIGN_SLUG.map((sl, i) => i === s ? `<span class="tag gold">${esc(L.names.rashi[i])}</span>` : `<a class="tag" href="${L.meta.path}learn/${sl}-lagna/">${esc(L.names.rashi[i])}</a>`).join('');
  const body = `<main class="wrap page article">
  <nav class="crumbs" aria-label="breadcrumb"><a href="${L.meta.path}">${esc(L.brand.name)}</a> › <a href="${L.meta.path}learn/">${esc(L.lp.indexH1)}</a> › <span>${esc(h1)}</span></nav>
  <div class="article-head"><svg class="rg xl" viewBox="0 0 24 24" aria-hidden="true"><use href="#rs-${s}"/></svg><div><p class="eyebrow">${esc(L.lp.lgSection)}</p><h1>${esc(h1)}</h1><p class="lede">${esc(L.names.lagnaTrait[s])}</p></div></div>
  <div class="card prose">${paras.map(p => `<p>${esc(p)}</p>`).join('')}<p class="muted small">${esc(L.lp.disclaimer)}</p></div>
  <div class="card cta-card"><div><b>${esc(L.lp.lgCta)}</b></div><a class="btn-cta" href="${L.meta.path}">${esc(L.lp.ctaBtn)}</a></div>
  <h2 class="sub-h">${esc(L.lp.lgSection)}</h2><div class="meta linkrow">${signs}</div>
</main>`;
  return { title: tr(L, 'lp.lgTitle', { r }), h1, desc: tr(L, 'lp.lgDesc', { r }), body, crumbs: L2 => [{ name: L2.lp.indexH1, item: url(L2.meta.code, 'learn/') }, { name: h1, item: url(L2.meta.code, `learn/${SIGN_SLUG[s]}-lagna/`) }] };
}

function learnIndex(L) {
  const SP = require('./seo-pages.js');
  const grid = PL.map(p => `<article class="card learn-p"><h2 class="h3">${gimg(p, 'gimg sm')}${esc(L.names.graha[p])}</h2><div class="meta">${Array.from({ length: 12 }, (_, i) => `<a class="tag" href="${L.meta.path}learn/${p.toLowerCase()}-in-house-${i + 1}/">${esc(L.lp.ord[i])}</a>`).join('')}</div></article>`).join('');
  const lg = SIGN_SLUG.map((sl, i) => `<a class="card lagna-link" href="${L.meta.path}learn/${sl}-lagna/"><svg class="rg" viewBox="0 0 24 24" aria-hidden="true"><use href="#rs-${i}"/></svg><b>${esc(tr(L, 'lp.lgH1', { r: L.names.rashi[i] }))}</b></a>`).join('');
  return `<main class="wrap page">
  <div class="page-hero"><p class="eyebrow">${esc(L.lp.indexEye)}</p><h1>${esc(L.lp.indexH1)}</h1><p class="lede">${esc(L.lp.indexLede)}</p></div>
  <h2 class="sub-h">${esc(L.lp.phSection)}</h2><div class="learn-grid">${grid}</div>
  <h2 class="sub-h">${esc(L.lp.lgSection)}</h2><div class="lagna-grid">${lg}</div>
  ${SP.learnIndexExtra(L.meta.code)}
</main>`;
}

const legalBody = (L, k) => `<main class="wrap page article"><div class="page-hero"><h1>${esc(L.legal[k + 'Title'])}</h1><p class="lede">${esc(L.legal.updated)}</p></div><div class="card prose">${L.legal[k].map(a => `<h2>${esc(a.h)}</h2>${a.p.map(p => `<p>${esc(p)}</p>`).join('')}`).join('')}</div></main>`;

function pagesFor(L) {
  const tf = id => (L.seo.tf && L.seo.tf[id]) ? { faq: L.seo.tf[id], toolFaq: true } : {};
  const P = (id, slug, extra = {}) => ({ id, slug, title: extra.title || L.pages[id].title, desc: extra.desc || L.pages[id].description, crumbs: extra.crumbs || (slug ? L2 => [{ name: L2.pages[id].name, item: url(L2.meta.code, slug) }] : null), bundle: BUNDLES[id] ? id : 'base', ...(extra.noindex ? {} : tf(id)), ...extra });
  return [
    P('home', '', { title: L.meta.title, desc: L.meta.description, priority: '1.0', freq: 'weekly' }),
    P('matching', 'matching/', { priority: '0.9', freq: 'monthly' }),
    P('panchang', 'panchang/', { priority: '0.9', freq: 'daily' }),
    P('calendar', 'calendar/', { priority: '0.9', freq: 'monthly' }),
    P('rashifal', 'rashifal/', { priority: '0.9', freq: 'daily' }),
    P('names', 'names/', { priority: '0.8', freq: 'monthly' }),
    P('numerology', 'numerology/', { priority: '0.8', freq: 'monthly' }),
    P('muhurta', 'muhurta/', { priority: '0.8', freq: 'weekly' }),
    P('family', 'family/', { noindex: true }),
    P('sadhana', 'sadhana/', { noindex: true }),
    P('today', 'today/', { noindex: true }),
    P('me', 'me/', { noindex: true }),
    P('settings', 'settings/', { noindex: true }),
    P('admin', 'admin/', { noindex: true }),
    P('puja', 'puja/', { priority: '0.8', freq: 'weekly' }),
    P('vrat', 'vrat/', { priority: '0.8', freq: 'weekly' }),
    P('eclipses', 'eclipses/', { priority: '0.8', freq: 'monthly' }),
    P('download', 'download/', { priority: '0.6', freq: 'monthly' }),
    P('japa', 'japa/', { priority: '0.7', freq: 'monthly' }),
    P('tithi', 'tithi-dates/', { priority: '0.7', freq: 'monthly' }),
    P('prashna', 'prashna/', { priority: '0.7', freq: 'monthly' }),
    P('biodata', 'biodata/', { priority: '0.7', freq: 'monthly' }),
    P('delivery', 'delivery-muhurat/', { priority: '0.7', freq: 'monthly' }),
    P('business', 'business-kundali/', { priority: '0.7', freq: 'monthly' }),
    P('gochar', 'gochar/', { priority: '0.9', freq: 'daily' }),
    P('mangal', 'mangal-dosha/', { priority: '0.9', freq: 'weekly' }),
    P('lagna', 'lagna/', { priority: '0.8', freq: 'weekly' }),
    P('love', 'love-match/', { priority: '0.9', freq: 'weekly' }),
    P('dasha', 'dasha-planner/', { priority: '0.8', freq: 'monthly' }),
    P('yogas', 'yogas/', { priority: '0.8', freq: 'monthly' }),
    P('navamsha', 'navamsha/', { priority: '0.8', freq: 'monthly' }),
    P('ashtakavarga', 'ashtakavarga/', { priority: '0.7', freq: 'monthly' }),
    P('varshphal', 'varshphal/', { priority: '0.8', freq: 'yearly' }),
    P('ratna', 'rashi-ratna/', { priority: '0.8', freq: 'monthly' }),
    P('sarpa', 'sarpa-dosha/', { priority: '0.8', freq: 'monthly' }),
    P('hora', 'hora-time/', { priority: '0.8', freq: 'daily' }),
    P('face', 'face-reading/', { priority: '0.8', freq: 'weekly' }),
    P('palm', 'palm-reading/', { priority: '0.8', freq: 'weekly' }),
    P('moles', 'mole-reading/', { priority: '0.8', freq: 'weekly' }),
    P('forehead', 'forehead-reading/', { priority: '0.8', freq: 'weekly' }),
    P('signature', 'signature-reading/', { priority: '0.8', freq: 'weekly' }),
    P('thumb', 'thumb-reading/', { priority: '0.8', freq: 'weekly' }),
    P('foot', 'foot-reading/', { priority: '0.8', freq: 'weekly' }),
    P('eye', 'eye-reading/', { priority: '0.8', freq: 'weekly' }),
    P('dreamcalc', 'dream-calculator/', { priority: '0.8', freq: 'weekly' }),
    P('sadesati', 'sade-sati-calculator/', { priority: '0.8', freq: 'weekly', title: L.pages.sadesatiTool.title, desc: L.pages.sadesatiTool.description, crumbs: L2 => [{ name: L2.pages.sadesatiTool.name, item: url(L2.meta.code, 'sade-sati-calculator/') }] }),
    P('ishta', 'ishta-devata/', { priority: '0.8', freq: 'weekly', title: L.pages.ishtaTool.title, desc: L.pages.ishtaTool.description, crumbs: L2 => [{ name: L2.pages.ishtaTool.name, item: url(L2.meta.code, 'ishta-devata/') }] }),
    P('vastu', 'vastu/', { priority: '0.8', freq: 'monthly', title: L.pages.vastuTool.title, desc: L.pages.vastuTool.description, crumbs: L2 => [{ name: L2.pages.vastuTool.name, item: url(L2.meta.code, 'vastu/') }] }),
    P('widget', 'widget/', { priority: '0.6', freq: 'monthly', title: L.pages.widgetTool.title, desc: L.pages.widgetTool.description, crumbs: L2 => [{ name: L2.pages.widgetTool.name, item: url(L2.meta.code, 'widget/') }] }),
    P('pitradosha', 'pitra-dosha/', { priority: '0.8', freq: 'weekly', title: L.pages.pitraTool.title, desc: L.pages.pitraTool.description, crumbs: L2 => [{ name: L2.pages.pitraTool.name, item: url(L2.meta.code, 'pitra-dosha/') }] }),
    P('rajayoga', 'rajayoga/', { priority: '0.8', freq: 'weekly', title: L.pages.rajayogaTool.title, desc: L.pages.rajayogaTool.description, crumbs: L2 => [{ name: L2.pages.rajayogaTool.name, item: url(L2.meta.code, 'rajayoga/') }] }),
    P('compare', 'compare/', { priority: '0.7', freq: 'monthly', title: L.pages.compareTool.title, desc: L.pages.compareTool.description, crumbs: L2 => [{ name: L2.pages.compareTool.name, item: url(L2.meta.code, 'compare/') }] }),
    P('rectify', 'rectify/', { priority: '0.7', freq: 'monthly', title: L.pages.rectifyTool.title, desc: L.pages.rectifyTool.description, crumbs: L2 => [{ name: L2.pages.rectifyTool.name, item: url(L2.meta.code, 'rectify/') }] }),
    P('kp', 'kp-system/', { priority: '0.8', freq: 'weekly', title: L.pages.kpTool.title, desc: L.pages.kpTool.description, crumbs: L2 => [{ name: L2.pages.kpTool.name, item: url(L2.meta.code, 'kp-system/') }] }),
    P('lalkitab', 'lal-kitab/', { priority: '0.8', freq: 'weekly', title: L.pages.lalkitabTool.title, desc: L.pages.lalkitabTool.description, crumbs: L2 => [{ name: L2.pages.lalkitabTool.name, item: url(L2.meta.code, 'lal-kitab/') }] }),
    P('shodashvarga', 'shodashvarga/', { priority: '0.8', freq: 'weekly', title: L.pages.shodashvargaTool.title, desc: L.pages.shodashvargaTool.description, crumbs: L2 => [{ name: L2.pages.shodashvargaTool.name, item: url(L2.meta.code, 'shodashvarga/') }] }),
    P('dashasystems', 'dasha-systems/', { priority: '0.8', freq: 'weekly', title: L.pages.dashasystemsTool.title, desc: L.pages.dashasystemsTool.description, crumbs: L2 => [{ name: L2.pages.dashasystemsTool.name, item: url(L2.meta.code, 'dasha-systems/') }] }),
    P('tarot', 'tarot/', { priority: '0.8', freq: 'weekly', title: L.pages.tarotTool.title, desc: L.pages.tarotTool.description, crumbs: L2 => [{ name: L2.pages.tarotTool.name, item: url(L2.meta.code, 'tarot/') }] }),
    P('ramshalaka', 'ramshalaka/', { priority: '0.8', freq: 'monthly', title: L.pages.ramshalakaTool.title, desc: L.pages.ramshalakaTool.description, crumbs: L2 => [{ name: L2.pages.ramshalakaTool.name, item: url(L2.meta.code, 'ramshalaka/') }] }),
    P('hanumanprashna', 'hanuman-prashna/', { priority: '0.8', freq: 'monthly', title: L.pages.hanumanTool.title, desc: L.pages.hanumanTool.description, crumbs: L2 => [{ name: L2.pages.hanumanTool.name, item: url(L2.meta.code, 'hanuman-prashna/') }] }),
    P('flames', 'flames/', { priority: '0.8', freq: 'monthly', title: L.pages.flamesTool.title, desc: L.pages.flamesTool.description, crumbs: L2 => [{ name: L2.pages.flamesTool.name, item: url(L2.meta.code, 'flames/') }] }),
    P('calculators', 'calculators/', { priority: '0.8', freq: 'weekly', title: L.pages.calculatorsTool.title, desc: L.pages.calculatorsTool.description, crumbs: L2 => [{ name: L2.pages.calculatorsTool.name, item: url(L2.meta.code, 'calculators/') }] }),
    P('shop', 'shop/', { priority: '0.7', freq: 'monthly', title: L.pages.shopTool.title, desc: L.pages.shopTool.description, crumbs: L2 => [{ name: L2.pages.shopTool.name, item: url(L2.meta.code, 'shop/') }] }),
    P('shadbala', 'shadbala/', { priority: '0.8', freq: 'weekly', title: L.pages.shadbalaTool.title, desc: L.pages.shadbalaTool.description, crumbs: L2 => [{ name: L2.pages.shadbalaTool.name, item: url(L2.meta.code, 'shadbala/') }] }),
    P('tarabala', 'tara-bala/', { priority: '0.8', freq: 'daily', title: L.pages.tarabalaTool.title, desc: L.pages.tarabalaTool.description, crumbs: L2 => [{ name: L2.pages.tarabalaTool.name, item: url(L2.meta.code, 'tara-bala/') }] }),
    P('gandmool', 'gandmool-panchak/', { priority: '0.8', freq: 'weekly', title: L.pages.gandmoolTool.title, desc: L.pages.gandmoolTool.description, crumbs: L2 => [{ name: L2.pages.gandmoolTool.name, item: url(L2.meta.code, 'gandmool-panchak/') }] }),
    P('natalgochar', 'natal-gochar/', { priority: '0.8', freq: 'daily', title: L.pages.natalgocharTool.title, desc: L.pages.natalgocharTool.description, crumbs: L2 => [{ name: L2.pages.natalgocharTool.name, item: url(L2.meta.code, 'natal-gochar/') }] }),
    P('quiz', 'jyotish-quiz/', { priority: '0.7', freq: 'monthly', title: L.pages.quizTool.title, desc: L.pages.quizTool.description, crumbs: L2 => [{ name: L2.pages.quizTool.name, item: url(L2.meta.code, 'jyotish-quiz/') }] }),
    P('ephemeris', 'ephemeris/', { priority: '0.8', freq: 'monthly', title: L.pages.ephemeris.title, desc: L.pages.ephemeris.description, crumbs: L2 => [{ name: L2.pages.ephemeris.name, item: url(L2.meta.code, 'ephemeris/') }] }),
    P('learn', 'learn/', { priority: '0.8', freq: 'monthly', body: learnIndex(L) }),
    P('share', 'share/', { noindex: true }),
    P('privacy', 'privacy/', { priority: '0.3', freq: 'yearly', body: legalBody(L, 'privacy') }),
    P('terms', 'terms/', { priority: '0.3', freq: 'yearly', body: legalBody(L, 'terms') }),
    ...(L.meta.code === 'en' ? require('./trust-pages.js').trustPagesFor(L) : [])
  ];
}

const SLUG_MAP = new Map();
function mapFor(lang) {
  if (SLUG_MAP.has(lang)) return SLUG_MAP.get(lang);
  const m = new Map();
  for (const pg of pagesFor(ALL[lang])) m.set(pg.slug, pg);
  SLUG_MAP.set(lang, m);
  return m;
}

function resolvePage(lang, rawSlug) {
  const norm = String(rawSlug || '').replace(/^\/+|\/+$/g, '').toLowerCase();
  const slug = norm ? norm + '/' : '';
  return mapFor(lang).get(slug) || null;
}

function renderPage(lang, rawSlug) {
  const pg = resolvePage(lang, rawSlug);
  return pg ? render(lang, pg) : null;
}

module.exports = { pagesFor, renderPage, resolvePage };
