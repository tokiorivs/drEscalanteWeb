(() => {
  'use strict';
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const root = document.documentElement;
  const body = document.body;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const anim = !!(window.gsap && window.ScrollTrigger) && !reduce;
  const isHome = !!$('#preloader');
  const header = $('#header');
  let lenis = null;
  let menuOpen = false;
  let sectionDark = false;

  document.addEventListener('click', (e) => {
    const b = e.target.closest('.vframe[data-yt]');
    if (!b || b.querySelector('iframe')) return;
    const f = document.createElement('iframe');
    f.src = `https://www.youtube-nocookie.com/embed/${b.dataset.yt}?autoplay=1&rel=0`;
    f.title = b.getAttribute('aria-label') || 'Video';
    f.allow = 'accelerometer; autoplay; encrypted-media; picture-in-picture';
    f.allowFullscreen = true;
    b.append(f);
  });

  const ytTiles = $$('.yt__tile');
  const ytActivate = (t) => {
    if (t.classList.contains('is-on')) return;
    ytTiles.forEach((x) => { x.classList.toggle('is-on', x === t); x.querySelector('iframe')?.remove(); });
  };
  ytTiles.forEach((t) => {
    t.addEventListener('mouseenter', () => { if (matchMedia('(hover: hover) and (min-width: 901px)').matches) ytActivate(t); });
    t.addEventListener('focus', () => ytActivate(t));
    t.addEventListener('click', () => {
      if (!t.classList.contains('is-on')) return ytActivate(t);
      if (t.querySelector('iframe')) return;
      const f = document.createElement('iframe');
      f.src = `https://www.youtube-nocookie.com/embed/${t.dataset.yt}?autoplay=1&rel=0`;
      f.title = t.getAttribute('aria-label');
      f.allow = 'accelerometer; autoplay; encrypted-media; picture-in-picture';
      f.allowFullscreen = true;
      t.append(f);
    });
  });

  const menu = $('#menu'), burger = $('#burger');
  const applyHeaderTheme = () => header.classList.toggle('on-dark', menuOpen || sectionDark);
  const toggleMenu = (force) => {
    menuOpen = typeof force === 'boolean' ? force : !menuOpen;
    burger.setAttribute('aria-expanded', String(menuOpen));
    burger.setAttribute('aria-label', menuOpen ? 'Cerrar menú' : 'Abrir menú');
    applyHeaderTheme();
    if (anim) {
      if (menuOpen) {
        menu.style.visibility = 'visible'; lenis?.stop();
        gsap.to(menu, { '--r': '2600px', duration: 1, ease: 'power3.inOut' });
        gsap.fromTo('.menu__nav a span', { yPercent: 115 }, { yPercent: 0, duration: .9, stagger: .05, ease: 'power3.out', delay: .3 });
        gsap.fromTo('.menu__side > *', { y: 30, opacity: 0 }, { y: 0, opacity: 1, duration: .8, stagger: .08, delay: .5, ease: 'power3.out' });
      } else {
        gsap.to(menu, { '--r': '0px', duration: .75, ease: 'power3.inOut', onComplete: () => { menu.style.visibility = 'hidden'; lenis?.start(); } });
      }
    } else {
      menu.style.visibility = menuOpen ? 'visible' : 'hidden';
      menu.style.clipPath = menuOpen ? 'none' : '';
      body.style.overflow = menuOpen ? 'hidden' : '';
    }
  };
  burger.addEventListener('click', () => toggleMenu());
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && menuOpen) toggleMenu(false); });

  const fmt = new Intl.NumberFormat('es-PE');
  const heroData = [
    { w: 'Laparoscopia', aria: 'cirugía laparoscópica', n: '01',
      p: 'Una cámara especializada permite operar con mayor exactitud, menor sangrado y una cicatriz más pequeña. Menos dolor, menos días en clínica.' },
    { w: 'Cirugía compleja', aria: 'cirugía de alta complejidad', n: '02',
      p: 'Combinamos técnicas quirúrgicas avanzadas para resolver problemas urológicos complejos con un alto nivel de pericia.' },
    { w: 'Endourología', aria: 'endourología y láser', n: '03',
      p: 'Láser Holmium y Thulium pulsado para tratar próstata y cálculos renales sin abrir, con una recuperación mucho más rápida.' },
  ];
  const heroTabs = $$('[data-hero]');
  const wordEl = $('#hero-word-inner');
  const heroH1 = $('#hero-word');
  let heroCur = 0, heroTimer = null;

  const buildWord = (t) => {
    wordEl.textContent = '';
    [...t].forEach((c) => { const s = document.createElement('span'); s.className = 'ch'; s.textContent = c === ' ' ? ' ' : c; wordEl.append(s); });
    fitWord();
    return [...wordEl.children];
  };
  function fitWord() {
    if (!wordEl) return;
    const hero = $('#inicio'); heroH1.style.fontSize = '100px';
    const w = wordEl.getBoundingClientRect().width || 1;
    const size = Math.min(100 * (innerWidth * 0.96) / w, hero.clientHeight * (innerWidth < 900 ? 0.3 : 0.52));
    heroH1.style.fontSize = size + 'px';
  }
  const heroTexts = (i) => {
    const d = heroData[i];
    heroTabs.forEach((b, k) => { b.classList.toggle('is-active', k === i); b.setAttribute('aria-selected', String(k === i)); });
  };
  const setHero = (i) => {
    if (i === heroCur) return;
    const prev = heroCur; heroCur = i; heroTexts(i);
    if (!anim) { buildWord(heroData[i].w); return; }
    gsap.to($$('.ch', wordEl), { yPercent: -115, duration: .45, stagger: .018, ease: 'power3.in',
      onComplete: () => { gsap.fromTo(buildWord(heroData[i].w), { yPercent: 115 }, { yPercent: 0, duration: .75, stagger: .03, ease: 'power3.out' }); } });
  };
  heroTabs.forEach((b, i) => b.addEventListener('click', () => { clearInterval(heroTimer); setHero(i); }));
  const heroLens = $('#hero-lens');
  if (heroLens && matchMedia('(hover: hover)').matches) {
    addEventListener('pointermove', (e) => {
      heroLens.style.setProperty('--mx', (e.clientX / innerWidth - 0.5).toFixed(3));
      heroLens.style.setProperty('--my', (e.clientY / innerHeight - 0.5).toFixed(3));
    }, { passive: true });
  }
  const zoomEl = $('#lenszoom'), zoomBtn = $('#hero-zoom-btn');
  if (zoomEl && zoomBtn && heroLens && window.gsap) {
    const stage = $('.lenszoom__stage', zoomEl), zvid = $('video', zoomEl), lensVid = $('video', heroLens);
    const closeBtn = $('.lenszoom__close', zoomEl);
    const LENS = [[36.5,55.9],[37.1,63.0],[37.2,69.5],[36.8,75.0],[35.8,79.8],[33.9,83.8],[30.9,87.1],[27.3,89.5],[23.7,90.4],[19.7,90.1],[16.1,88.5],[13.3,85.6],[10.9,81.6],[9.1,76.4],[7.9,69.8],[7.2,62.8],[7.0,56.5],[7.2,50.5],[8.2,44.9],[10.4,39.6],[13.4,34.9],[16.7,31.6],[20.4,29.4],[24.0,28.6],[27.2,29.4],[30.2,31.9],[32.5,35.6],[34.2,40.7],[35.3,47.1],[36.2,53.6],[56.1,44.6],[56.0,40.4],[55.8,35.6],[56.1,30.9],[57.3,26.8],[59.3,23.0],[61.7,19.7],[64.7,17.0],[68.1,14.7],[71.5,13.1],[75.0,12.1],[78.4,11.9],[81.2,13.0],[83.8,15.3],[85.9,18.4],[87.7,22.5],[89.1,27.5],[90.1,32.9],[90.9,39.2],[91.3,45.5],[91.1,51.4],[90.4,57.0],[89.0,62.1],[86.8,66.7],[83.9,70.7],[80.7,73.8],[77.1,75.9],[73.4,77.2],[70.2,77.6],[67.2,77.1],[64.5,75.3],[62.1,71.8],[60.1,67.1],[58.5,62.6],[57.5,58.2],[56.9,53.8],[56.4,49.8],[56.1,45.9]];
    const st = { open: false, p: 0, pairs: [], origin: '50% 50%', s0: .2, acc: 0, last: 0, touchY: null, tween: null };
    const lerp = (a, b, t) => a + (b - a) * t;
    const pathSampler = (pts, closed) => {
      const P = closed ? [...pts, pts[0]] : pts, cum = [0];
      for (let i = 1; i < P.length; i++) cum.push(cum[i - 1] + Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1]));
      const total = cum[cum.length - 1];
      return { total, at(f) {
        const d = (f % 1) * total; let i = 1; while (i < cum.length - 1 && cum[i] < d) i++;
        const t = (d - cum[i - 1]) / ((cum[i] - cum[i - 1]) || 1);
        return [lerp(P[i - 1][0], P[i][0], t), lerp(P[i - 1][1], P[i][1], t)];
      } };
    };
    const build = (r) => {
      const vw = innerWidth, vh = innerHeight;
      const lens = pathSampler(LENS.map(([x, y]) => [r.left + x / 100 * r.width, r.top + y / 100 * r.height]), true);
      const border = pathSampler([[0, vh / 2], [0, 0], [vw, 0], [vw, vh], [0, vh], [0, vh / 2]], false);
      const P = border.total, corners = [vh / 2, vh / 2 + vw, vh / 2 + vw + vh, vh / 2 + vw + vh + vw].map((d) => d / P);
      const fr = [...Array.from({ length: 72 }, (_, i) => i / 72), ...corners].sort((a, b) => a - b);
      st.pairs = fr.map((f) => [lens.at(f), border.at(Math.min(f, .99999))]);
      const cx = r.left + r.width / 2, cy = r.top + r.height / 2;
      st.origin = `${cx}px ${cy}px`;
      st.s0 = Math.max(r.width / vw, r.height / vh) * 1.25;
    };
    /* fase final: se atraviesa el lente — la forma del lente crece hasta salir de la pantalla y el video queda a pantalla completa, por delante del rostro */
    const paint = (p) => {
      st.p = p; const B = st.B; if (!B) return;
      if (p >= .999) { stage.style.clipPath = 'none'; zvid.style.transformOrigin = '50% 50%'; zvid.style.transform = 'none'; return; }
      const K = Math.exp(Math.log(B.Kf) * p);
      stage.style.clipPath = 'polygon(' + B.vpts.map(([px, py]) => `${(B.ox + (px - B.ox) * K).toFixed(1)}px ${(B.oy + (py - B.oy) * K).toFixed(1)}px`).join(',') + ')';
      zvid.style.transformOrigin = `${B.vw / 2}px ${B.vh / 2}px`;
      zvid.style.transform = `scale(${lerp(B.s0S, 1, p).toFixed(4)})`;
    };
    const stopKeys = (e) => { if (['ArrowDown', 'ArrowUp', 'PageDown', 'PageUp', ' ', 'End', 'Home'].includes(e.key)) { e.preventDefault(); if (e.key !== 'ArrowUp' && e.key !== 'PageUp') close(); } if (e.key === 'Escape') close(); };
    const onWheel = (e) => {
      e.preventDefault(); e.stopPropagation();
      if (st.tween && st.tween.isActive()) return;
      const t = performance.now(); if (t - st.last > 220) st.acc = 0; st.last = t;
      st.acc += Math.abs(e.deltaY * (e.deltaMode === 1 ? 16 : 1));
      if (st.acc >= 90) close();
    };
    const onTouchStart = (e) => { st.touchY = e.touches[0]?.clientY ?? null; };
    const onTouchMove = (e) => {
      e.preventDefault();
      const y = e.touches[0]?.clientY; if (y == null || st.touchY == null || (st.tween && st.tween.isActive())) return;
      if (Math.abs(st.touchY - y) >= 60) close();
    };
    const lock = () => {
      lenis?.stop(); root.style.overflow = 'hidden';
      addEventListener('wheel', onWheel, { capture: true, passive: false });
      addEventListener('keydown', stopKeys, true);
      addEventListener('touchstart', onTouchStart, { passive: true });
      addEventListener('touchmove', onTouchMove, { passive: false, capture: true });
      addEventListener('resize', close);
    };
    const unlock = () => {
      root.style.overflow = ''; lenis?.start();
      removeEventListener('wheel', onWheel, true);
      removeEventListener('keydown', stopKeys, true);
      removeEventListener('touchstart', onTouchStart);
      removeEventListener('touchmove', onTouchMove, true);
      removeEventListener('resize', close);
    };
    const arch = $('#hero-arch');
    let face = null;
    const open = () => {
      if (st.open) return; st.open = true;
      const ar = arch.getBoundingClientRect(), lr = heroLens.getBoundingClientRect();
      const vw = innerWidth, vh = innerHeight;
      const cx = lr.left + lr.width / 2, cy = lr.top + lr.height / 2;
      const S = Math.min(Math.max(vw * .8 / lr.width, 1.6), 10);
      /* copia fiel del retrato que "viaja hacia adelante" antes de abrir el video */
      face = document.createElement('div'); face.className = 'lenszoom__face';
      const clone = arch.cloneNode(true);
      clone.removeAttribute('id'); $$('[id]', clone).forEach((n) => n.removeAttribute('id')); $('button', clone)?.remove();
      Object.assign(clone.style, { position: 'fixed', left: ar.left + 'px', top: ar.top + 'px', width: ar.width + 'px', height: ar.height + 'px', bottom: 'auto', transform: 'none', aspectRatio: 'auto' });
      const cv = $('video', clone); try { cv.currentTime = lensVid?.currentTime || 0; } catch (_) {}
      face.append(clone); zoomEl.insertBefore(face, stage);
      arch.style.visibility = 'hidden';
      try { zvid.currentTime = lensVid?.currentTime || 0; } catch (_) {}
      zvid.play().catch(() => {});
      zoomEl.classList.add('is-open'); zoomEl.setAttribute('aria-hidden', 'false');
      lock();
      st.tween?.kill();
      /* el video vive dentro del lente y lo sigue mientras el rostro se acerca: siempre por delante de la foto */
      const lensPts = LENS.map(([px, py]) => [lr.left + px / 100 * lr.width, lr.top + py / 100 * lr.height]);
      const s0 = Math.max(lr.width / vw, lr.height / vh) * 1.25;
      {
        const tx0 = vw / 2 - cx, ty0 = vh / 2 - cy, H = lr.height * S, oy = vh / 2 - H / 2 + .08 * H;
        st.B = { vpts: lensPts.map(([px, py]) => [cx + (px - cx) * S + tx0, cy + (py - cy) * S + ty0]), ox: vw / 2, oy, vw, vh, s0S: s0 * S,
          Kf: Math.max(oy / (.08 * H), (vh - oy) / (.22 * H), 2.5) * 1.2 };
      }
      /* el rostro se acerca y la foto se disuelve en el video, que aparece a pantalla completa */
      const o = { p: 0 }, DIVE = 1.25;
      stage.style.clipPath = 'none'; stage.style.opacity = '0';
      zvid.style.transformOrigin = '50% 50%'; zvid.style.transform = 'scale(1.12)';
      gsap.set(clone, { transformOrigin: `${cx - ar.left}px ${cy - ar.top}px`, x: 0, y: 0, scale: 1 });
      const tl = gsap.timeline({ paused: true,
        onComplete: () => { zoomEl.classList.add('is-ui'); closeBtn.focus({ preventScroll: true }); },
        onReverseComplete: () => {
          zoomEl.classList.remove('is-open'); zoomEl.setAttribute('aria-hidden', 'true'); zvid.pause(); unlock();
          stage.style.opacity = ''; zvid.style.transform = '';
          arch.style.visibility = ''; face?.remove(); face = null; zoomBtn.focus({ preventScroll: true });
        } });
      tl.fromTo(face, { backgroundColor: 'rgba(236,228,217,0)' }, { backgroundColor: 'rgb(236,228,217)', duration: .35, ease: 'none' }, 0)
        .fromTo(clone, { x: 0, y: 0, scale: 1 }, { x: vw / 2 - cx, y: vh / 2 - cy, scale: S, duration: DIVE, ease: 'power3.in' }, 0)
        .to(stage, { opacity: 1, duration: 1.1, ease: 'power1.inOut' }, DIVE * .55)
        .to(zvid, { scale: 1, duration: 1.6, ease: 'power2.out' }, DIVE * .55)
        .to(o, { p: 1, duration: 1.1, ease: 'none', onUpdate: () => { st.p = o.p; } }, DIVE * .55);
      st.tween = tl;
      if (reduce) { tl.progress(1); } else { tl.timeScale(1).play(); }
    };
    function close() {
      if (!st.open) return;
      st.open = false; zoomEl.classList.remove('is-ui');
      const tl = st.tween; if (!tl) return;
      tl.timeScale(reduce ? 1000 : 1.4).reverse();
    }
    zoomBtn.addEventListener('click', open);
    zoomEl.addEventListener('click', () => { if (st.open && st.p > .95) close(); });
  }
  if (wordEl) { buildWord(heroData[0].w); document.fonts?.ready.then(fitWord); }

  const newsList = $('#news-list');
  if (newsList && window.NOTICIAS) {
    newsList.innerHTML = window.NOTICIAS.slice(0, window.NOTICIAS_MAX || 3).map((n) => `
      <div class="news__item">
        <a class="pola" href="${window.notaUrl(n)}">
          <div class="pola__img"><img src="${n.img}" alt="${n.alt || ''}" loading="lazy" width="${n.w}" height="${n.h}"></div>
          <small>${n.categoria}</small><h3>${n.titulo}</h3>
        </a>
      </div>`).join('');
  }

  const blogList = $('#blog-list');
  if (blogList && window.NOTICIAS) {
    blogList.innerHTML = window.NOTICIAS.map((n) => `
      <div class="blog__item">
        <a class="pola" href="${window.notaUrl(n)}">
          <div class="pola__img"><img src="${n.img}" alt="${n.alt || ''}" loading="lazy" width="${n.w}" height="${n.h}"></div>
          <small>${n.categoria}</small><h3>${n.titulo}</h3>
        </a>
      </div>`).join('');
  }

  /* Noticias: carrusel infinito (deriva solo, se acelera con el scroll, se arrastra) */
  (() => {
    const sec = $('#novedades'), rail = $('#nws-rail'), track = $('#nws-track'); if (!sec || !rail || !track) return;
    const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (still || !('IntersectionObserver' in window)) { sec.classList.add('is-static'); return; }
    track.insertAdjacentHTML('beforeend', track.innerHTML);
    $$('.nws__f', track).forEach((a, i, all) => { if (i >= all.length / 2) { a.setAttribute('aria-hidden', 'true'); a.tabIndex = -1; } });
    let x = 0, vel = 0, drag = false, moved = 0, lastX = 0, lastY = scrollY, visible = false, hover = false, last = performance.now(), setW = 0;
    const measure = () => { setW = track.scrollWidth / 2; };
    measure(); addEventListener('resize', measure); addEventListener('load', measure);
    new IntersectionObserver((e) => { visible = e[0].isIntersecting; if (visible) sec.classList.add('is-in'); }, { threshold: .15 }).observe(sec);
    rail.addEventListener('pointerenter', () => { hover = true; }); rail.addEventListener('pointerleave', () => { hover = false; });
    rail.addEventListener('pointerdown', (e) => { drag = true; moved = 0; lastX = e.clientX; vel = 0; rail.classList.add('is-drag'); });
    addEventListener('pointermove', (e) => { if (!drag) return; const dx = e.clientX - lastX; lastX = e.clientX; moved += Math.abs(dx); x += dx; vel = dx; });
    const end = () => { drag = false; rail.classList.remove('is-drag'); };
    addEventListener('pointerup', end); addEventListener('pointercancel', end);
    rail.addEventListener('click', (e) => { if (moved > 6) e.preventDefault(); }, true);
    const tick = (now) => {
      const dt = Math.min(48, now - last) / 16.67; last = now;
      const sy = scrollY, dy = sy - lastY; lastY = sy;
      if (visible) {
        if (!drag) { vel *= Math.pow(.94, dt); x += (hover ? -.25 : -.7) * dt + vel * dt; x -= dy * .45; }
        if (setW) x = ((x % setW) - setW) % setW;
        track.style.transform = `translate3d(${x}px,0,0)`;
      }
      requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  })();

  const staticMode = () => {
    root.classList.add('no-anim');
    body.classList.remove('is-loading');
    $$('[data-count]').forEach((c) => (c.textContent = fmt.format(+c.dataset.count)));
    const items = $$('.qitem'), dots = $$('#quote-nav button');
    const show = (i) => { items.forEach((it, k) => it.classList.toggle('is-on', k === i)); dots.forEach((d, k) => d.classList.toggle('is-on', k === i)); };
    let cur = 0; const go = (i) => { cur = (i + items.length) % items.length; show(cur); };
    dots.forEach((d, i) => d.addEventListener('click', () => go(i)));
    $('#quote-prev')?.addEventListener('click', () => go(cur - 1)); $('#quote-next')?.addEventListener('click', () => go(cur + 1));
  };
  if (!anim) { staticMode(); return; }

  gsap.registerPlugin(ScrollTrigger);
  if (window.Lenis) {
    lenis = new Lenis({ lerp: 0.1, smoothWheel: true });
    lenis.on('scroll', ScrollTrigger.update);
    gsap.ticker.add((t) => lenis.raf(t * 1000));
    gsap.ticker.lagSmoothing(0);
  }

  const splitWords = (el) => {
    const walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT); const texts = [];
    while (walker.nextNode()) texts.push(walker.currentNode);
    texts.forEach((t) => {
      const frag = document.createDocumentFragment();
      t.textContent.split(/(\s+)/).forEach((part) => {
        if (part === '' || /^\s+$/.test(part)) { frag.append(part); return; }
        const w = document.createElement('span'); w.className = 'w';
        const i = document.createElement('span'); i.className = 'wi'; i.textContent = part; w.append(i); frag.append(w);
      });
      t.replaceWith(frag);
    });
    return $$('.wi', el);
  };

  const setupScrollAnims = () => {

    $$('[data-split]').forEach((el) => {
      const words = splitWords(el);
      gsap.from(words, { yPercent: 115, duration: 1, stagger: .06, ease: 'power4.out', scrollTrigger: { trigger: el, start: 'top 88%', once: true } });
    });

    $$('[data-reveal]').forEach((el) => gsap.from(el, { y: 50, opacity: 0, duration: 1, ease: 'power3.out', scrollTrigger: { trigger: el, start: 'top 92%', once: true } }));

    $$('[data-count]').forEach((el) => {
      const end = +el.dataset.count, o = { v: 0 }; el.textContent = '0';
      ScrollTrigger.create({ trigger: el, start: 'top 88%', once: true, onEnter: () => gsap.to(o, { v: end, duration: 2.2, ease: 'power3.out', onUpdate: () => (el.textContent = fmt.format(Math.round(o.v))) }) });
    });
    $$('.stat').forEach((s, i) => gsap.from(s, { y: 40, opacity: 0, duration: .9, delay: i * .1, ease: 'power3.out', scrollTrigger: { trigger: '.stats__grid', start: 'top 85%', once: true } }));

    const q = $('#testimonios');
    if (q) {
      gsap.timeline({ scrollTrigger: { trigger: q, start: 'top bottom', end: 'bottom top', scrub: true } })
        .fromTo(q, { backgroundColor: '#060f20' }, { backgroundColor: '#1f4682', ease: 'none', duration: 1 })
        .to(q, { backgroundColor: '#060f20', ease: 'none', duration: 1 });
    }

    if ($('#mosaic')) {
      const mt = { trigger: '#mosaic', start: 'top bottom', end: 'bottom top', scrub: .8 };
      gsap.fromTo('.mosaic__row.row-1', { xPercent: 4.6 }, { xPercent: -4.6, ease: 'none', scrollTrigger: mt });
      gsap.fromTo('.mosaic__row.row-2', { xPercent: -4.6 }, { xPercent: 4.6, ease: 'none', scrollTrigger: mt });
    }
    gsap.fromTo('#footer-big', { yPercent: 45 }, { yPercent: 8, ease: 'none', scrollTrigger: { trigger: '.footer', start: 'top bottom', end: 'bottom bottom', scrub: true } });

    if (isHome) {
      gsap.to('#hero-arch', { yPercent: -8, scale: 1.05, ease: 'none', scrollTrigger: { trigger: '#inicio', start: 'top top', end: 'bottom top', scrub: true } });
      gsap.to('#hero-word', { yPercent: 28, ease: 'none', scrollTrigger: { trigger: '#inicio', start: 'top top', end: 'bottom top', scrub: true } });
    }

    const pin = $('#experto-pin'), track = $('#experto-track');
    if (pin && track) {
      const ruler = $('#ruler');
      const buildRuler = () => {
        if (!ruler) return; ruler.textContent = '';
        const caps = ['Tamaño normal', 'Crecimiento moderado', 'Próstata grande', 'HoLEP · ThuLEP', 'Sin límite de tamaño', 'Alta complejidad'], step = 210, n = Math.ceil(track.scrollWidth / step);
        for (let k = 0; k < n; k++) {
          const b = document.createElement('b');
          b.innerHTML = `<span class="rn">${(k + 1) * 30}<small>g</small></span>` + (caps[k] ? `<span class="rc">${caps[k]}</span>` : '');
          b.style.left = (k * step + 105) + 'px'; ruler.append(b);
        }
      };
      const mm = gsap.matchMedia();
      mm.add('(min-width: 901px)', () => {
        buildRuler();
        const dist = () => Math.max(0, track.scrollWidth - innerWidth);
        gsap.to(track, { x: () => -dist(), ease: 'none', scrollTrigger: { trigger: pin, start: 'top top', end: () => '+=' + dist(), pin: true, scrub: .8, invalidateOnRefresh: true, anticipatePin: 1 } });
        gsap.to('#experto-bg', { x: () => -dist() * .3, ease: 'none', scrollTrigger: { trigger: pin, start: 'top top', end: () => '+=' + dist(), scrub: .8, invalidateOnRefresh: true } });
        gsap.utils.toArray('.xcard__frame').forEach((f, i) => gsap.fromTo(f, { y: 60 * (i % 2 ? -1 : 1) }, { y: 0, ease: 'none', scrollTrigger: { trigger: pin, start: 'top top', end: () => '+=' + dist() * .5, scrub: true } }));
      });
    }

    const news = $('#noticias'), items = $$('.news__item');
    if (news && items.length) {
      const nmm = gsap.matchMedia();
      nmm.add('(min-width: 901px)', () => {
        const rot = [-1.8, 1.4, -0.7, 1.1, -0.9], offx = [-18, 15, 0, 10, -7], bg = getComputedStyle(news).backgroundColor;
        const head = $('#news-head');
        let dark = false;
        const tl = gsap.timeline({ defaults: { ease: 'none' }, scrollTrigger: { trigger: news, start: 'top top', end: 'bottom bottom', scrub: .9, invalidateOnRefresh: true,
          onUpdate: (self) => {
            const d = self.progress > .3;
            if (d === dark) return;
            dark = d; news.dataset.theme = d ? 'dark' : 'light';
            if (self.isActive) { sectionDark = d; applyHeaderTheme(); }
          } } });
        items.forEach((el, i) => tl.fromTo(el,
          { xPercent: -50, yPercent: -50, x: offx[i % 5], y: () => (i === 0 ? innerHeight * .42 : innerHeight), rotation: rot[i % 5] * (i === 0 ? 1.4 : 2.5) },
          { xPercent: -50, yPercent: -50, x: offx[i % 5], y: 0, rotation: rot[i % 5], duration: i === 0 ? .2 : .26, ease: 'power2.out' }, i === 0 ? 0 : .08 + i * .24));
        tl.fromTo(news, { backgroundColor: bg }, { backgroundColor: '#060f20', duration: .6 }, .06)
          .fromTo(head, { color: '#1f4682' }, { color: '#eaf2fb', duration: .6 }, .06);
      });
      nmm.add('(max-width: 900px)', () => {
        items.forEach((el, i) => gsap.from(el, { y: 70, opacity: 0, duration: 1, ease: 'power3.out', scrollTrigger: { trigger: el, start: 'top 90%', once: true } }));
      });
    }

    const label = $('#hdr-label');
    const setSection = (sec) => {
      sectionDark = sec.dataset.theme === 'dark'; applyHeaderTheme();
      if (label && label.textContent !== sec.dataset.label) {
        gsap.to(label, { yPercent: -110, duration: .25, ease: 'power2.in', onComplete: () => { label.textContent = sec.dataset.label; gsap.fromTo(label, { yPercent: 110 }, { yPercent: 0, duration: .35, ease: 'power2.out' }); } });
      }
    };
    $$('[data-label]').forEach((sec) => ScrollTrigger.create({ trigger: sec, start: 'top 45px', end: 'bottom 45px', onToggle: (s) => s.isActive && setSection(sec) }));
  };

  /* Carrusel de testimonios (móvil): gira solo, se pausa al tocar, al reproducir o fuera de pantalla */
  (() => {
    const m = $('#mosaic'); if (!m || !('IntersectionObserver' in window)) return;
    const mq = matchMedia('(max-width: 800px)'), still = matchMedia('(prefers-reduced-motion: reduce)');
    let timer = null, visible = false, hold = false, resume = null;
    const items = () => $$('.mosaic__item', m);
    const next = () => {
      const its = items(); if (!mq.matches || !visible || hold || !its.length || m.querySelector('iframe')) return;
      if (m.scrollLeft + m.clientWidth >= m.scrollWidth - 6) { m.scrollTo({ left: 0, behavior: 'smooth' }); return; }
      const mid = m.scrollLeft + m.clientWidth / 2;
      let cur = 0; its.forEach((it, i) => { if (it.offsetLeft + it.offsetWidth / 2 <= mid + 4) cur = i; });
      const t = its[(cur + 1) % its.length];
      m.scrollTo({ left: t.offsetLeft - (m.clientWidth - t.offsetWidth) / 2, behavior: 'smooth' });
    };
    const step = (d) => {
      const its = items(); if (!its.length) return;
      const mid = m.scrollLeft + m.clientWidth / 2, max = m.scrollWidth - m.clientWidth;
      let cur = 0, best = 1e9; its.forEach((it, i) => { const dist = Math.abs(it.offsetLeft + it.offsetWidth / 2 - mid); if (dist < best) { best = dist; cur = i; } });
      let left;
      if (d > 0 && (cur === its.length - 1 || m.scrollLeft >= max - 6)) left = 0;
      else if (d < 0 && cur === 0) left = max;
      else { const t = its[cur + d]; left = Math.min(max, Math.max(0, t.offsetLeft - (m.clientWidth - t.offsetWidth) / 2)); }
      m.scrollTo({ left, behavior: 'smooth' });
      pause();
    };
    $('#mosaic-prev')?.addEventListener('click', () => step(-1)); $('#mosaic-next')?.addEventListener('click', () => step(1));
    const start = () => { clearInterval(timer); if (!still.matches) timer = setInterval(next, 3800); };
    const pause = () => { hold = true; clearTimeout(resume); resume = setTimeout(() => { hold = false; }, 6000); };
    ['touchstart', 'pointerdown', 'wheel'].forEach((ev) => m.addEventListener(ev, pause, { passive: true }));
    new IntersectionObserver((es) => { visible = es[0].isIntersecting; }, { threshold: .4 }).observe(m);
    start();
  })();

  const qItems = $$('.qitem'), qDots = $$('#quote-nav button');
  let qCur = 0, qTimer = null, qWords = new Map();
  qItems.forEach((it, i) => { const h = $('h2', it); qWords.set(i, splitWords(h)); if (i) gsap.set(it, { opacity: 0 }); });
  const showQuote = (i) => {
    if (i === qCur) return;
    const out = qItems[qCur], inn = qItems[i]; qCur = i;
    qDots.forEach((d, k) => d.classList.toggle('is-on', k === i));
    gsap.to(qWords.get([...qItems].indexOf(out)), { yPercent: -115, duration: .4, stagger: .02, ease: 'power2.in' });
    gsap.to(out, { opacity: 0, duration: .45, delay: .2, onComplete: () => out.classList.remove('is-on') });
    inn.classList.add('is-on');
    gsap.set(qWords.get(i), { yPercent: 115 });
    gsap.to(inn, { opacity: 1, duration: .5, delay: .55 });
    gsap.to(qWords.get(i), { yPercent: 0, duration: .9, stagger: .05, delay: .6, ease: 'power4.out' });
    gsap.fromTo($$('p, cite', inn), { y: 20, opacity: 0 }, { y: 0, opacity: 1, duration: .8, stagger: .1, delay: .9, ease: 'power3.out' });
  };
  const quoteSec = $('#testimonios');
  let qActive = false;
  const qAuto = () => { clearInterval(qTimer); if (qActive) qTimer = setInterval(() => showQuote((qCur + 1) % qItems.length), 8000); };
  const qGo = (i) => { showQuote((i + qItems.length) % qItems.length); qAuto(); };
  qDots.forEach((d, i) => d.addEventListener('click', () => qGo(i)));
  $('#quote-prev')?.addEventListener('click', () => qGo(qCur - 1));
  $('#quote-next')?.addEventListener('click', () => qGo(qCur + 1));
  if (quoteSec) ScrollTrigger.create({ trigger: quoteSec, start: 'top 60%', end: 'bottom 40%', onToggle: (s) => { qActive = s.isActive; qAuto(); } });

  const startHeroAuto = () => { heroTimer = setInterval(() => setHero((heroCur + 1) % heroData.length), 8000); };

  const runIntro = () => {
    body.classList.remove('is-loading');
    setupScrollAnims();
    ScrollTrigger.refresh();
    if (!isHome) {
      const words = splitWords($('.page-hero h1, .tr-hero h1, .post-hero h1') || document.body);
      gsap.from(words, { yPercent: 115, duration: .6, stagger: .025, ease: 'power3.out', delay: 0 });
      return;
    }
    const chars = $$('.ch', wordEl);
    gsap.set(chars, { yPercent: 115 });
    gsap.set('#hero-arch', { yPercent: 14, opacity: 0 });
    gsap.set(['#hero-aside', '.header > *'], { opacity: 0 });
    const tl = gsap.timeline({ defaults: { ease: 'power3.out' }, onComplete: startHeroAuto });
    tl.to('#preloader', { yPercent: -100, duration: 1, ease: 'power4.inOut' })
      .to(chars, { yPercent: 0, duration: 1.1, stagger: .045 }, '-=.35')
      .to('#hero-arch', { yPercent: 0, opacity: 1, duration: 1.4, ease: 'power4.out' }, '<.1')
      .fromTo('#hero-aside', { y: 40 }, { y: 0, opacity: 1, duration: 1 }, '-=.8')
      .to('.header > *', { opacity: 1, duration: .8, stagger: .08 }, '-=.9')
      .set('#preloader', { display: 'none' });
  };

  if (!isHome) { document.fonts?.ready.then(runIntro) || runIntro(); }
  else {
    const loaded = new Promise((res) => (document.readyState === 'complete' ? res() : addEventListener('load', res, { once: true })));
    const fontsReady = document.fonts ? document.fonts.ready : Promise.resolve();
    const safety = new Promise((res) => setTimeout(res, 7000));
    const pct = $('#pl-pct'), bar = $('#pl-bar'), o = { v: 0 };
    const counter = new Promise((res) => gsap.to(o, { v: 100, duration: 1.7, ease: 'power2.inOut',
      onUpdate: () => { pct.textContent = Math.round(o.v) + '%'; bar.style.transform = `scaleX(${o.v / 100})`; }, onComplete: res }));
    Promise.all([counter, Promise.race([Promise.all([loaded, fontsReady]), safety])]).then(runIntro);
  }

  addEventListener('load', () => ScrollTrigger.refresh());
  let rz; addEventListener('resize', () => { clearTimeout(rz); rz = setTimeout(() => { fitWord(); ScrollTrigger.refresh(); }, 200); });
})();
