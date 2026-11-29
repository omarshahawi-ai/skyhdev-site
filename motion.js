(function () {
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* Sections slide in; their children follow one after another */
  var els = document.querySelectorAll('section:not(.hero):not(.page-hero)');
  els.forEach(function (el) {
    el.classList.add('reveal');
    var kids = el.querySelectorAll('.gallery img, .cards .card, .stack .card, .milestones li, .render, .masterplan');
    kids.forEach(function (k, i) {
      k.classList.add('stag');
      k.style.setProperty('--d', (0.25 + Math.min(i, 8) * 0.09).toFixed(2) + 's');
    });
  });
  if (!('IntersectionObserver' in window)) {
    els.forEach(function (el) { el.classList.add('in'); });
  } else {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); }
      });
    }, { threshold: 0.12 });
    els.forEach(function (el) { io.observe(el); });
  }

  if (reduce) return;

  /* Gold scroll progress line + hero photo parallax */
  var bar = document.createElement('div');
  bar.className = 'progress';
  document.body.appendChild(bar);
  var heroImg = document.querySelector('.hero-photo img');
  var ticking = false;
  function update() {
    var max = document.documentElement.scrollHeight - window.innerHeight;
    var y = window.scrollY || 0;
    bar.style.transform = 'scaleX(' + (max > 0 ? Math.min(y / max, 1) : 0) + ')';
    if (heroImg) heroImg.style.translate = '0 ' + Math.min(y * 0.08, 20) + 'px';
    ticking = false;
  }
  window.addEventListener('scroll', function () {
    if (!ticking) { ticking = true; requestAnimationFrame(update); }
  }, { passive: true });
  update();
})();

/* Mark the menu link of the section currently on screen */
(function () {
  if (!('IntersectionObserver' in window)) return;
  var links = {};
  document.querySelectorAll('nav a[href^="#"]').forEach(function (a) { links[a.getAttribute('href').slice(1)] = a; });
  var spy = new IntersectionObserver(function (entries) {
    entries.forEach(function (e) {
      if (!e.isIntersecting) return;
      Object.keys(links).forEach(function (k) { links[k].removeAttribute('aria-current'); });
      var a = links[e.target.id];
      if (a) a.setAttribute('aria-current', 'true');
    });
  }, { rootMargin: '-35% 0px -55% 0px' });
  Object.keys(links).forEach(function (id) {
    var s = document.getElementById(id);
    if (s) spy.observe(s);
  });
})();

/* Extra effects: count-up stats, gold dust in the hero, card tilt, cursor glow */
(function () {
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var fine = window.matchMedia && window.matchMedia('(hover: hover) and (pointer: fine)').matches;

  /* Count-up numbers */
  document.querySelectorAll('.stats b').forEach(function (b) {
    var txt = b.textContent, m = txt.match(/[\d,]+/);
    if (!m || reduce || !('IntersectionObserver' in window)) return;
    var target = parseInt(m[0].replace(/,/g, ''), 10);
    var io = new IntersectionObserver(function (es) {
      if (!es[0].isIntersecting) return;
      io.disconnect();
      var t0 = performance.now(), dur = 1600;
      (function step(t) {
        var p = Math.min((t - t0) / dur, 1), e = 1 - Math.pow(1 - p, 3);
        b.textContent = txt.replace(m[0], (m[0].indexOf(',') > -1 ? Math.round(target * e).toLocaleString('en-US') : String(Math.round(target * e))));
        if (p < 1) requestAnimationFrame(step);
      })(t0);
    }, { threshold: 0.6 });
    io.observe(b);
  });

  if (reduce) return;

  /* Floating gold dust behind the hero logo */
  var hero = document.querySelector('.hero');
  if (hero) {
    var c = document.createElement('canvas');
    c.className = 'dust';
    c.setAttribute('aria-hidden', 'true');
    hero.insertBefore(c, hero.firstChild);
    var x = c.getContext('2d'), w, h, ps = [], run = true;
    function size() { w = c.width = hero.offsetWidth; h = c.height = hero.offsetHeight; }
    size(); window.addEventListener('resize', size);
    for (var i = 0; i < 45; i++) ps.push({ x: Math.random(), y: Math.random(), r: Math.random() * 1.8 + .4, s: Math.random() * .0004 + .00008, a: Math.random() * .6 + .2, ph: Math.random() * 6.28 });
    new IntersectionObserver(function (es) { run = es[0].isIntersecting; if (run) draw(); }).observe(hero);
    function draw(t) {
      if (!run) return;
      x.clearRect(0, 0, w, h);
      ps.forEach(function (p) {
        p.y -= p.s; if (p.y < -0.02) { p.y = 1.02; p.x = Math.random(); }
        var tw = .5 + .5 * Math.sin((t || 0) / 700 + p.ph);
        x.beginPath();
        x.arc(p.x * w + Math.sin((t || 0) / 3000 + p.ph) * 12, p.y * h, p.r, 0, 6.283);
        x.fillStyle = 'rgba(232,207,138,' + (p.a * tw).toFixed(3) + ')';
        x.fill();
      });
      requestAnimationFrame(draw);
    }
    draw();
  }

  if (!fine) return;

  /* 3D tilt + glare on cards */
  document.querySelectorAll('.card').forEach(function (card) {
    card.addEventListener('mousemove', function (e) {
      var r = card.getBoundingClientRect(), px = (e.clientX - r.left) / r.width, py = (e.clientY - r.top) / r.height;
      card.style.setProperty('--mx', (px * 100) + '%');
      card.style.setProperty('--my', (py * 100) + '%');
      card.style.transform = 'perspective(900px) rotateX(' + ((.5 - py) * 5) + 'deg) rotateY(' + ((px - .5) * 6) + 'deg) translateY(-4px)';
    });
    card.addEventListener('mouseleave', function () { card.style.transform = ''; });
  });

  /* Soft gold glow that follows the cursor */
  var g = document.createElement('div');
  g.className = 'cursor-glow';
  document.body.appendChild(g);
  var gx = 0, gy = 0, tx = 0, ty = 0;
  window.addEventListener('mousemove', function (e) { tx = e.clientX; ty = e.clientY; g.style.opacity = 1; }, { passive: true });
  (function loop() { gx += (tx - gx) * .12; gy += (ty - gy) * .12; g.style.transform = 'translate(' + (gx - 200) + 'px,' + (gy - 200) + 'px)'; requestAnimationFrame(loop); })();
})();

/* Letter-by-letter text reveal */
(function () {
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  document.querySelectorAll('[data-split]').forEach(function (el) {
    var text = el.textContent.trim(), n = 0;
    el.setAttribute('aria-label', text);
    el.textContent = '';
    text.split(' ').forEach(function (word, wi, arr) {
      var w = document.createElement('span');
      w.className = 'w'; w.setAttribute('aria-hidden', 'true');
      word.split('').forEach(function (ch) {
        var c = document.createElement('span');
        c.className = 'ch'; c.textContent = ch;
        c.style.setProperty('--i', n++);
        w.appendChild(c);
      });
      el.appendChild(w);
      if (wi < arr.length - 1) el.appendChild(document.createTextNode(' '));
    });
    el.classList.add('split');
    if (reduce) el.classList.add('split-in');
  });
  var ts = document.querySelectorAll('.split');
  if (!('IntersectionObserver' in window)) { ts.forEach(function (t) { t.classList.add('split-in'); }); return; }
  var io = new IntersectionObserver(function (es) {
    es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('split-in'); io.unobserve(e.target); } });
  }, { threshold: 0.4 });
  ts.forEach(function (t) { io.observe(t); });
})();

/* Lightbox for the Ein Hills gallery */
(function () {
  var links = Array.prototype.slice.call(document.querySelectorAll('.stills a'));
  if (!links.length) return;
  var lb = document.createElement('div');
  lb.className = 'lb'; lb.setAttribute('role', 'dialog'); lb.setAttribute('aria-modal', 'true'); lb.setAttribute('aria-label', 'Photo viewer');
  lb.innerHTML = '<img alt=""><button class="x" aria-label="Close">&times;</button><button class="p" aria-label="Previous">&#8249;</button><button class="n" aria-label="Next">&#8250;</button><div class="c"></div>';
  document.body.appendChild(lb);
  var img = lb.querySelector('img'), cap = lb.querySelector('.c'), cur = 0, last = null;
  function show(i) {
    cur = (i + links.length) % links.length;
    img.src = links[cur].getAttribute('href');
    img.alt = links[cur].querySelector('img').alt;
    cap.textContent = (cur + 1) + ' / ' + links.length;
    new Image().src = links[(cur + 1) % links.length].getAttribute('href');
  }
  function open(i) { last = document.activeElement; show(i); lb.classList.add('open'); document.body.style.overflow = 'hidden'; lb.querySelector('.x').focus(); }
  function close() { lb.classList.remove('open'); document.body.style.overflow = ''; img.removeAttribute('src'); if (last) last.focus(); }
  links.forEach(function (a, i) { a.addEventListener('click', function (e) { e.preventDefault(); open(i); }); });
  lb.querySelector('.x').onclick = close;
  lb.querySelector('.p').onclick = function () { show(cur - 1); };
  lb.querySelector('.n').onclick = function () { show(cur + 1); };
  lb.addEventListener('click', function (e) { if (e.target === lb) close(); });
  document.addEventListener('keydown', function (e) {
    if (!lb.classList.contains('open')) return;
    if (e.key === 'Escape') close();
    else if (e.key === 'ArrowLeft') show(cur - 1);
    else if (e.key === 'ArrowRight') show(cur + 1);
  });
  var sx = null;
  lb.addEventListener('touchstart', function (e) { sx = e.touches[0].clientX; }, { passive: true });
  lb.addEventListener('touchend', function (e) {
    if (sx === null) return; var dx = e.changedTouches[0].clientX - sx; sx = null;
    if (Math.abs(dx) > 50) show(cur + (dx < 0 ? 1 : -1));
  });
})();
