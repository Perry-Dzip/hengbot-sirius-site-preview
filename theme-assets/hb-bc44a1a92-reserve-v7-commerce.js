import {commerceConfig,kits,boxContents} from "./hb-e947cba40-reserve-v7-config.js?v=e3f9a7528395";
import {specs} from "./hb-fc782e0d6-reserve-copy.js";

const specsByKey=new Map(specs.map(spec=>[spec.key,spec]));
const specGroups=[
 {label:{en:'Build',zh:'机身'},keys:['name','color','package','weight','material']},
 {label:{en:'Motion',zh:'关节与运动'},keys:['degrees-of-freedom','motors','leg-length','x-axis','y-axis']},
 {label:{en:'Power',zh:'电池与充电'},keys:['battery','charging-time','runtime','pd-charging']},
 {label:{en:'Camera & display',zh:'相机与屏幕'},keys:['camera','video','display','display-resolution']},
 {label:{en:'Audio & sensors',zh:'音频与感知'},keys:['microphones','speaker','sensors']},
 {label:{en:'Storage & connectivity',zh:'存储与连接'},keys:['built-in-storage','connectivity']},
];

const params=new URLSearchParams(location.search);
let language=(params.get('lang')||(/zh/.test(params.get('review')||'')?'zh':'en')).startsWith('zh')?'zh':'en';
const t=(en,zh)=>language==='zh'?zh:en;
const value=x=>typeof x==='string'?x:x[language];
const money=n=>new Intl.NumberFormat('en-US',{style:'currency',currency:commerceConfig.currency,maximumFractionDigits:0}).format(n);
const escapeHtml = input => String(input).replace(/[&<>"']/g, value => ({
 '&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'
})[value]);
function hostCopy(host,key,en,zh){
 const attr='data-'+key+'-'+language;
 return escapeHtml(host.getAttribute(attr)||t(en,zh));
}
function renderSpecifications(){
 const host=document.querySelector('#specifications .v7-spec-groups');
 if(!host)return;
 const link=document.querySelector('#specifications .v7-plain-link');
 if(link){
  const href=new URL(link.href);
  href.searchParams.set('lang',language);
  link.href=href.href;
 }
 host.innerHTML=specGroups.map(({label,keys})=>`
  <div class="v7-spec-group">
   <h3>${escapeHtml(value(label))}</h3>
   <dl>${keys.map(key=>{
    const spec=specsByKey.get(key);
    return `<div><dt>${escapeHtml(value(spec.label))}</dt><dd>${escapeHtml(value(spec.value))}</dd></div>`;
   }).join('')}</dl>
  </div>`).join('');
}

function boxStatus(included){
 const check='<svg class="v7-box-mark" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m4.5 10 3.5 3.5 7.5-7"/></svg>';
 const dash='<span class="v7-box-mark" aria-hidden="true">—</span>';
 const status=included?t('In this kit','此套装包含'):t('Not in this kit','此套装不含');
 return `<td class="v7-spec-box-status${included?' v7-spec-box-status--extra':''}">${included?check:dash}<span class="v7-box-status-text">${status}</span></td>`;
}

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

function renderKits(){
 const host=document.getElementById('v7-kits');
 if(!host)return;
 const shared=boxContents.filter(item=>!item.option);
 const extras=boxContents.filter(item=>item.option);
 const warranty=specsByKey.get('warranty');
 host.innerHTML=`<span class="v7-anchor" id="package-comparison"></span>
 <div class="v7-frame v7-spec-comparison">
  <div class="v7-kit-intro">
   <header class="v7-section-heading">
    <h2 id="v7-kits-title">${hostCopy(host,'heading','Compare kits.','套装对比。')}</h2>
   </header>
   <div class="v7-kit-art-grid" aria-hidden="true">${kits.map(kit=>renderKitArt(host,kit)).join('')}</div>
  </div>
  <table class="v7-spec-table" aria-labelledby="v7-kits-title" aria-describedby="v7-spec-price-note">
   <colgroup><col class="v7-spec-label-col"><col span="${kits.length}"></colgroup>
   <thead><tr class="v7-spec-columns">
    <th scope="col">${t('Kit extras','额外配件')}</th>
    ${kits.map(kit=>`<th scope="col" class="v7-spec-kit-title">${escapeHtml(kit.name)}</th>`).join('')}
   </tr></thead>
   <tbody id="versions">
   ${extras.map(({label,option})=>`
    <tr><th class="v7-spec-label" scope="row">${escapeHtml(value(label))}</th>${kits.map(kit=>boxStatus(kit[option])).join('')}</tr>`).join('')}
   </tbody>
   <tfoot><tr><th scope="row">${t('Reference price','参考价格')}</th>${kits.map(kit=>`<td>${money(kit.price)}</td>`).join('')}</tr></tfoot>
  </table>
  <p id="v7-spec-price-note">${t('USD reference prices, before tax and shipping.','美元参考价，未含税费及运费。')}</p>
  <div class="v7-kit-common">
   <h3>${t('Included in both kits','两个套装均包含')}</h3>
   <ul>${shared.map(item=>`<li>${escapeHtml(value(item.label))}</li>`).join('')}</ul>
   <p><a class="v7-plain-link" href="${escapeHtml(commerceConfig.policies.warranty)}">${escapeHtml(value(warranty.value))} ↗</a></p>
  </div>
 </div>`;
}

function setLanguage(lang) {
 language=lang.startsWith('zh')?'zh':'en';
 renderSpecifications();
 renderKits();
}
window.ReserveV7Commerce = {setLanguage};
setLanguage(language);
document.addEventListener('shopify:section:load', event => {
 if (event.target.querySelector('#v7-kits')) setLanguage(language);
});
