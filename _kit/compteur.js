/* Compteur d'ouvertures (€ CASH, 02/12/2026) : page, identifiant du lien, appareil. Ni cookie, ni stockage, ni IP gardée, ni saisie.
   Deux signaux : « ouvre » à l'affichage, « lu » après 10 s à l'écran. Muet hors mfgraphic, pour un robot, et pour ?r=moi (Mathys). */
(function(){
'use strict';
if(!/(^|\.)mfgraphic\.(be|fr)$/.test(location.hostname)||navigator.webdriver)return;
var seg=location.pathname.split('/'),page=seg[1]||'';if(page==='google'&&seg[2])page='google/'+seg[2];   // pages Google Shopping (09/12) : google/<boutique>-<clé>
var m=location.search.match(/[?&]r=([a-z0-9-]{1,24})/i),r=m?m[1]:'';
if(r==='moi'||!page||/immobarkus|^equilibrio|^mentions|^accueil/.test(page))return;
var app=window.matchMedia&&matchMedia('(pointer: coarse)').matches?'tel':'ordi';
function dire(e){var i=new Image();i.referrerPolicy='no-referrer';i.src='https://crm.mfgraphic.be/ouverture?p='+encodeURIComponent(page)+'&r='+r+'&e='+e+'&d='+app+'&k='+Date.now().toString(36)}
var vu=0,dit=false,fini=false;
function tic(){if(document.visibilityState!=='visible')return;if(!dit){dit=true;dire('ouvre')}if(++vu>10&&!fini){fini=true;dire('lu');clearInterval(t)}}
var t=setInterval(tic,1000);tic();
})();
