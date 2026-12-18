/* POST /api/chat — Multi-intent, zero-AI Jyotish chatbot powered by engine.js, report.js, panchang.js, rashifal.js & dreams. */
const { body: readBody, rateLimit } = require('../server.js');
const { translator } = require('../i18n-server.js');
const E = require('../engine.js');
const R = require('../report.js');
const P = require('../panchang.js');
const RF = require('../rashifal.js');
const D = require('../seo-data.js');
const DR_LIST = require('../dreams/index.js');
const { detectLang, UI, COL_BY_LORD, NUM_INFO, tx } = require('../chat-i18n.js');

const MONTHS = { jan: 1, feb: 2, mar: 3, apr: 4, may: 5, jun: 6, jul: 7, aug: 8, sep: 9, oct: 10, nov: 11, dec: 12 };
const SIGN_WORDS = [
  ['aries', 'mesha', 'mesh'], ['taurus', 'vrishabha', 'vrishabh'], ['gemini', 'mithuna', 'mithun'],
  ['cancer', 'karka', 'kark'], ['leo', 'simha', 'sinh'], ['virgo', 'kanya'],
  ['libra', 'tula'], ['scorpio', 'vrishchika', 'vrishchik'], ['sagittarius', 'dhanu'],
  ['capricorn', 'makara', 'makar'], ['aquarius', 'kumbha', 'kumbh'], ['pisces', 'meena', 'meen']
];

const INTENTS = [
  ['concept', /\b(difference\s+between|d1\s+and\s+d9|gajakesari|neecha\s*bhanga|retrograde\s+mercury|vakri\s+budh|saturn\s+aspect|rahu\s+and\s+ketu|vimshottari\s+dasha\s+(?:kya|what)|yogini\s+dasha\s+(?:kya|what)|grahan\s*dosha|shani\s*dosha|birth\s*time.*wrong|15\s*minutes|wrong\s*birth\s*location|without\s*birth\s*details|which\s*house\s*represents|which\s*planet\s*represents|mental\s*peace|importance\s*of\s*the\s*10th|what\s*does\s*the\s*8th|what\s*is\s*navamsha|without\s*consulting)\b|गजकेसरी|ગજકેસરી|கஜகேசரி|గజకేసరి|ಗಜಕೇಸರಿ|नीच\s*भंग|નીચ\s*ભંગ|நீச்ச\s*பங்க|నీచ\s*భంగ|ನೀಚ\s*ಭಂಗ|नवांश|નવાંશ|நவாம்ச|నవాంశ|ನವಾಂಶ|विंशोत्तरी|योगिनी|વિંશોત્તરી|યોગિની|விம்சோத்தரி|யோகினி|వింశోత్తరి|యోగిని|ವಿಮ್ಶೋತ್ತರಿ|ಯೋಗಿನಿ|वक्री|વક્રી|வக்கிர|వక్ర|ವಕ್ರ|क्या\s*होता\s*है|क्या\s*अंतर|15\s*मिनट|गलत\s*जन्म|बिना\s*जन्म|जन्म.*बिना|વિગતો\s*વગર|શું\s*તફાવત|શું\s*થાય|15\s*મિનિટ|பிறப்பு\s*விவர|என்ன\s*வித்தியாசம்|என்றால்\s*என்ன|జన్మ\s*వివరాలు\s*లేకుండా|ఏమిటి|తేడా\s*ఏమిటి|ಜನ್ಮ\s*ವಿವರಗಳಿಲ್ಲದೆ|ವ್ಯತ್ಯಾಸವೇನು|ಎಂದರೇನು/i],
  ['basic', /\b(rashi|moon\s*sign|lagna|ascendant|nakshatra|complete\s*kundali|life\s*prediction|lucky\s*number|lucky\s*colour|lucky\s*color|rules\s*my\s*rashi|lord\s*planet)\b|मेरी\s*राशि|मेरा\s*लग्न|मेरा\s*नक्षत्र|पूरी\s*कुंडली|शुभ\s*अंक|शुभ\s*रंग|રાશિ|લગ્ન|નક્ષત્ર|સંપૂર્ણ\s*કુંડળી|ராசி|லக்னம்|நட்சத்திரம்|முழு\s*ஜாதகம்|రాశి|లగ్నం|నక్షత్రం|పూర్తి\s*జాతకం|ರಾಶಿ|ಲಗ್ನ|ನಕ್ಷತ್ರ|ಸಂಪೂರ್ಣ\s*ಕುಂಡಲಿ/i],
  ['marriage', /\b(marr|shaadi|shadi|vivah|wife|husband|spouse|partner|love|relationship|divorce|breakup|7th|navamsha|d9)\b|विवाह|शादी|वैवाहिक|पत्नी|पति|प्रेम|जीवनसाथी|લગ્ન|જીવનસાથી|திருமண|காதல்|வாழ்க்கைத்\s*துணை|పెళ్లి|వివాహ|వైవాహిక|భాగస్వామి|ಮದುವೆ|ವಿವಾಹ|ವೈವಾಹಿಕ|ಸಂಗಾತಿ/i],
  ['career', /\b(career|job|work|business|vyapar|naukri|promotion|profession|office|10th|karm|income|startup|government\s*job|abroad)\b|नौकरी|करियर|व्यापार|व्यवसाय|प्रमोशन|પ્રમોશન|નોકરી|કારકિર્દી|વ્યવસાય|பதவி\s*உயர்வு|வேலை|தொழில்|ప్రమోషన్|ఉద్యోగ|వ్యాపార|కెరీర్|ಬಡ್ತಿ|ಉದ್ಯೋಗ|ವೃತ್ತಿ|ಉದ್ಯಮ/i],
  ['money', /\b(money|wealth|finance|financial|rich|paisa|dhan|property|house|car|investment|debt|loan|inheritance|2nd|11th)\b|धन|पैसा|आर्थिक|अमीर|संपत्ति|घर|कार|निवेश|कर्ज|ધન|આર્થિક|ધનવાન|મિલકત|ઘર|કાર|રોકાણ|பணம்|நிதி|பணக்கார|வீடு|கார்|சொத்து|முதலீடு|ధనం|ఆర్థిక|ధనవంతు|ఇల్లు|కారు|ఆస్తి|పెట్టుబడి|ಹಣ|ಆರ್ಥಿಕ|ಶ್ರೀಮಂತ|ಮನೆ|ಕಾರು|ಆಸ್ತಿ|ಹೂಡಿಕೆ/i],
  ['health', /\b(health|sick|disease|illness|rog|medical|stress|mental|sleep|6th|8th|1st)\b|स्वास्थ्य|रोग|बीमारी|तनाव|मानसिक|સ્વાસ્થ્ય|તણાવ|આરોગ્ય|ஆரோக்கியம்|மன\s*அழுத்தம்|ఆరోగ్యం|ఒత్తిడి|మానసిక|ಆರೋಗ್ಯ|ಒತ್ತಡ|ಮಾನಸಿಕ/i],
  ['education', /\b(study|studies|exam|education|college|degree|student|padhai|vidya|5th|4th)\b|पढ़ाई|परीक्षा|शिक्षा|અભ્યાસ|શિક્ષણ|படிப்பு|கல்வி|చదువు|విద్య|ಶಿಕ್ಷಣ|ಓದು/i],
  ['travel', /\b(foreign|abroad|visa|travel|settle|pr|canada|usa|uk|videsh|12th|9th)\b|विदेश|यात्रा|વિદેશ|வெளிநாடு|విదేశాల్లో|ವಿದೇಶ/i],
  ['manglik', /\b(manglik|mangal|kuja|dosha|mars)\b|मांगलिक|मंगल\s*दोष|મંગળ\s*દોષ|செவ்வாய்\s*தோஷ|కుజ\s*దోష|ಕುಜ\s*ದೋಷ/i],
  ['sadesati', /\b(sade\s*sati|sadhesati|shani|saturn|dhaiya|kantak|ashtama)\b|साढ़े\s*साती|साढ़ेसाती|शनि|ढैय्या|સાડાસાતી|શનિ|சனி|ஏழரை|శని|ఏలినాటి|ಶನಿ|ಸಾಡೇಸಾತಿ/i],
  ['kaalsarp', /\b(kaal\s*sarp|kalsarp|ketu|pitra\s*dosha)\b|\brahu\b(?!\s*kaal)|काल\s*सर्प|कालसर्प|पितृ\s*दोष|કાળસર્પ|પિતૃ\s*દોષ|கால\s*சர்ப்ப|பித்ரு|కాలసర్ప|పితృ|ಕಾಲಸರ್ಪ|ಪಿತೃ/i],
  ['dasha', /\b(dasha|mahadasha|antardasha|period|timing|when|kab|time|phase|current\s*period)\b|दशा|महादशा|अंतर्दशा|कब|મહાદશા|અંતર્દશા|દશા|ક્યારે|மகாதசை|அந்தர்தசை|தசை|எப்போது|మహాదశ|అంతర్దశ|దశ|ఎప్పుడు|ಮಹಾದಶೆ|ಅಂತರ್ಧಶೆ|ದಶೆ|ಯಾವಾಗ/i],
  ['panchang', /\b(panchang|tithi|nakshatra|rahu\s*kaal|rahukaal|muhurat|muhurta|choghadiya|sunrise|sunset|today|aaj)\b|पंचांग|तिथि|नक्षत्र|राहु\s*काल|मुहूर्त|आज|તિથિ|નક્ષત્ર|રાહુકાળ|આજ|திதி|நட்சத்திரம்|ராகு\s*காலம்|இன்று|తిథి|నక్షత్రం|రాహుకాలం|ఈరోజు|ತಿಥಿ|ನಕ್ಷತ್ರ|ರಾಹುಕಾಲ|ಇಂದು/i],
  ['rashifal', /\b(rashifal|rashi\s*[fp]hal|horoscope|today|prediction|rashi|sign)\b|राशिफल|राशि\s*फल|भविष्यफल|રાશિફળ|ராசிபலன்|రాశిఫలం|ರಾಶಿಭವಿಷ್ಯ/i],
  ['dream', /\b(dream|dreams|sapna|sapne|swapna|fish|snake|snakes|flying|water|temple)\b|सपना|सपने|स्वप्न|मछली|सांप|मंदिर|पानी|ઉડ|સપના|માછલી|સાપ|મંદિર|கனவில்|மீன்|பாம்பு|கோவில்|தண்ணீர்|కలలో|చేప|పాము|దేవాలయం|నీరు|ಕನಸಿನಲ್ಲಿ|ಮೀನು|ಹಾವು|ದೇವಸ್ಥಾನ|ನೀರು/i],
  ['remedy', /\b(remedy|remedies|upay|mantra|gem|gemstone|ratna|rudraksha|puja|ishta|devata|donate|daan)\b|उपाय|मंत्र|रत्न|रुद्राक्ष|पूजा|इष्ट|રત્ન|મંત્ર|પૂજા|ઉપાય|ரத்தினம்|மந்திரம்|பரிகாரம்|రత్నం|మంత్రం|పరిహారం|ರತ್ನ|ಮಂತ್ರ|ಪರಿಹಾರ/i],
  ['babyname', /\b(baby\s*name|child\s*name|naming|namkaran|naam|syllable|akshar)\b|नामकरण|शिशु\s*नाम|बच्चे\s*का\s*नाम|બાળકનું\s*નામ|குழந்தை\s*பெயர்|పిల్లల\s*పేర్లు|ಮಗುವಿನ\s*ಹೆಸರು/i],
  ['numerology', /\b(mulank|moolank|bhagyank|numerology|ank|chaldean|destiny\s*number|root\s*number|lucky\s*number|spelling)\b|मूलांक|भाग्यांक|अंक|स्पेलिंग|મૂળાંક|ભાગ્યાંક|અંકશાસ્ત્ર|மூல\s*எண்|விதி\s*எண்|எண்\s*கணிதம்|మూల\s*సంఖ్య|భాగ్య\s*సంఖ్య|సంఖ్యాశాస్త్రం|ಮೂಲಾಂಕ|ಭಾಗ್ಯಾಂಕ|ಸಂಖ್ಯಾಶಾಸ್ತ್ರ/i],
  ['festival', /\b(festival|tyohar|ekadashi|amavasya|purnima|pradosh|shivratri|diwali|holi|navratri|vrat|fast|calendar)\b|त्योहार|एकादशी|अमावस्या|पूर्णिमा|व्रत|એકાદશી|અમાસ|પૂનમ|તહેવાર|ஏகாதசி|அமாவாசை|பண்டிகை|ఏకాదశి|అమావాస్య|పండుగ|ಏಕಾದಶಿ|ಅಮಾವಾಸ್ಯೆ|ಹಬ್ಬ/i],
  ['eclipse', /\b(eclipse|grahan|sutak)\b|ग्रहण|सूतक|ગ્રહણ|கிரகணம்|గ్రహణం|ಗ್ರಹಣ/i],
  ['muhurat', /\b(muhurat|muhurta|choghadiya|hora|vivah|griha\s*pravesh|vehicle|property|shubh\s*time)\b|मुहूर्त|चौघड़िया|होरा|મુહૂર્ત|ચોઘડિયા|முகூர்த்தம்|ముహూర్తం|ಮುಹೂರ್ತ/i],
  ['vastu', /\b(vastu|direction|kitchen|bedroom|entrance|north|east|south|west)\b|वास्तु|વાસ્તુ|வாஸ்து|వాస్తు|ವಾಸ್ತುವು/i],
  ['samudrika', /\b(palm|hastarekha|face\s*read|mole|til|forehead|signature|thumb|foot|eye\s*read|samudrika)\b|हस्तरेखा|सामुद्रिक|तिल|હસ્તરેખા|கைரேகை|హస్తరేఖలు|ಹಸ್ತಸಾಮುದ್ರಿಕ/i],
  ['divination', /\b(tarot|ramshalaka|hanuman\s*prashna|prashna|horary|flames)\b|टैरो|रामशलाका|प्रश्नावली|ટેરો|டாரட்|టారో|ಟ್ಯಾರೋ/i],
  ['matching', /\b(match|matching|milan|ashtakoot|guna|compatibility|kundali\s*milan)\b|कुंडली\s*मिलान|गुण\s*मिलान|કુંડળી\s*મિલન|பொருத்தம்|జాతక\s*పొంతన|ಕುಂಡಲಿ\s*ಹೊಂದಾಣಿಕೆ/i],
  ['houses', /\b(12\s*houses|all\s*houses|houses|house|bhava|bhavas|kundali|chart|lagna|ascendant)\b|भाव|कुंडली|लग्न|ભાવ|કુંડળી|લગ્ન|பாவம்|ஜாதகம்|லக்னம்|భావం|జాతకం|భಾವ|ಕುಂಡಲಿ/i],
  ['planets', /\b(benefic|beneficial|malefic|planet|planets|graha|strong|weak|exalt|debil|yogakaraka)\b|ग्रह|शुभ|अशुभ|बल|ગ્રહ|મજબૂત|નબળા|கிரகம்|வலிமை|గ్రహం|బలంగా|ಗ್ರಹ|ಬಲವಾಗಿ/i],
  ['advanced', /\b(shadbala|bhavabala|shodashvarga|ashtakavarga|kp\s*system|lal\s*kitab|varshphal|tara\s*bala|nalla\s*neram|gandmool|panchak|bhadra|ishta\s*devata|pitra\s*dosha|rajayoga|navamsha|d9|quiz)\b|षड्बल|षोडशवर्ग|अष्टकवर्ग|लाल\s*किताब|ताराबल|गंडमूल|पंचक|भद्रा|पितृ\s*दोष|राज\s*योग|પિતૃ\s*દોષ|રાજ\s*યોગ|நவாம்சம்|பித்ரு|నవాంశ|పితృ|ನವಾಂಶ|ಪಿತೃ/i]
];

function extractDate(q) {
  let m = q.match(/\b(\d{4})[-/](\d{1,2})[-/](\d{1,2})\b/);
  if (m) return { year: +m[1], month: +m[2], day: +m[3] };
  m = q.match(/\b(\d{1,2})[-/.](\d{1,2})[-/.](\d{4})\b/);
  if (m) return { year: +m[3], month: +m[2], day: +m[1] };
  m = q.match(/\b(\d{1,2})\s+(jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec)[a-z]*[\s,]+(\d{4})\b/i);
  if (m) return { year: +m[3], month: MONTHS[m[2].slice(0, 3).toLowerCase()], day: +m[1] };
  m = q.match(/\b(jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec)[a-z]*\s+(\d{1,2})[\s,]+(\d{4})\b/i);
  if (m) return { year: +m[3], month: MONTHS[m[1].slice(0, 3).toLowerCase()], day: +m[2] };
  return null;
}

function extractTime(q) {
  let m = q.match(/\b(\d{1,2}):(\d{2})\s*(am|pm)?\b/i);
  if (m) {
    let h = +m[1], mi = +m[2], ap = (m[3] || '').toLowerCase();
    if (ap === 'pm' && h < 12) h += 12;
    if (ap === 'am' && h === 12) h = 0;
    if (h >= 0 && h < 24 && mi >= 0 && mi < 60) return { hour: h, minute: mi };
  }
  m = q.match(/\b(\d{1,2})\s*(am|pm)\b/i);
  if (m) {
    let h = +m[1], ap = m[2].toLowerCase();
    if (ap === 'pm' && h < 12) h += 12;
    if (ap === 'am' && h === 12) h = 0;
    if (h >= 0 && h < 24) return { hour: h, minute: 0 };
  }
  return null;
}

function extractCity(q) {
  const low = q.toLowerCase();
  for (const c of D.CITIES) {
    if (low.includes(c.slug.replace(/-/g, ' ')) || (c.name && c.name.en && low.includes(c.name.en.toLowerCase()))) return c;
  }
  return null;
}

function extractSign(q) {
  const low = q.toLowerCase();
  for (let i = 0; i < SIGN_WORDS.length; i++) {
    if (SIGN_WORDS[i].some(w => new RegExp(`\\b${w}\\b`, 'i').test(low))) return i;
  }
  return null;
}

function detectIntents(q) {
  const hits = [];
  for (const [id, re] of INTENTS) {
    const m = q.match(new RegExp(re.source, 'gi'));
    if (m && m.length) hits.push({ id, score: m.length });
  }
  hits.sort((a, b) => b.score - a.score);
  return hits.slice(0, 5).map(x => x.id);
}

const fmtD = ms => new Date(ms + 330 * 60000).toISOString().slice(0, 10);
const hm = (ms, tz) => { const d = new Date(ms + tz * 60000); return String(d.getUTCHours()).padStart(2, '0') + ':' + String(d.getUTCMinutes()).padStart(2, '0'); };

module.exports = async (req, res) => {
  res.setHeader('Cache-Control', 'no-store');
  if (/^(0|false|no|off)$/i.test(process.env.ENABLE_CHATBOT || 'true')) return res.status(404).json({ error: 'Chatbot disabled' });
  if (req.method !== 'POST') { res.setHeader('Allow', 'POST'); return res.status(405).json({ error: 'Use POST' }); }
  if (!rateLimit(req, res, { limit: 60, key: 'chat' })) return;

  const b = readBody(req) || {};
  const q = String(b.q || '').trim().slice(0, 800);
  const lang = detectLang(q, b.lang);
  if (!q) return res.status(400).json({ error: 'Ask a question.' });

  const T = translator(lang), base = T.L('meta.path') || '/';
  const ui = UI[lang] || UI.en;
  const dig = d => (ui.dignity && ui.dignity[d]) || d || ui.dignity.balanced;
  const gn = p => T.t('names.graha.' + p);
  const rn = s => (T.L('names.rashi') || [])[s] || E.RASHI[s];
  const nk = n => (T.L('names.nak') || [])[n] || E.NAK[n];

  const dt = extractDate(q);
  const tm = extractTime(q) || { hour: 12, minute: 0 };
  const city = extractCity(q);
  const signHint = extractSign(q);

  let birth = null;
  if (dt && dt.year >= 1900 && dt.year <= 2100 && dt.month >= 1 && dt.month <= 12 && dt.day >= 1 && dt.day <= 31) {
    const c = city || D.CITY.delhi;
    birth = { year: dt.year, month: dt.month, day: dt.day, hour: tm.hour, minute: tm.minute, lat: c.lat, lon: c.lon, tzMinutes: 330 };
  } else if (b.birth && !R.validate(b.birth)) {
    birth = R.clean(b.birth);
  }

  let intents = detectIntents(q);
  if (!intents.length && birth) intents = ['dasha', 'career', 'marriage', 'money', 'sadesati', 'remedy'];

  const sections = [];
  let needBirth = false;
  const needChart = new Set(['basic', 'marriage', 'career', 'money', 'health', 'education', 'travel', 'manglik', 'sadesati', 'kaalsarp', 'dasha', 'remedy', 'houses', 'planets']);

  let chart = null, rep = null;
  if (birth && intents.some(i => needChart.has(i))) {
    chart = E.compute(birth);
    rep = R.full(birth);
  }

  const nowMs = Date.now();
  const isTomorrow = /\b(kal|tomorrow)\b|कल|આવતીકાલ|நாளை|రేపు|ನಾಳೆ/i.test(q);
  const targetMs = nowMs + (isTomorrow ? 86400000 : 0);
  const dayWord = isTomorrow ? ui.tomorrowWord : ui.todayWord;
  const activeMd = chart ? chart.dashas.find(d => nowMs >= d.start && nowMs < d.end) : null;
  const activeAd = activeMd && activeMd.sub ? activeMd.sub.find(a => nowMs >= a.start && nowMs < a.end) : null;

  for (const id of intents) {
    if (id === 'concept') {
      if (/d1|d9|navamsha|नवांश|નવાંશ|நவாம்ச|నవాంశ|ನವಾಂಶ/i.test(q)) {
        sections.push({ title: tx(lang, 'c_d1d9_t'), text: tx(lang, 'c_d1d9_x'), link: `${base}navamsha/` });
      } else if (/gajakesari|गजकेसरी|ગજકેસરી|கஜகேசரி|గజకేసరి|ಗಜಕೇಸರಿ/i.test(q)) {
        sections.push({ title: tx(lang, 'c_gaja_t'), text: tx(lang, 'c_gaja_x'), link: `${base}yogas/` });
      } else if (/neecha|नीच|નીચ|நீச்ச|నీచ|ನೀಚ/i.test(q)) {
        sections.push({ title: tx(lang, 'c_neecha_t'), text: tx(lang, 'c_neecha_x'), link: `${base}rajayoga/` });
      } else if (/15\s*min|wrong.*time|गलत.*समय|15\s*મિનિટ|15\s*நிமிட|15\s*నిమిష|15\s*ನಿಮಿಷ/i.test(q)) {
        sections.push({ title: tx(lang, 'c_15m_t'), text: tx(lang, 'c_15m_x'), link: `${base}rectify/` });
      } else if (/wrong.*location|गलत.*स्थान|ખોટું.*સ્થળ|தவறான.*இடம்|తప్పు.*జన్మస్థ|ತಪ್ಪಾದ.*ಜನ್ಮಸ್ಥಳ/i.test(q)) {
        sections.push({ title: tx(lang, 'c_loc_t'), text: tx(lang, 'c_loc_x'), link: base });
      } else if (/without.*birth|बिना.*जन्म|जन्म.*बिना|વિગતો\s*વગર|பிறப்பு\s*விவர|జన్మ\s*వివరాలు\s*లేకుండా|ಜನ್ಮ\s*ವಿವರಗಳಿಲ್ಲದೆ/i.test(q)) {
        sections.push({ title: tx(lang, 'c_nobirth_t'), text: tx(lang, 'c_nobirth_x'), link: `${base}prashna/` });
      } else if (/grahan|ग्रहण|ગ્રહણ|கிரகணம்|గ్రహణం|ಗ್ರಹಣ/i.test(q)) {
        sections.push({ title: tx(lang, 'c_grahan_t'), text: tx(lang, 'c_grahan_x'), link: `${base}eclipses/` });
      } else if (/vimshottari|yogini|विंशोत्तरी|योगिनी|વિંશોત્તરી|યોગિની|விம்சோத்தரி|யோகினி|వింశోత్తరి|యోగిని|ವಿಮ್ಶೋತ್ತರಿ|ಯೋಗಿನಿ/i.test(q)) {
        sections.push({ title: tx(lang, 'c_dasha_t'), text: tx(lang, 'c_dasha_x'), link: `${base}dasha-systems/` });
      } else if (/retrograde|vakri|वक्री|વક્રી|வக்கிர|వక్ర|ವಕ್ರ/i.test(q)) {
        sections.push({ title: tx(lang, 'c_vakri_t'), text: tx(lang, 'c_vakri_x'), link: `${base}gochar/` });
      } else if (/mental\s*peace|मानसिक|માનસિક|மன\s*அமைதி|మానసిక|ಮಾನಸಿಕ/i.test(q)) {
        sections.push({ title: tx(lang, 'c_peace_t'), text: tx(lang, 'c_peace_x'), link: `${base}tara-bala/` });
      } else if (/which\s*house.*wealth|धन\s*का\s*प्रतिनिधित्व|ધનનું\s*પ્રતિનિધિત્વ|செல்வத்தைக்\s*குறிக்கும்|సంపదను\s*సూచించే|ಸಂಪತ್ತನ್ನು\s*ಸೂಚಿಸುವ/i.test(q)) {
        sections.push({ title: tx(lang, 'c_wealthh_t'), text: tx(lang, 'c_wealthh_x'), link: `${base}rajayoga/` });
      } else {
        sections.push({ title: tx(lang, 'c_rule_t'), text: tx(lang, 'c_rule_x'), link: `${base}learn/` });
      }
    } else if (id === 'panchang') {
      const c = city || D.CITY.delhi;
      const now = new Date(targetMs + 330 * 60000);
      const pan = P.day({ year: now.getUTCFullYear(), month: now.getUTCMonth() + 1, day: now.getUTCDate(), lat: c.lat, lon: c.lon, tzMinutes: 330 });
      const cn = (c.name && (c.name[lang] || c.name.en)) || c.slug;
      const pak = pan.tithi[0].index < 15 ? T.t('names.paksha.0') : T.t('names.paksha.1');
      sections.push({
        title: tx(lang, 'pan_t', { day: dayWord, city: cn }),
        text: tx(lang, 'pan_x', {
          vara: T.t('names.vara.' + pan.weekday),
          paksha: pak,
          tithi: T.t('names.tithi.' + pan.tithi[0].index),
          nak: nk(pan.nakshatra[0].index),
          yoga: T.t('names.yoga27.' + pan.yoga[0].index),
          karana: T.t('names.karana.' + pan.karana[0].index)
        }),
        link: `${base}panchang/${c.slug}/`
      });
      sections.push({
        title: tx(lang, 'pan_sun_t'),
        text: tx(lang, 'pan_sun_x', {
          sr: hm(pan.sunrise, 330),
          ss: hm(pan.sunset, 330),
          abhijit: pan.abhijit ? tx(lang, 'pan_abhijit', { start: hm(pan.abhijit.start, 330), end: hm(pan.abhijit.end, 330) }) : '',
          rk: `${hm(pan.rahuKaal.start, 330)}–${hm(pan.rahuKaal.end, 330)}`,
          yg: `${hm(pan.yamaganda.start, 330)}–${hm(pan.yamaganda.end, 330)}`
        }),
        link: `${base}rahu-kaal/${c.slug}/`
      });
    } else if (id === 'rashifal') {
      const s = signHint != null ? signHint : (chart ? chart.P.Moon.sign : null);
      if (s != null) {
        const rf = RF.forDate(targetMs).signs[s];
        const rSlug = ['mesha', 'vrishabha', 'mithuna', 'karka', 'simha', 'kanya', 'tula', 'vrishchika', 'dhanu', 'makara', 'kumbha', 'meena'][s];
        const rLink = `${base}rashifal/${rSlug}/`;
        const sup = rf.items.filter(i => i.good).map(i => `${gn(i.planet)} (${i.house})`).join(', ');
        const cau = rf.items.filter(i => !i.good && i.planet !== 'Moon').map(i => `${gn(i.planet)} (${i.house})`).join(', ');
        const moonLine = T.t('rf.moon.' + (rf.moonHouse - 1));
        const lord = E.SIGN_LORD[s], mantra = (T.L('names.mantra') && T.L('names.mantra')[lord]) || '';
        const lkNum = ((s + rf.stars + rf.moonHouse) % 9) + 1;
        sections.push({
          title: tx(lang, 'rf_t', { day: dayWord, sign: rn(s), stars: rf.stars }),
          text: tx(lang, 'rf_x', {
            moonLine,
            chandra: rf.chandrashtama ? tx(lang, 'rf_chandra') : '',
            sup: sup ? tx(lang, 'rf_sup', { list: sup }) : '',
            cau: cau ? tx(lang, 'rf_cau', { list: cau }) : ''
          }),
          link: rLink
        });
        sections.push({
          title: tx(lang, 'rf_car_t', { stars: rf.area.career }),
          text: tx(lang, rf.area.career >= 4 ? 'rf_car_hi' : rf.area.career === 3 ? 'rf_car_md' : 'rf_car_lo')
        });
        sections.push({
          title: tx(lang, 'rf_mon_t', { stars: rf.area.money }),
          text: tx(lang, rf.area.money >= 4 ? 'rf_mon_hi' : rf.area.money === 3 ? 'rf_mon_md' : 'rf_mon_lo')
        });
        sections.push({
          title: tx(lang, 'rf_lh_t', { love: rf.area.love, health: rf.area.health }),
          text: `${tx(lang, rf.area.love >= 4 ? 'rf_l_hi' : 'rf_l_lo')} ${tx(lang, rf.area.health >= 4 ? 'rf_h_hi' : 'rf_h_lo')}`
        });
        sections.push({
          title: tx(lang, 'rf_rem_t'),
          text: tx(lang, 'rf_rem_x', { num: lkNum, lord: gn(lord), mantra: mantra ? tx(lang, 'rf_rem_m', { mantra }) : '' }),
          link: rLink
        });
      } else {
        needBirth = true;
      }
    } else if (id === 'dream') {
      const drLang = (() => { try { return require('../dreams/' + lang + '.js'); } catch (e) { return require('../dreams/en.js'); } })();
      const low = q.toLowerCase();
      const match = DR_LIST.find(([slug]) => low.includes(slug.replace(/-/g, ' ')) || (drLang[slug] && low.includes(drLang[slug][0].toLowerCase())));
      if (match) {
        const [slug, , tone] = match;
        const [name, meaning, advice] = drLang[slug] || require('../dreams/en.js')[slug];
        sections.push({
          title: tx(lang, 'dr_match_t', { name, tone: (ui.tone && ui.tone[tone]) || tone }),
          text: tx(lang, 'dr_match_x', { meaning, advice }),
          link: `${base}dreams/${slug}/`
        });
      } else {
        sections.push({ title: tx(lang, 'dr_hub_t'), text: tx(lang, 'dr_hub_x'), link: `${base}dreams/` });
      }
    } else if (id === 'babyname') {
      const sText = chart
        ? tx(lang, 'bn_has', { nak: nk(chart.P.Moon.nak), pada: chart.P.Moon.pada, syl: chart.avakahada.syllable })
        : tx(lang, 'bn_ask');
      sections.push({ title: tx(lang, 'bn_t'), text: sText, link: `${base}names/` });
    } else if (id === 'numerology') {
      const mNum = q.match(/\b([1-9])\b/);
      const isBhagya = /bhagyank|destiny|भाग्यांक|ભાગ્યાંક|விதி|భాగ్య|ಭಾಗ್ಯಾಂಕ/i.test(q);
      const reduce9 = v => { let x = v; while (x > 9) x = String(x).split('').reduce((a, b) => a + +b, 0); return x || 9; };
      let n = mNum ? +mNum[1] : null;
      if (!n && birth) n = isBhagya ? reduce9(+`${birth.day}${birth.month}${birth.year}`.split('').reduce((a, b) => a + +b, 0)) : reduce9(birth.day);
      const nDict = NUM_INFO[lang] || NUM_INFO.en;
      if (n && nDict[n]) {
        const [lord, traits, lucky] = nDict[n];
        const kind = tx(lang, isBhagya ? 'num_bhagya' : 'num_mulank');
        sections.push({ title: tx(lang, 'num_t', { kind, n, lord }), text: tx(lang, 'num_x', { traits, lucky }), link: `${base}numerology/${isBhagya ? 'bhagyank' : 'mulank'}-${n}/` });
        sections.push({ title: tx(lang, 'num_tip_t', { kind, n }), text: tx(lang, 'num_tip_x', { lord }), link: `${base}numerology/` });
      } else {
        sections.push({ title: tx(lang, 'num_ask_t'), text: tx(lang, 'num_ask_x'), link: `${base}numerology/` });
      }
    } else if (id === 'festival') {
      const c = city || D.CITY.delhi;
      const todayIso = fmtD(nowMs);
      const yr = +todayIso.slice(0, 4);
      const evs = [...P.calendar({ year: yr, lat: c.lat, lon: c.lon, tzMinutes: 330 }), ...P.calendar({ year: yr + 1, lat: c.lat, lon: c.lon, tzMinutes: 330 })]
        .filter(e => e.date >= todayIso).slice(0, 5);
      const listTxt = evs.map(e => `${e.date}: ${e.name || e.id}`).join(' · ');
      sections.push({ title: tx(lang, 'fest_t'), text: listTxt || tx(lang, 'fest_x'), link: `${base}calendar/` });
      sections.push({ title: tx(lang, 'fest_g_t'), text: tx(lang, 'fest_g_x'), link: `${base}vrat/` });
    } else if (id === 'eclipse') {
      sections.push({ title: tx(lang, 'ecl_t'), text: tx(lang, 'ecl_x'), link: `${base}eclipses/` });
    } else if (id === 'muhurat') {
      const c = city || D.CITY.delhi;
      const now = new Date(targetMs + 330 * 60000);
      const pan = P.day({ year: now.getUTCFullYear(), month: now.getUTCMonth() + 1, day: now.getUTCDate(), lat: c.lat, lon: c.lon, tzMinutes: 330 });
      const goodCh = (pan.choghadiya || []).filter(x => x.quality === 'good' && x.part === 'day').map(x => `${x.name} (${hm(x.start, 330)}–${hm(x.end, 330)})`).join(', ');
      sections.push({
        title: tx(lang, 'muh_t', { day: dayWord }),
        text: tx(lang, 'muh_x', { abhijit: pan.abhijit ? tx(lang, 'muh_ab', { start: hm(pan.abhijit.start, 330), end: hm(pan.abhijit.end, 330) }) : '', ch: goodCh || ui.checkFullTable }),
        link: `${base}muhurat/`
      });
    } else if (id === 'vastu') {
      sections.push({ title: tx(lang, 'vas_t'), text: tx(lang, 'vas_x'), link: `${base}vastu/` });
    } else if (id === 'samudrika') {
      const sub = /palm|hastarekha|हस्तरेखा|હસ્તરેખા/i.test(q) ? ['Palm Reading', 'palm-reading/'] : /face/i.test(q) ? ['Face Reading', 'face-reading/'] : /mole|til|तिल/i.test(q) ? ['Mole Reading', 'mole-reading/'] : /forehead/i.test(q) ? ['Forehead Lines', 'forehead-reading/'] : /signature/i.test(q) ? ['Signature Vastu', 'signature-reading/'] : /thumb/i.test(q) ? ['Thumb & Nadi', 'thumb-reading/'] : /foot/i.test(q) ? ['Foot Reading', 'foot-reading/'] : /eye/i.test(q) ? ['Eye Reading', 'eye-reading/'] : ['Samudrika Shastra', 'palm-reading/'];
      sections.push({ title: tx(lang, 'sam_t', { sub: sub[0] }), text: tx(lang, 'sam_x', { sub: sub[0] }), link: `${base}${sub[1]}` });
    } else if (id === 'divination') {
      const sub = /tarot|टैरो|ટેરો/i.test(q) ? ['Tarot Card Reading', 'tarot/'] : /ramshalaka|रामशलाका|રામશલાકા/i.test(q) ? ['Shri Ramshalaka Prashnavali', 'ramshalaka/'] : /hanuman/i.test(q) ? ['Hanuman Prashna Chakra', 'hanuman-prashna/'] : /flames/i.test(q) ? ['Love & FLAMES', 'flames/'] : ['Prashna Kundali (Horary)', 'prashna/'];
      sections.push({ title: tx(lang, 'div_t', { sub: sub[0] }), text: tx(lang, 'div_x', { sub: sub[0] }), link: `${base}${sub[1]}` });
    } else if (id === 'matching') {
      sections.push({ title: tx(lang, 'mat_t'), text: tx(lang, 'mat_x'), link: `${base}matching/` });
    } else if (id === 'advanced') {
      const sub = /shadbala|bhavabala/i.test(q) ? ['Shadbala & Bhavabala', 'shadbala/'] : /shodashvarga/i.test(q) ? ['Shodashvarga (D1–D60)', 'shodashvarga/'] : /ashtakavarga/i.test(q) ? ['Ashtakavarga Bindu', 'ashtakavarga/'] : /kp/i.test(q) ? ['KP System (Sub-Lords)', 'kp-system/'] : /lal/i.test(q) ? ['Lal Kitab Kundali & Upay', 'lal-kitab/'] : /varshphal/i.test(q) ? ['Varshphal (Tajika Annual)', 'varshphal/'] : /tara|nalla/i.test(q) ? ['Tara Bala & Gowri Nalla Neram', 'tara-bala/'] : /gandmool|panchak|bhadra/i.test(q) ? ['Gandmool, Panchak & Bhadra', 'gandmool-panchak/'] : /ishta/i.test(q) ? ['Ishta Devata Finder', 'ishta-devata/'] : /pitra/i.test(q) ? ['Pitra Dosha Check', 'pitra-dosha/'] : /rajayoga/i.test(q) ? ['Rajayoga Finder', 'rajayoga/'] : ['Jyotish Quiz', 'jyotish-quiz/'];
      sections.push({ title: tx(lang, 'adv_t', { sub: sub[0] }), text: tx(lang, 'adv_x', { sub: sub[0] }), link: `${base}${sub[1]}` });
    } else if (!chart) {
      needBirth = true;
      sections.push({ title: tx(lang, 'birth_t'), text: tx(lang, 'birth_x'), link: base });
      break;
    } else if (id === 'basic') {
      const rashiN = rn(chart.P.Moon.sign), lagnaN = rn(chart.lagna.sign), nakN = nk(chart.P.Moon.nak);
      const rLord = E.SIGN_LORD[chart.P.Moon.sign], lLord = E.SIGN_LORD[chart.lagna.sign];
      const lkNum = ((chart.P.Moon.sign + chart.P.Moon.nak) % 9) + 1;
      const cols = (COL_BY_LORD[lang] || COL_BY_LORD.en)[rLord] || '';
      sections.push({
        title: tx(lang, 'bas_t', { lagna: lagnaN, rashi: rashiN }),
        text: tx(lang, 'bas_x', { rashi: rashiN, rLord: gn(rLord), lagna: lagnaN, lLord: gn(lLord), nak: nakN, pada: chart.P.Moon.pada, syl: chart.avakahada.syllable }),
        link: base
      });
      sections.push({
        title: tx(lang, 'bas_2_t'),
        text: tx(lang, 'bas_2_x', {
          num: lkNum,
          cols,
          dasha: `${activeMd ? gn(activeMd.lord) : '—'}${activeAd ? ' / ' + gn(activeAd.lord) : ''}`,
          manglik: chart.manglik.present ? tx(lang, 'bas_m_yes', { sev: chart.manglik.severity }) : tx(lang, 'bas_m_no')
        }),
        link: `${base}shadbala/`
      });
    } else if (id === 'marriage') {
      const h7Sign = (chart.lagna.sign + 6) % 12, h7Lord = E.SIGN_LORD[h7Sign];
      const h7P = chart.P[h7Lord], ven = chart.P.Venus, jup = chart.P.Jupiter;
      const mTxt = chart.manglik.present ? tx(lang, 'mar_m_yes', { sev: chart.manglik.severity, marsH: chart.P.Mars.house }) : ui.noManglik;
      const d9Ven = rn(ven.navamsa), benAd = activeMd && activeMd.sub ? activeMd.sub.find(a => a.end > nowMs && ['Venus', 'Jupiter', h7Lord].includes(a.lord)) : null;
      const dashaTxt = activeMd ? tx(lang, 'mar_dasha', {
        md: gn(activeMd.lord),
        ad: activeAd ? ' / ' + gn(activeAd.lord) : '',
        ben: benAd ? tx(lang, 'mar_ben', { lord: gn(benAd.lord), start: fmtD(benAd.start), end: fmtD(benAd.end) }) : ''
      }) : '';
      sections.push({
        title: tx(lang, 'mar_t'),
        text: tx(lang, 'mar_x', {
          h7Sign: rn(h7Sign), h7Lord: gn(h7Lord), h7H: h7P.house, h7PSign: rn(h7P.sign), h7Dig: dig(h7P.dignity),
          venH: ven.house, venSign: rn(ven.sign), d9Ven, jupH: jup.house, mTxt, dashaTxt
        }),
        link: `${base}love-match/`
      });
    } else if (id === 'career') {
      const h10Sign = (chart.lagna.sign + 9) % 12, h10Lord = E.SIGN_LORD[h10Sign], h10P = chart.P[h10Lord];
      const in10 = chart.planets.filter(p => p.house === 10).map(p => `${gn(p.name)} (${dig(p.dignity)})`);
      const yg = (rep && rep.analysis && rep.analysis.yogas ? rep.analysis.yogas : []).slice(0, 2).map(y => y.name || y.id).filter(Boolean);
      const jupG = rep && rep.gochar ? rep.gochar.find(g => g.name === 'Jupiter') : null;
      const biz = tx(lang, ([7, 10, 11].includes(h10P.house) || ['Mercury', 'Rahu'].includes(h10Lord)) ? 'car_biz' : 'car_job');
      sections.push({
        title: tx(lang, 'car_t'),
        text: tx(lang, 'car_x', {
          h10Sign: rn(h10Sign), h10Lord: gn(h10Lord), h10H: h10P.house, h10PSign: rn(h10P.sign), h10Dig: dig(h10P.dignity), biz,
          in10: in10.length ? tx(lang, 'car_in10', { list: in10.join(', ') }) : tx(lang, 'car_no10', { lord: gn(h10Lord) }),
          yg: yg.length ? tx(lang, 'car_yg', { list: yg.join(', ') }) : '',
          jup: jupG ? tx(lang, jupG.good ? 'car_jup_g' : 'car_jup_c', { h: jupG.fromMoon }) : '',
          dasha: activeMd ? tx(lang, 'car_dasha', { md: gn(activeMd.lord), ad: activeAd ? ' / ' + gn(activeAd.lord) : '', end: fmtD(activeAd ? activeAd.end : activeMd.end) }) : ''
        }),
        link: `${base}shadbala/`
      });
    } else if (id === 'houses') {
      const hNames = ui.houses;
      const lines = Array.from({ length: 12 }, (_, i) => {
        const sg = (chart.lagna.sign + i) % 12, ld = E.SIGN_LORD[sg];
        const occ = chart.planets.filter(p => p.house === i + 1).map(p => gn(p.name));
        return tx(lang, 'h_line', { n: i + 1, name: hNames[i], sign: rn(sg), lord: gn(ld), lh: chart.P[ld].house, occ: occ.length ? ` · [${occ.join(', ')}]` : '' });
      });
      sections.push({ title: tx(lang, 'h_t1'), text: lines.slice(0, 6).join(' | '), link: base });
      sections.push({ title: tx(lang, 'h_t2'), text: lines.slice(6).join(' | '), link: `${base}shadbala/` });
    } else if (id === 'planets') {
      const good = [], care = [];
      for (const p of E.PLANETS) {
        const pl = chart.P[p], rawD = pl.dignity || 'neutral';
        const tag = `${gn(p)} (${pl.house}, ${rn(pl.sign)}, ${dig(rawD)})`;
        if (['exalt', 'moola', 'own', 'friend'].includes(rawD) && ![6, 8, 12].includes(pl.house)) good.push(tag);
        else care.push(tag);
      }
      sections.push({ title: tx(lang, 'pl_g_t'), text: good.length ? good.join(' · ') : ui.balancedStrength, link: `${base}shadbala/` });
      sections.push({ title: tx(lang, 'pl_c_t'), text: care.length ? tx(lang, 'pl_c_x', { list: care.join(' · ') }) : ui.noAfflicted, link: `${base}ishta-devata/` });
    } else if (id === 'money') {
      const h2Lord = E.SIGN_LORD[(chart.lagna.sign + 1) % 12], h11Lord = E.SIGN_LORD[(chart.lagna.sign + 10) % 12];
      const jup = chart.P.Jupiter, ven = chart.P.Venus;
      sections.push({
        title: tx(lang, 'mon_t'),
        text: tx(lang, 'mon_x', {
          h2Lord: gn(h2Lord), h2H: chart.P[h2Lord].house, h2Sign: rn(chart.P[h2Lord].sign),
          h11Lord: gn(h11Lord), h11H: chart.P[h11Lord].house, h11Sign: rn(chart.P[h11Lord].sign),
          jupH: jup.house, jupSign: rn(jup.sign), jupDig: dig(jup.dignity), venH: ven.house
        }),
        link: `${base}rajayoga/`
      });
    } else if (id === 'health') {
      const h6Lord = E.SIGN_LORD[(chart.lagna.sign + 5) % 12], ll = E.SIGN_LORD[chart.lagna.sign];
      sections.push({
        title: tx(lang, 'hea_t'),
        text: tx(lang, 'hea_x', {
          lagna: rn(chart.lagna.sign), lLord: gn(ll), lH: chart.P[ll].house, lDig: dig(chart.P[ll].dignity),
          moon: rn(chart.P.Moon.sign), nak: nk(chart.P.Moon.nak), h6Lord: gn(h6Lord), h6H: chart.P[h6Lord].house
        }),
        link: `${base}tara-bala/`
      });
    } else if (id === 'education') {
      const h5Lord = E.SIGN_LORD[(chart.lagna.sign + 4) % 12];
      sections.push({
        title: tx(lang, 'edu_t'),
        text: tx(lang, 'edu_x', {
          h5Lord: gn(h5Lord), h5H: chart.P[h5Lord].house, merH: chart.P.Mercury.house,
          merSign: rn(chart.P.Mercury.sign), merDig: dig(chart.P.Mercury.dignity), jupH: chart.P.Jupiter.house
        }),
        link: base
      });
    } else if (id === 'travel') {
      const h9Lord = E.SIGN_LORD[(chart.lagna.sign + 8) % 12], h12Lord = E.SIGN_LORD[(chart.lagna.sign + 11) % 12];
      sections.push({
        title: tx(lang, 'trv_t'),
        text: tx(lang, 'trv_x', {
          h9Lord: gn(h9Lord), h9H: chart.P[h9Lord].house, h12Lord: gn(h12Lord),
          h12H: chart.P[h12Lord].house, rahuH: chart.P.Rahu.house
        }),
        link: `${base}natal-gochar/`
      });
    } else if (id === 'manglik') {
      sections.push({
        title: tx(lang, 'mng_t'),
        text: chart.manglik.present
          ? tx(lang, 'mng_yes', { sev: chart.manglik.severity, marsH: chart.P.Mars.house, marsSign: rn(chart.P.Mars.sign), marsDig: dig(chart.P.Mars.dignity) })
          : tx(lang, 'mng_no', { marsH: chart.P.Mars.house, marsSign: rn(chart.P.Mars.sign) }),
        link: `${base}mangal-dosha/`
      });
    } else if (id === 'sadesati') {
      const ssObj = rep && rep.sadeSati ? rep.sadeSati : null;
      const curP = ssObj && ssObj.periods ? ssObj.periods.find(x => nowMs >= x.start && nowMs <= x.end) : null;
      const nextP = ssObj && ssObj.periods ? ssObj.periods.find(x => x.start > nowMs) : null;
      const satNow = Math.floor(E.transit(nowMs / 86400000 + 2440587.5).lon.Saturn / 30);
      const hMoon = (satNow - chart.P.Moon.sign + 12) % 12 + 1;
      const ss = [12, 1, 2].includes(hMoon)
        ? tx(lang, 'ss_act', {
            phase: tx(lang, hMoon === 12 ? 'ss_p1' : hMoon === 1 ? 'ss_p2' : 'ss_p3'),
            moon: rn(chart.P.Moon.sign),
            cur: curP ? tx(lang, 'ss_cur', { start: fmtD(curP.start), end: fmtD(curP.end) }) : ''
          })
        : (hMoon === 4 || hMoon === 8)
        ? tx(lang, 'ss_dh', { h: hMoon, moon: rn(chart.P.Moon.sign) })
        : tx(lang, 'ss_no', { h: hMoon, moon: rn(chart.P.Moon.sign), next: nextP ? tx(lang, 'ss_next', { start: fmtD(nextP.start) }) : '' });
      sections.push({ title: tx(lang, 'ss_t'), text: ss, link: `${base}sade-sati-calculator/` });
    } else if (id === 'kaalsarp') {
      sections.push({
        title: tx(lang, 'ks_t'),
        text: chart.kaalSarp && chart.kaalSarp.present
          ? tx(lang, 'ks_yes', { type: chart.kaalSarp.type || 'classic', rH: chart.P.Rahu.house, kH: chart.P.Ketu.house })
          : tx(lang, 'ks_no', { rH: chart.P.Rahu.house, kH: chart.P.Ketu.house }),
        link: `${base}sarpa-dosha/`
      });
    } else if (id === 'dasha') {
      const nextAds = activeMd && activeMd.sub ? activeMd.sub.filter(a => a.start > nowMs).slice(0, 2).map(a => `${gn(a.lord)} (${fmtD(a.start)}–${fmtD(a.end)})`) : [];
      sections.push({
        title: tx(lang, 'da_t'),
        text: activeMd ? tx(lang, 'da_x', {
          md: gn(activeMd.lord), ms: fmtD(activeMd.start), me: fmtD(activeMd.end),
          ad: activeAd ? tx(lang, 'da_ad', { lord: gn(activeAd.lord), end: fmtD(activeAd.end) }) : '—',
          next: nextAds.length ? tx(lang, 'da_next', { list: nextAds.join(', ') }) : ''
        }) : ui.dashaFallback,
        link: `${base}dasha-planner/`
      });
    } else if (id === 'remedy') {
      const ll = E.SIGN_LORD[chart.lagna.sign];
      const mantra = (T.L('names.mantra') && T.L('names.mantra')[ll]) || '';
      sections.push({
        title: tx(lang, 'rem_t'),
        text: tx(lang, 'rem_x', { lord: gn(ll), h: chart.P[ll].house, dig: dig(chart.P[ll].dignity), mantra: mantra ? tx(lang, 'rem_m', { mantra }) : '' }),
        link: `${base}ishta-devata/`
      });
    }
  }

  let needTopic = false;
  if (!sections.length) {
    needTopic = true;
    sections.push({ title: tx(lang, 'top_t'), text: tx(lang, 'top_x'), link: base });
  }

  // AI synthesis via Groq for all questions (except when birth details are still required); falls back to No-AI sections on error.
  const groqKey = process.env.GROQ_API_KEY;
  if (groqKey && !needBirth) {
    const ctl = new AbortController(), tmOut = setTimeout(() => ctl.abort(), 9000);
    try {
      const facts = needTopic ? '' : sections.map(s => `${s.title}: ${s.text}`).join('\n');
      const primaryLink = (sections[0] && sections[0].link) || base;
      const sys = [
        `You are Grahavani, an expert Vedic Jyotish (astrology) assistant. Always answer in language code "${lang}" (en=English, hi=Hindi, gu=Gujarati, ta=Tamil, te=Telugu, kn=Kannada).`,
        `Give a clear, detailed, helpful answer directly addressing the user's question. Do not use markdown headings (#) or tables.`,
        chart ? `User Chart: ${rn(chart.lagna.sign)} Lagna, ${rn(chart.P.Moon.sign)} Moon (${nk(chart.P.Moon.nak)}).` : '',
        facts ? `Use ONLY these computed astronomical/chart facts (do not invent planetary positions, dates, or timings):\n${facts}` : 'Answer using classical Vedic Jyotish principles without inventing personal birth chart positions.'
      ].filter(Boolean).join('\n');
      const r = await fetch('https://api.groq.com/openai/v1/chat/completions', {
        method: 'POST',
        signal: ctl.signal,
        headers: { Authorization: `Bearer ${groqKey}`, 'Content-Type': 'application/json' },
        body: JSON.stringify({ model: process.env.GROQ_MODEL || 'minimaxai/minimax-m2.7', messages: [{ role: 'system', content: sys }, { role: 'user', content: q }], max_tokens: 700, temperature: 0.4 })
      });
      if (r.ok) {
        const d = await r.json();
        const ans = d && d.choices && d.choices[0] && d.choices[0].message && d.choices[0].message.content;
        const sumTitles = { en: 'Jyotish Answer', hi: 'ज्योतिष उत्तर', gu: 'જ્યોતિષ જવાબ', ta: 'ஜோதிட பதில்', te: 'జ్యోతిష్య సమాధానం', kn: 'ಜ್ಯೋತಿಷ್ಯ ಉತ್ತರ' };
        if (ans && ans.trim()) {
          needTopic = false;
          sections.splice(0, sections.length, { title: sumTitles[lang] || sumTitles.en, text: ans.trim(), link: primaryLink });
        }
      }
    } catch (e) { /* quota exhausted or timeout: keep deterministic No-AI sections */ } finally { clearTimeout(tmOut); }
  }

  let bento = null;
  if (chart) {
    const nowD = new Date(nowMs + 330 * 60000);
    const panNow = P.day({ year: nowD.getUTCFullYear(), month: nowD.getUTCMonth() + 1, day: nowD.getUTCDate(), lat: birth.lat, lon: birth.lon, tzMinutes: birth.tzMinutes || 330 });
    const rfNow = RF.forDate(nowMs).signs[chart.P.Moon.sign];
    bento = {
      score: Math.min(96, Math.max(48, Math.round(rfNow.stars * 18 + (chart.manglik.present ? 0 : 6)))),
      lagna: rn(chart.lagna.sign),
      moon: rn(chart.P.Moon.sign),
      dasha: activeMd ? `${gn(activeMd.lord)}${activeAd ? ' / ' + gn(activeAd.lord) : ''}` : '—',
      rahu: panNow.polar || !panNow.rahuKaal ? '—' : `${hm(panNow.rahuKaal.start, birth.tzMinutes || 330)}–${hm(panNow.rahuKaal.end, birth.tzMinutes || 330)}`
    };
  }

  const needSign = intents.includes('rashifal') && signHint == null && !chart;
  const signs = needSign ? Array.from({ length: 12 }, (_, i) => ({ en: E.RASHI[i], label: rn(i) })) : null;

  return res.status(200).json({
    ok: true,
    lang,
    ui,
    hasChart: !!chart,
    needBirth,
    needSign,
    needTopic,
    resolvedBirth: birth,
    signs,
    bento,
    chartLabel: chart ? `${rn(chart.lagna.sign)} Lagna · ${rn(chart.P.Moon.sign)} Moon (${nk(chart.P.Moon.nak)})` : null,
    sections,
    suggestions: ['Marriage & 7th house', 'Career & Dasha', 'Am I Manglik or in Sade Sati?', 'Today Panchang & Rahu Kaal', 'Dream meaning']
  });
};
