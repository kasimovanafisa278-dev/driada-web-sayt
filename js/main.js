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

  /* Video: pause when out of view (saves battery) */
  var video = $('.hero__video');
  if (video && 'IntersectionObserver' in window) {
    new IntersectionObserver(function (en) {
      if (en[0].isIntersecting) { var p = video.play(); if (p && p.catch) p.catch(function () {}); }
      else video.pause();
    }).observe(video);
  }

  /* GSAP animations */
  window.addEventListener('load', function () {
    if (!window.gsap || !window.ScrollTrigger) { document.documentElement.classList.add('no-gsap'); return; }
    if (reduceMotion) return;
    gsap.registerPlugin(ScrollTrigger);

    // Hero intro
    var tl = gsap.timeline({ defaults: { ease: 'power3.out' } });
    tl.from('.hero__title .line > span', { yPercent: 110, duration: 1.1, stagger: .12 })
      .from('.hero .eyebrow, .hero__lead, .hero__cta, .hero__facts li', { y: 24, opacity: 0, duration: .8, stagger: .08 }, '-=.7')
      .from('.hero__badge', { x: -30, opacity: 0, duration: .8 }, '-=.6');
    if (window.matchMedia('(min-width: 901px)').matches) {
      tl.from('.hero__arch', { clipPath: 'inset(100% 0 0 0 round 999px 999px 32px 32px)', duration: 1.4, ease: 'power4.inOut', clearProps: 'clipPath' }, 0);
    } else {
      tl.from('.hero__video', { opacity: 0, scale: 1.12, duration: 1.6, ease: 'power2.out' }, 0);
    }

    // Hero video subtle parallax (desktop)
    ScrollTrigger.matchMedia({
      '(min-width: 901px)': function () {
        gsap.to('.hero__video', { yPercent: 8, ease: 'none', scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true } });
        gsap.to('.lunch__plates .plate--1', { rotate: 25, ease: 'none', scrollTrigger: { trigger: '.lunch', scrub: true } });
        gsap.to('.lunch__plates .plate--2', { rotate: -20, y: 40, ease: 'none', scrollTrigger: { trigger: '.lunch', scrub: true } });
        gsap.to('.lunch__plates .plate--3', { rotate: 15, y: -30, ease: 'none', scrollTrigger: { trigger: '.lunch', scrub: true } });
        gsap.to('.about__img--a img', { yPercent: -8, scale: 1.12, ease: 'none', scrollTrigger: { trigger: '.about', scrub: true } });
      }
    });

    // Reveal blocks
    gsap.utils.toArray('.reveal').forEach(function (el) {
      gsap.from(el, { y: 36, opacity: 0, duration: .9, ease: 'power3.out', clearProps: 'transform,opacity', scrollTrigger: { trigger: el, start: 'top 88%', once: true } });
    });

    // Staggered grids
    ['.dishes', '.semi__grid'].forEach(function (sel) {
      var grid = $(sel);
      if (!grid) return;
      gsap.from(grid.children, { y: 40, opacity: 0, duration: .8, stagger: .07, ease: 'power3.out', clearProps: 'transform,opacity', scrollTrigger: { trigger: grid, start: 'top 85%', once: true } });
    });
  });
})();
