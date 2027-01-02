/* Le menu du téléphone, construit à partir des liens de la barre du haut (essai). */
(function(){var top=document.querySelector('.top'),nav=top&&top.querySelector('nav'),bt=top&&top.querySelector('.bt27');if(!nav||!bt)return;
var b=document.createElement('button'),m=document.createElement('div');b.type='button';b.className='bu27';b.setAttribute('aria-controls','menu27');
b.innerHTML='<svg viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" aria-hidden="true"><path d="M2 6h16M2 14h16"/></svg>';
m.className='mn27';m.id='menu27';m.hidden=true;m.setAttribute('data-lenis-prevent','');bt.after(b);document.body.appendChild(m);
function etat(o){if(o){m.innerHTML='';nav.querySelectorAll('a').forEach(function(a){var c=a.cloneNode(true);c.onclick=function(e){if(a.hasAttribute('data-home')){e.preventDefault();etat(false);a.click()}};m.appendChild(c)});var c=bt.cloneNode(true);c.setAttribute('href','/index.html#brief');c.onclick=function(e){e.preventDefault();etat(false);bt.click()};m.appendChild(c)}
 m.hidden=!o;document.documentElement.classList.toggle('mo27',o);if(window.hvLenis)hvLenis[o?'stop':'start']();b.setAttribute('aria-expanded',o);b.setAttribute('aria-label',o?'Fermer le menu':'Ouvrir le menu')}
etat(false);b.onclick=function(){etat(m.hidden)};addEventListener('keydown',function(e){if(e.key==='Escape'&&!m.hidden){etat(false);b.focus()}});
matchMedia('(min-width:801px)').addEventListener('change',function(e){if(e.matches)etat(false)});addEventListener('pageshow',function(e){if(e.persisted)etat(false)})})();
