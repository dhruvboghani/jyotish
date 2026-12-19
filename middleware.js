import { NextResponse } from 'next/server';

export function middleware(req) {
  const host = (req.headers.get('x-forwarded-host') || req.headers.get('host') || '')
    .toLowerCase()
    .split(':')[0];

  if (host === 'www.grahavanii.com') {
    const { pathname, search } = req.nextUrl;
    // keep the trailing slash for pages, but not for files like robots.txt or sitemap.xml
    const path = pathname.endsWith('/') || pathname.includes('.') ? pathname : `${pathname}/`;
    return NextResponse.redirect(`https://grahavanii.com${path}${search}`, 308);
  }
  return NextResponse.next();
}

export const config = {
  matcher: '/((?!_next/static|_next/image|favicon.ico).*)'
};
