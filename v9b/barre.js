(function(){var n=document.querySelector('.bar'),b=n&&n.querySelector('.b-moi');if(!b)return;var h=n.querySelector('.b-ile,.b-bulle'),p=n.querySelector('.b-plus');
function mettre(o){h.classList.toggle('on',o);b.setAttribute('aria-expanded',o);p.inert=!o}
b.addEventListener('click',function(){mettre(!h.classList.contains('on'));b.focus({preventScroll:true})});
document.addEventListener('pointerdown',function(e){if(!h.contains(e.target))mettre(false)});
addEventListener('scroll',function(){if(h.classList.contains('on')&&!n.y)n.y=scrollY;if(n.y&&Math.abs(scrollY-n.y)>60){n.y=0;mettre(false)}},{passive:true});
n.addEventListener('keydown',function(e){if(e.key==='Escape'){mettre(false);b.focus()}})})();