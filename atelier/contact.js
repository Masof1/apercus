const form=document.querySelector('form'), result=form.querySelector('[role=status]'), submit=form.querySelector('button')
const live=location.origin==='https://mfgraphic.be'
form.addEventListener('submit',async e=>{
 e.preventDefault()
 if(submit.disabled)return
 const {commerce,contact}=form.elements
 const c=commerce.value.trim(),r=contact.value.trim()
 result.replaceChildren()
 for(const field of [commerce,contact])field.removeAttribute('aria-invalid')
 function error(field,msg){result.textContent=msg;field.setAttribute('aria-invalid','true');field.focus()}
 if(!c)return error(commerce,'Il manque '+(document.body.classList.contains('refonte')?'l’adresse de votre site.':'le nom de votre commerce.'))
 if(!(/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(r)||(/^[+0-9 ./()-]+$/.test(r)&&/^\d{8,14}$/.test(r.replace(/\D/g,'')))))return error(contact,'Indiquez un e-mail complet ou un numéro de téléphone.')
 const ref=document.referrer?new URL(document.referrer).hostname:''
 const tag=new URLSearchParams(location.search).get('de')
 const source=['annuo','cylex','fiche','credit'].includes(tag)?tag:(/^(www\.)?google\.(be|com|fr)$/.test(ref)?'google':'inconnu')
 const data={type:'maquette',commerce:c,contact:r,site:'',page:location.pathname+'?de='+source}
 if(!live){
 result.textContent='Aperçu local. Champs valides, rien envoyé. '
 const link=document.createElement('a')
 link.href='https://mfgraphic.be/?de='+document.body.className+'#lead'
 link.textContent='Voir le formulaire public'
 result.append(link);result.focus();return
 }
 submit.disabled=true;result.textContent='Envoi en cours…'
 const control=new AbortController(),timer=setTimeout(()=>control.abort(),15000)
 try{
 const res=await fetch('https://crm.mfgraphic.be/demande',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(data),signal:control.signal})
 if(!res.ok||!(await res.json()).ok)throw Error('Non confirmé')
 form.reset();document.dispatchEvent(new Event('mf-demande'));result.textContent='Merci, votre demande est arrivée. Je vous envoie votre maquette sous 24 h.'
 submit.textContent='Demande reçue'
 }catch(err){
 result.textContent='Envoi non confirmé. Pour vérifier avant de recommencer, écrivez à mathys@mfgraphic.be ou appelez le 0489 99 36 11.'
 submit.disabled=false
 }finally{clearTimeout(timer);result.focus()}
})
