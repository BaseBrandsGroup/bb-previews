/* after the barre · Replenish preview
   Interactions modelled on the Recalibrated Bodies site: smooth scroll,
   floating nav that darkens on scroll, scroll reveals, sticky stacked cards
   that gently recede, and a bottom prompt pill. Vanilla JS, no build step. */
(function () {
  var root = document.documentElement;
  var reduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var lenis = null;

  /* Smooth scroll (Lenis, loaded from a CDN before this file) */
  if (!reduced && window.Lenis) {
    lenis = new window.Lenis({ lerp: 0.075, wheelMultiplier: 0.9, smoothWheel: true });
    var raf = function (t) { lenis.raf(t); requestAnimationFrame(raf); };
    requestAnimationFrame(raf);
    root.classList.add('lenis');
  }

  /* In-page links glide (and land below the floating nav) */
  document.querySelectorAll('a[href^="#"]').forEach(function (a) {
    a.addEventListener('click', function (e) {
      var id = a.getAttribute('href');
      if (id.length < 2) return;
      var target = document.querySelector(id);
      if (!target) return;
      e.preventDefault();
      if (lenis) lenis.scrollTo(target, { offset: -90 });
      else window.scrollTo({ top: target.getBoundingClientRect().top + window.scrollY - 90, behavior: reduced ? 'auto' : 'smooth' });
      var focusEl = target.querySelector('input, a, button') || target;
      setTimeout(function () { try { focusEl.focus({ preventScroll: true }); } catch (_) {} }, reduced ? 0 : 900);
    });
  });

  /* Nav turns teal once scrolled */
  var nav = document.querySelector('.nav');
  var onScroll = function () {
    var y = window.scrollY;
    if (nav) nav.classList.toggle('scrolled', y > 40);
    stackRecede();
  };

  /* Reveals: content stays visible until JS is ready, then hides until in view */
  var items = [].slice.call(document.querySelectorAll('[data-reveal]'));
  if ('IntersectionObserver' in window && !reduced) {
    root.classList.add('reveal-ready');
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) { e.target.classList.add('is-in'); io.unobserve(e.target); }
      });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });
    items.forEach(function (el) { io.observe(el); });
    setTimeout(function () {
      items.forEach(function (el) { if (el.getBoundingClientRect().top < window.innerHeight) el.classList.add('is-in'); });
    }, 1500);
  } else {
    items.forEach(function (el) { el.classList.add('is-in'); });
  }

  /* Sticky stacked cards: each one shrinks a touch as the next slides over it */
  var cards = [].slice.call(document.querySelectorAll('[data-scard]'));
  function stackRecede() {
    if (reduced || cards.length < 2 || window.innerWidth < 900) {
      cards.forEach(function (c) { c.style.transform = ''; });
      return;
    }
    var vh = window.innerHeight;
    cards.forEach(function (card, i) {
      var next = cards[i + 1];
      if (!next) return;
      var top = next.getBoundingClientRect().top;
      var p = Math.min(1, Math.max(0, (vh * 0.82 - top) / (vh * 0.4)));
      card.style.transform = 'scale(' + (1 - p * 0.04).toFixed(4) + ')';
    });
  }

  /* Bottom prompt pill: shows once the hero has gone, hides over the main form/price */
  var finder = document.querySelector('.finder');
  if (finder && 'IntersectionObserver' in window) {
    var heroGone = false, hiders = 0;
    var update = function () {
      var show = heroGone && hiders === 0;
      finder.classList.toggle('show', show);
      finder.setAttribute('aria-hidden', show ? 'false' : 'true');
      finder.tabIndex = show ? 0 : -1;
    };
    var hero = document.querySelector('[data-hero-zone]');
    if (hero) new IntersectionObserver(function (e) { heroGone = !e[0].isIntersecting; update(); }).observe(hero);
    var seen = new Map();
    var hio = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) { seen.set(e.target, e.isIntersecting); });
      hiders = 0; seen.forEach(function (v) { if (v) hiders++; });
      update();
    }, { threshold: 0.15 });
    document.querySelectorAll('[data-finder-hide]').forEach(function (el) { hio.observe(el); });
    update();
  }

  /* Vertical tagline fades out over the dark footer */
  var tag = document.querySelector('.brand-tag');
  var foot = document.querySelector('.foot');
  if (tag && foot && 'IntersectionObserver' in window) {
    new IntersectionObserver(function (e) { tag.style.opacity = e[0].isIntersecting ? '0' : ''; }).observe(foot);
  }

  /* Preview only: the waitlist form isn't wired up yet, so it just moves on to the
     thank-you page. Nothing typed is sent or stored anywhere. */
  document.querySelectorAll('form[data-goto]').forEach(function (form) {
    form.addEventListener('submit', function (ev) {
      ev.preventDefault();
      window.location.href = form.getAttribute('data-goto');
    });
  });


  /* "Pages" menu on phones and tablets */
  var toggle = document.querySelector('.nav-toggle');
  var links = document.getElementById('nav-links');
  if (toggle && links) {
    var setOpen = function (open) {
      links.classList.toggle('open', open);
      toggle.setAttribute('aria-expanded', open ? 'true' : 'false');
    };
    toggle.addEventListener('click', function () { setOpen(!links.classList.contains('open')); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape') { setOpen(false); } });
    document.addEventListener('click', function (e) { if (!e.target.closest('.nav')) setOpen(false); });
  }

  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', stackRecede);
  onScroll();
})();
