import { createRequire } from 'module';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

const require = createRequire(import.meta.url);

export async function GET() {
  const seo = require('../../lib/routes/seo.js');
  let statusCode = 200;
  const headers = new Headers();
  let body = '';
  const res = {
    setHeader(k, v) { headers.set(k, String(v)); },
    status(c) { statusCode = c; return this; },
    send(b) { body = b; return this; },
    end(b) { body = b || ''; return this; }
  };
  await seo({ url: '/api/seo?t=sitemap', query: { t: 'sitemap' }, headers: {} }, res);
  return new Response(body, { status: statusCode, headers });
}
