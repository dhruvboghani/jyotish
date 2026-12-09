/* Detailed Rashi-wise horoscope sections & period tabs for Daily, Weekly, Monthly, Yearly (2026) and Next Year (2027). */
const S = require('./site.js');
const { SIGN_SLUG, E, esc } = S;

const LUCKY = [
  { nums: '1, 8, 9', days: [2, 0], colHi: 'लाल, केसरिया', colEn: 'Red, Saffron', gemHi: 'मूंगा (Coral)', gemEn: 'Red Coral (Moonga)' },
  { nums: '2, 6, 7', days: [5, 1], colHi: 'सफेद, क्रीम, हल्का नीला', colEn: 'White, Cream, Pastel Blue', gemHi: 'ओपल / हीरा', gemEn: 'Opal / Diamond' },
  { nums: '3, 5, 6', days: [3, 5], colHi: 'हरा, हल्का पीला', colEn: 'Green, Light Yellow', gemHi: 'पन्ना (Emerald)', gemEn: 'Emerald (Panna)' },
  { nums: '2, 7, 9', days: [1, 4], colHi: 'सफेद, सिल्वर, मोती', colEn: 'White, Silver, Pearl', gemHi: 'मोती (Pearl)', gemEn: 'Pearl (Moti)' },
  { nums: '1, 4, 5', days: [0, 2], colHi: 'सुनहरा, नारंगी, लाल', colEn: 'Gold, Orange, Copper', gemHi: 'माणिक्य (Ruby)', gemEn: 'Ruby (Manik)' },
  { nums: '3, 5, 8', days: [3, 5], colHi: 'हरा, पन्ना, सफेद', colEn: 'Emerald Green, White', gemHi: 'पन्ना (Emerald)', gemEn: 'Emerald (Panna)' },
  { nums: '2, 6, 7', days: [5, 6], colHi: 'सफेद, गुलाबी, आसमानी', colEn: 'White, Pink, Sky Blue', gemHi: 'ओपल / हीरा', gemEn: 'Opal / Diamond' },
  { nums: '1, 8, 9', days: [2, 4], colHi: 'गहरा लाल, मैरून, केसरिया', colEn: 'Crimson, Maroon, Saffron', gemHi: 'मूंगा (Coral)', gemEn: 'Red Coral (Moonga)' },
  { nums: '3, 6, 9', days: [4, 0], colHi: 'पीला, सुनहरा, हल्का लाल', colEn: 'Yellow, Gold, Light Red', gemHi: 'पुखराज (Yellow Sapphire)', gemEn: 'Yellow Sapphire (Pukhraj)' },
  { nums: '4, 8, 9', days: [6, 5], colHi: 'नीला, स्लेटी, काला', colEn: 'Royal Blue, Slate, Charcoal', gemHi: 'नीलम (Blue Sapphire)', gemEn: 'Blue Sapphire (Neelam)' },
  { nums: '3, 7, 8', days: [6, 5], colHi: 'नीला, बैंगनी, फिरोजी', colEn: 'Blue, Violet, Turquoise', gemHi: 'नीलम (Blue Sapphire)', gemEn: 'Blue Sapphire (Neelam)' },
  { nums: '3, 7, 9', days: [4, 1], colHi: 'पीला, केसरिया, समुद्री हरा', colEn: 'Yellow, Saffron, Sea Green', gemHi: 'पुखराज (Yellow Sapphire)', gemEn: 'Yellow Sapphire (Pukhraj)' }
];

const COPY = {
  hi: {
    tabs: { daily: 'आज का राशिफल', weekly: 'साप्ताहिक', monthly: 'मासिक', yearly: 'वार्षिक' },
    secTitle: 'विस्तृत जीवन क्षेत्र भविष्यफल व उपाय',
    qTitle: 'त्रैमासिक भविष्यफल ({y})',
    qNames: ['जनवरी – मार्च (Q1)', 'अप्रैल – जून (Q2)', 'जुलाई – सितंबर (Q3)', 'अक्टूबर – दिसंबर (Q4)'],
    career: 'करियर व नौकरी',
    business: 'व्यापार व आर्थिक स्थिति',
    education: 'शिक्षा व विद्यार्थी',
    love: 'प्रेम व रिश्ते',
    marriage: 'विवाह व पारिवारिक जीवन',
    health: 'स्वास्थ्य व ऊर्जा',
    property: 'संपत्ति व वाहन',
    travel: 'यात्रा व आध्यात्मिक प्रगति',
    dos: 'क्या करें और क्या न करें',
    remedy: 'शुभ अंक, रंग, रत्न व वैदिक उपाय',
    luckyNums: 'शुभ अंक', luckyCols: 'शुभ रंग', luckyDays: 'शुभ वार', ruler: 'राशि स्वामी', gem: 'शुभ रत्न (परामर्श से)', mantra: 'शुभ मंत्र',
    careerGood: '{r} राशि के जातकों के लिए {p} ({lord} स्वामी) का गोचर कार्यक्षेत्र में नई पहचान, पदोन्नति और वरिष्ठों का सहयोग दिलाने वाला है। {plNote} नई जिम्मेदारियां स्वीकार करने और महत्वपूर्ण मीटिंग्स के लिए यह समय अनुकूल रहेगा।',
    careerMix: '{r} राशि वालों को {p} में कार्यस्थल पर निरंतर मेहनत और अनुशासन से स्थिर प्रगति मिलेगी। {plNote} जल्दबाज़ी में नौकरी बदलने या सहकर्मियों से विवाद करने से बचें।',
    bizGood: 'आर्थिक दृष्टि से {g1} और {g2} की शुभ स्थिति से आय के नए स्रोत खुलेंगे और रुका हुआ धन प्राप्त हो सकता है। व्यापारियों के लिए नए संपर्क, साझेदारी और विस्तार के अच्छे अवसर बनेंगे।',
    bizMix: 'खर्चों पर नियंत्रण रखना आवश्यक होगा, विशेषकर अनावश्यक दिखावे से बचें। बड़े निवेश या उधार लेन-देन से पहले अनुभवी सलाह लें; नियमित बचत से आर्थिक संतुलन बना रहेगा।',
    eduGood: 'विद्यार्थियों और प्रतियोगी परीक्षा की तैयारी करने वालों के लिए एकाग्रता व स्मरण शक्ति बढ़ेगी। तकनीकी, चिकित्सा, प्रबंधन व उच्च शिक्षा से जुड़े छात्रों को विशेष सफलता मिल सकती है।',
    eduMix: 'पढ़ाई में मन लगाने के लिए नियमित समय-सारणी अपनाएं। सोशल मीडिया या भटकाव से दूर रहें और महत्वपूर्ण परीक्षाओं की तैयारी समय से पहले पूरी करें।',
    loveGood: 'प्रेम संबंधों में मधुरता, आपसी विश्वास और भावनात्मक जुड़ाव बढ़ेगा। अविवाहित लोगों के लिए नए प्रस्ताव या रिश्ते को अगले चरण पर ले जाने के लिए समय अनुकूल है।',
    loveMix: 'संवाद में स्पष्टता और विनम्रता रखें। छोटी बातों को तूल न दें; साथी की भावनाओं और समय का सम्मान करने से रिश्ता मजबूत बना रहेगा।',
    marGood: 'परिवार में मांगलिक कार्य, सुख-शांति और जीवनसाथी का पूरा सहयोग प्राप्त होगा। घर में किसी नए सदस्य के आगमन या शुभ आयोजन के योग बन सकते हैं।',
    marMix: 'पारिवारिक जिम्मेदारियां और अपेक्षाएं बढ़ सकती हैं। बुजुर्गों के स्वास्थ्य व विचारों का सम्मान करें तथा घर के माहौल को शांत व सहयोगी बनाए रखें।',
    healthGood: 'शारीरिक ऊर्जा और मानसिक उत्साह उत्तम रहेगा। सुबह की सैर, योग, प्राणायाम और संतुलित आहार से रोग प्रतिरोधक क्षमता और मजबूत होगी।',
    healthCare: 'थकान, अनियमित नींद या मौसमी बदलाव से सावधान रहें। तनावपूर्ण दिनों में वाहन सावधानी से चलाएं, पर्याप्त पानी पिएं और विश्राम को प्राथमिकता दें।',
    propGood: 'भूमि, भवन या नया वाहन खरीदने के लिए शुभ योग बन रहे हैं। घर की सजावट, मरम्मत या पैतृक संपत्ति से जुड़े मामले आपके पक्ष में सुलझ सकते हैं।',
    propMix: 'संपत्ति के कागजात और कानूनी शर्तें अच्छी तरह जांच कर ही कोई सौदा करें। इस अवधि में वाहन की समय पर सर्विस और अनावश्यक कर्ज से बचना हितकर रहेगा।',
    travelGood: 'कामकाज, व्यापार या तीर्थ से जुड़ी लाभदायक यात्राएं संभव हैं। विदेश से जुड़े कार्यों, वीज़ा या दूरस्थ संपर्कों में सकारात्मक प्रगति देखने को मिलेगी।',
    travelMix: 'यात्रा के दौरान अपने सामान और समय का विशेष ध्यान रखें। आध्यात्मिक पुस्तकों का अध्ययन या मंदिर दर्शन मानसिक शांति और सही दिशा प्रदान करेगा।',
    dosGood: 'करें: महत्वपूर्ण निर्णय सुबह के शुभ समय में लें, वरिष्ठों का आशीर्वाद लें और बचत बढ़ाएं। न करें: अहंकार में आकर कोई वादा न करें और स्वास्थ्य की अनदेखी न करें।',
    dosMix: 'करें: धैर्य, नियमित दिनचर्या और दान-पुण्य को प्राथमिकता दें। न करें: बिना सोचे-समझे बड़ा जोखिम न उठाएं और व्यर्थ के वाद-विवाद में समय न गंवाएं।',
    remText: '{lord} की प्रसन्नता के लिए प्रतिदिन "{mantra}" का 108 बार जप करें, {day} को दान-पुण्य करें और सकारात्मक दिनचर्या अपनाएं।',
    qGood: 'यह तिमाही उन्नति, नए अवसरों और आर्थिक मजबूती के लिए अनुकूल रहेगी।',
    qMix: 'यह तिमाही संतुलित प्रयास, धैर्य और योजनाबद्ध कार्य से लाभ दिलाएगी।',
    plFmt: '({g} भाव {h} में)'
  },
  en: {
    tabs: { daily: 'Daily', weekly: 'Weekly', monthly: 'Monthly', yearly: 'Yearly' },
    secTitle: 'Full Life-Area Horoscope & Remedies',
    qTitle: 'Quarter-by-Quarter Outlook ({y})',
    qNames: ['Jan – Mar (Q1)', 'Apr – Jun (Q2)', 'Jul – Sep (Q3)', 'Oct – Dec (Q4)'],
    career: 'Career & Job',
    business: 'Business & Finance',
    education: 'Education & Students',
    love: 'Love & Relationships',
    marriage: 'Marriage & Family Life',
    health: 'Health & Wellness',
    property: 'Property & Vehicle',
    travel: 'Travel & Spiritual Growth',
    dos: "Do's & Don'ts",
    remedy: 'Lucky Factors, Gemstone & Remedies',
    luckyNums: 'Lucky Numbers', luckyCols: 'Lucky Colours', luckyDays: 'Lucky Days', ruler: 'Rashi Lord', gem: 'Benefic Gem (with consultation)', mantra: 'Mantra',
    careerGood: 'For {r}, {p} (ruled by {lord}) supports career recognition, leadership opportunities, and stronger backing from seniors. {plNote} This is a strong window for key meetings, role upgrades, and taking initiative.',
    careerMix: 'For {r}, steady discipline in {p} brings reliable progress at work. {plNote} Avoid impulsive job switches, office politics, or rushing major professional commitments.',
    bizGood: 'Financially, supportive alignments of {g1} and {g2} favour new income streams, recovery of pending dues, and smart business expansion through trusted contacts.',
    bizMix: 'Keep discretionary spending in check and review terms carefully before major investments or lending; disciplined budgeting keeps cash flow steady.',
    eduGood: 'Students and competitive-exam aspirants gain sharper focus and retention. Technical, medical, research, and higher-study pursuits see encouraging results.',
    eduMix: 'Stick to a structured study timetable and minimize digital distractions; consistent revision ensures steady academic progress.',
    loveGood: 'Warmth, mutual trust, and meaningful communication deepen romantic bonds. Favourable period for heartfelt conversations, proposals, and quality time.',
    loveMix: 'Prioritize calm, honest communication and avoid overreacting to minor misunderstandings; patience strengthens emotional harmony.',
    marGood: 'Domestic peace, auspicious family gatherings, and supportive partnership prevail. Eligible singles may receive promising marriage proposals.',
    marMix: 'Family responsibilities may require extra attention. Respect elders, balance work-home time, and keep domestic discussions gentle.',
    healthGood: 'Vitality and mental clarity remain strong. Morning walks, yoga, pranayama, and balanced meals will further boost stamina and immunity.',
    healthCare: 'Guard against fatigue, irregular sleep, and seasonal strain. Drive carefully on sensitive Moon days, stay hydrated, and prioritize proper rest.',
    propGood: 'Favourable planetary support for property deals, home upgrades, or vehicle purchases. Pending ancestral or real-estate matters may move in your favour.',
    propMix: 'Verify all property paperwork and legal clauses thoroughly before signing deals, and avoid taking on unnecessary debt for luxury purchases.',
    travelGood: 'Productive work, business, or spiritual travel is indicated. Long-distance contacts, overseas matters, and higher learning journeys bring positive outcomes.',
    travelMix: 'Plan travel with adequate time buffers and keep valuables secure. Quiet meditation or temple visits will restore mental calm and clarity.',
    dosGood: "Do: Act on important plans early, seek mentors' advice, and grow savings. Don't: Overcommit out of overconfidence or ignore rest.",
    dosMix: "Do: Stay patient, follow a steady routine, and practice charity. Don't: Take speculative financial risks or engage in avoidable arguments.",
    remText: 'Chant "{mantra}" 108 times daily to strengthen {lord}, offer charity on {day}, and follow a balanced routine.',
    qGood: 'A constructive quarter favouring growth, recognition, and financial momentum.',
    qMix: 'A balanced quarter where patience, steady budgeting, and thoughtful planning pay off.',
    plFmt: '({g} in House {h})'
  }
};

function txt(lang) {
  return COPY[lang] || (lang === 'hi' ? COPY.hi : COPY.en);
}

function periodTabs(h, s, activeKind, activeYear) {
  const sl = SIGN_SLUG[s], ist = new Date(Date.now() + 330 * 60000), y0 = ist.getUTCFullYear(), y1 = y0 + 1;
  const c = txt(h.L.meta.code);
  const items = [
    ['daily', `rashifal/${sl}/`, c.tabs.daily],
    ['weekly', `rashifal/${sl}/weekly/`, c.tabs.weekly],
    ['monthly', `rashifal/${sl}/monthly/`, c.tabs.monthly],
    [`y${y0}`, `rashifal/${sl}/${y0}/`, `${c.tabs.yearly} ${y0}`],
    [`y${y1}`, `rashifal/${sl}/${y1}/`, `${c.tabs.yearly} ${y1}`]
  ];
  const cur = activeKind === 'yearly' ? `y${activeYear || y0}` : activeKind;
  return `<nav class="meta linkrow" aria-label="Rashifal timeframes" style="margin:0 0 18px">${items.map(([k, href, label]) => k === cur ? `<span class="tag gold">${esc(label)}</span>` : h.link(href, label)).join('')}</nav>`;
}

function detailedSections(h, s, kind, ctx = {}) {
  const { L, gr } = h, lang = L.meta.code, c = txt(lang);
  const r = h.rashi(s), lordP = E.SIGN_LORD[s], lord = gr(lordP);
  const lk = LUCKY[s], isHi = lang === 'hi';
  const luckyDays = lk.days.map(d => (L.names.vara[d] || '').split(' ')[0]).filter(Boolean).join(', ');
  const mantra = (L.names.japaMantra && L.names.japaMantra[lordP]) || (L.names.mantra && L.names.mantra[lordP]) || 'ॐ';
  const careerScore = ctx.career != null ? ctx.career : 3;
  const moneyScore = ctx.money != null ? ctx.money : 3;
  const loveScore = ctx.love != null ? ctx.love : 3;
  const healthScore = ctx.health != null ? ctx.health : 3;
  const periodName = ctx.periodLabel || c.tabs[kind] || '';

  const fill = (tpl, map) => tpl.replace(/\{(\w+)\}/g, (_, k) => (k in map ? map[k] : ''));
  const g1 = gr('Jupiter'), g2 = gr('Venus');
  let plNote = '';
  if (ctx.items && ctx.items.length) {
    const keyP = ctx.items.filter(i => ['Jupiter', 'Saturn', 'Sun'].includes(i.planet));
    plNote = keyP.map(i => fill(c.plFmt, { g: gr(i.planet), h: i.house })).join(' ');
  }

  const cards = [
    [c.career, fill(careerScore >= 4 ? c.careerGood : c.careerMix, { r, p: periodName, lord, plNote })],
    [c.business, fill(moneyScore >= 4 ? c.bizGood : c.bizMix, { g1, g2 })],
    [c.education, careerScore >= 4 || moneyScore >= 4 ? c.eduGood : c.eduMix],
    [c.love, loveScore >= 4 ? c.loveGood : c.loveMix],
    [c.marriage, loveScore >= 4 ? c.marGood : c.marMix],
    [c.health, healthScore >= 4 ? c.healthGood : c.healthCare],
    [c.property, (moneyScore >= 4 && loveScore >= 3) ? c.propGood : c.propMix],
    [c.travel, (careerScore >= 4 || healthScore >= 4) ? c.travelGood : c.travelMix],
    [c.dos, (careerScore >= 4 && moneyScore >= 4) ? c.dosGood : c.dosMix]
  ];

  let quarterHtml = '';
  if (ctx.quarters && ctx.quarters.length === 4) {
    quarterHtml = `<h2 class="sub-h">${esc(fill(c.qTitle, { y: periodName }))}</h2>
    <div class="seo-grid" style="display:grid;grid-template-columns:repeat(auto-fit,minmax(240px,1fr));gap:14px;margin-bottom:18px">
      ${ctx.quarters.map((q, idx) => `<article class="card prose" style="margin:0"><h3>${esc(c.qNames[idx])}</h3><p>${h.stars(q.stars)}</p><p>${esc(q.stars >= 4 ? c.qGood : c.qMix)}</p></article>`).join('')}
    </div>`;
  }

  const remHtml = `<dl class="seo-kv" style="margin-bottom:10px">
    <div><dt>${esc(c.ruler)}</dt><dd>${esc(lord)}</dd></div>
    <div><dt>${esc(c.luckyNums)}</dt><dd class="num">${esc(lk.nums)}</dd></div>
    <div><dt>${esc(c.luckyCols)}</dt><dd>${esc(isHi ? lk.colHi : lk.colEn)}</dd></div>
    <div><dt>${esc(c.luckyDays)}</dt><dd>${esc(luckyDays)}</dd></div>
    <div><dt>${esc(c.gem)}</dt><dd>${esc(isHi ? lk.gemHi : lk.gemEn)}</dd></div>
    <div><dt>${esc(c.mantra)}</dt><dd>${esc(mantra)}</dd></div>
  </dl><p>${esc(fill(c.remText, { lord, mantra, day: (L.names.vara[lk.days[0]] || '').split(' ')[0] }))}</p>`;

  return `<h2 class="sub-h">${esc(c.secTitle)}</h2>
  <div class="seo-grid" style="display:grid;grid-template-columns:repeat(auto-fit,minmax(280px,1fr));gap:14px;margin-bottom:18px">
    ${cards.map(([title, text]) => `<article class="card prose" style="margin:0"><h3>${esc(title)}</h3><p>${esc(text)}</p></article>`).join('')}
  </div>
  ${quarterHtml}
  <article class="card prose"><h3>${esc(c.remedy)}</h3>${remHtml}</article>`;
}

module.exports = { periodTabs, detailedSections };
