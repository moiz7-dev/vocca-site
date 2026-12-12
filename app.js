/* Vocca site motion engine: vanilla JS, no dependencies. Every feature is guarded so the legal pages work too. */
(() => {
  window.__ok = true;
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const root = document.documentElement;
  const reducedMQ = matchMedia('(prefers-reduced-motion: reduce)');
  const reduced = () => reducedMQ.matches;
  const finePointer = matchMedia('(pointer: fine)').matches;
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
  const lerp = (a, b, t) => a + (b - a) * t;
  const wait = (ms) => new Promise((r) => setTimeout(r, ms));
  const tickers = [];

  /* ---------- Vo mascot (ported from the app) ---------- */
  const VO_SVG = `
<svg class="vo" viewBox="-5 -7 38 38" aria-hidden="true" focusable="false" data-expr="idle" width="100%" height="100%">
  <g class="vo-ripples">
    <path class="r r1" d="M-1 8 Q-4 12 -1 16" /><path class="r r1" d="M29 8 Q32 12 29 16" />
    <path class="r r2" d="M-1 8 Q-4 12 -1 16" /><path class="r r2" d="M29 8 Q32 12 29 16" />
  </g>
  <g class="vo-orbit"><circle cx="14" cy="-3" r="1.2"/><circle cx="19" cy="1" r="1.2"/><circle cx="9" cy="1" r="1.2"/></g>
  <g class="vo-bob"><g class="vo-scale">
    <path class="vo-tail" d="M6 22 L5 28 L12 23 Z" />
    <rect class="vo-body" x="2" y="2" width="24" height="22" rx="9" />
    <ellipse class="vo-cheek" cx="6.5" cy="17" rx="2.2" ry="1.4" /><ellipse class="vo-cheek" cx="21.5" cy="17" rx="2.2" ry="1.4" />
    <g class="vo-eyes">
      <g class="eye-open"><ellipse class="eye" cx="10" cy="12" rx="1.6" ry="2.2"/><ellipse class="eye" cx="18" cy="12" rx="1.6" ry="2.2"/></g>
      <g class="eye-happy"><path d="M8.3 13 Q10 10.2 11.7 13 M16.3 13 Q18 10.2 19.7 13"/></g>
      <g class="eye-x"><path d="M8.6 10.6 L11.4 13.4 M11.4 10.6 L8.6 13.4 M16.6 10.6 L19.4 13.4 M19.4 10.6 L16.6 13.4"/></g>
    </g>
    <g class="vo-mouths">
      <path class="m-smile" d="M11 18 Q14 20.6 17 18" />
      <circle class="m-o" cx="14" cy="18.4" r="1.6" />
      <path class="m-flat" d="M12 18.6 H16" />
      <ellipse class="m-talk" cx="14" cy="18.4" rx="2.2" ry="1" />
      <path class="m-frown" d="M10.5 19.6 Q12.2 17.4 14 19.4 T17.5 19.2" />
    </g>
  </g></g>
</svg>`;

  const fakeLevel = (t, seed = 0) =>
    clamp(0.42 + 0.3 * Math.sin(t / 150 + seed) + 0.2 * Math.sin(t / 61 + seed * 2) + 0.12 * Math.sin(t / 37), 0, 1);

  const vos = [];
  function createVo(mount, expr = 'idle', auto = true) {
    mount.innerHTML = VO_SVG.trim();
    const el = mount.firstElementChild;
    const eyes = $('.vo-eyes', el);
    const vo = {
      el, expr, auto,
      set(e) { vo.expr = e; el.dataset.expr = e; if (e !== 'listening' && e !== 'speaking') vo.level(0); },
      level(l) { const v = clamp(l, 0, 1); el.style.setProperty('--lvl', v.toFixed(3)); el.classList.toggle('peak', v > 0.6); },
      wave() { if (reduced()) return; el.classList.remove('wave'); void el.getBoundingClientRect(); el.classList.add('wave'); },
    };
    el.dataset.expr = expr;
    const blink = () => {
      setTimeout(() => {
        if (!reduced() && vo.expr !== 'error') { eyes.classList.add('blink'); setTimeout(() => eyes.classList.remove('blink'), 120); }
        blink();
      }, 4000 + Math.random() * 2000);
    };
    blink();
    if (auto) vos.push(vo);
    return vo;
  }
  tickers.push((t) => {
    if (reduced()) return;
    for (const vo of vos) if (vo.expr === 'listening' || vo.expr === 'speaking') vo.level(fakeLevel(t));
  });
  $$('[data-vo]').forEach((m) => { m._vo = createVo(m, m.dataset.vo, true); });

  /* ---------- visibility tracking ---------- */
  const vio = new IntersectionObserver((es) => es.forEach((e) => {
    e.target._vis = e.isIntersecting;
    if (e.target.hasAttribute('data-loop')) e.target.classList.toggle('vis', e.isIntersecting);
  }), { rootMargin: '80px' });
  $$('[data-loop], .stage, .demo, .pill').forEach((el) => { el._vis = false; vio.observe(el); });
  const pageVisible = (el) => !document.hidden && (!el || el._vis);
  async function waitVisible(el) { while (!pageVisible(el)) await wait(250); }

  /* ---------- Pill component ---------- */
  function createPill(el) {
    el.innerHTML = '<div class="pill-in"><span class="pill-slot"></span><span class="pill-text"></span><span class="pill-right">' +
      '<span class="meter"><i></i><i></i><i></i><i></i><i></i></span><span class="dots"><i></i><i></i><i></i></span><span class="spin"></span>' +
      '<svg class="check" viewBox="0 0 24 24"><path d="M5 12.5l4.5 4.5L19 7"/></svg></span></div>';
    const inner = $('.pill-in', el), text = $('.pill-text', el), bars = $$('.meter i', el);
    const vo = createVo($('.pill-slot', el), 'idle', false);
    const exprFor = { rest: 'idle', listening: 'listening', thinking: 'thinking', acting: 'thinking', done: 'idle', speaking: 'speaking' };
    const pill = {
      el, state: 'rest',
      set(s, t) {
        pill.state = s; el.dataset.s = s;
        if (t != null) {
          text.textContent = t;
          if (!reduced()) { text.classList.remove('swap'); void text.offsetWidth; text.classList.add('swap'); }
        }
        vo.set(exprFor[s] || 'idle');
        if (s === 'rest') el.style.removeProperty('--w');
        else el.style.setProperty('--w', Math.ceil(inner.offsetWidth) + 2 + 'px');
      },
    };
    tickers.push((t) => {
      if (reduced() || !el._vis) return;
      if (pill.state !== 'listening' && pill.state !== 'speaking') return;
      const l = fakeLevel(t, 1.3);
      vo.level(l);
      for (let i = 0; i < bars.length; i++) {
        const k = 0.55 + 0.45 * Math.sin(t / 110 + i * 1.4);
        bars[i].style.transform = 'scaleY(' + (0.2 + 0.8 * clamp(l * (0.6 + k * 0.7), 0, 1)).toFixed(3) + ')';
      }
    });
    return pill;
  }
  const mk = (id, s, t) => { const el = document.getElementById(id); if (!el) return null; const p = createPill(el); p.set(s, t); return p; };

  /* ---------- typing helper ---------- */
  async function typeInto(el, str, perChar, guard) {
    el.textContent = '';
    for (let i = 1; i <= str.length; i++) {
      if (guard && !guard()) return false;
      el.textContent = str.slice(0, i);
      await wait(typeof perChar === 'function' ? perChar() : perChar);
    }
    return true;
  }

  /* ---------- hero pill demo ---------- */
  const stage = $('.stage');
  const heroPill = mk('heroPill', 'rest');
  if (heroPill && stage) {
    const say = $('#heroSay');
    const items = [
      ['Open Notepad', 'Opening Notepad...', 'Done! Notepad is open.'],
      ['Search the web for weather in Pune', 'Searching the web...', 'Here is the weather for Pune.'],
      ['Remind me at 5 to call mom', 'Setting a reminder...', 'Reminder set for 5.'],
      ['Take a note: buy milk', 'Saving your note...', 'Saved to your notes.'],
    ];
    if (reduced()) {
      say.textContent = '“' + items[0][0] + '”'; say.classList.add('on');
      heroPill.set('speaking', items[0][2]);
      $('#heroVo')._vo.set('speaking');
    } else {
      (async () => {
        const vo = $('#heroVo')._vo;
        await wait(1400);
        for (let i = 0; ; i++) {
          await waitVisible(stage);
          const [phrase, act, reply] = items[i % items.length];
          const run = (s, t, expr, ms) => { heroPill.set(s, t); vo.set(expr); return wait(ms); };
          say.classList.remove('on');
          await run('rest', null, 'idle', 900);
          heroPill.set('listening', 'Listening...'); vo.set('listening');
          say.classList.add('on');
          await typeInto(say, '“' + phrase + '”', Math.min(45, 1300 / phrase.length));
          await wait(350);
          await run('thinking', 'Thinking...', 'thinking', 1100);
          await run('acting', act, 'thinking', 1200);
          await run('done', 'Done', 'idle', 750);
          await run('speaking', reply, 'speaking', 2000);
          say.classList.remove('on');
        }
      })();
    }
  }

  /* ---------- how-it-works pills + pinned story ---------- */
  mk('howPill', 'listening', 'Listening...');
  mk('howPill2', 'done', 'Done');
  const how = $('#how');
  const steps = $$('.step', how || document);
  const pbar = how && $('.pbar i', how);
  let howP = 0, howShown = 0, howStep = -1;

  /* ---------- dictation demo ---------- */
  const dict = mk('dictPill', 'listening', 'Typing for you');
  const typed = $('#typed');
  const demo = $('.demo');
  if (dict && typed && demo) {
    const lines = [
      "Let's meet at the cafe on Friday at four.",
      'Please send me the report by tomorrow morning.',
      'Buy milk, eggs and bread on the way home.',
    ];
    if (reduced()) { typed.textContent = lines[0]; dict.set('done', 'Typed'); $('.caret-i').style.display = 'none'; }
    else {
      (async () => {
        for (let i = 0; ; i++) {
          await waitVisible(demo);
          typed.textContent = '';
          dict.set('listening', 'Typing for you');
          await wait(700);
          const ok = await typeInto(typed, lines[i % lines.length], () => 30 + Math.random() * 55, () => pageVisible(demo));
          if (!ok) { i--; continue; }
          await wait(300);
          dict.set('done', 'Typed');
          await wait(2200);
        }
      })();
    }
  }

  /* ---------- reveal on scroll ---------- */
  const countEl = $('#amt');
  if (countEl && !reduced()) countEl.textContent = '0';
  function countUp() {
    if (!countEl || reduced()) return;
    const to = +countEl.dataset.to, t0 = performance.now(), d = 1200;
    const step = (now) => {
      const p = clamp((now - t0) / d, 0, 1);
      countEl.textContent = Math.round(to * (1 - Math.pow(1 - p, 3)));
      if (p < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  }
  const rio = new IntersectionObserver((es) => es.forEach((e) => {
    if (!e.isIntersecting) return;
    const t = e.target;
    t.classList.add('in');
    rio.unobserve(t);
    if (t.id === 'priceCard') { countUp(); const m = $('.vo-peek', t); if (m && m._vo) setTimeout(() => m._vo.wave(), 500); }
    if (t.classList.contains('cta-panel')) { const m = $('#ctaVo'); if (m && m._vo) setTimeout(() => m._vo.wave(), 500); }
  }), { threshold: 0.15, rootMargin: '0px 0px -10% 0px' });
  $$('[data-reveal],[data-reveal-ticks]').forEach((el) => rio.observe(el));
  requestAnimationFrame(() => requestAnimationFrame(() => root.classList.add('ready')));

  /* ---------- nav ---------- */
  const header = $('header.site'), progress = $('.progress');
  const nav = $('#nav'), ind = nav && $('.ind', nav), burger = $('.burger');
  const links = nav ? $$('a', nav) : [];
  links.forEach((a, i) => a.style.setProperty('--k', i));
  const secs = links.map((a) => a.hash && document.getElementById(a.hash.slice(1))).map((s, i) => (s ? { s, a: links[i] } : null)).filter(Boolean);
  let activeLink = null;
  function setActive(a) {
    if (a === activeLink) return;
    activeLink = a;
    links.forEach((l) => l.classList.toggle('on', l === a));
    if (!ind) return;
    if (!a) { ind.style.opacity = 0; return; }
    ind.style.opacity = 1;
    ind.style.width = a.offsetWidth - 28 + 'px';
    ind.style.transform = 'translateX(' + (a.offsetLeft + 14) + 'px)';
  }
  if (burger && nav) {
    const close = () => { nav.classList.remove('open'); burger.setAttribute('aria-expanded', 'false'); };
    burger.addEventListener('click', () => {
      const open = nav.classList.toggle('open');
      burger.setAttribute('aria-expanded', open ? 'true' : 'false');
    });
    links.forEach((a) => a.addEventListener('click', close));
    document.addEventListener('keydown', (e) => { if (e.key === 'Escape') close(); });
    addEventListener('resize', () => { if (innerWidth >= 760) close(); });
  }

  /* ---------- pointer effects ---------- */
  const par = $$('[data-par]');
  const pt = { x: 0, y: 0, cx: 0, cy: 0 };
  const hero = $('.hero');
  if (hero && finePointer) {
    hero.addEventListener('pointermove', (e) => {
      const r = hero.getBoundingClientRect();
      pt.x = ((e.clientX - r.left) / r.width - 0.5) * 2;
      pt.y = ((e.clientY - r.top) / r.height - 0.5) * 2;
    });
    hero.addEventListener('pointerleave', () => { pt.x = 0; pt.y = 0; });
  }
  const mags = [];
  if (finePointer) $$('.btn.mag').forEach((b) => {
    const m = { b, tx: 0, ty: 0, x: 0, y: 0 };
    b.addEventListener('pointermove', (e) => {
      const r = b.getBoundingClientRect();
      m.tx = clamp((e.clientX - (r.left + r.width / 2)) * 0.18, -8, 8);
      m.ty = clamp((e.clientY - (r.top + r.height / 2)) * 0.25, -8, 8);
    });
    b.addEventListener('pointerleave', () => { m.tx = 0; m.ty = 0; });
    mags.push(m);
  });
  const tilts = [];
  if (finePointer) $$('.card').forEach((c) => {
    const m = { c, rx: 0, ry: 0, trx: 0, try_: 0 };
    c.addEventListener('pointermove', (e) => {
      const r = c.getBoundingClientRect();
      const px = (e.clientX - r.left) / r.width, py = (e.clientY - r.top) / r.height;
      c.style.setProperty('--mx', px * 100 + '%'); c.style.setProperty('--my', py * 100 + '%');
      m.try_ = (px - 0.5) * 12; m.trx = -(py - 0.5) * 12;
    });
    c.addEventListener('pointerleave', () => { m.trx = 0; m.try_ = 0; });
    tilts.push(m);
  });

  /* ---------- FAQ (smooth height) ---------- */
  $$('details').forEach((d) => {
    const s = $('summary', d), a = $('.ans', d);
    s.addEventListener('click', (e) => {
      e.preventDefault();
      if (a._anim) a._anim.cancel();
      const dur = reduced() ? 0 : 320, ease = 'cubic-bezier(.2,.8,.2,1)';
      if (d.open) {
        d.classList.add('closing');
        const h = a.offsetHeight;
        a._anim = a.animate({ height: [h + 'px', '0px'] }, { duration: dur, easing: ease });
        a._anim.onfinish = () => { d.open = false; d.classList.remove('closing'); a._anim = null; };
        a._anim.oncancel = () => { d.classList.remove('closing'); };
      } else {
        d.open = true;
        const h = a.offsetHeight;
        a._anim = a.animate({ height: ['0px', h + 'px'] }, { duration: dur, easing: ease });
        a._anim.onfinish = () => { a._anim = null; };
      }
    });
  });

  /* ---------- main frame loop ---------- */
  let lastY = -1, scrolledOnce = false, headerOn = false;
  function frame(t) {
    const y = scrollY, vh = innerHeight;
    if (y !== lastY) {
      lastY = y;
      const on = y > 24;
      if (on !== headerOn) { headerOn = on; header && header.classList.toggle('scrolled', on); }
      if (progress) progress.style.transform = 'scaleX(' + clamp(y / Math.max(1, root.scrollHeight - vh), 0, 1).toFixed(4) + ')';
      if (!scrolledOnce && y > 40) { scrolledOnce = true; document.body.classList.add('scrolled-once'); }
      if (secs.length) {
        let cur = null;
        for (const x of secs) if (x.s.getBoundingClientRect().top < vh * 0.4) cur = x.a;
        setActive(cur);
      }
      if (how && innerWidth >= 960 && !reduced()) {
        const r = how.getBoundingClientRect();
        howP = clamp(-r.top / Math.max(1, how.offsetHeight - vh), 0, 1);
      }
    }
    if (how && pbar) {
      howShown = lerp(howShown, howP, 0.12);
      pbar.style.setProperty('--sp', howShown.toFixed(4));
      pbar.parentElement.style.setProperty('--sp', howShown.toFixed(4));
      pbar.style.transform = 'scaleX(' + howShown.toFixed(4) + ')';
      const st = Math.min(2, Math.floor(howP * 3 + 0.001));
      if (st !== howStep) {
        howStep = st;
        how.dataset.step = st;
        steps.forEach((el, i) => el.classList.toggle('on', i === st));
      }
    }
    if (!reduced()) {
      if (par.length) {
        pt.cx = lerp(pt.cx, pt.x, 0.07); pt.cy = lerp(pt.cy, pt.y, 0.07);
        for (const el of par) {
          const k = +el.dataset.par;
          el.style.transform = 'translate3d(' + (pt.cx * k).toFixed(2) + 'px,' + (pt.cy * k).toFixed(2) + 'px,0)';
        }
      }
      for (const m of mags) {
        if (Math.abs(m.tx - m.x) > 0.02 || Math.abs(m.ty - m.y) > 0.02) {
          m.x = lerp(m.x, m.tx, 0.18); m.y = lerp(m.y, m.ty, 0.18);
          m.b.style.setProperty('--tx', m.x.toFixed(2) + 'px'); m.b.style.setProperty('--ty', m.y.toFixed(2) + 'px');
        }
      }
      for (const m of tilts) {
        if (Math.abs(m.trx - m.rx) > 0.01 || Math.abs(m.try_ - m.ry) > 0.01) {
          m.rx = lerp(m.rx, m.trx, 0.14); m.ry = lerp(m.ry, m.try_, 0.14);
          m.c.style.setProperty('--rx', m.rx.toFixed(2) + 'deg'); m.c.style.setProperty('--ry', m.ry.toFixed(2) + 'deg');
        }
      }
    }
    for (const f of tickers) f(t);
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
  addEventListener('resize', () => { lastY = -1; activeLink = null; });
})();

/* Launch promo: mystery gift box (separate IIFE, runs after app.js has created Vo mascots). */
(() => {
  const box = document.getElementById('surprise');
  if (!box) return;
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const code = box.querySelector('#promoCode');
  const text = code.textContent.trim();
  const KEY = 'vocca-surprise-open';
  code.innerHTML = [...text].map((c, i) => '<span style="--i:' + i + '">' + c + '</span>').join('');
  const pop = box.querySelector('.vo-pop');
  const confetti = box.querySelector('.confetti');
  const colors = ['#F6B94A', '#5FD8C8', '#F28C6B', '#0F7F76', '#F6F2FA'];

  function burst() {
    if (reduced) return;
    for (let i = 0; i < 28; i++) {
      const p = document.createElement('i');
      const a = Math.random() * Math.PI * 2, d = 70 + Math.random() * 110;
      p.style.setProperty('--x', (Math.cos(a) * d).toFixed(1) + 'px');
      p.style.setProperty('--y', (Math.sin(a) * d - 60).toFixed(1) + 'px');
      p.style.setProperty('--r', (Math.random() * 720 - 360).toFixed(0) + 'deg');
      p.style.background = colors[i % colors.length];
      p.style.animationDelay = (Math.random() * 120).toFixed(0) + 'ms';
      confetti.appendChild(p);
    }
    setTimeout(() => { confetti.innerHTML = ''; }, 1600);
  }

  function open(instant) {
    if (instant || reduced) box.classList.add('instant');
    box.classList.add('open');
    if (!instant) burst();
    const vo = pop && pop._vo;
    if (vo && !instant) setTimeout(() => { vo.set('speaking'); setTimeout(() => vo.set('idle'), 1600); vo.wave(); }, 600);
    if (instant) requestAnimationFrame(() => requestAnimationFrame(() => box.classList.remove('instant')));
    try { localStorage.setItem(KEY, '1'); } catch (e) { /* storage blocked: fine */ }
  }

  let seen = false;
  try { seen = localStorage.getItem(KEY) === '1'; } catch (e) { /* ignore */ }
  if (seen) open(true);
  box.querySelector('.s-open').addEventListener('click', () => {
    open(false);
    setTimeout(() => box.querySelector('.copy-btn').focus({ preventScroll: true }), 700);
  });

  const btn = box.querySelector('.copy-btn');
  const status = box.querySelector('#copyStatus');
  btn.addEventListener('click', async () => {
    let ok = false;
    try { await navigator.clipboard.writeText(text); ok = true; } catch (e) {
      const r = document.createRange(); r.selectNodeContents(code);
      const s = getSelection(); s.removeAllRanges(); s.addRange(r);
      try { ok = document.execCommand('copy'); } catch (e2) { ok = false; }
    }
    btn.textContent = ok ? 'Copied!' : 'Press Ctrl+C';
    btn.classList.toggle('done', ok);
    status.textContent = ok ? 'Code copied' : 'Code selected, press Ctrl+C to copy';
    setTimeout(() => { btn.textContent = 'Copy'; btn.classList.remove('done'); }, 1800);
  });
})();
