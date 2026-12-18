import { createRequire } from 'module';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';
export const maxDuration = 60;

const require = createRequire(import.meta.url);

const ROUTES = {
  kundali: () => require('../../../lib/routes/kundali.js'),
  panchang: () => require('../../../lib/routes/panchang.js'),
  calendar: () => require('../../../lib/routes/calendar.js'),
  rashifal: () => require('../../../lib/routes/rashifal.js'),
  match: () => require('../../../lib/routes/match.js'),
  share: () => require('../../../lib/routes/share.js'),
  signup: () => require('../../../lib/routes/signup.js'),
  names: () => require('../../../lib/routes/names.js'),
  muhurta: () => require('../../../lib/routes/muhurta.js'),
  family: () => require('../../../lib/routes/family.js'),
  ics: () => require('../../../lib/routes/ics.js'),
  vrat: () => require('../../../lib/routes/vrat.js'),
  festival: () => require('../../../lib/routes/festival.js'),
  eclipses: () => require('../../../lib/routes/eclipses.js'),
  'cron-morning': () => require('../../../lib/routes/cron-morning.js'),
  prashna: () => require('../../../lib/routes/prashna.js'),
  tithi: () => require('../../../lib/routes/tithi.js'),
  varshaphal: () => require('../../../lib/routes/varshaphal.js'),
  'cron-reminders': () => require('../../../lib/routes/cron-reminders.js'),
  'push-test': () => require('../../../lib/routes/push-test.js'),
  seo: () => require('../../../lib/routes/seo.js'),
  log: () => require('../../../lib/routes/log.js'),
  ask: () => require('../../../lib/routes/ask.js'),
  social: () => require('../../../lib/routes/social.js'),
  face: () => require('../../../lib/routes/face.js'),
  palm: () => require('../../../lib/routes/palm.js'),
  divination: () => require('../../../lib/routes/divination.js'),
  chat: () => require('../../../lib/routes/chat.js')
};

const APP_ORIGINS = new Set(['https://localhost', 'http://localhost', 'capacitor://localhost']);

function corsHeaders(req) {
  const o = req.headers.get('origin');
  if (!o || !APP_ORIGINS.has(o)) return {};
  return {
    'Access-Control-Allow-Origin': o,
    Vary: 'Origin',
    'Access-Control-Allow-Headers': 'Content-Type, Authorization, X-KG-Free',
    'Access-Control-Allow-Methods': 'GET, POST, DELETE, OPTIONS',
    'Access-Control-Expose-Headers': 'X-KG-Free, X-Bands',
    'Access-Control-Max-Age': '86400'
  };
}

async function handle(request, context) {
  const params = await context.params;
  const name = String((params && params.fn) || '').replace(/\/+$/, '');
  const extraCors = corsHeaders(request);

  if (request.method === 'OPTIONS') {
    return new Response(null, { status: 204, headers: extraCors });
  }

  const load = Object.prototype.hasOwnProperty.call(ROUTES, name) && ROUTES[name];
  if (!load) {
    return Response.json({ error: 'Not found' }, { status: 404, headers: { 'Cache-Control': 'no-store', ...extraCors } });
  }

  const u = new URL(request.url);
  const query = Object.fromEntries(u.searchParams.entries());
  const headers = {};
  request.headers.forEach((v, k) => { headers[k.toLowerCase()] = v; });

  let body = null;
  if (request.method !== 'GET' && request.method !== 'HEAD') {
    try {
      const txt = await request.text();
      if (txt) {
        try { body = JSON.parse(txt); } catch { body = txt; }
      }
    } catch { }
  }

  const req = {
    method: request.method,
    url: u.pathname + u.search,
    headers,
    query,
    body,
    socket: { remoteAddress: headers['x-forwarded-for'] || headers['x-real-ip'] || '' }
  };

  let statusCode = 200;
  const resHeaders = new Headers(extraCors);
  let outBody = null;
  let settled = false;

  await new Promise((resolve) => {
    const finish = (data) => {
      if (settled) return;
      settled = true;
      outBody = data;
      resolve();
    };
    const res = {
      statusCode: 200,
      setHeader(k, v) { resHeaders.set(k, String(v)); },
      getHeader(k) { return resHeaders.get(k); },
      status(code) { statusCode = code; this.statusCode = code; return this; },
      json(obj) {
        if (!resHeaders.has('Content-Type')) resHeaders.set('Content-Type', 'application/json; charset=utf-8');
        finish(JSON.stringify(obj));
        return this;
      },
      send(data) {
        if (data && typeof data === 'object' && !Buffer.isBuffer(data) && !(data instanceof Uint8Array)) {
          return this.json(data);
        }
        finish(data == null ? '' : data);
        return this;
      },
      end(data) {
        finish(data == null ? null : data);
        return this;
      }
    };

    Promise.resolve(load()(req, res)).then(() => {
      if (!settled) finish(null);
    }).catch((err) => {
      console.error('API route error:', name, err);
      statusCode = 500;
      resHeaders.set('Content-Type', 'application/json; charset=utf-8');
      finish(JSON.stringify({ error: 'Internal server error' }));
    });
  });

  if (statusCode === 204 || statusCode === 304) outBody = null;
  return new Response(outBody, { status: statusCode, headers: resHeaders });
}

export const GET = handle;
export const POST = handle;
export const PUT = handle;
export const PATCH = handle;
export const DELETE = handle;
export const OPTIONS = handle;
