import { createRequire } from 'module';
import { notFound } from 'next/navigation';

const require = createRequire(import.meta.url);
const { resolveRoute, buildMetadata, renderPageFragments } = require('../../lib/next-page.js');

export const revalidate = 14400;

export async function generateMetadata({ params }) {
  const { slug } = await params;
  const resolved = await resolveRoute(slug);
  if (!resolved) return { title: '404 | Grahavani', robots: { index: false, follow: true } };
  return buildMetadata(resolved.lang, resolved.pg);
}

export default async function DynamicPage({ params }) {
  const { slug } = await params;
  const resolved = await resolveRoute(slug);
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
