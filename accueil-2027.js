/* Accueil 2027, la suite (essai). Voir accueil-2027.css.
   Les talents se font glisser (doigt, souris ou flèches). Les campagnes défilent toutes seules, à la même taille,
   et seules les vidéos à l'écran sont chargées et lues. */
(function () {
  var calme = matchMedia('(prefers-reduced-motion: reduce)').matches;

  // les talents
  (function () {
    var s = document.querySelector('.ac-ta'); if (!s) return;
    var r = s.querySelector('.ac-r'), f = s.querySelectorAll('.ac-f'), x = null, d0 = 0, bouge = 0;
    function etat() { f[0].disabled = r.scrollLeft < 4; f[1].disabled = r.scrollLeft > r.scrollWidth - r.clientWidth - 4; }
    [].forEach.call(f, function (b) { b.addEventListener('click', function () {
      // on avance d'environ un écran, en s'arrêtant toujours au bord d'un portrait
      var bord = [].map.call(r.children, function (e) { return e.offsetLeft - r.children[0].offsetLeft; }), vise = r.scrollLeft + b.dataset.s * r.clientWidth * .7;
      r.scrollTo({ left: bord.reduce(function (p, x) { return Math.abs(x - vise) < Math.abs(p - vise) ? x : p; }), behavior: calme ? 'auto' : 'smooth' });
    }); });
    r.addEventListener('scroll', etat, { passive: true }); addEventListener('resize', etat); addEventListener('load', etat); etat();
    // les portraits se chargent bien avant d'arriver à l'écran
    var pres = new IntersectionObserver(function (E) { if (!E[E.length - 1].isIntersecting) return; pres.disconnect(); [].forEach.call(r.querySelectorAll('img'), function (i) { i.loading = 'eager'; }); }, { rootMargin: '150% 0px' }); pres.observe(s);
    // à la souris, on attrape la bande
    r.addEventListener('pointerdown', function (e) { if (e.pointerType !== 'mouse' || e.button) return; x = e.clientX; d0 = r.scrollLeft; bouge = 0; });
    addEventListener('pointermove', function (e) { if (x === null) return; bouge = Math.max(bouge, Math.abs(e.clientX - x)); if (bouge > 5) { r.classList.add('tire'); r.scrollLeft = d0 - (e.clientX - x); } });
    addEventListener('pointerup', function () { if (x === null) return; x = null; setTimeout(function () { r.classList.remove('tire'); }, 0); });
    r.addEventListener('click', function (e) { if (bouge > 5) { e.preventDefault(); bouge = 0; } }, true);
  })();

  // les campagnes
  (function () {
    var s = document.querySelector('.ac-ca'); if (!s) return;
    var v = s.querySelector('.ac-v'), K = [].slice.call(s.querySelectorAll('.ac-k')), n = K.length;
    var pas = 0, larg = 0, marge = 0, ou = 0, but = null, elan = 0, vit = 0, vu = false, survol = false, avant = 0, tour = 0;
    var tient = false, x0 = 0, xd = 0, td = 0, glisse = 0;
    function mesure() { var w = K[0].offsetWidth, p = w + parseFloat(getComputedStyle(v).columnGap); if (pas) { ou *= p / pas; if (but !== null) but *= p / pas; } larg = w; pas = p; marge = innerWidth <= 800 ? 20 : 40; pose(); }
    function pose() { var L = n * pas; K.forEach(function (k, i) { k.x = (((i * pas - ou + marge + pas) % L) + L) % L - pas; k.style.transform = 'translate3d(' + k.x.toFixed(2) + 'px,0,0)'; }); }
    // seules les vidéos à l'écran tournent, et la photo reste le temps que l'image arrive (certaines commencent par du noir)
    function lecture() {
      K.forEach(function (k) {
        var f = k.querySelector('video'), voit = vu && !calme && !document.hidden && k.x > -larg * .9 && k.x < innerWidth - larg * .1;
        if (!voit) { if (!f.paused) f.pause(); return; }
        if (!f.src) { f.src = f.dataset.src; f.muted = true; f.addEventListener('timeupdate', function () { if (f.currentTime > .7) k.classList.add('joue'); }); }
        if (f.paused) { var j = f.play(); if (j && j.catch) j.catch(function () {}); }
      });
    }
    function image(t) {
      tour = 0; if (!vu || document.hidden) return;
      var dt = Math.min(.05, (t - (avant || t)) / 1000); avant = t;
      var cible = calme || survol || tient || but !== null ? 0 : innerWidth <= 800 ? 30 : 44; vit += (cible - vit) * Math.min(1, dt * 4);
      if (!tient) {
        if (but !== null) { var r = but - ou; ou += r * Math.min(1, dt * 7); if (Math.abs(r) < .5) { ou = but; but = null; } }
        else { ou += (vit + elan) * dt; elan *= Math.exp(-dt * 3.2); if (Math.abs(elan) < 4) elan = 0; }
      }
      pose(); if (!(image.c = ((image.c || 0) + 1) % 12)) lecture(); tour = requestAnimationFrame(image);
    }
    function marche() { lecture(); if (vu && !document.hidden && !tour) { avant = 0; tour = requestAnimationFrame(image); } }
    [].forEach.call(s.querySelectorAll('.ac-f'), function (b) { b.addEventListener('click', function () { elan = 0; but = (Math.round((but === null ? ou : but) / pas) + +b.dataset.s) * pas; }); });
    // on attrape la bande à la souris ou au doigt, elle garde un peu d'élan
    function prend(x) { tient = true; x0 = xd = x; td = performance.now(); glisse = 0; elan = 0; but = null; vit = 0; }
    function tire(x) { if (!tient) return; var t = performance.now(), d = xd - x; glisse = Math.max(glisse, Math.abs(x - x0)); if (glisse > 5) { v.classList.add('tire'); ou += d; elan = elan * .6 + d / Math.max(8, t - td) * 1000 * .4; } xd = x; td = t; }
    function lache() { if (!tient) return; tient = false; if (performance.now() - td > 90 || glisse <= 5) elan = 0; elan = Math.max(-2600, Math.min(2600, elan)); v.classList.remove('tire'); setTimeout(function () { glisse = 0; }, 60); }
    v.addEventListener('pointerdown', function (e) { if (e.pointerType === 'mouse' && !e.button) prend(e.clientX); });
    addEventListener('pointermove', function (e) { if (e.pointerType === 'mouse') tire(e.clientX); });
    addEventListener('pointerup', function (e) { if (e.pointerType === 'mouse') lache(); });
    v.addEventListener('touchstart', function (e) { prend(e.touches[0].clientX); }, { passive: true });
    v.addEventListener('touchmove', function (e) { tire(e.touches[0].clientX); }, { passive: true });
    v.addEventListener('touchend', lache); v.addEventListener('touchcancel', lache);
    v.addEventListener('click', function (e) { if (glisse > 8) { e.preventDefault(); glisse = 0; } }, true);
    v.addEventListener('dragstart', function (e) { e.preventDefault(); });
    // la bande s'arrête sous la souris, pour choisir tranquillement
    v.addEventListener('pointerenter', function (e) { if (e.pointerType === 'mouse') survol = true; });
    v.addEventListener('pointerleave', function () { survol = false; });
    // au clavier, la vidéo choisie vient se ranger à gauche
    K.forEach(function (k, i) { k.addEventListener('focus', function () { if (!k.matches(':focus-visible')) return; s.scrollLeft = 0; survol = true; var L = n * pas; but = ou + ((i * pas - ou) % L + L * 1.5) % L - L / 2; }); k.addEventListener('blur', function () { survol = false; }); });
    new IntersectionObserver(function (E) { vu = E[E.length - 1].isIntersecting; marche(); }, { threshold: .15 }).observe(v);
    // toutes les photos se chargent à l'approche du bloc, sinon celles qui attendent hors de l'écran arrivent vides
    var pres = new IntersectionObserver(function (E) { if (!E[E.length - 1].isIntersecting) return; pres.disconnect(); K.forEach(function (k) { k.querySelector('img').loading = 'eager'; }); }, { rootMargin: '120% 0px' }); pres.observe(s);
    document.addEventListener('visibilitychange', marche); addEventListener('resize', mesure); addEventListener('load', mesure); mesure();
  })();
})();
