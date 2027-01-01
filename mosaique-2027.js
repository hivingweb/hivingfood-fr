/* Accueil 2027 : la pizza ronde à partager (essai). Voir mosaique-2027.css.
   Le disque est dessiné dans un repère de 940 de large. Chaque image de part fait 330 x 590, bras compris, et tourne autour du centre. */
(function () {
  var mz = document.getElementById('mosaique'); if (!mz) return;
  var q = function (s) { return mz.querySelector(s); }, scene = q('.mz-s'), txt = q('.mz-t'), pz = q('.mz-p'), vide = q('.mz-v'), menu = q('.mz-m'), fin = q('.mz-f'), tendue = q('.mz-f>img'), finT = q('.mz-f>div'), barre = document.getElementById('top'), champ = q('.mz-i');
  var calme = matchMedia('(prefers-reduced-motion: reduce)').matches;
  // chaque part : angle dans la pizza, sens du bras dans l'image (-1 en haut, 1 en bas), retard
  var PARTS = { h: [-60, -1, 0], t: [0, -1, .12], r: [120, 1, .24], b: [180, 1, .36], g: [240, 1, .48] };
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
  var el = {}, k; for (k in CARRES) { var e = q('[data-c="' + k + '"]'); el[k] = { b: e, n: e.querySelector('.mz-n') }; }
  for (k in PARTS) PARTS[k].el = q('[data-p="' + k + '"]');

  var c = function (a, b, t) { return Math.max(0, Math.min(1, (t - a) / (b - a))); }, m = function (a, b, x) { return a + (b - a) * x; },
    io = function (x) { return x < .5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2; }, out = function (x) { return 1 - Math.pow(1 - x, 3); },
    rebond = function (x) { return 1 + 2.1 * Math.pow(x - 1, 3) + 1.1 * Math.pow(x - 1, 2); };

  var W, H, T, tel, D, u, cx, cy, plein, haut = 0, long = 1;
  function mesure() {
    W = scene.clientWidth; H = scene.clientHeight; tel = W <= 800; T = barre ? barre.offsetHeight : 84; mz.style.setProperty('--mh', T + 'px');
    if (tel) { var b = txt.offsetTop + txt.offsetHeight, r = H - b; D = Math.round(Math.min(W - 40, r - 44, 560)); cx = W / 2; cy = b + r / 2; }
    else { D = Math.round(Math.min(W * .352, (H - T) * .74)); cx = W - 40 - D / 2; cy = T + (H - T) / 2; }
    u = D / 940; pz.style.left = cx - D / 2 + 'px'; pz.style.top = cy - D / 2 + 'px'; pz.style.width = pz.style.height = D + 'px';
    for (var k in PARTS) { var p = PARTS[k], i = p.el.style, y = p[1] < 0 ? -594 : 14; i.width = 330 * u + 'px'; i.height = 590 * u + 'px'; i.left = D / 2 - 165 * u + 'px'; i.top = D / 2 + y * u + 'px'; i.transformOrigin = 165 * u + 'px ' + -y * u + 'px'; }
    plein = Math.hypot(Math.max(cx, W - cx), Math.max(cy - T, H - cy)) + 4; // rayon qui couvre tout l'écran
    tendue.style.height = (tel ? Math.min(W * .808, (H - T) * .56) : Math.min(H - T, W * .531)) + 'px';
    finT.style.bottom = tel ? tendue.offsetHeight * .9 + 'px' : '';
    haut = mz.getBoundingClientRect().top + scrollY; long = Math.max(1, mz.offsetHeight - H); seme();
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

  // le défilement (0 à 1) est traduit en temps de la scène : pause sur l'accueil, pause sur le menu, pause sur la part tendue
  var TEMPS = [[0, 3.2], [.03, 3.3], [.34, 5.35], [.58, 6.5], [.84, 7.95], [1, 7.95]];
  function temps(p) { if (calme) return p < .2 ? 3 : p < .6 ? 5.6 : 8; for (var i = 1; i < TEMPS.length; i++) if (p <= TEMPS[i][0]) { var a = TEMPS[i - 1], b = TEMPS[i]; return m(a[1], b[1], c(a[0], b[0], p)); } return 7.95; }

  var t0 = null, arrive = 9; // temps écoulé depuis l'arrivée des parts
  function dessine() {
    var t = temps(c(0, 1, (scrollY - haut) / long)), f = io(c(6.6, 7.5, t)), k;
    // les parts entrent et sortent par le bord du disque, chacune dans son axe
    for (k in PARTS) { var P = PARTS[k], d = P[2], z = 1 - rebond(c(.1 + d, .95 + d, arrive)) + Math.pow(c(3.3 + d * .6, 3.85 + d * .6, t), 1.7); P.el.style.transform = 'rotate(' + (P[0] - (P[1] > 0 ? 180 : 0)) + 'deg) translate3d(0,' + P[1] * z * 480 * u + 'px,0)'; }
    vide.style.opacity = c(1.3, 1.65, arrive) * (1 - c(3.75, 4, t));
    // les ingrédients sont lancés depuis la pizza, puis s'éloignent quand on descend
    var part = Math.pow(c(3.3, 4.3, t), 1.5);
    grains.forEach(function (G) { var d = G.n % 5 * .07, e = out(c(.85 + d, 1.85 + d, arrive)), q2 = m(.45, 1, e) + part * .8; G.el.style.transform = 'translate3d(' + (cx + G.x * q2 - G.z / 2) + 'px,' + (cy + G.y * q2 - G.z / 2) + 'px,0) rotate(' + (G.a + (1 - e) * -70 + part * 50) + 'deg) scale(' + m(.4, 1, e) + ')'; G.el.style.opacity = G.o * c(0, .35, e) * Math.pow(1 - part, 2.5); });
    // le menu s'ouvre en rond depuis le centre de la pizza, jusqu'à remplir l'écran
    var g = Math.pow(c(3.95, 5.05, t), 1.6);
    champ.style.visibility = pz.style.visibility = txt.style.visibility = g >= 1 ? 'hidden' : '';
    menu.style.visibility = g > 0 ? 'visible' : 'hidden';
    menu.style.clipPath = g >= 1 ? 'none' : 'circle(' + g * plein + 'px at ' + cx + 'px ' + (cy - T) + 'px)';
    var fl = W / (tel ? 2 : 3), fh = (H - T) / (tel ? 3 : 2);
    for (k in CARRES) {
      var C = CARRES[k], i = tel ? C[2] : C[0], j = tel ? C[3] : C[1], x0 = i * fl, y0 = j * fh, x1 = x0 + fl, y1 = y0 + fh;
      if (k === 'v') { x0 = m(x0, 0, f); y0 = m(y0, 0, f); x1 = m(x1, W, f); y1 = m(y1, H - T, f); el.v.b.firstChild.style.opacity = el.v.n.style.opacity = 1 - c(6.6, 6.8, t); }
      x0 = Math.round(x0); y0 = Math.round(y0); var b = el[k].b.style; b.left = x0 + 'px'; b.top = y0 + 'px'; b.width = Math.round(x1) - x0 + 'px'; b.height = Math.round(y1) - y0 + 'px';
      el[k].n.style.transform = 'translateY(' + (101 - 101 * out(c(4.85, 5.3, t))) + '%)';
    }
    var h = 1 - out(c(7, 7.9, t)); fin.style.visibility = t > 6.95 ? 'visible' : 'hidden';
    tendue.style.transform = 'translate3d(' + h * 62 + '%,' + h * 78 + '%,0)'; finT.style.opacity = c(7.5, 7.9, t);
  }
  var prevu = false; function plus() { if (!prevu) { prevu = true; requestAnimationFrame(function () { prevu = false; dessine(); }); } }
  function tout() { mesure(); dessine(); }

  // les cinq parts arrivent une fois les images prêtes, seulement si la page s'ouvre en haut
  function joue(n) { if (t0 === null) t0 = n; arrive = (n - t0) / 1000; dessine(); if (arrive < 2.6) requestAnimationFrame(joue); else { arrive = 9; dessine(); } }
  tout();
  if (!calme && scrollY < 40 && !location.hash) {
    arrive = 0; dessine();
    var go = function () { if (go.ok) return; go.ok = true; requestAnimationFrame(joue); };
    Promise.all(Object.keys(PARTS).map(function (k) { var i = PARTS[k].el; return i.decode ? i.decode().catch(function () {}) : 0; })).then(go); setTimeout(go, 2000);
  }
  addEventListener('scroll', plus, { passive: true }); addEventListener('resize', tout); addEventListener('load', tout);
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(tout);
})();
