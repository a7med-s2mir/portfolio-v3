/* portfolio v3 — motion layer */
(function () {
  'use strict';
  var root = document.documentElement;
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------------- intro ---------------- */
  var intro = document.getElementById('intro');
  function endIntro() {
    if (!intro) return;
    intro.classList.add('is-done');
    root.classList.add('is-ready');
    window.setTimeout(function () {
      if (intro && intro.parentNode) intro.parentNode.removeChild(intro);
    }, 700);
  }
  if (reduce) {
    root.classList.add('is-ready');
  } else {
    var started = Date.now();
    window.addEventListener('load', function () {
      var wait = Math.max(0, 1250 - (Date.now() - started));
      window.setTimeout(endIntro, wait);
    });
    // safety: never leave the intro up
    window.setTimeout(endIntro, 3000);
    window.addEventListener('pointerdown', endIntro, { once: true });
  }

  /* ---------------- reveal on scroll ---------------- */
  var reveals = [].slice.call(document.querySelectorAll('.reveal'));
  if ('IntersectionObserver' in window && !reduce) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) {
          e.target.classList.add('in');
          io.unobserve(e.target);
        }
      });
    }, { rootMargin: '0px 0px -12% 0px', threshold: 0.12 });
    reveals.forEach(function (el) { io.observe(el); });
  } else {
    reveals.forEach(function (el) { el.classList.add('in'); });
  }

  /* ---------------- nav + progress + active section ---------------- */
  var nav = document.getElementById('nav');
  var bar = document.getElementById('bar');
  var toTop = document.getElementById('toTop');
  var ticking = false;

  function onScroll() {
    var y = window.pageYOffset || document.documentElement.scrollTop;
    var h = document.documentElement.scrollHeight - window.innerHeight;
    if (nav) nav.classList.toggle('is-stuck', y > 40);
    if (bar) bar.style.width = (h > 0 ? Math.min(100, (y / h) * 100) : 0) + '%';
    if (toTop) toTop.classList.toggle('is-on', y > window.innerHeight * 0.9);
    ticking = false;
  }
  window.addEventListener('scroll', function () {
    if (!ticking) { ticking = true; window.requestAnimationFrame(onScroll); }
  }, { passive: true });
  onScroll();

  var links = [].slice.call(document.querySelectorAll('.nav-links a'));
  var sections = links.map(function (a) { return document.querySelector(a.getAttribute('href')); }).filter(Boolean);
  if ('IntersectionObserver' in window && sections.length) {
    var so = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (!e.isIntersecting) return;
        links.forEach(function (a) {
          a.classList.toggle('is-active', a.getAttribute('href') === '#' + e.target.id);
        });
      });
    }, { rootMargin: '-45% 0px -50% 0px', threshold: 0 });
    sections.forEach(function (s) { so.observe(s); });
  }

  /* ---------------- cursor spotlight in hero ---------------- */
  var hero = document.getElementById('hero');
  var spot = document.getElementById('spot');
  if (hero && spot && !reduce) {
    hero.addEventListener('pointermove', function (ev) {
      var r = hero.getBoundingClientRect();
      spot.style.setProperty('--sx', (ev.clientX - r.left) + 'px');
      spot.style.setProperty('--sy', (ev.clientY - r.top) + 'px');
    }, { passive: true });
  }

  /* ---------------- 3D tilt ---------------- */
  if (!reduce) {
    [].slice.call(document.querySelectorAll('.tilt, .art-frame')).forEach(function (el) {
      var max = el.classList.contains('art-frame') ? 7 : 4;
      var raf = null, tx = 0, ty = 0;
      function apply() {
        el.style.transform = 'perspective(900px) rotateX(' + ty + 'deg) rotateY(' + tx + 'deg)';
        raf = null;
      }
      el.addEventListener('pointermove', function (ev) {
        if (ev.pointerType === 'touch') return;
        var r = el.getBoundingClientRect();
        tx = ((ev.clientX - r.left) / r.width - 0.5) * max * -1;
        ty = ((ev.clientY - r.top) / r.height - 0.5) * max;
        if (!raf) raf = window.requestAnimationFrame(apply);
      });
      el.addEventListener('pointerleave', function () {
        el.style.transform = '';
      });
    });
  }

  /* ---------------- project card glow follows pointer ---------------- */
  if (!reduce) {
    [].slice.call(document.querySelectorAll('.proj')).forEach(function (card) {
      card.addEventListener('pointermove', function (ev) {
        var r = card.getBoundingClientRect();
        card.style.setProperty('--px', (ev.clientX - r.left) + 'px');
        card.style.setProperty('--py', (ev.clientY - r.top) + 'px');
      }, { passive: true });
    });
  }

  /* ---------------- magnetic buttons ---------------- */
  if (!reduce) {
    [].slice.call(document.querySelectorAll('[data-magnet]')).forEach(function (el) {
      el.addEventListener('pointermove', function (ev) {
        if (ev.pointerType === 'touch') return;
        var r = el.getBoundingClientRect();
        var dx = (ev.clientX - (r.left + r.width / 2)) / r.width;
        var dy = (ev.clientY - (r.top + r.height / 2)) / r.height;
        el.style.transform = 'translate(' + (dx * 8).toFixed(1) + 'px,' + (dy * 6).toFixed(1) + 'px)';
      });
      el.addEventListener('pointerleave', function () { el.style.transform = ''; });
    });
  }

  /* ---------------- gallery lightbox ---------------- */
  var lb = document.getElementById('lb');
  var lbImg = document.getElementById('lbImg');
  var lbCap = document.getElementById('lbCap');
  var lbNum = document.getElementById('lbNum');
  var items = [].slice.call(document.querySelectorAll('.gal-item'));
  var current = 0, lastFocus = null;

  function paint(i) {
    current = (i + items.length) % items.length;
    var btn = items[current];
    var img = btn.querySelector('img');
    var cap = btn.querySelector('.gal-cap');
    lbImg.src = img.getAttribute('src');
    lbImg.alt = img.getAttribute('alt') || '';
    lbCap.textContent = cap ? cap.textContent.replace(/^\s*\d+\s*/, '') : '';
    lbNum.textContent = ('0' + (current + 1)).slice(-2) + ' / ' + ('0' + items.length).slice(-2);
  }
  function openLb(i) {
    if (!lb) return;
    lastFocus = document.activeElement;
    paint(i);
    lb.hidden = false;
    document.body.style.overflow = 'hidden';
    window.requestAnimationFrame(function () { lb.classList.add('is-open'); });
    var closeBtn = document.getElementById('lbClose');
    if (closeBtn) closeBtn.focus();
  }
  function closeLb() {
    if (!lb || lb.hidden) return;
    lb.classList.remove('is-open');
    document.body.style.overflow = '';
    window.setTimeout(function () { lb.hidden = true; lbImg.removeAttribute('src'); }, 320);
    if (lastFocus && lastFocus.focus) lastFocus.focus();
  }
  items.forEach(function (btn, i) {
    btn.addEventListener('click', function () { openLb(i); });
  });
  if (lb) {
    document.getElementById('lbClose').addEventListener('click', closeLb);
    document.getElementById('lbPrev').addEventListener('click', function () { paint(current + 1); });
    document.getElementById('lbNext').addEventListener('click', function () { paint(current - 1); });
    lb.addEventListener('click', function (ev) { if (ev.target === lb) closeLb(); });
    document.addEventListener('keydown', function (ev) {
      if (lb.hidden) return;
      if (ev.key === 'Escape') closeLb();
      else if (ev.key === 'ArrowLeft') paint(current + 1);
      else if (ev.key === 'ArrowRight') paint(current - 1);
    });
  }
})();
