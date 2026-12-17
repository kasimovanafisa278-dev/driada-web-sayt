/* Driada Eco Resto-Bar — interactions */
(function () {
  'use strict';

  /* ------------------------------------------------------------
     Facebook: вставьте ссылку на страницу, и иконка появится
     в контактах и подвале. Пока пусто — ссылка скрыта.
     Пример: 'https://facebook.com/driada.uz'
     ------------------------------------------------------------ */
  var FACEBOOK_URL = '';

  if (FACEBOOK_URL) {
    document.querySelectorAll('.js-facebook').forEach(function (a) {
      a.href = FACEBOOK_URL;
      a.hidden = false;
    });
  }

  var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var $ = function (s, c) { return (c || document).querySelector(s); };
  var $$ = function (s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); };

  /* Year */
  var y = $('#year');
  if (y) y.textContent = new Date().getFullYear();

  /* Header on scroll + mobile bar */
  var header = $('.header');
  var mbar = $('.mbar');
  function onScroll() {
    var sc = window.scrollY;
    header.classList.toggle('is-scrolled', sc > 40);
    if (mbar) mbar.classList.toggle('is-visible', sc > window.innerHeight * 0.6);
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  /* Burger */
  var burger = $('#burger');
  var nav = $('#nav');
  function closeNav() {
    burger.setAttribute('aria-expanded', 'false');
    burger.setAttribute('aria-label', 'Открыть меню');
    nav.classList.remove('is-open');
    document.body.classList.remove('menu-open');
  }
  burger.addEventListener('click', function () {
    var open = burger.getAttribute('aria-expanded') !== 'true';
    burger.setAttribute('aria-expanded', String(open));
    burger.setAttribute('aria-label', open ? 'Закрыть меню' : 'Открыть меню');
    nav.classList.toggle('is-open', open);
    document.body.classList.toggle('menu-open', open);
  });
  $$('a', nav).forEach(function (a) { a.addEventListener('click', closeNav); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') { closeNav(); closeLightbox(); } });

  /* Active nav link */
  var links = $$('.nav a[href^="#"]');
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (!en.isIntersecting) return;
        links.forEach(function (l) { l.classList.toggle('is-active', l.getAttribute('href') === '#' + en.target.id); });
      });
    }, { rootMargin: '-45% 0px -50% 0px' });
    $$('main section[id]').forEach(function (s) { io.observe(s); });
  }

  /* Menu filter */
  var tabs = $$('.tab');
  var dishes = $$('.dish');
  tabs.forEach(function (t) {
    t.addEventListener('click', function () {
      var f = t.dataset.filter;
      tabs.forEach(function (x) {
        var on = x === t;
        x.classList.toggle('is-active', on);
        x.setAttribute('aria-selected', String(on));
      });
      dishes.forEach(function (d) {
        d.classList.toggle('is-hidden', f !== 'all' && d.dataset.cat !== f);
      });
      if (window.gsap && !reduceMotion) {
        gsap.fromTo(dishes.filter(function (d) { return !d.classList.contains('is-hidden'); }),
          { opacity: 0, y: 24 }, { opacity: 1, y: 0, duration: .5, stagger: .05, ease: 'power2.out' });
      }
      if (window.ScrollTrigger) ScrollTrigger.refresh();
    });
  });

  /* Lightbox */
  var lb = $('#lightbox');
  var lbImg = $('img', lb);
  var lastFocus = null;
  function openLightbox(src, alt) {
    lastFocus = document.activeElement;
    lbImg.src = src;
    lbImg.alt = alt || '';
    lb.hidden = false;
    document.body.style.overflow = 'hidden';
    $('.lightbox__close', lb).focus();
  }
  function closeLightbox() {
    if (lb.hidden) return;
    lb.hidden = true;
    document.body.style.overflow = '';
    if (lastFocus) lastFocus.focus();
  }
  $$('[data-lightbox]').forEach(function (b) {
    b.addEventListener('click', function () { openLightbox(b.dataset.lightbox, b.dataset.alt); });
  });
  lb.addEventListener('click', function (e) { if (e.target === lb || e.target.closest('.lightbox__close')) closeLightbox(); });

  /* Falling maple leaves in hero */
  var leaves = $('.leaves');
  if (leaves && !reduceMotion) {
    var count = window.innerWidth < 700 ? 6 : 11;
    for (var i = 0; i < count; i++) {
      var s = document.createElement('span');
      var size = 14 + Math.random() * 22;
      s.className = 'leaf';
      s.style.left = (Math.random() * 100) + '%';
      s.style.width = s.style.height = size + 'px';
      s.style.animationDuration = (14 + Math.random() * 14) + 's';
      s.style.animationDelay = (-Math.random() * 20) + 's';
      s.style.opacity = (0.35 + Math.random() * 0.5).toFixed(2);
      s.innerHTML = '<svg viewBox="0 0 64 64" style="animation-duration:' + (2.5 + Math.random() * 3) + 's"><use href="#i-maple"/></svg>';
      leaves.appendChild(s);
    }
  }

  /* Restaurant video: loads only when near the screen, plays while visible */
  $$('.js-lazyvideo').forEach(function (v) {
    if (reduceMotion || !('IntersectionObserver' in window)) { v.src = v.dataset.src; v.controls = true; return; }
    new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) {
          if (!v.src) v.src = v.dataset.src;
          var p = v.play(); if (p && p.catch) p.catch(function () { v.controls = true; });
        } else if (v.src) v.pause();
      });
    }, { rootMargin: '200px 0px' }).observe(v);
  });

  /* ------------------------------------------------------------
     Signature dishes: the plate swings off on an orbit, the next
     one swings in; the two-weight title wipes, the card cross-fades
     and the ivory band sweeps along the plate. The page scroll
     drives it (section pins), arrows / dots / thumbs / keys / swipe jump.
     ------------------------------------------------------------ */
  function initSignature(animated) {
    var sig = $('.sig');
    if (!sig) return;
    var track = $('.sig__track', sig);
    var stage = $('.sig__stage', sig);
    var orbits = $$('.sig__orbit', sig);
    var heads = $$('.sig__hd', sig);
    var bodies = $$('.sig__body', sig);
    var dots = $$('.sig__dot', sig);
    var thumbs = $$('.sig__th', sig);
    var band = $('.sig__band', sig);
    var countEl = $('.sig__count b', sig);
    var sr = $('.sig__sr', sig);
    var n = orbits.length;
    if (!n) return;

    var ACCENT = ['#B9C7A5', '#E2D3A5', '#CDBB85', '#C9D4B8', '#D9C49A'];
    var REST = [[128, 226], [150, 262], [112, 214], [140, 250], [120, 236]];
    var SWEEP = [96, 324];
    var SWING = 46;
    var G = animated && !!window.gsap;
    var index = 0, shown = -1, tl = null, st = null, steps = n - 1;
    var arc = { a0: REST[0][0], a1: REST[0][1] };

    function wrap(i) { return ((i % n) + n) % n; }
    function pad(i) { return (i < 9 ? '0' : '') + (i + 1); }
    function arcPath(a0, a1) {
      var cx = 300, cy = 300, r = 258, w = 58, outer = [], inner = [];
      for (var i = 0; i <= 48; i++) {
        var t = i / 48, a = (a0 + (a1 - a0) * t) * Math.PI / 180;
        var h = (w / 2) * Math.pow(Math.sin(Math.PI * t), 0.45);
        var c = Math.cos(a), s = Math.sin(a);
        outer.push((cx + c * (r + h)).toFixed(1) + ' ' + (cy + s * (r + h)).toFixed(1));
        inner.push((cx + c * (r - h)).toFixed(1) + ' ' + (cy + s * (r - h)).toFixed(1));
      }
      return 'M' + outer.join('L') + 'L' + inner.reverse().join('L') + 'Z';
    }
    function drawArc() { band.setAttribute('d', arcPath(arc.a0, arc.a1)); }
    function parts(i) {
      var h = heads[i];
      return { o: orbits[i], h: h, eye: $('.sig__eye', h), t1: $('.sig__t1', h), t2: $('.sig__t2', h), b: bodies[i] };
    }

    function markUI(to) {
      dots.forEach(function (d, i) { d.setAttribute('aria-selected', String(i === to)); d.tabIndex = i === to ? 0 : -1; });
      thumbs.forEach(function (t, i) { if (i === to) t.setAttribute('aria-current', 'true'); else t.removeAttribute('aria-current'); });
      if (countEl) countEl.textContent = pad(to);
      [orbits, heads, bodies].forEach(function (list) {
        list.forEach(function (el, i) { el.setAttribute('aria-hidden', String(i !== to)); });
      });
      if (sr) sr.textContent = 'Блюдо ' + (to + 1) + ' из ' + n + ': ' + $('.sig__t1', heads[to]).textContent + ' ' + $('.sig__t2', heads[to]).textContent;
    }

    function show(to, dir) {
      markUI(to);
      var rest = REST[to % REST.length];
      if (!G) {
        [orbits, heads, bodies].forEach(function (list) {
          list.forEach(function (el, i) { el.classList.toggle('is-current', i === to); });
        });
        arc.a0 = rest[0]; arc.a1 = rest[1]; drawArc();
        band.style.fill = ACCENT[to];
        shown = to;
        return;
      }
      if (tl) tl.progress(1).kill();
      var b = parts(to);
      if (shown === -1 || shown === to) {
        for (var i = 0; i < n; i++) if (i !== to) { var p = parts(i); gsap.set([p.o, p.h, p.b], { autoAlpha: 0 }); }
        gsap.set([b.o, b.h, b.b, b.eye], { autoAlpha: 1, rotation: 0, y: 0 });
        gsap.set([b.t1, b.t2], { clipPath: 'inset(0% 0% 0% 0%)' });
        arc.a0 = rest[0]; arc.a1 = rest[1]; drawArc();
        gsap.set(band, { fill: ACCENT[to] });
        shown = to;
        return;
      }
      var a = parts(shown);
      tl = gsap.timeline({ onComplete: function () { tl = null; } });
      // plate: out over the top on the orbit, the next swings in from the far side
      tl.to(a.o, { rotation: SWING * dir, duration: .62, ease: 'power2.in' }, 0)
        .set(a.o, { autoAlpha: 0, rotation: 0 }, .62)
        .fromTo(b.o, { autoAlpha: 1, rotation: -SWING * dir }, { rotation: 0, duration: .95, ease: 'power3.out' }, .3);
      // title: light line clips to the right, heavy line to the left, then the next wipes in
      tl.to(a.t1, { clipPath: 'inset(0% 0% 0% 100%)', duration: .42, ease: 'power2.in' }, 0)
        .to(a.t2, { clipPath: 'inset(0% 100% 0% 0%)', duration: .42, ease: 'power2.in' }, .06)
        .to(a.eye, { autoAlpha: 0, duration: .25 }, 0)
        .set(a.h, { autoAlpha: 0 }, .5)
        .set(b.h, { autoAlpha: 1 }, .5)
        .fromTo(b.eye, { autoAlpha: 0, y: 6 }, { autoAlpha: 1, y: 0, duration: .4, ease: 'power2.out' }, .55)
        .fromTo(b.t1, { clipPath: 'inset(0% 0% 0% 100%)' }, { clipPath: 'inset(0% 0% 0% 0%)', duration: .7, ease: 'power3.out' }, .55)
        .fromTo(b.t2, { clipPath: 'inset(0% 100% 0% 0%)' }, { clipPath: 'inset(0% 0% 0% 0%)', duration: .7, ease: 'power3.out' }, .62);
      // card: cross-fade, the incoming rows rise in turn
      tl.to(a.b, { autoAlpha: 0, y: -6, duration: .3, ease: 'power1.in' }, .05)
        .set(b.b, { autoAlpha: 1, y: 0 }, .4)
        .fromTo(b.b.children, { autoAlpha: 0, y: 10 }, { autoAlpha: 1, y: 0, duration: .5, stagger: .07, ease: 'power2.out' }, .4);
      // band: stretches with the swing, settles into the next span and takes its colour
      tl.to(arc, { a0: SWEEP[0], a1: SWEEP[1], duration: .6, ease: 'power2.inOut', onUpdate: drawArc }, 0)
        .to(arc, { a0: rest[0], a1: rest[1], duration: .85, ease: 'power3.out', onUpdate: drawArc }, .6)
        .to(band, { fill: ACCENT[to], duration: 1.1, ease: 'power1.inOut' }, .1);
      shown = to;
    }

    function select(to, dir) {
      if (to === index && shown !== -1) return;
      index = to;
      show(to, dir);
    }
    function go(to, dir) {
      to = wrap(to);
      if (to === index) return;
      if (!dir) { var fwd = wrap(to - index); dir = fwd <= n - fwd ? 1 : -1; }
      if (st) {
        var y = st.scroll();
        // keep scroll and dish in step; the scroll's own update then sees the dish already shown
        if (y >= st.start - 1 && y <= st.end + 1) st.scroll(st.start + (st.end - st.start) * to / steps);
      }
      select(to, dir);
    }

    dots.forEach(function (d, i) { d.addEventListener('click', function () { go(i); }); });
    thumbs.forEach(function (t, i) { t.addEventListener('click', function () { go(i); }); });
    $$('.sig__arrow', sig).forEach(function (b) {
      b.addEventListener('click', function () { var d = +b.dataset.step; go(index + d, d); });
    });
    stage.addEventListener('keydown', function (e) {
      if (e.key === 'ArrowRight') { e.preventDefault(); go(index + 1, 1); }
      else if (e.key === 'ArrowLeft') { e.preventDefault(); go(index - 1, -1); }
    });
    var swipe = null;
    var plates = $('.sig__plates', sig);
    plates.addEventListener('pointerdown', function (e) { swipe = { x: e.clientX, y: e.clientY }; });
    plates.addEventListener('pointercancel', function () { swipe = null; });
    plates.addEventListener('pointerup', function (e) {
      if (!swipe) return;
      var dx = e.clientX - swipe.x, dy = e.clientY - swipe.y;
      swipe = null;
      if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dy) * 1.4) go(index + (dx < 0 ? 1 : -1), dx < 0 ? 1 : -1);
    });

    shown = -1;
    show(0, 1);

    // scroll drives the dish: the stage pins, one stretch of scroll per dish, snapping between them
    if (G && window.ScrollTrigger && steps > 0) {
      var unit = window.CSS && CSS.supports('height', '100svh') ? '100svh' : '100vh';
      sig.classList.add('is-pinned');
      track.style.height = 'calc(' + unit + ' * ' + (1 + steps * 0.75) + ')';
      st = ScrollTrigger.create({
        trigger: track,
        start: 'top top',
        end: 'bottom bottom',
        snap: { snapTo: 1 / steps, directional: false, duration: { min: .25, max: .7 }, delay: .08, ease: 'power2.inOut' },
        onUpdate: function (self) {
          var seg = Math.round(self.progress * steps);
          if (seg !== index) select(seg, seg > index ? 1 : -1);
        }
      });
      gsap.from('.sig__plates, .sig__text', {
        y: 40, opacity: 0, duration: 1, stagger: .12, ease: 'power3.out', clearProps: 'transform,opacity',
        scrollTrigger: { trigger: sig, start: 'top 75%', once: true }
      });
    }
  }

  /* GSAP animations */
  window.addEventListener('load', function () {
    if (!window.gsap || !window.ScrollTrigger) { document.documentElement.classList.add('no-gsap'); initSignature(false); return; }
    if (reduceMotion) { initSignature(false); return; }
    gsap.registerPlugin(ScrollTrigger);
    initSignature(true);
    // the pinned section grows the page; re-apply a #hash from the URL so the right section is shown
    if (location.hash.length > 1) { var target = document.getElementById(location.hash.slice(1)); if (target) target.scrollIntoView(); }

    // Hero intro
    var tl = gsap.timeline({ defaults: { ease: 'power3.out' } });
    tl.from('.hero__title .line > span', { yPercent: 110, duration: 1.1, stagger: .12 })
      .from('.hero .pill, .hero__lead, .hero__cta, .hero__facts li', { y: 24, opacity: 0, duration: .8, stagger: .08, clearProps: 'transform,opacity' }, '-=.7')
      .from('.hero__arch', { clipPath: 'inset(100% 0 0 0 round 999px 999px 36px 36px)', duration: 1.4, ease: 'power4.inOut', clearProps: 'clipPath' }, 0)
      .from('.float, .sticker, .mini-card', { opacity: 0, duration: .7, stagger: .12, clearProps: 'opacity' }, '-=.6');

    // Scroll-linked motion (desktop)
    ScrollTrigger.matchMedia({
      '(min-width: 981px)': function () {
        gsap.to('.hero__photo', { yPercent: 6, ease: 'none', scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true } });
        gsap.to('.lunch__visual .plate--1', { rotate: 25, ease: 'none', scrollTrigger: { trigger: '.lunch', scrub: true } });
        gsap.to('.lunch__visual .plate--2', { rotate: -20, y: 40, ease: 'none', scrollTrigger: { trigger: '.lunch', scrub: true } });
        gsap.to('.lunch__visual .plate--3', { rotate: 15, y: -30, ease: 'none', scrollTrigger: { trigger: '.lunch', scrub: true } });
        gsap.to('.about__img--b', { y: -40, ease: 'none', scrollTrigger: { trigger: '.about', scrub: true } });
      }
    });

    // Reveal blocks
    gsap.utils.toArray('.reveal').forEach(function (el) {
      gsap.from(el, { y: 36, opacity: 0, duration: .9, ease: 'power3.out', clearProps: 'transform,opacity', scrollTrigger: { trigger: el, start: 'top 88%', once: true } });
    });

    // Staggered grids
    // category tiles have CSS hover transforms, so fade only
    gsap.from('.cat', { opacity: 0, duration: .8, stagger: .08, clearProps: 'opacity', scrollTrigger: { trigger: '.cats__grid', start: 'top 85%', once: true } });

    ['.dishes', '.semi__grid'].forEach(function (sel) {
      var grid = $(sel);
      if (!grid) return;
      gsap.from(grid.children, { y: 40, opacity: 0, duration: .8, stagger: .07, ease: 'power3.out', clearProps: 'transform,opacity', scrollTrigger: { trigger: grid, start: 'top 85%', once: true } });
    });
  });
})();
