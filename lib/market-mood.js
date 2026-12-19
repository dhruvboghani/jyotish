/* Share Market Rashifal calculation engine (sidereal Lahiri, IST, Mumbai sunrise).
   Reuses lib/engine.js, lib/panchang.js, and config/market-mood-rules.js. */
const fs = require('fs');
const path = require('path');
const E = require('./engine.js');
const P = require('./panchang.js');
const RULES = require('../config/market-mood-rules.js');

const IST_OFFSET = 330 * 60000;
const HOLIDAY_CACHE = {};

function loadHolidays(year) {
  if (HOLIDAY_CACHE[year]) return HOLIDAY_CACHE[year];
  const tries = [
    path.join(process.cwd(), 'data', `nse-holidays-${year}.json`),
    path.join(__dirname, '..', 'data', `nse-holidays-${year}.json`)
  ];
  for (const file of tries) {
    try {
      const raw = JSON.parse(fs.readFileSync(file, 'utf8'));
      HOLIDAY_CACHE[year] = new Set(Array.isArray(raw.holidays) ? raw.holidays.map(h => h.date || h) : []);
      return HOLIDAY_CACHE[year];
    } catch (e) {}
  }
  HOLIDAY_CACHE[year] = new Set();
  return HOLIDAY_CACHE[year];
}

function toIstParts(ms) {
  const d = new Date(ms + IST_OFFSET);
  return {
    year: d.getUTCFullYear(),
    month: d.getUTCMonth() + 1,
    day: d.getUTCDate(),
    weekday: d.getUTCDay(),
    hour: d.getUTCHours(),
    minute: d.getUTCMinutes(),
    iso: d.toISOString().slice(0, 10)
  };
}

function istToMs(dateIso, hhmm) {
  const [y, m, d] = dateIso.split('-').map(Number);
  const [hh, mm] = (hhmm || '09:15').split(':').map(Number);
  return Date.UTC(y, m - 1, d, hh, mm, 0) - IST_OFFSET;
}

function hmIst(ms) {
  const p = toIstParts(ms);
  return `${String(p.hour).padStart(2, '0')}:${String(p.minute).padStart(2, '0')}`;
}

function moonHouse(moonSign, signIndex) {
  return ((moonSign - signIndex + 12) % 12) + 1;
}

function panchangForDate(dateIso) {
  const [year, month, day] = dateIso.split('-').map(Number);
  const { lat, lon, tzMinutes } = RULES.city;
  return P.day({ year, month, day, lat, lon, tzMinutes });
}

function moonSignAt(ms) {
  const jd = ms / 86400000 + 2440587.5;
  return Math.floor(E.transit(jd).lon.Moon / 30);
}

function detectMoonChange(dateIso) {
  const openMs = istToMs(dateIso, RULES.market.open);
  const closeMs = istToMs(dateIso, RULES.market.close);
  const startSign = moonSignAt(openMs);
  const endSign = moonSignAt(closeMs);
  if (startSign === endSign) {
    return { changed: false, startSign, endSign: startSign, changeTime: null };
  }
  // Binary search within market hours to the nearest minute
  let lo = openMs, hi = closeMs;
  while (hi - lo > 60000) {
    const mid = Math.floor((lo + hi) / 2);
    if (moonSignAt(mid) === startSign) lo = mid;
    else hi = mid;
  }
  return { changed: true, startSign, endSign, changeTime: hmIst(hi) };
}

function isTradingDay(dateIso) {
  const ms = istToMs(dateIso, '12:00');
  const p = toIstParts(ms);
  if (p.weekday === 0 || p.weekday === 6) return { open: false, reason: 'weekend' };
  if (loadHolidays(p.year).has(dateIso)) return { open: false, reason: 'holiday' };
  return { open: true, reason: 'trading_day' };
}

function nextSession(dateIso) {
  let ms = istToMs(dateIso, '12:00');
  for (let i = 1; i <= 14; i++) {
    ms += 86400000;
    const iso = toIstParts(ms).iso;
    if (isTradingDay(iso).open) return iso;
  }
  return dateIso;
}

function marketStatus(dateIso, nowMs = Date.now()) {
  const day = isTradingDay(dateIso);
  if (!day.open) {
    return { status: 'closed', reason: day.reason, date: dateIso, nextSession: nextSession(dateIso) };
  }
  const nowParts = toIstParts(nowMs);
  if (nowParts.iso !== dateIso) {
    return { status: 'scheduled', reason: 'trading_day', date: dateIso, nextSession: dateIso };
  }
  const mins = nowParts.hour * 60 + nowParts.minute;
  if (mins >= 9 * 60 && mins < RULES.market.openMin) return { status: 'pre-open', reason: 'pre_open', date: dateIso, nextSession: dateIso };
  if (mins >= RULES.market.openMin && mins <= RULES.market.closeMin) return { status: 'open', reason: 'market_hours', date: dateIso, nextSession: dateIso };
  return { status: 'closed', reason: 'after_hours', date: dateIso, nextSession: nextSession(dateIso) };
}

function moodForDay(dateIso, signIndex) {
  const pan = panchangForDate(dateIso);
  const paksha = pan.tithi[0].index < 15 ? 0 : 1; // 0 = Shukla, 1 = Krishna
  const mc = detectMoonChange(dateIso);
  const house = moonHouse(mc.startSign, signIndex);
  const eval1 = RULES.evaluateMood(house, paksha);
  const result = {
    date: dateIso,
    signIndex,
    moonSign: mc.startSign,
    house,
    paksha,
    label: eval1.label,
    reasonKey: eval1.reasonKey,
    changed: mc.changed
  };
  if (mc.changed) {
    const house2 = moonHouse(mc.endSign, signIndex);
    const eval2 = RULES.evaluateMood(house2, paksha);
    result.afterChange = {
      time: mc.changeTime,
      moonSign: mc.endSign,
      house: house2,
      label: eval2.label,
      reasonKey: eval2.reasonKey
    };
  }
  return result;
}

function marketTimeline(dateIso) {
  const pan = panchangForDate(dateIso);
  const openMs = istToMs(dateIso, RULES.market.open);
  const closeMs = istToMs(dateIso, RULES.market.close);
  const slots = [];
  const overlaps = (aS, aE, b) => b && aS < b.end && aE > b.start;
  for (const h of pan.hora || []) {
    if (h.end <= openMs || h.start >= closeMs) continue;
    const s = Math.max(h.start, openMs);
    const e = Math.min(h.end, closeMs);
    const planet = h.lord || h.planet || h.name;
    const isFav = RULES.horaTradition.favourable.includes(planet);
    const isCau = RULES.horaTradition.cautious.includes(planet);
    const rahu = overlaps(s, e, pan.rahuKaal);
    const yama = overlaps(s, e, pan.yamaganda);
    const guli = overlaps(s, e, pan.gulika);
    const note = rahu || isCau ? 'caution' : isFav ? 'favourable' : 'neutral';
    slots.push({
      start: hmIst(s),
      end: hmIst(e),
      planet,
      note,
      rahuKaal: rahu,
      yamaganda: yama,
      gulika: guli
    });
  }
  return {
    date: dateIso,
    sunrise: hmIst(pan.sunrise),
    sunset: hmIst(pan.sunset),
    rahuKaal: pan.rahuKaal ? `${hmIst(pan.rahuKaal.start)}–${hmIst(pan.rahuKaal.end)}` : '—',
    yamaganda: pan.yamaganda ? `${hmIst(pan.yamaganda.start)}–${hmIst(pan.yamaganda.end)}` : '—',
    gulika: pan.gulika ? `${hmIst(pan.gulika.start)}–${hmIst(pan.gulika.end)}` : '—',
    slots
  };
}

function weekDaysFrom(dateIso) {
  const base = toIstParts(istToMs(dateIso, '12:00'));
  // Move to Monday of the current week
  const back = base.weekday === 0 ? 6 : base.weekday - 1;
  const monMs = istToMs(dateIso, '12:00') - back * 86400000;
  return Array.from({ length: 5 }, (_, i) => toIstParts(monMs + i * 86400000).iso);
}

function weeklyMood(dateIso, signIndex) {
  return weekDaysFrom(dateIso).map(iso => ({
    ...moodForDay(iso, signIndex),
    trading: isTradingDay(iso)
  }));
}

function allSignsMood(dateIso) {
  return Array.from({ length: 12 }, (_, s) => moodForDay(dateIso, s));
}

module.exports = {
  moonHouse,
  moonSignAt,
  detectMoonChange,
  isTradingDay,
  nextSession,
  marketStatus,
  moodForDay,
  marketTimeline,
  weekDaysFrom,
  weeklyMood,
  allSignsMood,
  toIstParts,
  istToMs,
  hmIst
};
