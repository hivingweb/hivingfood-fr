/* Mode nuit : ajoute le bouton Jour / Nuit dans la barre du haut et retient le choix sur l'appareil du visiteur
   (simple réglage d'affichage gardé dans le navigateur, rien n'est envoyé nulle part). */
(function () {
  var K = 'hv-theme', R = document.documentElement;
  function lire() { try { return localStorage.getItem(K) === 'nuit'; } catch (e) { return false; } }
  function poser(n) {
    R.classList.toggle('nuit', n);
    try { localStorage.setItem(K, n ? 'nuit' : 'jour'); } catch (e) {}
    var b = document.querySelectorAll('.hv-sw button');
    for (var i = 0; i < b.length; i++) b[i].setAttribute('aria-pressed', String((b[i].dataset.m === 'nuit') === n));
  }
  function monter() {
    var top = document.querySelector('.top'); if (!top || top.querySelector('.hv-sw')) return;
    var sw = document.createElement('div'); sw.className = 'hv-sw'; sw.setAttribute('role', 'group'); sw.setAttribute('aria-label', 'Affichage jour ou nuit');
    sw.innerHTML = '<button type="button" data-m="jour">Jour</button><button type="button" data-m="nuit">Nuit</button>';
    sw.addEventListener('click', function (e) { var t = e.target.closest('button'); if (t) poser(t.dataset.m === 'nuit'); });
    var cta = top.querySelector(':scope > .pill'), g, p;
    // accueil : le bouton Contact est déjà dans un bloc à droite, on glisse le réglage juste avant lui sans le déplacer
    if (!cta && (p = top.querySelector('.pill')) && p.parentElement.parentElement === top) { p.parentElement.classList.add('hv-r'); p.parentElement.insertBefore(sw, p.parentElement.firstChild); poser(lire()); return; }
    g = document.createElement('div'); g.className = 'hv-r';
    if (cta) { top.insertBefore(g, cta); g.appendChild(sw); g.appendChild(cta); } else { g.appendChild(sw); top.appendChild(g); }
    poser(lire());
  }
  // couleur de la barre du navigateur sur téléphone : la même que le fond de la page (jamais le vert lime)
  function barre() {
    var m = document.querySelector('meta[name="theme-color"]');
    if (!m) { m = document.createElement('meta'); m.name = 'theme-color'; document.head.appendChild(m); }
    var accueil = !!document.getElementById('plk'), nuit = R.classList.contains('nuit') && !R.classList.contains('hv-clair');
    var c = nuit ? '#0B1626' : (accueil ? '#ffffff' : '#F6F3EC');
    if (m.content !== c) m.content = c;
  }
  try { new MutationObserver(barre).observe(R, { attributes: true, attributeFilter: ['class'] }); } catch (e) {}
  if (lire()) R.classList.add('nuit');
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', monter); else monter();
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', barre); else barre();
})();
