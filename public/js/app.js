(function () {
  'use strict';
  var S = window.SITE;
  var $ = function (s, el) { return (el || document).querySelector(s); };
  var $$ = function (s, el) { return Array.prototype.slice.call((el || document).querySelectorAll(s)); };
  var reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  var catById = {};
  S.cats.forEach(function (c) { catById[c.id] = c; });
  if (catById['freepik']) catById['magnific'] = Object.assign({}, catById['freepik'], { id: 'freepik', label: 'Magnific (Freepik)', path: '/magnific' });
  if (catById['all']) catById['designs'] = Object.assign({}, catById['all'], { id: 'all', label: 'All Designs', path: '/designs' });

  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
  function fmtDate(d) {
    try { return new Date(d + 'T00:00:00').toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' }); }
    catch (e) { return d; }
  }
  function getJSON(url) {
    return fetch(url).then(function (r) { if (!r.ok) throw new Error(r.status + ' ' + url); return r.json(); });
  }
  function toast(msg) {
    var t = $('#toast'); if (!t) return;
    t.textContent = msg; t.classList.add('show');
    clearTimeout(toast._t); toast._t = setTimeout(function () { t.classList.remove('show'); }, 1800);
  }
  function copyText(text) {
    if (navigator.clipboard && window.isSecureContext) {
      return navigator.clipboard.writeText(text).then(function () { toast('Prompt copied'); });
    }
    var ta = document.createElement('textarea'); ta.value = text; ta.style.position = 'fixed'; ta.style.opacity = '0';
    document.body.appendChild(ta); ta.select();
    try { document.execCommand('copy'); toast('Prompt copied'); } catch (e) { toast('Copy failed'); }
    document.body.removeChild(ta);
  }
  function downloadText(name, text) {
    var a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([text], { type: 'text/plain' }));
    a.download = name; document.body.appendChild(a); a.click();
    setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 500);
  }

  /* ---------- route helpers (/cat  or  /cat/id) ---------- */
  function route() {
    var p = new URLSearchParams(location.search);
    var seg = location.pathname.replace(/\/+$/, '').split('/').filter(Boolean);
    var first = (seg[0] || '').toLowerCase().replace(/\.html$/, '');
    if (first === 'designs') first = 'all';
    if (first === 'magnific') first = 'freepik';

    var docCat = document.body.dataset.cat;
    var cat = p.get('c') || (catById[first] ? first : '') || docCat || '';
    if (cat === 'designs') cat = 'all';
    if (cat === 'magnific') cat = 'freepik';

    var id = p.get('id') || (seg[1] || '');
    return { cat: cat, id: decodeURIComponent(id) };
  }
  function itemUrl(it) { return '/' + it.cat + '/' + encodeURIComponent(it.id); }

  /* ---------- header / footer ---------- */
  function renderPromoBanner() {
    var el = $('#promo-banner');
    if (!el) return;
    var dismissed = false;
    try { dismissed = localStorage.getItem('promo-1dollar-dismissed') === '1'; } catch (e) {}
    if (dismissed) { el.hidden = true; return; }
    el.innerHTML = '🎉 Limited time offer: every design on this site is just <b>$1</b> — ' +
      '<a href="/designs">browse &amp; buy now</a>' +
      '<button class="promo-close" id="promo-close" aria-label="Dismiss">&times;</button>';
    el.hidden = false;
    var closeBtn = $('#promo-close');
    if (closeBtn) {
      closeBtn.addEventListener('click', function () {
        el.hidden = true;
        try { localStorage.setItem('promo-1dollar-dismissed', '1'); } catch (e) {}
      });
    }
  }

  function renderChrome() {
    renderPromoBanner();
    var cur = route().cat, page = document.body.dataset.page;
    var stock = [
      { id: 'freepik', label: 'Magnific (Freepik)', path: '/magnific' },
      { id: 'adobe-stock', label: 'Adobe Stock', path: '/adobe-stock' },
      { id: 'shutterstock', label: 'Shutterstock', path: '/shutterstock' }
    ];
    function a(href, id, label) {
      return '<a href="' + href + '"' + (cur === id ? ' class="on"' : '') + '>' + esc(label) + '</a>';
    }
    var isStockCur = stock.some(function(s) { return cur === s.id; });
    var dd = '<div class="dd"><button class="dd-btn' + (isStockCur ? ' on' : '') + '" aria-haspopup="true">Stock Files ▾</button><div class="dd-menu">' +
      stock.map(function (s) { return a(s.path, s.id, s.label); }).join('') + '</div></div>';
    var nav = '<a href="/"' + (page === 'home' ? ' class="on"' : '') + '>Home</a>' +
      a('/designs', 'all', 'All Designs') +
      a('/illustrations', 'illustrations', 'Illustrations') +
      dd +
      a('/pinterest', 'pinterest', 'Pinterest') +
      a('/clients', 'clients', 'Clients') +
      a('/premium', 'premium', 'Premium');
    $('#site-header').innerHTML =
      '<div class="wrap"><a class="logo" href="/" aria-label="Home">AD<b>DESIGN</b></a>' +
      '<nav class="nav" id="nav">' + nav + '</nav>' +
      '<a class="head-cta" href="' + esc(S.linktree) + '" target="_blank" rel="noopener">Hire me</a>' +
      '<button class="burger" id="burger" aria-label="Menu" aria-expanded="false"><i></i></button></div>';
    $('#burger').addEventListener('click', function () {
      var open = document.body.classList.toggle('menu-open');
      this.setAttribute('aria-expanded', open);
    });
    $$('#nav a').forEach(function (l) { l.addEventListener('click', function () { document.body.classList.remove('menu-open'); }); });

    var footerCats = [
      { id: 'all', label: 'All Designs', path: '/designs' },
      { id: 'illustrations', label: 'Illustrations', path: '/illustrations' },
      { id: 'freepik', label: 'Magnific', path: '/magnific' },
      { id: 'adobe-stock', label: 'Adobe Stock', path: '/adobe-stock' },
      { id: 'shutterstock', label: 'Shutterstock', path: '/shutterstock' },
      { id: 'pinterest', label: 'Pinterest', path: '/pinterest' }
    ];
    $('#site-footer').innerHTML = '<div class="wrap"><span>© ' + new Date().getFullYear() + ' ' + esc(S.name) + '. All rights reserved.</span>' +
      '<nav>' + footerCats.map(function (c) { return '<a href="' + c.path + '">' + esc(c.label) + '</a>'; }).join('') +
      '<a href="' + esc(S.linktree) + '" target="_blank" rel="noopener">Linktree ↗</a></nav></div>';
  }

  /* ---------- reveal + counters ---------- */
  var io = ('IntersectionObserver' in window) ? new IntersectionObserver(function (es) {
    es.forEach(function (e) {
      if (e.isIntersecting) {
        e.target.classList.add('in');
        if (e.target.classList.contains('cat-cards-grid') || e.target.id === 'categories') {
          $$('.cat-card', e.target).forEach(function (c) { c.classList.add('in'); });
        }
        io.unobserve(e.target);
      }
    });
  }, { rootMargin: '150px 0px 50px 0px', threshold: 0.01 }) : null;
  function observe() {
    $$('.reveal:not(.in)').forEach(function (el) { io ? io.observe(el) : el.classList.add('in'); });
  }
  function counters() {
    $$('[data-count]').forEach(function (el) {
      var end = +el.dataset.count, suf = el.dataset.suffix || '';
      if (reduce) { el.textContent = end + suf; return; }
      var t0 = performance.now(), dur = 1400;
      (function tick(t) {
        var k = Math.min(1, (t - t0) / dur), e = 1 - Math.pow(1 - k, 3);
        el.textContent = Math.round(end * e) + suf;
        if (k < 1) requestAnimationFrame(tick);
      })(t0);
    });
  }

  /* ---------- cards ---------- */
  function card(it) {
    var c = it.cover;
    return '<a class="card reveal" href="' + itemUrl(it) + '">' +
      '<div class="thumb"><img src="' + esc(c.src) + '" width="' + c.w + '" height="' + c.h + '" loading="lazy" decoding="async" alt="' + esc(it.title) + '">' +
      '<span class="pill">' + esc(it.catName) + '</span>' +
      (it.price ? '<span class="price">' + esc(it.price) + '</span>' : '') + '</div>' +
      '<div class="cmeta"><h3>' + esc(it.title) + '</h3><span>' + fmtDate(it.date) +
      (it.imageCount > 1 ? ' · ' + it.imageCount + ' images' : '') + '</span></div></a>';
  }
  function showError(el, msg) {
    el.innerHTML = '<div class="err">' + msg + '</div>';
  }
  var LOCAL_HINT = 'Data load nahi hua. Agar tum file seedha double-click se khol rahe ho to ye kaam nahi karta. Terminal mein <b>npm run dev</b> chalao aur browser mein <b>localhost</b> link kholo.';

  /* ---------- carousel ---------- */
  function carousel(el, images, alt) {
    var i = 0, timer = null, hover = false;
    el.innerHTML =
      '<div class="stage"><img alt="" decoding="async">' +
      (images.length > 1 ? '<button class="nav-b prev" aria-label="Previous image">‹</button><button class="nav-b next" aria-label="Next image">›</button><div class="count"></div>' : '') +
      '</div>' +
      (images.length > 1 ? '<div class="strip">' + images.map(function (im, n) {
        return '<button data-i="' + n + '" aria-label="Image ' + (n + 1) + '"><img src="' + esc(im.t) + '" loading="lazy" alt=""></button>';
      }).join('') + '</div>' : '');
    var img = $('.stage img', el), count = $('.count', el), thumbs = $$('.strip button', el);
    function show(n) {
      i = (n + images.length) % images.length;
      img.classList.add('swap');
      var src = images[i].f, pre = new Image();
      pre.onload = pre.onerror = function () {
        img.src = src; img.alt = alt + ' (' + (i + 1) + ' of ' + images.length + ')';
        requestAnimationFrame(function () { img.classList.remove('swap'); });
        var nx = new Image(); nx.src = images[(i + 1) % images.length].f;
      };
      pre.src = src;
      if (count) count.textContent = (i + 1) + ' / ' + images.length;
      thumbs.forEach(function (b, k) { b.classList.toggle('on', k === i); });
      if (thumbs[i] && thumbs[i].scrollIntoView) {
        var s = $('.strip', el); if (s) s.scrollTo({ left: thumbs[i].offsetLeft - 60, behavior: reduce ? 'auto' : 'smooth' });
      }
    }
    function play() {
      stop(); if (reduce || images.length < 2) return;
      timer = setInterval(function () { if (!hover && !document.hidden) show(i + 1); }, 4500);
    }
    function stop() { if (timer) clearInterval(timer); timer = null; }
    $$('.nav-b', el).forEach(function (b) {
      b.addEventListener('click', function () { show(i + (b.classList.contains('next') ? 1 : -1)); play(); });
    });
    thumbs.forEach(function (b) { b.addEventListener('click', function () { show(+b.dataset.i); play(); }); });
    el.addEventListener('mouseenter', function () { hover = true; });
    el.addEventListener('mouseleave', function () { hover = false; });
    el.addEventListener('keydown', function (e) {
      if (e.key === 'ArrowRight') { show(i + 1); play(); } else if (e.key === 'ArrowLeft') { show(i - 1); play(); }
    });
    var sx = null, stage = $('.stage', el);
    stage.addEventListener('pointerdown', function (e) { sx = e.clientX; });
    stage.addEventListener('pointerup', function (e) {
      if (sx == null) return; var dx = e.clientX - sx; sx = null;
      if (Math.abs(dx) > 40) { show(i + (dx < 0 ? 1 : -1)); play(); }
    });
    img.src = images[0].f; img.alt = alt; show(0); play();
  }

  /* ---------- prompt box ---------- */
  function promptBox(it) {
    if (!it.prompt) return '';
    return '<div class="pbox"><div class="pbox-h"><b>MASTER PROMPT</b><div>' +
      '<button class="btn red sm" data-act="copy">Copy prompt</button>' +
      '<button class="btn ghost sm" data-act="txt">Download .txt</button></div></div>' +
      '<pre>' + esc(it.prompt) + '</pre></div>';
  }
  function bindPrompt(root, it) {
    var c = $('[data-act="copy"]', root), t = $('[data-act="txt"]', root);
    if (c) c.addEventListener('click', function () { copyText(it.prompt); });
    if (t) t.addEventListener('click', function () { downloadText(it.id + '-prompt.txt', it.prompt); });
  }

  /* ---------- YouTube (lite: iframe sirf click par load hota hai) ---------- */
  function ytId(u) {
    var m = String(u || '').match(/(?:youtu\.be\/|v=|shorts\/|embed\/)([A-Za-z0-9_-]{11})/);
    return m ? m[1] : '';
  }
  function ytBlock(url) {
    if (!url) return '';
    var id = ytId(url);
    if (!id) return '<div class="actions"><a class="btn ghost" href="' + esc(url) + '" target="_blank" rel="noopener">Watch tutorial ↗</a></div>';
    return '<div class="yt" data-yt="' + id + '"><img src="https://i.ytimg.com/vi/' + id + '/hqdefault.jpg" loading="lazy" alt="Tutorial video thumbnail">' +
      '<button aria-label="Play tutorial video"><span class="play"></span></button><span class="yt-label">Watch the tutorial</span></div>';
  }
  function bindYT(root) {
    $$('.yt', root).forEach(function (box) {
      $('button', box).addEventListener('click', function () {
        box.innerHTML = '<iframe src="https://www.youtube-nocookie.com/embed/' + box.dataset.yt + '?autoplay=1&rel=0" title="Tutorial video" allow="autoplay; encrypted-media; picture-in-picture; fullscreen" allowfullscreen></iframe>';
      });
    });
  }

  /* ===================== HERO CINEMATIC TIMELINE ===================== */
  var heroTimers = [];
  function clearHeroTimers() {
    heroTimers.forEach(function (t) { clearTimeout(t); });
    heroTimers = [];
  }
  function heroTimeout(fn, ms) {
    var t = setTimeout(fn, ms);
    heroTimers.push(t);
    return t;
  }

  function startHeroTimeline() {
    clearHeroTimers();
    var hero = $('#hero-section');
    if (!hero) return;

    if (reduce) {
      hero.classList.add('anim-active', 'anim-person', 'anim-shimmer');
      $$('.port-char', hero).forEach(function (c) { c.classList.remove('drawing'); c.classList.add('drawn'); });
      $$('.name-line .char', hero).forEach(function (c) { c.classList.add('in'); });
      var elList = ['hero-tag', 'hero-avail', 'hero-hello', 'hero-role', 'hero-desc', 'hero-cta', 'hero-badge', 'stat-row-1', 'stat-row-2', 'stat-row-3'];
      elList.forEach(function (id) {
        var el = $('#' + id); if (el) { el.style.opacity = '1'; el.style.transform = 'none'; }
      });
      var d1 = $('#stat-div-1'), d2 = $('#stat-div-2');
      if (d1) d1.style.transform = 'scaleX(1)';
      if (d2) d2.style.transform = 'scaleX(1)';
      return;
    }

    // Reset initial state
    hero.classList.remove('anim-active', 'anim-person', 'anim-shimmer');
    $$('.port-char', hero).forEach(function (c) { c.classList.remove('drawing', 'drawn'); });
    $$('.name-line .char', hero).forEach(function (c) { c.classList.remove('in'); });

    function resetEl(id, opacity, transform) {
      var el = $('#' + id);
      if (el) { el.style.opacity = opacity; el.style.transform = transform; }
    }
    resetEl('hero-tag', '0', 'translateY(-16px)');
    resetEl('hero-avail', '0', 'translateY(-16px)');
    resetEl('hero-hello', '0', 'rotate(-1.5deg) translateX(-15px)');
    resetEl('hero-role', '0', 'translateY(18px)');
    resetEl('hero-desc', '0', 'translateY(18px)');
    resetEl('hero-cta', '0', 'translateY(18px)');
    resetEl('hero-badge', '0', 'scale(0.85)');
    resetEl('stat-row-1', '0', 'translateY(16px)');
    resetEl('stat-row-2', '0', 'translateY(16px)');
    resetEl('stat-row-3', '0', 'translateY(16px)');
    var div1 = $('#stat-div-1'), div2 = $('#stat-div-2');
    if (div1) div1.style.transform = 'scaleX(0)';
    if (div2) div2.style.transform = 'scaleX(0)';

    // Reset stat numbers
    $$('.stat-num', hero).forEach(function (el) {
      el.textContent = '0' + (el.dataset.suffix || '');
    });

    // Phase 1: Ambient Glow
    hero.classList.add('anim-active');

    // Phase 1b: Background Text Letters Laser Outline Draw
    var chars = $$('.port-char', hero);
    var letterDuration = 310;
    chars.forEach(function (c, i) {
      var startTime = i * letterDuration;
      heroTimeout(function () {
        c.classList.add('drawing');
      }, startTime);
      heroTimeout(function () {
        c.classList.remove('drawing');
        c.classList.add('drawn');
      }, startTime + letterDuration);
    });

    var totalDrawTime = chars.length * letterDuration;

    // Shimmer sweep flare across background word
    heroTimeout(function () {
      hero.classList.add('anim-shimmer');
    }, totalDrawTime);

    // Phase 2: Cutout Subject (Adil) slides up with Clip 1 intro animation
    var heroVid = $('#hero-intro-video');
    if (heroVid) {
      if (reduce) {
        heroVid.classList.add('is-hidden');
      } else {
        var markHeroVidReady = function () { heroVid.classList.add('is-ready'); };
        if (heroVid.readyState >= 2) markHeroVidReady();
        else heroVid.addEventListener('loadeddata', markHeroVidReady, { once: true });
        try { heroVid.pause(); heroVid.currentTime = 0; } catch (e) {}
      }
    }
    heroTimeout(function () {
      hero.classList.add('anim-person');
      if (heroVid && !reduce) {
        try {
          heroVid.currentTime = 0;
          var p = heroVid.play();
          if (p && p.catch) p.catch(function () {});
        } catch (e) {}
      }
    }, totalDrawTime + 100);

    // Phase 3: "Hello, I'm" cursive handwriting
    heroTimeout(function () {
      var h = $('#hero-hello');
      if (h) { h.style.opacity = '1'; h.style.transform = 'rotate(-1.5deg) translateX(0)'; }
    }, totalDrawTime + 900);

    // Phase 4: Kinetic Name Typing
    var nameChars = $$('.name-line .char', hero);
    nameChars.forEach(function (ch, i) {
      heroTimeout(function () {
        ch.classList.add('in');
      }, totalDrawTime + 1350 + (i * 85));
    });

    // Red Role title
    heroTimeout(function () {
      var r = $('#hero-role');
      if (r) { r.style.opacity = '1'; r.style.transform = 'translateY(0)'; }
    }, totalDrawTime + 2500);

    // Phase 5: Top Bar Tags & Freelance status
    heroTimeout(function () {
      var ht = $('#hero-tag'), ha = $('#hero-avail');
      if (ht) { ht.style.opacity = '1'; ht.style.transform = 'translateY(0)'; }
      if (ha) { ha.style.opacity = '1'; ha.style.transform = 'translateY(0)'; }
    }, totalDrawTime + 2650);

    // Bio & CTA Buttons
    heroTimeout(function () {
      var desc = $('#hero-desc'), cta = $('#hero-cta');
      if (desc) { desc.style.opacity = '1'; desc.style.transform = 'translateY(0)'; }
      if (cta) { cta.style.opacity = '1'; cta.style.transform = 'translateY(0)'; }
    }, totalDrawTime + 2950);

    // Phase 6: Circular Idea Badge
    heroTimeout(function () {
      var badge = $('#hero-badge');
      if (badge) { badge.style.opacity = '1'; badge.style.transform = 'scale(1)'; }
    }, totalDrawTime + 3400);

    // Phase 7: Stats Dividers & Dynamic Counter Counting
    heroTimeout(function () {
      var s1 = $('#stat-row-1'), s2 = $('#stat-row-2'), s3 = $('#stat-row-3');
      var d1 = $('#stat-div-1'), d2 = $('#stat-div-2');
      if (d1) d1.style.transform = 'scaleX(1)';
      if (d2) d2.style.transform = 'scaleX(1)';
      if (s1) { s1.style.opacity = '1'; s1.style.transform = 'translateY(0)'; }
      if (s2) { s2.style.opacity = '1'; s2.style.transform = 'translateY(0)'; }
      if (s3) { s3.style.opacity = '1'; s3.style.transform = 'translateY(0)'; }

      animateHeroStats();
    }, totalDrawTime + 4100);
  }

  function animateHeroStats() {
    var hero = $('#hero-section');
    if (!hero) return;
    var statEls = $$('.stat-num', hero);
    statEls.forEach(function (el) {
      var target = parseInt(el.dataset.target, 10);
      var suffix = el.dataset.suffix || '';
      var format = el.dataset.format;
      var duration = 1600;
      var startTime = performance.now();

      (function tick(now) {
        var elapsed = now - startTime;
        var progress = Math.min(elapsed / duration, 1);
        var eased = 1 - Math.pow(1 - progress, 3);
        var current = Math.floor(eased * target);

        if (progress >= 1 && format) {
          el.textContent = format;
        } else if (format && current >= 900) {
          el.textContent = '1K+';
        } else {
          el.textContent = current + suffix;
        }

        if (progress < 1) requestAnimationFrame(tick);
      })(startTime);
    });
  }

  /* ===================== PAGES ===================== */
  function pageHome() {
    var tagEl = $('[data-tagline]'); if (tagEl && S.tagline) tagEl.textContent = S.tagline;
    var cta = $('#cta-link'); if (cta) cta.href = S.linktree;
    var words = ['Adobe Stock', 'Magnific', 'Shutterstock', 'Pinterest', 'New files daily', 'Illustrations', 'Master prompts'];
    var mq = $('#marquee');
    if (mq) {
      mq.innerHTML = words.concat(words).concat(words).concat(words).map(function (w) { return '<span>' + w + '</span>'; }).join('');
    }
    counters();

    // Start Hero Cinematic Intro Timeline
    startHeroTimeline();
    var replayBtn = $('#btn-replay');
    if (replayBtn) {
      replayBtn.addEventListener('click', function () {
        startHeroTimeline();
      });
    }

    // Sequential Scroll-Animated Studio Story (Clip 2 -> Clip 3 -> Clip 4)
    (function initScrollStory() {
      var storyTrack = $('#story-track');
      if (!storyTrack) return;
      var storyVideos = [$('#story-vid-0'), $('#story-vid-1'), $('#story-vid-2')];
      var storyPanels = $$('.story-panel', storyTrack);
      var storyDots = $$('.story-dot', storyTrack);
      var progressFill = $('#story-progress-fill');
      var targetTimes = [0, 0, 0];
      var currentStep = 0;
      var rafId = null;

      function setChapter(step) {
        currentStep = step;
        storyVideos.forEach(function (v, idx) {
          if (v) v.classList.toggle('is-active', idx === step);
        });
        storyPanels.forEach(function (p, idx) {
          p.classList.toggle('is-active', idx === step);
        });
        storyDots.forEach(function (d, idx) {
          d.classList.toggle('is-active', idx === step);
        });
      }

      function updateStoryScroll() {
        var rect = storyTrack.getBoundingClientRect();
        var scrollable = Math.max(1, storyTrack.offsetHeight - window.innerHeight);
        var scrolled = Math.max(0, Math.min(scrollable, -rect.top));
        var ratio = scrolled / scrollable;

        if (progressFill) progressFill.style.width = (ratio * 100).toFixed(2) + '%';

        // 3 sequential chapters: [0..0.333], [0.333..0.666], [0.666..1.0]
        var seg = 1 / 3;
        var step = Math.min(2, Math.floor(ratio * 3 * 0.999));
        if (step !== currentStep) setChapter(step);

        var localProg = Math.max(0, Math.min(1, (ratio - step * seg) / seg));
        var activeVid = storyVideos[step];
        if (activeVid && activeVid.duration && !isNaN(activeVid.duration)) {
          targetTimes[step] = localProg * Math.max(0.1, activeVid.duration - 0.05);
        }
      }

      function scrubLoop() {
        if (!reduce) {
          var v = storyVideos[currentStep];
          if (v && v.readyState >= 2 && v.duration && !v.seeking) {
            var diff = targetTimes[currentStep] - v.currentTime;
            if (Math.abs(diff) > 0.03) {
              try {
                v.currentTime = v.currentTime + diff * 0.25;
              } catch (e) {}
            }
          }
        }
        rafId = requestAnimationFrame(scrubLoop);
      }

      storyDots.forEach(function (dot, idx) {
        dot.addEventListener('click', function () {
          var rect = storyTrack.getBoundingClientRect();
          var trackTop = window.scrollY + rect.top;
          var scrollable = Math.max(1, storyTrack.offsetHeight - window.innerHeight);
          var targetRatio = (idx + 0.15) / 3;
          window.scrollTo({ top: trackTop + targetRatio * scrollable, behavior: reduce ? 'auto' : 'smooth' });
        });
      });

      window.addEventListener('scroll', updateStoryScroll, { passive: true });
      updateStoryScroll();
      if (!reduce) rafId = requestAnimationFrame(scrubLoop);
    })();

    // 3D Scroll-Driven Stacked Card Deck (Reference Video Style)
    var track = $('#deck-scroll-track');
    var deckCards = $$('.deck-card');
    var deckDots = $$('.deck-dot');
    var deckEyebrow = $('#deck-eyebrow');
    var deckTitle = $('#deck-title');
    var deckDesc = $('#deck-desc');
    var deckHeader = $('#deck-active-header');
    var deckCta = $('#deck-cta');
    var btnPrev = $('#deck-prev');
    var btnNext = $('#deck-next');

    if (track && deckCards.length) {
      var activeIndex = 0;
      var totalCards = deckCards.length;

      function applyDeckState(idx, animateHeader) {
        idx = Math.max(0, Math.min(totalCards - 1, idx));
        var changed = (idx !== activeIndex);
        activeIndex = idx;

        deckCards.forEach(function (c, i) {
          var rel = i - activeIndex;
          c.classList.toggle('is-active', rel === 0);
          c.classList.toggle('is-past', rel < 0);
          if (rel >= 0) {
            c.style.setProperty('--rel', rel);
            c.style.zIndex = 20 - rel;
            c.style.opacity = rel === 0 ? 1 : Math.max(0.28, 1 - rel * 0.13);
            c.style.filter = rel === 0 ? 'none' : 'brightness(' + Math.max(0.5, 1 - rel * 0.09) + ')';
          }
        });

        deckDots.forEach(function (d, i) {
          d.classList.toggle('is-active', i === activeIndex);
        });

        if (btnPrev) btnPrev.disabled = (activeIndex === 0);
        if (btnNext) btnNext.disabled = (activeIndex === totalCards - 1);

        var curCard = deckCards[activeIndex];
        if (curCard && (changed || animateHeader === false)) {
          if (changed && deckHeader && !reduce) {
            deckHeader.classList.add('is-switching');
            setTimeout(function () {
              if (deckEyebrow) deckEyebrow.textContent = curCard.dataset.eyebrow || '';
              if (deckTitle) deckTitle.textContent = curCard.dataset.title || '';
              if (deckDesc) deckDesc.textContent = curCard.dataset.desc || '';
              if (deckCta) {
                deckCta.href = curCard.getAttribute('href');
                deckCta.innerHTML = esc(curCard.dataset.cta || 'Explore') + ' &rarr;';
              }
              deckHeader.classList.remove('is-switching');
            }, 130);
          } else {
            if (deckEyebrow) deckEyebrow.textContent = curCard.dataset.eyebrow || '';
            if (deckTitle) deckTitle.textContent = curCard.dataset.title || '';
            if (deckDesc) deckDesc.textContent = curCard.dataset.desc || '';
            if (deckCta) {
              deckCta.href = curCard.getAttribute('href');
              deckCta.innerHTML = esc(curCard.dataset.cta || 'Explore') + ' &rarr;';
            }
          }
        }
      }

      function scrollToCardIndex(targetIdx) {
        targetIdx = Math.max(0, Math.min(totalCards - 1, targetIdx));
        var rect = track.getBoundingClientRect();
        var trackTop = window.scrollY + rect.top;
        var scrollable = Math.max(1, track.offsetHeight - window.innerHeight);
        var targetRatio = totalCards > 1 ? (targetIdx / (totalCards - 1)) : 0;
        var targetY = trackTop + targetRatio * scrollable;
        window.scrollTo({ top: targetY, behavior: reduce ? 'auto' : 'smooth' });
        applyDeckState(targetIdx);
      }

      var scrollTicking = false;
      function onScrollDeck() {
        if (scrollTicking) return;
        scrollTicking = true;
        requestAnimationFrame(function () {
          scrollTicking = false;
          var rect = track.getBoundingClientRect();
          var scrollable = Math.max(1, track.offsetHeight - window.innerHeight);
          var scrolled = Math.max(0, Math.min(scrollable, -rect.top));
          var ratio = scrolled / scrollable;
          var idx = Math.min(totalCards - 1, Math.floor(ratio * totalCards * 0.999));
          if (idx !== activeIndex) applyDeckState(idx, true);
        });
      }

      window.addEventListener('scroll', onScrollDeck, { passive: true });
      applyDeckState(0, false);

      // Click on stacked cards: bring to front if behind, navigate if already active
      deckCards.forEach(function (cardEl, i) {
        cardEl.addEventListener('click', function (e) {
          if (i !== activeIndex) {
            e.preventDefault();
            scrollToCardIndex(i);
          }
        });
      });

      deckDots.forEach(function (dot, i) {
        dot.addEventListener('click', function () {
          scrollToCardIndex(i);
        });
      });

      if (btnPrev) btnPrev.addEventListener('click', function () { scrollToCardIndex(activeIndex - 1); });
      if (btnNext) btnNext.addEventListener('click', function () { scrollToCardIndex(activeIndex + 1); });
    }

    // Dynamic count update from meta if available
    getJSON('/data/meta.json').then(function (m) {
      if (m && m.counts) {
        var map = {
          all: m.total ? (m.total + ' Sets') : 'All Works',
          illustrations: m.counts.illustrations ? (m.counts.illustrations + ' Sets') : 'Master Prompts',
          freepik: m.counts.freepik ? (m.counts.freepik + ' Packs') : 'Vector Packs',
          'adobe-stock': m.counts['adobe-stock'] ? (m.counts['adobe-stock'] + ' Sets') : '3D Assets',
          shutterstock: m.counts.shutterstock ? (m.counts.shutterstock + ' Sets') : 'Stock Media',
          pinterest: m.counts.pinterest ? (m.counts.pinterest + ' Pins') : 'Pins & Ideas'
        };
        deckCards.forEach(function (c) {
          var catKey = c.dataset.cat;
          var tag = $('[data-count-tag]', c);
          if (tag && map[catKey]) tag.textContent = map[catKey];
        });
      }
    }).catch(function () {});

    /* Prompt lab: latest illustration set */
    getJSON('/data/illustrations.json').then(function (list) {
      if (!list.length) return;
      return getJSON('/data/items/illustrations/' + list[0].id + '.json').then(function (it) {
        $('#prompts').hidden = false;
        carousel($('#lab-car'), it.images, it.title);
        var info = $('#lab-info');
        info.innerHTML = '<h3 class="h3">' + esc(it.title) + '</h3><p class="d">' + fmtDate(it.date) + (it.desc ? ' · ' + esc(it.desc) : '') + '</p>' +
          '<ol class="how"><li>Watch the tutorial or browse the images</li><li>Copy the master prompt</li><li>Paste it in your AI tool and make your own</li></ol>' +
          promptBox(it) +
          '<div class="actions"><a class="btn ghost" href="' + itemUrl(it) + '">Open full set →</a><a class="btn ghost" href="/illustrations">All illustrations</a></div>';
        bindPrompt(info, it); observe();
      });
    }).catch(function () { });

    /* Premium teaser */
    getJSON('/data/premium.json').then(function (list) {
      if (!list.length) return;
      $('#premium-teaser').hidden = false;
      $('#premium-cards').innerHTML = list.slice(0, 4).map(card).join(''); observe();
    }).catch(function () { });
  }

  function pageGallery() {
    var cat = route().cat, meta = catById[cat];
    var grid = $('#g-cards');
    if (!meta) { $('#g-title').textContent = 'Not found'; showError(grid, 'Ye category maujood nahi.'); return; }
    document.title = meta.label + ' | ' + S.name;
    var isAll = (cat === 'all' || cat === 'designs');
    $('#g-eyebrow').textContent = isAll ? 'Design Portfolio' : 'Gallery';
    $('#g-title').textContent = meta.label;
    $('#g-blurb').textContent = meta.blurb;
    var prof = S.profiles && S.profiles[cat], pb = $('#g-profile');
    if (prof) { pb.href = prof; pb.hidden = false; }

    // Render interactive category pill switcher
    var pillsEl = $('#g-pills');
    if (pillsEl) {
      var visibleCats = [
        { id: 'all', label: 'All Designs', path: '/designs' },
        { id: 'illustrations', label: 'Illustrations', path: '/illustrations' },
        { id: 'freepik', label: 'Magnific (Freepik)', path: '/magnific' },
        { id: 'adobe-stock', label: 'Adobe Stock', path: '/adobe-stock' },
        { id: 'shutterstock', label: 'Shutterstock', path: '/shutterstock' },
        { id: 'pinterest', label: 'Pinterest', path: '/pinterest' }
      ];
      pillsEl.innerHTML = visibleCats.map(function (c) {
        var isCurrent = (cat === c.id);
        return '<a class="cat-pill' + (isCurrent ? ' on' : '') + '" href="' + c.path + '">' + esc(c.label) + '</a>';
      }).join('');
    }

    var allImages = [], filtered = [], shown = 0, PAGE = 24, more = $('#g-more');
    var curSubcat = 'all';

    // Ensure sub-category filter container exists right above grid
    var subBar = $('#g-subcats');
    if (!subBar && grid && grid.parentNode) {
      subBar = document.createElement('div');
      subBar.className = 'subcat-bar';
      subBar.id = 'g-subcats';
      grid.parentNode.insertBefore(subBar, grid);
    }

    function imgCard(entry, idx) {
      return '<div class="img-only-card reveal" data-img-idx="' + idx + '" tabindex="0" role="button" aria-label="Preview ' + esc(entry.title) + '">' +
        '<img src="' + esc(entry.t) + '" alt="' + esc(entry.title) + '" loading="lazy" decoding="async">' +
        '<span class="img-only-badge">' + esc(entry.subcat) + '</span>' +
        '</div>';
    }

    function draw(reset) {
      if (reset) { grid.innerHTML = ''; shown = 0; }
      var next = filtered.slice(shown, shown + PAGE);
      if (!filtered.length) {
        grid.innerHTML = '<div class="empty">Nothing here yet. New files coming soon.</div>';
      } else {
        grid.insertAdjacentHTML('beforeend', next.map(function (entry, i) {
          return imgCard(entry, shown + i);
        }).join(''));
      }
      shown += next.length;
      if (more) {
        more.hidden = shown >= filtered.length;
        if (!more.hidden) {
          var remaining = filtered.length - shown;
          more.textContent = 'Load more (' + remaining + ' remaining)';
        }
      }
      observe();
    }

    grid.addEventListener('click', function (e) {
      var cardEl = e.target.closest('.img-only-card');
      if (!cardEl) return;
      var idx = parseInt(cardEl.dataset.imgIdx, 10) || 0;
      var entry = filtered[idx];
      if (entry) location.href = '/' + entry.cat + '/' + encodeURIComponent(entry.itemId);
    });

    function applyFilters() {
      var q = ($('#g-search') ? $('#g-search').value.trim().toLowerCase() : '');
      filtered = allImages.filter(function (entry) {
        var matchSub = (curSubcat === 'all') || (entry.subcat === curSubcat);
        var matchQ = !q || (entry.title + ' ' + entry.subcat + ' ' + entry.catName).toLowerCase().indexOf(q) > -1;
        return matchSub && matchQ;
      });
      draw(true);
    }

    var dataUrl = isAll ? '/data/latest.json' : ('/data/' + (cat === 'magnific' ? 'freepik' : cat) + '.json');
    getJSON(dataUrl).then(function (d) {
      var subcats = {};
      allImages = [];
      d.forEach(function (it) {
        var sub = (it.tag && it.tag.trim()) ? it.tag.trim() : (it.catName || 'Designs');
        subcats[sub] = (subcats[sub] || 0) + (it.images && it.images.length ? it.images.length : (it.cover ? 1 : 0));
        var imgs = (it.images && it.images.length) ? it.images : (it.cover ? [{ t: it.cover.src, f: it.cover.src, w: it.cover.w, h: it.cover.h }] : []);
        imgs.forEach(function (img) {
          allImages.push({
            t: img.t,
            f: img.f || img.t,
            w: img.w,
            h: img.h,
            title: it.title,
            subcat: sub,
            cat: it.cat,
            catName: it.catName,
            itemId: it.id,
            hasPrompt: !!it.hasPrompt
          });
        });
      });

      if (subBar) {
        var keys = Object.keys(subcats);
        if (keys.length > 0) {
          subBar.innerHTML = '<button class="subcat-btn on" data-sub="all" type="button">All (' + allImages.length + ')</button>' +
            keys.map(function (k) {
              return '<button class="subcat-btn" data-sub="' + esc(k) + '" type="button">' + esc(k) + ' (' + subcats[k] + ')</button>';
            }).join('');
          subBar.hidden = false;
          subBar.addEventListener('click', function (e) {
            var btn = e.target.closest('.subcat-btn');
            if (!btn) return;
            curSubcat = btn.dataset.sub;
            $$('.subcat-btn', subBar).forEach(function (b) { b.classList.toggle('on', b === btn); });
            applyFilters();
          });
        } else {
          subBar.hidden = true;
        }
      }

      applyFilters();
    }).catch(function () {
      showError(grid, LOCAL_HINT);
    });

    if (more) {
      more.addEventListener('click', function () { draw(false); });
    }
    var searchInput = $('#g-search');
    if (searchInput) {
      searchInput.addEventListener('input', applyFilters);
    }
  }

  var PLATFORM_LABEL = {
    'freepik': 'Magnific (Freepik)',
    'adobe-stock': 'Adobe Stock',
    'shutterstock': 'Shutterstock',
    'pinterest': 'Pinterest',
    'premium': 'store'
  };

  function pageItem() {
    var r = route(), app = $('#app');
    if (!catById[r.cat] || !r.id) { showError(app, 'Item nahi mila.'); return; }
    getJSON('/data/items/' + r.cat + '/' + encodeURIComponent(r.id) + '.json').then(function (it) {
      document.title = it.title + ' | ' + S.name;
      var isPremium = it.cat === 'premium';
      var tags = '<span class="hot">' + esc(it.catName) + '</span><span>' + fmtDate(it.date) + '</span>' + (it.tag ? '<span>' + esc(it.tag) + '</span>' : '') +
        (it.price ? '<span class="hot">' + esc(it.price) + '</span>' : '');
      var actions = '';
      var isGumroadBuy = /(^|\.)gumroad\.com$|^gum\.co$/i.test((it.buy || '').replace(/^https?:\/\//, '').split('/')[0]);
      if (it.buy) actions += '<a class="btn red' + (isGumroadBuy ? ' gumroad-button' : '') + '" href="' + esc(it.buy) + '" target="_blank" rel="noopener">Buy now' + (it.price ? ' · ' + esc(it.price) : '') + '</a>';
      if (it.download && !isPremium) actions += '<a class="btn red" href="' + esc(it.download) + '" ' + (/^https?:/.test(it.download) ? 'target="_blank" rel="noopener"' : 'download') + '>Download file</a>';
      if (it.link) actions += '<a class="btn ghost" href="' + esc(it.link) + '" target="_blank" rel="noopener">Buy on ' + esc(PLATFORM_LABEL[it.cat] || 'original platform') + ' ↗</a>';

      app.innerHTML =
        '<p class="crumb"><a href="/">Home</a> / <a href="/' + it.cat + '">' + esc(it.catName) + '</a> / ' + esc(it.title) + '</p>' +
        '<div class="item-grid"><div><div id="i-car" class="car" tabindex="0" aria-label="Image slider"></div></div>' +
        '<div><h1>' + esc(it.title) + '</h1><div class="tags">' + tags + '</div>' +
        (it.desc ? '<p class="d">' + esc(it.desc) + '</p>' : '') +
        (actions ? '<div class="actions">' + actions + '</div>' : '') +
        promptBox(it) + ytBlock(it.youtube) + '</div></div>' +
        '<div class="sec-head" style="margin-top:70px"><div><div class="eyebrow">More</div><h2 class="h2">More ' + esc(it.catName) + '</h2></div></div>' +
        '<div class="cards" id="i-more"></div>';
      carousel($('#i-car'), it.images, it.title);
      bindPrompt(app, it); bindYT(app);
      getJSON('/data/' + (it.cat === 'magnific' ? 'freepik' : it.cat) + '.json').then(function (list) {
        var rest = list.filter(function (x) { return x.id !== it.id; }).slice(0, 4);
        var moreEl = $('#i-more');
        if (moreEl) { moreEl.innerHTML = rest.length ? rest.map(card).join('') : '<div class="empty">More coming soon.</div>'; }
        observe();
      }).catch(function () {
        var moreEl = $('#i-more');
        if (moreEl) moreEl.innerHTML = '<div class="empty">More coming soon.</div>';
      });
    }).catch(function () { showError(app, LOCAL_HINT); });
  }

  /* ---------- boot ---------- */
  renderChrome();
  var pg = document.body.dataset.page;
  if (pg === 'home') pageHome(); else if (pg === 'gallery') pageGallery(); else if (pg === 'item') pageItem();
  observe();
})();
