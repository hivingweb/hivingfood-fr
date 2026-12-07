/* Défilement lissé à la molette (Lenis, chargé juste avant ce fichier), commun aux pages du nouveau site.
   - Sur téléphone le défilement reste natif ; coupé si « réduire les animations » est activé.
   - Les listes qui défilent à l'intérieur d'une boîte (fiches, filtres) gardent leur défilement normal.
   - Quand une fenêtre bloque la page (body overflow:hidden), le lissage se met en pause. */
(function () {
  if (!window.Lenis || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  var l = new Lenis({ lerp: 0.09, smoothWheel: true, allowNestedScroll: true });
  window.hvLenis = l;
  function raf(t) { l.raf(t); requestAnimationFrame(raf); }
  requestAnimationFrame(raf);
  function lock() { if (document.body.style.overflow === 'hidden') l.stop(); else l.start(); }
  new MutationObserver(lock).observe(document.body, { attributes: true, attributeFilter: ['style'] });
})();
