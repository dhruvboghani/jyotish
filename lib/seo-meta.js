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

const ROMAN_HI = {
  fish: 'machli', money: 'paise', snake: 'saap', monkey: 'bandar', exam: 'exam',
  mother: 'maa', lion: 'sher', 'clean-water': 'saaf pani', flowers: 'phool',
  god: 'bhagwan', flying: 'udna', flood: 'baadh', fire: 'aag', cow: 'gaay',
  gold: 'sona', 'teeth-falling': 'daant tootna', 'own-death': 'apni maut',
  wedding: 'shaadi', dog: 'kutta', elephant: 'haathi', crying: 'rona',
  rain: 'barish', shivling: 'shivling', temple: 'mandir', baby: 'bacha',
  peacock: 'mor', cat: 'billi', crow: 'kauwa', horse: 'ghoda',
  accident: 'accident', 'dead-relative': 'mare hue rishtedar',
  'hair-cut': 'baal katna', 'new-house': 'naya ghar', 'fruit-tree': 'fal ka ped',
  moon: 'chand', sun: 'surya', mountain: 'pahad', falling: 'girna',
  ganesha: 'ganesh ji', water: 'pani', death: 'maut'
};

function buildSeo(type, lang, d = {}) {
  let title = d.title || '';
  let desc = d.desc || '';

  if (type === 'dream') {
    const roman = d.roman || ROMAN_HI[d.slug] || d.dreamLower;
    const t = {
      en: `${d.dreamCap} in a Dream: Meaning, Good or Bad?`,
      hi: `सपने में ${d.dream} देखना – शुभ या अशुभ?`,
      gu: `સપનામાં ${d.dream} જોવું – અર્થ, શુભ કે અશુભ?`,
      ta: `கனவில் ${d.dream} வந்தால் என்ன பலன்?`,
      te: `కలలో ${d.dream} కనిపిస్తే అర్థం ఏమిటి?`,
      kn: `ಕನಸಿನಲ್ಲಿ ${d.dream} ಕಂಡರೆ ಅರ್ಥ ಏನು?`
    };
    const m = {
      en: `What does seeing ${d.dreamLower} in a dream mean? Swapna Shastra explains the good and bad signs, each variation and what to do.`,
      hi: `सपने में ${d.dream} देखने का क्या मतलब है? शुभ-अशुभ संकेत, स्थितियां और उपाय जानें। (sapne me ${roman} dekhna)`,
      gu: `સપનામાં ${d.dream} જોવાનો અર્થ: સ્વપ્ન શાસ્ત્ર મુજબ શુભ-અશુભ સંકેતો, સ્થિતિ અને ઉપાય જાણો.`,
      ta: `கனவில் ${d.dream} வருவதன் பலன்: சுப-அசுப அறிகுறிகள், நிலைகள் மற்றும் பரிகாரங்கள் அறியுங்கள்.`,
      te: `కలలో ${d.dream} కనిపించడం శుభమా, అశુభమా? స్వప్న శాస్త్ర సంకేతాలు, అర్థం మరియు పరిహారాలు తెలుసుకోండి.`,
      kn: `ಕನಸಿನಲ್ಲಿ ${d.dream} ಕಾಣುವುದು ಶುಭವೇ ಅಶುಭವೇ? ಸ್ವಪ್ನ ಶಾಸ್ತ್ರದ ಸಂಕೇತ, ಅರ್ಥ ಮತ್ತು ಪರಿಹಾರ ತಿಳಿಯಿರಿ.`
    };
    title = t[lang] || t.en;
    desc = m[lang] || m.en;
  } else if (type === 'choghadiya') {
    const t = {
      en: `Choghadiya Today in ${d.city} – ${d.date}`,
      hi: `${d.city} में आज का चौघड़िया – ${d.date}`,
      gu: `${d.city}માં આજના ચોઘડિયા – ${d.date}`,
      ta: `${d.city} இன்றைய சௌகடியா – ${d.date}`,
      te: `${d.city} నేటి చౌఘడియా – ${d.date}`,
      kn: `${d.city} ಇಂದಿನ ಚೌಘಡಿಯಾ – ${d.date}`
    };
    const m = {
      en: `Day and night choghadiya for ${d.city} today: Amrit, Shubh, Labh and Char timings, plus Rog, Kaal and Udveg to avoid.`,
      hi: `${d.city} का आज का दिन व रात का चौघड़िया: अमृत, शुभ, लाभ, चर समय और रोग, काल, उद्वेग से बचने का समय। (aaj ka choghadiya)`,
      gu: `${d.city}ના આજના દિવસ અને રાતના ચોઘડિયા: અમૃત, શુભ, લાભ, ચલ સમય અને રોગ, કાળ, ઉદ્વેગ સમય.`,
      ta: `${d.city} இன்றைய பகல் மற்றும் இரவு சௌகடியா: அமிர்தம், சுபம், லாபம் மற்றும் தவிர்க்க வேண்டிய நேரங்கள்.`,
      te: `${d.city} నేటి పగలు మరియు రాత్రి చౌఘడియా: అమృతం, శుభం, లాభం మరియు వదిలివేయాల్సిన సమయాలు.`,
      kn: `${d.city} ಇಂದಿನ ಹಗಲು ಮತ್ತು ರಾತ್ರಿ ಚೌಘಡಿಯಾ: ಅಮೃತ, ಶುಭ, ಲಾಭ ಮತ್ತು ತಪ್ಪಿಸಬೇಕಾದ ಸಮಯಗಳು.`
    };
    title = t[lang] || t.en;
    desc = m[lang] || m.en;
  } else if (type === 'babyLetter') {
    const isBoy = d.gender === 'boy';
    const top = (d.topNames || []).slice(0, 3).join(', ');
    const gEn = isBoy ? 'Boy' : 'Girl';
    const gHi = isBoy ? 'लड़कों' : 'लड़कियों';
    const gHiR = isBoy ? 'ladko' : 'ladkiyon';
    const t = {
      en: `Baby ${gEn} Names Starting with ${d.letter} – Meanings`,
      hi: `${d.letter} से ${gHi} के नाम – अर्थ सहित`,
      gu: `${d.letter} પરથી ${isBoy ? 'છોકરાઓ' : 'છોકરીઓ'}ના નામ – અર્થ સાથે`,
      ta: `${d.letter} எழுத்தில் ${isBoy ? 'ஆண்' : 'பெண்'} குழந்தைப் பெயர்கள்`,
      te: `${d.letter} అక్షరంతో ${isBoy ? 'అబ్బాయి' : 'అమ్మాయి'} పేర్లు`,
      kn: `${d.letter} ಅಕ್ಷರದ ${isBoy ? 'ಗಂಡು' : 'ಹೆಣ್ಣು'} ಮಗುವಿನ ಹೆಸರುಗಳು`
    };
    const m = {
      en: `${d.count || ''} Hindu baby ${gEn.toLowerCase()} names starting with ${d.letter}${top ? ` like ${top}` : ''} with meanings and matching nakshatra.`,
      hi: `${d.letter} अक्षर से ${d.count || ''} हिंदू ${gHi} के नाम${top ? ` जैसे ${top}` : ''}, अर्थ व नक्षत्र सहित। (${d.letter} se ${gHiR} ke naam)`,
      gu: `${d.letter} અક્ષરથી શરૂ થતા ${d.count || ''} હિન્દુ ${isBoy ? 'છોકરાઓ' : 'છોકરીઓ'}ના નામ${top ? ` જેમ કે ${top}` : ''}, અર્થ અને નક્ષત્ર સાથે.`,
      ta: `${d.letter} எழுத்தில் தொடங்கும் ${d.count || ''} ${isBoy ? 'ஆண்' : 'பெண்'} குழந்தைப் பெயர்கள்${top ? ` (${top})` : ''}, பொருள் மற்றும் நட்சத்திரத்துடன்.`,
      te: `${d.letter} అక్షరంతో మొదలయ్యే ${d.count || ''} ${isBoy ? 'అబ్బాయి' : 'అమ్మాయి'} పేర్లు${top ? ` (${top})` : ''}, అర్థం మరియు నక్షత్రంతో.`,
      kn: `${d.letter} ಅಕ್ಷರದಿಂದ ಆರಂಭವಾಗುವ ${d.count || ''} ${isBoy ? 'ಗಂಡು' : 'ಹೆಣ್ಣು'} ಮಗುವಿನ ಹೆಸರುಗಳು${top ? ` (${top})` : ''}, ಅರ್ಥದೊಂದಿಗೆ.`
    };
    title = t[lang] || t.en;
    desc = m[lang] || m.en;
  } else if (type === 'babyNak') {
    const t = {
      en: `${d.nak} Nakshatra Baby Names – Boy & Girl`,
      hi: `${d.nak} नक्षत्र के बच्चों के नाम – लड़का-लड़की`,
      gu: `${d.nak} નક્ષત્રના બાળકોના નામ – છોકરો-છોકરી`,
      ta: `${d.nak} நட்சத்திர குழந்தைப் பெயர்கள்`,
      te: `${d.nak} నక్షత్రం పిల్లల పేర్లు`,
      kn: `${d.nak} ನಕ್ಷತ್ರದ ಮಕ್ಕಳ ಹೆಸರುಗಳು`
    };
    const m = {
      en: `Baby names for ${d.nak} nakshatra starting with ${d.syllables || ''}: boy and girl names with meanings, by pada.`,
      hi: `${d.nak} नक्षत्र के अक्षर ${d.syllables || ''} से लड़के-लड़कियों के नाम, अर्थ व पाद के अनुसार।`,
      gu: `${d.nak} નક્ષત્રના અક્ષર ${d.syllables || ''} થી શરૂ થતા બાળકોના નામ, અર્થ અને પાદ મુજબ.`,
      ta: `${d.nak} நட்சத்திர எழுத்துகள் ${d.syllables || ''} இல் தொடங்கும் ஆண், பெண் குழந்தைப் பெயர்கள் மற்றும் பொருள்.`,
      te: `${d.nak} నక్షత్ర అక్షరాలు ${d.syllables || ''} తో మొదలయ్యే అబ్బాయి, అమ్మాయి పేర్లు మరియు అర్థం.`,
      kn: `${d.nak} ನಕ್ಷತ್ರದ ಅಕ್ಷರಗಳು ${d.syllables || ''} ನಿಂದ ಆರಂಭವಾಗುವ ಮಕ್ಕಳ ಹೆಸರುಗಳು ಮತ್ತು ಅರ್ಥ.`
    };
    title = t[lang] || t.en;
    desc = m[lang] || m.en;
  } else if (type === 'festival') {
    const t = {
      en: `${d.name} ${d.year} Date – ${d.date}`,
      hi: `${d.name} ${d.year} कब है? तारीख ${d.date}`,
      gu: `${d.name} ${d.year} ક્યારે છે? તારીખ ${d.date}`,
      ta: `${d.name} ${d.year} தேதி – ${d.date}`,
      te: `${d.name} ${d.year} తేదీ – ${d.date}`,
      kn: `${d.name} ${d.year} ದಿನಾಂಕ – ${d.date}`
    };
    const m = {
      en: `${d.name} ${d.year} falls on ${d.weekday ? d.weekday + ', ' : ''}${d.date}. Check tithi timing, puja muhurat, rituals and significance.`,
      hi: `${d.name} ${d.year} ${d.date}${d.weekday ? ' (' + d.weekday + ')' : ''} को है। तिथि का समय, पूजा मुहूर्त, विधि और महत्व जानें।`,
      gu: `${d.name} ${d.year} ${d.date}${d.weekday ? ' (' + d.weekday + ')' : ''} ના રોજ છે. તિથિ, પૂજા મુહૂર્ત અને મહત્વ જાણો.`,
      ta: `${d.name} ${d.year} ${d.date} அன்று வருகிறது. திதி நேரம், பூஜை முகூர்த்தம் மற்றும் முக்கியத்துவம் அறிக.`,
      te: `${d.name} ${d.year} ${d.date} న వస్తుంది. తిథి సమయం, పూజా ముహూర్తం మరియు విశిష్టత తెలుసుకోండి.`,
      kn: `${d.name} ${d.year} ${d.date} ರಂದು ಬರುತ್ತದೆ. ತಿಥಿ ಸಮಯ, ಪೂಜಾ ಮುಹೂರ್ತ ಮತ್ತು ಮಹತ್ವ ತಿಳಿಯಿರಿ.`
    };
    title = t[lang] || t.en;
    desc = m[lang] || m.en;
  } else if (type === 'numCompat') {
    const t = {
      en: `Mulank ${d.a} and ${d.b} Compatibility`,
      hi: `मूलांक ${d.a} और ${d.b} की जोड़ी कैसी रहेगी?`,
      gu: `મૂળાંક ${d.a} અને ${d.b} ની જોડી કેવી રહેશે?`,
      ta: `மூல எண் ${d.a} மற்றும் ${d.b} பொருத்தம்`,
      te: `మూల సంఖ్య ${d.a} మరియు ${d.b} పొంతన`,
      kn: `ಮೂಲಾಂಕ ${d.a} ಮತ್ತು ${d.b} ಹೊಂದಾಣಿಕೆ`
    };
    const m = {
      en: `Numerology compatibility between number ${d.a} and ${d.b}: love, marriage, career match score and tips.`,
      hi: `मूलांक ${d.a} और ${d.b} की जोड़ी: प्रेम, विवाह, करियर में तालमेल और उपाय। (mulank ${d.a} aur ${d.b} ki jodi)`,
      gu: `મૂળાંક ${d.a} અને ${d.b} ની સુસંગતતા: પ્રેમ, લગ્ન, કારકિર્દીમાં તાલમેલ અને ઉપાય.`,
      ta: `எண் ${d.a} மற்றும் ${d.b} பொருத்தம்: காதல், திருமணம் மற்றும் தொழில் இணக்கம்.`,
      te: `సంఖ్య ${d.a} మరియు ${d.b} పొంతన: ప్రేమ, వివాహం మరియు వృత్తి అనుకూలత.`,
      kn: `ಸಂಖ್ಯೆ ${d.a} ಮತ್ತು ${d.b} ಹೊಂದಾಣಿಕೆ: ಪ್ರೇಮ, ವಿವಾಹ ಮತ್ತು ವೃತ್ತಿ ಸಾಮರಸ್ಯ.`
    };
    title = t[lang] || t.en;
    desc = m[lang] || m.en;
  } else if (type === 'rudraksha') {
    const t = {
      en: `${d.n} Mukhi Rudraksha Benefits & How to Wear`,
      hi: `${d.n} मुखी रुद्राक्ष के फायदे व धारण विधि`,
      gu: `${d.n} મુખી રુદ્રાક્ષના ફાયદા અને પહેરવાની રીત`,
      ta: `${d.n} முக ருத்ராட்சம் பலன்கள், யார் அணியலாம்`,
      te: `${d.n} ముఖ రుద్రాక్ష ప్రయోజనాలు`,
      kn: `${d.n} ಮುಖಿ ರುದ್ರಾಕ್ಷಿ ಪ್ರಯೋಜನಗಳು`
    };
    const m = {
      en: `${d.n} Mukhi Rudraksha benefits, ruling planet, who can wear it, mantra and proper wearing method.`,
      hi: `${d.n} मुखी रुद्राक्ष के फायदे, स्वामी ग्रह, किसे पहनना चाहिए, मंत्र और धारण करने की सही विधि जानें।`,
      gu: `${d.n} મુખી રુદ્રાક્ષના ફાયદા, સ્વામી ગ્રહ, કોણ પહેરી શકે, મંત્ર અને પહેરવાની સાચી રીત.`,
      ta: `${d.n} முக ருத்ராட்சம் பலன்கள், யார் அணியலாம், அணியும் முறை மற்றும் மந்திரம் அறிக.`,
      te: `${d.n} ముఖ రుద్రాక్ష ప్రయోజనాలు, ఎవరు ధరించవచ్చు, మంత్రం మరియు ధరించే విధానం.`,
      kn: `${d.n} ಮುಖಿ ರುದ್ರಾಕ್ಷಿ ಪ್ರಯೋಜನಗಳು, ಯಾರು ಧರಿಸಬಹುದು, ಮಂತ್ರ ಮತ್ತು ಧರಿಸುವ ವಿಧಾನ.`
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
  } else if (type === 'choghadiya') {
    const t = {
      en: `Choghadiya Today in ${d.city} – ${d.date}`,
      hi: `${d.city} में आज का चौघड़िया – ${d.date}`,
      gu: `${d.city}માં આજના ચોઘડિયા – ${d.date}`,
      ta: `${d.city} இன்றைய சௌகடியா – ${d.date}`,
      te: `${d.city} నేటి చౌఘడియా – ${d.date}`,
      kn: `${d.city} ಇಂದಿನ ಚೌಘಡಿಯಾ – ${d.date}`
    };
    const m = {
      en: `Day and night choghadiya for ${d.city} today: Amrit, Shubh, Labh and Char timings, plus Rog, Kaal and Udveg to avoid.`,
      hi: `${d.city} का आज का दिन व रात का चौघड़िया: अमृत, शुभ, लाभ, चर समय और रोग, काल, उद्वेग से बचने का समय। (aaj ka choghadiya)`,
      gu: `${d.city}ના આજના દિવસ અને રાતના ચોઘડિયા: અમૃત, શુભ, લાભ, ચલ સમય અને રોગ, કાળ, ઉદ્વેગ સમય.`,
      ta: `${d.city} இன்றைய பகல் மற்றும் இரவு சௌகடியா: அமிர்தம், சுபம், லாபம் மற்றும் தவிர்க்க வேண்டிய நேரங்கள்.`,
      te: `${d.city} నేటి పగలు మరియు రాత్రి చౌఘడియా: అమృతం, శుభం, లాభం మరియు వదిలివేయాల్సిన సమయాలు.`,
      kn: `${d.city} ಇಂದಿನ ಹಗಲು ಮತ್ತು ರಾತ್ರಿ ಚೌಘಡಿಯಾ: ಅಮೃತ, ಶುಭ, ಲಾಭ ಮತ್ತು ತಪ್ಪಿಸಬೇಕಾದ ಸಮಯಗಳು.`
    };
    title = t[lang] || t.en;
    desc = m[lang] || m.en;
  } else if (type === 'babyLetter') {
    const isBoy = d.gender === 'boy';
    const top = (d.topNames || []).slice(0, 3).join(', ');
    const gEn = isBoy ? 'Boy' : 'Girl';
    const gHi = isBoy ? 'लड़कों' : 'लड़कियों';
    const gHiR = isBoy ? 'ladko' : 'ladkiyon';
    const t = {
      en: `Baby ${gEn} Names Starting with ${d.letter} – Meanings`,
      hi: `${d.letter} से ${gHi} के नाम – अर्थ सहित`,
      gu: `${d.letter} પરથી ${isBoy ? 'છોકરાઓ' : 'છોકરીઓ'}ના નામ – અર્થ સાથે`,
      ta: `${d.letter} எழுத்தில் ${isBoy ? 'ஆண்' : 'பெண்'} குழந்தைப் பெயர்கள்`,
      te: `${d.letter} అక్షరంతో ${isBoy ? 'అబ్బాయి' : 'అమ్మాయి'} పేర్లు`,
      kn: `${d.letter} ಅಕ್ಷರದ ${isBoy ? 'ಗಂಡು' : 'ಹೆಣ್ಣು'} ಮಗುವಿನ ಹೆಸರುಗಳು`
    };
    const m = {
      en: `${d.count || ''} Hindu baby ${gEn.toLowerCase()} names starting with ${d.letter}${top ? ` like ${top}` : ''} with meanings and matching nakshatra.`,
      hi: `${d.letter} अक्षर से ${d.count || ''} हिंदू ${gHi} के नाम${top ? ` जैसे ${top}` : ''}, अर्थ व नक्षत्र सहित। (${d.letter} se ${gHiR} ke naam)`,
      gu: `${d.letter} અક્ષરથી શરૂ થતા ${d.count || ''} હિન્દુ ${isBoy ? 'છોકરાઓ' : 'છોકરીઓ'}ના નામ${top ? ` જેમ કે ${top}` : ''}, અર્થ અને નક્ષત્ર સાથે.`,
      ta: `${d.letter} எழுத்தில் தொடங்கும் ${d.count || ''} ${isBoy ? 'ஆண்' : 'பெண்'} குழந்தைப் பெயர்கள்${top ? ` (${top})` : ''}, பொருள் மற்றும் நட்சத்திரத்துடன்.`,
      te: `${d.letter} అక్షరంతో మొదలయ్యే ${d.count || ''} ${isBoy ? 'అబ్బాయి' : 'అమ్మాయి'} పేర్లు${top ? ` (${top})` : ''}, అర్థం మరియు నక్షత్రంతో.`,
      kn: `${d.letter} ಅಕ್ಷರದಿಂದ ಆರಂಭವಾಗುವ ${d.count || ''} ${isBoy ? 'ಗಂಡು' : 'ಹೆಣ್ಣು'} ಮಗುವಿನ ಹೆಸರುಗಳು${top ? ` (${top})` : ''}, ಅರ್ಥದೊಂದಿಗೆ.`
    };
    title = t[lang] || t.en;
    desc = m[lang] || m.en;
  } else if (type === 'babyNak') {
    const t = {
      en: `${d.nak} Nakshatra Baby Names – Boy & Girl`,
      hi: `${d.nak} नक्षत्र के बच्चों के नाम – लड़का-लड़की`,
      gu: `${d.nak} નક્ષત્રના બાળકોના નામ – છોકરો-છોકરી`,
      ta: `${d.nak} நட்சத்திர குழந்தைப் பெயர்கள்`,
      te: `${d.nak} నక్షత్రం పిల్లల పేర్లు`,
      kn: `${d.nak} ನಕ್ಷತ್ರದ ಮಕ್ಕಳ ಹೆಸರುಗಳು`
    };
    const m = {
      en: `Baby names for ${d.nak} nakshatra starting with ${d.syllables || ''}: boy and girl names with meanings, by pada.`,
      hi: `${d.nak} नक्षत्र के अक्षर ${d.syllables || ''} से लड़के-लड़कियों के नाम, अर्थ व पाद के अनुसार।`,
      gu: `${d.nak} નક્ષત્રના અક્ષર ${d.syllables || ''} થી શરૂ થતા બાળકોના નામ, અર્થ અને પાદ મુજબ.`,
      ta: `${d.nak} நட்சத்திர எழுத்துகள் ${d.syllables || ''} இல் தொடங்கும் ஆண், பெண் குழந்தைப் பெயர்கள் மற்றும் பொருள்.`,
      te: `${d.nak} నక్షత్ర అక్షరాలు ${d.syllables || ''} తో మొదలయ్యే అబ్బాయి, అమ్మాయి పేర్లు మరియు అర్థం.`,
      kn: `${d.nak} ನಕ್ಷತ್ರದ ಅಕ್ಷರಗಳು ${d.syllables || ''} ನಿಂದ ಆರಂಭವಾಗುವ ಮಕ್ಕಳ ಹೆಸರುಗಳು ಮತ್ತು ಅರ್ಥ.`
    };
    title = t[lang] || t.en;
    desc = m[lang] || m.en;
  } else if (type === 'festival') {
    const t = {
      en: `${d.name} ${d.year} Date – ${d.date}`,
      hi: `${d.name} ${d.year} कब है? तारीख ${d.date}`,
      gu: `${d.name} ${d.year} ક્યારે છે? તારીખ ${d.date}`,
      ta: `${d.name} ${d.year} தேதி – ${d.date}`,
      te: `${d.name} ${d.year} తేదీ – ${d.date}`,
      kn: `${d.name} ${d.year} ದಿನಾಂಕ – ${d.date}`
    };
    const m = {
      en: `${d.name} ${d.year} falls on ${d.weekday ? d.weekday + ', ' : ''}${d.date}. Check tithi timing, puja muhurat, rituals and significance.`,
      hi: `${d.name} ${d.year} ${d.date}${d.weekday ? ' (' + d.weekday + ')' : ''} को है। तिथि का समय, पूजा मुहूर्त, विधि और महत्व जानें।`,
      gu: `${d.name} ${d.year} ${d.date}${d.weekday ? ' (' + d.weekday + ')' : ''} ના રોજ છે. તિથિ, પૂજા મુહૂર્ત અને મહત્વ જાણો.`,
      ta: `${d.name} ${d.year} ${d.date} அன்று வருகிறது. திதி நேரம், பூஜை முகூர்த்தம் மற்றும் முக்கியத்துவம் அறிக.`,
      te: `${d.name} ${d.year} ${d.date} న వస్తుంది. తిథి సమయం, పూజా ముహూర్తం మరియు విశిష్టత తెలుసుకోండి.`,
      kn: `${d.name} ${d.year} ${d.date} ರಂದು ಬರುತ್ತದೆ. ತಿಥಿ ಸಮಯ, ಪೂಜಾ ಮುಹೂರ್ತ ಮತ್ತು ಮಹತ್ವ ತಿಳಿಯಿರಿ.`
    };
    title = t[lang] || t.en;
    desc = m[lang] || m.en;
  } else if (type === 'numCompat') {
    const t = {
      en: `Mulank ${d.a} and ${d.b} Compatibility`,
      hi: `मूलांक ${d.a} और ${d.b} की जोड़ी कैसी रहेगी?`,
      gu: `મૂળાંક ${d.a} અને ${d.b} ની જોડી કેવી રહેશે?`,
      ta: `மூல எண் ${d.a} மற்றும் ${d.b} பொருத்தம்`,
      te: `మూల సంఖ్య ${d.a} మరియు ${d.b} పొంతన`,
      kn: `ಮೂಲಾಂಕ ${d.a} ಮತ್ತು ${d.b} ಹೊಂದಾಣಿಕೆ`
    };
    const m = {
      en: `Numerology compatibility between number ${d.a} and ${d.b}: love, marriage, career match score and tips.`,
      hi: `मूलांक ${d.a} और ${d.b} की जोड़ी: प्रेम, विवाह, करियर में तालमेल और उपाय। (mulank ${d.a} aur ${d.b} ki jodi)`,
      gu: `મૂળાંક ${d.a} અને ${d.b} ની સુસંગતતા: પ્રેમ, લગ્ન, કારકિર્દીમાં તાલમેલ અને ઉપાય.`,
      ta: `எண் ${d.a} மற்றும் ${d.b} பொருத்தம்: காதல், திருமணம் மற்றும் தொழில் இணக்கம்.`,
      te: `సంఖ్య ${d.a} మరియు ${d.b} పొంతన: ప్రేమ, వివాహం మరియు వృత్తి అనుకూలత.`,
      kn: `ಸಂಖ್ಯೆ ${d.a} ಮತ್ತು ${d.b} ಹೊಂದಾಣಿಕೆ: ಪ್ರೇಮ, ವಿವಾಹ ಮತ್ತು ವೃತ್ತಿ ಸಾಮರಸ್ಯ.`
    };
    title = t[lang] || t.en;
    desc = m[lang] || m.en;
  } else if (type === 'rudraksha') {
    const t = {
      en: `${d.n} Mukhi Rudraksha Benefits & How to Wear`,
      hi: `${d.n} मुखी रुद्राक्ष के फायदे व धारण विधि`,
      gu: `${d.n} મુખી રુદ્રાક્ષના ફાયદા અને પહેરવાની રીત`,
      ta: `${d.n} முக ருத்ராட்சம் பலன்கள், யார் அணியலாம்`,
      te: `${d.n} ముఖ రుద్రాక్ష ప్రయోజనాలు`,
      kn: `${d.n} ಮುಖಿ ರುದ್ರಾಕ್ಷಿ ಪ್ರಯೋಜನಗಳು`
    };
    const m = {
      en: `${d.n} Mukhi Rudraksha benefits, ruling planet, who can wear it, mantra and proper wearing method.`,
      hi: `${d.n} मुखी रुद्राक्ष के फायदे, स्वामी ग्रह, किसे पहनना चाहिए, मंत्र और धारण करने की सही विधि जानें।`,
      gu: `${d.n} મુખી રુદ્રાક્ષના ફાયદા, સ્વામી ગ્રહ, કોણ પહેરી શકે, મંત્ર અને પહેરવાની સાચી રીત.`,
      ta: `${d.n} முக ருத்ராட்சம் பலன்கள், யார் அணியலாம், அணியும் முறை மற்றும் மந்திரம் அறிக.`,
      te: `${d.n} ముఖ రుద్రాక్ష ప్రయోజనాలు, ఎవరు ధరించవచ్చు, మంత్రం మరియు ధరించే విధానం.`,
      kn: `${d.n} ಮುಖಿ ರುದ್ರಾಕ್ಷಿ ಪ್ರಯೋಜನಗಳು, ಯಾರು ಧರಿಸಬಹುದು, ಮಂತ್ರ ಮತ್ತು ಧರಿಸುವ ವಿಧಾನ.`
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
  } else if (type === 'choghadiya') {
    const t = {
      en: `Choghadiya Today in ${d.city} – ${d.date}`,
      hi: `${d.city} में आज का चौघड़िया – ${d.date}`,
      gu: `${d.city}માં આજના ચોઘડિયા – ${d.date}`,
      ta: `${d.city} இன்றைய சௌகடியா – ${d.date}`,
      te: `${d.city} నేటి చౌఘడియా – ${d.date}`,
      kn: `${d.city} ಇಂದಿನ ಚೌಘಡಿಯಾ – ${d.date}`
    };
    const m = {
      en: `Day and night choghadiya for ${d.city} today: Amrit, Shubh, Labh and Char timings, plus Rog, Kaal and Udveg to avoid.`,
      hi: `${d.city} का आज का दिन व रात का चौघड़िया: अमृत, शुभ, लाभ, चर समय और रोग, काल, उद्वेग से बचने का समय। (aaj ka choghadiya)`,
      gu: `${d.city}ના આજના દિવસ અને રાતના ચોઘડિયા: અમૃત, શુભ, લાભ, ચલ સમય અને રોગ, કાળ, ઉદ્વેગ સમય.`,
      ta: `${d.city} இன்றைய பகல் மற்றும் இரவு சௌகடியா: அமிர்தம், சுபம், லாபம் மற்றும் தவிர்க்க வேண்டிய நேரங்கள்.`,
      te: `${d.city} నేటి పగలు మరియు రాత్రి చౌఘడియా: అమృతం, శుభం, లాభం మరియు వదిలివేయాల్సిన సమయాలు.`,
      kn: `${d.city} ಇಂದಿನ ಹಗಲು ಮತ್ತು ರಾತ್ರಿ ಚೌಘಡಿಯಾ: ಅಮೃತ, ಶುಭ, ಲಾಭ ಮತ್ತು ತಪ್ಪಿಸಬೇಕಾದ ಸಮಯಗಳು.`
    };
    title = t[lang] || t.en;
    desc = m[lang] || m.en;
  } else if (type === 'babyLetter') {
    const isBoy = d.gender === 'boy';
    const top = (d.topNames || []).slice(0, 3).join(', ');
    const gEn = isBoy ? 'Boy' : 'Girl';
    const gHi = isBoy ? 'लड़कों' : 'लड़कियों';
    const gHiR = isBoy ? 'ladko' : 'ladkiyon';
    const t = {
      en: `Baby ${gEn} Names Starting with ${d.letter} – Meanings`,
      hi: `${d.letter} से ${gHi} के नाम – अर्थ सहित`,
      gu: `${d.letter} પરથી ${isBoy ? 'છોકરાઓ' : 'છોકરીઓ'}ના નામ – અર્થ સાથે`,
      ta: `${d.letter} எழுத்தில் ${isBoy ? 'ஆண்' : 'பெண்'} குழந்தைப் பெயர்கள்`,
      te: `${d.letter} అక్షరంతో ${isBoy ? 'అబ్బాయి' : 'అమ్మాయి'} పేర్లు`,
      kn: `${d.letter} ಅಕ್ಷರದ ${isBoy ? 'ಗಂಡು' : 'ಹೆಣ್ಣು'} ಮಗುವಿನ ಹೆಸರುಗಳು`
    };
    const m = {
      en: `${d.count || ''} Hindu baby ${gEn.toLowerCase()} names starting with ${d.letter}${top ? ` like ${top}` : ''} with meanings and matching nakshatra.`,
      hi: `${d.letter} अक्षर से ${d.count || ''} हिंदू ${gHi} के नाम${top ? ` जैसे ${top}` : ''}, अर्थ व नक्षत्र सहित। (${d.letter} se ${gHiR} ke naam)`,
      gu: `${d.letter} અક્ષરથી શરૂ થતા ${d.count || ''} હિન્દુ ${isBoy ? 'છોકરાઓ' : 'છોકરીઓ'}ના નામ${top ? ` જેમ કે ${top}` : ''}, અર્થ અને નક્ષત્ર સાથે.`,
      ta: `${d.letter} எழுத்தில் தொடங்கும் ${d.count || ''} ${isBoy ? 'ஆண்' : 'பெண்'} குழந்தைப் பெயர்கள்${top ? ` (${top})` : ''}, பொருள் மற்றும் நட்சத்திரத்துடன்.`,
      te: `${d.letter} అక్షరంతో మొదలయ్యే ${d.count || ''} ${isBoy ? 'అబ్బాయి' : 'అమ్మాయి'} పేర్లు${top ? ` (${top})` : ''}, అర్థం మరియు నక్షత్రంతో.`,
      kn: `${d.letter} ಅಕ್ಷರದಿಂದ ಆರಂಭವಾಗುವ ${d.count || ''} ${isBoy ? 'ಗಂಡು' : 'ಹೆಣ್ಣು'} ಮಗುವಿನ ಹೆಸರುಗಳು${top ? ` (${top})` : ''}, ಅರ್ಥದೊಂದಿಗೆ.`
    };
    title = t[lang] || t.en;
    desc = m[lang] || m.en;
  } else if (type === 'babyNak') {
    const t = {
      en: `${d.nak} Nakshatra Baby Names – Boy & Girl`,
      hi: `${d.nak} नक्षत्र के बच्चों के नाम – लड़का-लड़की`,
      gu: `${d.nak} નક્ષત્રના બાળકોના નામ – છોકરો-છોકરી`,
      ta: `${d.nak} நட்சத்திர குழந்தைப் பெயர்கள்`,
      te: `${d.nak} నక్షత్రం పిల్లల పేర్లు`,
      kn: `${d.nak} ನಕ್ಷತ್ರದ ಮಕ್ಕಳ ಹೆಸರುಗಳು`
    };
    const m = {
      en: `Baby names for ${d.nak} nakshatra starting with ${d.syllables || ''}: boy and girl names with meanings, by pada.`,
      hi: `${d.nak} नक्षत्र के अक्षर ${d.syllables || ''} से लड़के-लड़कियों के नाम, अर्थ व पाद के अनुसार।`,
      gu: `${d.nak} નક્ષત્રના અક્ષર ${d.syllables || ''} થી શરૂ થતા બાળકોના નામ, અર્થ અને પાદ મુજબ.`,
      ta: `${d.nak} நட்சத்திர எழுத்துகள் ${d.syllables || ''} இல் தொடங்கும் ஆண், பெண் குழந்தைப் பெயர்கள் மற்றும் பொருள்.`,
      te: `${d.nak} నక్షత్ర అక్షరాలు ${d.syllables || ''} తో మొదలయ్యే అబ్బాయి, అమ్మాయి పేర్లు మరియు అర్థం.`,
      kn: `${d.nak} ನಕ್ಷತ್ರದ ಅಕ್ಷರಗಳು ${d.syllables || ''} ನಿಂದ ಆರಂಭವಾಗುವ ಮಕ್ಕಳ ಹೆಸರುಗಳು ಮತ್ತು ಅರ್ಥ.`
    };
    title = t[lang] || t.en;
    desc = m[lang] || m.en;
  } else if (type === 'festival') {
    const t = {
      en: `${d.name} ${d.year} Date – ${d.date}`,
      hi: `${d.name} ${d.year} कब है? तारीख ${d.date}`,
      gu: `${d.name} ${d.year} ક્યારે છે? તારીખ ${d.date}`,
      ta: `${d.name} ${d.year} தேதி – ${d.date}`,
      te: `${d.name} ${d.year} తేదీ – ${d.date}`,
      kn: `${d.name} ${d.year} ದಿನಾಂಕ – ${d.date}`
    };
    const m = {
      en: `${d.name} ${d.year} falls on ${d.weekday ? d.weekday + ', ' : ''}${d.date}. Check tithi timing, puja muhurat, rituals and significance.`,
      hi: `${d.name} ${d.year} ${d.date}${d.weekday ? ' (' + d.weekday + ')' : ''} को है। तिथि का समय, पूजा मुहूर्त, विधि और महत्व जानें।`,
      gu: `${d.name} ${d.year} ${d.date}${d.weekday ? ' (' + d.weekday + ')' : ''} ના રોજ છે. તિથિ, પૂજા મુહૂર્ત અને મહત્વ જાણો.`,
      ta: `${d.name} ${d.year} ${d.date} அன்று வருகிறது. திதி நேரம், பூஜை முகூர்த்தம் மற்றும் முக்கியத்துவம் அறிக.`,
      te: `${d.name} ${d.year} ${d.date} న వస్తుంది. తిథి సమయం, పూజా ముహూర్తం మరియు విశిష్టత తెలుసుకోండి.`,
      kn: `${d.name} ${d.year} ${d.date} ರಂದು ಬರುತ್ತದೆ. ತಿಥಿ ಸಮಯ, ಪೂಜಾ ಮುಹೂರ್ತ ಮತ್ತು ಮಹತ್ವ ತಿಳಿಯಿರಿ.`
    };
    title = t[lang] || t.en;
    desc = m[lang] || m.en;
  } else if (type === 'numCompat') {
    const t = {
      en: `Mulank ${d.a} and ${d.b} Compatibility`,
      hi: `मूलांक ${d.a} और ${d.b} की जोड़ी कैसी रहेगी?`,
      gu: `મૂળાંક ${d.a} અને ${d.b} ની જોડી કેવી રહેશે?`,
      ta: `மூல எண் ${d.a} மற்றும் ${d.b} பொருத்தம்`,
      te: `మూల సంఖ్య ${d.a} మరియు ${d.b} పొంతన`,
      kn: `ಮೂಲಾಂಕ ${d.a} ಮತ್ತು ${d.b} ಹೊಂದಾಣಿಕೆ`
    };
    const m = {
      en: `Numerology compatibility between number ${d.a} and ${d.b}: love, marriage, career match score and tips.`,
      hi: `मूलांक ${d.a} और ${d.b} की जोड़ी: प्रेम, विवाह, करियर में तालमेल और उपाय। (mulank ${d.a} aur ${d.b} ki jodi)`,
      gu: `મૂળાંક ${d.a} અને ${d.b} ની સુસંગતતા: પ્રેમ, લગ્ન, કારકિર્દીમાં તાલમેલ અને ઉપાય.`,
      ta: `எண் ${d.a} மற்றும் ${d.b} பொருத்தம்: காதல், திருமணம் மற்றும் தொழில் இணக்கம்.`,
      te: `సంఖ్య ${d.a} మరియు ${d.b} పొంతన: ప్రేమ, వివాహం మరియు వృత్తి అనుకూలత.`,
      kn: `ಸಂಖ್ಯೆ ${d.a} ಮತ್ತು ${d.b} ಹೊಂದಾಣಿಕೆ: ಪ್ರೇಮ, ವಿವಾಹ ಮತ್ತು ವೃತ್ತಿ ಸಾಮರಸ್ಯ.`
    };
    title = t[lang] || t.en;
    desc = m[lang] || m.en;
  } else if (type === 'rudraksha') {
    const t = {
      en: `${d.n} Mukhi Rudraksha Benefits & How to Wear`,
      hi: `${d.n} मुखी रुद्राक्ष के फायदे व धारण विधि`,
      gu: `${d.n} મુખી રુદ્રાક્ષના ફાયદા અને પહેરવાની રીત`,
      ta: `${d.n} முக ருத்ராட்சம் பலன்கள், யார் அணியலாம்`,
      te: `${d.n} ముఖ రుద్రాక్ష ప్రయోజనాలు`,
      kn: `${d.n} ಮುಖಿ ರುದ್ರಾಕ್ಷಿ ಪ್ರಯೋಜನಗಳು`
    };
    const m = {
      en: `${d.n} Mukhi Rudraksha benefits, ruling planet, who can wear it, mantra and proper wearing method.`,
      hi: `${d.n} मुखी रुद्राक्ष के फायदे, स्वामी ग्रह, किसे पहनना चाहिए, मंत्र और धारण करने की सही विधि जानें।`,
      gu: `${d.n} મુખી રુદ્રાક્ષના ફાયદા, સ્વામી ગ્રહ, કોણ પહેરી શકે, મંત્ર અને પહેરવાની સાચી રીત.`,
      ta: `${d.n} முக ருத்ராட்சம் பலன்கள், யார் அணியலாம், அணியும் முறை மற்றும் மந்திரம் அறிக.`,
      te: `${d.n} ముఖ రుద్రాక్ష ప్రయోజనాలు, ఎవరు ధరించవచ్చు, మంత్రం మరియు ధరించే విధానం.`,
      kn: `${d.n} ಮುಖಿ ರುದ್ರಾಕ್ಷಿ ಪ್ರಯೋಜನಗಳು, ಯಾರು ಧರಿಸಬಹುದು, ಮಂತ್ರ ಮತ್ತು ಧರಿಸುವ ವಿಧಾನ.`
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
  } else if (type === 'choghadiya') {
    const t = {
      en: `Choghadiya Today in ${d.city} – ${d.date}`,
      hi: `${d.city} में आज का चौघड़िया – ${d.date}`,
      gu: `${d.city}માં આજના ચોઘડિયા – ${d.date}`,
      ta: `${d.city} இன்றைய சௌகடியா – ${d.date}`,
      te: `${d.city} నేటి చౌఘడియా – ${d.date}`,
      kn: `${d.city} ಇಂದಿನ ಚೌಘಡಿಯಾ – ${d.date}`
    };
    const m = {
      en: `Day and night choghadiya for ${d.city} today: Amrit, Shubh, Labh and Char timings, plus Rog, Kaal and Udveg to avoid.`,
      hi: `${d.city} का आज का दिन व रात का चौघड़िया: अमृत, शुभ, लाभ, चर समय और रोग, काल, उद्वेग से बचने का समय। (aaj ka choghadiya)`,
      gu: `${d.city}ના આજના દિવસ અને રાતના ચોઘડિયા: અમૃત, શુભ, લાભ, ચલ સમય અને રોગ, કાળ, ઉદ્વેગ સમય.`,
      ta: `${d.city} இன்றைய பகல் மற்றும் இரவு சௌகடியா: அமிர்தம், சுபம், லாபம் மற்றும் தவிர்க்க வேண்டிய நேரங்கள்.`,
      te: `${d.city} నేటి పగలు మరియు రాత్రి చౌఘడియా: అమృతం, శుభం, లాభం మరియు వదిలివేయాల్సిన సమయాలు.`,
      kn: `${d.city} ಇಂದಿನ ಹಗಲು ಮತ್ತು ರಾತ್ರಿ ಚೌಘಡಿಯಾ: ಅಮೃತ, ಶುಭ, ಲಾಭ ಮತ್ತು ತಪ್ಪಿಸಬೇಕಾದ ಸಮಯಗಳು.`
    };
    title = t[lang] || t.en;
    desc = m[lang] || m.en;
  } else if (type === 'babyLetter') {
    const isBoy = d.gender === 'boy';
    const top = (d.topNames || []).slice(0, 3).join(', ');
    const gEn = isBoy ? 'Boy' : 'Girl';
    const gHi = isBoy ? 'लड़कों' : 'लड़कियों';
    const gHiR = isBoy ? 'ladko' : 'ladkiyon';
    const t = {
      en: `Baby ${gEn} Names Starting with ${d.letter} – Meanings`,
      hi: `${d.letter} से ${gHi} के नाम – अर्थ सहित`,
      gu: `${d.letter} પરથી ${isBoy ? 'છોકરાઓ' : 'છોકરીઓ'}ના નામ – અર્થ સાથે`,
      ta: `${d.letter} எழுத்தில் ${isBoy ? 'ஆண்' : 'பெண்'} குழந்தைப் பெயர்கள்`,
      te: `${d.letter} అక్షరంతో ${isBoy ? 'అబ్బాయి' : 'అమ్మాయి'} పేర్లు`,
      kn: `${d.letter} ಅಕ್ಷರದ ${isBoy ? 'ಗಂಡು' : 'ಹೆಣ್ಣು'} ಮಗುವಿನ ಹೆಸರುಗಳು`
    };
    const m = {
      en: `${d.count || ''} Hindu baby ${gEn.toLowerCase()} names starting with ${d.letter}${top ? ` like ${top}` : ''} with meanings and matching nakshatra.`,
      hi: `${d.letter} अक्षर से ${d.count || ''} हिंदू ${gHi} के नाम${top ? ` जैसे ${top}` : ''}, अर्थ व नक्षत्र सहित। (${d.letter} se ${gHiR} ke naam)`,
      gu: `${d.letter} અક્ષરથી શરૂ થતા ${d.count || ''} હિન્દુ ${isBoy ? 'છોકરાઓ' : 'છોકરીઓ'}ના નામ${top ? ` જેમ કે ${top}` : ''}, અર્થ અને નક્ષત્ર સાથે.`,
      ta: `${d.letter} எழுத்தில் தொடங்கும் ${d.count || ''} ${isBoy ? 'ஆண்' : 'பெண்'} குழந்தைப் பெயர்கள்${top ? ` (${top})` : ''}, பொருள் மற்றும் நட்சத்திரத்துடன்.`,
      te: `${d.letter} అక్షరంతో మొదలయ్యే ${d.count || ''} ${isBoy ? 'అబ్బాయి' : 'అమ్మాయి'} పేర్లు${top ? ` (${top})` : ''}, అర్థం మరియు నక్షత్రంతో.`,
      kn: `${d.letter} ಅಕ್ಷರದಿಂದ ಆರಂಭವಾಗುವ ${d.count || ''} ${isBoy ? 'ಗಂಡು' : 'ಹೆಣ್ಣು'} ಮಗುವಿನ ಹೆಸರುಗಳು${top ? ` (${top})` : ''}, ಅರ್ಥದೊಂದಿಗೆ.`
    };
    title = t[lang] || t.en;
    desc = m[lang] || m.en;
  } else if (type === 'babyNak') {
    const t = {
      en: `${d.nak} Nakshatra Baby Names – Boy & Girl`,
      hi: `${d.nak} नक्षत्र के बच्चों के नाम – लड़का-लड़की`,
      gu: `${d.nak} નક્ષત્રના બાળકોના નામ – છોકરો-છોકરી`,
      ta: `${d.nak} நட்சத்திர குழந்தைப் பெயர்கள்`,
      te: `${d.nak} నక్షత్రం పిల్లల పేర్లు`,
      kn: `${d.nak} ನಕ್ಷತ್ರದ ಮಕ್ಕಳ ಹೆಸರುಗಳು`
    };
    const m = {
      en: `Baby names for ${d.nak} nakshatra starting with ${d.syllables || ''}: boy and girl names with meanings, by pada.`,
      hi: `${d.nak} नक्षत्र के अक्षर ${d.syllables || ''} से लड़के-लड़कियों के नाम, अर्थ व पाद के अनुसार।`,
      gu: `${d.nak} નક્ષત્રના અક્ષર ${d.syllables || ''} થી શરૂ થતા બાળકોના નામ, અર્થ અને પાદ મુજબ.`,
      ta: `${d.nak} நட்சத்திர எழுத்துகள் ${d.syllables || ''} இல் தொடங்கும் ஆண், பெண் குழந்தைப் பெயர்கள் மற்றும் பொருள்.`,
      te: `${d.nak} నక్షత్ర అక్షరాలు ${d.syllables || ''} తో మొదలయ్యే అబ్బాయి, అమ్మాయి పేర్లు మరియు అర్థం.`,
      kn: `${d.nak} ನಕ್ಷತ್ರದ ಅಕ್ಷರಗಳು ${d.syllables || ''} ನಿಂದ ಆರಂಭವಾಗುವ ಮಕ್ಕಳ ಹೆಸರುಗಳು ಮತ್ತು ಅರ್ಥ.`
    };
    title = t[lang] || t.en;
    desc = m[lang] || m.en;
  } else if (type === 'festival') {
    const t = {
      en: `${d.name} ${d.year} Date – ${d.date}`,
      hi: `${d.name} ${d.year} कब है? तारीख ${d.date}`,
      gu: `${d.name} ${d.year} ક્યારે છે? તારીખ ${d.date}`,
      ta: `${d.name} ${d.year} தேதி – ${d.date}`,
      te: `${d.name} ${d.year} తేదీ – ${d.date}`,
      kn: `${d.name} ${d.year} ದಿನಾಂಕ – ${d.date}`
    };
    const m = {
      en: `${d.name} ${d.year} falls on ${d.weekday ? d.weekday + ', ' : ''}${d.date}. Check tithi timing, puja muhurat, rituals and significance.`,
      hi: `${d.name} ${d.year} ${d.date}${d.weekday ? ' (' + d.weekday + ')' : ''} को है। तिथि का समय, पूजा मुहूर्त, विधि और महत्व जानें।`,
      gu: `${d.name} ${d.year} ${d.date}${d.weekday ? ' (' + d.weekday + ')' : ''} ના રોજ છે. તિથિ, પૂજા મુહૂર્ત અને મહત્વ જાણો.`,
      ta: `${d.name} ${d.year} ${d.date} அன்று வருகிறது. திதி நேரம், பூஜை முகூர்த்தம் மற்றும் முக்கியத்துவம் அறிக.`,
      te: `${d.name} ${d.year} ${d.date} న వస్తుంది. తిథి సమయం, పూజా ముహూర్తం మరియు విశిష్టత తెలుసుకోండి.`,
      kn: `${d.name} ${d.year} ${d.date} ರಂದು ಬರುತ್ತದೆ. ತಿಥಿ ಸಮಯ, ಪೂಜಾ ಮುಹೂರ್ತ ಮತ್ತು ಮಹತ್ವ ತಿಳಿಯಿರಿ.`
    };
    title = t[lang] || t.en;
    desc = m[lang] || m.en;
  } else if (type === 'numCompat') {
    const t = {
      en: `Mulank ${d.a} and ${d.b} Compatibility`,
      hi: `मूलांक ${d.a} और ${d.b} की जोड़ी कैसी रहेगी?`,
      gu: `મૂળાંક ${d.a} અને ${d.b} ની જોડી કેવી રહેશે?`,
      ta: `மூல எண் ${d.a} மற்றும் ${d.b} பொருத்தம்`,
      te: `మూల సంఖ్య ${d.a} మరియు ${d.b} పొంతన`,
      kn: `ಮೂಲಾಂಕ ${d.a} ಮತ್ತು ${d.b} ಹೊಂದಾಣಿಕೆ`
    };
    const m = {
      en: `Numerology compatibility between number ${d.a} and ${d.b}: love, marriage, career match score and tips.`,
      hi: `मूलांक ${d.a} और ${d.b} की जोड़ी: प्रेम, विवाह, करियर में तालमेल और उपाय। (mulank ${d.a} aur ${d.b} ki jodi)`,
      gu: `મૂળાંક ${d.a} અને ${d.b} ની સુસંગતતા: પ્રેમ, લગ્ન, કારકિર્દીમાં તાલમેલ અને ઉપાય.`,
      ta: `எண் ${d.a} மற்றும் ${d.b} பொருத்தம்: காதல், திருமணம் மற்றும் தொழில் இணக்கம்.`,
      te: `సంఖ్య ${d.a} మరియు ${d.b} పొంతన: ప్రేమ, వివాహం మరియు వృత్తి అనుకూలత.`,
      kn: `ಸಂಖ್ಯೆ ${d.a} ಮತ್ತು ${d.b} ಹೊಂದಾಣಿಕೆ: ಪ್ರೇಮ, ವಿವಾಹ ಮತ್ತು ವೃತ್ತಿ ಸಾಮರಸ್ಯ.`
    };
    title = t[lang] || t.en;
    desc = m[lang] || m.en;
  } else if (type === 'rudraksha') {
    const t = {
      en: `${d.n} Mukhi Rudraksha Benefits & How to Wear`,
      hi: `${d.n} मुखी रुद्राक्ष के फायदे व धारण विधि`,
      gu: `${d.n} મુખી રુદ્રાક્ષના ફાયદા અને પહેરવાની રીત`,
      ta: `${d.n} முக ருத்ராட்சம் பலன்கள், யார் அணியலாம்`,
      te: `${d.n} ముఖ రుద్రాక్ష ప్రయోజనాలు`,
      kn: `${d.n} ಮುಖಿ ರುದ್ರಾಕ್ಷಿ ಪ್ರಯೋಜನಗಳು`
    };
    const m = {
      en: `${d.n} Mukhi Rudraksha benefits, ruling planet, who can wear it, mantra and proper wearing method.`,
      hi: `${d.n} मुखी रुद्राक्ष के फायदे, स्वामी ग्रह, किसे पहनना चाहिए, मंत्र और धारण करने की सही विधि जानें।`,
      gu: `${d.n} મુખી રુદ્રાક્ષના ફાયદા, સ્વામી ગ્રહ, કોણ પહેરી શકે, મંત્ર અને પહેરવાની સાચી રીત.`,
      ta: `${d.n} முக ருத்ராட்சம் பலன்கள், யார் அணியலாம், அணியும் முறை மற்றும் மந்திரம் அறிக.`,
      te: `${d.n} ముఖ రుద్రాక్ష ప్రయోజనాలు, ఎవరు ధరించవచ్చు, మంత్రం మరియు ధరించే విధానం.`,
      kn: `${d.n} ಮುಖಿ ರುದ್ರಾಕ್ಷಿ ಪ್ರಯೋಜನಗಳು, ಯಾರು ಧರಿಸಬಹುದು, ಮಂತ್ರ ಮತ್ತು ಧರಿಸುವ ವಿಧಾನ.`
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
  } else if (type === 'choghadiya') {
    const t = {
      en: `Choghadiya Today in ${d.city} – ${d.date}`,
      hi: `${d.city} में आज का चौघड़िया – ${d.date}`,
      gu: `${d.city}માં આજના ચોઘડિયા – ${d.date}`,
      ta: `${d.city} இன்றைய சௌகடியா – ${d.date}`,
      te: `${d.city} నేటి చౌఘడియా – ${d.date}`,
      kn: `${d.city} ಇಂದಿನ ಚೌಘಡಿಯಾ – ${d.date}`
    };
    const m = {
      en: `Day and night choghadiya for ${d.city} today: Amrit, Shubh, Labh and Char timings, plus Rog, Kaal and Udveg to avoid.`,
      hi: `${d.city} का आज का दिन व रात का चौघड़िया: अमृत, शुभ, लाभ, चर समय और रोग, काल, उद्वेग से बचने का समय। (aaj ka choghadiya)`,
      gu: `${d.city}ના આજના દિવસ અને રાતના ચોઘડિયા: અમૃત, શુભ, લાભ, ચલ સમય અને રોગ, કાળ, ઉદ્વેગ સમય.`,
      ta: `${d.city} இன்றைய பகல் மற்றும் இரவு சௌகடியா: அமிர்தம், சுபம், லாபம் மற்றும் தவிர்க்க வேண்டிய நேரங்கள்.`,
      te: `${d.city} నేటి పగలు మరియు రాత్రి చౌఘడియా: అమృతం, శుభం, లాభం మరియు వదిలివేయాల్సిన సమయాలు.`,
      kn: `${d.city} ಇಂದಿನ ಹಗಲು ಮತ್ತು ರಾತ್ರಿ ಚೌಘಡಿಯಾ: ಅಮೃತ, ಶುಭ, ಲಾಭ ಮತ್ತು ತಪ್ಪಿಸಬೇಕಾದ ಸಮಯಗಳು.`
    };
    title = t[lang] || t.en;
    desc = m[lang] || m.en;
  } else if (type === 'babyLetter') {
    const isBoy = d.gender === 'boy';
    const top = (d.topNames || []).slice(0, 3).join(', ');
    const gEn = isBoy ? 'Boy' : 'Girl';
    const gHi = isBoy ? 'लड़कों' : 'लड़कियों';
    const gHiR = isBoy ? 'ladko' : 'ladkiyon';
    const t = {
      en: `Baby ${gEn} Names Starting with ${d.letter} – Meanings`,
      hi: `${d.letter} से ${gHi} के नाम – अर्थ सहित`,
      gu: `${d.letter} પરથી ${isBoy ? 'છોકરાઓ' : 'છોકરીઓ'}ના નામ – અર્થ સાથે`,
      ta: `${d.letter} எழுத்தில் ${isBoy ? 'ஆண்' : 'பெண்'} குழந்தைப் பெயர்கள்`,
      te: `${d.letter} అక్షరంతో ${isBoy ? 'అబ్బాయి' : 'అమ్మాయి'} పేర్లు`,
      kn: `${d.letter} ಅಕ್ಷರದ ${isBoy ? 'ಗಂಡು' : 'ಹೆಣ್ಣು'} ಮಗುವಿನ ಹೆಸರುಗಳು`
    };
    const m = {
      en: `${d.count || ''} Hindu baby ${gEn.toLowerCase()} names starting with ${d.letter}${top ? ` like ${top}` : ''} with meanings and matching nakshatra.`,
      hi: `${d.letter} अक्षर से ${d.count || ''} हिंदू ${gHi} के नाम${top ? ` जैसे ${top}` : ''}, अर्थ व नक्षत्र सहित। (${d.letter} se ${gHiR} ke naam)`,
      gu: `${d.letter} અક્ષરથી શરૂ થતા ${d.count || ''} હિન્દુ ${isBoy ? 'છોકરાઓ' : 'છોકરીઓ'}ના નામ${top ? ` જેમ કે ${top}` : ''}, અર્થ અને નક્ષત્ર સાથે.`,
      ta: `${d.letter} எழுத்தில் தொடங்கும் ${d.count || ''} ${isBoy ? 'ஆண்' : 'பெண்'} குழந்தைப் பெயர்கள்${top ? ` (${top})` : ''}, பொருள் மற்றும் நட்சத்திரத்துடன்.`,
      te: `${d.letter} అక్షరంతో మొదలయ్యే ${d.count || ''} ${isBoy ? 'అబ్బాయి' : 'అమ్మాయి'} పేర్లు${top ? ` (${top})` : ''}, అర్థం మరియు నక్షత్రంతో.`,
      kn: `${d.letter} ಅಕ್ಷರದಿಂದ ಆರಂಭವಾಗುವ ${d.count || ''} ${isBoy ? 'ಗಂಡು' : 'ಹೆಣ್ಣು'} ಮಗುವಿನ ಹೆಸರುಗಳು${top ? ` (${top})` : ''}, ಅರ್ಥದೊಂದಿಗೆ.`
    };
    title = t[lang] || t.en;
    desc = m[lang] || m.en;
  } else if (type === 'babyNak') {
    const t = {
      en: `${d.nak} Nakshatra Baby Names – Boy & Girl`,
      hi: `${d.nak} नक्षत्र के बच्चों के नाम – लड़का-लड़की`,
      gu: `${d.nak} નક્ષત્રના બાળકોના નામ – છોકરો-છોકરી`,
      ta: `${d.nak} நட்சத்திர குழந்தைப் பெயர்கள்`,
      te: `${d.nak} నక్షత్రం పిల్లల పేర్లు`,
      kn: `${d.nak} ನಕ್ಷತ್ರದ ಮಕ್ಕಳ ಹೆಸರುಗಳು`
    };
    const m = {
      en: `Baby names for ${d.nak} nakshatra starting with ${d.syllables || ''}: boy and girl names with meanings, by pada.`,
      hi: `${d.nak} नक्षत्र के अक्षर ${d.syllables || ''} से लड़के-लड़कियों के नाम, अर्थ व पाद के अनुसार।`,
      gu: `${d.nak} નક્ષત્રના અક્ષર ${d.syllables || ''} થી શરૂ થતા બાળકોના નામ, અર્થ અને પાદ મુજબ.`,
      ta: `${d.nak} நட்சத்திர எழுத்துகள் ${d.syllables || ''} இல் தொடங்கும் ஆண், பெண் குழந்தைப் பெயர்கள் மற்றும் பொருள்.`,
      te: `${d.nak} నక్షత్ర అక్షరాలు ${d.syllables || ''} తో మొదలయ్యే అబ్బాయి, అమ్మాయి పేర్లు మరియు అర్థం.`,
      kn: `${d.nak} ನಕ್ಷತ್ರದ ಅಕ್ಷರಗಳು ${d.syllables || ''} ನಿಂದ ಆರಂಭವಾಗುವ ಮಕ್ಕಳ ಹೆಸರುಗಳು ಮತ್ತು ಅರ್ಥ.`
    };
    title = t[lang] || t.en;
    desc = m[lang] || m.en;
  } else if (type === 'festival') {
    const t = {
      en: `${d.name} ${d.year} Date – ${d.date}`,
      hi: `${d.name} ${d.year} कब है? तारीख ${d.date}`,
      gu: `${d.name} ${d.year} ક્યારે છે? તારીખ ${d.date}`,
      ta: `${d.name} ${d.year} தேதி – ${d.date}`,
      te: `${d.name} ${d.year} తేదీ – ${d.date}`,
      kn: `${d.name} ${d.year} ದಿನಾಂಕ – ${d.date}`
    };
    const m = {
      en: `${d.name} ${d.year} falls on ${d.weekday ? d.weekday + ', ' : ''}${d.date}. Check tithi timing, puja muhurat, rituals and significance.`,
      hi: `${d.name} ${d.year} ${d.date}${d.weekday ? ' (' + d.weekday + ')' : ''} को है। तिथि का समय, पूजा मुहूर्त, विधि और महत्व जानें।`,
      gu: `${d.name} ${d.year} ${d.date}${d.weekday ? ' (' + d.weekday + ')' : ''} ના રોજ છે. તિથિ, પૂજા મુહૂર્ત અને મહત્વ જાણો.`,
      ta: `${d.name} ${d.year} ${d.date} அன்று வருகிறது. திதி நேரம், பூஜை முகூர்த்தம் மற்றும் முக்கியத்துவம் அறிக.`,
      te: `${d.name} ${d.year} ${d.date} న వస్తుంది. తిథి సమయం, పూజా ముహూర్తం మరియు విశిష్టత తెలుసుకోండి.`,
      kn: `${d.name} ${d.year} ${d.date} ರಂದು ಬರುತ್ತದೆ. ತಿಥಿ ಸಮಯ, ಪೂಜಾ ಮುಹೂರ್ತ ಮತ್ತು ಮಹತ್ವ ತಿಳಿಯಿರಿ.`
    };
    title = t[lang] || t.en;
    desc = m[lang] || m.en;
  } else if (type === 'numCompat') {
    const t = {
      en: `Mulank ${d.a} and ${d.b} Compatibility`,
      hi: `मूलांक ${d.a} और ${d.b} की जोड़ी कैसी रहेगी?`,
      gu: `મૂળાંક ${d.a} અને ${d.b} ની જોડી કેવી રહેશે?`,
      ta: `மூல எண் ${d.a} மற்றும் ${d.b} பொருத்தம்`,
      te: `మూల సంఖ్య ${d.a} మరియు ${d.b} పొంతన`,
      kn: `ಮೂಲಾಂಕ ${d.a} ಮತ್ತು ${d.b} ಹೊಂದಾಣಿಕೆ`
    };
    const m = {
      en: `Numerology compatibility between number ${d.a} and ${d.b}: love, marriage, career match score and tips.`,
      hi: `मूलांक ${d.a} और ${d.b} की जोड़ी: प्रेम, विवाह, करियर में तालमेल और उपाय। (mulank ${d.a} aur ${d.b} ki jodi)`,
      gu: `મૂળાંક ${d.a} અને ${d.b} ની સુસંગતતા: પ્રેમ, લગ્ન, કારકિર્દીમાં તાલમેલ અને ઉપાય.`,
      ta: `எண் ${d.a} மற்றும் ${d.b} பொருத்தம்: காதல், திருமணம் மற்றும் தொழில் இணக்கம்.`,
      te: `సంఖ్య ${d.a} మరియు ${d.b} పొంతన: ప్రేమ, వివాహం మరియు వృత్తి అనుకూలత.`,
      kn: `ಸಂಖ್ಯೆ ${d.a} ಮತ್ತು ${d.b} ಹೊಂದಾಣಿಕೆ: ಪ್ರೇಮ, ವಿವಾಹ ಮತ್ತು ವೃತ್ತಿ ಸಾಮರಸ್ಯ.`
    };
    title = t[lang] || t.en;
    desc = m[lang] || m.en;
  } else if (type === 'rudraksha') {
    const t = {
      en: `${d.n} Mukhi Rudraksha Benefits & How to Wear`,
      hi: `${d.n} मुखी रुद्राक्ष के फायदे व धारण विधि`,
      gu: `${d.n} મુખી રુદ્રાક્ષના ફાયદા અને પહેરવાની રીત`,
      ta: `${d.n} முக ருத்ராட்சம் பலன்கள், யார் அணியலாம்`,
      te: `${d.n} ముఖ రుద్రాక్ష ప్రయోజనాలు`,
      kn: `${d.n} ಮುಖಿ ರುದ್ರಾಕ್ಷಿ ಪ್ರಯೋಜನಗಳು`
    };
    const m = {
      en: `${d.n} Mukhi Rudraksha benefits, ruling planet, who can wear it, mantra and proper wearing method.`,
      hi: `${d.n} मुखी रुद्राक्ष के फायदे, स्वामी ग्रह, किसे पहनना चाहिए, मंत्र और धारण करने की सही विधि जानें।`,
      gu: `${d.n} મુખી રુદ્રાક્ષના ફાયદા, સ્વામી ગ્રહ, કોણ પહેરી શકે, મંત્ર અને પહેરવાની સાચી રીત.`,
      ta: `${d.n} முக ருத்ராட்சம் பலன்கள், யார் அணியலாம், அணியும் முறை மற்றும் மந்திரம் அறிக.`,
      te: `${d.n} ముఖ రుద్రాక్ష ప్రయోజనాలు, ఎవరు ధరించవచ్చు, మంత్రం మరియు ధరించే విధానం.`,
      kn: `${d.n} ಮುಖಿ ರುದ್ರಾಕ್ಷಿ ಪ್ರಯೋಜನಗಳು, ಯಾರು ಧರಿಸಬಹುದು, ಮಂತ್ರ ಮತ್ತು ಧರಿಸುವ ವಿಧಾನ.`
    };
    title = t[lang] || t.en;
    desc = m[lang] || m.en;
  } else if (type === 'choghadiya') {
    const t = {
      en: `Choghadiya Today in ${d.city} – ${d.date}`,
      hi: `${d.city} में आज का चौघड़िया – ${d.date}`,
      gu: `${d.city}માં આજના ચોઘડિયા – ${d.date}`,
      ta: `${d.city} இன்றைய சௌகடியா – ${d.date}`,
      te: `${d.city} నేటి చౌఘడియా – ${d.date}`,
      kn: `${d.city} ಇಂದಿನ ಚೌಘಡಿಯಾ – ${d.date}`
    };
    const m = {
      en: `Day and night choghadiya for ${d.city} today: Amrit, Shubh, Labh and Char timings, plus Rog, Kaal and Udveg to avoid.`,
      hi: `${d.city} का आज का दिन व रात का चौघड़िया: अमृत, शुभ, लाभ, चर समय और रोग, काल, उद्वेग से बचने का समय। (aaj ka choghadiya)`,
      gu: `${d.city}ના આજના દિવસ અને રાતના ચોઘડિયા: અમૃત, શુભ, લાભ, ચલ સમય અને રોગ, કાળ, ઉદ્વેગ સમય.`,
      ta: `${d.city} இன்றைய பகல் மற்றும் இரவு சௌகடியா: அமிர்தம், சுபம், லாபம் மற்றும் தவிர்க்க வேண்டிய நேரங்கள்.`,
      te: `${d.city} నేటి పగలు మరియు రాత్రి చౌఘడియా: అమృతం, శుభం, లాభం మరియు వదిలివేయాల్సిన సమయాలు.`,
      kn: `${d.city} ಇಂದಿನ ಹಗಲು ಮತ್ತು ರಾತ್ರಿ ಚೌಘಡಿಯಾ: ಅಮೃತ, ಶುಭ, ಲಾಭ ಮತ್ತು ತಪ್ಪಿಸಬೇಕಾದ ಸಮಯಗಳು.`
    };
    title = t[lang] || t.en;
    desc = m[lang] || m.en;
  } else if (type === 'babyLetter') {
    const isBoy = d.gender === 'boy';
    const top = (d.topNames || []).slice(0, 3).join(', ');
    const gEn = isBoy ? 'Boy' : 'Girl';
    const gHi = isBoy ? 'लड़कों' : 'लड़कियों';
    const gHiR = isBoy ? 'ladko' : 'ladkiyon';
    const t = {
      en: `Baby ${gEn} Names Starting with ${d.letter} – Meanings`,
      hi: `${d.letter} से ${gHi} के नाम – अर्थ सहित`,
      gu: `${d.letter} પરથી ${isBoy ? 'છોકરાઓ' : 'છોકરીઓ'}ના નામ – અર્થ સાથે`,
      ta: `${d.letter} எழுத்தில் ${isBoy ? 'ஆண்' : 'பெண்'} குழந்தைப் பெயர்கள்`,
      te: `${d.letter} అక్షరంతో ${isBoy ? 'అబ్బాయి' : 'అమ్మాయి'} పేర్లు`,
      kn: `${d.letter} ಅಕ್ಷರದ ${isBoy ? 'ಗಂಡು' : 'ಹೆಣ್ಣು'} ಮಗುವಿನ ಹೆಸರುಗಳು`
    };
    const m = {
      en: `${d.count || ''} Hindu baby ${gEn.toLowerCase()} names starting with ${d.letter}${top ? ` like ${top}` : ''} with meanings and matching nakshatra.`,
      hi: `${d.letter} अक्षर से ${d.count || ''} हिंदू ${gHi} के नाम${top ? ` जैसे ${top}` : ''}, अर्थ व नक्षत्र सहित। (${d.letter} se ${gHiR} ke naam)`,
      gu: `${d.letter} અક્ષરથી શરૂ થતા ${d.count || ''} હિન્દુ ${isBoy ? 'છોકરાઓ' : 'છોકરીઓ'}ના નામ${top ? ` જેમ કે ${top}` : ''}, અર્થ અને નક્ષત્ર સાથે.`,
      ta: `${d.letter} எழுத்தில் தொடங்கும் ${d.count || ''} ${isBoy ? 'ஆண்' : 'பெண்'} குழந்தைப் பெயர்கள்${top ? ` (${top})` : ''}, பொருள் மற்றும் நட்சத்திரத்துடன்.`,
      te: `${d.letter} అక్షరంతో మొదలయ్యే ${d.count || ''} ${isBoy ? 'అబ్బాయి' : 'అమ్మాయి'} పేర్లు${top ? ` (${top})` : ''}, అర్థం మరియు నక్షత్రంతో.`,
      kn: `${d.letter} ಅಕ್ಷರದಿಂದ ಆರಂಭವಾಗುವ ${d.count || ''} ${isBoy ? 'ಗಂಡು' : 'ಹೆಣ್ಣು'} ಮಗುವಿನ ಹೆಸರುಗಳು${top ? ` (${top})` : ''}, ಅರ್ಥದೊಂದಿಗೆ.`
    };
    title = t[lang] || t.en;
    desc = m[lang] || m.en;
  } else if (type === 'babyNak') {
    const t = {
      en: `${d.nak} Nakshatra Baby Names – Boy & Girl`,
      hi: `${d.nak} नक्षत्र के बच्चों के नाम – लड़का-लड़की`,
      gu: `${d.nak} નક્ષત્રના બાળકોના નામ – છોકરો-છોકરી`,
      ta: `${d.nak} நட்சத்திர குழந்தைப் பெயர்கள்`,
      te: `${d.nak} నక్షత్రం పిల్లల పేర్లు`,
      kn: `${d.nak} ನಕ್ಷತ್ರದ ಮಕ್ಕಳ ಹೆಸರುಗಳು`
    };
    const m = {
      en: `Baby names for ${d.nak} nakshatra starting with ${d.syllables || ''}: boy and girl names with meanings, by pada.`,
      hi: `${d.nak} नक्षत्र के अक्षर ${d.syllables || ''} से लड़के-लड़कियों के नाम, अर्थ व पाद के अनुसार।`,
      gu: `${d.nak} નક્ષત્રના અક્ષર ${d.syllables || ''} થી શરૂ થતા બાળકોના નામ, અર્થ અને પાદ મુજબ.`,
      ta: `${d.nak} நட்சத்திர எழுத்துகள் ${d.syllables || ''} இல் தொடங்கும் ஆண், பெண் குழந்தைப் பெயர்கள் மற்றும் பொருள்.`,
      te: `${d.nak} నక్షత్ర అక్షరాలు ${d.syllables || ''} తో మొదలయ్యే అబ్బాయి, అమ్మాయి పేర్లు మరియు అర్థం.`,
      kn: `${d.nak} ನಕ್ಷತ್ರದ ಅಕ್ಷರಗಳು ${d.syllables || ''} ನಿಂದ ಆರಂಭವಾಗುವ ಮಕ್ಕಳ ಹೆಸರುಗಳು ಮತ್ತು ಅರ್ಥ.`
    };
    title = t[lang] || t.en;
    desc = m[lang] || m.en;
  } else if (type === 'festival') {
    const t = {
      en: `${d.name} ${d.year} Date – ${d.date}`,
      hi: `${d.name} ${d.year} कब है? तारीख ${d.date}`,
      gu: `${d.name} ${d.year} ક્યારે છે? તારીખ ${d.date}`,
      ta: `${d.name} ${d.year} தேதி – ${d.date}`,
      te: `${d.name} ${d.year} తేదీ – ${d.date}`,
      kn: `${d.name} ${d.year} ದಿನಾಂಕ – ${d.date}`
    };
    const m = {
      en: `${d.name} ${d.year} falls on ${d.weekday ? d.weekday + ', ' : ''}${d.date}. Check tithi timing, puja muhurat, rituals and significance.`,
      hi: `${d.name} ${d.year} ${d.date}${d.weekday ? ' (' + d.weekday + ')' : ''} को है। तिथि का समय, पूजा मुहूर्त, विधि और महत्व जानें।`,
      gu: `${d.name} ${d.year} ${d.date}${d.weekday ? ' (' + d.weekday + ')' : ''} ના રોજ છે. તિથિ, પૂજા મુહૂર્ત અને મહત્વ જાણો.`,
      ta: `${d.name} ${d.year} ${d.date} அன்று வருகிறது. திதி நேரம், பூஜை முகூர்த்தம் மற்றும் முக்கியத்துவம் அறிக.`,
      te: `${d.name} ${d.year} ${d.date} న వస్తుంది. తిథి సమయం, పూజా ముహూర్తం మరియు విశిష్టత తెలుసుకోండి.`,
      kn: `${d.name} ${d.year} ${d.date} ರಂದು ಬರುತ್ತದೆ. ತಿಥಿ ಸಮಯ, ಪೂಜಾ ಮುಹೂರ್ತ ಮತ್ತು ಮಹತ್ವ ತಿಳಿಯಿರಿ.`
    };
    title = t[lang] || t.en;
    desc = m[lang] || m.en;
  } else if (type === 'numCompat') {
    const t = {
      en: `Mulank ${d.a} and ${d.b} Compatibility`,
      hi: `मूलांक ${d.a} और ${d.b} की जोड़ी कैसी रहेगी?`,
      gu: `મૂળાંક ${d.a} અને ${d.b} ની જોડી કેવી રહેશે?`,
      ta: `மூல எண் ${d.a} மற்றும் ${d.b} பொருத்தம்`,
      te: `మూల సంఖ్య ${d.a} మరియు ${d.b} పొంతన`,
      kn: `ಮೂಲಾಂಕ ${d.a} ಮತ್ತು ${d.b} ಹೊಂದಾಣಿಕೆ`
    };
    const m = {
      en: `Numerology compatibility between number ${d.a} and ${d.b}: love, marriage, career match score and tips.`,
      hi: `मूलांक ${d.a} और ${d.b} की जोड़ी: प्रेम, विवाह, करियर में तालमेल और उपाय। (mulank ${d.a} aur ${d.b} ki jodi)`,
      gu: `મૂળાંક ${d.a} અને ${d.b} ની સુસંગતતા: પ્રેમ, લગ્ન, કારકિર્દીમાં તાલમેલ અને ઉપાય.`,
      ta: `எண் ${d.a} மற்றும் ${d.b} பொருத்தம்: காதல், திருமணம் மற்றும் தொழில் இணக்கம்.`,
      te: `సంఖ్య ${d.a} మరియు ${d.b} పొంతన: ప్రేమ, వివాహం మరియు వృత్తి అనుకూలత.`,
      kn: `ಸಂಖ್ಯೆ ${d.a} ಮತ್ತು ${d.b} ಹೊಂದಾಣಿಕೆ: ಪ್ರೇಮ, ವಿವಾಹ ಮತ್ತು ವೃತ್ತಿ ಸಾಮರಸ್ಯ.`
    };
    title = t[lang] || t.en;
    desc = m[lang] || m.en;
  } else if (type === 'rudraksha') {
    const t = {
      en: `${d.n} Mukhi Rudraksha Benefits & How to Wear`,
      hi: `${d.n} मुखी रुद्राक्ष के फायदे व धारण विधि`,
      gu: `${d.n} મુખી રુદ્રાક્ષના ફાયદા અને પહેરવાની રીત`,
      ta: `${d.n} முக ருத்ராட்சம் பலன்கள், யார் அணியலாம்`,
      te: `${d.n} ముఖ రుద్రాక్ష ప్రయోజనాలు`,
      kn: `${d.n} ಮುಖಿ ರುದ್ರಾಕ್ಷಿ ಪ್ರಯೋಜನಗಳು`
    };
    const m = {
      en: `${d.n} Mukhi Rudraksha benefits, ruling planet, who can wear it, mantra and proper wearing method.`,
      hi: `${d.n} मुखी रुद्राक्ष के फायदे, स्वामी ग्रह, किसे पहनना चाहिए, मंत्र और धारण करने की सही विधि जानें।`,
      gu: `${d.n} મુખી રુદ્રાક્ષના ફાયદા, સ્વામી ગ્રહ, કોણ પહેરી શકે, મંત્ર અને પહેરવાની સાચી રીત.`,
      ta: `${d.n} முக ருத்ராட்சம் பலன்கள், யார் அணியலாம், அணியும் முறை மற்றும் மந்திரம் அறிக.`,
      te: `${d.n} ముఖ రుద్రాక్ష ప్రయోజనాలు, ఎవరు ధరించవచ్చు, మంత్రం మరియు ధరించే విధానం.`,
      kn: `${d.n} ಮುಖಿ ರುದ್ರಾಕ್ಷಿ ಪ್ರಯೋಜನಗಳು, ಯಾರು ಧರಿಸಬಹುದು, ಮಂತ್ರ ಮತ್ತು ಧರಿಸುವ ವಿಧಾನ.`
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

module.exports = { BRAND, ROMAN_HI, titleGuard, metaGuard, buildSeo, normalizeSeo, ordEn, HOUSE_HI, HOUSE_GU };
