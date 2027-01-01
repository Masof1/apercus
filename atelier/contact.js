/* Formulaire des six pages simples. Ce qui est joignable se décide dans /v9/demande.js (MF.contact), comme sur l'accueil :
   une seule règle de saisie, la même que le service (relais-demande/service/demande.py). Sans ce fichier, la règle courte du service prend le relais. */
const form=document.querySelector('form'), result=form.querySelector('[role=status]'), submit=form.querySelector('button')
const live=location.origin==='https://mfgraphic.be'
const MAIL=/^[A-Za-z0-9._%+'-]{1,64}@(?:[A-Za-z0-9](?:[A-Za-z0-9-]{0,61}[A-Za-z0-9])?\.)+[A-Za-z]{2,24}$/
function lire(r){
 if(window.MF&&MF.contact)return MF.contact(r)
 const n=r.replace(/\D/g,'')
 if(MAIL.test(r))return{v:r,mail:'',brut:r}
 return !r.includes('@')&&/^\d{8,14}$/.test(n)&&!/^(\d)\1*$/.test(n)?{v:r,mail:'',brut:r}:null
}
function pourquoi(r){
 if(!r)return 'Il manque votre e-mail ou votre numéro de téléphone.'
 if(/@.*[^\x00-\x7f]/.test(r))return 'Cette adresse e-mail contient un accent ou un signe spécial après le @. Corrigez-la, ou laissez votre numéro de téléphone.'
 if(r.includes('@'))return 'Cette adresse e-mail semble mal écrite. Vérifiez-la. Exemple : nom@gmail.com.'
 return window.MF&&MF.pourquoi?MF.pourquoi(r):'Je ne reconnais pas ce numéro ou ce mail. Exemple : 0470 12 34 56.'
}
function lien(href,texte){const a=document.createElement('a');a.href=href;a.textContent=texte;if(/^https/.test(href)){a.target='_blank';a.rel='noopener'}return a}
/* Un échec garde la saisie et laisse trois issues à toucher, le message déjà écrit. */
function echec(texte,c,r){
 const mot='Bonjour Mathys, je voudrais une maquette gratuite. '+(document.body.classList.contains('refonte')?'Mon site : ':'Mon commerce : ')+c+'. Mon contact : '+r
 const sur=encodeURIComponent(Array.from(mot).filter(x=>!/^[\uD800-\uDFFF]$/.test(x)).join('')) /* un émoji coupé ferait échouer l'adresse */
 const p=document.createElement('p'),issues=document.createElement('div')
 p.textContent=texte;issues.className='issues'
 issues.append(lien('https://wa.me/32489993611?text='+sur,'WhatsApp'),lien('tel:+32489993611','Appeler le 0489 99 36 11'),lien('mailto:mathys@mfgraphic.be?subject='+encodeURIComponent('Maquette gratuite')+'&body='+sur,'E-mail'))
 result.replaceChildren(p,issues)
}
form.addEventListener('submit',async e=>{
 e.preventDefault()
 if(submit.disabled)return
 const {commerce,contact}=form.elements
 const c=commerce.value.trim(),r=contact.value.trim()
 result.replaceChildren()
 for(const field of [commerce,contact])field.removeAttribute('aria-invalid')
 function error(field,msg){result.textContent=msg;field.setAttribute('aria-invalid','true');field.focus()}
 if(!c)return error(commerce,'Il manque '+(document.body.classList.contains('refonte')?'l’adresse de votre site.':'le nom de votre commerce.'))
 const lu=lire(r)
 if(!lu)return error(contact,pourquoi(r))
 const ref=document.referrer?new URL(document.referrer).hostname:''
 const tag=new URLSearchParams(location.search).get('de')
 const source=['annuo','cylex','fiche','credit'].includes(tag)?tag:(/^(www\.)?google\.(be|com|fr)$/.test(ref)?'google':'inconnu')
 const data={type:'maquette',commerce:c,contact:lu.v,courriel:lu.mail,saisie:lu.brut,site:'',page:location.pathname+'?de='+source}
 if(!live){
 result.textContent='Aperçu local. Champs valides, rien envoyé. '
 const link=document.createElement('a')
 link.href='https://mfgraphic.be/?de='+document.body.className+'#lead'
 link.textContent='Voir le formulaire public'
 result.append(link);result.focus();return
 }
 submit.disabled=commerce.readOnly=contact.readOnly=true;result.textContent='Envoi en cours…'
 const control=new AbortController(),timer=setTimeout(()=>control.abort(),15000)
 let raison=''
 try{
 const res=await fetch('https://crm.mfgraphic.be/demande',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(data),signal:control.signal})
 const rep=await res.json().catch(()=>({}))
 if(!res.ok||!rep.ok){raison=rep.raison||'';throw Error('Non confirmé')}
 form.reset();document.dispatchEvent(new Event('mf-demande'));result.textContent='Merci, votre demande est arrivée. Je vous envoie votre maquette sous 24 h.'
 submit.textContent='Demande reçue';result.focus()
 }catch(err){
 submit.disabled=false
 if(raison==='contact'){
  echec('Votre demande n’est pas partie : cet e-mail ou ce numéro n’a pas été accepté. Corrigez-le et renvoyez, ou contactez-moi directement :',c,r)
  contact.setAttribute('aria-invalid','true');contact.focus()
 }else{
  /* « incertain », « encours » ou aucune réponse : peut-être partie. Toute autre raison : le service dit que rien n'est parti. */
  echec(raison&&!/^(incertain|encours)$/.test(raison)?'Votre demande n’est pas partie. Contactez-moi directement, votre message est déjà écrit :':'Je n’ai pas la confirmation que votre demande est arrivée. Contactez-moi directement, votre message est déjà écrit :',c,r)
  result.focus()
 }
 }finally{clearTimeout(timer);commerce.readOnly=contact.readOnly=false}
})
