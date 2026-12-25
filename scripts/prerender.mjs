// Turns the built app into real HTML files, one per page, each with its own title and
// social preview. Any static host can serve the result; no rewrite rules needed.
import { mkdir, readFile, rm, writeFile } from 'node:fs/promises';
import { pathToFileURL } from 'node:url';
import { resolve } from 'node:path';

const { render, projects, profile, socials } = await import(pathToFileURL(resolve('dist-ssr/entry-server.js')).href);
const template = await readFile('dist/index.html', 'utf8');
const manifest = JSON.parse(await readFile('dist/.vite/manifest.json', 'utf8'));

const env = await readFile('.env', 'utf8').catch(() => '');
const site = (process.env.VITE_SITE_URL ?? env.match(/^VITE_SITE_URL=(.*)$/m)?.[1] ?? '').trim().replace(/\/$/, '');
const base = (process.env.VITE_BASE ?? '/').replace(/\/$/, '');
const esc = (s) => s.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');

const fonts = Object.values(manifest).map((m) => m.file).filter((f) => /(anybody|instrument-sans)-latin-(standard|wght)-normal/.test(f));

const pages = [
  { path: '/', file: 'index.html', title: `${profile.name} | Software and Creative Developer`, text: profile.intro },
  ...projects.map((p) => ({ path: `/projects/${p.slug}`, file: `projects/${p.slug}/index.html`, title: `${p.name} | ${profile.name}`, text: p.summary, type: 'article' })),
  { path: '/404', file: '404.html', title: `Page not found | ${profile.name}`, text: 'This page isn’t real yet.', hidden: true },
];

for (const p of pages) {
  const url = `${site}${base}${p.path}`, image = `${site}${base}/og.jpg`;
  const head = [
    ...fonts.map((f) => `<link rel="preload" href="${base}/${f}" as="font" type="font/woff2" crossorigin />`),
    p.hidden ? '<meta name="robots" content="noindex" />' : '',
    site && !p.hidden ? `<link rel="canonical" href="${url}" />` : '',
    `<meta property="og:type" content="${p.type ?? 'website'}" />`,
    `<meta property="og:site_name" content="${esc(profile.name)}" />`,
    `<meta property="og:title" content="${esc(p.title)}" />`,
    `<meta property="og:description" content="${esc(p.text)}" />`,
    site ? `<meta property="og:url" content="${url}" />` : '',
    `<meta property="og:image" content="${image}" />`,
    '<meta property="og:image:width" content="1200" /><meta property="og:image:height" content="630" />',
    `<meta property="og:image:alt" content="${esc(profile.name)}, half photo and half light engraving, beside his name as a chrome sculpture" />`,
    '<meta name="twitter:card" content="summary_large_image" />',
    p.path === '/' ? `<script type="application/ld+json">${JSON.stringify({ '@context': 'https://schema.org', '@type': 'Person', name: profile.name, jobTitle: profile.roles[0], url: site || undefined, sameAs: socials.map((s) => s.url) })}</script>` : '',
  ].filter(Boolean).join('\n    ');

  const html = template
    .replace(/<title>.*?<\/title>/, () => `<title>${esc(p.title)}</title>`)
    .replace(/(<meta name="description" content=").*?(")/, (_, a, b) => a + esc(p.text) + b)
    .replace('<!--head-->', () => head)
    .replace('<!--app-->', () => render(p.path));
  const out = `dist/${p.file}`;
  await mkdir(resolve(out, '..'), { recursive: true });
  await writeFile(out, html);
}

await writeFile('dist/robots.txt', `User-agent: *\nAllow: /\n${site ? `Sitemap: ${site}${base}/sitemap.xml\n` : ''}`);
if (site) {
  const urls = pages.filter((p) => !p.hidden).map((p) => `  <url><loc>${site}${base}${p.path}</loc></url>`).join('\n');
  await writeFile('dist/sitemap.xml', `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>\n`);
}
await rm('dist-ssr', { recursive: true, force: true });
await rm('dist/.vite', { recursive: true, force: true });
console.log(`Prerendered ${pages.length} pages.${site ? '' : ' Set VITE_SITE_URL so social previews use full addresses.'}`);
