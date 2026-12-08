import { createRequire } from 'module';

const require = createRequire(import.meta.url);
const { renderPageFragments } = require('../lib/next-page.js');
const { ALL, url } = require('../lib/site.js');

export default function NotFound() {
  const L = ALL.hi;
  const pg = {
    id: 'notfound',
    slug: '',
    title: L.seo.cp.allCities,
    desc: L.seo.cp.indexLede,
    noindex: true,
    bundle: 'base',
    body: `<main class="wrap page"><div class="page-hero"><h1>404</h1><p class="lede"><a href="${L.meta.path}panchang/cities/">${L.seo.cp.allCities}</a> · <a href="${L.meta.path}rashifal/">${L.pages.rashifal.name}</a></p></div></main>`,
    crumbs: () => [{ name: '404', item: url('hi', '') }]
  };
  const f = renderPageFragments('hi', pg);
  return (
    <>
      {f.i18nSrc ? <script defer src={f.i18nSrc} /> : null}
      <div dangerouslySetInnerHTML={{ __html: f.contentHtml }} />
      {f.scriptUrls.map((src) => (
        <script key={src} defer src={src} />
      ))}
    </>
  );
}
