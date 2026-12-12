// POST /api/log { events: [...], token? }  — activity log (page views, tool use, sign-ins, errors)
// Sent with navigator.sendBeacon (text/plain body, so no CORS preflight). The approximate location comes from
// edge headers (Vercel/Cloudflare) or a cached IP geo lookup on Node hosts; no IP address is stored. The account is set by the database from the session token.
const { createClient } = require('@supabase/supabase-js');
const { body: readBody, rateLimit } = require('../server.js');

const URL_ = process.env.SUPABASE_URL, KEY = process.env.SUPABASE_PUBLISHABLE_KEY || process.env.SUPABASE_ANON_KEY;
const hdr = (req, k) => { const v = req.headers[k]; if (!v) return null; try { return decodeURIComponent(String(v)).slice(0, 80); } catch (e) { return String(v).slice(0, 80); } };
let ANON_CLIENT = null;
const client = token => {
  if (!token) return ANON_CLIENT || (ANON_CLIENT = createClient(URL_, KEY, { auth: { persistSession: false, autoRefreshToken: false } }));
  return createClient(URL_, KEY, { auth: { persistSession: false, autoRefreshToken: false }, global: { headers: { Authorization: 'Bearer ' + token } } });
};

const GEO_CACHE = new Map();
const GEO_TTL = 24 * 60 * 60 * 1000;
const isPrivateIp = ip => !ip || ip === 'unknown' || /^(127\.|10\.|192\.168\.|172\.(1[6-9]|2\d|3[01])\.|::1$|fc|fd|fe80:)/i.test(ip);
const clientIp = req => {
  const raw = req.headers['cf-connecting-ip'] || req.headers['x-real-ip'] || req.headers['x-forwarded-for'] || (req.socket && req.socket.remoteAddress) || '';
  for (const part of String(raw).split(',')) {
    const ip = part.trim().replace(/^::ffff:/, '');
    if (ip && !isPrivateIp(ip)) return ip;
  }
  return '';
};
async function lookupGeo(ip) {
  if (!ip) return null;
  const now = Date.now(), hit = GEO_CACHE.get(ip);
  if (hit && now - hit.t < GEO_TTL) return hit.v;
  const ctl = new AbortController(), timer = setTimeout(() => ctl.abort(), 1200);
  try {
    const r = await fetch(`http://ip-api.com/json/${encodeURIComponent(ip)}?fields=status,countryCode,regionName,city`, { signal: ctl.signal });
    if (r.ok) {
      const d = await r.json();
      if (d && d.status === 'success') {
        const v = {
          country: d.countryCode ? String(d.countryCode).slice(0, 80) : null,
          region: d.regionName ? String(d.regionName).slice(0, 80) : null,
          city: d.city ? String(d.city).slice(0, 80) : null
        };
        if (GEO_CACHE.size > 5000) GEO_CACHE.clear();
        GEO_CACHE.set(ip, { t: now, v });
        return v;
      }
    }
  } catch (e) { /* timeout or network error: skip geo */ } finally { clearTimeout(timer); }
  return null;
}

module.exports = async (req, res) => {
  res.setHeader('Cache-Control', 'no-store');
  if (req.method !== 'POST') { res.setHeader('Allow', 'POST'); return res.status(405).json({ error: 'Use POST' }); }
  if (!rateLimit(req, res, { limit: 120, key: 'log' })) return;
  if (!URL_ || !KEY) return res.status(204).end();
  const b = readBody(req) || {};
  const events = Array.isArray(b.events) ? b.events.slice(0, 25).filter(e => e && typeof e === 'object' && typeof e.event === 'string') : [];
  if (!events.length) return res.status(204).end();
  const ua = String(req.headers['user-agent'] || '');
  if (/bot|crawl|spider|slurp|preview|headless|lighthouse/i.test(ua)) return res.status(204).end(); // search engines and link previews
  const token = typeof b.token === 'string' && b.token.length < 4000 ? b.token : (req.headers.authorization || '').replace(/^Bearer\s+/i, '') || null;
  let country = hdr(req, 'x-vercel-ip-country') || hdr(req, 'cf-ipcountry') || hdr(req, 'x-country');
  let region = hdr(req, 'x-vercel-ip-country-region') || hdr(req, 'cf-region') || hdr(req, 'x-region');
  let city = hdr(req, 'x-vercel-ip-city') || hdr(req, 'cf-ipcity') || hdr(req, 'x-city');
  if (!country || !city) {
    const g = await lookupGeo(clientIp(req));
    if (g) { country = country || g.country; region = region || g.region; city = city || g.city; }
  }
  const args = { p_events: events, p_country: country, p_region: region, p_city: city };
  try {
    let { error } = await client(token).rpc('log_activity', args);
    if (error && token) ({ error } = await client(null).rpc('log_activity', args)); // expired session: still keep the event, without the account
    if (error) console.warn('log_activity', error.message);
  } catch (e) { console.warn('log_activity', e.message); }
  return res.status(204).end();
};
