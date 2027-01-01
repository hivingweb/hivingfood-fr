/* Accueil 2027, la suite (essai). Voir accueil-2027.css.
   Les talents se font glisser (doigt, souris ou flèches). Les campagnes tournent en rond autour de la vidéo du milieu,
   seule à être chargée et lue, et seulement quand on la voit. Les logos servent de menu. */
(function () {
  var calme = matchMedia('(prefers-reduced-motion: reduce)').matches;

  // les talents
  (function () {
    var s = document.querySelector('.ac-ta'); if (!s) return;
    var r = s.querySelector('.ac-r'), f = s.querySelectorAll('.ac-f'), x = null, d0 = 0, bouge = 0;
    function etat() { f[0].disabled = r.scrollLeft < 4; f[1].disabled = r.scrollLeft > r.scrollWidth - r.clientWidth - 4; }
    [].forEach.call(f, function (b) { b.addEventListener('click', function () { var pas = r.children[1].offsetLeft - r.children[0].offsetLeft; r.scrollBy({ left: b.dataset.s * pas * Math.max(1, Math.floor(r.clientWidth / pas) - 1), behavior: calme ? 'auto' : 'smooth' }); }); });
    r.addEventListener('scroll', etat, { passive: true }); addEventListener('resize', etat); addEventListener('load', etat); etat();
    // à la souris, on attrape la bande
    r.addEventListener('pointerdown', function (e) { if (e.pointerType !== 'mouse' || e.button) return; x = e.clientX; d0 = r.scrollLeft; bouge = 0; });
    addEventListener('pointermove', function (e) { if (x === null) return; bouge = Math.max(bouge, Math.abs(e.clientX - x)); if (bouge > 5) { r.classList.add('tire'); r.scrollLeft = d0 - (e.clientX - x); } });
    addEventListener('pointerup', function () { if (x === null) return; x = null; setTimeout(function () { r.classList.remove('tire'); }, 0); });
    r.addEventListener('click', function (e) { if (bouge > 5) { e.preventDefault(); bouge = 0; } }, true);
  })();

  // les campagnes
  (function () {
    var s = document.querySelector('.ac-ca'); if (!s) return;
    var v = s.querySelector('.ac-v'), K = [].slice.call(s.querySelectorAll('.ac-k')), L = [].slice.call(s.querySelectorAll('.ac-l button')), barre = s.querySelector('.ac-l'), n = K.length, cur = 0, vu = false, libre = true, minuteur = 0, glisse = 0, x0 = null, y0 = 0;
    var place = function (i) { return ((i - cur + n + Math.floor(n / 2)) % n) - Math.floor(n / 2); };
    function pose() {
      var w = K[0].offsetWidth, e = innerWidth <= 800 ? 10 : Math.max(16, innerWidth * .0167), p = .66;
      K.forEach(function (k, i) {
        var d = place(i), a = Math.abs(d), x = d ? (d < 0 ? -1 : 1) * (w / 2 + e + w * p / 2 + (a - 1) * (w * p + e)) : 0, saute = k.d !== undefined && Math.abs(k.d - d) > n / 2;
        k.classList.toggle('saute', saute || k.d === undefined); k.style.transform = 'translate3d(' + x.toFixed(1) + 'px,0,0) scale(' + (d ? p : 1) + ')'; k.d = d; k.classList.toggle('on', !d); k.tabIndex = d ? -1 : 0; k.style.visibility = Math.abs(x) - w * p / 2 > innerWidth / 2 + w * p + e ? 'hidden' : '';
      });
      L.forEach(function (b, i) { b.classList.toggle('on', i === cur); b.setAttribute('aria-pressed', i === cur); });
      if (barre.scrollWidth > barre.clientWidth + 2) { var b = L[cur]; barre.scrollTo({ left: b.offsetLeft - barre.offsetLeft + b.offsetWidth / 2 - barre.clientWidth / 2, behavior: calme ? 'auto' : 'smooth' }); }
    }
    // la photo reste affichée le temps que l'image arrive, certaines vidéos commencent par du noir
    function lecture() {
      clearTimeout(minuteur);
      K.forEach(function (k, i) {
        var f = k.querySelector('video'); if (i !== cur || !vu) { if (!f.paused) f.pause(); if (i !== cur) k.classList.remove('joue'); return; }
        if (calme) return; if (!f.src) { f.src = f.dataset.src; f.muted = true; f.addEventListener('timeupdate', function () { if (K[cur] === k && f.currentTime > .7) k.classList.add('joue'); }); }
        var j = f.play(); if (j && j.catch) j.catch(function () {});
      });
      if (vu && libre && !calme) minuteur = setTimeout(function () { va(cur + 1); }, 7000); // la ronde s'arrête dès qu'on choisit soi-même
    }
    function va(i) { cur = (i + n) % n; pose(); lecture(); }
    function choisit(i) { libre = false; va(i); }
    K.forEach(function (k, i) { k.addEventListener('click', function (e) { if (glisse > 8) { e.preventDefault(); glisse = 0; return; } if (i !== cur) { e.preventDefault(); choisit(i); } }); });
    L.forEach(function (b, i) { b.addEventListener('click', function () { choisit(i); }); });
    [].forEach.call(s.querySelectorAll('.ac-f'), function (b) { b.addEventListener('click', function () { choisit(cur + +b.dataset.s); }); });
    var debut = function (x, y) { x0 = x; y0 = y; glisse = 0; }, fin = function (x, y) { if (x0 === null) return; var d = x - x0, h = Math.abs(y - y0); x0 = null; glisse = Math.abs(d); if (glisse > 40 && glisse > h) choisit(cur + (d < 0 ? 1 : -1)); setTimeout(function () { glisse = 0; }, 60); };
    v.addEventListener('pointerdown', function (e) { if (e.pointerType === 'mouse' && !e.button) debut(e.clientX, e.clientY); });
    addEventListener('pointerup', function (e) { if (e.pointerType === 'mouse') fin(e.clientX, e.clientY); });
    v.addEventListener('touchstart', function (e) { debut(e.touches[0].clientX, e.touches[0].clientY); }, { passive: true });
    v.addEventListener('touchend', function (e) { var t = e.changedTouches[0]; fin(t.clientX, t.clientY); });
    v.addEventListener('touchcancel', function () { x0 = null; });
    v.addEventListener('dragstart', function (e) { e.preventDefault(); });
    new IntersectionObserver(function (E) { vu = E[E.length - 1].isIntersecting; lecture(); }, { threshold: .35 }).observe(v);
    // toutes les photos se chargent à l'approche du bloc, sinon celles qui attendent hors de l'écran arrivent vides
    var pres = new IntersectionObserver(function (E) { if (!E[E.length - 1].isIntersecting) return; pres.disconnect(); K.forEach(function (k) { k.querySelector('img').loading = 'eager'; }); }, { rootMargin: '120% 0px' }); pres.observe(s);
    document.addEventListener('visibilitychange', function () { if (document.hidden) { clearTimeout(minuteur); K[cur].querySelector('video').pause(); } else lecture(); });
    addEventListener('resize', pose); addEventListener('load', pose); pose(); requestAnimationFrame(function () { K.forEach(function (k) { k.classList.remove('saute'); }); });
  })();
})();
