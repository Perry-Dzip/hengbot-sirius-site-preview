import {commerceConfig,kits} from "./hb-e947cba40-reserve-v7-config.js?v=6fff83f8ef61";

// The complete tables and default kit art ship in the HTML. Enhance without
// rebuilding the section, so deep links and a slow or failed import work.
const money=n=>new Intl.NumberFormat('en-US',{style:'currency',currency:commerceConfig.currency,maximumFractionDigits:0}).format(n);
const escapeHtml = input => String(input).replace(/[&<>"']/g, value => ({
 '&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'
})[value]);
function renderKitArt(host,kit){
 const customImage=host.getAttribute('data-'+kit.id+'-image');
 const image=(src,part)=>`<img class="v7-kit-art-${part}" src="${escapeHtml(src)}" alt="" loading="lazy" decoding="async">`;
 const scene = new URLSearchParams(location.search).get('kit-art');
 const preview = /^0[1-4]$/.test(scene) ? scene : '04';
 const variant = customImage ? '' : preview;
 const product = variant === '01' ? image(host.dataset.compareBody,'body') : image(host.dataset.compareSirius,'sirius');
 const flatlay = kit.id === 'starter' ? host.dataset.compareStarter : host.dataset.compareEssentials;
 const extras=kit.id==='essentials'&&!customImage
  ?`${image(host.dataset.compareController,'controller')}${image(host.dataset.compareBattery,'battery')}${image(host.dataset.compareDock,'dock')}`
  :'';
 const artwork = customImage ? image(customImage,'custom') : variant === '02' ? image(flatlay,'flatlay') : product+extras;
 return `<div class="v7-kit-art v7-kit-art--${kit.id}">
  <div class="v7-kit-art-products" data-kit-art="${variant}">${artwork}</div>
 </div>`;
}

let language='en';
function setLanguage(lang) {
 language=lang?.startsWith('zh')?'zh':'en';
 for (const root of document.querySelectorAll('#specifications,#v7-kits')) {
  root.querySelectorAll('[data-en][data-zh]').forEach(el=>{
   const next=el.dataset[language];
   if(el.textContent!==next)el.textContent=next;
  });
  for(const link of root.querySelectorAll('.v7-plain-link')){
    const url=new URL(link.href);
    url.searchParams.set('lang',language);
    link.href=url.href;
  }
 }
 const host=document.getElementById('v7-kits');
 if(!host)return;
 for(const kit of kits){
  const price=host.querySelector('[data-price-for="'+kit.id+'"]');
  if(price)price.textContent=money(kit.price);
 }
 const art=host.querySelector('.v7-kit-art-grid');
 const requested=new URLSearchParams(location.search).get('kit-art');
 if(art && !art.dataset.enhanced && (host.dataset.starterImage||host.dataset.essentialsImage||/^0[1-3]$/.test(requested))){
  art.innerHTML=kits.map(kit=>renderKitArt(host,kit)).join('');
  art.dataset.enhanced='true';
 }
}
const params=new URLSearchParams(location.search);
window.ReserveV7Commerce = {setLanguage};
setLanguage(params.get('lang')||(/zh/.test(params.get('review')||'')?'zh':'en'));
document.addEventListener('shopify:section:load',e=>{
 if(e.target.querySelector('#v7-kits'))setLanguage(language);
});
