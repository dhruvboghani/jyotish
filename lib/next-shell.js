import { createRequire } from 'module';
import { notFound } from 'next/navigation';

const require = createRequire(import.meta.url);
const { BUILD, ALL } = require('./site.js');
const { resolveRoute, buildMetadata, renderPageFragments } = require('./next-page.js');

export function makeRootLayout(lang) {
  const htmlLang = (ALL[lang] && ALL[lang].meta.htmlLang) || lang;
  return function RootLayout({ children }) {
    return (
      <html lang={htmlLang} suppressHydrationWarning>
        <head>
          <meta charSet="utf-8" />
          <meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover" />
          <meta name="msvalidate.01" content="FB5281CB6A82F7D54D3D10A6B0A20355" />
          <link rel="icon" href="/favicon.svg" type="image/svg+xml" />
          <link rel="manifest" href="/manifest.webmanifest" />
          <link rel="apple-touch-icon" href="/apple-touch-icon.png" />
          <link rel="preconnect" href="https://fonts.googleapis.com" />
          <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
          <link rel="preconnect" href="https://cdn.jsdelivr.net" crossOrigin="anonymous" />
          <link rel="stylesheet" href={`/assets/styles.css?v=${BUILD}`} />
          <script
            type="text/javascript"
            dangerouslySetInnerHTML={{
              __html: `(function(c,l,a,r,i,t,y){c[a]=c[a]||function(){(c[a].q=c[a].q||[]).push(arguments)};t=l.createElement(r);t.async=1;t.src="https://www.clarity.ms/tag/"+i;y=l.getElementsByTagName(r)[0];y.parentNode.insertBefore(t,y);})(window,document,"clarity","script","znw611u4af");`
            }}
          />
          <script
            async
            src="https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=ca-pub-8829216905817441"
            crossOrigin="anonymous"
          />
        </head>
        <body suppressHydrationWarning>{children}</body>
      </html>
    );
  };
}

export function makePageHandlers(prefixLang) {
  const toParts = (slug) => {
    const arr = Array.isArray(slug) ? slug.filter(Boolean) : [];
    return prefixLang && prefixLang !== 'hi' ? [prefixLang, ...arr] : arr;
  };

  async function generateMetadata({ params }) {
    const { slug } = await params;
    const resolved = await resolveRoute(toParts(slug));
    if (!resolved) return { title: '404 | Grahavani', robots: { index: false, follow: true } };
    return buildMetadata(resolved.lang, resolved.pg);
  }

  async function DynamicPage({ params }) {
    const { slug } = await params;
    const resolved = await resolveRoute(toParts(slug));
    if (!resolved) notFound();

    const f = renderPageFragments(resolved.lang, resolved.pg);
    return (
      <>
        {f.fontHref ? <link rel="stylesheet" href={f.fontHref} /> : null}
        {f.rootCss ? <style suppressHydrationWarning dangerouslySetInnerHTML={{ __html: f.rootCss }} /> : null}
        {f.jsonLd ? <script type="application/ld+json" suppressHydrationWarning dangerouslySetInnerHTML={{ __html: f.jsonLd }} /> : null}
        {f.i18nSrc ? <script defer src={f.i18nSrc} /> : null}
        <script
          suppressHydrationWarning
          dangerouslySetInnerHTML={{
            __html: `document.documentElement.lang=${JSON.stringify(f.langHtml)};document.body.className=${JSON.stringify(f.bodyClass)};`
          }}
        />
        <div suppressHydrationWarning dangerouslySetInnerHTML={{ __html: f.contentHtml }} />
        {f.scriptUrls.map((src) => (
          <script key={src} defer src={src} />
        ))}
      </>
    );
  }

  return { generateMetadata, DynamicPage };
}
