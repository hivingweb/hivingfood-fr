/* Accueil 2027 : la pizza ronde à partager (essai). Voir mosaique-2027.css.
   1. La pizza, il reste la part de la marque.
   2. Au premier défilement, chacun repart avec sa part (petit film 3D joué dans le disque), puis « Votre part » grandit jusqu'à remplir l'écran de vert et une main tend la part.
      Cette partie avance toute seule et se joue toujours, même si on descend vite. Elle n'est coupée que si on quitte la scène.
   3. En descendant encore, le vert se coupe en six carrés, le menu. Cette partie suit le défilement. */
(function () {
  var mz = document.getElementById('mosaique'); if (!mz) return;
  var q = function (s) { return mz.querySelector(s); }, scene = q('.mz-s'), txt = q('.mz-t'), pz = q('.mz-p'), film = q('.mz-film'), vert = q('.mz-l'), plein = q('.mz-l i'), vv = q('.mz-l svg'), menu = q('.mz-m'), fin = q('.mz-f'), main = q('.mz-h'), bras = q('.mz-tend'), suite = q('[data-suite]'), finT = q('.mz-f>div'), barre = document.getElementById('top'), champ = q('.mz-i');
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
  // place de chaque carré du menu : [colonne, ligne] sur ordinateur, puis sur téléphone
  var CARRES = { h: [0, 0, 0, 0], t: [1, 0, 1, 0], v: [2, 0, 1, 2], g: [0, 1, 0, 1], b: [1, 1, 1, 1], r: [2, 1, 0, 2] };
  var el = {}, k; for (k in CARRES) { var e = q('[data-c="' + k + '"]'); el[k] = { b: e, n: e.querySelector('.mz-n'), o: e.appendChild(document.createElement('i')) }; el[k].o.className = 'mz-o'; }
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
    main.style.height = (tel ? Math.min(W * 1.12, (H - T) * .64) : Math.max(H - T, W * .5625)) + 'px';
    finT.style.bottom = tel ? main.offsetHeight * .8 + 'px' : '';
    haut = mz.getBoundingClientRect().top + scrollY; seme(); chutes();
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

  // le quartier vert du disque, agrandi k fois autour de son milieu pendant qu'il glisse vers le centre de l'écran
  function quartier(g) {
    var R = D / 2, e = io(g), mx = cx + R * .63 * Math.cos(Math.PI / 6), my = cy - R * .63 * .5, nx = m(mx, W / 2, e), ny = m(my, H / 2, e), K = Math.hypot(W, H) / 2 / (R * .3) * 1.04, k = Math.exp(Math.log(Math.max(K, 1.5)) * e), P = [[cx, cy]], i, a;
    for (i = 0; i <= 14; i++) { a = i / 14 * Math.PI / 3; P.push([cx + R * Math.cos(a), cy - R * Math.sin(a)]); }
    plein.style.clipPath = g >= 1 ? 'none' : 'polygon(' + P.map(function (q) { return (nx + (q[0] - mx) * k).toFixed(1) + 'px ' + (ny + (q[1] - my) * k).toFixed(1) + 'px'; }).join(',') + ')';
    vv.style.transformOrigin = mx - cx + R + 'px ' + (my - cy + R) + 'px'; vv.style.transform = 'translate(' + (nx - mx) + 'px,' + (ny - my) + 'px) scale(' + k + ')'; vv.style.opacity = 1 - c(0, .45, g);
  }

  // où on en est : 0 la pizza, 1 le film, 2 le vert grandit, 3 tout est vert
  var etape = 0, g = 0, h = 0, s = 0, pa = 0, arrive = 9, t0 = null, depuis = 0, pret = false, avant = 0, attend = 0, tourne = false, FILM = 2.1, QUITTE = 1.95, main2 = false, lu = 0;
  var ou = function () { return (scrollY - haut) / H; }; // combien d'écrans on a descendus
  function versVert() { etape = 2; }
  function lance(n) {
    if (calme || ou() > QUITTE) { arrive = 9; return versVert(); }
    if (!attend) attend = n; if (arrive < 1.5) return; if (!pret && n - attend < 2500) return; attend = 0; arrive = 9; if (!pret) return versVert();
    etape = 1; depuis = n;
    film.playbackRate = tel ? 1.2 : 1; var j = film.play(); if (j && j.catch) j.catch(versVert);
  }
  function range() { film.pause(); film.style.opacity = 0; try { film.currentTime = 0; } catch (e) {} }

  function avance(n) {
    var dt = Math.min(.05, Math.max(0, (n - avant) / 1000)), S = ou(), veut = S > .012, vers = function (a, b, d) { return a < b ? Math.min(b, a + d) : Math.max(b, a - d); }; avant = n;
    if (calme) { etape = veut ? 3 : 0; g = h = pa = veut ? 1 : 0; s = c(.75, 1.4, S) > .4 ? 1 : 0; dessine(); return false; }
    if (veut && etape === 0) lance(n); else if (!veut) attend = 0;
    if (etape === 1) {
      if (film.currentTime > 0) film.style.opacity = 1;
      if (!veut) { range(); etape = 0; }
      else if (S > QUITTE || film.ended || film.currentTime >= FILM || n - depuis > 3600 || (n - depuis > 500 && !film.currentTime)) versVert();
    }
    if (etape >= 2) {
      if (veut) { g = vers(g, 1, dt / .55); if (g === 1) { etape = 3; if (film.style.opacity === '1') range(); } }
      else { if (film.style.opacity === '1') range(); if (h < .05) g = vers(g, 0, dt / .4); if (g === 0) etape = 0; }
    }
    var tend = veut && g > .72; if (tend && !main2) { main2 = true; if (bras.readyState > 2 && S < QUITTE) { bras.currentTime = 0; bras.playbackRate = tel ? 1.1 : 1; var jb = bras.play(); main.classList.add('film'); if (jb && jb.catch) jb.catch(function () { main.classList.remove('film'); }); } } else if (!tend && main2 && h < .05) { main2 = false; main.classList.remove('film'); bras.pause(); }
    h = vers(h, tend ? 1 : 0, dt / (veut ? .95 : .22)); pa = vers(pa, etape > 0 && veut ? 1 : 0, dt / .9);
    lu = h === 1 ? lu + dt : h === 0 ? 0 : lu; // le temps de lire avant le menu
    s = vers(s, g === 1 && veut && (lu > 1.1 || S > QUITTE) ? c(.75, 1.5, S) : 0, dt / .75);
    dessine();
    return attend > 0 || (veut && lu < 1.2) || etape === 1 || etape === 2 || (veut ? g < 1 || h < 1 || pa < 1 || Math.abs(s - c(.75, 1.5, S)) > .0005 : g > 0 || h > 0 || pa > 0 || s > 0);
  }
  function boucle(n) { if (avance(n)) requestAnimationFrame(boucle); else tourne = false; }
  function reveille() { tombe(); if (!tourne) { tourne = true; requestAnimationFrame(function (n) { avant = n - 16; boucle(n); }); } }

  function dessine() {
    var k;
    for (k in PARTS) { var P = PARTS[k], d = P[1], z = (1 - rebond(c(.1 + d, .95 + d, arrive))) * 480 * D / 940, a = P[0] * Math.PI / 180; P.el.style.transform = 'translate3d(' + Math.sin(a) * z + 'px,' + -Math.cos(a) * z + 'px,0)'; }
    q('.mz-p .mz-v').style.opacity = c(1.3, 1.65, arrive);
    // les ingrédients sont lancés depuis la pizza, puis emportés par le mouvement
    var part = Math.pow(pa, 1.5);
    grains.forEach(function (G) { var d = G.n % 5 * .07, e = out(c(.85 + d, 1.85 + d, arrive)), q2 = m(.45, 1, e) + part * .8; G.el.style.transform = 'translate3d(' + (cx + G.x * q2 - G.z / 2) + 'px,' + (cy + G.y * q2 - G.z / 2) + 'px,0) rotate(' + (G.a + (1 - e) * -70 + part * 50) + 'deg) scale(' + m(.4, 1, e) + ')'; G.el.style.opacity = G.o * c(0, .35, e) * Math.pow(1 - part, 2.5); });
    champ.style.visibility = pz.style.visibility = txt.style.visibility = g >= 1 ? 'hidden' : '';
    vert.style.visibility = g > 0 && s === 0 ? 'visible' : 'hidden'; if (g > 0) quartier(g);

    // la main tend la part, puis se retire quand on continue
    var x = rebond(c(0, .9, h)), y = io(c(0, .38, s)), v = c(.3, 1, h) * (1 - c(0, .26, s)); x = h ? 1 - x + y * 1.1 : 1;
    fin.style.visibility = h > 0 && s < .4 ? 'visible' : 'hidden'; fin.classList.toggle('on', h > .5 && s < .1);
    if (main.classList.contains('film')) x = h < 1 && main2 ? 0 : x; main.style.transform = 'translate3d(' + x * 62 + '%,' + x * 26 + '%,0)'; finT.style.opacity = v; finT.style.transform = 'translateY(' + ((1 - out(c(.3, 1, h))) * 30 - y * 30) + 'px)';

    // le vert se coupe en six, chaque carré glisse et découvre sa photo
    menu.style.visibility = s > 0 ? 'visible' : 'hidden'; if (!s) return;
    var fl = W / (tel ? 2 : 3), fh = (H - T) / (tel ? 3 : 2), ec = (tel ? 5 : 8) * io(c(.1, .36, s)) * (1 - io(c(.84, 1, s)));
    for (k in CARRES) {
      var C = CARRES[k], i = tel ? C[2] : C[0], j = tel ? C[3] : C[1], x0 = Math.round(i * fl), y0 = Math.round(j * fh), b = el[k].b.style, r = (i + j) * .05, w = io(c(.38 + r, .7 + r, s));
      b.left = x0 + 'px'; b.top = y0 + 'px'; b.width = Math.round(i * fl + fl) - x0 + 'px'; b.height = Math.round(j * fh + fh) - y0 + 'px'; b.clipPath = ec ? 'inset(' + ec / 2 + 'px)' : 'none';
      el[k].o.style.transform = 'translateY(' + (k === 'v' ? 0 : -101 * w) + '%)'; if (k === 'v') { el.v.o.style.display = 'none'; el.v.b.firstChild.style.opacity = w; }
      el[k].n.style.transform = 'translateY(' + (101 - 101 * out(c(.62 + r, .88 + r, s))) + '%)';
    }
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
  if (ou() > .012 || location.hash) { if (ou() > .012) { etape = 3; g = h = pa = 1; lu = 9; main2 = true; s = c(.75, 1.5, ou()); } dessine(); }
  else if (!calme) {
    arrive = 0; dessine();
    var go = function () { if (go.ok) return; go.ok = true; requestAnimationFrame(joue); };
    Promise.all(Object.keys(PARTS).map(function (k) { var i = PARTS[k].el; return i.decode ? i.decode().catch(function () {}) : 0; })).then(go); setTimeout(go, 2000);
  }
  // le film se charge après la page, et seulement s'il va servir
  function charge() {
    if (calme || charge.ok) return; charge.ok = true; bras.muted = true; bras.preload = 'auto'; bras.src = 'assets/mosaique/tendre-' + (tel ? '720' : '1080') + '.mp4?v=1'; bras.load(); film.src = 'assets/mosaique/' + (tel ? 'partage-720' : 'partage-1080') + '.mp4?v=2'; film.muted = true;
    var j = film.play(), fini = function () { if (etape !== 1) { film.pause(); try { film.currentTime = 0; } catch (e) {} } pret = true; }; if (j && j.then) j.then(fini, function () {}); else film.addEventListener('canplay', fini, { once: true });
  }
  bras.addEventListener('ended', function () { main.classList.remove('film'); });
  // « Je prends ma part » emmène au menu
  suite.addEventListener('click', function (e) { e.preventDefault(); scrollTo({ top: haut + H * 1.55, behavior: calme ? 'auto' : 'smooth' }); });
  tout();
  addEventListener('scroll', reveille, { passive: true }); addEventListener('resize', tout); addEventListener('load', function () { tout(); charge(); setTimeout(chutes, 1500); }); if (document.readyState === 'complete') charge();
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(tout);
})();
