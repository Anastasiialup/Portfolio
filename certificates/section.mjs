// Розділ «Сертифікати». Записи беруться з items.json. Якщо список порожній, розділу на сайті немає.
import { readFileSync } from 'node:fs';
const here = f => readFileSync(new URL(f, import.meta.url), 'utf8');
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);

const TEXT = {
  uk: { h: 'Сертифікати', p: 'Щоб підвищувати свою кваліфікацію, я періодично проходжу корисні курси. Сертифікати з них збиратиму тут.', hint: 'Потягніть за стрічку', untie: 'Розв’язати стрічку й розгорнути сертифікат', roll: 'Згорнути', check: 'Перевірити сертифікат' },
  en: { h: 'Certificates', p: 'To keep improving my skills, I regularly take useful courses. I’ll be collecting the certificates here.', hint: 'Pull the ribbon', untie: 'Untie the ribbon and open the certificate', roll: 'Roll it up', check: 'Verify certificate' }
};
const COLORS = ['#a5546c', '#8d9a68', '#c48a45', '#8f6f9c'];
const BOW = 'M0 0C-10-19-38-27-42-12-45 5-20 9 0 0ZM0 0C10-19 38-27 42-12 45 5 20 9 0 0ZM-1 2C-6 14-12 20-20 27M1 2C6 14 12 20 20 27';
const LOOSE = 'M-42-8C-26-24-14 12 0 2S24-22 42-4';

export function certificates(lang, items) {
  if (!items.length) return null;
  const t = TEXT[lang], root = lang === 'en' ? '../' : '';
  const list = items.map(({ img, link, date, ...i }) => ({ ...(i[lang] || i.uk), date, link, img: img && root + img }));
  const rows = list.map((c, i) => `<li><button type="button" aria-pressed="${!i}" style="--c:${COLORS[i % 4]}"><svg viewBox="-50 -32 100 64" aria-hidden="true"><path class="tied" d="${BOW}"/><path class="loose" d="${LOOSE}"/></svg><span><b>${esc(c.title)}</b>${esc(c.issuer)}</span><i>${esc(c.date || '')}</i></button></li>`).join('\n        ');
  const html = `<section class="certs" id="certificates" aria-labelledby="certs-t">
  <svg class="lines" viewBox="0 0 1600 900" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><use href="#lines"/></svg>
  <div class="wrap certs-grid">
    <div>
      <h2 id="certs-t">${t.h}</h2>
      <p class="certs-p">${t.p}</p>
      <ul>
        ${rows}
      </ul>
    </div>
    <div class="scroll-box">
      <div class="scroll" style="--c:${COLORS[0]}">
        <div class="sheet" id="sheet" aria-live="polite"></div>
        <div class="roll r-top"></div><div class="roll r-bot"></div>
        <button class="pull" type="button" aria-label="${t.untie}"><svg viewBox="-170 -130 340 330" aria-hidden="true"><g class="band"><path d="M0-44V44"/><path d="M0-44V44"/></g><g class="tails"><path/><path/></g><g class="loops"><path/><path/></g><rect class="knot" x="-17" y="-15" width="34" height="30" rx="9"/></svg></button>
        <p class="hint" aria-hidden="true">${t.hint}</p>
      </div>
      <p class="scroll-links"><a class="link" target="_blank" rel="noopener">${t.check}</a><button class="link" type="button">${t.roll}</button></p>
    </div>
  </div>
</section>
`;
  const js = `<script type="module">\nconst CERTS = ${JSON.stringify(list).replace(/</g, '\\u003c')};\n${here('section.js')}</script>\n`;
  return { html, css: here('section.css'), js };
}
