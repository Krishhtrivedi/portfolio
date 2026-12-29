/* Motion and behaviour shared by every page. Needs GSAP + ScrollTrigger; Lenis is optional. */
(() => {
  const root = document.documentElement;
  const $ = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => [...c.querySelectorAll(s)];
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const fine = matchMedia('(hover: hover) and (pointer: fine)').matches;
  const move = !!(window.gsap && window.ScrollTrigger) && !calm;
  window.KT_READY = true;
  if (!move) root.classList.remove('anim', 'arriving');

  /* smooth wheel scrolling on desktop; phones keep native scrolling */
  let lenis;
  if (move) {
    gsap.registerPlugin(ScrollTrigger);
    ScrollTrigger.config({ ignoreMobileResize: true });
    if (fine && window.Lenis) {
      lenis = new Lenis({ lerp: .11 });
      lenis.on('scroll', ScrollTrigger.update);
      gsap.ticker.add(t => lenis.raf(t * 1000));
      gsap.ticker.lagSmoothing(0);
    }
  }
  const go = y => lenis ? lenis.scrollTo(y, { offset: typeof y === 'number' ? 0 : -90 }) :
    typeof y === 'number' ? scrollTo({ top: y, behavior: calm ? 'auto' : 'smooth' }) : y.scrollIntoView({ behavior: calm ? 'auto' : 'smooth' });

  /* header */
  const top = $('.top'); let last = 0;
  const onScroll = () => {
    const y = scrollY;
    top.classList.toggle('solid', y > 40);
    top.classList.toggle('hide', y > 400 && y > last + 2 && !root.classList.contains('menu-open'));
    last = y;
  };
  addEventListener('scroll', onScroll, { passive: true }); onScroll();
  top.addEventListener('focusin', () => top.classList.remove('hide'));

  /* menu */
  const burger = $('.burger'), menu = $('.menu'), main = $('main');
  const setMenu = open => {
    root.classList.toggle('menu-open', open);
    burger.setAttribute('aria-expanded', open);
    burger.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
    main.inert = open; document.body.style.overflow = open ? 'hidden' : '';
    if (lenis) open ? lenis.stop() : lenis.start();
    if (open && move) gsap.fromTo('.menu a', { y: 40, opacity: 0 }, { y: 0, opacity: 1, duration: .7, stagger: .035, delay: .15, ease: 'power3.out', clearProps: 'transform' });
  };
  burger.addEventListener('click', () => setMenu(!root.classList.contains('menu-open')));
  addEventListener('keydown', e => { if (e.key === 'Escape' && root.classList.contains('menu-open')) { setMenu(false); burger.focus(); } });
  const toTop = $('[data-top]'); if (toTop) toTop.addEventListener('click', () => go(0));

  /* light and dark: the choice is kept for the next visit */
  const tog = $('[data-theme]'), store = (k, v) => { try { localStorage.setItem(k, v); } catch {} };
  const label = () => tog.setAttribute('aria-label', root.classList.contains('light') ? 'Switch to dark mode' : 'Switch to light mode');
  label();
  tog.addEventListener('click', () => {
    const swap = () => {
      const on = root.classList.toggle('light');
      $('meta[name=theme-color]').content = on ? '#f7f0e1' : '#161412'; store('kt_theme', on ? 'light' : 'dark'); label();
    };
    document.startViewTransition && !calm ? document.startViewTransition(swap) : swap();
  });

  /* the WhatsApp button steps aside for the footer and while someone types */
  const wa = $('.wa'), foot = $('footer');
  if (wa && window.IntersectionObserver) {
    let end = false, typing = false; const set = () => wa.classList.toggle('off', end || typing);
    new IntersectionObserver(x => { end = x[0].isIntersecting; set(); }).observe(foot);
    document.addEventListener('focusin', e => { typing = e.target.matches('input:not([type=range]),textarea') && innerWidth < 1081; set(); });
    document.addEventListener('focusout', () => { typing = false; set(); });
  }

  /* GitHub: draw the saved calendar, then refresh it when the section comes near */
  const git = $('.git');
  if (git) {
    const heat = $('#gitHeat');
    const draw = (start, l) => {
      const off = new Date(start + 'T00:00:00Z').getUTCDay(), p = ['', '', '', '', ''];
      [...l].forEach((v, i) => { const n = i + off; p[v] += `M${(n / 7 | 0) * 14} ${n % 7 * 14}h11v11h-11z`; });
      heat.setAttribute('viewBox', `0 0 ${Math.ceil((l.length + off) / 7) * 14 - 3} 95`);
      heat.innerHTML = p.map((d, i) => `<path class="l${i}" d="${d}"/>`).join('');
    };
    draw(heat.dataset.start, heat.dataset.l);
    const put = (id, v) => { const n = $(id); n.dataset.n = v; if (!move || n.dataset.done) n.textContent = v; };
    const live = async () => {
      const u = git.dataset.user, get = async a => { const r = await fetch(a); if (!r.ok) throw 0; return r.json(); };
      try {
        const [me, c] = await Promise.all([get('https://api.github.com/users/' + u), get(`https://github-contributions-api.jogruber.de/v4/${u}?y=last`)]);
        put('#gitR', +me.public_repos); put('#gitC', +c.total.lastYear);
        draw(c.contributions[0].date, c.contributions.map(d => Math.min(4, Math.max(0, d.level | 0))).join(''));
        $('#gitS').textContent = 'Live from GitHub';
      } catch {} /* the saved copy and its date stay */
    };
    if (window.IntersectionObserver) new IntersectionObserver((x, o) => { if (x[0].isIntersecting) { o.disconnect(); live(); } }, { rootMargin: '500px' }).observe(git);
  }

  /* page transitions */
  const curtain = $('.curtain');
  const uncover = () => {
    if (!root.classList.contains('arriving')) return;
    gsap.fromTo(curtain, { clipPath: 'inset(0% 0% 0% 0%)' }, { clipPath: 'inset(0% 0% 100% 0%)', duration: .7, ease: 'power3.inOut', onStart: () => root.classList.remove('arriving') });
  };
  if (move) uncover();
  document.addEventListener('click', e => {
    const a = e.target.closest('a[href]');
    if (!a || e.defaultPrevented || e.button || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || a.target || a.hasAttribute('download')) return;
    const u = new URL(a.href, location.href);
    if (u.origin !== location.origin || !/^(https?|file):$/.test(u.protocol) || /\.(pdf|svg|png|jpe?g|webp)$/i.test(u.pathname)) return;
    if (u.pathname === location.pathname && u.search === location.search) {
      const t = u.hash && document.getElementById(u.hash.slice(1));
      if (t) { e.preventDefault(); setMenu(false); go(t); history.replaceState(null, '', u.hash); }
      return;
    }
    if (!move) return;
    e.preventDefault();
    try { sessionStorage.setItem('kt_nav', '1'); } catch {}
    gsap.fromTo(curtain, { clipPath: 'inset(100% 0% 0% 0%)' }, { clipPath: 'inset(0% 0% 0% 0%)', duration: .5, ease: 'power3.inOut', onComplete: () => { location.href = u.href; } });
  });
  addEventListener('pageshow', e => { if (e.persisted) { curtain.style.clipPath = ''; setMenu(false); } });

  /* contact: copies the address, sends the message, and offers an email draft if sending fails */
  $$('[data-copy]').forEach(b => b.addEventListener('click', async () => {
    const was = b.textContent;
    try { await navigator.clipboard.writeText(b.dataset.copy); b.textContent = 'Copied'; } catch { b.textContent = b.dataset.copy; }
    setTimeout(() => { b.textContent = was; }, 2200);
  }));
  const form = $('#contactForm');
  if (form) form.addEventListener('submit', async e => {
    e.preventDefault();
    const v = id => $('#' + id).value.trim(), box = $('#contactStatusAlert');
    if (v('contactHoneypot')) return;
    const say = (t, d) => { box.replaceChildren(); const b = document.createElement('strong'), p = document.createElement('p'); b.textContent = t; p.textContent = d; box.append(b, p); };
    const name = v('contactName'), email = v('contactEmail'), subject = `Portfolio message from ${name}`, msg = v('contactMessage');
    if (name.length < 2 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || msg.length < 10) return say('Check your details', 'Enter your name, a valid email and a message of at least 10 characters.');
    const key = form.dataset.key, btn = $('[type=submit]', form);
    if (key) {
      const was = btn.textContent; btn.disabled = true; btn.textContent = 'Sending';
      let ok = false;
      try {
        const r = await fetch('https://api.web3forms.com/submit', { method: 'POST', headers: { 'Content-Type': 'application/json', Accept: 'application/json' }, body: JSON.stringify({ access_key: key, subject, from_name: name, name, email, message: msg }), signal: AbortSignal.timeout(15000) });
        ok = r.ok && (await r.json()).success === true;
      } catch {}
      btn.disabled = false; btn.textContent = was;
      if (ok) { form.reset(); return say('Message sent', 'Thank you. I will reply to the email address you gave.'); }
    }
    const body = `Hello Krish,\n\nMy name is ${name} (${email}).\n\n${msg}`;
    say(key ? 'The message could not be sent' : 'Your draft is ready, not sent yet', key ? 'Your text is safe. Send it from your own email app instead, or copy it.' : 'Open your email app to review and send it, or copy the text.');
    const act = document.createElement('div'), open = document.createElement('a'), copy = document.createElement('button');
    act.className = 'btns'; open.className = copy.className = 'btn'; copy.type = 'button';
    open.href = `mailto:krish.trivedi28@gmail.com?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
    open.textContent = 'Open email app'; copy.textContent = 'Copy draft';
    copy.addEventListener('click', async () => { try { await navigator.clipboard.writeText(`Subject: ${subject}\n\n${body}`); copy.textContent = 'Draft copied'; } catch { copy.textContent = 'Copy is blocked here'; } });
    act.append(open, copy); box.append(act);
  });

  /* pointer: ring, magnetic buttons, tilt, card light */
  if (fine) $$('.spot').forEach(c => c.addEventListener('pointermove', e => {
    const r = c.getBoundingClientRect(); c.style.setProperty('--mx', e.clientX - r.left + 'px'); c.style.setProperty('--my', e.clientY - r.top + 'px');
  }));
  if (move && fine) {
    const ring = $('.ring'), rx = gsap.quickTo(ring, 'x', { duration: .35, ease: 'power3' }), ry = gsap.quickTo(ring, 'y', { duration: .35, ease: 'power3' });
    let seen = false;
    addEventListener('pointermove', e => {
      if (!seen) { seen = true; gsap.set(ring, { x: e.clientX, y: e.clientY }); gsap.to(ring, { opacity: 1, duration: .3 }); }
      rx(e.clientX); ry(e.clientY);
    }, { passive: true });
    document.addEventListener('pointerover', e => {
      const view = e.target.closest('[data-view]'), hot = e.target.closest('a,button,input,textarea');
      ring.classList.toggle('view', !!view);
      gsap.to(ring, { width: view ? 84 : hot ? 58 : 36, height: view ? 84 : hot ? 58 : 36, margin: view ? -42 : hot ? -29 : -18, duration: .35, ease: 'power3' });
    });
    root.addEventListener('pointerleave', () => { seen = false; gsap.to(ring, { opacity: 0, duration: .2 }); });
    $$('.btn,.burger,.tog,.wa').forEach(b => {
      const x = gsap.quickTo(b, 'x', { duration: .5, ease: 'power3' }), y = gsap.quickTo(b, 'y', { duration: .5, ease: 'power3' });
      b.addEventListener('pointermove', e => { const r = b.getBoundingClientRect(); x((e.clientX - r.left - r.width / 2) * .28); y((e.clientY - r.top - r.height / 2) * .38); });
      b.addEventListener('pointerleave', () => { x(0); y(0); });
    });
    $$('.media').forEach(m => {
      const s = $('.shot', m), x = gsap.quickTo(s, 'rotationX', { duration: .7, ease: 'power3' }), y = gsap.quickTo(s, 'rotationY', { duration: .7, ease: 'power3' });
      m.addEventListener('pointermove', e => { const r = m.getBoundingClientRect(); y(((e.clientX - r.left) / r.width - .5) * 13); x(((e.clientY - r.top) / r.height - .5) * -10); });
      m.addEventListener('pointerleave', () => { x(0); y(0); });
    });
  }

  if (!move) return;

  /* text splitting: words sit in masks, screen readers keep the plain string */
  const split = (el, cls) => {
    const words = el.textContent.trim().split(/\s+/);
    const sr = document.createElement('span'), vis = document.createElement('span');
    sr.textContent = words.join(' '); sr.style.cssText = 'position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%);white-space:nowrap'; vis.setAttribute('aria-hidden', 'true');
    const out = words.map((w, i) => {
      const s = document.createElement('span'); s.className = cls; s.style.display = 'inline-block'; s.textContent = w;
      let n = s; if (cls === 'ch') { n = document.createElement('span'); n.className = 'mask'; n.append(s); }
      vis.append(n); if (i < words.length - 1) vis.append(' ');
      return s;
    });
    el.replaceChildren(sr, vis); return out;
  };

  const start = () => {
    /* hero: the name rises, then stretches to full width */
    const hero = $('.hero');
    if (hero) {
      const name = $('.hero-name'), lines = $$('.hero-name>span');
      const chars = lines.flatMap(l => { const t = l.textContent; l.textContent = ''; return [...t].map(c => { const s = document.createElement('span'); s.className = 'ch'; s.textContent = c; l.append(s); return s; }); });
      gsap.set(['.hero-name>span', '.hero-me', '.hero-copy', '.hero-sun'], { opacity: 1 });
      const me = $('.hero-me img');
      gsap.timeline({ defaults: { ease: 'power4.out' }, delay: root.classList.contains('intro-on') ? .7 : root.classList.contains('arriving') ? .4 : .1 })
        .from('.hero-sun', { scale: 0, duration: 1.3, ease: 'expo.out' }, 0)
        .from(me, { yPercent: 22, opacity: 0, duration: 1.2 }, .2)
        .from(chars, { yPercent: 70, opacity: 0, duration: 1, stagger: .035 }, .25)
        .fromTo(name, { '--w': 66 }, { '--w': 122, duration: 1.3, ease: 'expo.inOut' }, .3)
        .from('.hero-copy>*', { y: 28, opacity: 0, duration: .8, stagger: .1 }, 1.05);
      const st = { trigger: hero, start: 'top top', end: 'bottom top', scrub: true };
      gsap.to('.hn-1', { yPercent: 70, ease: 'none', scrollTrigger: st });
      gsap.to('.hero-sun', { yPercent: 26, ease: 'none', scrollTrigger: st });
      gsap.to('.hn-2', { yPercent: -22, ease: 'none', scrollTrigger: st });
      if (fine) {
        const q = [['.hero-sun', 16], ['.hero-me img', -22]].map(([s, k]) => [gsap.quickTo(s, 'x', { duration: 1, ease: 'power3' }), k]);
        hero.addEventListener('pointermove', e => { const n = e.clientX / innerWidth - .5; q.forEach(([f, k]) => f(n * k * 2)); });
      }
    }

    /* film */
    const film = $('.film');
    if (film) {
      film.classList.add('on');
      const lid = $('.film-lid'), g = $('path', lid), figs = $$('figure', film), box = $('.film-in');
      /* zoom into the stem of the T: x 231.5, y 100 in the 322 x 168 logo */
      let W, H, s0;
      const size = () => { W = box.clientWidth; H = box.clientHeight; s0 = Math.min(W * .74 / 322, H * .62 / 168); lid.setAttribute('viewBox', `0 0 ${W} ${H}`); };
      const lidAt = p => {
        const k = Math.pow(Math.max(W / 24, H / 125) * 1.15 / s0, p), s = s0 * k, m = (k - 1) / k || 0;
        const cx = W / 2 + (1 - m) * (231.5 - 161) * s0, cy = H / 2 + (1 - m) * (100 - 84) * s0;
        g.setAttribute('transform', `translate(${cx} ${cy}) scale(${s}) translate(-231.5 -100)`);
        lid.style.visibility = p >= 1 ? 'hidden' : 'visible';
      };
      size(); lidAt(0);
      const o = { p: 0 };
      const tl = gsap.timeline({ defaults: { ease: 'none' }, scrollTrigger: { trigger: film, start: 'top top', end: 'bottom bottom', scrub: fine ? true : .3, onRefresh: () => { size(); lidAt(o.p); } } });
      tl.to(o, { p: 1, duration: 1.3, ease: 'power1.in', onUpdate: () => lidAt(o.p) }, 0).from($('img', figs[0]), { scale: 1.25, duration: 1.3 }, 0).from($('figcaption', figs[0]), { opacity: 0, y: 40, duration: .3 }, 1.15);
      figs.slice(1).forEach((f, i) => {
        const t = 1.75 + i;
        tl.fromTo(f, { clipPath: 'inset(100% 0% 0% 0%)' }, { clipPath: 'inset(0% 0% 0% 0%)', duration: .65 }, t).from($('img', f), { yPercent: 18, scale: 1.12, duration: .65 }, t).to($('img', figs[i]), { yPercent: -10, duration: .65 }, t);
      });
      tl.to({}, { duration: .35 });
    }

    /* headings */
    $$('[data-h]').forEach(h => {
      const w = split(h, 'ch'); gsap.set(h, { opacity: 1 });
      gsap.from(w, { yPercent: 125, rotate: 4, transformOrigin: '0 100%', duration: 1.05, stagger: .07, ease: 'power4.out', scrollTrigger: { trigger: h, start: 'top 88%', once: true } });
    });
    /* statement lights up word by word */
    $$('[data-read]').forEach(p => gsap.fromTo(split(p, 'w'), { opacity: .16 }, { opacity: 1, stagger: .1, ease: 'none', scrollTrigger: { trigger: p, start: 'top 80%', end: 'bottom 48%', scrub: .4 } }));
    /* grouped reveals */
    ScrollTrigger.batch('[data-r]', { start: 'top 92%', once: true, onEnter: b => {
      const t = gsap.fromTo(b, { y: 44, opacity: 0 }, { y: 0, opacity: 1, duration: .9, stagger: .08, ease: 'power3.out', clearProps: 'transform' });
      setTimeout(() => t.progress(1), t.duration() * 1000 + 900); /* content still shows if the browser stalls animation frames */
    } });
    $$('[data-clip]').forEach(m => gsap.to(m, { clipPath: 'inset(0% 0% 0% 0% round 34px)', opacity: 1, duration: 1.2, ease: 'power3.inOut', clearProps: 'clipPath', scrollTrigger: { trigger: m, start: 'top 86%', once: true } }));
    $$('[data-chips]').forEach(u => gsap.from(u.children, { opacity: 0, y: 18, scale: .86, duration: .5, stagger: .035, ease: 'back.out(1.8)', clearProps: 'all', scrollTrigger: { trigger: u, start: 'top 90%', once: true } }));
    /* reading progress, and screens that open up as they arrive */
    const prog = document.createElement('div'); prog.className = 'prog'; document.body.append(prog);
    gsap.to(prog, { scaleX: 1, ease: 'none', scrollTrigger: { start: 0, end: 'max', scrub: .3 } });
    $$('.pcard .media, .ps .media').forEach(m => gsap.fromTo(m, { y: 60, scale: .92, rotationX: 9, transformPerspective: 1400, transformOrigin: '50% 100%' }, { y: 0, scale: 1, rotationX: 0, ease: 'none', scrollTrigger: { trigger: m.parentNode, start: 'top bottom', end: 'top 40%', scrub: true } }));
    $$('.portrait img').forEach(i => gsap.fromTo(i, { scale: 1.14, transformOrigin: '50% 100%' }, { scale: 1, ease: 'none', scrollTrigger: { trigger: i.parentNode, start: 'top bottom', end: 'top 25%', scrub: true } }));
    $$('.ph h1').forEach(h => gsap.to(h, { y: -50, ease: 'none', scrollTrigger: { trigger: h.closest('.ph'), start: 'top top', end: 'bottom top', scrub: true } }));
    /* counters */
    $$('[data-n]').forEach(n => {
      const suf = n.dataset.s || '', o = { v: 0 }; n.textContent = '0' + suf;
      gsap.to(o, { v: 1, duration: 1.7, ease: 'power3.out', onUpdate: () => { n.textContent = Math.round(o.v * n.dataset.n) + suf; }, onComplete: () => { n.dataset.done = 1; }, scrollTrigger: { trigger: n, start: 'top 90%', once: true } });
    });
    /* project cards settle back as the next one covers them */
    gsap.matchMedia().add('(min-width:1081px)', () => {
      const cards = $$('.pcard');
      cards.slice(0, -1).forEach((c, i) => gsap.to(c, { scale: .93, ease: 'none', scrollTrigger: { trigger: cards[i + 1], start: 'top bottom', end: 'top 100px', scrub: true } }));
    });
    /* marquee: drifts, and follows scroll direction */
    $$('.marq').forEach(m => {
      const tw = $$('div', m).map((d, i) => { d.append(...[...d.children].map(c => { const k = c.cloneNode(true); k.setAttribute('aria-hidden', 'true'); return k; })); return gsap.fromTo(d, { xPercent: i % 2 ? -50 : 0 }, { xPercent: i % 2 ? 0 : -50, duration: 42, ease: 'none', repeat: -1, paused: true }); });
      let back;
      ScrollTrigger.create({ trigger: m, start: 'top bottom', end: 'bottom top',
        onToggle: s => tw.forEach(t => t.paused(!s.isActive)),
        onUpdate: s => { const k = gsap.utils.clamp(1, 5, 1 + Math.abs(s.getVelocity()) / 700); tw.forEach(t => t.timeScale(k)); clearTimeout(back); back = setTimeout(() => tw.forEach(t => gsap.to(t, { timeScale: 1, duration: .8 })), 120); } });
    });
    $$('.giant').forEach(g => gsap.from(g, { yPercent: 70, ease: 'none', scrollTrigger: { trigger: g.parentNode, start: 'bottom bottom+=260', end: 'bottom bottom', scrub: true } }));
    ScrollTrigger.refresh();
    if (location.hash) { const t = document.getElementById(location.hash.slice(1)); if (t) requestAnimationFrame(() => go(t)); }
  };
  /* wait briefly for the font so the hero measures correctly */
  Promise.race([document.fonts ? document.fonts.ready : 0, new Promise(r => setTimeout(r, 900))]).then(start);
})();
