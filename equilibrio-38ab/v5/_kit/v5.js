/* v5 · barre flottante des sous-pages (téléphone) : absente sur le héros, présente après (it. 3).
   L'accueil garde la sienne (v2.js). La règle .k-barre.cache (formulaire ou infos à l'écran) l'emporte toujours. */
(function(){var b=document.querySelector('.k-barre');if(!b||document.querySelector('.v5-dip'))return;var h=document.querySelector('.v4-heros');
function f(){var lim=h?h.offsetHeight*.8:innerHeight*.7;b.classList.toggle('vis',scrollY>lim)}
addEventListener('scroll',f,{passive:true});addEventListener('resize',f);f()})();
