(function () {
  "use strict";
  var d = document, root = d.documentElement;
  var $ = function (s, c) { return (c || d).querySelector(s); };
  var $$ = function (s, c) { return Array.prototype.slice.call((c || d).querySelectorAll(s)); };

  $('.theme').addEventListener('click', function () {
    var t = root.dataset.theme === 'dark' ? 'light' : 'dark';
    root.dataset.theme = t; this.setAttribute('aria-pressed', t === 'dark');
    try { localStorage.setItem('theme', t); } catch (e) {}
  });
  var nav = $('.nav'), burger = $('.burger');
  var menu = function (open) { nav.classList.toggle('open', open); burger.setAttribute('aria-expanded', open); root.style.overflow = open ? 'hidden' : ''; };
  burger.addEventListener('click', function () { menu(!nav.classList.contains('open')); });
  $('.links').addEventListener('click', function (e) { if (e.target.closest('a')) menu(false); });
  d.addEventListener('keydown', function (e) { if (e.key === 'Escape' && nav.classList.contains('open')) { menu(false); burger.focus(); } });
  window.matchMedia('(min-width:735px)').addEventListener('change', function () { menu(false); });

  var still = window.matchMedia('(prefers-reduced-motion:reduce)');
  var io = 'IntersectionObserver' in window && new IntersectionObserver(function (l) {
    l.forEach(function (x) { if (x.isIntersecting) { x.target.classList.add('in'); io.unobserve(x.target); } });
  }, { threshold: 0, rootMargin: '0px 0px -6% 0px' });
  $$('.rv').forEach(function (e) { if (io) io.observe(e); else e.classList.add('in'); });
  /* anything reached by keyboard must be visible straight away */
  d.addEventListener('focusin', function (e) { var r = e.target.closest('.rv'); if (r) r.classList.add('in'); });

  /* highlights gallery */
  var g = $('.gallery');
  if (g) {
    var prev = $('#prev'), next = $('#next'), slides = $$('.hl', g), pages = $$('.pager button'), now = 0, goal = null, timer;
    var left = function (i) { return slides[i].offsetLeft - slides[0].offsetLeft; };
    var mark = function (i) {
      now = i;
      pages.forEach(function (b, j) { b.setAttribute('aria-current', i === j); });
      prev.disabled = i === 0; next.disabled = i === slides.length - 1;
    };
    var read = function () {
      if (goal !== null) return;
      var x = g.scrollLeft, best = 0;
      slides.forEach(function (s, i) { if (Math.abs(left(i) - x) < Math.abs(left(best) - x)) best = i; });
      if (x > g.scrollWidth - g.clientWidth - 4) best = slides.length - 1;
      mark(best);
    };
    var show = function (i) {
      i = Math.max(0, Math.min(slides.length - 1, i)); goal = i; mark(i);
      g.scrollTo({ left: left(i), behavior: still.matches ? 'auto' : 'smooth' });
      clearTimeout(timer); timer = setTimeout(function () { goal = null; }, 900);
    };
    prev.addEventListener('click', function () { show(now - 1); }); next.addEventListener('click', function () { show(now + 1); });
    pages.forEach(function (b, i) { b.addEventListener('click', function () { show(i); }); });
    g.addEventListener('keydown', function (e) { if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') { e.preventDefault(); show(now + (e.key === 'ArrowRight' ? 1 : -1)); } });
    ['pointerdown', 'wheel', 'touchstart'].forEach(function (n) { g.addEventListener(n, function () { goal = null; }, { passive: true }); });
    g.addEventListener('scroll', read, { passive: true }); window.addEventListener('resize', read); read();
  }

  /* closer look: one picture per state */
  var picks = $$('.picks button'), views = $$('.frames img');
  var look = function (i) {
    picks.forEach(function (o, j) { o.setAttribute('aria-expanded', i === j); o.parentNode.classList.toggle('on', i === j); });
    views.forEach(function (m, j) { m.classList.toggle('on', i === j); m.setAttribute('aria-hidden', i !== j); });
  };
  if (picks.length) look(0);
  picks.forEach(function (t, i) { t.addEventListener('click', function () { look(i); }); });

  /* rotation demo: suggest the zone left alone longest */
  var zones = $$('.zone');
  if (zones.length) {
    var order = [0, 3, 4, 7, 1, 2, 5, 6], used, count, say = $('#say');
    var paint = function (first) {
      var best = order.reduce(function (b, z) { return used[z] < used[b] ? z : b; }, order[0]);
      zones.forEach(function (b, z) {
        var recent = used[z] > 0 && count - used[z] < 3;
        b.className = 'zone' + (z === best ? ' next' : recent ? ' recent' : '');
        var label = z === best ? 'Next' : recent ? 'Recent' : used[z] ? 'Resting' : '';
        $('small', b).textContent = label;
        b.setAttribute('aria-label', 'Area ' + (z + 1) + (label ? ', ' + label : ''));
      });
      $('#count').textContent = count;
      say.textContent = first ? 'Tap an area to record a pretend injection.' : 'Area ' + (best + 1) + ' has been left alone the longest.';
    };
    var reset = function () { used = zones.map(function () { return 0; }); count = 0; paint(true); };
    zones.forEach(function (b, z) { b.addEventListener('click', function () { used[z] = ++count; paint(); }); });
    $('#reset').addEventListener('click', reset);
    reset();
  }

  /* journey: the drawing follows the chapter in view */
  var stage = $('.stage');
  if (stage && io) {
    var chapters = $$('.chapter'), dots = $$('.dots button');
    var set = function (i) {
      $$('.stage > *').forEach(function (m, j) { m.classList.toggle('on', i === j); });
      chapters.forEach(function (c, j) { c.classList.toggle('on', i === j); });
      dots.forEach(function (b, j) { b.setAttribute('aria-current', i === j); });
    };
    var pick = function () {
      var line = window.innerWidth > 860 ? window.innerHeight * .5 : window.innerHeight * .75, best = 0, gap = 1e9;
      chapters.forEach(function (c, i) { var r = c.getBoundingClientRect(), g = Math.abs((r.top + r.bottom) / 2 - line); if (g < gap) { gap = g; best = i; } });
      set(best);
    };
    window.addEventListener('scroll', pick, { passive: true }); window.addEventListener('resize', pick);
    dots.forEach(function (b, i) { b.addEventListener('click', function () { chapters[i].scrollIntoView({ block: window.innerWidth > 860 ? 'center' : 'end' }); }); });
    pick();
  }
})();
