/* Pages talents et campagnes 2027 (essai) : tri des campagnes, vidéo dans la page, brief. */
(function(){
var $=function(s,r){return (r||document).querySelector(s)},$$=function(s,r){return [].slice.call((r||document).querySelectorAll(s))};

/* page campagnes : les catégories, et le bouton qui montre toutes les cartes */
var kbs=$('.kbs.court'),kbp=$('.kbp'),fl=$('.kc');
function tout(){if(kbs)kbs.classList.remove('court');if(kbp)kbp.hidden=true}
if(kbp)kbp.addEventListener('click',function(){var n=$$('figure',kbs).filter(function(g){return !g.offsetHeight})[0];tout();if(n)$('.lk',n).focus({preventScroll:true})});
if(fl)fl.addEventListener('click',function(e){var x=e.target.closest('button');if(!x)return;var f=x.dataset.f,n=0;
 $$('button',fl).forEach(function(y){y.classList.toggle('on',y===x);y.setAttribute('aria-pressed',y===x)});
 $$('figure',kbs).forEach(function(g){g.hidden=!(f==='tout'||g.dataset.f===f);if(!g.hidden)n++});
 tout();var c=$('#compte');if(c)c.textContent=n+' campagnes'});

/* la vidéo joue dans son cadre, sans fenêtre */
document.addEventListener('click',function(e){var a=e.target.closest('a[data-v]');if(!a||e.metaKey||e.ctrlKey||e.shiftKey||e.button)return;e.preventDefault();
 var v=document.createElement('video'),im=$('img',a.parentNode),ic=$('.zpj',a.parentNode);v.controls=v.playsInline=true;v.src=a.dataset.v;if(im)v.poster=im.currentSrc||im.src;
 v.style.cssText='position:absolute;inset:0;width:100%;height:100%;object-fit:cover;background:#00363E;z-index:3';
 if(ic)ic.remove();a.replaceWith(v);var p=v.play();if(p)p.catch(function(){});v.focus()});

/* le brief de la page talent. Même envoi que l'accueil (/api/brief), avec la sélection faite sur le roster (hv-cmd) */
var NOMS={qistoh:'Qistoh',drice:'Dricecook',bash:'Cook With Bash',kilian:'Kilian',julios:'Julios',chefologue:'Le Chefologue',dorian:'Dorian',salur:'Vincent Salur',timos:'Timos',chester:'Chester Foodies',andji:'Andji',flo:'By Flo',abellini:'Abellini',swiss:'Swiss Fit Cook',aleratable:'Alex et Laura'};
var TYPES={'Des talents':'Talents / créateurs food','Du contenu':'Production de contenus / studio','Un studio':'Production de contenus / studio','Je ne sais pas encore':'Autre'};
function lire(){try{return JSON.parse(localStorage.getItem('hv-cmd')||'[]').filter(function(k){return NOMS[k]})}catch(e){return []}}
function garder(l){try{l.length?localStorage.setItem('hv-cmd',JSON.stringify(l)):localStorage.removeItem('hv-cmd')}catch(e){}}
var f=$('#form-brief');if(!f)return;
var ici=f.dataset.talent,ms=$('.ms',f),go=$('button[type=submit]',f),cs=$('.cs',f);
function peindre(){var l=lire().filter(function(k){return k!==ici});cs.previousElementSibling.hidden=cs.hidden=!l.length;cs.textContent='';
 if(l.length)cs.previousElementSibling.textContent='Avec '+NOMS[ici]+', vous avez aussi choisi';
 l.forEach(function(k){var x=document.createElement('button');x.type='button';x.setAttribute('aria-label','Retirer '+NOMS[k]);x.textContent=NOMS[k];x.insertAdjacentHTML('beforeend','<svg viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="3.4" stroke-linecap="round" aria-hidden="true"><path d="M4 4l12 12M16 4L4 16"/></svg>');x.onclick=function(){garder(lire().filter(function(y){return y!==k}));peindre()};cs.appendChild(x)})}
peindre();addEventListener('pageshow',peindre);go.disabled=false;
f.addEventListener('input',function(e){e.target.classList.remove('no')});
f.addEventListener('submit',function(e){e.preventDefault();var g=function(n){return (f.elements[n].value||'').trim()},er='',ou=null,c=g('cherche'),m=g('message');
 if(g('company').length<2){er='Indiquez votre marque.';ou='company'}else if(!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(g('email'))){er='Vérifiez votre adresse e-mail.';ou='email'}else if(m.length<10){er='Dites-nous en un peu plus sur votre projet.';ou='message'}
 ['company','email','message'].forEach(function(n){f.elements[n].classList.toggle('no',n===ou)});ms.textContent=er;if(er){f.elements[ou].focus();return}
 var l=[ici].concat(lire().filter(function(k){return k!==ici})).map(function(k){return NOMS[k]});
 go.disabled=true;ms.textContent='Envoi en cours…';
 fetch('/api/brief',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({type:TYPES[c]||'Autre',company:g('company'),budget:'À définir',deadline:'Pas encore fixée',message:'Talents choisis : '+l.join(', ')+'\nCherche : '+c+'\n\n'+m,email:g('email'),name:'',website:f.elements.website.value})})
 .then(function(r){if(!r.ok)throw 0;garder([]);var o=$('.ok_');f.hidden=true;o.hidden=false;o.focus()})
 .catch(function(){go.disabled=false;ms.textContent='L’envoi n’a pas marché, réessayez ou écrivez-nous à contact@hivingfood.fr.'})});
})();
