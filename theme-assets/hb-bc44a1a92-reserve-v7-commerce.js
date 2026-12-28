import {commerceConfig,kits,commonBox} from "./hb-e947cba40-reserve-v7-config.js";
import {specs} from "./hb-fc782e0d6-reserve-copy.js";

const specsByKey=new Map(specs.map(spec=>[spec.key,spec]));
const specGroups=[
 {label:{en:'Build',zh:'机身'},keys:['name','color','package','weight','material']},
 {label:{en:'Motion',zh:'关节与运动'},keys:['degrees-of-freedom','motors','leg-length','x-axis','y-axis']},
 {label:{en:'Power',zh:'电池与充电'},keys:['battery','charging-time','runtime','pd-charging']},
 {label:{en:'Vision & sensing',zh:'视觉与感知'},keys:['camera','video','display','display-resolution','sensors']},
 {label:{en:'Audio & connectivity',zh:'音频、存储与连接'},keys:['microphones','speaker','built-in-storage','connectivity']},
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
function comparisonGroup(title, rows, rowOffset, id=''){
 return `<tbody${id?` id="${id}"`:''}>${rows.map(([label,cells],index)=>`
  <tr${(rowOffset+index)%2===0?' class="v7-spec-row--striped"':''}>${index===0?`<th class="v7-spec-category" scope="rowgroup" rowspan="${rows.length}"><span>${escapeHtml(title)}</span></th>`:''}
   <th class="v7-spec-label" scope="row">${escapeHtml(label)}</th>${cells}
  </tr>`).join('')}</tbody>`;
}

function sharedSpec(key){
 const spec=specsByKey.get(key);
 return [value(spec.label),`<td colspan="${kits.length}">${escapeHtml(value(spec.value))}</td>`];
}

function boxStatus(included,extra=false){
 const check='<svg class="v7-box-mark" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m4.5 10 3.5 3.5 7.5-7"/></svg>';
 const slash='<span class="v7-box-mark" aria-hidden="true">/</span>';
 const status=included?t('In this kit','此套装包含'):t('Not in this kit','此套装不含');
 return `<td class="v7-spec-box-status${extra?' v7-spec-box-status--extra':''}">${included?check:slash}<span class="v7-box-status-text">${status}</span></td>`;
}

function kitInclusions(){
 const commonCells=kits.map(()=>boxStatus(true)).join('');
 const shared=commonBox.map(item=>[value(item),commonCells]);
 const extras=[
  [t('Gamepad · black or white','手柄 · 黑色或白色'),'controller'],
  [t('Charging dock','充电仓'),'chargingDock'],
  [t('Extra battery × 1','额外电池 × 1'),'extraBattery'],
 ];
 return [...shared,...extras.map(([label,field])=>[label,kits.map(kit=>{
  const included=kit[field];
  return boxStatus(included,included&&kit.id==='essentials'&&!kits.some(other=>other.id!==kit.id&&other[field]));
 }).join('')])];
}

function comparisonBody(){
 const groups=[
  ...specGroups.map(group=>({label:value(group.label),rows:group.keys.map(sharedSpec)})),
  {label:t('In the box','包装与配件'),rows:kitInclusions(),id:'versions'},
  {label:t('Support','售后'),rows:[sharedSpec('warranty')]},
 ];
 let rowOffset=0;
 return groups.map(({label,rows,id})=>{
  const group=comparisonGroup(label,rows,rowOffset,id);
  rowOffset+=rows.length;
  return group;
 }).join('');
}

function renderKitArt(host,kit,showTitle=false){
 const customImage=host.getAttribute('data-'+kit.id+'-image');
 const image=(src,part)=>`<img class="v7-kit-art-${part}" src="${escapeHtml(src)}" alt="" loading="lazy" decoding="async">`;
 const scene = new URLSearchParams(location.search).get('kit-art');
 const variant = !customImage && /^0[1-4]$/.test(scene) ? scene : '';
 const product = variant === '01' ? image(host.dataset.compareBody,'body') : image(host.dataset.compareSirius,'sirius');
 const flatlay = kit.id === 'starter' ? host.dataset.compareStarter : host.dataset.compareEssentials;
 const extras=kit.id==='essentials'&&!customImage
  ?`${image(host.dataset.compareController,'controller')}${image(host.dataset.compareBattery,'battery')}${image(host.dataset.compareDock,'dock')}`
  :'';
 const artwork = customImage ? image(customImage,'custom') : variant === '02' ? image(flatlay,'flatlay') : product+extras;
 return `<div class="v7-kit-art v7-kit-art--${kit.id}">
  <div class="v7-kit-art-products" data-kit-art="${variant}">${artwork}</div>
  ${showTitle?`<h4>${escapeHtml(kit.name)}</h4>`:''}
 </div>`;
}

function renderKits(){
 const host=document.getElementById('v7-kits');
 if(!host)return;
 host.innerHTML=`<span class="v7-anchor" id="package-comparison"></span>
 <header class="v7-section-heading v7-frame"><h2 id="v7-kits-title">${hostCopy(host,'heading','Choose your kind of play.','选一种，你的玩法。')}</h2></header>
 <div class="v7-kit-supplement v7-frame" id="specifications">
  <div class="v7-spec-comparison">
   <div class="v7-kit-art-grid" aria-hidden="true">${kits.map(kit=>renderKitArt(host,kit,true)).join('')}</div>
   <table class="v7-spec-table" aria-label="${t('Specifications and kit contents','规格与套装内容')}" aria-describedby="v7-spec-price-note">
    <colgroup><col class="v7-spec-group-col"><col class="v7-spec-label-col"><col span="${kits.length}"></colgroup>
    <thead>
     <tr class="v7-spec-art-row" aria-hidden="true"><td colspan="2"></td>${kits.map(kit=>`<td>${renderKitArt(host,kit)}</td>`).join('')}</tr>
     <tr class="v7-spec-columns"><th scope="col">${t('Category','分类')}</th><th scope="col">${t('Details','项目')}</th>${kits.map(kit=>`<th scope="col" class="v7-spec-kit-title"><span>${escapeHtml(kit.name)}</span></th>`).join('')}</tr>
    </thead>
    ${comparisonBody()}
    <tfoot><tr><th colspan="2" scope="row">${t('Robot reference price','整机参考价格')}</th>${kits.map(kit=>`<td>${money(kit.price)}</td>`).join('')}</tr></tfoot>
   </table>
   <footer class="v7-spec-footer">
    <p id="v7-spec-price-note">${t('USD reference prices, before tax and shipping.','美元参考价，未含税费及运费。')}</p>
    <div><a class="v7-plain-link" href="./?view=sirius&lang=${language}#specs">${t('View full product details','查看完整产品详情')} ↗</a><a class="v7-plain-link" href="${escapeHtml(commerceConfig.policies.warranty)}">${t('Limited warranty','有限保修')} ↗</a></div>
   </footer>
  </div>
 </div>`;
}

function setLanguage(lang) {
 language=lang.startsWith('zh')?'zh':'en';
 renderKits();
}
window.ReserveV7Commerce = {setLanguage};
renderKits();
document.addEventListener('shopify:section:load', event => {
 if (event.target.querySelector('#v7-kits')) renderKits();
});
