// Midwife Pip interactive layer: fade-ups, count-ups, swipe cards, live countdown, floating CTA, scroll bar.
{
  window.__ia = true;
  const root = document.documentElement;
  root.classList.add('js');
  const rm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const hasIO = 'IntersectionObserver' in window;

  // No orphans: keep the last two words of every text block together (non-breaking space)
  const NB = '\u00A0';
  const isBlock = el => !/^inline/.test(getComputedStyle(el).display);
  document.querySelectorAll('body p, body li, body dd, body dt, body label, body summary, body h1, body h2, body h3, body .btn, body span, body div').forEach(el => {
    if (el.closest('[data-countdown], script, style, svg, select, .review') || !isBlock(el)) return;
    if ([...el.children].some(c => isBlock(c))) return;
    const texts = [];
    const tw = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
    let n; while ((n = tw.nextNode())) if (n.textContent.trim()) texts.push(n);
    for (let i = texts.length - 1; i >= 0; i--) {
      const t = texts[i], v = t.textContent.replace(/\s+$/, '');
      const at = v.search(/ (\S+)$/);
      if (at > 0) { if ((v.length - at) < 24) t.textContent = v.slice(0, at) + NB + v.slice(at + 1) + t.textContent.slice(v.length); break; }
      if (/\s/.test(t.textContent.trimStart())) break;
    }
  });

  // Fade-ups, staggered within each group
  const SEL = '.fx,.hero>div>*,.photo,.band h2,.close,.list li,.learn>div>*,.who>div,.book,.pip>div:last-child>*,.stats>div,.reg>div>*,.card,.faq details,.final .wrap>*,.done>div>*,.ticket,.step,.wait>div,.quotes p';
  const els = [...new Set(document.querySelectorAll(SEL))];
  const set = new Set(els);
  els.forEach(el => {
    const sib = [...el.parentElement.children].filter(c => set.has(c));
    el.style.setProperty('--d', Math.min(sib.indexOf(el) * .08, .4) + 's');
  });

  // Count-ups: <b data-count>165+</b>
  const counters = [...document.querySelectorAll('[data-count]')].map(el => {
    const m = el.textContent.match(/^([\d,]+)(.*)$/); if (!m) return null;
    const c = { el, end: +m[1].replace(/,/g, ''), suf: m[2], text: el.textContent };
    if (!rm) el.textContent = '0' + c.suf;
    return c;
  }).filter(Boolean);
  const count = c => {
    if (rm) return;
    const t0 = performance.now() + 200, dur = 1500;
    const f = t => {
      const p = Math.max(0, Math.min((t - t0) / dur, 1));
      c.el.textContent = Math.round(c.end * (1 - Math.pow(1 - p, 3))) + c.suf;
      if (p < 1) requestAnimationFrame(f); else c.el.textContent = c.text;
    };
    requestAnimationFrame(f);
  };

  if (hasIO) {
    const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }), { threshold: .1, rootMargin: '0px 0px -5% 0px' });
    els.forEach(el => io.observe(el));
    const co = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { count(counters.find(c => c.el === e.target)); co.unobserve(e.target); } }), { threshold: .6 });
    counters.forEach(c => co.observe(c.el));
  } else {
    els.forEach(el => el.classList.add('in'));
    counters.forEach(c => c.el.textContent = c.text);
  }

  // Swipeable cards with arrows and mouse drag
  document.querySelectorAll('.car').forEach(car => {
    const tr = car.querySelector('.ctrack'), pv = car.querySelector('.prev'), nx = car.querySelector('.next');
    const gap = () => parseFloat(getComputedStyle(tr).columnGap) || 14;
    const w = () => tr.firstElementChild.getBoundingClientRect().width + gap();
    const go = d => tr.scrollBy({ left: d * w(), behavior: rm ? 'auto' : 'smooth' });
    pv.addEventListener('click', () => go(-1)); nx.addEventListener('click', () => go(1));
    const upd = () => { pv.disabled = tr.scrollLeft < 4; nx.disabled = tr.scrollLeft + tr.clientWidth >= tr.scrollWidth - 4; car.classList.toggle('static', pv.disabled && nx.disabled); };
    tr.addEventListener('scroll', upd, { passive: true }); addEventListener('resize', upd); upd();
    let down = false, x0 = 0, s0 = 0;
    tr.addEventListener('pointerdown', e => { if (e.pointerType !== 'mouse' || e.button !== 0) return; down = true; x0 = e.clientX; s0 = tr.scrollLeft; tr.classList.add('drag'); });
    addEventListener('pointermove', e => { if (down) tr.scrollLeft = s0 - (e.clientX - x0); });
    addEventListener('pointerup', () => { if (!down) return; down = false; tr.classList.remove('drag'); const s = w(); tr.scrollTo({ left: Math.round(tr.scrollLeft / s) * s, behavior: rm ? 'auto' : 'smooth' }); });
  });

  // Live countdown to the workshop (8pm UK = 20:00 GMT in January)
  const START = Date.parse('2027-01-12T20:00:00Z'), END = START + 60 * 60 * 1000;
  const cds = [...document.querySelectorAll('[data-countdown]')];
  const plural = (n, w) => n + NB + w + (n === 1 ? '' : 's');
  const tick = () => {
    const now = Date.now(), ms = START - now;
    let long, short;
    if (now >= END) { long = short = 'This workshop has finished'; }
    else if (ms <= 0) { long = short = 'Live now'; }
    else {
      const d = Math.floor(ms / 864e5), h = Math.floor(ms / 36e5) % 24, m = Math.floor(ms / 6e4) % 60, s = Math.floor(ms / 1e3) % 60;
      long = d ? `${plural(d, 'day')}, ${plural(h, 'hour')}, ${plural(m, 'minute')}` : `${plural(h, 'hour')}, ${plural(m, 'minute')}, ${plural(s, 'second')}`;
      short = d ? `Starts in ${d}d ${h}h${NB}${m}m` : `Starts in ${h}h ${m}m${NB}${s}s`;
    }
    cds.forEach(el => el.textContent = el.dataset.countdown === 'short' ? short : long);
  };
  if (cds.length) { tick(); setInterval(tick, 1000); }

  // Floating CTA: shows once the hero has scrolled away, hides while the form or final CTA is on screen
  const stick = document.querySelector('.stick');
  if (stick && hasIO && !stick.classList.contains('always')) {
    const watch = [...document.querySelectorAll('.hero, #register, .final')];
    const seen = new Map();
    const o = new IntersectionObserver(es => {
      es.forEach(e => seen.set(e.target, e.isIntersecting));
      stick.classList.toggle('on', seen.size === watch.length && ![...seen.values()].some(Boolean));
    });
    watch.forEach(el => o.observe(el));
  }

  // Scroll progress bar
  const bar = document.querySelector('.sprog');
  if (bar) {
    let ticking = false;
    const onScroll = () => { ticking = false; const max = root.scrollHeight - innerHeight; bar.style.transform = 'scaleX(' + (max > 0 ? scrollY / max : 0) + ')'; };
    addEventListener('scroll', () => { if (!ticking) { ticking = true; requestAnimationFrame(onScroll); } }, { passive: true });
    onScroll();
  }
}
