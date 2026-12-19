import { NextResponse } from 'next/server';

export function middleware(req) {
  const host = (req.headers.get('host') || '').split(':')[0];
  if (host === 'www.grahavanii.com') {
    const target = new URL(req.url); // keeps the exact path, incl. trailing slash
    target.protocol = 'https:';
    target.host = 'grahavanii.com';
    target.port = '';
    return NextResponse.redirect(target, 308);
  }
  return NextResponse.next();
}
