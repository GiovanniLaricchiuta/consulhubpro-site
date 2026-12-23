/* ConsulHub Pro — Creative Transformation 2027 / V3
   Interazioni homepage (base FASE 03): header, mega-menu, rail, reveal,
   contatori, macroaree, slider recensioni, agenda, transizioni.
   L'apertura cinematografica è gestita da v3/film.js. Vanilla JS. */
(function () {
  'use strict';

  var doc = document;
  var root = doc.documentElement;
  var body = doc.body;
  var CFG = window.CHP_SITE || {};
  var reducedQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
  function reduced() { return reducedQuery.matches; }
  function $(sel, ctx) { return (ctx || doc).querySelector(sel); }
  function $$(sel, ctx) { return Array.prototype.slice.call((ctx || doc).querySelectorAll(sel)); }
  function isDesktop() { return window.matchMedia('(min-width: 1180px)').matches; }
  function isPhone() { return window.matchMedia('(max-width: 760px)').matches; }
  var supportsIO = 'IntersectionObserver' in window;

  /* ---------------- Config: asset ---------------- */
  function applyConfig() {
    if (CFG.assets) {
      $$('[data-asset]').forEach(function (img) {
        var key = img.getAttribute('data-asset');
        if (CFG.assets[key] && img.getAttribute('src') !== CFG.assets[key]) img.src = CFG.assets[key];
      });
    }
    if (CFG.links) {
      $$('[data-link]').forEach(function (a) {
        var key = a.getAttribute('data-link');
        if (CFG.links[key]) a.href = CFG.links[key];
      });
    }
  }

  /* ---------------- Apertura cinematografica modulare ---------------- */
  function initOpening() {
    var media = $('#opening-media');
    if (!media) return;
    var cfg = CFG.opening || {};
    if (cfg.posterMobile) {
      var pic = media.querySelector('picture');
      var img = media.querySelector('.opening-poster');
      if (pic && img) {
        var source = pic.querySelector('source');
        if (!source) { source = doc.createElement('source'); source.media = '(max-width: 760px)'; pic.insertBefore(source, img); }
        source.srcset = cfg.posterMobile;
      }
    }
    if (cfg.poster) {
      var posterImg = media.querySelector('.opening-poster');
      if (posterImg) posterImg.src = cfg.poster;
    }
    var vcfg = cfg.video || {};
    var src = (isPhone() && vcfg.mobile) ? vcfg.mobile : (vcfg.desktop || vcfg.mobile);
    if (!src || reduced()) return;
    var v = doc.createElement('video');
    v.muted = cfg.muted !== false;
    v.defaultMuted = v.muted;
    v.loop = cfg.loop !== false;
    v.playsInline = true;
    v.setAttribute('playsinline', '');
    v.setAttribute('muted', '');
    v.setAttribute('aria-hidden', 'true');
    v.tabIndex = -1;
    v.preload = 'auto';
    if (cfg.poster) v.poster = cfg.poster;
    v.src = src;
    v.addEventListener('canplay', function () {
      if (v.videoWidth && cfg.minWidth && v.videoWidth < cfg.minWidth) {
        if (window.console && console.info) console.info('[CHP opening] Video sotto la risoluzione consigliata: ' + v.videoWidth + 'x' + v.videoHeight);
      }
      media.classList.add('is-video-ready');
      var p = v.play();
      if (p && p.catch) p.catch(function () { media.classList.remove('is-video-ready'); });
    }, { once: true });
    v.addEventListener('error', function () { media.classList.remove('is-video-ready'); v.remove(); }, { once: true });
    media.appendChild(v);
  }

  /* ---------------- Header, mega-menu, dropdown ---------------- */
  var header = $('#site-header');
  var menu = $('#mobile-menu');
  var menuToggle = $('#menu-toggle');
  var triggers = $$('.nav-trigger');
  var mega = $('#mega-servizi');
  var hoverTimer = null;
  var lastPointerMove = 0;
  var openedBy = null;
  var lastOpenAt = 0;
  /* L'hover apre i menu solo se il puntatore si sta davvero muovendo:
     così lo scorrimento che porta l'header sotto un cursore fermo non riapre il mega-menu. */
  doc.addEventListener('mousemove', function () { lastPointerMove = Date.now(); }, { passive: true });
  function pointerMoving() { return Date.now() - lastPointerMove < 450; }

  function closeNav() {
    triggers.forEach(function (t) {
      t.setAttribute('aria-expanded', 'false');
      var item = t.closest('.nav-item');
      if (item) item.classList.remove('is-open');
    });
    if (header) header.classList.remove('is-mega', 'is-hidden');
    body.classList.remove('mega-open');
    openedBy = null;
  }
  function openNav(trigger, source) {
    var key = trigger.getAttribute('data-drop');
    closeNav();
    header.classList.remove('is-hidden');
    openedBy = source || 'click';
    lastOpenAt = Date.now();
    trigger.setAttribute('aria-expanded', 'true');
    if (key === 'servizi') {
      header.classList.add('is-mega');
      body.classList.add('mega-open');
    } else {
      var item = trigger.closest('.nav-item');
      if (item) item.classList.add('is-open');
    }
  }
  function initNav() {
    triggers.forEach(function (tr) {
      var item = tr.closest('.nav-item');
      var key = tr.getAttribute('data-drop');
      tr.addEventListener('click', function (e) {
        e.preventDefault();
        var open = tr.getAttribute('aria-expanded') === 'true';
        if (open) {
          /* Se il menu si è appena aperto per hover o focus (stesso gesto del click),
             il click lo tiene aperto invece di chiuderlo subito. */
          if ((openedBy === 'hover' || openedBy === 'focus') && Date.now() - lastOpenAt < 700) { openedBy = 'click'; return; }
          closeNav();
        } else openNav(tr, 'click');
      });
      tr.addEventListener('keydown', function (e) {
        if (e.key === 'ArrowDown') {
          e.preventDefault();
          openNav(tr, 'keyboard');
          var panel = doc.getElementById(tr.getAttribute('aria-controls'));
          var first = panel ? panel.querySelector('a') : null;
          if (first) first.focus();
        }
      });
      if (item && key !== 'servizi') {
        item.addEventListener('mouseenter', function () {
          if (!isDesktop() || !pointerMoving()) return;
          clearTimeout(hoverTimer);
          hoverTimer = setTimeout(function () { openNav(tr, 'hover'); }, 120);
        });
        item.addEventListener('mouseleave', function () {
          if (!isDesktop()) return;
          clearTimeout(hoverTimer);
          hoverTimer = setTimeout(function () {
            if (!item.contains(doc.activeElement)) {
              tr.setAttribute('aria-expanded', 'false');
              item.classList.remove('is-open');
            }
          }, 180);
        });
        item.addEventListener('focusin', function () { if (isDesktop()) openNav(tr, 'focus'); });
        item.addEventListener('focusout', function () {
          setTimeout(function () {
            if (!item.contains(doc.activeElement)) {
              tr.setAttribute('aria-expanded', 'false');
              item.classList.remove('is-open');
            }
          }, 40);
        });
      }
    });
    var megaTrigger = triggers.filter(function (t) { return t.getAttribute('data-drop') === 'servizi'; })[0];
    if (megaTrigger && mega) {
      megaTrigger.addEventListener('mouseenter', function () {
        if (!isDesktop() || !pointerMoving()) return;
        clearTimeout(hoverTimer);
        hoverTimer = setTimeout(function () { openNav(megaTrigger, 'hover'); }, 140);
      });
      megaTrigger.addEventListener('mouseleave', function () {
        if (!isDesktop()) return;
        clearTimeout(hoverTimer);
        hoverTimer = setTimeout(function () { if (!mega.matches(':hover')) closeNav(); }, 240);
      });
      mega.addEventListener('mouseenter', function () { clearTimeout(hoverTimer); });
      mega.addEventListener('mouseleave', function () {
        if (!isDesktop()) return;
        hoverTimer = setTimeout(function () { if (!megaTrigger.matches(':hover')) closeNav(); }, 160);
      });
    }
    if (header) {
      header.addEventListener('focusout', function () {
        setTimeout(function () { if (!header.contains(doc.activeElement)) closeNav(); }, 40);
      });
    }
    doc.addEventListener('click', function (e) {
      if (!header || !e.target.closest) return;
      if (!e.target.closest('.site-header')) closeNav();
    });
  }

  /* ---------------- Mobile menu ---------------- */
  function openMenu() {
    if (!menu) return;
    closeNav();
    if (typeof menu.showModal === 'function') { if (!menu.open) menu.showModal(); } else { menu.setAttribute('open', ''); }
    body.classList.add('menu-open');
    if (menuToggle) menuToggle.setAttribute('aria-expanded', 'true');
  }
  function closeMenu(restoreFocus) {
    if (!menu || !menu.open) return;
    if (typeof menu.close === 'function') menu.close(); else menu.removeAttribute('open');
    body.classList.remove('menu-open');
    if (menuToggle) {
      menuToggle.setAttribute('aria-expanded', 'false');
      if (restoreFocus !== false) menuToggle.focus();
    }
  }
  function initMenu() {
    if (!menu) return;
    if (menuToggle) menuToggle.addEventListener('click', openMenu);
    var closer = $('.mm-close', menu);
    if (closer) closer.addEventListener('click', function () { closeMenu(true); });
    menu.addEventListener('close', function () {
      body.classList.remove('menu-open');
      if (menuToggle) menuToggle.setAttribute('aria-expanded', 'false');
    });
    $$('a[href^="#"]', menu).forEach(function (a) { a.addEventListener('click', function () { closeMenu(false); }); });
  }

  /* ---------------- Privacy dialog ---------------- */
  function initPrivacy() {
    var privacy = $('#privacy-panel');
    if (!privacy) return;
    function openPrivacy() {
      closeNav();
      if (typeof privacy.showModal === 'function') { if (!privacy.open) privacy.showModal(); } else { privacy.setAttribute('open', ''); }
    }
    $$('[data-privacy-open]').forEach(function (b) { b.addEventListener('click', openPrivacy); });
    var closer = $('.close-privacy', privacy);
    if (closer) closer.addEventListener('click', function () { privacy.close(); });
    privacy.addEventListener('click', function (e) { if (e.target === privacy) privacy.close(); });
  }

  /* ---------------- Progress, header states, rail, strip ---------------- */
  var sections = $$('[data-chapter]');
  var railLinks = $$('.rail-link');
  var stripLinks = $$('.strip-link');
  var strip = $('#chapter-strip');
  var progress = $('#progress-bar');
  var toTop = $('#to-top');
  var hero = $('#scena-01');
  var prevY = window.pageYOffset || 0;
  var activeChapter = '01';
  var ticking = false;

  function setActiveChapter(id) {
    activeChapter = id;
    var target = 'scena-' + id;
    railLinks.forEach(function (a) {
      var on = a.getAttribute('data-target') === target;
      a.classList.toggle('is-active', on);
      if (on) a.setAttribute('aria-current', 'true'); else a.removeAttribute('aria-current');
    });
    stripLinks.forEach(function (a) {
      var on = a.getAttribute('data-target') === target;
      a.classList.toggle('is-active', on);
      if (on) a.setAttribute('aria-current', 'true'); else a.removeAttribute('aria-current');
    });
    if (strip && strip.scrollWidth > strip.clientWidth) {
      var el = strip.querySelector('.strip-link.is-active');
      if (el) {
        var left = el.offsetLeft - (strip.clientWidth - el.offsetWidth) / 2;
        try { strip.scrollTo({ left: left, behavior: reduced() ? 'auto' : 'smooth' }); } catch (err) { strip.scrollLeft = left; }
      }
    }
  }
  function updateActiveChapter(y) {
    if (!sections.length) return;
    var line = window.innerHeight * 0.42;
    var current = sections[0];
    for (var i = 0; i < sections.length; i++) {
      if (sections[i].getBoundingClientRect().top <= line) current = sections[i];
    }
    var id = current ? current.getAttribute('data-chapter') : '01';
    if (id && id !== activeChapter) setActiveChapter(id);
  }
  function readScroll() {
    var y = window.pageYOffset || doc.documentElement.scrollTop || 0;
    var vh = window.innerHeight;
    var docH = Math.max(1, root.scrollHeight - vh);
    var p = Math.max(0, Math.min(1, y / docH));
    if (progress) progress.style.transform = 'scaleX(' + p + ')';
    if (header) {
      var navOpen = header.classList.contains('is-mega') || !!$('.nav-item.is-open');
      header.classList.toggle('is-over', y < 40);
      header.classList.toggle('is-solid', y >= 40);
      if (isDesktop() && !navOpen && !(menu && menu.open)) {
        var delta = y - prevY;
        if (y > 280 && delta > 2) header.classList.add('is-hidden');
        else if (delta < -2 || y < 120) header.classList.remove('is-hidden');
      } else if (!navOpen) {
        header.classList.remove('is-hidden');
      }
    }
    var heroH = hero ? hero.offsetHeight : vh;
    var past = y > Math.max(heroH * 0.55, 320);
    body.classList.toggle('is-past-hero', past);
    body.classList.toggle('show-top', y > 820);
    if (isDesktop()) {
      var at = doc.elementFromPoint(8, Math.round(vh * 0.5));
      var inFooter = !!(at && at.closest && at.closest('.site-footer'));
      /* V3: le sezioni sono luminose; resta blu pieno solo la CTA finale. */
      var onDark = !!(at && !inFooter && at.closest && at.closest('.final-cta'));
      body.classList.toggle('on-footer', inFooter);
      body.classList.toggle('on-dark', onDark);
    } else {
      body.classList.remove('on-dark', 'on-footer');
    }
    if (Math.abs(y - prevY) > 1) prevY = y;
    updateActiveChapter(y);
  }
  function onScroll() {
    if (ticking) return;
    ticking = true;
    window.requestAnimationFrame(function () { readScroll(); ticking = false; });
  }
  function initScroll() {
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', function () { onScroll(); if (reviewUpdate) reviewUpdate(); });
    window.addEventListener('load', readScroll);
    if (toTop) toTop.addEventListener('click', function () { window.scrollTo({ top: 0, behavior: reduced() ? 'auto' : 'smooth' }); });
    setActiveChapter('01');
    readScroll();
    setTimeout(readScroll, 250);
  }

  /* ---------------- Reveal ---------------- */
  function initReveals() {
    var els = $$('.reveal, [data-reveal]');
    if (!els.length) return;
    if (reduced() || !supportsIO) { els.forEach(function (el) { el.classList.add('is-in'); }); return; }
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) { en.target.classList.add('is-in'); io.unobserve(en.target); }
      });
    }, { threshold: 0.1, rootMargin: '0px 0px -7% 0px' });
    els.forEach(function (el) { io.observe(el); });
  }

  /* ---------------- Contatori numeri ---------------- */
  function initCounters() {
    var els = $$('[data-count]');
    if (!els.length) return;
    function run(el) {
      var target = parseFloat(el.getAttribute('data-count')) || 0;
      var suffix = el.getAttribute('data-suffix') || '';
      if (reduced()) { el.textContent = target + suffix; return; }
      var start = null; var dur = 1100;
      function step(ts) {
        if (!start) start = ts;
        var p = Math.min(1, (ts - start) / dur);
        var eased = 1 - Math.pow(1 - p, 3);
        el.textContent = Math.round(target * eased) + suffix;
        if (p < 1) requestAnimationFrame(step);
      }
      requestAnimationFrame(step);
    }
    if (!supportsIO || reduced()) return;
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) {
          els.forEach(function (el) { var s = el.getAttribute('data-suffix') || ''; el.textContent = '0' + s; });
          run(en.target); io.unobserve(en.target);
        }
      });
    }, { threshold: 0.4 });
    els.forEach(function (el) { io.observe(el); });
  }

  /* ---------------- Macroaree: tab + filtri ---------------- */
  function initMacro() {
    var tabs = $$('.macro-tab');
    var panels = $$('.macro-panel');
    var filters = $$('.filter');
    var status = $('#macro-status');
    if (!tabs.length) return;
    var active = 0;
    var groupMap = CFG.macroGroups || { grow: [0, 3], work: [2, 4, 5], change: [1] };

    function indexOfTab(btn) { return tabs.indexOf(btn); }
    function activate(i, focus) {
      if (i < 0 || i >= tabs.length || tabs[i].hidden) return;
      active = i;
      tabs.forEach(function (btn, j) {
        var on = j === i;
        btn.classList.toggle('is-active', on);
        btn.setAttribute('aria-selected', on ? 'true' : 'false');
        btn.tabIndex = on ? 0 : -1;
        var panel = doc.getElementById('macro-panel-' + j);
        if (panel) {
          panel.hidden = !on;
          panel.classList.toggle('is-active', on);
          if (on) { panel.classList.remove('is-active'); void panel.offsetWidth; panel.classList.add('is-active'); }
        }
      });
      if (focus) tabs[i].focus();
    }
    tabs.forEach(function (btn, i) {
      btn.addEventListener('click', function () { activate(i); });
      btn.addEventListener('keydown', function (e) {
        var vis = tabs.filter(function (b) { return !b.hidden; });
        var pos = vis.indexOf(btn);
        if (pos < 0) return;
        var next = null;
        if (e.key === 'ArrowRight' || e.key === 'ArrowDown') next = vis[(pos + 1) % vis.length];
        else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') next = vis[(pos - 1 + vis.length) % vis.length];
        else if (e.key === 'Home') next = vis[0];
        else if (e.key === 'End') next = vis[vis.length - 1];
        if (next) { e.preventDefault(); activate(indexOfTab(next), true); }
      });
    });
    function applyFilter(group) {
      filters.forEach(function (b) {
        var on = b.getAttribute('data-filter') === group;
        b.classList.toggle('is-active', on);
        b.setAttribute('aria-pressed', on ? 'true' : 'false');
      });
      var allowed = group === 'all' ? tabs.map(function (_, i) { return i; }) : (groupMap[group] || []);
      var count = 0;
      tabs.forEach(function (btn, i) {
        var show = allowed.indexOf(i) !== -1;
        btn.hidden = !show;
        if (show) count++;
      });
      if (status) status.textContent = count + (count === 1 ? ' macroarea visibile' : ' macroaree visibili');
      if (allowed.indexOf(active) === -1 && allowed.length) activate(allowed[0]); else activate(active);
    }
    filters.forEach(function (b) {
      b.addEventListener('click', function () { applyFilter(b.getAttribute('data-filter')); });
    });
    activate(0);
    var applyFilterRef = applyFilter;
    window.__chpApplyMacroFilter = applyFilterRef;
  }

  /* ---------------- Slider recensioni ---------------- */
  var reviewUpdate = null;
  function initReviews() {
    var track = $('#review-track');
    if (!track) return;
    var cards = $$('.review-card', track);
    var prev = $('#review-prev');
    var next = $('#review-next');
    var count = $('#review-count');
    if (!cards.length) return;
    function gap() { return parseFloat(window.getComputedStyle(track).columnGap || window.getComputedStyle(track).gap || '20') || 20; }
    function step() { return cards.length > 1 ? (cards[1].offsetLeft - cards[0].offsetLeft) : track.clientWidth; }
    function update() {
      var s = step();
      var cur = Math.round(track.scrollLeft / s) + 1;
      var total = Math.round((track.scrollWidth - track.clientWidth) / s) + 1;
      cur = Math.max(1, Math.min(total, cur));
      if (count) count.textContent = String(cur).padStart(2, '0') + ' / ' + String(total).padStart(2, '0');
      if (prev) prev.disabled = track.scrollLeft <= 4;
      if (next) next.disabled = track.scrollLeft >= track.scrollWidth - track.clientWidth - 4;
    }
    function go(dir) {
      var s = step();
      var cur = Math.round(track.scrollLeft / s);
      var total = Math.round((track.scrollWidth - track.clientWidth) / s);
      var idx = Math.max(0, Math.min(total, cur + dir));
      try { track.scrollTo({ left: idx * s, behavior: reduced() ? 'auto' : 'smooth' }); } catch (err) { track.scrollLeft = idx * s; }
    }
    if (prev) prev.addEventListener('click', function () { go(-1); });
    if (next) next.addEventListener('click', function () { go(1); });
    track.addEventListener('scroll', function () {
      if (track.__t) return;
      track.__t = true;
      window.requestAnimationFrame(function () { update(); track.__t = false; });
    }, { passive: true });
    track.addEventListener('keydown', function (e) {
      if (e.key === 'ArrowRight') { e.preventDefault(); go(1); }
      else if (e.key === 'ArrowLeft') { e.preventDefault(); go(-1); }
    });
    reviewUpdate = update;
    update();
    setTimeout(update, 300);
    window.addEventListener('load', update);
  }

  /* ---------------- Agenda ---------------- */
  function initAgenda() {
    var topics = $$('.agenda-topic');
    var output = $('#agenda-output');
    var copyBtn = $('#agenda-copy');
    var status = $('#agenda-status');
    if (!topics.length || !output || !copyBtn) return;
    var timer = null;
    function selected() {
      return topics.filter(function (b) { return b.getAttribute('aria-pressed') === 'true'; }).map(function (b) { return b.getAttribute('data-topic'); });
    }
    function render() {
      var sel = selected();
      if (!sel.length) {
        output.textContent = 'Nessun argomento selezionato.';
        copyBtn.disabled = true;
      } else {
        output.textContent = 'Argomenti per la call con CHP: ' + sel.join(' · ') + '.';
        copyBtn.disabled = false;
      }
      if (status) status.textContent = '';
    }
    topics.forEach(function (b) {
      b.addEventListener('click', function () {
        var on = b.getAttribute('aria-pressed') === 'true';
        b.setAttribute('aria-pressed', on ? 'false' : 'true');
        render();
      });
    });
    function fallbackCopy(text, done) {
      try {
        var ta = doc.createElement('textarea');
        ta.value = text; ta.setAttribute('readonly', '');
        ta.style.position = 'fixed'; ta.style.left = '-9999px';
        doc.body.appendChild(ta); ta.select();
        var ok = doc.execCommand('copy'); ta.remove(); done(ok);
      } catch (err) { done(false); }
    }
    copyBtn.addEventListener('click', function () {
      var text = output.textContent;
      function done(ok) {
        if (status) status.textContent = ok ? 'Argomenti copiati.' : 'Copia non disponibile.';
        clearTimeout(timer);
        timer = setTimeout(function () { if (status) status.textContent = ''; }, 2600);
      }
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(text).then(function () { done(true); }, function () { fallbackCopy(text, done); });
      } else fallbackCopy(text, done);
    });
    render();
  }

  /* ---------------- Transizioni tra pagine ---------------- */
  function initPageTransitions() {
    var curtain = $('#page-curtain');
    if (!curtain) return;
    doc.addEventListener('click', function (e) {
      if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      var a = e.target && e.target.closest ? e.target.closest('a[href]') : null;
      if (!a) return;
      if (a.hasAttribute('download')) return;
      var t = a.getAttribute('target');
      if (t && t !== '' && t !== '_self') return;
      var href = a.getAttribute('href');
      if (!href || href.charAt(0) === '#' || /^(mailto:|tel:|javascript:)/i.test(href)) return;
      var url;
      try { url = new URL(a.href, window.location.href); } catch (err) { return; }
      if (url.origin !== window.location.origin) return;
      if (url.pathname === window.location.pathname && url.search === window.location.search) return;
      if (reduced()) return;
      e.preventDefault();
      root.classList.add('is-leaving');
      if (menu && menu.open) closeMenu(false);
      closeNav();
      window.setTimeout(function () { window.location.href = url.href; }, 250);
    });
    window.addEventListener('pageshow', function () { root.classList.remove('is-leaving'); });
  }

  /* ---------------- Escape globale ---------------- */
  function initKeys() {
    doc.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') closeNav();
    });
  }

  /* ---------------- Boot ---------------- */
  function boot() {
    applyConfig();
    initNav();
    initMenu();
    initPrivacy();
    initReveals();
    initCounters();
    initMacro();
    initReviews();
    initAgenda();
    initPageTransitions();
    initKeys();
    initScroll();
  }

  if (doc.readyState === 'loading') doc.addEventListener('DOMContentLoaded', boot);
  else boot();
})();
