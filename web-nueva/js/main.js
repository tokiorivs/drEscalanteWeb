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

  /* ============================================================
     1) Funciones que NO dependen de GSAP
     ============================================================ */

  // Videos de YouTube: el iframe se carga solo al hacer clic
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

  // Casos clínicos: miniaturas → video principal
  const ytMain = $('#yt-main');
  $$('.yt__thumb').forEach((t) => t.addEventListener('click', () => {
    if (!ytMain) return;
    ytMain.querySelector('iframe')?.remove();
    ytMain.dataset.yt = t.dataset.yt;
    ytMain.style.backgroundImage = `url(https://i.ytimg.com/vi/${t.dataset.yt}/hqdefault.jpg)`;
    $$('.yt__thumb').forEach((x) => x.classList.toggle('is-on', x === t));
  }));

  // Galería: arrastrar con el mouse
  const gal = $('#gal');
  if (gal) {
    let down = false, sx = 0, sl = 0, moved = 0;
    gal.addEventListener('pointerdown', (e) => { if (e.pointerType !== 'mouse') return; down = true; moved = 0; sx = e.clientX; sl = gal.scrollLeft; });
    window.addEventListener('pointermove', (e) => {
      if (!down) return; const dx = e.clientX - sx; moved = Math.max(moved, Math.abs(dx));
      if (moved > 5) { gal.classList.add('is-drag'); gal.scrollLeft = sl - dx; }
    });
    window.addEventListener('pointerup', () => { down = false; setTimeout(() => gal.classList.remove('is-drag'), 0); });
    gal.addEventListener('click', (e) => { if (moved > 5) { e.stopPropagation(); e.preventDefault(); } }, true);
  }

  // Formulario → WhatsApp
  const form = $('#form-cita');
  if (form) form.addEventListener('submit', (e) => {
    e.preventDefault();
    const d = Object.fromEntries(new FormData(form));
    if (!d.nombre?.trim() || !d.tel?.trim()) { (!d.nombre?.trim() ? form.nombre : form.tel).focus(); return; }
    const msg = `Hola Dr. Escalante, soy ${d.nombre.trim()}. Quisiera una cita en ${d.sede}. ` +
      (d.motivo?.trim() ? `Motivo: ${d.motivo.trim()}. ` : '') + `Mi teléfono: ${d.tel.trim()}.`;
    window.open(`https://wa.me/51947782542?text=${encodeURIComponent(msg)}`, '_blank', 'noopener');
  });

  // Menú pantalla completa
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

  // Contadores y datos del hero (versión sin animación)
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
  const heroImgs = $$('#hero-arch img');
  const heroLead = $('#hero-lead'), heroIdx = $('#hero-idx'), heroH1 = $('#hero-word');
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
    heroH1.setAttribute('aria-label', `Urólogo en Arequipa y Lima: ${d.aria}`);
    if (heroIdx) heroIdx.textContent = d.n;
    if (heroLead) heroLead.textContent = d.p;
  };
  const setHero = (i) => {
    if (i === heroCur) return;
    const prev = heroCur; heroCur = i; heroTexts(i);
    if (!anim) { buildWord(heroData[i].w); heroImgs.forEach((im, k) => (im.style.opacity = k === i ? 1 : 0)); return; }
    gsap.to($$('.ch', wordEl), { yPercent: -115, duration: .45, stagger: .018, ease: 'power3.in',
      onComplete: () => { gsap.fromTo(buildWord(heroData[i].w), { yPercent: 115 }, { yPercent: 0, duration: .75, stagger: .03, ease: 'power3.out' }); } });
    gsap.to(heroImgs[prev], { opacity: 0, duration: .9, ease: 'power2.inOut' });
    gsap.fromTo(heroImgs[i], { opacity: 0, scale: 1.1 }, { opacity: 1, scale: 1, duration: 1.2, ease: 'power2.out' });
    gsap.fromTo([heroLead, heroIdx], { y: 16, opacity: 0 }, { y: 0, opacity: 1, duration: .7, delay: .3, ease: 'power3.out' });
  };
  heroTabs.forEach((b, i) => b.addEventListener('click', () => { clearInterval(heroTimer); setHero(i); }));
  if (wordEl) { buildWord(heroData[0].w); document.fonts?.ready.then(fitWord); }

  /* ============================================================
     2) Sin GSAP o movimiento reducido: todo estático y visible
     ============================================================ */
  const staticMode = () => {
    root.classList.add('no-anim');
    body.classList.remove('is-loading');
    $$('[data-count]').forEach((c) => (c.textContent = fmt.format(+c.dataset.count)));
    const items = $$('.qitem'), dots = $$('#quote-nav button');
    const show = (i) => { items.forEach((it, k) => it.classList.toggle('is-on', k === i)); dots.forEach((d, k) => d.classList.toggle('is-on', k === i)); };
    dots.forEach((d, i) => d.addEventListener('click', () => show(i)));
  };
  if (!anim) { staticMode(); return; }

  /* ============================================================
     3) Animaciones (GSAP + ScrollTrigger + Lenis)
     ============================================================ */
  gsap.registerPlugin(ScrollTrigger);
  if (window.Lenis) {
    lenis = new Lenis({ lerp: 0.1, smoothWheel: true });
    lenis.on('scroll', ScrollTrigger.update);
    gsap.ticker.add((t) => lenis.raf(t * 1000));
    gsap.ticker.lagSmoothing(0);
  }

  // Dividir títulos en palabras con máscara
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
    // Títulos
    $$('[data-split]').forEach((el) => {
      const words = splitWords(el);
      gsap.from(words, { yPercent: 115, duration: 1, stagger: .06, ease: 'power4.out', scrollTrigger: { trigger: el, start: 'top 88%', once: true } });
    });
    // Elementos genéricos
    $$('[data-reveal]').forEach((el) => gsap.from(el, { y: 50, opacity: 0, duration: 1, ease: 'power3.out', scrollTrigger: { trigger: el, start: 'top 92%', once: true } }));
    // Polaroids
    const polas = $$('[data-pola]');
    if (polas.length) gsap.from(polas, { y: 120, opacity: 0, rotate: (i) => [-8, 6, -5][i % 3], duration: 1.2, stagger: .15, ease: 'power3.out', scrollTrigger: { trigger: polas[0], start: 'top 88%', once: true } });

    // Contadores
    $$('[data-count]').forEach((el) => {
      const end = +el.dataset.count, o = { v: 0 }; el.textContent = '0';
      ScrollTrigger.create({ trigger: el, start: 'top 88%', once: true, onEnter: () => gsap.to(o, { v: end, duration: 2.2, ease: 'power3.out', onUpdate: () => (el.textContent = fmt.format(Math.round(o.v))) }) });
    });
    $$('.stat').forEach((s, i) => gsap.from(s, { y: 40, opacity: 0, duration: .9, delay: i * .1, ease: 'power3.out', scrollTrigger: { trigger: '.stats__grid', start: 'top 85%', once: true } }));

    // Frase gigante: fondo que cambia con el scroll + palabras
    const q = $('#testimonios');
    if (q) {
      gsap.timeline({ scrollTrigger: { trigger: q, start: 'top bottom', end: 'bottom top', scrub: true } })
        .fromTo(q, { backgroundColor: '#060f20' }, { backgroundColor: '#1f4682', ease: 'none', duration: 1 })
        .to(q, { backgroundColor: '#060f20', ease: 'none', duration: 1 });
    }

    // Footer
    gsap.fromTo('#footer-big', { yPercent: 45 }, { yPercent: 8, ease: 'none', scrollTrigger: { trigger: '.footer', start: 'top bottom', end: 'bottom bottom', scrub: true } });

    // Hero: parallax al salir
    if (isHome) {
      gsap.to('#hero-arch', { yPercent: -8, scale: 1.05, ease: 'none', scrollTrigger: { trigger: '#inicio', start: 'top top', end: 'bottom top', scrub: true } });
      gsap.to('#hero-word', { yPercent: 28, ease: 'none', scrollTrigger: { trigger: '#inicio', start: 'top top', end: 'bottom top', scrub: true } });
      gsap.to('#hero-card', { yPercent: -30, rotate: -8, ease: 'none', scrollTrigger: { trigger: '#inicio', start: 'top top', end: 'bottom top', scrub: true } });
    }

    // Experto en: scroll horizontal fijado
    const pin = $('#experto-pin'), track = $('#experto-track');
    if (pin && track) {
      const ruler = $('#ruler');
      const buildRuler = () => {
        if (!ruler) return; ruler.textContent = '';
        const seq = [10, 20, 30, 40, 50, 40, 30, 20, 10], step = 300, n = Math.ceil(track.scrollWidth / step);
        for (let k = 0; k < n; k++) { const b = document.createElement('b'); b.textContent = seq[k % seq.length]; b.style.left = (k * step + 150) + 'px'; ruler.append(b); }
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

    // Etiqueta y tema del header según la sección
    const label = $('#hdr-label');
    const setSection = (sec) => {
      sectionDark = sec.dataset.theme === 'dark'; applyHeaderTheme();
      if (label && label.textContent !== sec.dataset.label) {
        gsap.to(label, { yPercent: -110, duration: .25, ease: 'power2.in', onComplete: () => { label.textContent = sec.dataset.label; gsap.fromTo(label, { yPercent: 110 }, { yPercent: 0, duration: .35, ease: 'power2.out' }); } });
      }
    };
    $$('[data-label]').forEach((sec) => ScrollTrigger.create({ trigger: sec, start: 'top 45px', end: 'bottom 45px', onToggle: (s) => s.isActive && setSection(sec) }));
  };

  // Testimonios escritos: rotación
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
  qDots.forEach((d, i) => d.addEventListener('click', () => { clearInterval(qTimer); showQuote(i); }));
  const quoteSec = $('#testimonios');
  if (quoteSec) ScrollTrigger.create({ trigger: quoteSec, start: 'top 60%', end: 'bottom 40%',
    onToggle: (s) => { clearInterval(qTimer); if (s.isActive) qTimer = setInterval(() => showQuote((qCur + 1) % qItems.length), 8000); } });

  // Hero automático
  const startHeroAuto = () => { heroTimer = setInterval(() => setHero((heroCur + 1) % heroData.length), 8000); };

  /* ---------- Entrada (preloader + hero) ---------- */
  const runIntro = () => {
    body.classList.remove('is-loading');
    setupScrollAnims();
    ScrollTrigger.refresh();
    if (!isHome) {
      const words = splitWords($('.page-hero h1') || document.body);
      gsap.from(words, { yPercent: 115, duration: 1.1, stagger: .05, ease: 'power4.out', delay: .1 });
      return;
    }
    const chars = $$('.ch', wordEl);
    gsap.set(chars, { yPercent: 115 });
    gsap.set('#hero-arch', { yPercent: 14, opacity: 0 });
    gsap.set(['#hero-card', '#hero-aside', '.hero__tabs', '.header > *'], { opacity: 0 });
    const tl = gsap.timeline({ defaults: { ease: 'power3.out' }, onComplete: startHeroAuto });
    tl.to('#preloader', { yPercent: -100, duration: 1, ease: 'power4.inOut' })
      .to(chars, { yPercent: 0, duration: 1.1, stagger: .045 }, '-=.35')
      .to('#hero-arch', { yPercent: 0, opacity: 1, duration: 1.4, ease: 'power4.out' }, '<.1')
      .fromTo('#hero-card', { x: -50, rotate: -12 }, { x: 0, rotate: -4, opacity: 1, duration: 1 }, '-=.9')
      .fromTo('#hero-aside', { y: 40 }, { y: 0, opacity: 1, duration: 1 }, '<.1')
      .fromTo('.hero__tabs', { y: 30 }, { y: 0, opacity: 1, duration: .9 }, '-=.7')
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

  // Resize
  let rz; addEventListener('resize', () => { clearTimeout(rz); rz = setTimeout(() => { fitWord(); ScrollTrigger.refresh(); }, 200); });
})();
