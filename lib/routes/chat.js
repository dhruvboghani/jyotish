/* POST /api/chat — Multi-intent, zero-AI Jyotish chatbot powered by engine.js, report.js, panchang.js, rashifal.js & dreams. */
const { body: readBody, rateLimit } = require('../server.js');
const { translator } = require('../i18n-server.js');
const E = require('../engine.js');
const R = require('../report.js');
const P = require('../panchang.js');
const RF = require('../rashifal.js');
const D = require('../seo-data.js');
const DR_LIST = require('../dreams/index.js');

const MONTHS = { jan: 1, feb: 2, mar: 3, apr: 4, may: 5, jun: 6, jul: 7, aug: 8, sep: 9, oct: 10, nov: 11, dec: 12 };
const SIGN_WORDS = [
  ['aries', 'mesha', 'mesh'], ['taurus', 'vrishabha', 'vrishabh'], ['gemini', 'mithuna', 'mithun'],
  ['cancer', 'karka', 'kark'], ['leo', 'simha', 'sinh'], ['virgo', 'kanya'],
  ['libra', 'tula'], ['scorpio', 'vrishchika', 'vrishchik'], ['sagittarius', 'dhanu'],
  ['capricorn', 'makara', 'makar'], ['aquarius', 'kumbha', 'kumbh'], ['pisces', 'meena', 'meen']
];

const INTENTS = [
  ['marriage', /\b(marr|shaadi|shadi|vivah|wife|husband|spouse|partner|love|relationship|divorce|breakup|7th|navamsha|d9)\b|विवाह|शादी|पत्नी|पति|प्रेम/i],
  ['career', /\b(career|job|work|business|vyapar|naukri|promotion|profession|office|10th|karm|income|startup)\b|नौकरी|करियर|व्यापार|व्यवसाय|प्रमोशन/i],
  ['money', /\b(money|wealth|finance|rich|paisa|dhan|property|house|car|investment|debt|loan|2nd|11th)\b|धन|पैसा|संपत्ति|कर्ज/i],
  ['health', /\b(health|sick|disease|illness|rog|medical|stress|mental|sleep|6th|8th|1st)\b|स्वास्थ्य|रोग|बीमारी|तनाव/i],
  ['education', /\b(study|studies|exam|education|college|degree|student|padhai|vidya|5th|4th)\b|पढ़ाई|परीक्षा|शिक्षा/i],
  ['travel', /\b(foreign|abroad|visa|travel|settle|pr|canada|usa|uk|videsh|12th|9th)\b|विदेश|यात्रा/i],
  ['manglik', /\b(manglik|mangal|kuja|dosha|mars)\b|मांगलिक|मंगल दोष/i],
  ['sadesati', /\b(sade\s*sati|sadhesati|shani|saturn|dhaiya|kantak|ashtama)\b|साढ़े\s*साती|साढ़ेसाती|शनि|ढैय्या/i],
  ['kaalsarp', /\b(kaal\s*sarp|kalsarp|ketu)\b|\brahu\b(?!\s*kaal)|काल\s*सर्प|कालसर्प/i],
  ['dasha', /\b(dasha|mahadasha|antardasha|period|timing|when|kab|time|phase|current\s*period)\b|दशा|महादशा|अंतर्दशा|कब/i],
  ['panchang', /\b(panchang|tithi|nakshatra|rahu\s*kaal|rahukaal|muhurat|muhurta|choghadiya|sunrise|sunset|today|aaj)\b|पंचांग|तिथि|नक्षत्र|राहु\s*काल|मुहूर्त|आज/i],
  ['rashifal', /\b(rashifal|horoscope|today|prediction|rashi\s*phal|sign)\b|राशिफल|भविष्यफल/i],
  ['dream', /\b(dream|dreams|sapna|sapne|swapna)\b|सपना|सपने|स्वप्न/i],
  ['remedy', /\b(remedy|remedies|upay|mantra|gem|gemstone|ratna|rudraksha|puja|ishta|devata|donate|daan)\b|उपाय|मंत्र|रत्न|रुद्राक्ष|पूजा|इष्ट/i],
  ['babyname', /\b(baby\s*name|child\s*name|naming|namkaran|naam|syllable|akshar)\b|नामकरण|शिशु नाम|बच्चे का नाम/i]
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
  const lang = ['hi', 'en', 'gu', 'ta', 'te', 'kn'].includes(b.lang) ? b.lang : 'en';
  if (!q) return res.status(400).json({ error: 'Ask a question.' });

  const T = translator(lang), base = T.L('meta.path') || '/';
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
  } else if (b.birth && R.validate(b.birth)) {
    birth = R.clean(b.birth);
  }

  let intents = detectIntents(q);
  if (!intents.length && birth) intents = ['dasha', 'career', 'marriage'];

  const sections = [];
  let needBirth = false;
  const needChart = new Set(['marriage', 'career', 'money', 'health', 'education', 'travel', 'manglik', 'sadesati', 'kaalsarp', 'dasha', 'remedy']);

  let chart = null, rep = null;
  if (birth && intents.some(i => needChart.has(i))) {
    chart = E.compute(birth);
    rep = R.full(birth);
  }

  const nowMs = Date.now();
  const activeMd = chart ? chart.dashas.find(d => nowMs >= d.start && nowMs < d.end) : null;
  const activeAd = activeMd && activeMd.sub ? activeMd.sub.find(a => nowMs >= a.start && nowMs < a.end) : null;

  for (const id of intents) {
    if (id === 'panchang') {
      const c = city || D.CITY.delhi;
      const now = new Date(nowMs + 330 * 60000);
      const pan = P.day({ year: now.getUTCFullYear(), month: now.getUTCMonth() + 1, day: now.getUTCDate(), lat: c.lat, lon: c.lon, tzMinutes: 330 });
      const cn = (c.name && (c.name[lang] || c.name.en)) || c.slug;
      sections.push({
        title: `Today's Panchang (${cn})`,
        text: `Tithi: ${T.t('names.tithi.' + pan.tithi[0].index)} · Nakshatra: ${nk(pan.nakshatra[0].index)} · Sunrise ${hm(pan.sunrise, 330)} · Rahu Kaal ${hm(pan.rahuKaal[0], 330)}–${hm(pan.rahuKaal[1], 330)}${pan.abhijit ? ` · Abhijit ${hm(pan.abhijit[0], 330)}–${hm(pan.abhijit[1], 330)}` : ''}.`,
        link: `${base}panchang/${c.slug}/`
      });
    } else if (id === 'rashifal') {
      const s = signHint != null ? signHint : (chart ? chart.P.Moon.sign : null);
      if (s != null) {
        const rf = RF.forDate(nowMs).signs[s];
        sections.push({
          title: `Today's Rashifal — ${rn(s)}`,
          text: `Overall ${rf.stars}/5 stars (Career ${rf.area.career}/5, Money ${rf.area.money}/5, Love ${rf.area.love}/5, Health ${rf.area.health}/5).${rf.chandrashtama ? ' Note: Chandrashtama today — stay calm and avoid rush.' : ''}`,
          link: `${base}rashifal/${['mesha', 'vrishabha', 'mithuna', 'karka', 'simha', 'kanya', 'tula', 'vrishchika', 'dhanu', 'makara', 'kumbha', 'meena'][s]}/`
        });
      } else {
        sections.push({ title: 'Daily Rashifal', text: 'Select your Moon Sign (Rashi) or enter your birth details to see today\'s personalized Rashifal.', link: `${base}rashifal/` });
      }
    } else if (id === 'dream') {
      const drLang = (() => { try { return require('../dreams/' + lang + '.js'); } catch (e) { return require('../dreams/en.js'); } })();
      const low = q.toLowerCase();
      const match = DR_LIST.find(([slug]) => low.includes(slug.replace(/-/g, ' ')) || (drLang[slug] && low.includes(drLang[slug][0].toLowerCase())));
      if (match) {
        const [slug, , tone] = match;
        const [name, meaning, advice] = drLang[slug] || require('../dreams/en.js')[slug];
        sections.push({ title: `Dream: ${name} (${tone})`, text: `${meaning} Advice: ${advice}`, link: `${base}dreams/${slug}/` });
      } else {
        sections.push({ title: 'Swapna Shastra (Dream Meanings)', text: 'Browse 120+ dream interpretations (snake, fish, water, flying, teeth, temple, wedding, money) in Swapna Shastra.', link: `${base}dreams/` });
      }
    } else if (id === 'babyname') {
      const sText = chart ? `For Moon Nakshatra ${nk(chart.P.Moon.nak)} (Pada ${chart.P.Moon.pada}), auspicious starting syllable is "${chart.avakahada.syllable}".` : 'Enter birth date & time to find the exact Janma Nakshatra and starting syllable (Namakshara).';
      sections.push({ title: 'Vedic Baby Names', text: sText, link: `${base}names/` });
    } else if (!chart) {
      needBirth = true;
      sections.push({
        title: 'Enter Birth Details',
        text: 'Enter your birth date, time & city below to get your personalized answer right here.',
        link: base
      });
      break;
    } else if (id === 'marriage') {
      const h7Sign = (chart.lagna.sign + 6) % 12;
      const h7Lord = E.SIGN_LORD[h7Sign];
      const ven = chart.P.Venus, jup = chart.P.Jupiter;
      const mTxt = chart.manglik.present ? `Manglik Dosha is present (${chart.manglik.severity}).` : 'No Manglik Dosha.';
      sections.push({
        title: 'Marriage & Relationships (7th House)',
        text: `7th house is ${rn(h7Sign)} (lord ${gn(h7Lord)} in house ${chart.P[h7Lord].house}). Venus is in house ${ven.house} (${rn(ven.sign)}), Jupiter in house ${jup.house}. ${mTxt}${activeMd ? ` Current Dasha: ${gn(activeMd.lord)}${activeAd ? '/' + gn(activeAd.lord) : ''}.` : ''}`,
        link: `${base}love-match/`
      });
    } else if (id === 'career') {
      const h10Sign = (chart.lagna.sign + 9) % 12;
      const h10Lord = E.SIGN_LORD[h10Sign];
      const in10 = chart.planets.filter(p => p.house === 10).map(p => gn(p.name));
      sections.push({
        title: 'Career & Profession (10th House)',
        text: `10th house is ${rn(h10Sign)} (lord ${gn(h10Lord)} in house ${chart.P[h10Lord].house}).${in10.length ? ` Planets in 10th: ${in10.join(', ')}.` : ''}${activeMd ? ` Active Dasha: ${gn(activeMd.lord)}${activeAd ? ' / ' + gn(activeAd.lord) : ''} (until ${fmtD(activeAd ? activeAd.end : activeMd.end)}).` : ''}`,
        link: `${base}shadbala/`
      });
    } else if (id === 'money') {
      const h2Lord = E.SIGN_LORD[(chart.lagna.sign + 1) % 12];
      const h11Lord = E.SIGN_LORD[(chart.lagna.sign + 10) % 12];
      sections.push({
        title: 'Wealth & Finance (2nd & 11th Houses)',
        text: `2nd house lord ${gn(h2Lord)} is in house ${chart.P[h2Lord].house}; 11th house (gains) lord ${gn(h11Lord)} is in house ${chart.P[h11Lord].house}. Jupiter is placed in house ${chart.P.Jupiter.house} (${rn(chart.P.Jupiter.sign)}).`,
        link: `${base}rajayoga/`
      });
    } else if (id === 'health') {
      const h6Lord = E.SIGN_LORD[(chart.lagna.sign + 5) % 12];
      sections.push({
        title: 'Health & Vitality (Lagna & 6th House)',
        text: `Lagna is ${rn(chart.lagna.sign)}, Moon in ${rn(chart.P.Moon.sign)} (${nk(chart.P.Moon.nak)}). 6th lord ${gn(h6Lord)} is in house ${chart.P[h6Lord].house}.`,
        link: `${base}tara-bala/`
      });
    } else if (id === 'education') {
      const h5Lord = E.SIGN_LORD[(chart.lagna.sign + 4) % 12];
      sections.push({
        title: 'Education & Intellect (4th & 5th Houses)',
        text: `5th house lord ${gn(h5Lord)} is in house ${chart.P[h5Lord].house}. Mercury is in house ${chart.P.Mercury.house} (${rn(chart.P.Mercury.sign)}), Jupiter in house ${chart.P.Jupiter.house}.`,
        link: base
      });
    } else if (id === 'travel') {
      const h9Lord = E.SIGN_LORD[(chart.lagna.sign + 8) % 12];
      const h12Lord = E.SIGN_LORD[(chart.lagna.sign + 11) % 12];
      sections.push({
        title: 'Travel & Foreign Settlement (9th & 12th Houses)',
        text: `9th lord ${gn(h9Lord)} is in house ${chart.P[h9Lord].house}; 12th lord ${gn(h12Lord)} is in house ${chart.P[h12Lord].house}. Rahu is in house ${chart.P.Rahu.house}.`,
        link: `${base}natal-gochar/`
      });
    } else if (id === 'manglik') {
      sections.push({
        title: 'Manglik Dosha Check',
        text: chart.manglik.present ? `Manglik Dosha is present (${chart.manglik.severity}) — Mars in house ${chart.P.Mars.house} (${rn(chart.P.Mars.sign)}). Check Ashtakoota exceptions before matching.` : `No Manglik Dosha — Mars is in house ${chart.P.Mars.house} (${rn(chart.P.Mars.sign)}).`,
        link: `${base}mangal-dosha/`
      });
    } else if (id === 'sadesati') {
      const satNow = Math.floor(E.transit(nowMs / 86400000 + 2440587.5).lon.Saturn / 30);
      const hMoon = (satNow - chart.P.Moon.sign + 12) % 12 + 1;
      const ss = [12, 1, 2].includes(hMoon) ? `Sade Sati active (${hMoon === 12 ? 'Rising 12th' : hMoon === 1 ? 'Peak 1st' : 'Setting 2nd'} from Moon)` : (hMoon === 4 || hMoon === 8) ? `Shani Dhaiya active (${hMoon}th from Moon)` : `No Sade Sati or Dhaiya active right now (Saturn is ${hMoon}th from your Moon ${rn(chart.P.Moon.sign)}).`;
      sections.push({ title: 'Shani Sade Sati Status', text: ss, link: `${base}sade-sati-calculator/` });
    } else if (id === 'kaalsarp') {
      sections.push({
        title: 'Kaal Sarp Yoga Check',
        text: chart.kaalSarp && chart.kaalSarp.present ? `Kaal Sarp pattern detected (${chart.kaalSarp.type || 'classic'} axis between Rahu in house ${chart.P.Rahu.house} and Ketu in house ${chart.P.Ketu.house}).` : `No Kaal Sarp Yoga in this chart (Rahu in house ${chart.P.Rahu.house}, Ketu in house ${chart.P.Ketu.house}).`,
        link: `${base}sarpa-dosha/`
      });
    } else if (id === 'dasha') {
      sections.push({
        title: 'Active Vimshottari Dasha',
        text: activeMd ? `Mahadasha: ${gn(activeMd.lord)} (${fmtD(activeMd.start)} → ${fmtD(activeMd.end)})${activeAd ? ` · Antardasha: ${gn(activeAd.lord)} (until ${fmtD(activeAd.end)})` : ''}.` : 'Dasha timeline computed for your birth chart.',
        link: `${base}dasha-planner/`
      });
    } else if (id === 'remedy') {
      const ll = E.SIGN_LORD[chart.lagna.sign];
      const mantra = (T.L('names.mantra') && T.L('names.mantra')[ll]) || '';
      sections.push({
        title: 'Vedic Remedies & Mantra',
        text: `Lagna Lord is ${gn(ll)} (house ${chart.P[ll].house}).${mantra ? ` Chanting "${mantra}" (108×) strengthens your Lagna.` : ''} You can also check your Ishta Devata and Rashi Ratna.`,
        link: `${base}ishta-devata/`
      });
    }
  }

  if (!sections.length) {
    sections.push({
      title: 'How I Can Help',
      text: 'Ask about Marriage, Career, Money, Health, Manglik Dosha, Sade Sati, Dasha timing, Today\'s Panchang/Rahu Kaal, or Dream Meanings. For chart questions, include your DOB, time & city (e.g. "15-08-1995 10:30 AM Delhi") or generate your Kundali first.',
      link: base
    });
  }

  // Optional AI synthesis via freemodel.in when FREEMODEL_API_KEY is set and has quota; falls back cleanly to No-AI sections.
  const fmKey = process.env.FREEMODEL_API_KEY;
  if (fmKey && q.length > 18) {
    const ctl = new AbortController(), tmOut = setTimeout(() => ctl.abort(), 6000);
    try {
      const facts = sections.map(s => `${s.title}: ${s.text}`).join('\n');
      const sys = `You are Grahavani Jyotish assistant. Answer in ${lang} using ONLY these computed facts (do not invent positions or dates):\n${chart ? `Chart: ${rn(chart.lagna.sign)} Lagna, ${rn(chart.P.Moon.sign)} Moon (${nk(chart.P.Moon.nak)})\n` : ''}${facts}`;
      const r = await fetch('https://freemodel.in/v1/chat/completions', {
        method: 'POST',
        signal: ctl.signal,
        headers: { Authorization: `Bearer ${fmKey}`, 'Content-Type': 'application/json' },
        body: JSON.stringify({ model: process.env.FREEMODEL_MODEL || 'grok-4.7', messages: [{ role: 'system', content: sys }, { role: 'user', content: q }], max_tokens: 320 })
      });
      if (r.ok) {
        const d = await r.json();
        const ans = d && d.choices && d.choices[0] && d.choices[0].message && d.choices[0].message.content;
        if (ans) sections.unshift({ title: 'Jyotish Summary', text: ans.trim() });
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
      rahu: panNow.polar ? '—' : `${hm(panNow.rahuKaal[0], birth.tzMinutes || 330)}–${hm(panNow.rahuKaal[1], birth.tzMinutes || 330)}`
    };
  }

  return res.status(200).json({
    ok: true,
    hasChart: !!chart,
    needBirth,
    bento,
    chartLabel: chart ? `${rn(chart.lagna.sign)} Lagna · ${rn(chart.P.Moon.sign)} Moon (${nk(chart.P.Moon.nak)})` : null,
    sections,
    suggestions: ['Marriage & 7th house', 'Career & Dasha', 'Am I Manglik or in Sade Sati?', 'Today Panchang & Rahu Kaal', 'Dream meaning']
  });
};
