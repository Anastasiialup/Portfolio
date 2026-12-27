// Збірка без залежностей: копіює site/ у dist/, вбудовує CSS у сторінку
// та підставляє адресу сайту для SEO (canonical, Open Graph, sitemap, robots).
import { cpSync, rmSync, readFileSync, writeFileSync } from 'node:fs';

const raw = process.env.SITE_URL || process.env.VERCEL_PROJECT_PRODUCTION_URL || process.env.URL || '';
const url = raw && (raw.startsWith('http') ? raw : `https://${raw}`).replace(/\/+$/, '');

rmSync('dist', { recursive: true, force: true });
cpSync('site', 'dist', { recursive: true });

const css = readFileSync('site/style.css', 'utf8');
let html = readFileSync('site/index.html', 'utf8')
  .replace('<link rel="stylesheet" href="style.css">', () => `<style>\n${css}</style>`);
html = url
  ? html.replaceAll('__SITE_URL__', url)
  : html.split('\n').filter(l => !l.includes('__SITE_URL__')).join('\n');
writeFileSync('dist/index.html', html);
rmSync('dist/style.css');

writeFileSync('dist/robots.txt', `User-agent: *\nAllow: /\n${url ? `\nSitemap: ${url}/sitemap.xml\n` : ''}`);
if (url) writeFileSync('dist/sitemap.xml', `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
  <url><loc>${url}/</loc><lastmod>${new Date().toISOString().slice(0, 10)}</lastmod></url>
</urlset>
`);
console.log(url ? `Готово: dist/ для ${url}` : 'Готово: dist/ (без SITE_URL, теги з адресою сайту пропущено)');
