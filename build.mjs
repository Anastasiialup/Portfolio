// Збірка без залежностей: копіює site/ у dist/, вбудовує CSS у сторінку, робить англійську версію
// та підставляє адресу сайту для SEO (canonical, Open Graph, sitemap, robots).
import { cpSync, mkdirSync, rmSync, readFileSync, writeFileSync } from 'node:fs';
import { certificates } from './certificates/section.mjs';

const raw = process.env.SITE_URL || process.env.VERCEL_PROJECT_PRODUCTION_URL || process.env.URL || '';
const url = raw && (raw.startsWith('http') ? raw : `https://${raw}`).replace(/\/+$/, '');

rmSync('dist', { recursive: true, force: true });
cpSync('site', 'dist', { recursive: true });

const css = readFileSync('site/style.css', 'utf8');
const page = readFileSync('site/index.html', 'utf8');

// Англійська сторінка: той самий index.html, тексти замінюються за словником i18n/en.json.
// Якщо в index.html змінити український текст, його треба змінити і в словнику, інакше збірка зупиниться.
const dict = JSON.parse(readFileSync('i18n/en.json', 'utf8'));
const marks = [];
let en = page;
for (const uk of Object.keys(dict).sort((a, b) => b.length - a.length)) {
  if (!en.includes(uk)) throw new Error(`i18n/en.json: у site/index.html немає тексту "${uk}"`);
  en = en.replaceAll(uk, `\u0001${marks.push(dict[uk]) - 1}\u0002`);
}
const left = en.split('\n').find(l => /[а-яіїєґ]/i.test(l));
if (left) throw new Error(`Немає англійського перекладу: ${left.trim().slice(0, 160)}`);
en = en.replace(/\u0001(\d+)\u0002/g, (_, i) => marks[i])
  .replace(/((?:href|src)="|srcset="|, )(img\/|cv\/|main\.js|favicon\.(?:svg|ico)|site\.webmanifest|fonts\/)/g, '$1../$2');

// Розділ «Сертифікати» поки схований. Щоб показати його на сайті, заміни false на true.
const SHOW_CERTIFICATES = false;
// CERTS=demo node build.mjs збирає сайт із зразками, щоб подивитися на розділ.
const demo = process.env.CERTS === 'demo';
const certs = SHOW_CERTIFICATES || demo ? JSON.parse(readFileSync(`certificates/${demo ? 'demo' : 'items'}.json`, 'utf8')) : [];

const finish = (html, styles, lang) => {
  const c = certificates(lang, certs);
  if (c) {
    styles += c.css;
    html = html.replace('<section class="room"', () => c.html + '\n<section class="room"').replace('</body>', () => c.js + '</body>');
  }
  html = html.replace('<link rel="stylesheet" href="style.css">', () => `<style>\n${styles}</style>`);
  return url ? html.replaceAll('__SITE_URL__', url) : html.split('\n').filter(l => !l.includes('__SITE_URL__')).join('\n');
};
mkdirSync('dist/en');
writeFileSync('dist/index.html', finish(page, css, 'uk'));
writeFileSync('dist/en/index.html', finish(en, css.replaceAll('url(fonts/', 'url(../fonts/'), 'en'));
rmSync('dist/style.css');

writeFileSync('dist/robots.txt', `User-agent: *\nAllow: /\n${url ? `\nSitemap: ${url}/sitemap.xml\n` : ''}`);
if (url) writeFileSync('dist/sitemap.xml', `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
  <url><loc>${url}/</loc><lastmod>${new Date().toISOString().slice(0, 10)}</lastmod></url>
  <url><loc>${url}/en/</loc><lastmod>${new Date().toISOString().slice(0, 10)}</lastmod></url>
</urlset>
`);
console.log(url ? `Готово: dist/ для ${url}` : 'Готово: dist/ (без SITE_URL, теги з адресою сайту пропущено)');
