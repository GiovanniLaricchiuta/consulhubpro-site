/* ConsulHub Pro — V4 «Atlante luminoso»
   Interazioni condivise: chrome unico (mega-menu, menu mobile), lettura,
   reveal, parallasse, microinterazioni. Vanilla JS, nessuna dipendenza. */
(function () {
  'use strict';
  var doc = document;
  var body = doc.body;
  var root = doc.documentElement;
  var scroller = doc.getElementById('page-scroll');
  var isHome = body.classList.contains('v4-home');
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)');
  var fine = window.matchMedia('(pointer: fine)');
  var desktop = window.matchMedia('(min-width: 1021px)');
  function $(s, c) { return (c || doc).querySelector(s); }
  function $$(s, c) { return Array.prototype.slice.call((c || doc).querySelectorAll(s)); }
  function scrollTop() { return scroller ? scroller.scrollTop : (window.pageYOffset || root.scrollTop || 0); }
  function viewH() { return window.innerHeight || root.clientHeight; }

  /* ---------------- Barra di avanzamento ---------------- */
  var progress = $('.v4-progress');
  if (!progress && !isHome) {
    progress = doc.createElement('div');
    progress.className = 'v4-progress';
    progress.setAttribute('aria-hidden', 'true');
    progress.innerHTML = '<i></i>';
    body.appendChild(progress);
  }
  var progressBar = progress ? progress.querySelector('i') : null;

  /* ---------------- Header: stato allo scorrimento ---------------- */
  var header = $('#site-header');
  var lastY = 0;
  var navLock = false;
  function onScrollChrome() {
    var y = scrollTop();
    if (header) {
      header.classList.toggle('is-scrolled', y > 24);
      if (!isHome) {
        if (y > 160 && y > lastY + 4 && !navLock && !body.classList.contains('menu-open')) header.classList.add('is-hidden');
        else if (y < lastY - 4 || y < 120) header.classList.remove('is-hidden');
      }
    }
    if (progressBar) {
      var h = scroller ? scroller.scrollHeight - scroller.clientHeight : (doc.documentElement.scrollHeight - viewH());
      var p = h > 0 ? Math.max(0, Math.min(1, y / h)) : 0;
      progressBar.style.transform = 'scaleX(' + p.toFixed(4) + ')';
    }
    lastY = y;
  }

  /* ---------------- Chrome delle sottopagine: mega-menu e menu mobile ---------------- */
  if (!isHome && header) {
    var triggers = $$('.nav-trigger', header);
    var mega = $('#mega-servizi');
    var menu = $('#mobile-menu');
    var toggle = $('#menu-toggle');
    var hoverTimer = null;
    var openedBy = null;
    var lastOpenAt = 0;
    var lastPointer = 0;
    doc.addEventListener('mousemove', function () { lastPointer = Date.now(); }, { passive: true });
    function moving() { return Date.now() - lastPointer < 450; }

    function closeNav() {
      triggers.forEach(function (t) {
        t.setAttribute('aria-expanded', 'false');
        var item = t.closest('.nav-item');
        if (item) item.classList.remove('is-open');
      });
      header.classList.remove('is-mega');
      body.classList.remove('mega-open');
      navLock = false;
      openedBy = null;
    }
    function openNav(trigger, source) {
      var key = trigger.getAttribute('data-drop');
      closeNav();
      navLock = true;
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
    triggers.forEach(function (tr) {
      var item = tr.closest('.nav-item');
      var key = tr.getAttribute('data-drop');
      tr.addEventListener('click', function (e) {
        e.preventDefault();
        var open = tr.getAttribute('aria-expanded') === 'true';
        if (open) {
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
          if (!desktop.matches) return;
          clearTimeout(hoverTimer);
          hoverTimer = setTimeout(function () { openNav(tr, 'hover'); }, 120);
        });
        item.addEventListener('mouseleave', function () {
          if (!desktop.matches) return;
          clearTimeout(hoverTimer);
          hoverTimer = setTimeout(function () {
            if (!item.contains(doc.activeElement)) { tr.setAttribute('aria-expanded', 'false'); item.classList.remove('is-open'); }
          }, 180);
        });
        item.addEventListener('focusin', function () { if (desktop.matches) openNav(tr, 'focus'); });
        item.addEventListener('focusout', function () {
          setTimeout(function () { if (!item.contains(doc.activeElement)) { tr.setAttribute('aria-expanded', 'false'); item.classList.remove('is-open'); } }, 40);
        });
      }
    });
    var megaTrigger = triggers.filter(function (t) { return t.getAttribute('data-drop') === 'servizi'; })[0];
    if (megaTrigger && mega) {
      megaTrigger.addEventListener('mouseenter', function () {
        if (!desktop.matches) return;
        clearTimeout(hoverTimer);
        hoverTimer = setTimeout(function () { openNav(megaTrigger, 'hover'); }, 140);
      });
      megaTrigger.addEventListener('mouseleave', function () {
        if (!desktop.matches) return;
        clearTimeout(hoverTimer);
        hoverTimer = setTimeout(function () { if (!mega.matches(':hover')) closeNav(); }, 240);
      });
      mega.addEventListener('mouseenter', function () { clearTimeout(hoverTimer); });
      mega.addEventListener('mouseleave', function () {
        if (!desktop.matches) return;
        clearTimeout(hoverTimer);
        hoverTimer = setTimeout(function () { if (!megaTrigger.matches(':hover')) closeNav(); }, 160);
      });
    }
    header.addEventListener('focusout', function () {
      setTimeout(function () { if (!header.contains(doc.activeElement)) closeNav(); }, 40);
    });
    doc.addEventListener('click', function (e) {
      if (e.target.closest && !e.target.closest('#site-header')) closeNav();
    });
    doc.addEventListener('keydown', function (e) { if (e.key === 'Escape') closeNav(); });

    /* Menu mobile (dialog) */
    function openMenu() {
      if (!menu) return;
      closeNav();
      if (typeof menu.showModal === 'function') { if (!menu.open) menu.showModal(); } else menu.setAttribute('open', '');
      body.classList.add('menu-open');
      if (scroller) scroller.style.overflow = 'hidden';
      if (toggle) toggle.setAttribute('aria-expanded', 'true');
    }
    function closeMenu(restore) {
      if (!menu || !menu.open) return;
      if (typeof menu.close === 'function') menu.close(); else menu.removeAttribute('open');
      body.classList.remove('menu-open');
      if (scroller) scroller.style.overflow = '';
      if (toggle) {
        toggle.setAttribute('aria-expanded', 'false');
        if (restore !== false) toggle.focus();
      }
    }
    if (toggle) toggle.addEventListener('click', function () {
      if (menu && menu.open) closeMenu(); else openMenu();
    });
    if (menu) {
      var closeBtn = $('.mm-close', menu);
      if (closeBtn) closeBtn.addEventListener('click', function () { closeMenu(); });
      $$('a[href]', menu).forEach(function (a) { a.addEventListener('click', function () { closeMenu(false); }); });
      menu.addEventListener('cancel', function (e) { e.preventDefault(); closeMenu(); });
      menu.addEventListener('click', function (e) { if (e.target === menu) closeMenu(); });
    }
    doc.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && body.classList.contains('menu-open')) closeMenu();
    });
  }

  /* ---------------- Reveal allo scorrimento ---------------- */
  if (!reduce.matches) {
    var revealSel = isHome
      ? '.section'
      : '.chapter-compass a, .technical-copy > section, .technical-copy .card, .technical-copy .step, .technical-copy .hero-panel, .technical-copy .white-card, .technical-copy .closing-box, .technical-copy .archive-resource, .technical-copy .cta-box, .directory-heading, .service-card, .article-card, .pillar-index > article, .related-grid > a, .prepare-call > div, .inner-call > div, .contact-options > article, .v4-synth, .macro-lens-block .area-detail > div, .journal-section .section-intro, .pillar-reading-path a, .roles-explorer, .competence-route a, .competence-tile, .competence-map';
    var targets = $$(revealSel);
    if (!isHome) {
      targets.forEach(function (el, i) {
        if (el.closest('.chapter-rail') || el.closest('.reading-rail')) return;
        el.classList.add('v4-reveal');
        if (el.parentElement) {
          var sibs = Array.prototype.filter.call(el.parentElement.children, function (c) { return c.classList.contains('v4-reveal'); });
          var idx = sibs.indexOf(el);
          if (idx > 0) el.style.setProperty('--d', Math.min(idx, 5) * 70 + 'ms');
        }
      });
    }
    if ('IntersectionObserver' in window && targets.length) {
      var io = new IntersectionObserver(function (entries) {
        entries.forEach(function (en) {
          if (en.isIntersecting) {
            en.target.classList.add('is-in');
            if (isHome) en.target.classList.add('v4-seen');
            io.unobserve(en.target);
          }
        });
      }, { root: scroller || null, rootMargin: '0px 0px -8% 0px', threshold: 0.06 });
      targets.forEach(function (el) { io.observe(el); });
    } else {
      targets.forEach(function (el) { el.classList.add('is-in', 'v4-seen'); });
    }
  }

  /* ---------------- Indice di lettura e progresso ---------------- */
  if (!isHome) {
    var rail = $('.reading-rail');
    if (rail) {
      var links = $$('nav a[href^="#"]', rail);
      var heads = links.map(function (a) { return doc.getElementById(a.getAttribute('href').slice(1)); }).filter(Boolean);
      var copy = $('.technical-copy');
      var rProgress = $('.reading-progress span', rail);
      var tick = false;
      function updateReading() {
        tick = false;
        var line = viewH() * 0.42;
        var active = -1;
        for (var i = 0; i < heads.length; i++) {
          if (heads[i].getBoundingClientRect().top < line) active = i;
        }
        links.forEach(function (a, i) {
          if (i === active) { a.classList.add('is-active'); a.setAttribute('aria-current', 'location'); }
          else { a.classList.remove('is-active'); a.removeAttribute('aria-current'); }
        });
        if (rProgress && copy) {
          var r = copy.getBoundingClientRect();
          var v = Math.max(0, Math.min(1, (viewH() * 0.3 - r.top) / Math.max(1, r.height - viewH() * 0.4)));
          rProgress.style.width = (v * 100).toFixed(1) + '%';
        }
      }
      var onRead = function () { if (!tick) { tick = true; requestAnimationFrame(updateReading); } };
      (scroller || window).addEventListener('scroll', onRead, { passive: true });
      window.addEventListener('resize', onRead, { passive: true });
      updateReading();
    }

    /* ---------------- Indice delle macroaree (pagina Servizi) ---------------- */
    var areas = $$('.service-directory .directory-area');
    if (areas.length > 1) {
      var dir = $('.service-directory');
      var nav = doc.createElement('nav');
      nav.className = 'v4-area-index';
      nav.setAttribute('aria-label', 'Indice delle macroaree');
      areas.forEach(function (area, i) {
        var id = area.id || ('area-' + (i + 1));
        area.id = id;
        var h = area.querySelector('.directory-heading h2');
        if (!h) return;
        var a = doc.createElement('a');
        a.href = '#' + id;
        a.innerHTML = '<b>0' + (i + 1) + '</b> ' + h.textContent.trim();
        nav.appendChild(a);
      });
      var anchor = $('.service-search') ? $('.service-search') : (dir ? dir.querySelector('.section-label') : null);
      if (anchor && anchor.parentNode) anchor.parentNode.insertBefore(nav, anchor.nextSibling);
      else if (dir) dir.insertBefore(nav, dir.firstChild);
      var areaLinks = $$('a', nav);
      areaLinks.forEach(function (a) {
        a.addEventListener('click', function (e) {
          var t = doc.getElementById(a.getAttribute('href').slice(1));
          if (!t) return;
          e.preventDefault();
          t.scrollIntoView({ behavior: reduce.matches ? 'auto' : 'smooth', block: 'start' });
          history.replaceState(null, '', '#' + t.id);
          areaLinks.forEach(function (x) { x.classList.toggle('is-active', x === a); });
        });
      });
      if ('IntersectionObserver' in window) {
        var aio = new IntersectionObserver(function (entries) {
          entries.forEach(function (en) {
            if (en.isIntersecting) {
              var id = en.target.id;
              areaLinks.forEach(function (x) { x.classList.toggle('is-active', x.getAttribute('href') === '#' + id); });
            }
          });
        }, { root: scroller || null, rootMargin: '-40% 0px -50% 0px' });
        areas.forEach(function (area) { aio.observe(area); });
      }
    }
  }

  /* ---------------- Parallasse leggera e luce del puntatore ---------------- */
  if (!reduce.matches) {
    var orbs = $$('.v4-orb');
    var heroLines = $('.v4-hero-lines');
    var hero = $('.v3-hero');
    var raf = false;
    function onScrollFx() {
      raf = false;
      var y = scrollTop();
      if (orbs.length) {
        orbs.forEach(function (o, i) { o.style.transform = 'translate3d(0,' + Math.min(y * (i ? 0.06 : 0.11), 120).toFixed(1) + 'px,0)'; });
      }
      if (heroLines) heroLines.style.transform = 'translate3d(0,' + Math.min(y * 0.04, 60).toFixed(1) + 'px,0)';
    }
    (scroller || window).addEventListener('scroll', function () { if (!raf) { raf = true; requestAnimationFrame(onScrollFx); } }, { passive: true });
    onScrollFx();
    if (hero && fine.matches) {
      hero.addEventListener('pointermove', function (e) {
        var r = hero.getBoundingClientRect();
        hero.style.setProperty('--mx', ((e.clientX - r.left) / r.width * 100).toFixed(1) + '%');
        hero.style.setProperty('--my', ((e.clientY - r.top) / r.height * 100).toFixed(1) + '%');
      }, { passive: true });
    }
    /* Microinterazione magnetica sui bottoni della homepage */
    if (isHome && fine.matches) {
      $$('.v4-home .btn, .v4-home .text-link, .v4-home .macro-tab').forEach(function (el) {
        el.classList.add('v4-magnetic');
        el.addEventListener('pointermove', function (e) {
          var r = el.getBoundingClientRect();
          var x = ((e.clientX - r.left) / r.width - .5) * 6;
          var y = ((e.clientY - r.top) / r.height - .5) * 4;
          el.style.transform = 'translate3d(' + x.toFixed(1) + 'px,' + y.toFixed(1) + 'px,0)';
        });
        el.addEventListener('pointerleave', function () { el.style.transform = ''; });
      });
    }
  }

  /* ---------------- Comportamento ai cambi di preferenze ---------------- */
  reduce.addEventListener('change', function () {
    if (reduce.matches) {
      $$('.v4-reveal').forEach(function (el) { el.style.opacity = ''; el.style.transform = ''; });
      $$('.v4-magnetic').forEach(function (el) { el.style.transform = ''; });
      $$('.v4-orb, .v4-hero-lines').forEach(function (el) { el.style.transform = ''; });
    }
  });

  /* ---------------- Avvio ---------------- */
  (scroller || window).addEventListener('scroll', onScrollChrome, { passive: true });
  window.addEventListener('resize', onScrollChrome, { passive: true });
  onScrollChrome();
})();

/* Independent CHP service explorer; preserves every service and macro-area URL. */
(function(){
'use strict';
var menu=document.getElementById('mega-servizi');if(!menu)return;
var intro=menu.querySelector('.mega-intro'),groups=[].slice.call(menu.querySelectorAll('.taste-mega-group')),areas=intro?[].slice.call(intro.querySelectorAll('.mega-areas a')):[];
if(!intro||groups.length!==6||areas.length!==6)return;
var tabs=document.createElement('div');tabs.className='ip-categories';tabs.setAttribute('role','tablist');tabs.setAttribute('aria-label','Macroaree di consulenza');tabs.setAttribute('aria-orientation','vertical');
var buttons=[];
function show(index,focus){buttons.forEach(function(b,j){var active=j===index;b.setAttribute('aria-selected',String(active));b.tabIndex=active?0:-1;groups[j].hidden=!active;});if(focus)buttons[index].focus();}
groups.forEach(function(panel,i){
 var title=panel.querySelector('.mega-group');var button=document.createElement('button');button.type='button';button.textContent=title?title.textContent:areas[i].textContent.replace(/^\s*\d+\s*/,'').trim();button.id='ip-category-'+i;button.setAttribute('role','tab');button.setAttribute('aria-controls','ip-services-'+i);
 panel.id='ip-services-'+i;panel.setAttribute('role','tabpanel');panel.setAttribute('aria-labelledby',button.id);
 var link=document.createElement('a');link.href=areas[i].getAttribute('href');link.textContent='Esplora la macroarea';link.className='ip-overview';if(title)title.after(link);
 button.addEventListener('click',function(){show(i,false);});button.addEventListener('keydown',function(e){var j=e.key==='ArrowDown'?(i+1)%6:e.key==='ArrowUp'?(i+5)%6:e.key==='Home'?0:e.key==='End'?5:-1;if(j>=0){e.preventDefault();show(j,true);}});
 buttons.push(button);tabs.appendChild(button);
});
intro.querySelector('.mega-areas').after(tabs);menu.classList.add('ip-service-explorer');show(0,false);
})();

(function(){
 var nav=document.querySelector('.ip-chapter-index');if(!nav)return;var detail=nav.querySelector('details'),label=nav.querySelector('.ip-current-chapter');
 function sync(){var current=nav.querySelector('.rail-link[aria-current="true"]');if(current)label.textContent=current.textContent.trim();}
 var observer=new MutationObserver(sync);observer.observe(nav,{subtree:true,attributes:true,attributeFilter:['aria-current']});
 nav.querySelectorAll('.rail-link').forEach(function(link){link.addEventListener('click',function(){detail.open=false;});});
 nav.addEventListener('keydown',function(e){if(e.key==='Escape'){detail.open=false;detail.querySelector('summary').focus();}});sync();
})();

/* Ripristino del comportamento Form.taxi preesistente, senza modifica del modulo. */
(()=>{const contactForm=document.getElementById("contact-form"),formStatus=document.getElementById("form-status");if(!document.body.classList.contains("v4-home")||!contactForm||!formStatus)return;
contactForm.addEventListener('submit',async e=>{e.preventDefault();if(!contactForm.reportValidity())return;const submit=contactForm.querySelector('[type=submit]');submit.disabled=true;contactForm.setAttribute('aria-busy','true');formStatus.textContent='Invio della richiesta in corso…';const controller=new AbortController(),timeout=setTimeout(()=>controller.abort(),15000);try{const response=await fetch('https://form.taxi/s/33u46gb0',{method:'POST',headers:{Accept:'application/json'},body:new FormData(contactForm),signal:controller.signal});if(!response.ok)throw Error('HTTP '+response.status);const result=await response.json();if(result.success!==true&&result.success!=='true')throw Error('Richiesta non accettata');formStatus.textContent='Richiesta accettata dal servizio di inoltro.';contactForm.reset()}catch{formStatus.textContent='Non è stato possibile confermare l’invio. I campi sono conservati: riprova.'}finally{clearTimeout(timeout);submit.disabled=false;contactForm.removeAttribute('aria-busy')}});
})();

/* Perf residua mobile: al primo scroll reale o gesto in homepage abilita Newsreader e carica F03 solo quando e vicina al viewport. */
(function(){
  var root=document.documentElement;
  if(!document.body||!document.body.classList.contains('v4-home'))return;
  var deferred=[].slice.call(document.querySelectorAll('img[data-defer-src]'));
  function load(img){
    var ss=img.getAttribute('data-defer-srcset'),src=img.getAttribute('data-defer-src');
    if(ss&&!img.getAttribute('srcset'))img.setAttribute('srcset',ss);
    if(src&&!img.getAttribute('src'))img.setAttribute('src',src);
  }
  var armed=false,gestures=['wheel','touchstart','keydown','pointerdown'];
  function arm(){
    if(armed)return;armed=true;
    window.removeEventListener('scroll',onWinScroll);
    gestures.forEach(function(ev){window.removeEventListener(ev,arm,true);});
    if(!root.classList.contains('v4-serif-ready'))root.classList.add('v4-serif-ready');
    if(deferred.length){
      if('IntersectionObserver' in window){
        var io=new IntersectionObserver(function(entries){entries.forEach(function(en){if(en.isIntersecting){load(en.target);io.unobserve(en.target);}});},{root:null,rootMargin:'600px 0px'});
        deferred.forEach(function(img){io.observe(img);});
      } else deferred.forEach(load);
    }
  }
  function onWinScroll(){if((window.pageYOffset||document.documentElement.scrollTop||0)>0)arm();}
  window.addEventListener('scroll',onWinScroll,{passive:true});
  gestures.forEach(function(ev){window.addEventListener(ev,arm,{passive:true,capture:true});});
})();
