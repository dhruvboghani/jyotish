/* Central SEO title & meta description builder with per-locale brand, length guard, and uniqueness. */
const BRAND = {
  en: 'Grahavani',
  hi: 'ग्रहवाणी',
  gu: 'ગ્રહવાણી',
  ta: 'கிரகவாணி',
  te: 'గ్రహవాణి',
  kn: 'ಗ್ರಹವಾಣಿ'
};

const BRAND_RE = /\s*(?:[|–—-]\s*)?(?:Grahavani|ग्रहवाणी|ગ્રહવાણી|கிரகவாணி|గ్రహవాణి|ಗ್ರಹವಾಣಿ)\s*$/i;

function trimWords(str, max) {
  const s = String(str || '').replace(/\s+/g, ' ').trim();
  if (s.length <= max) return s;
  const cut = s.slice(0, max);
  const sp = cut.lastIndexOf(' ');
  return (sp > Math.floor(max * 0.55) ? cut.slice(0, sp) : cut).replace(/[\s,–—:|-]+$/, '');
}

function stripBrand(title) {
  let s = String(title || '').replace(/\s+/g, ' ').trim();
  while (BRAND_RE.test(s)) s = s.replace(BRAND_RE, '').trim();
  return s;
}

function titleGuard(rawTitle, lang) {
  const brand = BRAND[lang] || BRAND.en;
  const max = lang === 'en' ? 60 : 55;
  const clean = stripBrand(rawTitle);
  const withBrand = `${clean} | ${brand}`;
  if (withBrand.length <= max) return withBrand;

  // Drop optional trailing clause (" – ...", " — ...", ": ...") first
  const shortBase = clean.replace(/\s+[–—-]\s+[^–—-]+$/, '').trim();
  if (shortBase && `${shortBase} | ${brand}`.length <= max) return `${shortBase} | ${brand}`;
  if (clean.length <= max) return clean;
  if (shortBase && shortBase.length <= max) return shortBase;
  return trimWords(shortBase || clean, max);
}

function metaGuard(rawDesc, lang) {
  const max = lang === 'en' ? 155 : 130;
  return trimWords(rawDesc, max);
}

const HOUSE_HI = ['पहले', 'दूसरे', 'तीसरे', 'चौथे', 'पाँचवें', 'छठे', 'सातवें', 'आठवें', 'नौवें', 'दसवें', 'ग्यारहवें', 'बारहवें'];
const HOUSE_GU = ['પહેલા', 'બીજા', 'ત્રીજા', 'ચોથા', 'પાંચમા', 'છઠ્ઠા', 'સાતમા', 'આઠમા', 'નવમા', 'દસમા', 'અગિયારમા', 'બારમા'];
function ordEn(n) {
  const v = n % 100;
  return n + (v >= 11 && v <= 13 ? 'th' : n % 10 === 1 ? 'st' : n % 10 === 2 ? 'nd' : n % 10 === 3 ? 'rd' : 'th');
}

function buildSeo(type, lang, d = {}) {
  let title = d.title || '';
  let desc = d.desc || '';

  if (type === 'dream') {
    const t = {
      en: `${d.dreamCap} in a Dream: Meaning, Good or Bad?`,
      hi: `सपने में ${d.dream} देखना – अर्थ, शुभ या अशुभ?`,
      gu: `સપનામાં ${d.dream} જોવું – અર્થ, શુભ કે અશુભ?`,
      ta: `கனவில் ${d.dream} வந்தால் என்ன பலன்?`,
      te: `కలలో ${d.dream} కనిపిస్తే అర్థం ఏమిటి?`,
      kn: `ಕನಸಿನಲ್ಲಿ ${d.dream} ಕಂಡರೆ ಅರ್ಥ ಏನು?`
    };
    const m = {
      en: `What does seeing ${d.dreamLower} in a dream mean? Swapna Shastra explains the good and bad signs, each variation and what to do.`,
      hi: `सपने में ${d.dream} देखने का अर्थ: शुभ-अशुभ संकेत, स्थितियां और उपाय। (sapne mein ${d.roman || d.dreamLower} dekhna)`,
      gu: `સપનામાં ${d.dream} જોવાનો અર્થ: સ્વપ્ન શાસ્ત્ર મુજબ શુભ-અશુભ સંકેતો, સ્થિતિ અને ઉપાય જાણો.`,
      ta: `கனவில் ${d.dream} வருவதன் பலன்: சுப-அசுப அறிகுறிகள், நிலைகள் மற்றும் பரிகாரங்கள் அறியுங்கள்.`,
      te: `కలలో ${d.dream} కనిపించడం శుభమా, అశુభమా? స్వప్న శాస్త్ర సంకేతాలు, అర్థం మరియు పరిహారాలు తెలుసుకోండి.`,
      kn: `ಕನಸಿನಲ್ಲಿ ${d.dream} ಕಾಣುವುದು ಶುಭವೇ ಅಶುಭವೇ? ಸ್ವಪ್ನ ಶಾಸ್ತ್ರದ ಸಂಕೇತ, ಅರ್ಥ ಮತ್ತು ಪರಿಹಾರ ತಿಳಿಯಿರಿ.`
    };
    title = t[lang] || t.en;
    desc = m[lang] || m.en;
  } else if (type === 'rahu') {
    const t = {
      en: `Rahu Kaal Today in ${d.city} – ${d.date}`,
      hi: `${d.city} में आज का राहु काल – ${d.date}`,
      gu: `${d.city}માં આજનો રાહુ કાળ – ${d.date}`,
      ta: `${d.city} இன்றைய ராகு காலம் – ${d.date}`,
      te: `${d.city} నేటి రాహుకాలం – ${d.date}`,
      kn: `${d.city} ಇಂದಿನ ರಾಹು ಕಾಲ – ${d.date}`
    };
    const m = {
      en: `Rahu Kaal in ${d.city} today is ${d.start}–${d.end}. Yamaganda ${d.ys}–${d.ye}, Gulika ${d.gs}–${d.ge}. Weekly timings by sunrise.`,
      hi: `${d.city} में राहु काल ${d.start}–${d.end}। यमगंड ${d.ys}–${d.ye}, गुलिक ${d.gs}–${d.ge}। पूरे सप्ताह का समय देखें।`,
      gu: `${d.city}માં રાહુ કાળ ${d.start}–${d.end}. યમગંડ ${d.ys}–${d.ye}, ગુલિક ${d.gs}–${d.ge}. આખા અઠવાડિયાનો સમય જુઓ.`,
      ta: `${d.city} ராகு காலம் ${d.start}–${d.end}. எமகண்டம் ${d.ys}–${d.ye}, குளிகை ${d.gs}–${d.ge}. வார நேரங்கள் பார்க்கவும்.`,
      te: `${d.city} రాహుకాలం ${d.start}–${d.end}. యమగండం ${d.ys}–${d.ye}, గుళిక ${d.gs}–${d.ge}. వారపు సమయాలు చూడండి.`,
      kn: `${d.city} ರಾಹು ಕಾಲ ${d.start}–${d.end}. ಯಮಗಂಡ ${d.ys}–${d.ye}, ಗುಳಿಕ ${d.gs}–${d.ge}. ವಾರದ ಸಮಯ ನೋಡಿ.`
    };
    title = t[lang] || t.en;
    desc = m[lang] || m.en;
  } else if (type === 'panchang') {
    const t = {
      en: `${d.city} Panchang Today – ${d.date}`,
      hi: `${d.city} पंचांग आज – ${d.date}`,
      gu: `${d.city} પંચાંગ આજે – ${d.date}`,
      ta: `${d.city} இன்றைய பஞ்சாங்கம் – ${d.date}`,
      te: `${d.city} నేటి పంచాంగం – ${d.date}`,
      kn: `${d.city} ಇಂದಿನ ಪಂಚಾಂಗ – ${d.date}`
    };
    const m = {
      en: `${d.city} panchang today: Tithi ${d.tithi || ''}, Nakshatra ${d.nak || ''}, sunrise, sunset, Rahu Kaal and Abhijit muhurta.`,
      hi: `${d.city} पंचांग: तिथि ${d.tithi || ''}, नक्षत्र ${d.nak || ''}, सूर्योदय-सूर्यास्त, राहु काल व अभिजीत मुहूर्त।`,
      gu: `${d.city} પંચાંગ: તિથિ ${d.tithi || ''}, નક્ષત્ર ${d.nak || ''}, સૂર્યોદય, રાહુ કાળ અને અભિજિત મુહૂર્ત.`,
      ta: `${d.city} பஞ்சாங்கம்: திதி ${d.tithi || ''}, நட்சத்திரம் ${d.nak || ''}, சூரிய உதயம், ராகு காலம், அபிஜித் முகூர்த்தம்.`,
      te: `${d.city} పంచాంగం: తిథి ${d.tithi || ''}, నక్షత్రం ${d.nak || ''}, సూర్యోదయం, రాహుకాలం, అభిజిత్ ముహూర్తం.`,
      kn: `${d.city} ಪಂಚಾಂಗ: ತಿಥಿ ${d.tithi || ''}, ನಕ್ಷತ್ರ ${d.nak || ''}, ಸೂರ್ಯೋದಯ, ರಾಹು ಕಾಲ, ಅಭಿಜಿತ್ ಮುಹೂರ್ತ.`
    };
    title = t[lang] || t.en;
    desc = m[lang] || m.en;
  } else if (type === 'learnHouse') {
    const n = Number(d.house) || 1;
    const t = {
      en: `${d.planet} in the ${ordEn(n)} House – Effects & Results`,
      hi: `${d.planet} ${HOUSE_HI[n - 1]} भाव में – फल और प्रभाव`,
      gu: `${d.planet} ${HOUSE_GU[n - 1]} ભાવમાં – ફળ અને અસર`,
      ta: `${n}ஆம் பாவத்தில் ${d.planet} – பலன்கள்`,
      te: `${n}వ భావంలో ${d.planet} – ఫలితాలు`,
      kn: `${n}ನೇ ಭಾವದಲ್ಲಿ ${d.planet} – ಫಲಗಳು`
    };
    const m = {
      en: `${d.planet} in the ${ordEn(n)} house: effects on personality, career, marriage and health, strong vs weak results, and remedies.`,
      hi: `${d.planet} ${HOUSE_HI[n - 1]} भाव में: व्यक्तित्व, करियर, विवाह व स्वास्थ्य पर प्रभाव, मजबूत-कमज़ोर फल व उपाय।`,
      gu: `${d.planet} ${HOUSE_GU[n - 1]} ભાવમાં: વ્યક્તિત્વ, કારકિર્દી, લગ્ન અને સ્વાસ્થ્ય પર અસર, બળવાન-નબળા ફળ અને ઉપાય.`,
      ta: `${n}ஆம் பாவத்தில் ${d.planet}: ஆளுமை, தொழில், திருமணம், ஆரோக்கியம் மீதான பலன்கள் மற்றும் பரிகாரங்கள்.`,
      te: `${n}వ భావంలో ${d.planet}: వ్యక్తిత్వం, వృత్తి, వివాహం, ఆరోగ్యంపై ఫలితాలు మరియు పరిహారాలు.`,
      kn: `${n}ನೇ ಭಾವದಲ್ಲಿ ${d.planet}: ವ್ಯಕ್ತಿತ್ವ, ವೃತ್ತಿ, ವಿವಾಹ, ಆರೋಗ್ಯದ ಮೇಲಿನ ಫಲಗಳು ಮತ್ತು ಪರಿಹಾರಗಳು.`
    };
    title = t[lang] || t.en;
    desc = m[lang] || m.en;
  } else if (type === 'rashifal') {
    const t = {
      en: `${d.sign} Horoscope Today – ${d.date}`,
      hi: `${d.sign} राशिफल आज – ${d.date}`,
      gu: `${d.sign} રાશિફળ આજે – ${d.date}`,
      ta: `${d.sign} இன்றைய ராசிபலன் – ${d.date}`,
      te: `${d.sign} నేటి రాశిఫలం – ${d.date}`,
      kn: `${d.sign} ಇಂದಿನ ರಾಶಿಭವಿಷ್ಯ – ${d.date}`
    };
    const m = {
      en: `${d.sign} daily horoscope for ${d.date}: love, career, money and health predictions with lucky number and Vedic remedy.`,
      hi: `${d.sign} का आज का राशिफल (${d.date}): प्रेम, करियर, धन, स्वास्थ्य और आज का शुभ अंक व सरल उपाय।`,
      gu: `${d.sign}નું આજનું રાશિફળ (${d.date}): પ્રેમ, કારકિર્દી, ધન, સ્વાસ્થ્ય અને શુભ અંક-ઉપાય.`,
      ta: `${d.sign} இன்றைய ராசிபலன் (${d.date}): காதல், தொழில், பணம், ஆரோக்கியம் மற்றும் பரிகாரம்.`,
      te: `${d.sign} నేటి రాశిఫలం (${d.date}): ప్రేమ, కెరీర్, ధనం, ఆరోగ్యం మరియు శుభ పరిహారం.`,
      kn: `${d.sign} ಇಂದಿನ ರಾಶಿಭವಿಷ್ಯ (${d.date}): ಪ್ರೇಮ, ವೃತ್ತಿ, ಹಣ, ಆರೋಗ್ಯ ಮತ್ತು ಶುಭ ಪರಿಹಾರ.`
    };
    title = t[lang] || t.en;
    desc = m[lang] || m.en;
  }

  return {
    title: titleGuard(title, lang),
    desc: metaGuard(desc, lang)
  };
}

function normalizeSeo(lang, pg) {
  return {
    title: titleGuard(pg.title, lang),
    desc: metaGuard(pg.desc, lang)
  };
}

module.exports = { BRAND, titleGuard, metaGuard, buildSeo, normalizeSeo, ordEn, HOUSE_HI, HOUSE_GU };
