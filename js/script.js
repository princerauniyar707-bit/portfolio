/* =============================================================
   PRINCE RAUNIYAR — PORTFOLIO
   File : js/script.js
   Everything animated runs through ONE requestAnimationFrame
   loop (see "SCROLL ENGINE"), so the page stays smooth even
   with the probe light, parallax and marquee all live at once.
   ============================================================= */
(function () {
  'use strict';

  /* ===========================================================
     01. SETTINGS — the only part you need to edit
     =========================================================== */
  var CONFIG = {
    email: 'princerauniyar097@gmail.com',

    /* Put your real profile URLs here. While either one still says
       'your-username' or 'your-profile' its card stays hidden, so the
       page never shows a link that goes nowhere. */
    github: 'https://github.com/your-username',
    linkedin: 'https://linkedin.com/in/your-profile',

    /* The lines that type themselves under the name */
    roles: [
      'Aspiring Network Security Engineer',
      'Cybersecurity Analyst in training',
      'Blue Team & SOC learner',
      'BCS student · Network Technology'
    ]
  };

  /* ---------- tiny helpers ---------- */
  var $ = function (s, c) { return (c || document).querySelector(s); };
  var $$ = function (s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); };
  var clamp = function (v, a, b) { return v < a ? a : v > b ? b : v; };
  var lerp = function (a, b, t) { return a + (b - a) * t; };

  var REDUCED = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var TOUCH = window.matchMedia('(pointer: coarse)').matches && !window.matchMedia('(any-pointer: fine)').matches;
  var winH = window.innerHeight;
  var winW = window.innerWidth;


  /* ===========================================================
     02. THE INTRO
     A fixed cinematic timeline rather than a random ticker, so the
     sequence lands the same way every time:

        0.15s  brackets draw in, corner by corner
        0.25s  the mark lands and starts breathing
        0.90s  the name rises, one letter every 60ms
        1.55s  the tagline fades up
        1.70s  the bar starts moving; the stage label follows it
        2.00s  SYN        →
        2.80s  SYN-ACK    ←
        3.60s  ACK        →
        4.45s  100%, held for a beat
        4.85s  six panels lift and the site is underneath

     Clicking Skip intro, pressing Escape or hitting any key jumps
     straight to the end.
     =========================================================== */
  (function intro() {
    var el = $('#boot');
    if (!el) return;

    var fill = $('#bootFill'), pct = $('#bootPct'), bar = $('#bootBar'),
      stage = $('#bootStage'), word = $('#bootWord'), skip = $('#bootSkip'),
      lines = $$('.hs p'), panels = $$('.boot-bg i'), hero = $('#hero'),
      timers = [], done = false, started = false,
      INTRO_KEY = 'pr-portfolio-intro-v3', introSeen = false,
      forceIntro = /[?&]intro=1(?:&|$)/.test(window.location.search);

    try { introSeen = !forceIntro && sessionStorage.getItem(INTRO_KEY) === '1'; } catch (error) { introSeen = false; }

    if (introSeen) {
      el.style.display = 'none';
      el.setAttribute('aria-hidden', 'true');
      document.body.classList.remove('is-booting');
      hero.classList.add('in');
      setTimeout(measure, 0);
      setTimeout(typeRoles, 0);
      return;
    }

    /* the panels leave in sequence, left to right */
    panels.forEach(function (p, i) { p.style.transitionDelay = (i * 80) + 'ms'; });

    function at(ms, fn) { timers.push(setTimeout(fn, ms)); }

    /* ---- the name, one letter at a time ----------------------
       Each letter carries its own slice of ONE gradient: after the
       letters are laid out we read each offsetLeft and shift that
       letter's background by the same amount. The colour then runs
       across the whole word instead of restarting per character,
       and because every span paints its own slice the letters can
       still be moved around freely. */
    function buildWord(text) {
      var spans = [];
      text.split('').forEach(function (ch, i) {
        var sp = document.createElement('span');
        if (ch === ' ') { sp.className = 'sp'; sp.innerHTML = '&nbsp;'; }
        else sp.textContent = ch;
        sp.style.animationDelay = (0.9 + i * 0.06) + 's';
        word.appendChild(sp);
        spans.push(sp);
      });

      /* one frame later the layout is known, so paint the gradient */
      requestAnimationFrame(function () {
        var w = word.getBoundingClientRect().width;
        if (!w) return;
        spans.forEach(function (sp) {
          sp.style.backgroundSize = w + 'px 100%';
          sp.style.backgroundPosition = (-sp.offsetLeft) + 'px 0';
        });
        word.classList.add('grad');
      });
    }

    /* ---- motes drifting up behind the mark ---- */
    function buildMotes() {
      var host = $('#bootMotes');
      if (!host) return;
      var n = winW < 700 ? 14 : 26, i, m;
      for (i = 0; i < n; i++) {
        m = document.createElement('i');
        m.style.left = (Math.random() * 100) + '%';
        m.style.top = (55 + Math.random() * 50) + '%';
        m.style.setProperty('--dx', (Math.random() * 90 - 45).toFixed(0) + 'px');
        m.style.setProperty('--dy', (-160 - Math.random() * 260).toFixed(0) + 'px');
        m.style.animationDuration = (4.5 + Math.random() * 5).toFixed(2) + 's';
        m.style.animationDelay = (Math.random() * 5).toFixed(2) + 's';
        host.appendChild(m);
      }
    }

    /* ---- the exit ---- */
    function finish() {
      if (done) return;
      done = true;
      timers.forEach(clearTimeout);
      try { sessionStorage.setItem(INTRO_KEY, '1'); } catch (error) { /* Continue without storage. */ }

      fill.style.width = '100%';
      pct.textContent = '100';
      bar.setAttribute('aria-valuenow', '100');
      stage.textContent = 'Welcome';

      el.classList.add('out');
      el.setAttribute('aria-hidden', 'true');
      document.body.classList.remove('is-booting');

      setTimeout(function () { hero.classList.add('in'); }, 220);
      setTimeout(measure, 180);        // scrollHeight was clamped while booting
      setTimeout(function () {
        el.style.display = 'none';
        typeRoles();
      }, 1800);
    }

    /* ---- the bar, eased so it slows as it arrives ---- */
    var STAGES = [
      [0,  'Opening route'],
      [22, 'Resolving host'],
      [44, 'Handshake'],
      [66, 'Loading lab notes'],
      [88, 'Securing route']
    ];

    function runBar(duration) {
      var t0 = performance.now(), label = '';
      (function step(now) {
        if (done) return;
        var t = Math.min(1, (now - t0) / duration);
        var eased = 1 - Math.pow(1 - t, 2.1);       // fast, then settling
        var n = Math.round(eased * 100);

        fill.style.width = n + '%';
        pct.textContent = n;
        bar.setAttribute('aria-valuenow', n);

        for (var i = STAGES.length - 1; i >= 0; i--) {
          if (n >= STAGES[i][0]) { 
            if (label !== STAGES[i][1]) { label = STAGES[i][1]; stage.textContent = label; }
            break;
          }
        }

        if (t < 1) requestAnimationFrame(step);
        else at(300, finish);
      })(performance.now());
    }

    function run() {
      if (started || done) return;
      started = true;

      if (REDUCED) {
        buildWord('Prince Rauniyar');
        word.classList.add('grad');
        lines.forEach(function (l) { l.classList.add('on'); });
        finish();
        return;
      }

      buildWord('Prince Rauniyar');
      buildMotes();

      at(850, function () { lines[0] && lines[0].classList.add('on'); });
      at(1450, function () { lines[1] && lines[1].classList.add('on'); });
      at(2050, function () { lines[2] && lines[2].classList.add('on'); });

      at(600, function () { runBar(1850); });
    }

    /* ---- ways out ---- */
    if (skip) skip.addEventListener('click', finish);
    document.addEventListener('keydown', function esc(e) {
      if (done) { document.removeEventListener('keydown', esc); return; }
      if (e.key === 'Escape' || e.key === 'Enter' || e.key === ' ') finish();
    });

    window.addEventListener('load', run);
    /* Start on `load` when that's quick, but don't wait on it — a slow
       font or a cold cache would otherwise push the whole sequence back. */
    setTimeout(run, 650);
  })();


  /* ===========================================================
     02b. AMBIENT MOTES — the dot field rising behind the page
     =========================================================== */
  (function motes() {
    if (REDUCED) return;
    var host = $('#motes');
    if (!host) return;
    var n = winW < 700 ? 16 : 34, i, m;
    for (i = 0; i < n; i++) {
      m = document.createElement('i');
      m.style.left = (Math.random() * 100) + '%';
      m.style.setProperty('--w', (2 + Math.random() * 2.6).toFixed(1) + 'px');
      m.style.setProperty('--dx', (Math.random() * 160 - 80).toFixed(0) + 'px');
      m.style.animationDuration = (16 + Math.random() * 18).toFixed(1) + 's';
      m.style.animationDelay = (-Math.random() * 30).toFixed(1) + 's';
      host.appendChild(m);
    }
  })();


  /* ===========================================================
     03. CURSOR PROBE — a spectrum light that trails the pointer
     =========================================================== */
  var probe = {
    x: winW / 2, y: winH / 2,      // real pointer
    gx: winW / 2, gy: winH / 2,    // far light   (slowest)
    hx: winW / 2, hy: winH / 2,    // near light  (medium)
    rx: winW / 2, ry: winH / 2,    // ring        (quick)
    on: false, glow: null, halo: null, ring: null, dot: null,
    energy: 0, hot: false,
    /* five beads, each with its own follow speed — the further down
       the list, the further behind the pointer it runs */
    tail: [], tailEase: [0.30, 0.24, 0.185, 0.14, 0.10]
  };

  (function initProbe() {
    if (REDUCED || TOUCH || winW < 721) return;
    probe.glow = $('#probeGlow');
    probe.halo = $('#probeHalo');
    probe.ring = $('#probeRing');
    probe.dot = $('#probeDot');
    if (!probe.glow || !probe.halo || !probe.ring || !probe.dot) return;

    probe.tail = $$('#probeTail i').map(function (el) {
      return { el: el, x: winW / 2, y: winH / 2 };
    });

    var root = document.documentElement;
    var activated = false;

    function activateAt(x, y) {
      if (!activated) {
        activated = true;
        probe.x = probe.gx = probe.hx = probe.rx = x;
        probe.y = probe.gy = probe.hy = probe.ry = y;
        probe.tail.forEach(function (bead) { bead.x = x; bead.y = y; });
        probe.on = true;
        root.classList.add('has-fine-pointer');
      }
      root.classList.add('probe-live');
    }

    function moveProbe(e) {
      /* Ignore finger input. A real mouse on a hybrid laptop still works. */
      if (e.pointerType && e.pointerType !== 'mouse' && e.pointerType !== 'pen') return;
      if (window.innerWidth < 721) return;
      var dx = e.clientX - probe.x, dy = e.clientY - probe.y;
      activateAt(e.clientX, e.clientY);
      probe.energy = Math.min(1, probe.energy + Math.sqrt(dx * dx + dy * dy) / 58);
      probe.x = e.clientX;
      probe.y = e.clientY;
    }

    window.addEventListener('pointermove', moveProbe, { passive: true });
    /* Mousemove is a safe fallback for older desktop browsers. */
    window.addEventListener('mousemove', function (e) {
      if (!activated) moveProbe(e);
    }, { passive: true });

    /* Fade the light out when the pointer leaves the browser window. */
    document.documentElement.addEventListener('mouseleave', function () {
      root.classList.remove('probe-live', 'probe-hot');
      probe.hot = false;
    });
    window.addEventListener('blur', function () {
      root.classList.remove('probe-live', 'probe-hot');
      probe.hot = false;
    });

    /* The light and ring expand over interactive surfaces. */
    var HOT = 'a, button, .pill, input, textarea, img, .chip, .note, .cert, .certificate-card, .lrn, .card, .sk';
    document.addEventListener('pointerover', function (e) {
      if (e.pointerType && e.pointerType !== 'mouse' && e.pointerType !== 'pen') return;
      if (e.target.closest && e.target.closest(HOT)) {
        probe.hot = true;
        root.classList.add('probe-hot');
      }
    }, { passive: true });
    document.addEventListener('pointerout', function (e) {
      if (e.pointerType && e.pointerType !== 'mouse' && e.pointerType !== 'pen') return;
      var fromHot = e.target.closest && e.target.closest(HOT);
      var toHot = e.relatedTarget && e.relatedTarget.closest && e.relatedTarget.closest(HOT);
      if (fromHot && !toHot) {
        probe.hot = false;
        root.classList.remove('probe-hot');
      }
    }, { passive: true });
  })();

  /* One clean shockwave per click. It is deliberately created only
     for fine pointers and removes itself after the animation. */
  (function clickPulse() {
    if (REDUCED || TOUCH) return;
    document.addEventListener('pointerdown', function (e) {
      if (e.pointerType && e.pointerType !== 'mouse' && e.pointerType !== 'pen') return;
      var pulse = document.createElement('span');
      pulse.className = 'probe-click';
      pulse.style.setProperty('--cx', e.clientX + 'px');
      pulse.style.setProperty('--cy', e.clientY + 'px');
      document.body.appendChild(pulse);
      pulse.addEventListener('animationend', function () { pulse.remove(); }, { once: true });
    }, { passive: true });
  })();


  /* ===========================================================
     04. TYPEWRITER — the role line under the name
     =========================================================== */
  var typed = false;
  function typeRoles() {
    if (typed) return; typed = true;
    var el = $('#typed'); if (!el) return;
    if (REDUCED) { el.textContent = CONFIG.roles[0]; return; }

    var i = 0, j = 0, back = false;
    (function step() {
      var word = CONFIG.roles[i];
      el.textContent = word.slice(0, j);
      if (!back && j < word.length) { j++; setTimeout(step, 44); }
      else if (!back && j === word.length) { back = true; setTimeout(step, 1900); }
      else if (back && j > 0) { j--; setTimeout(step, 21); }
      else { back = false; i = (i + 1) % CONFIG.roles.length; setTimeout(step, 250); }
    })();
  }


  /* ===========================================================
     05. HEADINGS — split into words so they can rise one by one
     =========================================================== */
  (function splitHeadings() {
    $$('[data-split]').forEach(function (h) {
      var words = h.textContent.trim().split(/\s+/);
      h.textContent = '';
      words.forEach(function (w, i) {
        var wrap = document.createElement('span');
        wrap.className = 'split';
        var inner = document.createElement('i');
        inner.textContent = w;
        wrap.appendChild(inner);
        wrap.style.setProperty('--wd', (i * 70) + 'ms');
        h.appendChild(wrap);
        if (i < words.length - 1) h.appendChild(document.createTextNode(' '));
      });
    });
  })();


  /* ===========================================================
     06. REVEALS — blocks enter as they cross the fold
     =========================================================== */
  (function reveals() {
    var blocks = $$('.rv, .rv-l, .rv-r, .rv-s, .rv-b');
    var groups = $$('.pills, .courses');

    /* stagger every child in a group */
    groups.forEach(function (g) {
      $$('.pill, li', g).forEach(function (c, i) { c.style.setProperty('--pd', (i * 42) + 'ms'); });
    });

    if (!('IntersectionObserver' in window) || REDUCED) {
      blocks.forEach(function (b) { b.classList.add('on'); });
      groups.forEach(function (g) { g.classList.add('on'); });
      $$('[data-count]').forEach(function (n) { n.textContent = n.dataset.count; });
      return;
    }

    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (!e.isIntersecting) return;
        e.target.classList.add('on');
        io.unobserve(e.target);
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -6% 0px' });
    blocks.forEach(function (b) { io.observe(b); });

    var io2 = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (!e.isIntersecting) return;
        e.target.classList.add('on');
        io2.unobserve(e.target);
      });
    }, { threshold: 0.18 });
    groups.forEach(function (g) { io2.observe(g); });

    /* count-up numbers in the stats strip */
    var io3 = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (!e.isIntersecting) return;
        var el = e.target, target = +el.dataset.count, cur = 0;
        var t = setInterval(function () {
          cur += Math.max(1, Math.ceil(target / 22));
          if (cur >= target) { cur = target; clearInterval(t); }
          el.textContent = cur;
        }, 42);
        io3.unobserve(el);
      });
    }, { threshold: 0.6 });
    $$('[data-count]').forEach(function (n) { io3.observe(n); });
  })();


  /* ===========================================================
     07. SCROLL ENGINE — one rAF loop drives everything
     =========================================================== */
  var nav = $('#nav'), rail = $('#railFill'), topBtn = $('#topBtn'),
    navLinks = $$('#navLinks a'), navPill = $('#navPill'),
    sections = $$('main section[id]'),
    marquee = $('#marqueeTrack'), grid = $('.grid-bg'),
    rings = $$('.ring, .ring-2'),
    plx = [];

  var y = window.scrollY || 0, ly = y, py = -1, vel = 0,
    mq = 0, mqW = 0, lastNavY = 0, activeId = '', docH = 1, secTops = [];

  /* every layout read happens here, never inside the frame loop */
  function measure() {
    winH = window.innerHeight; winW = window.innerWidth;
    docH = Math.max(1, document.documentElement.scrollHeight - winH);
    secTops = sections.map(function (s) { return { id: s.id, top: s.offsetTop }; });
    var targets = $$('[data-parallax]');
    targets.forEach(function (el) { el.style.transform = ''; });   // read untransformed
    plx = targets.map(function (el) {
      var r = el.getBoundingClientRect();
      return {
        el: el,
        top: r.top + window.scrollY,
        h: r.height,
        speed: parseFloat(el.dataset.parallax) || 0.05
      };
    });
    if (marquee && marquee.firstElementChild) mqW = marquee.firstElementChild.offsetWidth;
    py = -1;
    placePill();
  }

  function placePill() {
    if (!navPill) return;
    var a = navLinks.filter(function (l) { return l.classList.contains('active'); })[0];
    if (!a) { navPill.style.opacity = 0; return; }
    navPill.style.opacity = 1;
    navPill.style.width = a.offsetWidth + 'px';
    navPill.style.transform = 'translateX(' + a.offsetLeft + 'px)';
  }

  function onScrollState() {
    nav.classList.toggle('stuck', y > 24);
    /* the bar tucks away while you read downward, returns the moment you scroll up */
    if (y > 620 && y > lastNavY + 6) nav.classList.add('hide');
    else if (y < lastNavY - 6 || y < 620) nav.classList.remove('hide');
    lastNavY = y;

    rail.style.width = clamp((y / docH) * 100, 0, 100).toFixed(2) + '%';
    topBtn.classList.toggle('show', y > 700);

    var cur = '';
    for (var s = 0; s < secTops.length; s++) {
      if (secTops[s].top - 150 <= y) cur = secTops[s].id;
    }
    if (cur !== activeId) {
      activeId = cur;
      navLinks.forEach(function (a) { a.classList.toggle('active', a.getAttribute('href') === '#' + cur); });
      placePill();
    }
  }

  function frame() {
    /* -- scroll position + velocity -- */
    y = window.scrollY || 0;
    vel = y - ly;
    ly = lerp(ly, y, 0.22);
    if (y !== py) { onScrollState(); py = y; }

    if (!REDUCED) {
      /* -- parallax: each block drifts at its own rate -- */
      for (var i = 0; i < plx.length; i++) {
        var p = plx[i];
        if (p.top + p.h < y - 200 || p.top > y + winH + 200) continue;
        var prog = ((y + winH) - p.top) / (winH + p.h);   // 0 → 1 across the viewport
        var off = (clamp(prog, 0, 1) - 0.5) * 2 * (p.speed * 600);
        p.el.style.transform = 'translate3d(0,' + (-off).toFixed(2) + 'px,0)';
      }

      /* -- background grid tiles past, so it never runs out of grid -- */
      if (grid) grid.style.backgroundPosition = '0px ' + ((y * 0.14) % 64).toFixed(1) + 'px';

      /* -- the topology rings keep spinning as you scroll -- */
      var spin = y * 0.05;
      for (var r = 0; r < rings.length; r++) rings[r].style.setProperty('--spin', spin.toFixed(2) + 'deg');

      /* -- marquee: always creeping, faster when you scroll -- */
      if (marquee && mqW) {
        mq -= 0.35 + clamp(vel, -30, 30) * 0.14;
        while (mq <= -mqW) mq += mqW;
        while (mq > 0) mq -= mqW;
        marquee.style.transform = 'translate3d(' + mq.toFixed(2) + 'px,0,0)';
      }

      /* -- probe light: three trailing layers, each lazier than the last -- */
      if (probe.on) {
        probe.gx = lerp(probe.gx, probe.x, 0.055);
        probe.gy = lerp(probe.gy, probe.y, 0.055);
        probe.hx = lerp(probe.hx, probe.x, 0.11);
        probe.hy = lerp(probe.hy, probe.y, 0.11);
        probe.rx = lerp(probe.rx, probe.x, 0.22);
        probe.ry = lerp(probe.ry, probe.y, 0.22);
        probe.energy *= 0.90;
        var glowScale = 1 + probe.energy * 0.07 + (probe.hot ? 0.12 : 0);
        var haloScale = 1 + probe.energy * 0.09 + (probe.hot ? 0.16 : 0);
        document.documentElement.style.setProperty('--probe-boost-alpha', (probe.energy * 0.14).toFixed(3));
        probe.glow.style.transform = 'translate3d(' + probe.gx.toFixed(1) + 'px,' + probe.gy.toFixed(1) + 'px,0) scale(' + glowScale.toFixed(3) + ')';
        probe.halo.style.transform = 'translate3d(' + probe.hx.toFixed(1) + 'px,' + probe.hy.toFixed(1) + 'px,0) scale(' + haloScale.toFixed(3) + ')';
        probe.ring.style.transform = 'translate3d(' + probe.rx.toFixed(1) + 'px,' + probe.ry.toFixed(1) + 'px,0)';
        probe.dot.style.transform = 'translate3d(' + probe.x + 'px,' + probe.y + 'px,0)';

        /* each bead chases the bead in front of it, not the pointer,
           so the string stays connected on a fast flick */
        var px = probe.x, py = probe.y, b, e, k;
        for (k = 0; k < probe.tail.length; k++) {
          b = probe.tail[k];
          e = probe.tailEase[k];
          b.x = lerp(b.x, px, e);
          b.y = lerp(b.y, py, e);
          b.el.style.transform = 'translate3d(' + b.x.toFixed(1) + 'px,' + b.y.toFixed(1) + 'px,0)';
          px = b.x; py = b.y;
        }
      }
    }

    requestAnimationFrame(frame);
  }

  window.addEventListener('resize', measure, { passive: true });
  window.addEventListener('load', measure);
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(measure);
  measure();
  requestAnimationFrame(frame);

  topBtn.addEventListener('click', function () {
    window.scrollTo({ top: 0, behavior: REDUCED ? 'auto' : 'smooth' });
  });


  /* ===========================================================
     08. THEME — follows the visitor's system setting, then their click
     =========================================================== */
  (function theme() {
    var root = document.documentElement, btn = $('#themeBtn');
    var sysDark = window.matchMedia('(prefers-color-scheme: dark)');
    var saved = null;
    try { saved = localStorage.getItem('pr-theme'); } catch (err) { saved = null; }

    if (saved === 'dark' || saved === 'light') {
      root.dataset.theme = saved;
      root.dataset.userTheme = '1';
    } else {
      root.dataset.theme = sysDark.matches ? 'dark' : 'light';
    }

    function syncLabel() {
      btn.setAttribute('aria-label', root.dataset.theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode');
    }
    syncLabel();

    if (sysDark.addEventListener) {
      sysDark.addEventListener('change', function (e) {
        if (!root.dataset.userTheme) {
          root.dataset.theme = e.matches ? 'dark' : 'light';
          syncLabel();
        }
      });
    }

    btn.addEventListener('click', function () {
      var dark = root.dataset.theme === 'dark';
      root.dataset.theme = dark ? 'light' : 'dark';
      root.dataset.userTheme = '1';
      try { localStorage.setItem('pr-theme', root.dataset.theme); } catch (err) { /* private mode */ }
      syncLabel();
      toast(dark ? 'Light mode' : 'Dark mode');
    });
  })();


  /* ===========================================================
     09. MOBILE MENU
     =========================================================== */
  (function menu() {
    var b = $('#burger'), sheet = $('#sheet'), links = $$('#sheet a');
    links.forEach(function (a, i) { a.style.transitionDelay = (140 + i * 70) + 'ms'; });

    function set(open) {
      b.classList.toggle('on', open);
      sheet.classList.toggle('open', open);
      b.setAttribute('aria-expanded', open ? 'true' : 'false');
      b.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
      document.body.style.overflow = open ? 'hidden' : '';
    }
    b.addEventListener('click', function () { set(!sheet.classList.contains('open')); });
    links.forEach(function (a) { a.addEventListener('click', function () { set(false); }); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape') set(false); });
  })();


  /* ===========================================================
     10. TOAST + COPY BUTTONS
     =========================================================== */
  var toastTimer;
  function toast(msg) {
    var t = $('#toast');
    $('#toastMsg').textContent = msg;
    t.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { t.classList.remove('show'); }, 2100);
  }

  $$('.copy[data-copy]').forEach(function (btn) {
    btn.addEventListener('click', function (e) {
      e.preventDefault();
      var val = btn.dataset.copy;
      var ok = function () { toast('Copied ' + val); };
      var fallback = function () {
        var ta = document.createElement('textarea');
        ta.value = val; ta.style.position = 'fixed'; ta.style.opacity = 0;
        document.body.appendChild(ta); ta.select();
        try { document.execCommand('copy'); ok(); }
        catch (err) { toast('Press Ctrl+C to copy'); }
        document.body.removeChild(ta);
      };
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(val).then(ok).catch(fallback);
      } else fallback();
    });
  });


  /* ===========================================================
     11. CONTACT — validates and sends inside the page
     =========================================================== */
  (function contact() {
    /* push the settings above into the page */
    var mail = $('#emailLink');
    if (mail) { mail.href = 'mailto:' + CONFIG.email; mail.textContent = CONFIG.email; }
    var mailCopy = $('#emailCopy');
    if (mailCopy) mailCopy.dataset.copy = CONFIG.email;

    /* A card whose URL is still the placeholder is removed rather than
       shown, so the page never offers a link that goes nowhere. Fill the
       URL in at the top of this file and the card comes back. */
    function wireLink(card, label, url, placeholder) {
      if (!card) return;
      if (!url || url.indexOf(placeholder) > -1) { card.remove(); return; }
      card.href = url;
      label.textContent = url.replace(/^https?:\/\//, '').replace(/\/$/, '');
    }
    wireLink($('#ghLink'), $('#ghText'), CONFIG.github, 'your-username');
    wireLink($('#liLink'), $('#liText'), CONFIG.linkedin, 'your-profile');

    var form = $('#contactForm');
    var btn = $('#sendBtn');
    var status = $('#formStatus');
    if (!form || !btn) return;

    var inputs = {
      name: $('#fName'),
      email: $('#fFrom'),
      phone: $('#fPhone'),
      message: $('#fMsg')
    };

    var errors = {
      name: $('#fNameError'),
      email: $('#fFromError'),
      phone: $('#fPhoneError'),
      message: $('#fMsgError')
    };

    function fieldWrap(input) { return input && input.closest ? input.closest('.field') : null; }

    function setError(key, message) {
      var input = inputs[key], wrap = fieldWrap(input);
      if (!input || !wrap) return false;
      wrap.classList.toggle('is-invalid', Boolean(message));
      wrap.classList.toggle('is-valid', !message && input.value.trim().length > 0);
      input.setAttribute('aria-invalid', message ? 'true' : 'false');
      if (errors[key]) errors[key].textContent = message || '';
      return !message;
    }

    function validateName() {
      var value = inputs.name.value.trim();
      if (!value) return setError('name', 'Please enter your name.');
      if (value.length < 2) return setError('name', 'Your name must contain at least 2 characters.');
      return setError('name', '');
    }

    function validateEmail() {
      var value = inputs.email.value.trim();
      var emailPattern = /^[^\s@]+@[^\s@]+\.[A-Za-z]{2,}$/;
      if (!value) return setError('email', 'Please enter your email address.');
      if (!emailPattern.test(value)) return setError('email', 'Enter a valid email such as name@example.com.');
      return setError('email', '');
    }

    function validatePhone() {
      var value = inputs.phone.value.trim();
      var allowed = /^\+?[0-9\s().-]+$/;
      var digits = value.replace(/\D/g, '');
      if (!value) return setError('phone', 'Please enter your mobile number.');
      if (!allowed.test(value)) return setError('phone', 'Use only numbers, spaces, +, -, or parentheses.');
      if (digits.length < 8 || digits.length > 15) return setError('phone', 'Enter a valid mobile number with 8 to 15 digits.');
      return setError('phone', '');
    }

    function validateMessage() {
      var value = inputs.message.value.trim();
      if (!value) return setError('message', 'Please write your message.');
      if (value.length < 10) return setError('message', 'Your message must contain at least 10 characters.');
      return setError('message', '');
    }

    var validators = {
      name: validateName,
      email: validateEmail,
      phone: validatePhone,
      message: validateMessage
    };

    Object.keys(inputs).forEach(function (key) {
      var input = inputs[key];
      if (!input) return;
      input.addEventListener('blur', validators[key]);
      input.addEventListener('input', function () {
        var wrap = fieldWrap(input);
        if (wrap && wrap.classList.contains('is-invalid')) validators[key]();
        if (status) { status.textContent = ''; status.className = 'form-status'; }
      });
    });

    function validateAll() {
      var ok = true, firstInvalid = null;
      Object.keys(validators).forEach(function (key) {
        if (!validators[key]()) {
          ok = false;
          if (!firstInvalid) firstInvalid = inputs[key];
        }
      });
      if (firstInvalid) firstInvalid.focus();
      return ok;
    }

    function setSending(sending) {
      btn.disabled = sending;
      btn.classList.toggle('is-sending', sending);
      var label = $('.send-label', btn);
      if (label) label.textContent = sending ? 'Sending...' : 'Send message';
    }

    form.addEventListener('submit', function (e) {
      e.preventDefault();
      if (!validateAll()) {
        if (status) {
          status.textContent = 'Please correct the highlighted fields.';
          status.className = 'form-status error';
        }
        toast('Please check the form');
        return;
      }

      if (form.querySelector('[name="_honey"]').value) return;

      setSending(true);
      if (status) {
        status.textContent = 'Sending your message securely...';
        status.className = 'form-status';
      }

      var data = new FormData(form);
      data.set('_subject', 'Portfolio enquiry from ' + inputs.name.value.trim());
      data.set('_template', 'table');
      data.set('_captcha', 'false');

      fetch('https://formsubmit.co/ajax/' + CONFIG.email, {
        method: 'POST',
        body: data,
        headers: { 'Accept': 'application/json' }
      })
        .then(function (response) {
          return response.json().catch(function () { return {}; }).then(function (payload) {
            if (!response.ok) throw new Error(payload.message || 'Unable to send message');
            return payload;
          });
        })
        .then(function () {
          form.reset();
          Object.keys(inputs).forEach(function (key) {
            var wrap = fieldWrap(inputs[key]);
            if (wrap) wrap.classList.remove('is-valid', 'is-invalid');
            inputs[key].setAttribute('aria-invalid', 'false');
            if (errors[key]) errors[key].textContent = '';
          });
          if (status) {
            status.textContent = 'Message sent successfully. Thank you — I will reply soon.';
            status.className = 'form-status success';
          }
          toast('Message sent successfully');
        })
        .catch(function () {
          if (status) {
            status.textContent = 'The message could not be sent right now. Check your connection and try again.';
            status.className = 'form-status error';
          }
          toast('Message not sent — please try again');
        })
        .then(function () { setSending(false); });
    });
  })();


  /* ===========================================================
     12. POINTER POLISH — spotlights, 3D tilt, magnetic buttons
     =========================================================== */
  (function polish() {
    if (REDUCED || TOUCH) return;

    /* cards and buttons read --mx/--my for their inner spotlight */
    $$('.btn, .sk, .cert, .note, .card, .form, .lrn').forEach(function (el) {
      el.addEventListener('pointermove', function (e) {
        var r = el.getBoundingClientRect();
        el.style.setProperty('--mx', ((e.clientX - r.left) / r.width * 100).toFixed(1) + '%');
        el.style.setProperty('--my', ((e.clientY - r.top) / r.height * 100).toFixed(1) + '%');
      }, { passive: true });
    });

    /* skill cards tilt in 3D toward the cursor */
    $$('[data-tilt]').forEach(function (el) {
      el.addEventListener('pointermove', function (e) {
        var r = el.getBoundingClientRect();
        var x = (e.clientX - r.left) / r.width - 0.5;
        var yy = (e.clientY - r.top) / r.height - 0.5;
        el.style.transform = 'translateY(-7px) rotateX(' + (-yy * 4.4).toFixed(2) +
          'deg) rotateY(' + (x * 4.4).toFixed(2) + 'deg)';
      }, { passive: true });
      el.addEventListener('pointerleave', function () { el.style.transform = ''; });
    });

    /* buttons lean toward the cursor, then spring back */
    $$('.btn').forEach(function (el) {
      el.addEventListener('pointermove', function (e) {
        var r = el.getBoundingClientRect();
        var x = (e.clientX - r.left - r.width / 2) / r.width;
        var yy = (e.clientY - r.top - r.height / 2) / r.height;
        el.style.transform = 'translate(' + (x * 7).toFixed(1) + 'px,' + (yy * 4 - 3).toFixed(1) + 'px)';
      }, { passive: true });
      el.addEventListener('pointerleave', function () { el.style.transform = ''; });
    });

    /* the portrait leans with the pointer across the whole hero */
    var hv = $('#heroVisual'), pt = $('.portrait', hv || document);
    if (hv && pt) {
      hv.addEventListener('pointermove', function (e) {
        var r = hv.getBoundingClientRect();
        var x = (e.clientX - r.left) / r.width - 0.5;
        pt.style.setProperty('--tiltz', (x * 3).toFixed(2) + 'deg');
      }, { passive: true });
      hv.addEventListener('pointerleave', function () { pt.style.setProperty('--tiltz', '0deg'); });
    }
  })();


  /* ===========================================================
     13. SMALL THINGS
     =========================================================== */
  $('#yr').textContent = new Date().getFullYear();

  var hireBtn = $('#navHire');
  function hireVis() { hireBtn.style.display = window.innerWidth > 1040 ? 'inline-flex' : 'none'; }
  hireVis();
  window.addEventListener('resize', hireVis, { passive: true });

  /* if the photo is missing, show the PR monogram instead of a broken image */
  var shot = $('#shot');
  if (shot) {
    shot.addEventListener('error', function () {
      shot.style.display = 'none';
      var fb = $('.portrait .fb');
      if (fb) fb.style.display = 'grid';
    });
  }
})();
