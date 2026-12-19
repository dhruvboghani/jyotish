/* Swapna Shastra (dream meanings): a hub page and one page per dream, in every language. Text: lib/dreams/<lang>.js */
const S = require('./site.js');
const SP = require('./seo-pages.js');
const LIST = require('./dreams/index.js');
const { esc } = S;
const { H, pageObj } = SP;
const CATS = ['divine', 'animals', 'nature', 'people', 'things', 'events'];
const TEXT = {};
const text = lang => TEXT[lang] || (TEXT[lang] = (() => { try { return require('./dreams/' + lang + '.js'); } catch (e) { return require('./dreams/en.js'); } })());
const toneTag = (h, tone) => `<span class="tag ${tone === 'good' ? 'good' : tone === 'bad' ? 'bad' : 'gold'}">${esc(h.t('seo.dr.tone.' + tone))}</span>`;
const crumbs = (name, slug) => [{ name: L2 => L2.seo.dr.hubCrumb, slug: 'dreams/' }, { name, slug }];

const UPD_LBL = { en: 'Updated on', hi: 'अपडेट:', gu: 'અપડેટ:', ta: 'புதுப்பிப்பு:', te: 'నవీకరణ:', kn: 'ನವೀಕರಣ:' };
const FAQ_EXTRA = {
  en: (d, adv) => [
    { q: `What should you do after seeing ${d} in a dream?`, a: adv },
    { q: `Which dream time is considered most significant in Swapna Shastra?`, a: 'In traditional Swapna Shastra, dreams seen in the early morning (Brahma Muhurta, roughly 3:30–5:30 AM) are believed to be the most meaningful.' }
  ],
  hi: (d, adv) => [
    { q: `सपने में ${d} देखने के बाद क्या करना चाहिए?`, a: adv },
    { q: `स्वप्न शास्त्र के अनुसार किस समय का सपना सबसे अधिक फल देता है?`, a: 'पारंपरिक स्वप्न शास्त्र के अनुसार ब्रह्म मुहूर्त (सुबह लगभग 3:30 से 5:30 बजे) में देखा गया सपना सबसे अधिक महत्वपूर्ण माना जाता है।' }
  ],
  gu: (d, adv) => [
    { q: `સપનામાં ${d} જોયા પછી શું કરવું જોઈએ?`, a: adv },
    { q: `સ્વપ્ન શાસ્ત્ર મુજબ કયા સમયનું સપનું સૌથી મહત્વપૂર્ણ ગણાય છે?`, a: 'પરંપરાગત સ્વપ્ન શાસ્ત્ર મુજબ બ્રહ્મ મુહૂર્ત (સવારે આશરે 3:30 થી 5:30) માં જોયેલું સપનું સૌથી વધુ અસરકારક માનવામાં આવે છે.' }
  ],
  ta: (d, adv) => [
    { q: `கனவில் ${d} கண்ட பிறகு என்ன செய்ய வேண்டும்?`, a: adv },
    { q: `ஸ்வப்ன சாஸ்திரப்படி எந்த நேரக் கனவு மிகவும் முக்கியமானது?`, a: 'பாரம்பரிய ஸ்வப்ன சாஸ்திரப்படி பிரம்ம முகூர்த்தத்தில் (அதிகாலை சுமார் 3:30–5:30) காணும் கனவுகள் மிகவும் முக்கியமானவையாகக் கருதப்படுகின்றன.' }
  ],
  te: (d, adv) => [
    { q: `కలలో ${d} కనిపించిన తర్వాత ఏం చేయాలి?`, a: adv },
    { q: `స్వప్న శాస్త్రం ప్రకారం ఏ సమయం నాటి కల ఎక్కువ ఫలితాన్ని ఇస్తుంది?`, a: 'సాంప్రదాయ స్వప్న శాస్త్రం ప్రకారం బ్రహ్మ ముహూర్తం (తెల్లవారుజామున 3:30–5:30) లో వచ్చే కలలు అత్యంత ప్రధానమైనవిగా భావిస్తారు.' }
  ],
  kn: (d, adv) => [
    { q: `ಕನಸಿನಲ್ಲಿ ${d} ಕಂಡ ನಂತರ ಏನು ಮಾಡಬೇಕು?`, a: adv },
    { q: `ಸ್ವಪ್ನ ಶಾಸ್ತ್ರದ ಪ್ರಕಾರ ಯಾವ ಸಮಯದ ಕನಸು ಹೆಚ್ಚು ಮಹತ್ವದ್ದಾಗಿದೆ?`, a: 'ಸಾಂಪ್ರದಾಯಿಕ ಸ್ವಪ್ನ ಶಾಸ್ತ್ರದ ಪ್ರಕಾರ ಬ್ರಹ್ಮ ಮುಹೂರ್ತದಲ್ಲಿ (ಬೆಳಗ್ಗೆ 3:30–5:30) ಕಂಡ ಕನಸುಗಳು ಅತ್ಯಂತ ಮಹತ್ವದ್ದೆಂದು ಪರಿಗಣಿಸಲಾಗುತ್ತದೆ.' }
  ]
};

function dreamPage(lang, [slug, cat, tone]) {
  const h = H(lang), { t } = h, T = text(lang), [name, meaning, advice] = T[slug] || require('./dreams/en.js')[slug];
  const rel = LIST.filter(d => d[1] === cat && d[0] !== slug).map(d => h.link(`dreams/${d[0]}/`, (T[d[0]] || [])[0] || d[0]));
  const faq = [
    { q: t('seo.dr.fq1', { d: name }), a: t('seo.dr.fa1.' + tone, { d: name }) + ' ' + meaning },
    { q: t('seo.dr.fq2'), a: t('seo.dr.fa2') },
    ...(FAQ_EXTRA[lang] || FAQ_EXTRA.en)(name, advice)
  ];
  const h1 = t('seo.dr.pageH1', { d: name }), path = `dreams/${slug}/`;
  const upd = new Date(Date.now() + 330 * 60000).toISOString().slice(0, 10);
  const seoMeta = require('./seo-meta.js');
  const seo = seoMeta.buildSeo('dream', lang, { slug, dream: name, dreamCap: name, dreamLower: name.toLowerCase() });
  const romanHi = seoMeta.ROMAN_HI && seoMeta.ROMAN_HI[slug];
  const hiIntro = lang === 'hi' && romanHi ? `<p class="muted small"><em>(sapne me ${esc(romanHi)} dekhna / ${esc(romanHi)} ka sapna dekhna)</em></p>` : '';
const METH_LBL = { en: 'Methodology', hi: 'पद्धति', gu: 'પદ્ધતિ', ta: 'முறை', te: 'పద్ధతి', kn: 'ವಿಧಾನ' };
  const body = `<main class="wrap page article seo-page">${h.crumbsHtml([{ name: t('seo.dr.hubCrumb'), slug: 'dreams/' }, { name: h1 }])}
  <div class="article-head"><div><p class="eyebrow">${esc(t('seo.dr.eye'))} · ${esc(t('seo.dr.cat.' + cat))}</p><h1>${esc(h1)}</h1><p class="lede">${toneTag(h, tone)} <span class="muted small">${esc(UPD_LBL[lang] || UPD_LBL.en)} <time datetime="${upd}">${upd}</time> · <a href="/en/methodology/">${esc(METH_LBL[lang] || METH_LBL.en)}</a></span></p><p class="direct-answer"><strong>${esc(t('seo.dr.fa1.' + tone, { d: name }))}</strong> ${esc(meaning)}</p>${hiIntro}</div></div>
  <div class="card prose"><h2>${esc(t('seo.dr.meaningH'))}</h2><p>${esc(meaning)}</p><h2>${esc(t('seo.dr.doH'))}</h2><p>${esc(advice)}</p><p class="muted small">${esc(t('seo.dr.note'))}</p></div>
  ${h.cta(t('seo.dr.cta'), '', t('seo.dr.ctaBtn'))}
  ${h.faqHtml(faq)}
  ${h.linkrow(t('seo.dr.relatedH', { c: t('seo.dr.cat.' + cat) }), rel)}
  ${h.linkrow(t('seo.dr.allH'), [h.link('dreams/', t('seo.dr.hubCrumb'), 'tag gold')])}</main>`;
  return pageObj(h, { id: 'dream', slug: path, article: true, dateModified: upd, title: seo.title, desc: seo.desc, h1, body, faq, priority: '0.6', crumbs: crumbs(L2 => S.tr(L2, 'seo.dr.pageH1', { d: (text(L2.meta.code)[slug] || [slug])[0] }), path) });
}

function dreamsHub(lang) {
  const h = H(lang), { t } = h, T = text(lang);
  const groups = CATS.map(c => `<section class="dr-cat"><h2 class="sub-h">${esc(t('seo.dr.cat.' + c))}</h2><div class="dr-grid">${LIST.filter(d => d[1] === c).map(([slug, , tone]) => `<a class="card dr-item ${tone}" href="${h.base}dreams/${slug}/"><b>${esc((T[slug] || [slug])[0])}</b>${toneTag(h, tone)}</a>`).join('')}</div></section>`).join('');
  const body = `<main class="wrap page seo-page">${h.crumbsHtml([{ name: t('seo.dr.hubCrumb') }])}
  <div class="page-hero"><p class="eyebrow">${esc(t('seo.dr.eye'))}</p><h1>${esc(t('seo.dr.hubH1'))}</h1><p class="lede">${esc(t('seo.dr.hubLede'))}</p></div>
  ${groups}
  <div class="card prose"><h2>${esc(t('seo.dr.aboutH'))}</h2><p>${esc(t('seo.dr.about1'))}</p><p>${esc(t('seo.dr.about2'))}</p></div>
  ${h.cta(t('seo.dr.cta'), '', t('seo.dr.ctaBtn'))}</main>`;
  return pageObj(h, { id: 'dreams', slug: 'dreams/', title: t('seo.dr.hubTitle'), desc: t('seo.dr.hubDesc'), h1: t('seo.dr.hubH1'), body, priority: '0.7', freq: 'monthly', crumbs: [{ name: L2 => L2.seo.dr.hubCrumb, slug: 'dreams/' }] });
}

function dreamPages(lang) { return [dreamsHub(lang), ...LIST.map(d => dreamPage(lang, d))]; }
module.exports = { dreamPages, dreamsHub, dreamPage, LIST };
