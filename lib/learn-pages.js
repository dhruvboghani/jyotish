/* Learn pages: planet-in-house (108) and lagna (12). Shared between build/sitemap and /api/seo. */
const S = require('./site.js');
const { E, SIGN_SLUG, PL, BENEFIC, DIGBALA, GOCHAR_GOOD, esc, url, tr, list, gimg } = S;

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
  return { id: 'learn-ph', slug: `learn/${planet.toLowerCase()}-in-house-${h}/`, article: true, bundle: 'base', priority: '0.6', freq: 'yearly', title, h1, desc: tr(L, 'lp.phDesc', { g, n, m: L.names.house[h - 1] }), body, crumbs: L2 => [{ name: L2.lp.indexH1, item: url(L2.meta.code, 'learn/') }, { name: h1, item: url(L2.meta.code, `learn/${planet.toLowerCase()}-in-house-${h}/`) }] };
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
  return { id: 'learn-lagna', slug: `learn/${SIGN_SLUG[s]}-lagna/`, article: true, bundle: 'base', priority: '0.6', freq: 'yearly', title: tr(L, 'lp.lgTitle', { r }), h1, desc: tr(L, 'lp.lgDesc', { r }), body, crumbs: L2 => [{ name: L2.lp.indexH1, item: url(L2.meta.code, 'learn/') }, { name: h1, item: url(L2.meta.code, `learn/${SIGN_SLUG[s]}-lagna/`) }] };
}

module.exports = { learnPH, learnLagna };
