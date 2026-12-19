/* Share Market Rashifal pages: hub, 12 sign pages, weekly table, muhurat-trading-2027, and financial astrology guides.
   Reuses existing seo-pages.js helpers, market-mood.js engine, and content/market-mood/{lang}.json. */
const fs = require('fs');
const path = require('path');
const S = require('./site.js');
const SP = require('./seo-pages.js');
const D = require('./seo-data.js');
const MM = require('./market-mood.js');
const SM = require('./seo-meta.js');
const { esc } = S;
const { H, pageObj } = SP;
const SIGN_SLUG = D.SIGN_SLUG || ['mesha', 'vrishabha', 'mithuna', 'karka', 'simha', 'kanya', 'tula', 'vrishchika', 'dhanu', 'makara', 'kumbha', 'meena'];

const CONTENT_STATIC = {
  en: require('../content/market-mood/en.json'),
  hi: require('../content/market-mood/hi.json'),
  gu: require('../content/market-mood/gu.json'),
  ta: require('../content/market-mood/ta.json'),
  te: require('../content/market-mood/te.json'),
  kn: require('../content/market-mood/kn.json')
};
function loadContent(lang) {
  const en = CONTENT_STATIC.en;
  if (lang === 'en') return en;
  const raw = CONTENT_STATIC[lang];
  if (!raw || raw.fallback === 'en') return en;
  return raw;
}

function todayIsoIst() {
  return MM.toIstParts(Date.now()).iso;
}

function disclaimerBox(c) {
  return `<div class="card prose muted small" style="border-left:4px solid var(--gold,#b7791f);margin:14px 0"><p style="margin:0">${esc(c.disclaimer)}</p></div>`;
}

function labelBadge(label, c) {
  const cls = label === 'favourable' ? 'good' : label === 'cautious' ? 'bad' : 'gold';
  return `<span class="tag ${cls}">${esc(c.labels[label] || label)}</span>`;
}

function timelineHtml(tl, c) {
  const rows = tl.slots.map(s => {
    const note = s.note === 'favourable' ? c.ui.favNote : s.note === 'caution' ? c.ui.cauNote : c.ui.neuNote;
    const flags = [s.rahuKaal ? c.ui.rahuOverlap : '', s.yamaganda ? c.ui.yamaOverlap : '', s.gulika ? c.ui.gulikaOverlap : ''].filter(Boolean).join(', ');
    return `<tr><td class="num">${esc(s.start)}–${esc(s.end)}</td><td>${esc(s.planet)}</td><td>${esc(note)}${flags ? ` · <strong>${esc(flags)}</strong>` : ''}</td></tr>`;
  }).join('');
  return `<section class="seo-sec"><h2 class="sub-h">${esc(c.ui.timelineH)}</h2>
    <p class="muted small" style="margin:0 0 10px">${esc(c.ui.sunriseNote)}: ${esc(tl.sunrise)} IST · Rahu Kaal: ${esc(tl.rahuKaal)} · Yamaganda: ${esc(tl.yamaganda)} · Gulika: ${esc(tl.gulika)}</p>
    <div class="tbl-card card"><table><thead><tr><th>${esc(c.ui.time)}</th><th>${esc(c.ui.planet)}</th><th>${esc(c.ui.tradition)}</th></tr></thead><tbody>${rows}</tbody></table></div>
  </section>`;
}

function marketTitle(lang, kind, d = {}) {
  const t = {
    hub: {
      en: 'Share Market Rashifal Today – All 12 Signs',
      hi: 'आज का शेयर मार्केट राशिफल – सभी 12 राशियाँ'
    },
    sign: {
      en: `${d.sign} Share Market Rashifal Today`,
      hi: `${d.sign} शेयर मार्केट राशिफल आज`
    },
    weekly: {
      en: 'Weekly Share Market Rashifal (Mon–Fri)',
      hi: 'साप्ताहिक शेयर मार्केट राशिफल (सोम–शुक्र)'
    },
    muhurat: {
      en: 'Muhurat Trading 2027 Date & Timings',
      hi: 'मुहूर्त ट्रेडिंग 2027 तारीख और समय'
    }
  };
  return SM.titleGuard((t[kind] && (t[kind][lang] || t[kind].en)) || '', lang);
}

function marketDesc(lang, kind, d = {}) {
  const m = {
    hub: {
      en: "Today's money and market mood for all 12 rashis with Rahu Kaal and hora timings. Astrology for interest, not investment advice.",
      hi: 'सभी 12 राशियों का आज का धन और शेयर बाज़ार राशिफल, राहु काल और होरा के साथ। ज्योतिषीय जानकारी, निवेश सलाह नहीं।'
    },
    sign: {
      en: `${d.sign} money and market mood for ${d.date}: Moon in your ${d.house}th house with hora timings. Astrology for interest, not investment advice.`,
      hi: `${d.sign} राशि का आज का धन और शेयर बाज़ार राशिफल: चंद्रमा ${d.house} भाव में। ज्योतिषीय जानकारी, निवेश सलाह नहीं।`
    },
    weekly: {
      en: 'Weekly Mon–Fri traditional money and market mood table for all 12 rashis. Astrology for interest, not investment advice.',
      hi: 'सभी 12 राशियों की साप्ताहिक सोम–शुक्र धन और बाज़ार मनोभाव तालिका। ज्योतिषीय जानकारी, निवेश सलाह नहीं।'
    },
    muhurat: {
      en: 'Diwali Muhurat Trading 2027 overview, official NSE/BSE timing status, and traditional guide. Astrology for interest, not investment advice.',
      hi: 'दिवाली मुहूर्त ट्रेडिंग 2027 की जानकारी, आधिकारिक समय स्थिति और पारंपरिक विवरण। ज्योतिषीय जानकारी, निवेश सलाह नहीं।'
    }
  };
  return SM.metaGuard((m[kind] && (m[kind][lang] || m[kind].en)) || '', lang);
}

function marketHubPage(lang, dateIso = todayIsoIst()) {
  const h = H(lang), c = loadContent(lang);
  const st = MM.marketStatus(dateIso);
  const effectiveDate = st.status === 'closed' ? st.nextSession : dateIso;
  const moods = MM.allSignsMood(effectiveDate);
  const tl = MM.marketTimeline(effectiveDate);
  const h1 = c.ui.hubH1;
  const stText = st.status === 'open' ? c.ui.open : st.status === 'pre-open' ? c.ui.preOpen : c.ui.closed;
  const cards = moods.map(m => {
    const r = h.rashi(m.signIndex), sl = SIGN_SLUG[m.signIndex];
    const tone = m.label === 'favourable' ? 'good' : m.label === 'cautious' ? 'bad' : 'mixed';
    return `<a class="card dr-item ${tone}" href="${h.base}share-market-rashifal/${sl}/" style="text-decoration:none;align-items:center"><div><b>${esc(r)}</b><div class="muted small" style="margin-top:2px">${esc(c.ui.moonHouse)}: ${m.house}</div></div>${labelBadge(m.label, c)}</a>`;
  }).join('');
  const body = `<main class="wrap page seo-page">
    ${h.crumbsHtml([{ name: h1 }])}
    <div class="page-hero">
      <p class="eyebrow">${esc(c.ui.marketStatus)}: ${esc(stText)}${st.status === 'closed' ? ` · ${esc(c.ui.nextSession)}: ${esc(st.nextSession)}` : ''}</p>
      <h1>${esc(h1)}</h1>
      <p class="lede">${esc(c.ui.updatedOn)} <time datetime="${dateIso}">${dateIso}</time> IST</p>
    </div>
    ${disclaimerBox(c)}
    ${st.status === 'closed' ? `<div class="card prose"><p style="margin:0">${esc(c.closedDayText)}</p></div>` : ''}
    <section class="seo-sec"><h2 class="sub-h">${esc(c.ui.allSignsH)}</h2><div class="dr-grid">${cards}</div></section>
    ${timelineHtml(tl, c)}
    <p style="margin:18px 0"><a class="btn-cta" href="${h.base}share-market-rashifal/weekly/" style="text-decoration:none">${esc(c.ui.weeklyLink)} →</a></p>
    <div class="card prose"><h2>${esc(c.ui.howH)}</h2><p>${esc(c.howThisWorks)}</p></div>
    ${disclaimerBox(c)}
  </main>`;
  return pageObj(h, {
    id: 'market-hub', slug: 'share-market-rashifal/', freq: 'daily', priority: '0.8',
    dateModified: dateIso, title: marketTitle(lang, 'hub'), desc: marketDesc(lang, 'hub'),
    h1, body, crumbs: [{ name: () => h1, slug: 'share-market-rashifal/' }]
  });
}

function marketSignPage(lang, signIndex, dateIso = todayIsoIst()) {
  const h = H(lang), c = loadContent(lang);
  const sl = SIGN_SLUG[signIndex], r = h.rashi(signIndex);
  const st = MM.marketStatus(dateIso);
  const effectiveDate = st.status === 'closed' ? st.nextSession : dateIso;
  const mood = MM.moodForDay(effectiveDate, signIndex);
  const week = MM.weeklyMood(effectiveDate, signIndex);
  const tl = MM.marketTimeline(effectiveDate);
  const lbl = c.labels[mood.label] || mood.label;
  const h1 = lang === 'hi' ? `${r} शेयर मार्केट राशिफल आज` : `${r} Share Market Rashifal Today`;
  const direct = (c.directAnswer || '').replace('{sign}', r).replace('{label}', lbl).replace('{house}', String(mood.house));
  const habits = (c.goodHabits[mood.label] || c.goodHabits.neutral).map(x => `<li>${esc(x)}</li>`).join('');
  const weekRows = week.map(w => `<tr><td class="num">${esc(w.date)}</td><td>${labelBadge(w.label, c)}</td><td class="num">${w.house}</td></tr>`).join('');
  const others = SIGN_SLUG.map((s2, i) => i === signIndex ? `<span class="tag gold">${esc(h.rashi(i))}</span>` : h.link(`share-market-rashifal/${s2}/`, h.rashi(i))).join('');
  const body = `<main class="wrap page seo-page">
    ${h.crumbsHtml([{ name: c.ui.hubH1, slug: 'share-market-rashifal/' }, { name: r }])}
    <div class="page-hero">
      <p class="eyebrow">${esc(c.ui.hubH1)}</p>
      <h1>${esc(h1)}</h1>
      <p class="lede">${labelBadge(mood.label, c)} <span class="muted small">${esc(c.ui.updatedOn)} <time datetime="${dateIso}">${dateIso}</time> IST</span></p>
    </div>
    ${disclaimerBox(c)}
    <div class="card prose"><p class="direct-answer" style="margin:0">${esc(direct)}</p></div>
    <div class="card prose" style="margin:14px 0">
      <p style="margin:0">${labelBadge(mood.label, c)} &nbsp; ${esc(c.ui.reason.replace('{h}', String(mood.house)))} — ${esc(c.houseNote[String(mood.house)] || '')}</p>
      ${mood.changed && mood.afterChange ? `<p class="muted small" style="margin:8px 0 0">${esc(c.ui.moonChange)} ${esc(mood.afterChange.time)} IST → ${labelBadge(mood.afterChange.label, c)} (${esc(c.ui.moonHouse)}: ${mood.afterChange.house})</p>` : ''}
    </div>
    ${timelineHtml(tl, c)}
    <section class="card prose" style="margin:16px 0"><h2>${esc(c.ui.habitsH)}</h2><ul>${habits}</ul></section>
    <section class="seo-sec"><h2 class="sub-h">${esc(c.ui.weekH)}</h2><div class="tbl-card card"><table><thead><tr><th>${esc(c.ui.day)}</th><th>${esc(c.ui.mood)}</th><th>${esc(c.ui.moonHouse)}</th></tr></thead><tbody>${weekRows}</tbody></table></div></section>
    ${h.faqHtml(c.faq)}
    ${h.linkrow(c.ui.linksH, [
      h.link(`rashifal/${sl}/`, c.ui.rashifalLink),
      h.link('rahu-kaal/mumbai/', c.ui.rahuLink),
      h.link('hora-time/', c.ui.horaLink),
      `<a href="/en/methodology/">${esc(c.ui.methodLink)}</a>`,
      h.link('share-market-rashifal/weekly/', c.ui.weeklyLink)
    ])}
    ${h.linkrow(c.ui.allSignsH, [others])}
    ${disclaimerBox(c)}
  </main>`;
  return pageObj(h, {
    id: 'market-sign', slug: `share-market-rashifal/${sl}/`, freq: 'daily', priority: '0.7',
    dateModified: dateIso, title: marketTitle(lang, 'sign', { sign: r }), desc: marketDesc(lang, 'sign', { sign: r, date: effectiveDate, house: mood.house }),
    h1, body, faq: c.faq, crumbs: [{ name: () => c.ui.hubH1, slug: 'share-market-rashifal/' }, { name: () => r, slug: `share-market-rashifal/${sl}/` }]
  });
}

function marketWeeklyPage(lang, dateIso = todayIsoIst()) {
  const h = H(lang), c = loadContent(lang);
  const days = MM.weekDaysFrom(dateIso);
  const head = days.map(d => `<th class="num">${esc(d.slice(5))}</th>`).join('');
  const rows = SIGN_SLUG.map((sl, i) => {
    const cells = days.map(d => `<td>${labelBadge(MM.moodForDay(d, i).label, c)}</td>`).join('');
    return `<tr><td><a href="${h.base}share-market-rashifal/${sl}/">${esc(h.rashi(i))}</a></td>${cells}</tr>`;
  }).join('');
  const h1 = c.ui.weeklyH1;
  const body = `<main class="wrap page seo-page">
    ${h.crumbsHtml([{ name: c.ui.hubH1, slug: 'share-market-rashifal/' }, { name: h1 }])}
    <div class="page-hero">
      <p class="eyebrow">${esc(c.ui.hubH1)}</p>
      <h1>${esc(h1)}</h1>
      <p class="lede">${esc(c.ui.updatedOn)} <time datetime="${dateIso}">${dateIso}</time> IST</p>
    </div>
    ${disclaimerBox(c)}
    <div class="tbl-card card"><table><thead><tr><th>${esc(c.ui.allSignsH)}</th>${head}</tr></thead><tbody>${rows}</tbody></table></div>
    ${disclaimerBox(c)}
  </main>`;
  return pageObj(h, {
    id: 'market-weekly', slug: 'share-market-rashifal/weekly/', freq: 'weekly', priority: '0.7',
    dateModified: dateIso, title: marketTitle(lang, 'weekly'), desc: marketDesc(lang, 'weekly'),
    h1, body, crumbs: [{ name: () => c.ui.hubH1, slug: 'share-market-rashifal/' }, { name: () => h1, slug: 'share-market-rashifal/weekly/' }]
  });
}

function muhuratTradingPage(lang) {
  const h = H(lang), c = loadContent(lang);
  let mt = { year: 2027, status: 'pending', date: null, sessionStart: null, sessionEnd: null };
  try { mt = require('../data/muhurat-trading.json'); } catch (e) {}
  const timing = mt.status === 'announced' && mt.sessionStart && mt.sessionEnd
    ? `${mt.sessionStart}–${mt.sessionEnd} IST`
    : (lang === 'hi' ? 'समय NSE/BSE द्वारा घोषित किया जाएगा' : 'Timing will be announced by NSE/BSE');
  const h1 = lang === 'hi' ? 'मुहूर्त ट्रेडिंग 2027 तारीख और समय' : 'Muhurat Trading 2027 Date & Timings';
  const body = `<main class="wrap page seo-page">
    ${h.crumbsHtml([{ name: c.ui.hubH1, slug: 'share-market-rashifal/' }, { name: h1 }])}
    <div class="page-hero">
      <p class="eyebrow">${esc(c.ui.hubH1)}</p>
      <h1>${esc(h1)}</h1>
    </div>
    ${disclaimerBox(c)}
    <div class="card prose">
      <h2>${lang === 'hi' ? 'सत्र का समय' : 'Session Timing'}</h2>
      <p><strong>${esc(timing)}</strong></p>
      <p>${lang === 'hi' ? 'मुहूर्त ट्रेडिंग दिवाली पर आयोजित एक पारंपरिक एक घंटे का प्रतीकात्मक सत्र है। इसे केवल सांस्कृतिक परंपरा के रूप में देखा जाता है, न कि बाज़ार के परिणामों के पूर्वानुमान के रूप में।' : 'Muhurat Trading is a traditional one-hour symbolic session held on Diwali. It is observed as a cultural custom rather than a prediction of market returns.'}</p>
    </div>
    ${h.linkrow(c.ui.linksH, [h.link('share-market-rashifal/', c.ui.hubH1), h.link('hora-time/', c.ui.horaLink), h.link('choghadiya/mumbai/', 'Choghadiya Mumbai')])}
    ${disclaimerBox(c)}
  </main>`;
  return pageObj(h, {
    id: 'muhurat-trading', slug: 'muhurat-trading-2027/', freq: 'monthly', priority: '0.6',
    title: marketTitle(lang, 'muhurat'), desc: marketDesc(lang, 'muhurat'),
    h1, body, crumbs: [{ name: () => h1, slug: 'muhurat-trading-2027/' }]
  });
}

function marketPages(lang) {
  return [
    marketHubPage(lang),
    marketWeeklyPage(lang),
    muhuratTradingPage(lang),
    ...SIGN_SLUG.map((_, i) => marketSignPage(lang, i))
  ];
}

module.exports = { marketHubPage, marketSignPage, marketWeeklyPage, muhuratTradingPage, marketPages, loadContent };
