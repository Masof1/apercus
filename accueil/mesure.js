/* Mesure du site mfgraphic.be (02/12/2026) : page vue, clic de contact, provenance, type d'appareil. Ni cookie, ni stockage, ni IP gardée.
   Muet hors mfgraphic.be, pour un robot et pour ?r=moi (Mathys). Reçu par le compteur du serveur, lu par cash/mesure/releve.py. */
(function(){
'use strict';
var q=new URLSearchParams(location.search),r=q.get('r')||'';
/* visite de Mathys ou d'essai : le marqueur suit les liens internes, sans rien déposer sur l'appareil */
if(r==='moi'||r==='essai')document.addEventListener('click',function(ev){
  var a=ev.target.closest&&ev.target.closest('a[href]');if(!a||!/^https?:/.test(a.protocol)||a.hostname!==location.hostname)return;
  var n=new URL(a.href);if(n.pathname===location.pathname&&n.hash)return;n.searchParams.set('r',r);a.href=n;
},true);
if(!/^(www\.)?mfgraphic\.be$/.test(location.hostname)||navigator.webdriver||r==='moi'||/bot|crawl|spider|headless|lighthouse|preview/i.test(navigator.userAgent))return;
var u=location.pathname.replace(/index\.html$/,''),m=(q.get('m')||'').toLowerCase();
function source(){
  var t=(q.get('utm_source')||q.get('s')||'').toLowerCase(),h='';
  try{h=document.referrer?new URL(document.referrer).hostname:''}catch(e){}
  if(h==='mfgraphic.be'||h==='www.mfgraphic.be'){
    if(m)return 'maquette';
    var p=new URL(document.referrer).pathname.split('/')[1]||'';
    return !p||/^(site-internet-|mentions|realisations|accueil|index)/.test(p)?'interne':'maquette';
  }
  if(m)return 'maquette';
  var x=t+' '+h+' '+document.referrer.slice(0,60);
  var L=[['chatgpt|openai|perplexity|gemini\\.google|claude\\.ai|copilot','ia'],['whatsapp|wa\\.me|l\\.wl\\.co','whatsapp'],['facebook|fb\\.|messenger','facebook'],['instagram','instagram'],['mail\\.|\\.gm\\b|outlook|email','mail'],['business\\.google|maps|gmb|fiche','fiche-google'],['google','google'],['bing|duckduckgo|ecosia|qwant|yahoo','autre-moteur'],['linkedin|lnkd','linkedin'],['tiktok','tiktok']];
  for(var i=0;i<L.length;i++)if(new RegExp(L[i][0],'i').test(x))return L[i][1];
  return h||t?'autre-site':'direct';
}
var s=source(),d=window.matchMedia&&matchMedia('(pointer: coarse)').matches?'tel':'ordi';
function dire(e,c){var i=new Image();i.referrerPolicy='no-referrer';i.src='https://crm.mfgraphic.be/ouverture?p=site&u='+encodeURIComponent(u)+'&e='+e+(c?'&c='+c:'')+'&s='+s+'&d='+d+(/^[a-z0-9-]{2,60}$/.test(m)?'&m='+m:'')+(r==='essai'?'&r=essai':'')+'&k='+Date.now().toString(36)}
var vu=0,dit=false,t=setInterval(tic,1000);
function tic(){if(document.visibilityState!=='visible')return;if(!dit){dit=true;dire('vue')}if(++vu>10){dire('lu');clearInterval(t)}}
tic();
document.addEventListener('click',function(ev){
  var a=ev.target.closest&&ev.target.closest('a[href]');if(!a)return;
  var h=a.getAttribute('href'),c=/^tel:/.test(h)?'appel':/wa\.me|whatsapp/.test(h)?'whatsapp':/^mailto:/.test(h)?(/maquette|ce site/i.test(a.textContent)?'devis':'mail'):a.target==='_blank'?'maquette':'';
  if(c)dire('clic',c);
},true);
/* demande vraiment envoyée depuis la page (maquette, « Je veux ce site », rappel) */
document.addEventListener('mf-demande',function(){dire('clic','devis')});
})();
