/* Le bouton « revenir à la page d'avant » (essai 2027), commun à toutes les pages. Une pastille avec le nom de la page, qui devient un simple rond au défilement. Un clic ramène toujours à l'endroit quitté. */
(function(){
var K='hv-from',RK='hv-restore',hp=document.body.hasAttribute('data-hashpages');
function g(k){try{return sessionStorage.getItem(k)}catch(e){return null}}
function s(k,v){try{v==null?sessionStorage.removeItem(k):sessionStorage.setItem(k,v)}catch(e){}}
function ici(){return location.pathname+location.hash}
function titre(){var h=document.querySelector('#art:not([hidden]) h1');return hp&&h?h.textContent.trim():document.title.split(/[·—]/)[0].trim()}
var c=document.createElement('style');c.textContent='#hv-ret{all:unset;position:fixed;right:20px;bottom:20px;z-index:150;box-sizing:border-box;display:flex;align-items:center;height:48px;max-width:calc(100vw - 40px);border-radius:99px;background:#00363E;color:#fff;font:700 16px/1 Poppins,Arial,sans-serif;letter-spacing:-.03em;cursor:pointer;opacity:0;visibility:hidden;transform:translateY(12px);transition:opacity .3s,transform .3s,visibility .3s,background-color .2s,color .2s}#hv-ret.in{opacity:1;visibility:visible;transform:none}#hv-ret svg{width:9px;height:15px;flex:none;margin:0 20px 0 18px;color:#C6EE8B;transition:transform .2s}#hv-ret:hover svg{transform:translateX(-3px)}#hv-ret span{display:block;max-width:260px;margin-left:-8px;padding-right:22px;line-height:1.3;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;transition:max-width .3s,padding .3s,margin .3s,opacity .2s}#hv-ret.min:not(:hover):not(:focus-visible) span{max-width:0;margin-left:0;padding-right:0;opacity:0}#hv-ret.lt{background:#fff;color:#00363E}#hv-ret.lt svg{color:#00363E}#hv-ret.off{opacity:0;visibility:hidden}#hv-ret:focus-visible{outline:3px solid #C6EE8B;outline-offset:3px}@media(max-width:800px){#hv-ret{right:16px;bottom:16px}}@media(prefers-reduced-motion:reduce){#hv-ret,#hv-ret *{transition:none}}';
document.head.appendChild(c);
var b=document.createElement('button');b.type='button';b.id='hv-ret';
b.innerHTML='<svg viewBox="0 0 11 18" fill="none" stroke="currentColor" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 2L2 9l7 7"/></svg><span></span>';
document.body.appendChild(b);

/* on retient d'où l'on part, et à quelle hauteur */
document.addEventListener('click',function(e){var a=e.target.closest&&e.target.closest('a[href]');if(!a||e.defaultPrevented&&!a.hasAttribute('data-ret'))return;
 var h=a.getAttribute('href')||'';if(a.target==='_blank'||/^(mailto:|tel:|https?:|javascript:)/i.test(h))return;
 if(h.charAt(0)==='#'&&!hp)return;if(a.hasAttribute('data-back')&&b._f){e.preventDefault();e.stopImmediatePropagation();b.click();return}if(a.hasAttribute('data-noret'))return;
 s(K,JSON.stringify({u:ici(),y:Math.round(scrollY),t:titre()}))},true);

/* les mêmes noms que dans le menu */
function nom(f){var u=(f.u||'').split('#'),p=u[0].replace(/index\.html$/,''),t=(f.t||'').replace(/^Hiving Food,\s*/i,'').trim();
 var N={'/':'Accueil','/roster/':'Talents','/campagnes/':'Campagnes','/studios.html':'Cuisines','/expertises/':'Expertises'};if(N[p])return N[p];if(p==='/carnet/'&&!u[1])return 'Carnet';
 t=t||'Page précédente';t=t.charAt(0).toUpperCase()+t.slice(1);return t.length>26?t.slice(0,26).replace(/\s+\S*$/,'')+'…':t}
var y0=0,lien=null;
function maj(){var f=null;try{f=JSON.parse(g(K))}catch(e){}
 /* inutile sur les pages du menu, toujours à portée de clic */
 if(!f||f.u===ici()||/^\/((roster|campagnes|carnet)\/)?(index\.html)?$|^\/studios\.html$/.test(location.pathname)&&!location.hash){b.classList.remove('in');b._f=null;return}
 var n=nom(f);b.lastChild.textContent=n;b.setAttribute('aria-label','Revenir à la page '+n);b._f=f;y0=scrollY;b.classList.remove('min');b.classList.add('in');
 /* la page a déjà son lien vers cette même page, en haut : il ramène lui aussi à l'endroit quitté, et la pastille attend le défilement */
 if(lien)lien.removeAttribute('data-back');lien=null;var ch=function(u){return u.replace(/index\.html$/,'')};
 [].forEach.call(document.querySelectorAll('main a[href]'),function(a){var r=a.getBoundingClientRect();if(!lien&&ch(a.pathname)===ch(f.u)&&!a.hash&&/^(Tou|Le carnet)/.test(a.textContent.trim())&&r.height){lien=a;a.setAttribute('data-back','')}});gene()}
/* cachée tant que ce lien se voit, et quand elle passerait sur un bouton ou sur le grand logo du bas */
function gene(){var r=b.getBoundingClientRect(),l=lien&&lien.getBoundingClientRect(),g=document.querySelector('#foot img'),z=g&&g.getBoundingClientRect();
 b.classList.toggle('off',!!(l&&l.bottom>70&&l.top<innerHeight||z&&z.height&&z.top<r.bottom+12&&z.bottom>r.top||[].some.call(document.querySelectorAll('main a,main button,main input,main textarea,#foot a'),function(a){var q=a.getBoundingClientRect();return q.height&&q.height<90&&q.width<500&&q.left<r.right+6&&q.right>r.left-6&&q.top<r.bottom+6&&q.bottom>r.top-6})))}
b.addEventListener('click',function(){var f=b._f;if(!f)return;s(K,null);s(RK,String(f.y));b.classList.remove('in');
 var p=f.u.split('#');if(p[0]===location.pathname&&hp){if(location.hash!=='#'+(p[1]||''))location.hash=p[1]||'';else rest()}else location.href=f.u});
/* retour pile à la bonne hauteur, même si la page se met en place un peu après */
function rest(){var y=g(RK);if(y==null)return;s(RK,null);y=+y;T=[30,250,700,1400].map(function(t){return setTimeout(function(){scrollTo(0,y)},t)})}
/* dès que la personne reprend la main, on ne touche plus à la hauteur */
var T=[];['pointerdown','click','wheel','touchstart','keydown'].forEach(function(e){addEventListener(e,function(){T.forEach(clearTimeout);T=[]},{capture:true,passive:true})});
addEventListener('hashchange',function(){setTimeout(function(){rest();maj()},20)});
addEventListener('pageshow',function(){rest();maj();ton()});

/* blanc sur un fond foncé ou une photo, bleu pétrole ailleurs */
function ton(){if(!b.classList.contains('in'))return;var r=b.getBoundingClientRect(),l=document.elementsFromPoint(r.left+r.width/2,r.top+r.height/2),d=false;
 for(var i=0;i<l.length;i++){if(b.contains(l[i]))continue;if(/^(IMG|VIDEO)$/.test(l[i].tagName)){d=true;break}var m=getComputedStyle(l[i]).backgroundColor.match(/[\d.]+/g)||[];if(m.length>2&&(m.length<4||+m[3]>.5)){d=(.299*m[0]+.587*m[1]+.114*m[2])/255<.45;break}}
 b.classList.toggle('lt',d)}
var q=0;function dv(){if(q)return;q=setTimeout(function(){q=0;if(Math.abs(scrollY-y0)>160)b.classList.add('min');gene();ton()},150)}
addEventListener('scroll',dv,{passive:true});addEventListener('resize',dv);
rest();maj();ton();
})();
