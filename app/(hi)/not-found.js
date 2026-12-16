import { createRequire } from 'module';

const require = createRequire(import.meta.url);
const { ALL, render } = require('../../lib/site.js');

export default function NotFound() {
  const L = ALL.hi;
  const pg = {
    id: 'notfound',
    slug: '',
    title: '404',
    desc: L.seo.cp.indexLede,
    noindex: true,
    bundle: 'base',
    body: `<main class="wrap page"><div class="page-hero"><h1>404</h1><p class="lede"><a href="/">Home</a> · <a href="/panchang/cities/">${L.seo.cp.allCities}</a> · <a href="/rashifal/">${L.pages.rashifal.name}</a></p></div></main>`
  };
  const html = render('hi', pg);
  const m = html.match(/<body[^>]*>([\s\S]*?)<\/body>/i);
  return <div dangerouslySetInnerHTML={{ __html: m ? m[1] : '' }} />;
}
