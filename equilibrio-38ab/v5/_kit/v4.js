/* Equilibrio v4 · menu en haut à gauche, apparitions au défilement, demandes traiteur et salle (11/12/2026).
   Les demandes partent au serveur du site (type « demande ») ; si le serveur ne les connaît pas encore, la demande s'ouvre toute écrite dans la messagerie du visiteur. */
/* Transition entre pages sautée (clic rapide, onglet caché) : rejet attendu, pas une erreur. */
(function(){function g(e){var v=e.viewTransition;if(v){[v.ready,v.finished,v.updateCallbackDone].forEach(function(x){x&&x.catch&&x.catch(function(){})})}}addEventListener('pagereveal',g);addEventListener('pageswap',g);addEventListener('unhandledrejection',function(e){var r=e.reason;if(r&&r.name==='AbortError'&&/ransition/.test(r.message||''))e.preventDefault()})})();

(function(){
'use strict';
var API='https://script.google.com/macros/s/AKfycbzgZawvwCCx422HWRS9OVxZZA3gacCVsxzL70LTnNrcWsO4JefFVEjhS7r1O39ecMU6/exec';
var MAIL='equilibriobe@gmail.com',TEL='0493 55 77 27';
var FETES_FIN='2026-12-28';
var reduit=matchMedia('(prefers-reduced-motion:reduce)').matches;
function $(s,r){return (r||document).querySelector(s)}
function $$(s,r){return Array.prototype.slice.call((r||document).querySelectorAll(s))}
var html=document.documentElement;html.classList.add('v4-js');

/* ---------- Date du jour à Namur ---------- */
function aujourdhui(){try{return new Intl.DateTimeFormat('en-CA',{timeZone:'Europe/Brussels'}).format(new Date())}catch(e){return new Date().toISOString().slice(0,10)}}
var fetesFinies=/[?&]fetes=fin\b/.test(location.search)||aujourdhui()>FETES_FIN;
if(fetesFinies){$$('[data-lien-fetes]').forEach(function(a){a.hidden=true});html.classList.add('fetes-finies')}

/* ---------- En-tête ---------- */
var tete=$('.v4-tete');
if(tete){var maj=function(){tete.classList.toggle('defile',scrollY>8)};addEventListener('scroll',maj,{passive:true});maj()}

/* ---------- Menu plein écran ---------- */
var btn=$('.v4-menu-btn'),nav=$('#v4-nav');
if(btn&&nav){
 var fermer=$('.v4-fermer',nav),apercu=$('.v4-apercu',nav),imgs=apercu?$$('img',apercu):[],legende=apercu?$('figcaption',apercu):null,dernierFocus=null;
 var montrer=function(i){imgs.forEach(function(im,k){im.classList.toggle('vu',k===i)});if(legende&&imgs[i])legende.textContent=imgs[i].getAttribute('data-legende')||''};
 var ouvrir=function(){
  var r=btn.getBoundingClientRect();nav.style.setProperty('--ox',(r.left+r.width/2)+'px');nav.style.setProperty('--oy',(r.top+r.height/2)+'px');
  dernierFocus=document.activeElement;nav.hidden=false;
  requestAnimationFrame(function(){nav.classList.add('ouvert');html.classList.add('v4-bloque');btn.setAttribute('aria-expanded','true');
   var actif=$('.v4-liens a[aria-current="page"]',nav)||$('.v4-liens a',nav);montrer(Math.max(0,$$('.v4-liens a',nav).indexOf(actif)));
   setTimeout(function(){(fermer||actif).focus({preventScroll:true})},reduit?0:120)});
 };
 var clore=function(rendre){nav.classList.remove('ouvert');html.classList.remove('v4-bloque');btn.setAttribute('aria-expanded','false');if(rendre!==false&&dernierFocus)dernierFocus.focus({preventScroll:true})};
 btn.addEventListener('click',ouvrir);
 if(fermer)fermer.addEventListener('click',function(){clore()});
 nav.addEventListener('keydown',function(e){
  if(e.key==='Escape'){e.preventDefault();clore();return}
  if(e.key!=='Tab')return;
  var f=$$('a[href]:not([hidden]),button:not([disabled])',nav).filter(function(x){return x.offsetParent!==null});if(!f.length)return;
  if(e.shiftKey&&document.activeElement===f[0]){e.preventDefault();f[f.length-1].focus()}else if(!e.shiftKey&&document.activeElement===f[f.length-1]){e.preventDefault();f[0].focus()}
 });
 $$('.v4-liens a',nav).forEach(function(a,i){
  a.addEventListener('mouseenter',function(){montrer(i)});a.addEventListener('focus',function(){montrer(i)});
  a.addEventListener('click',function(){var h=a.getAttribute('href')||'';if(h.indexOf('#')>=0&&a.pathname===location.pathname)clore(false)});
 });
 /* Retour arrière vers une page où le menu était ouvert : on le referme */
 addEventListener('pageshow',function(){if(nav.classList.contains('ouvert'))clore(false)});
}

/* ---------- Apparitions au défilement ---------- */
var aVoir=$$('[data-rv]');
if(aVoir.length){
 if(reduit||!('IntersectionObserver' in window)){aVoir.forEach(function(el){el.classList.add('vu')})}
 else{
  var io=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){e.target.classList.add('vu');io.unobserve(e.target)}})},{rootMargin:'0px 0px -8% 0px',threshold:.08});
  aVoir.forEach(function(el){
   /* déjà à l'écran au chargement : visible tout de suite, sans attendre */
   var r=el.getBoundingClientRect();if(r.top<innerHeight*.92&&r.bottom>0){el.classList.add('vu')}else io.observe(el)
  });
 }
}
/* Cascade : les enfants [data-rv-cascade] reçoivent un délai croissant */
$$('[data-rv-cascade]').forEach(function(p){$$(':scope > [data-rv]',p).forEach(function(el,i){el.style.setProperty('--d',(i*0.07)+'s')})});

/* ---------- Titres de héros : mot à mot ---------- */
if(!reduit)$$('.v4-heros h1[data-mots]').forEach(function(h){
 var n=0;$$(':scope > span, :scope > em',h).forEach(function(bloc){
  var mots=bloc.textContent.trim().split(/\s+/);bloc.textContent='';
  mots.forEach(function(m,i){var w=document.createElement('span');w.className='h-mot';var x=document.createElement('span');x.textContent=m;x.style.setProperty('--d',(0.12+n*0.06)+'s');w.appendChild(x);bloc.appendChild(w);if(i<mots.length-1)bloc.appendChild(document.createTextNode(' '));n++});
 });
});

/* ---------- Demandes : traiteur et salle ---------- */
function val(f,n){var el=f.elements[n];if(!el)return '';if(el.length!==undefined&&!el.tagName){var v=[];for(var i=0;i<el.length;i++)if(el[i].checked)v.push(el[i].value);return v.join(', ')}if(el.type==='checkbox')return el.checked?el.value:'';return String(el.value||'').trim()}
function dateFr(iso){if(!/^\d{4}-\d{2}-\d{2}$/.test(iso))return iso;var p=iso.split('-'),M=['janvier','février','mars','avril','mai','juin','juillet','août','septembre','octobre','novembre','décembre'];var d=new Date(+p[0],+p[1]-1,+p[2]);return ['dimanche','lundi','mardi','mercredi','jeudi','vendredi','samedi'][d.getDay()]+' '+(+p[2])+' '+M[+p[1]-1]+' '+p[0]}
var LIB={occasion:'Occasion',date:'Date',moment:'Moment',personnes:'Nombre de personnes',lieu:'Lieu',service:'Service souhaité',repas:'Repas',budget:'Budget par personne',regimes:'Régimes et allergies',message:'Message',prenom:'Prénom',nom:'Nom',tel:'Téléphone',email:'E-mail',societe:'Société'};
$$('form[data-demande]').forEach(function(f){
 var genre=f.getAttribute('data-demande'),err=$('.v4-erreur',f),bouton=$('.v4-envoyer',f),merci=$('.v4-merci',f),txtBtn=bouton?$('.t',bouton).textContent:'';
 var dateEl=f.elements.date;if(dateEl){dateEl.min=aujourdhui()}
 /* aiguillage : un bouton d'occasion en haut de page présélectionne le formulaire */
 $$('[data-occasion]').forEach(function(a){a.addEventListener('click',function(){var o=a.getAttribute('data-occasion'),r=$('input[name="occasion"][value="'+o+'"]',f);if(r){r.checked=true}})});
 var dire=function(m,champ){err.textContent=m;err.classList.add('vu');if(champ){champ.setAttribute('aria-invalid','true');champ.focus()}else err.scrollIntoView({block:'center',behavior:reduit?'auto':'smooth'})};
 f.addEventListener('input',function(e){if(e.target.getAttribute('aria-invalid'))e.target.removeAttribute('aria-invalid');err.classList.remove('vu')});
 f.addEventListener('submit',function(e){
  e.preventDefault();err.classList.remove('vu');
  var d={type:'demande',genre:genre};Object.keys(LIB).forEach(function(k){var v=val(f,k);if(v)d[k]=v});d.site=val(f,'site');
  if(!d.occasion)return dire('Choisissez l’occasion, même approximative.');
  if(!d.date)return dire('Indiquez la date, même approximative.',f.elements.date);
  if(d.date<aujourdhui())return dire('Cette date est déjà passée.',f.elements.date);
  if(!d.personnes||+d.personnes<1)return dire('Indiquez le nombre de personnes, à peu près.',f.elements.personnes);
  if(genre==='salle'&&+d.personnes>20)return dire('La salle accueille jusqu’à 20 personnes. Pour plus, appelez Hirwin au '+TEL+' : on trouve une solution.',f.elements.personnes);
  if(!d.prenom)return dire('Indiquez votre prénom.',f.elements.prenom);
  if(!d.nom)return dire('Indiquez votre nom.',f.elements.nom);
  if(!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(d.email||''))return dire('Indiquez une adresse e-mail valide : la réponse part dessus.',f.elements.email);
  if(d.tel&&d.tel.replace(/\D/g,'').length<8)return dire('Ce numéro semble incomplet : vérifiez-le, ou laissez-le vide.',f.elements.tel);/* soir-1112 */
  bouton.disabled=true;bouton.setAttribute('aria-busy','true');$('.t',bouton).textContent='Envoi en cours…';
  var fini=function(){bouton.disabled=false;bouton.removeAttribute('aria-busy');$('.t',bouton).textContent=txtBtn};
  var repli=function(){
   var titre=(genre==='salle'?'Réservation de la salle':'Demande traiteur')+' · '+(d.occasion||'')+' · '+dateFr(d.date);
   var corps='Bonjour Hirwin,\n\n'+(genre==='salle'?'Je souhaite réserver la salle à l’étage.':'Je souhaite un devis traiteur.')+'\n\n'+Object.keys(LIB).filter(function(k){return d[k]}).map(function(k){return LIB[k]+' : '+(k==='date'?dateFr(d[k]):d[k])}).join('\n')+'\n\nMerci !';
   var lien='mailto:'+MAIL+'?subject='+encodeURIComponent(titre)+'&body='+encodeURIComponent(corps);
   fini();f.classList.add('envoye');merci.classList.add('vu');
   $('h3',merci).textContent='Plus qu’un clic : envoyez-la depuis votre messagerie';
   $('p',merci).innerHTML='Votre demande est déjà écrite. Si votre messagerie ne s’ouvre pas, <a href="'+lien.replace(/"/g,'&quot;')+'">cliquez ici</a> ou appelez Hirwin au <a href="tel:+32493557727">'+TEL+'</a>.';
   location.href=lien;
  };
  var ctl=('AbortController' in window)?new AbortController():null,minuteur=setTimeout(function(){if(ctl)ctl.abort()},15000);
  fetch(API,{method:'POST',headers:{'Content-Type':'text/plain;charset=utf-8'},body:JSON.stringify(d),signal:ctl?ctl.signal:undefined})
   .then(function(r){return r.json()})
   .then(function(j){clearTimeout(minuteur);
    if(j&&j.ok){fini();f.classList.add('envoye');merci.classList.add('vu');var p=$('p',merci);if(p)p.textContent='Hirwin a bien reçu votre demande pour le '+dateFr(d.date)+'. Il vous rappelle au '+d.tel+' et vous répond par e-mail ; une copie vient de partir vers '+d.email+'.';merci.setAttribute('tabindex','-1');merci.focus();return}
    if(j&&j.erreur&&!/Type inconnu/i.test(j.erreur)){fini();return dire(j.erreur)}
    repli();
   })
   .catch(function(){clearTimeout(minuteur);repli()});
 });
});
})();
