import { createRequire } from 'module';

const require = createRequire(import.meta.url);
const { BUILD } = require('../lib/site.js');

export const metadata = {
  title: 'Grahavani'
};

export const viewport = {
  themeColor: '#16173B',
  width: 'device-width',
  initialScale: 1,
  viewportFit: 'cover'
};

export default function RootLayout({ children }) {
  return (
    <html lang="hi" suppressHydrationWarning>
      <head>
        <meta name="msvalidate.01" content={process.env.BING_SITE_VERIFICATION || 'FB5281CB6A82F7D54D3D10A6B0A20355'} />
        <meta name="p:domain_verify" content="d3f72e80ce3f7063ebc096bbdd970ecf" />
        <meta name="yandex-verification" content="3497827564e4d43e" />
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
            __html: `(function(c,l,a,r,i,t,y){c[a]=c[a]||function(){(c[a].q=c[a].q||[]).push(arguments)};t=l.createElement(r);t.async=1;t.src="https://www.clarity.ms/tag/"+i;y=l.getElementsByTagName(r)[0];y.parentNode.insertBefore(t,y);})(window,document,"clarity","script","1008bxoxpfx");`
          }}
        />
        <script
          async
          src="https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=ca-pub-8829216905817441"
          crossOrigin="anonymous"
        />
        <script async src="https://www.googletagmanager.com/gtm.js?id=GTM-K6RMM575" />
        <script
          dangerouslySetInnerHTML={{
            __html: `window.dataLayer = window.dataLayer || []; function gtag(){dataLayer.push(arguments);} gtag('js', new Date());`
          }}
        />
      </head>
      <body suppressHydrationWarning>{children}</body>
    </html>
  );
}
