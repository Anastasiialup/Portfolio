{
  const $ = s => document.querySelector('.certs ' + s), $$ = s => [...document.querySelectorAll('.certs ' + s)];
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const scroll = $('.scroll'), sheet = $('.sheet'), pull = $('.pull'), svg = $('.pull svg'), knot = $('.knot');
  const loops = $$('.loops path'), tails = $$('.tails path'), rows = $$('li button'), [check, roll] = $$('.scroll-links .link');
  let now = 0, p = 0, job = 0, drag = null, moved = false;

  // бантик: p = 0 зав'язаний, p = 1 розв'язаний. Петлі втягуються, кінці довшають
  const bow = v => {
    p = v;
    const a = Math.max(0, 1 - v * 1.02), b = Math.max(0, 1 - v * 1.35), n = x => x.toFixed(1);
    const side = (s, k) => `M0 0C${n(s * 32 * k)} ${n(-60 * k)} ${n(s * 128 * k)} ${n(-88 * k)} ${n(s * 138 * k)} ${n(-40 * k)}S${n(s * 60 * k)} ${n(28 * k)} 0 0Z`;
    const L = side(-1, a) + side(1, b);
    const t = `M0 4C-18 42-42 60-${n(66 + v * 14)} ${n(96 + v * 40)}M0 4C18 42 42 ${n(60 + v * 24)} ${n(66 + v * 6)} ${n(96 + v * 78)}`;
    loops.forEach(e => e.setAttribute('d', L)); tails.forEach(e => e.setAttribute('d', t));
    knot.style.transform = `scale(${1 - v * .45})`;
  };
  const tween = (to, ms, id) => new Promise(ok => {
    const from = p, t0 = performance.now();
    if (calm) { bow(to); return ok(); }
    const run = t => {
      if (id !== job) return;
      const q = Math.min(1, (t - t0) / ms); bow(from + (to - from) * (1 - (1 - q) ** 3));
      q < 1 ? requestAnimationFrame(run) : ok();
    };
    requestAnimationFrame(run);
  });
  const wait = ms => new Promise(ok => setTimeout(ok, calm ? 0 : ms));

  const fill = i => {
    const c = CERTS[i], el = (tag, text) => { const e = document.createElement(tag); e.textContent = text; return e; };
    now = i; scroll.style.setProperty('--c', rows[i].style.getPropertyValue('--c'));
    rows.forEach((r, k) => r.setAttribute('aria-pressed', k === i));
    check.hidden = !c.link; if (c.link) check.href = c.link;
    if (c.img) { const m = new Image(); m.src = c.img; m.alt = [c.title, c.issuer, c.date].filter(Boolean).join(', '); sheet.replaceChildren(m); return; }
    const d = document.createElement('div'); d.className = 'paper';
    d.append(rows[i].querySelector('svg').cloneNode(true), el('h3', c.title), el('p', [c.issuer, c.date].filter(Boolean).join(', ')));
    d.querySelector('.loose').remove();
    if (c.note) d.append(el('p', c.note));
    sheet.replaceChildren(d);
  };

  const open = async id => {
    await tween(1, 420, id); if (id !== job) return;
    if (!calm) await svg.animate([{ transform: 'none', opacity: 1 }, { transform: 'translateY(38%) rotate(5deg)', opacity: 0 }], { duration: 300, easing: 'cubic-bezier(.5,0,.9,.6)' }).finished;
    if (id !== job) return;
    scroll.classList.add('open'); rows[now].classList.add('seen'); sheet.inert = false;
  };
  const close = async id => {
    if (!scroll.classList.contains('open')) return;
    bow(1); scroll.classList.remove('open'); sheet.inert = true; svg.style.opacity = 0;
    await wait(800); if (id !== job) return;
    svg.style.opacity = '';
  };
  // вибір у списку: згорнути попередній, зав'язати стрічку новим кольором і одразу розгорнути
  const show = async i => {
    const id = ++job;
    if (i === now && scroll.classList.contains('open')) return;
    await close(id); if (id !== job) return;
    svg.style.opacity = ''; if (i !== now) { fill(i); bow(1); }
    await tween(0, 380, id); await wait(120); if (id === job) open(id);
  };
  rows.forEach((r, i) => r.addEventListener('click', () => show(i)));
  roll.addEventListener('click', async () => { const id = ++job; await close(id); if (id !== job) return; pull.focus({ preventScroll: true }); tween(0, 480, id); });

  // стрічку можна потягнути пальцем або мишкою, а можна просто натиснути
  pull.addEventListener('pointerdown', e => { if (e.button) return; job++; drag = { y: e.clientY, x: e.clientX, p }; moved = false; pull.setPointerCapture(e.pointerId); });
  pull.addEventListener('pointermove', e => {
    if (!drag) return;
    const d = Math.hypot(e.clientX - drag.x, e.clientY - drag.y);
    if (d > 6) moved = true;
    if (moved) bow(Math.min(1, drag.p + d / (pull.offsetHeight * .75)));
  });
  const drop = () => { if (!drag) return; drag = null; if (moved) { const id = ++job; p > .4 ? open(id) : tween(0, 350, id); } };
  pull.addEventListener('pointerup', drop); pull.addEventListener('pointercancel', drop);
  pull.addEventListener('click', () => { if (moved) { moved = false; return; } open(++job); });

  fill(0); bow(0); sheet.inert = true;
  const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { scroll.classList.add('live'); io.disconnect(); } }, { threshold: .6 });
  io.observe(scroll);
}
