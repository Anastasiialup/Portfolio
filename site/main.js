{
const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
const NS = 'http://www.w3.org/2000/svg';

/* Тексти, які змінює скрипт, двома мовами */
const T = document.documentElement.lang === 'en' ? {
  notes: ['Your housing application is approved', 'Common room booked for 18:00', 'New request: leaking tap', 'Monthly debts imported', 'New dormitory created'],
  full: 'Goal reached. Empty the jar to start again', done: 'Goal reached!', start: 'Buy something to start saving',
  saved: (p, up, r) => `${p} rounded up to ${up}, ${r} UAH went into the jar`,
  copy: 'Copy email', copied: 'Copied', selected: 'Email selected'
} : {
  notes: ['Заявку на поселення схвалено', 'Спільну кімнату заброньовано на 18:00', 'Нова заявка: протікає кран', 'Борги за місяць імпортовано', 'Створено новий гуртожиток'],
  full: 'Ціль зібрано. Можна спорожнити й почати знову', done: 'Ціль зібрано!', start: 'Купи щось, щоб почати збирати',
  saved: (p, up, r) => `${p} округлили до ${up}, у скарбничку пішло ${r} грн`,
  copy: 'Скопіювати пошту', copied: 'Скопійовано', selected: 'Пошту виділено'
};

/* ---------- Шапка: ховається донизу, з'являється догори, підсвічує розділ ---------- */
{
  const top = $('#top'), burger = $('#burger'), ind = $('.ind'), bar = $('.progress'), links = $$('nav a');
  let last = scrollY, queued = false, current = null, max = 1;
  const open = v => { top.classList.toggle('open', v); burger.setAttribute('aria-expanded', v); };
  burger.addEventListener('click', () => open(!top.classList.contains('open')));
  links.forEach(a => a.addEventListener('click', () => open(false)));
  addEventListener('keydown', e => { if (e.key === 'Escape' && top.classList.contains('open')) { open(false); burger.focus(); } });
  document.addEventListener('pointerdown', e => { if (!top.contains(e.target)) open(false); });

  const move = a => { if (!a) { ind.style.opacity = 0; return; } ind.style.opacity = 1; const n = a.parentElement; ind.style.clipPath = `inset(0 ${n.offsetWidth - a.offsetLeft - a.offsetWidth}px 0 ${a.offsetLeft}px round .85rem)`; };
  links.forEach(a => { a.addEventListener('pointerenter', () => move(a)); a.addEventListener('focus', () => { top.classList.remove('away'); move(a); }); });
  $('nav').addEventListener('pointerleave', () => move(current));
  const io = new IntersectionObserver(es => es.forEach(e => {
    const a = links.find(l => l.hash === '#' + e.target.id);
    if (e.isIntersecting) current = a; else if (current === a) current = null;
    links.forEach(l => l === current ? l.setAttribute('aria-current', 'true') : l.removeAttribute('aria-current'));
    $('#lang').hash = current ? current.hash : ''; // інша мова відкриється на тому ж розділі
    move(current);
  }), { rootMargin: '-45% 0px -54% 0px' });
  links.forEach(a => io.observe($(a.hash)));

  const upd = () => {
    queued = false;
    const y = scrollY;
    if (Math.abs(y - last) > 6) { if (!top.classList.contains('open')) top.classList.toggle('away', y > last && y > 160); last = y; }
    bar.style.transform = `scaleX(${Math.min(1, y / max)})`;
  };
  const size = () => { max = Math.max(1, document.documentElement.scrollHeight - innerHeight); move(current); };
  new ResizeObserver(size).observe(document.body);
  addEventListener('scroll', () => { if (!queued) { queued = true; requestAnimationFrame(upd); } }, { passive: true });
}

/* ---------- День і вечір ---------- */
{
  const root = document.documentElement, btn = $('#mode'), meta = $('meta[name=theme-color]');
  const sync = () => { const e = root.dataset.mode === 'evening'; btn.setAttribute('aria-pressed', e); meta.content = e ? '#35202a' : '#f3dede'; };
  const flip = () => {
    const e = root.dataset.mode !== 'evening';
    if (e) root.dataset.mode = 'evening'; else delete root.dataset.mode;
    try { localStorage.setItem('mode', e ? 'evening' : 'day'); } catch {}
    sync();
  };
  btn.addEventListener('click', () => {
    if (calm || !document.startViewTransition) return flip();
    const b = btn.getBoundingClientRect(), x = b.left + b.width / 2, y = b.top + b.height / 2, r = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y));
    document.startViewTransition(flip).ready.then(() => root.animate(
      { clipPath: [`circle(0 at ${x}px ${y}px)`, `circle(${r}px at ${x}px ${y}px)`] },
      { duration: 650, easing: 'cubic-bezier(.5,0,.2,1)', pseudoElement: '::view-transition-new(root)' })).catch(() => {});
  });
  sync();
}

/* ---------- Кімната рухається за прокруткою, мапа оживає сама ---------- */
{
  const room = $('.room'), pan = $('.pan'), hh = $('#hh'), mm = $('#mm'), dream = $('.dream');
  const E = $('#routeE'), F = $('#routeF'), plane = $('#plane'), home = $('#home'), dot = $('#dot');
  const near = new Set();
  let dist = 0, queued = false, L = 1;
  const clamp = v => Math.max(0, Math.min(1, v));
  const ease = t => t * t * (3 - 2 * t);
  const measure = () => {
    const vh = room.querySelector('.stage').offsetHeight;
    dist = Math.max(0, vh * 5 - document.documentElement.clientWidth);
    room.style.height = dist + vh + 'px';
    upd();
  };
  const upd = () => {
    queued = false;
    if (near.has(room)) {
      const p = clamp(-room.getBoundingClientRect().top / dist), h = 8 + p * 14; // з 8:00 до 22:00
      pan.style.transform = `translate3d(${-p * dist}px,0,0)`;
      hh.setAttribute('transform', `rotate(${h * 30})`); mm.setAttribute('transform', `rotate(${h * 360})`);
    }
  };
  // політ над мапою: p від 0 до 1
  const fly = p => {
    const q = ease(clamp(p / .84));
    const len = q * L, a = F.getPointAtLength(len), b = F.getPointAtLength(Math.min(L, len + 3)), z = F.getPointAtLength(Math.max(0, len - 3));
    for (const s of [E, F]) { s.style.strokeDasharray = `${q} 2`; s.style.visibility = q > .002 ? '' : 'hidden'; }
    plane.setAttribute('transform', `translate(${a.x} ${a.y}) rotate(${Math.atan2(b.y - z.y, b.x - z.x) * 57.296})`);
    const end = clamp((p - .84) / .09), s = .8 + .2 * end + .18 * Math.sin(end * Math.PI);
    plane.style.opacity = 1 - end; home.style.transform = `scale(${s})`; home.style.opacity = Math.min(1, end * 4); dot.style.opacity = 1 - end;
    dream.classList.toggle('back', p > .66);
  };
  if (calm) {
    // без руху: кімнату можна гортати вбік, маршрут одразу намальований
    home.style.transform = 'none'; home.style.opacity = 1; plane.style.display = dot.style.display = 'none';
  } else {
    L = F.getTotalLength();
    room.classList.add('pinned'); dream.classList.add('pinned'); pan.removeAttribute('tabindex');
    new IntersectionObserver(es => { es.forEach(e => { near[e.isIntersecting ? 'add' : 'delete'](e.target); e.target.classList.toggle('live', e.isIntersecting); }); upd(); }, { rootMargin: '10% 0px' }).observe(room);
    fly(0);
    // літачок летить сам, щойно розділ видно, чекати прокрутки не треба
    const seen = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting) return;
      seen.disconnect();
      const t0 = performance.now(), T = 4200;
      const run = now => { const p = clamp((now - t0) / T); fly(p); if (p < 1) requestAnimationFrame(run); };
      requestAnimationFrame(run);
    }, { threshold: .5 });
    seen.observe(dream);
    addEventListener('scroll', () => { if (near.size && !queued) { queued = true; requestAnimationFrame(upd); } }, { passive: true });
    let w = innerWidth, h = innerHeight;
    addEventListener('resize', () => { if (innerWidth !== w || Math.abs(innerHeight - h) > 120) { w = innerWidth; h = innerHeight; measure(); } });
    measure();
  }
}

/* ---------- WebDorm: вікна гуртожитку ---------- */
{
  // роль 0 студент, 2 майстер, 3 бухгалтер; адміністратор вмикає все
  const map = [[0, -1, 0, 0, -1], [-1, 0, 2, -1, 0], [0, 0, -1, 0, -1], [3, 3, null, -1, 0]];
  const deco = {
    2: '<path class="deco" fill="none" stroke="#6a4552" stroke-width="5" stroke-linecap="round" d="m15 37 13-14M28 23a7 7 0 1 0 7-9"/>',
    3: '<g class="deco"><circle cx="23" cy="26" r="11" fill="#d9a24e"/><circle cx="23" cy="26" r="6.5" fill="none" stroke="#f6dfa8" stroke-width="2"/></g>'
  };
  let h = '';
  map.forEach((row, y) => row.forEach((r, x) => {
    if (r === null) return;
    const wx = 112 + x * 62.5, wy = 134 + y * 66 + (y === 3 ? 12 : 0);
    h += `<g class="lit-part" data-r="${r}" transform="translate(${wx} ${wy})"><rect class="frame" x="-3" y="-3" width="52" height="54" rx="4"/><rect class="glass" width="46" height="48" rx="2" style="transition-delay:${(x + y) * 45}ms"/>${r === 0 ? '<path class="curtain" d="M0 0h18C16 20 10 34 0 42ZM46 0H28c2 20 8 34 18 42Z"/>' : deco[r] || '<path class="frame" d="M21.5 0h3v48h-3Z"/>'}</g>`;
  }));
  $('#windows').innerHTML = h;
  const text = T.notes;
  const parts = $$('.lit-part'), btns = $$('[data-role]'), note = $('#note'), out = $('#noteText');
  const pick = (n, first) => {
    btns.forEach((b, i) => b.setAttribute('aria-pressed', i === n));
    parts.forEach(p => p.classList.toggle('on', n === 4 || +p.dataset.r === n));
    out.textContent = text[n];
    if (!first && !calm) note.animate([{ transform: 'translateY(8px) scale(.97)', opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 250, easing: 'cubic-bezier(.23,1,.32,1)' });
  };
  btns.forEach((b, i) => b.addEventListener('click', () => pick(i)));
  pick(0, true);
}

/* ---------- FinManager: скарбничка ---------- */
{
  const goal = 300, box = $('#coins'), sumEl = $('#sum'), msg = $('#jarMsg'), scene = $('.jar-scene');
  let sum = 0, step = 100, n = 0;
  const slot = i => { const row = Math.floor(i / 6), c = i % 6; return [62 + c * 34 + (row % 2 ? 9 : 0), 318 - row * 25 + (i * 7 % 5)]; };
  const coin = i => {
    const [x, y] = slot(i), g = document.createElementNS(NS, 'g');
    g.innerHTML = `<g transform="translate(${x} ${y})"><circle r="17" fill="#c98f45"/><circle r="17" cy="-3" fill="#e3b565"/><circle r="11" cy="-3" fill="none" stroke="#c98f45" stroke-width="2"/></g>`;
    box.append(g);
    if (!calm) g.animate([{ transform: `translateY(${-y - 30}px)`, easing: 'cubic-bezier(.5,0,.9,.6)' }, { transform: 'none', offset: .7, easing: 'ease-out' }, { transform: 'translateY(-14px)', offset: .84, easing: 'ease-in' }, { transform: 'none' }], { duration: 620, delay: (i - n) * 70, fill: 'backwards' });
  };
  $$('[data-round]').forEach(b => b.addEventListener('click', () => {
    step = +b.dataset.round;
    $$('[data-round]').forEach(o => o.setAttribute('aria-pressed', o === b));
  }));
  $$('[data-price]').forEach(b => b.addEventListener('click', () => {
    if (sum >= goal) { msg.textContent = T.full; return; }
    const price = +b.dataset.price, up = Math.ceil(price / step) * step, rest = up - price;
    sum = Math.min(goal, sum + rest);
    const want = Math.min(42, Math.ceil(sum / goal * 42));
    for (let i = n; i < want; i++) coin(i);
    n = want;
    sumEl.textContent = sum;
    msg.textContent = sum >= goal ? T.done : T.saved(price, up, rest);
    scene.classList.toggle('full', sum >= goal);
  }));
  $('#reset').addEventListener('click', () => { sum = n = 0; box.textContent = ''; sumEl.textContent = 0; msg.textContent = T.start; scene.classList.remove('full'); });
}

/* ---------- Стрічки навичок розгортаються ---------- */
{
  const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }), { rootMargin: '0px 0px -12% 0px' });
  $$('.ribbon').forEach(r => io.observe(r));
}

/* ---------- Бант у контактах зав'язується під час прокрутки ---------- */
{
  const tie = $('#tie'), segs = $$('.seg'), knot = $('#tieKnot');
  const from = [0, .3, .52, .74], to = [.3, .52, .74, 1];
  let near = false, queued = false, best = -1;
  const paint = p => {
    segs.forEach((g, i) => {
      const q = Math.max(0, Math.min(1, (p - from[i]) / (to[i] - from[i])));
      g.style.visibility = q ? '' : 'hidden';
      for (const s of g.children) { s.style.strokeDasharray = '1 2'; s.style.strokeDashoffset = 1 - q; }
    });
    const z = Math.max(0, Math.min(1, (p - .74) / .1));
    knot.style.cssText = `transform-origin:450px 133px;transform:scale(${.8 + .2 * z});opacity:${z}`;
  };
  const upd = () => {
    queued = false;
    const r = tie.getBoundingClientRect(), p = calm ? 1 : Math.max(0, Math.min(1, (innerHeight * .98 - r.top) / (innerHeight * .62)));
    if (p > best) paint(best = p);
  };
  new IntersectionObserver(([e]) => { near = e.isIntersecting; if (near) upd(); }, { rootMargin: '100px' }).observe($('.contact'));
  addEventListener('scroll', () => { if (near && !queued) { queued = true; requestAnimationFrame(upd); } }, { passive: true });
  paint(0); upd();
}

/* ---------- Копіювання пошти ---------- */
$('#copy').addEventListener('click', async e => {
  const b = e.currentTarget, old = T.copy;
  try { await navigator.clipboard.writeText('anastasiialupashyna@gmail.com'); b.textContent = T.copied; }
  catch { getSelection().selectAllChildren($('.mail a')); b.textContent = T.selected; }
  setTimeout(() => b.textContent = old, 2200);
});
}
