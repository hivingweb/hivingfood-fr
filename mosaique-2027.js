/* Accueil 2027 : la pizza en mosaïque (essai). Voir mosaique-2027.css.
   Chaque image de part fait 330 x 590, la part y est centrée en largeur ; on la cale au centre exact de son carré. */
(function () {
  var mz = document.getElementById('mosaique'); if (!mz) return;
  var q = function (s) { return mz.querySelector(s); }, scene = q('.mz-s'), txt = q('.mz-t'), pz = q('.mz-p'), vide = q('.mz-v'), fin = q('.mz-f'), tendue = q('.mz-f>img'), finT = q('.mz-f>div'), fond = q('.mz-d'), barre = document.getElementById('top');
  var calme = matchMedia('(prefers-reduced-motion: reduce)').matches;
  // chaque part : hauteur du centre de la part dans son image, sens du bras (-1 par le haut, 1 par le bas), retard d'arrivée
  var PARTS = { h: [406, -1, 0], t: [406, -1, .12], b: [174, 1, .24], r: [174, 1, .36], g: [174, 1, .48] };
  // place de chaque carré : [colonne, ligne] sur ordinateur puis [colonne, ligne] du menu sur téléphone
  var CARRES = { h: [0, 0, 0, 0], t: [1, 0, 1, 0], v: [2, 0, 1, 2], g: [0, 1, 0, 1], b: [1, 1, 1, 1], r: [2, 1, 0, 2] };
  var el = {}, k; for (k in CARRES) { var e = q('[data-c="' + k + '"]'); el[k] = { b: e, img: e.querySelector('img'), n: e.querySelector('.mz-n') }; }
  for (k in PARTS) PARTS[k].el = q('[data-p="' + k + '"]');
  var vm = q('.mz-vm'), vp = q('.mz-vp'), chiffre = q('.mz-g');

  var c = function (a, b, t) { return Math.max(0, Math.min(1, (t - a) / (b - a))); }, m = function (a, b, x) { return a + (b - a) * x; },
    io = function (x) { return x < .5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2; }, out = function (x) { return 1 - Math.pow(1 - x, 3); },
    rebond = function (x) { return 1 + 2.4 * Math.pow(x - 1, 3) + 1.4 * Math.pow(x - 1, 2); };

  var W, H, T, tel, s, X, Y, haut = 0, long = 1;
  function mesure() {
    W = scene.clientWidth; H = scene.clientHeight; tel = W <= 800; T = barre ? barre.offsetHeight : 84; mz.style.setProperty('--mh', T + 'px');
    var g, Ha, L;
    if (tel) { txt.style.top = 'auto'; txt.style.bottom = 'auto'; txt.style.height = 'auto'; var ht = txt.offsetHeight; L = W; g = 0; Ha = Math.min(H - T - ht - 44, W * 1.2); txt.style.top = T + Ha + 'px'; txt.style.height = H - T - Ha + 'px'; }
    else { txt.style.top = txt.style.bottom = txt.style.height = ''; L = Math.round(W * .611); g = W - L; Ha = H - T; }
    X = [g, Math.round(g + L / 3), Math.round(g + L * 2 / 3), W]; Y = [T, Math.round(T + Ha / 2), T + Ha];
    // la part occupe un peu plus de la moitié du carré, et le bras rejoint toujours le bord
    var cw = L / 3, chh = Ha / 2; s = Math.max(Math.min(cw * .78 / 306, chh * .55 / 340), chh / 800);
    var milieu = function (C) { return [(X[C[0]] + X[C[0] + 1]) / 2, (Y[C[1]] + Y[C[1] + 1]) / 2 - T]; };
    pz.style.height = Ha + 'px';
    for (var k in PARTS) { var p = PARTS[k], i = p.el.style, o = milieu(CARRES[k]); i.left = o[0] - 165 * s + 'px'; i.top = o[1] - p[0] * s + 'px'; i.width = 330 * s + 'px'; i.height = 590 * s + 'px'; }
    var v = milieu(CARRES.v); vide.style.left = v[0] - 165 * s + 'px'; vide.style.top = v[1] - 180 * s + 'px'; vide.style.width = 330 * s + 'px'; vide.style.height = 360 * s + 'px';
    tendue.style.height = (tel ? Math.min(W * .808, (H - T) * .56) : Math.min(H - T, W * .531)) + 'px';
    if (tel) finT.style.bottom = tendue.offsetHeight * .9 + 'px'; else finT.style.bottom = '';
    haut = mz.getBoundingClientRect().top + scrollY; long = Math.max(1, mz.offsetHeight - H);
  }

  // le défilement (0 à 1) est traduit en temps de la scène : pause sur l'accueil, pause sur le menu, pause sur la part tendue
  var TEMPS = [[0, 3.2], [.03, 3.3], [.34, 5.05], [.58, 6.5], [.84, 7.95], [1, 7.95]];
  function temps(p) { if (calme) return p < .2 ? 3 : p < .6 ? 5.6 : 8; for (var i = 1; i < TEMPS.length; i++) if (p <= TEMPS[i][0]) { var a = TEMPS[i - 1], b = TEMPS[i]; return m(a[1], b[1], c(a[0], b[0], p)); } return 7.95; }

  var t0 = null, arrive = 9; // temps écoulé depuis l'arrivée des parts
  function dessine() {
    var p = c(0, 1, (scrollY - haut) / long), t = temps(p), a = io(c(3.4, 4.6, t)), f = io(c(6.6, 7.5, t)), k;
    // le fond pétrole suit le bord de la mosaïque : jamais de trou entre deux carrés qui se croisent
    fond.style.left = m(X[0], 0, a) + 'px'; fond.style.height = m(Y[2], H, a) - T + 'px';
    var fl = W / (tel ? 2 : 3), fh = (H - T) / (tel ? 3 : 2);
    for (k in CARRES) {
      var C = CARRES[k], i = tel ? C[2] : C[0], j = tel ? C[3] : C[1];
      var x0 = m(X[C[0]], i * fl, a), y0 = m(Y[C[1]], T + j * fh, a), x1 = m(X[C[0] + 1], (i + 1) * fl, a), y1 = m(Y[C[1] + 1], T + (j + 1) * fh, a);
      if (k === 'v') { x0 = m(x0, 0, f); y0 = m(y0, T, f); x1 = m(x1, W, f); y1 = m(y1, H, f); }
      x0 = Math.round(x0); y0 = Math.round(y0); var b = el[k].b.style; b.left = x0 + 'px'; b.top = y0 + 'px'; b.width = Math.round(x1) - x0 + 'px'; b.height = Math.round(y1) - y0 + 'px';
      if (el[k].img) el[k].img.style.clipPath = 'inset(' + (100 - 100 * io(c(3.9, 4.8, t))) + '% 0 0 0)';
      if (k !== 'v') el[k].n.style.transform = 'translateY(' + (101 - 101 * out(c(4.5, 5, t))) + '%)';
    }
    for (k in PARTS) {
      var P = PARTS[k], d = P[2], z = 1 - rebond(c(.1 + d, .95 + d, arrive)) + Math.pow(c(3.3 + d * .5, 4.3 + d * .5, t), 2.2);
      P.el.style.transform = 'translate3d(0,' + P[1] * z * (Y[2] - Y[0]) * .95 + 'px,0)';
    }
    vide.style.opacity = c(1.3, 1.65, arrive) * (1 - c(3.3, 3.5, t));
    vm.style.opacity = 1 - c(3.3, 3.6, t);
    var nv = c(4.5, 4.9, t) * (1 - c(6.6, 6.8, t)); el.v.n.style.opacity = vp.style.opacity = nv; el.v.n.style.transform = 'none'; chiffre.style.opacity = c(4.4, 4.8, t);
    txt.style.visibility = a > .98 ? 'hidden' : ''; pz.style.visibility = t > 4.7 ? 'hidden' : '';
    mz.classList.toggle('menu', t > 4.6 && t < 6.7);
    var h = 1 - out(c(7, 7.9, t)); fin.style.visibility = t > 6.95 ? 'visible' : 'hidden';
    tendue.style.transform = 'translate3d(' + h * 62 + '%,' + h * 78 + '%,0)'; finT.style.opacity = c(7.5, 7.9, t);
  }
  var prevu = false; function plus() { if (!prevu) { prevu = true; requestAnimationFrame(function () { prevu = false; dessine(); }); } }
  function tout() { mesure(); dessine(); }

  // les cinq parts arrivent une fois les images prêtes, seulement si la page s'ouvre en haut
  function joue(n) { if (t0 === null) t0 = n; arrive = (n - t0) / 1000; dessine(); if (arrive < 1.8) requestAnimationFrame(joue); else { arrive = 9; dessine(); } }
  tout();
  if (!calme && scrollY < 40 && !location.hash) {
    arrive = 0; dessine();
    var go = function () { if (go.ok) return; go.ok = true; requestAnimationFrame(joue); };
    Promise.all(Object.keys(PARTS).map(function (k) { var i = PARTS[k].el; return i.decode ? i.decode().catch(function () {}) : 0; })).then(go); setTimeout(go, 2000);
  }
  mz.classList.add('pret');
  addEventListener('scroll', plus, { passive: true }); addEventListener('resize', tout); addEventListener('load', tout);
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(tout);
})();
