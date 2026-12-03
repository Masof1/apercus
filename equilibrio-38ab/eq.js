/* Equilibrio v2 · ce que le site lit chez Irwin (horaires, congés, carte, photos, logo, liens) + la vraie réservation.
   Serveur : Google Apps Script (compte Mathys), source cash/clients/equilibrio/serveur/Code.gs */
(function(){
'use strict';
var API='https://script.google.com/macros/s/AKfycbzgZawvwCCx422HWRS9OVxZZA3gacCVsxzL70LTnNrcWsO4JefFVEjhS7r1O39ecMU6/exec';
var IG='https://www.instagram.com/equilibrionamur/',TEL='0493 55 77 27',TELI='+32493557727';
var JL=['dimanche','lundi','mardi','mercredi','jeudi','vendredi','samedi'],JC=['dim.','lun.','mar.','mer.','jeu.','ven.','sam.'],MO=['janvier','février','mars','avril','mai','juin','juillet','août','septembre','octobre','novembre','décembre'],MC=['janv.','févr.','mars','avr.','mai','juin','juil.','août','sept.','oct.','nov.','déc.'];
var DEF={reglages:{midi_0:'',soir_0:'',midi_1:'',soir_1:'',midi_2:'',soir_2:'18:30-21:00',midi_3:'11:30-14:30',soir_3:'18:30-21:00',midi_4:'11:30-14:30',soir_4:'18:30-21:30',midi_5:'11:30-15:00',soir_5:'18:30-21:30',midi_6:'11:30-15:00',soir_6:'18:30-21:30',conges_debut:'',conges_fin:'',conges_message:'',annonce:'',instagram:'',facebook:'https://www.facebook.com/equilibrionamur',max_couverts:'16'},carte:[],photos:[],logo:''};
var reduit=matchMedia('(prefers-reduced-motion:reduce)').matches;
function $(s,r){return (r||document).querySelector(s)}
function $$(s,r){return Array.prototype.slice.call((r||document).querySelectorAll(s))}
function esc(s){return String(s==null?'':s).replace(/[&<>"]/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})}
function img(id,w){return 'https://lh3.googleusercontent.com/d/'+id+'=w'+(w||1600)}
function cle(d){return d.getFullYear()+'-'+('0'+(d.getMonth()+1)).slice(-2)+'-'+('0'+d.getDate()).slice(-2)}
function jour0(d){var x=new Date(d);x.setHours(0,0,0,0);return x}
function lit(k){var m=String(k||'').match(/^(\d{4})-(\d{2})-(\d{2})$/);return m?new Date(+m[1],+m[2]-1,+m[3]):null}
function dateLongue(d){return JL[d.getDay()]+' '+d.getDate()+' '+MO[d.getMonth()]}
function dateCourte(d){return d.getDate()+' '+MO[d.getMonth()]}
function hh(m){var h=Math.floor(m/60),n=m%60;return h+' h'+(n?' '+('0'+n).slice(-2):'')}
function plages(s){return String(s||'').split(/[\/,;]/).map(function(x){var m=x.match(/(\d{1,2})[:h.](\d{2})?\s*[-–]\s*(\d{1,2})[:h.]?(\d{2})?/);return m?[(+m[1])*60+(+m[2]||0),(+m[3])*60+(+m[4]||0)]:null}).filter(Boolean)}
var R=DEF.reglages,CONGES=null;
function services(j){return plages(R['midi_'+j]).concat(plages(R['soir_'+j]))}
function enConges(d){return CONGES&&d>=CONGES.a&&d<=CONGES.b}

/* ---------- Horaires, statut, congés ---------- */
function horaires(){
 var tb=$('#eq-h-corps');if(!tb)return;var ordre=[1,2,3,4,5,6,0],auj=new Date().getDay();
 tb.innerHTML=ordre.map(function(j){var m=plages(R['midi_'+j]),s=plages(R['soir_'+j]);
  function c(p,t){return p.length?'<td>'+p.map(function(x){return hh(x[0])+' – '+hh(x[1])}).join('<br>')+'</td>':'<td class="ferme">'+t+'</td>'}
  var ferme=!m.length&&!s.length;
  return '<tr'+(j===auj?' class="auj"':'')+'><th>'+JL[j]+'</th>'+c(m,ferme?'fermé':'—')+c(s,ferme?'fermé':'—')+'</tr>'}).join('');
 var fermes=ordre.filter(function(j){return !services(j).length}).map(function(j){return JL[j]});
 var fj=fermes.length?'Fermé le '+fermes.join(' et le '):'Ouvert tous les jours';
 $$('[data-fermes]').forEach(function(e){e.textContent=fj});
}
function statut(){
 var d=new Date(),j=d.getDay(),h=d.getHours()*60+d.getMinutes(),t,ouvert=false,auj=jour0(d);
 if(enConges(auj)){var r=new Date(CONGES.b);r.setDate(r.getDate()+1);t='En congés · on rouvre le '+dateLongue(r)}
 else{var s=services(j),i;
  for(i=0;i<s.length;i++)if(h>=s[i][0]&&h<s[i][1]){t='Ouvert maintenant · jusqu\'à '+hh(s[i][1]);ouvert=true;break}
  if(!t)for(i=0;i<s.length;i++)if(h<s[i][0]){t=(s[i][0]<17*60?'Ouvre ce midi à ':'Ouvre ce soir à ')+hh(s[i][0]);break}
  if(!t)for(var k=1;k<15;k++){var dd=new Date(auj);dd.setDate(dd.getDate()+k);var ss=services(dd.getDay());if(ss.length&&!enConges(dd)){t='Fermé pour le moment · rouvre '+(k===1?'demain':JL[dd.getDay()])+' à '+hh(ss[0][0]);break}}}
 $$('.statut,.statut2,.b-etat').forEach(function(e){e.classList.toggle('ouvert',ouvert);var sp=e.querySelector('span');if(sp&&t)sp.textContent=t});
}
function bandeau(){
 var b=$('#eq-annonce');if(!b)return;var txt='',auj=jour0(new Date());
 if(CONGES&&auj<=CONGES.b){var r=new Date(CONGES.b);r.setDate(r.getDate()+1);
  txt=(auj>=CONGES.a?'En congés jusqu\'au '+dateCourte(CONGES.b):'Congés du '+dateCourte(CONGES.a)+' au '+dateCourte(CONGES.b))+' · réouverture le '+dateLongue(r)+(R.conges_message?' · '+R.conges_message:'')}
 else if(R.annonce)txt=R.annonce;
 b.hidden=!txt;b.querySelector('span').textContent=txt;
}
function liens(){
 var fb=R.facebook||DEF.reglages.facebook,ig=R.instagram||IG;
 $$('[data-fb]').forEach(function(a){a.href=fb});
 $$('[data-ig]').forEach(function(a){if(ig){a.href=ig;a.hidden=false}else a.hidden=true});
 $$('[data-ig-ligne]').forEach(function(p){p.hidden=!ig});
 $$('[data-ig-reels]').forEach(function(a){a.href=(ig||IG).replace(/\/?(\?.*)?$/,'/reels/')});
 $$('[data-social]').forEach(function(a){a.href=ig||fb;var l=a.querySelector('[data-social-nom]');if(l)l.textContent=ig?'Instagram':'Facebook'});
}

/* ---------- Jeu de l'équipe : pendant les congés (en haut), ou toute l'année si Hirwin l'allume (en bas) ; aperçus ?conge=demo et ?jeu=demo ---------- */
var DEMO_CG=/[?&]conge=demo\b/.test(location.search),DEMO_JT=/[?&]jeu=demo\b/.test(location.search);
function jeu(){
 var z=$('#eq-jeu');if(!z)return;var auj=jour0(new Date()),cg=!!(CONGES&&auj>=CONGES.a&&auj<=CONGES.b),tj=!cg&&(DEMO_JT||R.jeu_toujours==='oui'),on=cg||tj;
 z.hidden=!on;document.body.classList.toggle('en-conges',cg);z.classList.toggle('toujours',tj);if(!on)return;
 if(cg){var r=new Date(CONGES.b);r.setDate(r.getDate()+1);$('#eq-jeu-quand').textContent='En congés · retour le '+dateCourte(r)}
 else{
  $('#eq-jeu-quand').textContent='Le jeu de l\'équipe';
  $('#eq-jeu-titre').innerHTML='Qui aime <em>quoi</em>&nbsp;? Jouez avec nous';
  var p=z.querySelector('.eq-jeu-txt>p:not(.caps)');if(p)p.textContent='Trouvez le plat préféré de chacun de l\'équipe. On ne perd jamais, et un cadeau vous attend à votre prochaine visite.';
  var avant=$('#infos');if(avant&&z.nextElementSibling!==avant)avant.parentNode.insertBefore(z,avant);
 }
 var an=$('#eq-annonce');if(cg&&an&&!an.querySelector('.a-jeu')){var l=document.createElement('a');l.className='a-jeu';l.href='#eq-jeu';l.textContent='Jouez avec nous →';an.appendChild(document.createTextNode(' · '));an.appendChild(l)}
 var u='jeu/'+(DEMO_CG?'?demo=1':DEMO_JT?'?toujours=demo':'');$$('#eq-jeu-lien,[data-jeu-lien]').forEach(function(a){a.href=u});
}

/* ---------- Carte du moment, photos, logo ---------- */
function carte(d){
 var z=$('#eq-carte-img');if(!z)return;
 if(!d.carte||!d.carte.length){z.hidden=true;$('#eq-carte-vide').hidden=false;return}
 $('#eq-carte-vide').hidden=true;z.hidden=false;
 z.innerHTML=d.carte.map(function(id,i){return '<a class="page" href="'+img(id,2400)+'" target="_blank" rel="noopener" aria-label="Ouvrir la carte en grand'+(d.carte.length>1?', page '+(i+1):'')+'"><img src="'+img(id,1400)+'" alt="La carte du moment d\'Equilibrio'+(d.carte.length>1?', page '+(i+1):'')+'" loading="lazy"><span class="zoom">Agrandir</span></a>'}).join('');
 var m=$('#eq-carte-maj');if(m&&d.carteMaj){var x=new Date(d.carteMaj);m.textContent='Mise à jour le '+dateCourte(x)+' '+x.getFullYear();m.hidden=false}
}
function photos(d){
 var z=$('#eq-photos');if(!z||!d.photos||!d.photos.length)return;
 var reel=z.querySelector('.reel');z.innerHTML=d.photos.map(function(id){return '<figure><img src="'+img(id,900)+'" alt="Chez Equilibrio" loading="lazy"></figure>'}).join('');if(reel)z.insertBefore(reel,z.firstChild);
}
function logo(d){$$('.eq-marque').forEach(function(a){var i=a.querySelector('img.logo');if(d.logo){if(!i){i=document.createElement('img');i.className='logo';i.alt='Equilibrio';a.prepend(i)}i.src=(d.logo==='1BjIy2NkAz3pVpoP5Yh8-62xMsEhXv-Jj'?'img/logo-equilibrio.png':img(d.logo,400));a.classList.add('a-logo')}else if(i){i.remove();a.classList.remove('a-logo')}})}

function appliquer(d){
 R={};for(var k in DEF.reglages)R[k]=DEF.reglages[k];for(k in (d.reglages||{}))if(d.reglages[k]!==undefined)R[k]=d.reglages[k];
 var a=lit(R.conges_debut),b=lit(R.conges_fin);CONGES=a&&b&&b>=a?{a:a,b:b}:null;
 if(DEMO_CG){var t0=jour0(new Date());CONGES={a:t0,b:new Date(t0.getFullYear(),t0.getMonth(),t0.getDate()+13)}}
 horaires();statut();bandeau();liens();carte(d);photos(d);logo(d);jeu();if(window.EQ_RESA)window.EQ_RESA.maj();
}

/* ---------- Réservation ---------- */
function resa(el){
 var auj=jour0(new Date()),S={e:0,date:null,heure:null,n:2,f:{},envoi:false,err:'',ok:null},anim=true;
 var titres=['Votre table','Vos coordonnées','C\'est envoyé'];
 function max(){return Math.max(1,+R.max_couverts||16)}
 function slots(d){if(!d)return[];var r=[];services(d.getDay()).forEach(function(p){for(var m=p[0];m<=p[1]-60;m+=30)r.push(('0'+Math.floor(m/60)).slice(-2)+':'+('0'+m%60).slice(-2))});return r}
 function jours(){var r=[];for(var i=0;r.length<21&&i<60;i++){var d=new Date(auj);d.setDate(d.getDate()+i);var ok=slots(d).length>0&&!enConges(d);if(ok&&i===0){var n=new Date();ok=slots(d).some(function(t){var p=t.split(':');return +p[0]*60+ +p[1]>n.getHours()*60+n.getMinutes()+30})}r.push({d:d,ok:ok,cg:enConges(d)})}return r}
 function valide(){if(S.e===0)return S.date&&S.heure;var f=S.f;return (f.prenom||'').trim().length>0&&(f.nom||'').trim().length>0&&(f.tel||'').replace(/\D/g,'').length>=9&&/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test((f.email||'').trim())}
 function lignes(){var L=[['Date',S.date&&dateLongue(S.date)],['Heure',S.heure&&S.heure.replace(':',' h ')],['Couverts',S.n+' '+(S.n>1?'personnes':'personne')]];var nm=((S.f.prenom||'')+' '+(S.f.nom||'')).trim();if(S.e>0&&nm)L.push(['Au nom de',nm]);return L}
 function resume(){return '<h3>Votre demande</h3><dl>'+lignes().map(function(l){return '<div><dt>'+l[0]+'</dt><dd class="'+(l[1]?'':'vide')+'">'+(l[1]?esc(l[1]):'à choisir')+'</dd></div>'}).join('')+'</dl><p>La demande arrive tout de suite chez Equilibrio. Vous recevez un e-mail de confirmation dans la minute.</p>'}
 function etapes(){return '<ol class="k-etapes">'+titres.map(function(t,i){return '<li class="'+(i<S.e?'fait':i===S.e?'en-cours':'')+'">'+t+'</li>'}).join('')+'</ol>'}
 function fermePanneau(){var r=new Date(CONGES.b);r.setDate(r.getDate()+1);return '<div class="k-merci k-panneau eq-conges"><svg class="eq-ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 3v2M5.6 5.6l1.4 1.4M3 12h2M18.4 5.6 17 7M21 12h-2"/><path d="M4 20h16"/><path d="M7 20a5 5 0 0 1 10 0"/></svg><h3>On est en congés</h3><p>Les réservations en ligne rouvrent le '+dateLongue(r)+'.'+(R.conges_message?' '+esc(R.conges_message):'')+'</p><div class="k-actions" style="justify-content:center"><a class="k-bouton" href="tel:'+TELI+'">Appeler le '+TEL+'</a></div></div>'}
 function corps(){
  var auj2=jour0(new Date());
  if(CONGES&&auj2>=CONGES.a&&auj2<=CONGES.b&&!jours().some(function(j){return j.ok}))return fermePanneau();
  if(S.e===2)return '<div class="k-merci k-panneau"><svg class="k-coche" viewBox="0 0 64 64" aria-hidden="true"><circle cx="32" cy="32" r="29"/><path d="M20 33l8 8 16-17"/></svg><h3>Merci '+esc(S.f.prenom)+', c\'est envoyé&nbsp;!</h3><p>Votre demande pour <b>'+esc(S.ok.quand)+'</b> ('+esc(S.ok.couverts)+') est arrivée chez Equilibrio. Un e-mail de confirmation part vers <b>'+esc(S.f.email)+'</b>. Si la table n\'est pas possible à cette heure-là, l\'équipe vous appelle.</p><div class="k-actions" style="justify-content:center"><button type="button" class="k-retour" data-re>Faire une autre demande</button></div></div>';
  if(S.e===1){var f=S.f;
   var ch='<label>Prénom<input name="prenom" autocomplete="given-name" value="'+esc(f.prenom||'')+'" required></label><label>Nom<input name="nom" autocomplete="family-name" value="'+esc(f.nom||'')+'" required></label>'
    +'<label>Téléphone<input name="tel" type="tel" inputmode="tel" autocomplete="tel" value="'+esc(f.tel||'')+'" placeholder="04xx xx xx xx" required></label><label>E-mail<input name="email" type="email" inputmode="email" autocomplete="email" value="'+esc(f.email||'')+'" placeholder="pour recevoir la confirmation" required></label>'
    +'<label class="plein">Un mot pour l\'équipe <small>(facultatif)</small><textarea name="note" placeholder="ex. un anniversaire, une allergie, une table en terrasse">'+esc(f.note||'')+'</textarea></label>'
    +'<label class="eq-miel" aria-hidden="true">Site<input name="site" tabindex="-1" autocomplete="off"></label>';
   return '<div class="'+(anim?'k-panneau':'')+'"><div class="k-champs">'+ch+'</div>'+(S.err?'<p class="eq-err" role="alert">'+esc(S.err)+' <a href="tel:'+TELI+'">Appeler le '+TEL+'</a></p>':'')+'<div class="k-actions"><button type="button" class="k-retour" data-ret>Retour</button><button type="button" class="k-bouton" data-env'+(valide()&&!S.envoi?'':' disabled')+'>'+(S.envoi?'<span class="eq-tourne" aria-hidden="true"></span>Envoi en cours…':'Envoyer ma demande')+'</button></div><p class="eq-mentions">Vos coordonnées servent uniquement à cette réservation.</p></div>'}
  var js=jours(),cg=CONGES&&js.some(function(j){return j.cg});
  var h='<p class="k-lab">Quel jour ?<small>'+esc(($('[data-fermes]')||{}).textContent||'')+'</small></p><div class="k-defile">'+js.map(function(j){var on=S.date&&cle(S.date)===cle(j.d);return '<button type="button" class="k-jour'+(j.cg?' cg':'')+'" data-jour="'+cle(j.d)+'" aria-pressed="'+!!on+'"'+(j.ok?'':' disabled')+'><small>'+JC[j.d.getDay()].replace('.','')+'</small><b>'+j.d.getDate()+'</b><i>'+(j.cg?'congés':j.ok?MC[j.d.getMonth()]:'fermé')+'</i></button>'}).join('')+'</div>'+(cg?'<p class="k-aide eq-cg-aide">Congés du '+dateCourte(CONGES.a)+' au '+dateCourte(CONGES.b)+' : pas de réservation ces jours-là.</p>':'');
  var sl=slots(S.date),n=new Date();
  h+='<p class="k-lab">À quelle heure ?'+(S.date?'':'<small>Choisissez d\'abord un jour</small>')+'</p><div class="k-grille">'+(S.date?sl:['12:00','12:30','13:00','19:00','19:30','20:00']).map(function(t){var off=!S.date;if(S.date&&cle(S.date)===cle(jour0(n))){var p=t.split(':');off=(+p[0]*60+ +p[1])<=n.getHours()*60+n.getMinutes()+30}return '<button type="button" class="k-puce" data-heure="'+t+'" aria-pressed="'+(S.heure===t)+'"'+(off?' disabled':'')+'>'+t.replace(':',' h ')+'</button>'}).join('')+'</div>';
  h+='<p class="k-lab">Combien de personnes ?</p><div class="k-pas"><button type="button" data-pas="-1" aria-label="Moins"'+(S.n<=1?' disabled':'')+'>−</button><output>'+S.n+' '+(S.n>1?'personnes':'personne')+'</output><button type="button" data-pas="1" aria-label="Plus"'+(S.n>=max()?' disabled':'')+'>+</button></div><p class="k-aide">Plus de '+max()+'&nbsp;? Appelez-nous : la salle à l\'étage accueille les groupes jusqu\'à 20.</p>';
  return '<div class="'+(anim?'k-panneau':'')+'">'+h+'<div class="k-actions"><span></span><button type="button" class="k-bouton" data-suiv'+(valide()?'':' disabled')+'>Continuer<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg></button></div></div>'}
 function rendu(){var sx=(el.querySelector('.k-defile')||{}).scrollLeft;el.innerHTML='<div class="k-corps">'+etapes()+corps()+'</div><aside class="k-resume" aria-live="polite">'+resume()+'</aside>';var d2=el.querySelector('.k-defile');if(d2&&sx)d2.scrollLeft=sx;anim=false}
 function envoyer(){
  if(S.f.site)return;S.envoi=true;S.err='';rendu();
  var corps={type:'resa',jour:cle(S.date),heure:S.heure,couverts:S.n,prenom:S.f.prenom,nom:S.f.nom,tel:S.f.tel,email:S.f.email,note:S.f.note||'',site:S.f.site||''};
  var ctl=window.AbortController?new AbortController():null,minu=setTimeout(function(){if(ctl)ctl.abort()},25000);
  fetch(API,{method:'POST',body:JSON.stringify(corps),signal:ctl&&ctl.signal}).then(function(r){return r.json()}).then(function(d){clearTimeout(minu);S.envoi=false;
   if(d&&d.ok){S.ok=d;S.e=2;anim=true;rendu();el.scrollIntoView({block:'nearest',behavior:reduit?'auto':'smooth'})}
   else{S.err=(d&&d.erreur)||'La demande n\'est pas partie.';rendu()}})
  .catch(function(){clearTimeout(minu);S.envoi=false;S.err='La connexion a coupé, la demande n\'est pas partie. Réessayez ou appelez-nous.';rendu()});
 }
 el.addEventListener('click',function(ev){var b=ev.target.closest('button');if(!b||b.disabled)return;var d=b.dataset;
  if(d.jour){S.date=lit(d.jour);if(S.heure&&slots(S.date).indexOf(S.heure)<0)S.heure=null}
  else if(d.heure)S.heure=d.heure;
  else if(d.pas)S.n=Math.max(1,Math.min(max(),S.n+ +d.pas));
  else if('suiv' in d){S.e=1;anim=true;rendu();var f=el.querySelector('input');if(f&&matchMedia('(pointer:fine)').matches)f.focus({preventScroll:true});el.scrollIntoView({block:'nearest',behavior:reduit?'auto':'smooth'});return}
  else if('ret' in d){S.e=0;S.err='';anim=true}
  else if('env' in d){envoyer();return}
  else if('re' in d){S={e:0,date:null,heure:null,n:2,f:{prenom:S.f.prenom,nom:S.f.nom,tel:S.f.tel,email:S.f.email},envoi:false,err:'',ok:null};anim=true}
  else return;rendu()});
 el.addEventListener('input',function(ev){var t=ev.target;if(!t.name)return;S.f[t.name]=t.value;var b=el.querySelector('[data-env]');if(b)b.disabled=!valide()||S.envoi;el.querySelector('.k-resume').innerHTML=resume()});
 var p0=jours().filter(function(j){return j.ok})[0];if(p0)S.date=p0.d;
 rendu();
 return {maj:function(){if(S.e===0){if(S.date&&(!slots(S.date).length||enConges(S.date))){S.date=null;S.heure=null}if(!S.date){var p1=jours().filter(function(j){return j.ok})[0];if(p1)S.date=p1.d}rendu()}}};
}

/* ---------- Barre du bas visible dès l'arrivée sur téléphone (appeler, réserver) ---------- */
function barreHaut(){var b=$('.k-barre'),c=$('#reserver');if(!b)return;function f(){var r=c&&c.getBoundingClientRect(),d=r&&r.top<innerHeight&&r.bottom>0;b.classList.toggle('haut',innerWidth<=640&&scrollY<=innerHeight*.7&&!d)}addEventListener('scroll',f,{passive:true});addEventListener('resize',f);f()}
/* ---------- Démarrage ---------- */
var cache=null;try{cache=JSON.parse(localStorage.getItem('eq-site-v2')||'null')}catch(e){}
var el=$('#k-resa');if(el)window.EQ_RESA=resa(el);
barreHaut();
appliquer(cache||DEF);
fetch(API).then(function(r){return r.json()}).then(function(d){if(d&&d.ok){try{localStorage.setItem('eq-site-v2',JSON.stringify(d))}catch(e){}appliquer(d)}}).catch(function(){});
})();
