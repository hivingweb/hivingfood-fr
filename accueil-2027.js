/* Accueil 2027, la suite (essai). Voir accueil-2027.css.
   Les talents tiennent dans une mosaïque fixe. Les campagnes défilent toutes seules, à la même taille,
   et seules les vidéos à l'écran sont chargées et lues. */
(function () {
  var calme = matchMedia('(prefers-reduced-motion: reduce)').matches;

  // à chaque visite, les talents et leurs places sont tirés au hasard parmi les quinze. Le carré vert ne bouge pas.
  // [page, nom, visage x, visage y, zoom, hauteur du visage] : le cadrage sert seulement dans les petits carrés
  (function () {
    var T = [["kilian","Kilian",46,26,1.35,0.42],
      ["flo","By Flo",50,27,1.25,0.42],
      ["timos","Timos",40,42,1.25,0.42],
      ["julios","Julios",50,28,1.35,0.42],
      ["andji","Andji",55,34,1.25,0.42],
      ["bash","Ilyes",47,21,1.25,0.4],
      ["abellini","Abellini",48,26,1.25,0.42],
      ["dorian","Dorian",47,31,1.25,0.42],
      ["swiss","Swiss Fit Cook",50,38,1.25,0.42],
      ["aleratable","Alex & Laura",50,37,1,0.42],
      ["chester","Chester",52,27,1,0.42],
      ["salur","Vincent Salur",53,28,1.25,0.42],
      ["chefologue","Le Chefologue",55,32,1.3,0.42],
      ["drice","Drice",50,22,1.25,0.42],
      ["qistoh","Quentin",55,37,1.2,0.42]];
    for (var i = T.length - 1, k, x; i > 0; i--) { k = Math.floor(Math.random() * (i + 1)); x = T[i]; T[i] = T[k]; T[k] = x; }
    [].forEach.call(document.querySelectorAll('.ac-r a:not(.ac-tt)'), function (a, n) {
      var t = T[n], im = a.querySelector('img'), nom = a.querySelector('b').firstChild;
      a.href = 'talents/' + t[0] + '.html'; im.alt = t[1] + ', talent food Hiving'; im.src = 'assets/accueil/' + t[0] + '.webp'; nom.nodeValue = t[1] + ' ';
      ['--x', '--y', '--z', '--v'].forEach(function (v, q) { im.style.setProperty(v, t[q + 2]); });
    });
  })();

  // les portraits des talents se chargent bien avant d'arriver à l'écran
  (function () {
    var r = document.querySelector('.ac-r'); if (!r) return;
    var pres = new IntersectionObserver(function (E) { if (!E[E.length - 1].isIntersecting) return; pres.disconnect(); [].forEach.call(r.querySelectorAll('img'), function (i) { i.loading = 'eager'; }); }, { rootMargin: '150% 0px' }); pres.observe(r);
  })();

  // les liens vers les anciennes pages du burger mènent aux nouveaux blocs
  addEventListener('load', function () { var V = { brief: 'votre-brief', idee: 'methode', fraicheur: 'methode', diffusion: 'methode', talents: 'talents', studio: 'cuisines', resultats: 'campagnes' }; [].forEach.call(document.querySelectorAll('a[href^="#p-"]'), function (a) { var v = V[a.getAttribute('href').slice(3)]; if (v) a.setAttribute('href', '#' + v); }); });

  // quand on s'arrête entre deux blocs, la page se pose doucement sur le plus proche (ordinateur seulement, et un coup de molette reprend la main)
  (function () {
    var B = document.querySelectorAll('.ac'), barre = document.getElementById('top'), t = 0, appui = false; if (calme || !B.length || !matchMedia('(hover:hover) and (min-width:801px)').matches) return;
    function pose() {
      var l = window.hvLenis, T = barre ? barre.offsetHeight : 84, H = innerHeight - T, mieux = null, lequel = 0; if (!l || appui || document.body.style.overflow === 'hidden') return;
      // un défilement est encore en cours (lien, molette) : on attend qu'il arrive avant de caler la page
      if (l.isScrolling === 'smooth') { clearTimeout(t); t = setTimeout(pose, 120); return; }
      [].forEach.call(B, function (b, i) { var d = b.getBoundingClientRect().top - T; if (b.offsetHeight < H * 1.08 && (mieux === null || Math.abs(d) < Math.abs(mieux))) { mieux = d; lequel = i; } });
      if (mieux !== null && Math.abs(mieux) > 2 && Math.abs(mieux) < H * (lequel === 0 && mieux > 0 || lequel === B.length - 1 && mieux < 0 ? .3 : .52)) l.scrollTo(scrollY + mieux, { duration: .75 });
    }
    addEventListener('scroll', function () { clearTimeout(t); t = setTimeout(pose, 170); }, { passive: true });
    addEventListener('pointerdown', function () { appui = true; }); addEventListener('pointerup', function () { appui = false; });
  })();

  // le brief : le vrai formulaire se pose sur la feuille, la boîte arrive et s'ouvre quand on la voit, une seule fois
  (function () {
    var s = document.querySelector('.bx'), f = document.getElementById('brief'); if (!s || !f) return;
    var film = s.querySelector('video'), cmd = document.getElementById('bfCmd'), fini = false;
    s.querySelector('.bx-f').appendChild(f); if (cmd) s.appendChild(cmd);
    if (calme || innerWidth > 500 && innerWidth < 1000 || /^#(brief|table)$/.test(location.hash)) return;
    // pendant l'animation la page se cale sur la boîte et on ne peut pas descendre. Remonter reste possible, et tout se relâche au plus tard après 3,2 s
    var tenu = false, geste = 0, doigt = 0;
    function cote() { var b = document.getElementById('top'); return Math.round(s.getBoundingClientRect().top + scrollY - (b ? b.offsetHeight : 80)); }
    function stoppe(e) { if (e.cancelable) e.preventDefault(); e.stopImmediatePropagation(); }
    function molette(e) { if (e.deltaY > 0 && !e.ctrlKey) stoppe(e); }
    function pose(e) { doigt = e.touches[0].clientY; }
    function glisse(e) { if (e.touches.length === 1 && e.touches[0].clientY < doigt) stoppe(e); }
    function touche(e) { if (/^(ArrowDown|PageDown|End| )$/.test(e.key) && !(e.key === ' ' && e.shiftKey) && !e.target.closest('input,textarea,select,button,a')) stoppe(e); }
    function borne() { var y = cote(); if (!window.hvLenis && scrollY > y + 1) scrollTo({ top: y, behavior: 'instant' }); }
    function ecoute(quoi) { var o = { capture: true, passive: false }; [['wheel', molette], ['touchstart', pose], ['touchmove', glisse], ['keydown', touche], ['scroll', borne]].forEach(function (x) { window[quoi](x[0], x[1], o); }); }
    function tiens() {
      // un lien qui ne fait que passer devant la boîte n'est pas retenu
      if (tenu || performance.now() - geste > 1500) return; tenu = true; ecoute('addEventListener');
      if (window.hvLenis) hvLenis.scrollTo(cote(), { duration: .6 }); else scrollTo({ top: cote(), behavior: 'smooth' });
      setTimeout(relache, 3200);
    }
    function relache() { if (!tenu) return; tenu = false; ecoute('removeEventListener'); }
    ['wheel', 'touchmove', 'keydown'].forEach(function (x) { addEventListener(x, function () { geste = performance.now(); }, { passive: true, capture: true }); });
    addEventListener('click', function () { geste = -1e4; }, true);
    function montre() { if (fini) return; fini = true; relache(); s.classList.remove('va'); s.classList.add('la', 'part'); }
    s.classList.add('va'); var tel = innerWidth <= 500;
    // le film se charge un peu avant d'arriver dessus, ou tout de suite si on y saute d'un coup
    function charge() { if (film.src) return; s.querySelector('img').loading = 'eager'; film.muted = true; film.preload = 'auto'; film.src = 'assets/brief/' + (tel ? 'boite-telephone' : film.parentNode.offsetWidth * (devicePixelRatio || 1) > 2750 ? 'boite-4k' : 'boite-ordi') + '.mp4?v=3'; }
    var pres = new IntersectionObserver(function (E) { if (!E[E.length - 1].isIntersecting) return; pres.disconnect(); charge(); }, { rootMargin: '300% 0px' }); pres.observe(s);
    // le formulaire s'écrit sur la feuille dès que le couvercle est ouvert, et la photo nette remplace le film à la fin
    function suit() { if (fini) return; if (film.currentTime > 1.55) s.classList.add('ouvre'); requestAnimationFrame(suit); }
    film.addEventListener('ended', montre); film.addEventListener('error', montre);
    var parti = false, vu = new IntersectionObserver(function (E) {
      // la boîte attend que son bloc soit presque en place. Avant, l'écran vert invite à descendre, sans bloquer la page
      var e = E[E.length - 1], plein = Math.min(s.offsetHeight, innerHeight - 80), h = e.intersectionRect.height; if (h >= plein * (tel ? .68 : .8)) part();
    }, { threshold: [0, .1, .2, .3, .35, .4, .45, .5, .55, .6, .65, .7, .75, .8, .85, .9, .95, 1] }); vu.observe(s);
    function part() {
      if (parti) return; parti = true; vu.disconnect(); s.classList.add('part'); tiens();
      charge(); var essais = 0;
      // si le navigateur refuse de lancer le film, on réessaie deux fois avant de montrer la boîte ouverte
      (function lance() { if (fini) return; var j = film.play(); if (j && j.catch) j.catch(function () { if (++essais < 3) setTimeout(lance, 250); else montre(); }); })();
      requestAnimationFrame(suit); setTimeout(function () { if (film.currentTime < .05) montre(); }, 4000); setTimeout(montre, 8000);
    }
    matchMedia('(max-width:999px)').addEventListener('change', montre); matchMedia('(max-width:500px)').addEventListener('change', montre);
  })();

  // le brief est bien parti : les mains lâchent, la boîte se ferme et saute sur le scooter, puis le bloc rétrécit et laisse un bouton
  (function () {
    var s = document.querySelector('.bx'); if (!s) return;
    var tel = innerWidth <= 500, film, minut = [], BO = [.2684, .3023, .4633, .3922], BT = [.0922, .2208, .8156, .5639], // place de la boîte fermée dans le film (gauche, haut, largeur, hauteur)
       ch = '<svg class="ch" viewBox="0 0 24 24" aria-hidden="true"><path d="M8 4l8 8-8 8"/></svg>';
    var l = document.createElement('div'); l.className = 'lv'; l.hidden = true;
    l.innerHTML = '<div class="lv-t lv-a" aria-hidden="true"><strong>C’est dans la boîte.</strong></div><div class="lv-t lv-b" aria-hidden="true"><strong>Votre part est <br>en route.</strong><p>Direction <b></b></p></div>'
      + '<div class="lv-s" aria-hidden="true"><i></i><i></i><i></i><img class="lv-vi" alt="" width="1283" height="907"><img class="lv-pl" alt="" width="1283" height="907"></div><div class="lv-c" aria-hidden="true"><img alt=""><img alt=""></div>'
      + '<div class="lv-f"><div role="status"></div><button type="button">Envoyer un autre message ' + ch + '</button></div>';
    s.appendChild(l); var moto = l.querySelector('.lv-s'), colis = l.querySelector('.lv-c'), fin = l.querySelector('.lv-f'), dit = fin.firstChild;
    function dans(ms, f) { minut.push(setTimeout(f, ms)); }
    // le film et le scooter se chargent dès la dernière étape du formulaire
    function charge() {
      tel = innerWidth <= 500; var i = l.querySelectorAll('img'), A = 'assets/brief/';
      if (!i[0].src) { i[0].src = A + 'scooter-vide.webp'; i[1].src = A + 'scooter.webp'; i[2].src = A + 'boite-fermee-' + (tel ? 'telephone' : 'ordi') + '.webp?v=2'; i[3].src = A + 'colis.webp'; } 
      if (calme) return; l.hidden = false; if (film || innerWidth > 500 && innerWidth < 1000) { place(film); return; }
      film = document.createElement('video'); film.muted = true; film.playsInline = true; film.preload = 'auto'; film.className = 'lv-v'; film.setAttribute('aria-hidden', 'true'); film.tabIndex = -1;
      film.src = 'assets/brief/fermeture-' + (tel ? 'telephone' : 'ordi') + '.mp4?v=5'; s.querySelector('.bx-s').appendChild(film); place(film);
    }
    // la boîte fermée, exactement là où le film s'arrête (sans film, elle apparaît au milieu). Placée dès le chargement, pour que tout soit déjà dessiné, invisible, avant le saut
    function place(F) {
      var w = s.offsetWidth, o = s.getBoundingClientRect(), r = F && film.getBoundingClientRect(), Z = tel ? BT : BO;
      var k = r ? { x: r.left - o.left + r.width * Z[0], y: r.top - o.top + r.height * Z[1], w: r.width * Z[2], h: r.height * Z[3] } : { x: w * .2, y: moto.offsetTop, w: w * .6, h: w * .6 / 2.36 };
      colis.style.cssText = 'left:' + k.x + 'px;top:' + k.y + 'px;width:' + k.w + 'px;height:' + k.h + 'px';
      return k;
    }
    function cale() { var b = document.getElementById('top'), y = Math.round(s.getBoundingClientRect().top + scrollY - (b ? b.offsetHeight : 80)); if (window.hvLenis) hvLenis.scrollTo(y, { duration: .6 }); else scrollTo({ top: y, behavior: calme ? 'instant' : 'smooth' }); }
    function parti(mail) {
      charge(); l.hidden = false; l.querySelector('.lv-b b').textContent = mail; cale();
      if (calme) return pose(mail);
      s.classList.add('ferme'); var suite = false;
      function route() {
        if (suite) return; suite = true;
        var w = s.offsetWidth, g = moto.offsetWidth, h = moto.offsetHeight, c = (w - g) / 2, F = film && s.classList.contains('film'), k = place(F), D = F ? 290 : 0; // le saut se prépare pendant que le couvercle se ferme (film à 0,26 s), sinon le navigateur se fige au moment où la boîte démarre
        // sa place sur le porte-bagages. Sur téléphone elle est debout, elle fait un quart de tour en sautant
        var tourne = F && tel, pw = g * .3757, ph = h * .2238, dx = c + pw / 2 - k.x - k.w / 2, dy = moto.offsetTop + h * .2205 + ph / 2 - k.y - k.h / 2, r = tourne ? 90 : 0, sx = tourne ? ph / k.w : pw / k.w, sy = tourne ? pw / k.h : ph / k.h, haut = h * .3, im = colis.lastChild;
        im.style.cssText = tourne ? 'width:' + k.h + 'px;height:' + k.w + 'px;left:' + (k.w - k.h) / 2 + 'px;top:' + (k.h - k.w) / 2 + 'px;transform:rotate(-90deg)' : '';
        function pos(x, y, a, z) { return 'translate(' + x + 'px,' + y + 'px) rotate(' + a + 'deg) scale(' + (sx * z) + ',' + (sy * z) + ')'; }
        if (!F) s.classList.add('route');
        colis.animate([{ transform: 'none', opacity: F ? 1 : 0, easing: 'cubic-bezier(.3,0,.2,1)' }, { transform: pos(dx, dy - haut, r - 7, 1.12), opacity: 1, offset: .6, easing: 'ease-in-out' }, { transform: pos(dx, dy - haut * 1.06, r - 3, 1.1), opacity: 1, offset: .8, easing: 'cubic-bezier(.5,0,.9,.6)' }, { transform: pos(dx, dy, r, 1), opacity: 1 }], { duration: 1190, delay: D, fill: F ? 'forwards' : 'both' });
        im.animate([{ opacity: 0 }, { opacity: 0, offset: .36 }, { opacity: 1, offset: .44 }, { opacity: 1 }], { duration: 1190, delay: D, fill: 'both' });
        var X = function (x, y, a) { return 'translate(' + x + 'px,' + (y || 0) + 'px) rotate(' + (a || 0) + 'deg)'; };
        moto.animate([{ transform: X(-g * 1.5) }, { transform: X(-g * 1.5), offset: .089, easing: 'cubic-bezier(.15,.7,.3,1)' }, { transform: X(c), offset: .357 }, { transform: X(c), offset: .411, easing: 'ease-out' }, { transform: X(c, h * .02, -1.2), offset: .44, easing: 'ease-in-out' }, { transform: X(c, -h * .008, .4), offset: .479 }, { transform: X(c), offset: .51 }, { transform: X(c), offset: .552, easing: 'ease-in-out' }, { transform: X(c - g * .05), offset: .638, easing: 'cubic-bezier(.6,0,.85,.4)' }, { transform: X(w + g * .6, 0, -5) }], { duration: 2900, delay: D, fill: 'both' });
        // les traits de vitesse s'effacent quand le scooter est à l'arrêt
        [].forEach.call(moto.querySelectorAll('i'), function (e) { e.animate([{ opacity: .35 }, { opacity: .35, offset: .255 }, { opacity: 0, offset: .37 }, { opacity: 0, offset: .63 }, { opacity: .35, offset: .72 }, { opacity: .35 }], { duration: 2900, delay: D }); });
        if (F) dans(D - 15, function () { s.classList.add('route'); });
        dans(1190 + D, function () { s.classList.add('charge'); });
        dans(2820 + D, function () { pose(mail); });
      }
      if (film) { film.currentTime = 0; film.onplaying = function () { s.classList.add('film'); }; film.onended = route; (function suit() { if (suite) return; if (film.currentTime > .26) return route(); requestAnimationFrame(suit); })(); film.onerror = route; var j = film.play(); if (j && j.catch) j.catch(route); dans(4000, route); } else dans(200, route);
    }
    // la petite bande qui reste
    function pose(mail) {
      moto.getAnimations().forEach(function (a) { a.cancel(); });
      s.style.height = s.offsetHeight + 'px'; s.offsetHeight; s.classList.add('court', 'charge'); s.classList.remove('film');
      dit.innerHTML = '<strong>Votre brief est bien parti.</strong><p>On vous répond <b>sous 48h</b> sur <span></span></p>'; dit.querySelector('span').textContent = mail;
      s.style.height = (tel ? fin.offsetHeight + 196 : Math.max(280, Math.min(380, innerWidth * .19))) + 'px';
      if (!calme) moto.animate([{ transform: 'translateX(' + -(moto.offsetLeft + moto.offsetWidth * 1.2) + 'px)' }, { transform: 'none' }], { duration: 1500, easing: 'cubic-bezier(.2,.75,.25,1)', fill: 'backwards' });
      dans(calme ? 0 : 900, function () { s.classList.add('dit'); });
    }
    fin.querySelector('button').addEventListener('click', function () {
      minut.forEach(clearTimeout); minut = []; dispatchEvent(new Event('brief-nouveau'));
      [colis, colis.lastChild].forEach(function (e) { e.getAnimations().forEach(function (a) { a.cancel(); }); });
      s.classList.remove('dit', 'court', 'charge', 'route', 'ferme', 'film'); l.hidden = true;
      var h0 = s.offsetHeight; s.style.height = ''; var h1 = s.offsetHeight; s.style.height = h0 + 'px'; s.offsetHeight; s.style.height = h1 + 'px'; cale();
      setTimeout(function () { s.style.height = ''; var p = s.querySelector('.bf input'); if (p && !tel) p.focus({ preventScroll: true }); }, calme ? 0 : 750);
    });
    addEventListener('brief-bientot', charge); addEventListener('brief-parti', function (e) { parti(e.detail); });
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
