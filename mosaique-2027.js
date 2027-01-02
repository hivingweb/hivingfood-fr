/* Accueil 2027 : la pizza ronde à partager (essai). Voir mosaique-2027.css.
   1. La pizza, il reste la part de la marque.
   2. Au premier défilement, chacun repart avec sa part (petit film 3D joué dans le disque), « Votre part » grandit jusqu'à remplir l'écran de vert, le blanc prend la suite en s'ouvrant en rond et le site commence, avec le sommaire.
      Tout avance seul et se joue toujours, même si on descend vite. Ce n'est coupé que si on quitte la scène. */
(function () {
  var mz = document.getElementById('mosaique'); if (!mz) return;
  var q = function (s) { return mz.querySelector(s); }, scene = q('.mz-s'), txt = q('.mz-t'), pz = q('.mz-p'), film = q('.mz-film'), vert = q('.mz-l'), plein = q('.mz-l i'), vv = q('.mz-l svg'), menu = q('.mz-m'), tete = q('.mz-tt'), barre = document.getElementById('top'), champ = q('.mz-i');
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
  // le sommaire : une mosaïque, et des aliments posés par rapport aux cases : [nom, case, x, y dans la case, taille, rotation, opacité]
  // jamais sur les photos, seulement dans le blanc autour du titre. Un seul gros, les autres s'effacent en s'éloignant
  // la taille est comptée en centièmes de la largeur (ordinateur) ou de la largeur d'une case double (téléphone)
  var cases = [].slice.call(mz.querySelectorAll('.mz-k')), bas = q('.mz-bas'), vol = q('.mz-vol'), plats = [], k;
  var VOL = [
    ['cerises', 'x', .855, .57, 6, -12, 1], ['macaron', 'x', .94, .2, 4.2, 14, .7], ['cookie', 'x', .735, .84, 3.8, 10, .6], ['donut', 'x', .605, .69, 2.6, -16, .35]];
  var VOLTEL = [
    ['cerises', 'x', .875, .33, 10.5, -12, 1], ['macaron', 'x', .955, .1, 5.4, 14, .5], ['cookie', 'x', .735, .17, 5.6, 10, .55]];
  for (k in PARTS) PARTS[k].el = q('[data-p="' + k + '"]');

  var c = function (a, b, t) { return Math.max(0, Math.min(1, (t - a) / (b - a))); }, m = function (a, b, x) { return a + (b - a) * x; },
    io = function (x) { return x < .5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2; }, out = function (x) { return 1 - Math.pow(1 - x, 3); },
    rebond = function (x) { return 1 + 2.1 * Math.pow(x - 1, 3) + 1.1 * Math.pow(x - 1, 2); };

  var W, H, T, tel, D, u, cx, cy, haut = 0;
  function mesure() {
    W = scene.clientWidth; H = scene.clientHeight; tel = W <= 800; T = barre ? barre.offsetHeight : 84; mz.style.setProperty('--mh', T + 'px');
    if (tel) { var b = txt.offsetTop + txt.offsetHeight, r = H - b; D = Math.round(Math.min(W - 40, r - 44, 560)); cx = W / 2; cy = b + r / 2; }
    else { D = Math.round(Math.min(W * .352, (H - T) * .74)); cx = W - 40 - D / 2; cy = T + (H - T) / 2; }
    u = D / 940; pz.style.left = cx - D / 2 + 'px'; pz.style.top = cy - D / 2 + 'px'; pz.style.width = pz.style.height = D + 'px';
    vv.style.left = pz.style.left; vv.style.top = pz.style.top; vv.style.width = vv.style.height = D + 'px';
    garnit(); haut = mz.getBoundingClientRect().top + scrollY; seme(); chutes();
  }

  // chaque ingrédient est posé à sa place, sauf s'il toucherait un texte ou la barre du haut
  function seme() {
    var R = D / 2, o = scene.getBoundingClientRect(), zones = [], r = document.createRange();
    [].forEach.call(txt.querySelectorAll('h1,p,p b'), function (s) { [].forEach.call(s.childNodes, function (x) { if (x.nodeType !== 3) return; r.selectNodeContents(x); [].forEach.call(r.getClientRects(), function (b) { if (b.width > 4) zones.push(b); }); }); });
    [].forEach.call(txt.querySelectorAll('.mz-b'), function (b) { zones.push(b.getBoundingClientRect()); });
    var liste = (tel ? LANCERTEL : LANCER).map(function (L, i) { return { f: L[0], x: L[1] * R, y: L[2] * R, z: L[3] * R, a: L[4], o: L[5], n: i }; }).filter(function (g) {
      var x = cx + g.x, y = cy + g.y, j = g.z / 2 + (tel ? 4 : 10);
      return y > T + g.z / 2 && !zones.some(function (b) { return x > b.left - o.left - j && x < b.right - o.left + j && y > b.top - o.top - j && y < b.bottom - o.top + j; });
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

  // les aliments du sommaire, accrochés à leur case pour tomber juste sur tous les écrans
  function garnit() {
    var haute = getComputedStyle(cases[5]).display !== 'none', L = haute ? VOLTEL : VOL, u3 = haute ? Math.min(W, H * .62) : Math.min(W, H * 1.75);
    while (vol.children.length > L.length) vol.lastChild.remove();
    while (vol.children.length < L.length) vol.appendChild(document.createElement('span')).appendChild(new Image()).alt = '';
    plats = L.map(function (P, i) {
      var b = P[1] === 'x' ? tete : q('.mz-k[data-c=' + P[1] + ']'), s2 = vol.children[i], im = s2.firstChild, a = 'assets/mosaique/plat-' + P[0] + '.webp', z = P[4] / 100 * u3;
      if (im.getAttribute('src') !== a) im.src = a; im.style.animationDelay = -(i * 1.3 % 5) + 's'; im.style.animationDuration = 4.2 + i % 3 * 1.1 + 's'; s2.style.width = s2.style.height = z + 'px';
      return { el: s2, x: b.offsetLeft + P[2] * b.offsetWidth, y: b.offsetTop + P[3] * b.offsetHeight, z: z, a: P[5], o: P[6], cote: haute, n: i };
    });
  }

  // où on en est : 0 la pizza, 1 le film, 2 le vert puis le blanc, 3 le sommaire. g : le vert, h : le blanc, s : le sommaire
  var etape = 0, g = 0, h = 0, s = 0, pa = 0, arrive = 9, t0 = null, depuis = 0, pret = false, avant = 0, attend = 0, tourne = false, sans = false, dep = 0, FILM = 2.1, QUITTE = .75;
  var ou = function () { return (scrollY - haut) / H; }; // combien d'écrans on a descendus
  function versVert() { etape = 2; }
  function lance(n) {
    if (calme || ou() > QUITTE) { arrive = 9; return versVert(); }
    if (!attend) attend = n; if (arrive < 1.5) return; if (!pret && n - attend < 250) return; attend = 0; arrive = 9; etape = 1; depuis = n;
    sans = !pret; if (sans) return; // le film n'est pas là : les parts s'en vont toutes seules, la pizza ne reste jamais figée
    film.playbackRate = tel ? 1.2 : 1; var j = film.play(); if (j && j.catch) j.catch(function () { sans = true; });
  }
  function range() { film.pause(); film.style.opacity = 0; try { film.currentTime = 0; } catch (e) {} }

  function avance(n) {
    var dt = Math.min(.05, Math.max(0, (n - avant) / 1000)), S = ou(), veut = S > .012, vers = function (a, b, d) { return a < b ? Math.min(b, a + d) : Math.max(b, a - d); }; avant = n;
    if (calme) { etape = veut ? 3 : 0; g = h = s = pa = veut ? 1 : 0; dessine(); return false; }
    if (veut && etape === 0) lance(n); else if (!veut) attend = 0;
    if (etape === 1) {
      if (!sans && n - depuis > 500 && !film.currentTime) { sans = true; film.pause(); }
      if (!sans && film.currentTime > 0) { film.style.opacity = 1; film.playbackRate = Math.min(2.4, (tel ? 1.2 : 1) + Math.max(0, S - .1) * 2.6); } // plus on descend vite, plus le film va vite
      if (sans) dep = vers(dep, 1, dt / (.9 - Math.min(.4, S * .5)));
      if (!veut) { range(); etape = 0; dep = 0; }
      else if (S > QUITTE || n - depuis > 3600 || (sans ? dep >= .8 : film.ended || film.currentTime >= FILM)) versVert();
    }
    if (veut) dt *= 1 + Math.min(1.1, Math.max(0, S - .45) * 2.2); // qui descend vite voit tout s'enchaîner plus vite
    if (etape >= 2) {
      if (sans && dep < 1 && veut) dep = vers(dep, 1, dt / .7); if (g === 1 || !veut) dep = 0;
      if (veut) { g = vers(g, 1, dt / .55); if (g === 1) { etape = 3; if (film.style.opacity === '1') range(); } }
      else { if (film.style.opacity === '1') range(); if (h < .35) g = vers(g, 0, dt / .4); if (g === 0) etape = 0; }
    }
    if (veut) { if (g > .86) h = vers(h, 1, dt / .6); if (h > .62) s = vers(s, 1, dt / 1.9); }
    else { s = vers(s, 0, dt / .3); if (s < .5) h = vers(h, 0, dt / .35); }
    pa = vers(pa, etape > 0 && veut ? 1 : 0, dt / .9);
    dessine();
    return attend > 0 || etape === 1 || etape === 2 || (veut ? g < 1 || h < 1 || s < 1 || pa < 1 : g > 0 || h > 0 || pa > 0 || s > 0);
  }
  function boucle(n) { if (avance(n)) requestAnimationFrame(boucle); else tourne = false; }
  function reveille() { tombe(); if (!tourne) { tourne = true; requestAnimationFrame(function (n) { avant = n - 16; boucle(n); }); } }

  function dessine() {
    var k;
    for (k in PARTS) { var P = PARTS[k], d = P[1], z = (1 - rebond(c(.1 + d, .95 + d, arrive))) * 480 * D / 940 + Math.pow(c(P[1] * .7, P[1] * .7 + .66, dep), 2.2) * Math.max(W, H) * .9, a = P[0] * Math.PI / 180; P.el.style.transform = 'translate3d(' + Math.sin(a) * z + 'px,' + -Math.cos(a) * z + 'px,0)'; }
    q('.mz-p .mz-v').style.opacity = c(1.3, 1.65, arrive);
    // les ingrédients sont lancés depuis la pizza, puis emportés par le mouvement
    var part = Math.pow(pa, 1.5);
    grains.forEach(function (G) { var d = G.n % 5 * .07, e = out(c(.85 + d, 1.85 + d, arrive)), q2 = m(.45, 1, e) + part * .8; G.el.style.transform = 'translate3d(' + (cx + G.x * q2 - G.z / 2) + 'px,' + (cy + G.y * q2 - G.z / 2) + 'px,0) rotate(' + (G.a + (1 - e) * -70 + part * 50) + 'deg) scale(' + m(.4, 1, e) + ')'; G.el.style.opacity = G.o * c(0, .35, e) * Math.pow(1 - part, 2.5); });
    champ.style.visibility = pz.style.visibility = txt.style.visibility = g >= 1 ? 'hidden' : '';
    vert.style.visibility = g > 0 && h < 1 ? 'visible' : 'hidden'; if (g > 0) quartier(g);

    // le blanc s'ouvre sur le sommaire : les cases se dévoilent une à une, les aliments jaillissent d'en bas, ou du côté sur téléphone pour ne pas passer sur les photos
    menu.style.visibility = h > 0 ? 'visible' : 'hidden'; if (!h) return; blanc(h);
    var w0 = out(c(0, .35, s)); tete.style.opacity = w0; tete.style.transform = 'translateY(' + (1 - w0) * 50 + 'px)';
    cases.forEach(function (b, i) { var p = io(c(i * .06, .42 + i * .06, s)), r = (1 - p) * 100 + '%', o = [0, 0, 0, 0]; o[i % 2 ? 0 : 2] = r; b.style.clipPath = p >= 1 ? 'none' : 'inset(' + o.join(' ') + ')'; b.style.setProperty('--z', m(1.25, 1, p)); });
    // puis, en descendant, ils partent un peu plus vite que la page
    var fuite = Math.max(0, ou() - (mz.offsetHeight - H) / H) * H;
    plats.forEach(function (P) {
      var d = .22 + P.n * .035, e = out(c(d, d + .5, s)), x = m(P.cote ? W * 1.15 : W / 2 + (P.x - W / 2) * .55, P.x, e), y = m(P.cote ? P.y : H * 1.1, P.y, e) - fuite * .03;
      P.el.style.transform = 'translate3d(' + (x - P.z / 2) + 'px,' + (y - P.z / 2) + 'px,0) rotate(' + (P.a + (1 - e) * (P.n % 2 ? 160 : -160)) + 'deg)'; P.el.style.opacity = P.o * c(0, .15, e);
    });
  }

  // plus bas dans la page, un ingrédient tombe entre deux blocs en tournant sur lui-même : [bloc, nom, place ordi, place téléphone]
  var CHUTES = calme ? [] : [['p-brief', 'tomate', .62, .6], ['p-idee', 'basilic', .6, .62]].map(function (L) { var e = document.createElement('i'); e.className = 'mz-chute'; e.setAttribute('aria-hidden', 'true'); document.body.appendChild(e); return { b: L[0], n: L[1], x: L[2], t: L[3], e: e, y: 0 }; });
  function chutes() { CHUTES.forEach(function (C) { var b = document.getElementById(C.b); C.ok = !!b && b.offsetHeight > 0; if (C.ok) { C.y = b.getBoundingClientRect().top + scrollY; C.e.style.left = W * (tel ? C.t : C.x) + 'px'; } }); tombe(); }
  function tombe() {
    CHUTES.forEach(function (C) {
      var a = (scrollY + H - C.y) / H, on = C.ok && a > -.3 && a < 1.5; C.e.style.display = on ? 'block' : 'none'; if (!on) return;
      if (!C.i) { C.i = 1; C.e.style.backgroundImage = 'url(assets/mosaique/chute-' + C.n + '.webp)'; }
      var f = ((Math.round((a - .62) * 22) % 24) + 24) % 24; C.e.style.backgroundPosition = f / 23 * 100 + '% 0'; C.e.style.transform = 'translate3d(0,' + (C.y + (a - .62) * H * .38) + 'px,0)';
    });
  }

  function tout() { mesure(); dessine(); reveille(); }
  // les cinq parts arrivent une fois les images prêtes, seulement si la page s'ouvre en haut
  function joue(n) { if (arrive === 9) return; if (t0 === null) t0 = n; arrive = (n - t0) / 1000; if (arrive >= 2.6) arrive = 9; dessine(); if (arrive < 2.6) requestAnimationFrame(joue); }
  mesure();
  if (ou() > .012 || location.hash) { if (ou() > .012) { etape = 3; g = h = s = pa = 1; } dessine(); }
  else if (!calme) {
    arrive = 0; dessine();
    var go = function () { if (go.ok) return; go.ok = true; requestAnimationFrame(joue); };
    Promise.all(Object.keys(PARTS).map(function (k) { var i = PARTS[k].el; return i.decode ? i.decode().catch(function () {}) : 0; })).then(go); setTimeout(go, 2000);
  }
  // le film se charge tout de suite, pour être prêt au premier défilement
  function charge() {
    if (calme || charge.ok) return; charge.ok = true; film.src = 'assets/mosaique/' + (tel ? 'partage-720' : 'partage-1080') + '.mp4?v=2'; film.muted = true;
    var j = film.play(), fini = function () { if (etape !== 1) { film.pause(); try { film.currentTime = 0; } catch (e) {} } pret = true; }; if (j && j.then) j.then(fini, function () { if (film.readyState > 2) fini(); else film.addEventListener('canplay', fini, { once: true }); }); else film.addEventListener('canplay', fini, { once: true });
  }
  // « Descendez » emmène juste après le sommaire
  bas.addEventListener('click', function (e) { e.preventDefault(); scrollTo({ top: haut + mz.offsetHeight - T, behavior: calme ? 'auto' : 'smooth' }); });
  tout();
  addEventListener('scroll', reveille, { passive: true }); addEventListener('resize', tout); addEventListener('load', function () { tout(); setTimeout(chutes, 1500); }); charge();
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(tout);
})();
