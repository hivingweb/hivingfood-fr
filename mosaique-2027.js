/* Accueil 2027 : la pizza ronde à partager (essai). Voir mosaique-2027.css.
   1. La pizza, il reste la part de la marque.
   2. Au premier défilement, chacun repart avec sa part (petit film 3D joué dans le disque), « Votre part » grandit jusqu'à remplir l'écran de vert, le blanc prend la suite en s'ouvrant en rond et le site commence, avec le sommaire.
      Tout avance seul et ne se joue qu'une fois. Ensuite la pizza et le sommaire sont deux pages posées l'une sous l'autre, et comme tout le monde s'est servi, il ne reste que « Votre part » dans le rond. */
(function () {
  var mz = document.getElementById('mosaique'); if (!mz) return;
  var q = function (s) { return mz.querySelector(s); }, scene = q('.mz-s'), txt = q('.mz-t'), pz = q('.mz-p'), film = q('.mz-film'), vert = q('.mz-l'), plein = q('.mz-l i'), vv = q('.mz-l svg'), menu = q('.mz-m'), tete = q('.mz-tt'), barre = document.getElementById('top'), champ = q('.mz-i'), mot = q('.mz-n'), carton = q('.mz-carton');
  var calme = matchMedia('(prefers-reduced-motion: reduce)').matches;
  // chaque part : sa direction vers l'extérieur de la pizza, et son retard à l'arrivée
  var PARTS = { h: [-60, 0], t: [0, .12], r: [120, .24], b: [180, .36], g: [240, .48] };
  // les ingrédients, composés à la main comme sur une affiche : [nom, x, y, taille, rotation, opacité].
  // x, y et taille sont comptés en rayons de pizza depuis son centre. Plus c'est loin, plus c'est petit et transparent.
  // Rien de plus gros que la tomate. Un seul élan, qui part du haut de la pizza et s'envole au-dessus du titre, et un citron tombé tout seul. Volontairement pas symétrique.
  var LANCER = [
    ['tomate', -3.3, -1.03, .12, 20, .2], ['fromage', -2.74, -1.27, .17, 24, .34], ['piment', -2.3, -1, .26, 38, .48], ['basilic', -1.82, -1.2, .2, 96, .68],
    ['fraise', -1.66, -.55, .28, 34, .92], ['tomate', -1.3, -1, .36, -14, 1], ['champignon', -1.25, -.27, .24, -26, 1], ['basilic', -.74, -1.12, .32, -30, 1],
    ['basilic', -1.93, .7, .16, 205, .5], ['crevette', -1.45, .4, .3, 20, .95], ['citron', -1.06, .93, .23, 14, 1]];
  var LANCERTEL = [
    ['tomate', .88, -2.08, .16, 20, .28], ['basilic', -.96, .95, .15, 205, .55], ['fraise', .74, -1.22, .2, 30, .85], ['tomate', -.3, -1.2, .25, -14, 1],
    ['basilic', -.87, -.98, .27, -30, 1], ['citron', .84, .96, .24, 14, 1], ['piment', .5, 1.19, .2, -20, .9]];
  var grains = [];
  // le sommaire : une mosaïque, sans aliments autour (ils restent sur le premier écran)
  var cases = [].slice.call(mz.querySelectorAll('.mz-k')), bas = q('.mz-bas'), k;
  for (k in PARTS) PARTS[k].el = q('[data-p="' + k + '"]');

  var c = function (a, b, t) { return Math.max(0, Math.min(1, (t - a) / (b - a))); }, m = function (a, b, x) { return a + (b - a) * x; },
    io = function (x) { return x < .5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2; }, out = function (x) { return 1 - Math.pow(1 - x, 3); },
    rebond = function (x) { return 1 + 2.1 * Math.pow(x - 1, 3) + 1.1 * Math.pow(x - 1, 2); };

  var W, H, T, tel, D, u, cx, cy, haut = 0, fait = false;
  function mesure() {
    var vide = mz.classList.contains('vide');
    W = scene.clientWidth; tel = W <= 800; T = barre ? barre.offsetHeight : 84; mz.style.setProperty('--mh', T + 'px'); H = fait ? (scene.clientHeight + T) / 2 : scene.clientHeight;
    if (tel) { var b = txt.offsetTop + txt.offsetHeight, r = H - b; D = Math.round(Math.min(W - 64, r - 72, 520)); cx = W / 2; cy = b + r / 2; if (vide) { D = Math.min(D, r - 150, W - 120); cy = b + 98 + D / 2; } }
    else { D = Math.round(Math.min(W * .32, (H - T) * (vide ? .6 : .68))); cx = W - Math.max(40, Math.min(W * .06, 130)) - D / 2; cy = T + (H - T) / 2 + (vide ? D * .06 : 0); }
    u = D / 940; pz.style.left = cx - D / 2 + 'px'; pz.style.top = cy - D / 2 + 'px'; pz.style.width = pz.style.height = D + 'px';
    vv.style.left = pz.style.left; vv.style.top = pz.style.top; vv.style.width = vv.style.height = D + 'px';
    mot.style.left = cx + 'px'; mot.style.top = cy - D / 2 - (tel ? 46 : Math.max(48, D * .13)) + 'px';
    // une fois les pizzas parties, le carton fermé prend exactement la place du rond, son bras sort du bas de l'écran
    var kh = cy - D * .485; carton.style.left = cx - D / 2 + 'px'; carton.style.width = D + 'px'; carton.style.top = kh + 'px'; carton.style.height = H - kh + 'px';
    haut = mz.getBoundingClientRect().top + scrollY; seme();
  }

  // chaque ingrédient est posé à sa place, sauf s'il toucherait un texte ou la barre du haut
  function seme() {
    var R = D / 2, o = scene.getBoundingClientRect(), zones = [], r = document.createRange();
    [].forEach.call(txt.querySelectorAll('h1,p,p b'), function (s) { [].forEach.call(s.childNodes, function (x) { if (x.nodeType !== 3) return; r.selectNodeContents(x); [].forEach.call(r.getClientRects(), function (b) { if (b.width > 4) zones.push(b); }); }); });
    [].forEach.call(txt.querySelectorAll('.mz-b'), function (b) { zones.push(b.getBoundingClientRect()); });
    if (mot.offsetWidth) zones.push(mot.getBoundingClientRect(), carton.getBoundingClientRect());
    var vide = mz.classList.contains('vide'), liste = (tel ? vide ? [] : LANCERTEL : LANCER).map(function (L, i) { return { f: L[0], x: L[1] * R * (vide ? 1.16 : 1), y: L[2] * R, z: L[3] * R, a: L[4], o: L[5], n: i }; }).filter(function (g) {
      var x = cx + g.x, y = cy + g.y, j = g.z / 2 + (tel ? 4 : 10);
      return y > T + g.z / 2 && (!fait || y < H - g.z / 2 - 6) && !zones.some(function (b) { return x > b.left - o.left - j && x < b.right - o.left + j && y > b.top - o.top - j && y < b.bottom - o.top + j; });
    });
    while (champ.children.length > liste.length) champ.lastChild.remove();
    while (champ.children.length < liste.length) champ.appendChild(document.createElement('span')).appendChild(new Image()).alt = '';
    grains = liste.map(function (g, i) { var s = champ.children[i], im = s.firstChild, u2 = 'assets/mosaique/ing-' + g.f + '.webp?v=3'; if (im.getAttribute('src') !== u2) im.src = u2; im.style.animationDelay = -(i * 1.7 % 5) + 's'; im.style.animationDuration = 4 + i % 3 * 1.3 + 's'; s.style.width = s.style.height = g.z + 'px'; g.el = s; return g; });
  }

  // le quartier « votre part », agrandi autour de son milieu pendant qu'il glisse vers le centre de l'écran
  function forme(e) {
    var R = D / 2, mx = cx + R * .63 * Math.cos(Math.PI / 6), my = cy - R * .63 * .5, nx = m(mx, W / 2, e), ny = m(my, H / 2, e), K = Math.hypot(W, H) / 2 / (R * .3) * 1.04, k = Math.exp(Math.log(Math.max(K, 1.5)) * e), P = [[cx, cy]], i, a;
    for (i = 0; i <= 14; i++) { a = i / 14 * Math.PI / 3; P.push([cx + R * Math.cos(a), cy - R * Math.sin(a)]); }
    return { nx: nx, ny: ny, mx: mx, my: my, k: k, clip: 'polygon(' + P.map(function (q) { return (nx + (q[0] - mx) * k).toFixed(1) + 'px ' + (ny + (q[1] - my) * k).toFixed(1) + 'px'; }).join(',') + ')' };
  }
  function quartier(g) {
    var F = forme(io(g)), R = D / 2; plein.style.clipPath = g >= 1 ? 'none' : F.clip;
    vv.style.transformOrigin = F.mx - cx + R + 'px ' + (F.my - cy + R) + 'px'; vv.style.transform = 'translate(' + (F.nx - F.mx) + 'px,' + (F.ny - F.my) + 'px) scale(' + F.k + ')'; vv.style.opacity = 1 - c(0, .45, g);
  }
  // le blanc s'ouvre en rond depuis le milieu de l'écran, comme une assiette
  function blanc(h) { menu.style.clipPath = h >= 1 ? 'none' : 'circle(' + (Math.hypot(W, H) / 2 * 1.02 * io(h)).toFixed(1) + 'px at ' + W / 2 + 'px ' + (H / 2 - T) + 'px)'; }

  // où on en est : 0 la pizza, 1 le film, 2 le vert puis le blanc, 3 le sommaire. g : le vert, h : le blanc, s : le sommaire
  var etape = 0, g = 0, h = 0, s = 0, pa = 0, arrive = 9, t0 = null, depuis = 0, pret = false, avant = 0, attend = 0, tourne = false, sans = false, dep = 0, FILM = 1.42, QUITTE = .75, ouvert = 0;
  var ou = function () { return (scrollY - haut) / H; }; // combien d'écrans on a descendus
  function versVert() { etape = 2; }
  function va(y) { if (window.hvLenis) hvLenis.scrollTo(y, { immediate: true, force: true }); else scrollTo({ top: y, behavior: 'instant' }); }
  function page2() { return Math.round(haut + H - T); } // là où le sommaire est posé sous la barre du haut
  // l'animation est passée : la scène se déplie en deux pages, à la même hauteur, donc rien ne bouge à l'écran
  function deplie(vide) {
    if (fait) return; fait = true; etape = 3; g = h = 1; range(); mz.classList.add('fait'); if (vide) mz.classList.add('vide');
    mesure(); if (ouvert && scrollY < page2()) va(page2());
  }
  function lance(n) {
    if (calme || ou() > QUITTE) { arrive = 9; return versVert(); }
    if (!attend) attend = n; if (arrive < 1.5) return; if (!pret && n - attend < 250) return; attend = 0; arrive = 9; etape = 1; depuis = n;
    sans = !pret; if (sans) return; // le film n'est pas là : les parts s'en vont toutes seules, la pizza ne reste jamais figée
    film.playbackRate = 1; var j = film.play(); if (j && j.catch) j.catch(function () { sans = true; });
  }
  function range() { film.pause(); film.style.opacity = 0; try { film.currentTime = 0; } catch (e) {} }

  function avance(n) {
    var dt = Math.min(.05, Math.max(0, (n - avant) / 1000)), S = ou(), veut = S > .012, vers = function (a, b, d) { return a < b ? Math.min(b, a + d) : Math.max(b, a - d); }; avant = n;
    if (fait) { s = vers(s, 1, dt / 1.4); dessine(); return s < 1; }
    if (veut && !ouvert) ouvert = n; else if (!veut && etape === 0) ouvert = 0;
    if (veut && etape === 0) lance(n); else if (!veut) attend = 0;
    if (etape === 1) {
      if (!sans && n - depuis > 500 && !film.currentTime) { sans = true; film.pause(); }
      if (!sans && film.currentTime > 0) { film.style.opacity = 1; film.playbackRate = Math.min(1.5, 1 + Math.max(0, S - .2)); } // plus on descend vite, plus le film va vite
      if (sans) dep = vers(dep, 1, dt / (.9 - Math.min(.4, S * .5)));
      if (!veut) { range(); etape = 0; dep = 0; }
      else if (S > QUITTE || n - depuis > 3600 || (sans ? dep >= .8 : film.ended || film.currentTime >= FILM)) versVert();
    }
    if (veut) dt *= 1 + Math.min(1.1, Math.max(0, S - .45) * 2.2); // qui descend vite voit tout s'enchaîner plus vite
    if (etape >= 2) {
      if (sans && dep < 1 && veut) dep = vers(dep, 1, dt / .7); if (g === 1 || !veut) dep = 0;
      if (veut) { g = vers(g, 1, dt / .42); if (g === 1) { etape = 3; if (film.style.opacity === '1') range(); } }
      else { if (film.style.opacity === '1') range(); if (h < .35) g = vers(g, 0, dt / .4); if (g === 0) etape = 0; }
    }
    if (veut) { if (g > .78) h = vers(h, 1, dt / .45); if (h > .62) s = vers(s, 1, dt / 1.4); if (h === 1 || n - ouvert > 6000) deplie(true); }
    else { s = vers(s, 0, dt / .3); if (s < .5) h = vers(h, 0, dt / .35); }
    pa = vers(pa, etape > 0 && veut ? 1 : 0, dt / .9);
    dessine();
    return attend > 0 || etape === 1 || etape === 2 || (veut ? g < 1 || h < 1 || s < 1 || pa < 1 : g > 0 || h > 0 || pa > 0 || s > 0);
  }
  function boucle(n) { if (avance(n)) requestAnimationFrame(boucle); else tourne = false; }
  function reveille() { if (!tourne) { tourne = true; requestAnimationFrame(function (n) { avant = n - 16; boucle(n); }); } }

  function decor() {
    var k;
    for (k in PARTS) { var P = PARTS[k], d = P[1], z = (1 - rebond(c(.1 + d, .95 + d, arrive))) * 480 * D / 940 + Math.pow(c(P[1] * .7, P[1] * .7 + .66, dep), 2.2) * Math.max(W, H) * .9, a = P[0] * Math.PI / 180; P.el.style.transform = 'translate3d(' + Math.sin(a) * z + 'px,' + -Math.cos(a) * z + 'px,0)'; }
    q('.mz-p .mz-v').style.opacity = c(1.3, 1.65, arrive);
    // les ingrédients sont lancés depuis la pizza, puis emportés par le mouvement
    var part = Math.pow(pa, 1.5);
    grains.forEach(function (G) { var d = G.n % 5 * .07, e = out(c(.85 + d, 1.85 + d, arrive)), q2 = m(.45, 1, e) + part * .8; G.el.style.transform = 'translate3d(' + (cx + G.x * q2 - G.z / 2) + 'px,' + (cy + G.y * q2 - G.z / 2) + 'px,0) rotate(' + (G.a + (1 - e) * -70 + part * 50) + 'deg) scale(' + m(.4, 1, e) + ')'; G.el.style.opacity = G.o * c(0, .35, e) * Math.pow(1 - part, 2.5); });
  }
  function dessine() {
    var k;
    if (fait) { vert.style.visibility = 'hidden'; menu.style.visibility = 'visible'; menu.style.clipPath = 'none'; champ.style.visibility = pz.style.visibility = txt.style.visibility = ''; arrive = 9; pa = dep = 0; decor(); cases_(); return; }
    decor();
    champ.style.visibility = pz.style.visibility = txt.style.visibility = g >= 1 ? 'hidden' : '';
    vert.style.visibility = g > 0 && h < 1 ? 'visible' : 'hidden'; if (g > 0) quartier(g);

    // le blanc s'ouvre sur le sommaire : les cases se dévoilent une à une
    menu.style.visibility = h > 0 ? 'visible' : 'hidden'; if (!h) return; blanc(h);
    cases_();
  }
  function cases_() {
    var w0 = out(c(0, .35, s)); tete.style.opacity = w0; tete.style.transform = 'translateY(' + (1 - w0) * 50 + 'px)';
    cases.forEach(function (b, i) { var p = io(c(i * .06, .42 + i * .06, s)), r = (1 - p) * 100 + '%', o = [0, 0, 0, 0]; o[i % 2 ? 0 : 2] = r; b.style.clipPath = p >= 1 ? 'none' : 'inset(' + o.join(' ') + ')'; b.style.setProperty('--z', m(1.25, 1, p)); });
  }

  function tout() { mesure(); dessine(); reveille(); }
  // les cinq parts arrivent une fois les images prêtes, seulement si la page s'ouvre en haut
  function joue(n) { if (arrive === 9) return; if (t0 === null) t0 = n; arrive = (n - t0) / 1000; if (arrive >= 2.6) arrive = 9; dessine(); if (arrive < 2.6) requestAnimationFrame(joue); }
  mesure();
  if (calme || ou() > .012 || location.hash) { s = 1; deplie(!calme); dessine(); }
  else {
    arrive = 0; dessine();
    var go = function () { if (go.ok) return; go.ok = true; requestAnimationFrame(joue); };
    Promise.all(Object.keys(PARTS).map(function (k) { var i = PARTS[k].el; return i.decode ? i.decode().catch(function () {}) : 0; })).then(go); setTimeout(go, 2000);
  }
  // le film se charge tout de suite, pour être prêt au premier défilement
  function charge() {
    if (fait || charge.ok) return; charge.ok = true; film.src = 'assets/mosaique/' + (pz.offsetWidth * (devicePixelRatio || 1) > 1150 ? 'partage-1600' : 'partage-1080') + '.mp4?v=4'; film.muted = true;
    var j = film.play(), fini = function () { if (etape !== 1) { film.pause(); try { film.currentTime = 0; } catch (e) {} } pret = true; }; if (j && j.then) j.then(fini, function () { if (film.readyState > 2) fini(); else film.addEventListener('canplay', fini, { once: true }); }); else film.addEventListener('canplay', fini, { once: true });
  }
  // « Descendez » emmène juste après le sommaire
  bas.addEventListener('click', function (e) { e.preventDefault(); scrollTo({ top: haut + mz.offsetHeight - T, behavior: calme ? 'auto' : 'smooth' }); });
  tout();
  // tant que l'animation joue, on reste sur la scène. Un lien cliqué passe quand même
  var geste = -1e4, doigt = 0, sens = 0, vol = 0, yv = 0, t1 = 0, o = { capture: true, passive: false };
  function stoppe(e) { if (e.cancelable) e.preventDefault(); e.stopImmediatePropagation(); }
  function retenu() { return !fait && !calme && ou() > .012 && scrollY >= page2() - H * .1; }
  // ensuite, un coup de molette suffit pour passer de la pizza au sommaire, et du sommaire à la pizza
  function glisse(y) { sens = y > scrollY ? 1 : -1; vol = performance.now() + 750; hvLenis.scrollTo(y, { duration: .7 }); }
  var souris = matchMedia('(hover:hover) and (min-width:801px)').matches && !calme;
  addEventListener('wheel', function (e) {
    geste = performance.now(); if (e.ctrlKey || document.body.style.overflow === 'hidden') return; if (retenu() && e.deltaY > 0) return stoppe(e);
    if (!fait || !souris || !window.hvLenis || Math.abs(e.deltaY) < 2) return; var d = e.deltaY > 0 ? 1 : -1, y = scrollY, y1 = page2();
    if (geste < vol && d === sens) return stoppe(e);
    if (d < 0 && y <= y1 + 2 && y > haut + 2) { stoppe(e); glisse(haut); } else if (d > 0 && y < y1 - 2) { stoppe(e); glisse(y1); }
  }, o);
  addEventListener('touchstart', function (e) { doigt = e.touches[0].clientY; }, { passive: true, capture: true });
  addEventListener('touchmove', function (e) { geste = performance.now(); if (retenu() && e.touches.length === 1 && e.touches[0].clientY < doigt) stoppe(e); }, o);
  addEventListener('keydown', function () { geste = performance.now(); }, true);
  addEventListener('click', function () { geste = -1e4; }, true);
  addEventListener('scroll', function () {
    if (!fait && !calme && scrollY > page2() && performance.now() - geste < 1500) va(page2());
    if (fait && souris && window.hvLenis) { var d = scrollY > yv ? 1 : -1; yv = scrollY; clearTimeout(t1); t1 = setTimeout(function () { var y = scrollY, y1 = page2(); if (y > haut + 2 && y < y1 - 2 && hvLenis.isScrolling !== 'smooth' && performance.now() > vol) glisse(d > 0 ? y1 : haut); }, 170); }
  }, { passive: true });
  addEventListener('scroll', reveille, { passive: true }); addEventListener('resize', tout); addEventListener('load', function () { tout(); }); charge();
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(tout);
})();
