import {commerceConfig,kits,commonBox,kitTotals} from "./hb-e947cba40-reserve-v7-config.js";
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
let selected=kits.some(k=>k.id===params.get('plan'))?params.get('plan'):'starter';
const mode=params.get('mode')==='direct_purchase'?'direct_purchase':commerceConfig.mode;
let quantity=1,faqGroup='voucher',returnFocus=null;
const t=(en,zh)=>language==='zh'?zh:en;
const value=x=>typeof x==='string'?x:x[language];
const money=n=>new Intl.NumberFormat('en-US',{style:'currency',currency:commerceConfig.currency,maximumFractionDigits:0}).format(n);
const arrow='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true"><path d="M7 17 17 7M7 7h10v10"/></svg>';
const escapeHtml = input => String(input).replace(/[&<>"']/g, value => ({
 '&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'
})[value]);
function hostCopy(host,key,en,zh){
 const attr='data-'+key+'-'+language;
 return escapeHtml(host.getAttribute(attr)||t(en,zh));
}
function merchantFaq(){
 return [...document.querySelectorAll('template[data-reserve-faq-block]')];
}
const groups={voucher:()=>t('Voucher','定金券'),payment:()=>t('Payment','付款'),delivery:()=>t('Delivery','交付'),support:()=>t('Returns & support','退款与支持')};
const questions={
 voucher:[
  ['What does the $10 buy?','这 $10 买到什么？',()=>t('It is a preview of a deposit voucher for $50 credit toward an eligible future Sirius order. It is not a robot purchase. This local Demo does not charge you.','这是未来符合条件的 Sirius 订单抵扣 $50 的定金券预览，不是整机购买。此本地 Demo 不会扣款。')],
  ['Does it reserve a robot or delivery date?','会锁定机器或交付日期吗？',()=>t('No. A voucher does not automatically reserve inventory, guarantee a shipping date or include shipping. The robot order is a separate purchase when sales open.','不会。定金券不会自动锁定库存、保证发货日期或包含运费；整机开售后需要另行下单。')],
  ['Do I need to choose a kit today?','现在必须选套装吗？',()=>t('The kit selector here is for comparison. It does not lock a Starter or Essentials robot order or change the $10 voucher preview. Eligibility follows the final offer terms.','这里选择套装仅用于对比，不会锁定 Starter 或 Essentials 整机订单，也不会改变 $10 定金券预览。适用范围以最终活动条款为准。')],
 ],
 payment:[
  ['How much do I save overall?','两笔合计能省多少？',()=>t(`The $50 future credit minus the $10 voucher payment gives ${money(40)} in overall savings. Using the current reference prices, the combined totals are ${money(859)} for Starter and ${money(1019)} for Essentials, before any tax and shipping.`,`未来抵扣 $50，减去今天支付的 $10，两笔合计净省 $40。按当前参考价计算，Starter 合计 $859，Essentials 合计 $1,019，未含税费和运费。`)],
  ['When do I pay for Sirius?','什么时候支付整机款？',()=>t('The eligible robot order is paid separately when sales open. The $50 credit is applied to that later order according to the final redemption terms. No robot balance is collected in this Demo.','整机开售时需要单独下单，按最终兑换条款在后续订单中抵扣 $50。此 Demo 不收取整机余款。')],
  ['Can I pay on this page?','现在可以在这里付款吗？',()=>t('This is a local preview. The button opens a voucher summary; there is no payment form, live checkout or order creation.','此页面是本地预览。按钮会打开定金券说明，不会显示支付表单、进入真实结账或创建订单。')],
 ],
 delivery:[
  ['When and where will Sirius ship?','什么时候发货？配送到哪里？',()=>t('Shipping regions, dates, taxes and delivery charges will be shown with the final robot offer. A voucher alone does not confirm them.','配送地区、时间、税费和运费将在整机正式活动中说明，定金券本身并不确认这些条件。')],
  ['What do connected features need?','联网功能需要什么？',()=>t('Supported AI conversations and App features depend on the applicable mode, service availability, binding and network connection. Review the product details and the service terms before ordering.','AI 对话与 App 功能取决于相应模式、服务可用性、绑定与网络连接。下单前请查看产品详情及服务条款。')],
 ],
 support:[
  ['Can I refund an unused voucher?','未使用的定金券可以退款吗？',()=>t('Voucher refunds follow the final voucher offer terms and are separate from physical-product returns. Contact support for the applicable conditions before purchasing. This Demo does not accept payment.','定金券退款适用最终券活动条款，与实体产品退货不同。购买前请向支持团队确认适用条件；此 Demo 不接受付款。')],
  ['What is the robot return policy?','整机适用什么退货政策？',()=>t('The current policy describes conditional returns within 30 days for unopened, unused items with intact seals, original packaging and accessories. It is not an unconditional trial. Read the full policy for the applicable requirements.','当前政策为 30 天内有条件退货：须未拆封、未使用、封条完好，保留原包装和配件，并非无条件试用。请以完整政策中的具体要求为准。')],
  ['How can I get help?','如何获取帮助？',()=>t('Contact support@hengbot.com. Warranty coverage is component-specific and subject to the full warranty policy.','请联系 support@hengbot.com。保修按部件及完整保修政策的条件执行。')],
 ]
};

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
  [t('Controller','控制手柄'),'controller'],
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
 const extras=kit.id==='essentials'&&!customImage
  ?`${image(host.dataset.compareController,'controller')}${image(host.dataset.compareBattery,'battery')}${image(host.dataset.compareDock,'dock')}`
  :'';
 return `<div class="v7-kit-art v7-kit-art--${kit.id}">
  <div class="v7-kit-art-products">${customImage?image(customImage,'custom'):`${image(host.dataset.compareSirius,'sirius')}${extras}`}</div>
  ${showTitle?`<h4>${escapeHtml(kit.name)}</h4>`:''}
 </div>`;
}

function renderKits(){
 const host=document.getElementById('v7-kits');
 if(!host)return;
 host.innerHTML=`<span class="v7-anchor" id="package-comparison"></span><span class="v7-anchor" id="deposit-accessories"></span>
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
    <p id="v7-spec-price-note">${t('USD reference prices, before tax and shipping.','美元参考价，未含税费及运费。')} ${mode==='deposit'?t('Voucher preview: $10 for $50 credit on an eligible future order.','定金券预览为 $10，符合条件的后续订单可抵扣 $50。'):''}</p>
    <div><a class="v7-plain-link" href="./?view=sirius&lang=${language}#specs">${t('View full product details','查看完整产品详情')} ↗</a><a class="v7-plain-link" href="${escapeHtml(commerceConfig.policies.warranty)}">${t('Limited warranty','有限保修')} ↗</a></div>
   </footer>
  </div>
 </div>`;
}
function renderCommerce(){
 const commerceHost=document.getElementById('v7-commerce');
 if(!commerceHost)return;
 const a=kitTotals(selected,quantity),direct=mode==='direct_purchase';
 const heading=direct?t('Your next hello.','下一次招呼，快到了。'):hostCopy(commerceHost,'heading','Calculate your total.','计算总花费');
 const lead=direct?t('Preview your robot order.','预览你的整机订单。'):hostCopy(commerceHost,'lead','','');
 commerceHost.innerHTML=`<span class="v7-anchor" id="savings"></span>
 <header class="v7-section-heading v7-frame"><h2>${heading}</h2>${lead?`<p>${lead}</p>`:''}</header>
 <div class="v7-commerce-grid v7-frame"><div class="v7-credit-story"><div class="v7-credit-equation"><div><strong>${money(direct?a.directTotal:a.today)}</strong><span>${direct?t('Robot reference total','整机参考合计'):t('Voucher today','今天的定金券')}</span></div>${direct?'':`<span class="v7-credit-arrow" aria-hidden="true">→</span><div><strong>${money(a.credit)}</strong><span>${t('Credit on a later order','后续订单可抵扣')}</span></div>`}</div>
 <p class="v7-saving">${direct?t('Reference pricing · preview only','参考价格 · 仅供预览'):t(`Save ${money(a.saving)} overall.`,`两笔合计净省 ${money(a.saving)}。`)}</p>${direct?`<p class="v7-voucher-clarity">${t('Final SKU, inventory, taxes, shipping and checkout must be configured before sales open.','正式销售前，需要配置 SKU、库存、税费、配送和结账。')}</p>`:''}
 <button class="v7-button v7-commerce-primary" type="button" data-v7-buy>${direct?t('Preview robot order','预览整机订单'):hostCopy(commerceHost,'button','Preview the $10 voucher','预览 $10 定金券')}${arrow}</button></div>
 <aside class="v7-costs" aria-label="${t('Reference order breakdown','参考费用明细')}"><div class="v7-cost-kit"><span id="v7-cost-kit-label">${t('Future kit comparison','未来套装对比')}</span><div class="v7-cost-switch" role="group" aria-labelledby="v7-cost-kit-label">${kits.map(kit=>`<button type="button" data-kit-picker="${kit.id}" aria-pressed="${kit.id===selected}">${kit.name}</button>`).join('')}</div></div>
 ${direct?`<label class="v7-quantity">${t('Quantity','数量')}<input type="number" min="1" max="9" value="${quantity}" data-v7-quantity></label>`:''}
 <dl><div><dt>${t('Robot reference price','整机参考价格')}</dt><dd>${money(a.kit.price)}</dd></div>${direct?'':`<div><dt>${t('Future credit','后续抵扣')}</dt><dd>−${money(a.credit)}</dd></div><div class="v7-cost-subtotal"><dt>${t('Robot payment later','后续整机支付')}</dt><dd>${money(a.later)}</dd></div><div><dt>${t('Voucher payment today','今天的定金券')}</dt><dd>${money(a.today)}</dd></div>`}<div class="v7-cost-total"><dt>${direct?t('Reference total','参考合计'):t('Combined total','两笔合计')}</dt><dd>${money(direct?a.directTotal:a.combined)}</dd></div></dl></aside></div>
 <div id="deposit-rules" class="v7-how v7-frame"><h3>${t('How the voucher works.','定金券，怎么用。')}</h3><ol><li><strong>${t('Start with the voucher.','先了解定金券。')}</strong><p>${t('Pay $10 when the approved offer opens.','正式活动开放后，支付 $10。')}</p></li><li><strong>${t('Choose Sirius at launch.','整机开售时选择套装。')}</strong><p>${t('Place an eligible robot order separately.','另行购买符合条件的 Sirius 整机。')}</p></li><li><strong>${t('Apply the $50 credit.','使用 $50 抵扣。')}</strong><p>${t('Redeem according to the final offer terms.','按最终活动条款兑换并支付差额。')}</p></li></ol></div>
 <div id="reserve-faq" class="v7-faq v7-frame"><h3>${hostCopy(commerceHost,'faq','A few good questions.','你可能还想知道。')}</h3><div class="v7-faq-groups" role="group" aria-label="${t('Question topics','问题分类')}">${Object.keys(groups).map(g=>`<button data-faq-group="${g}" class="${faqGroup===g?'is-active':''}" aria-pressed="${faqGroup===g}">${groups[g]()}</button>`).join('')}</div><div class="v7-faq-items" role="region" aria-label="${t('Questions and answers','问题与回答')}" tabindex="0"></div><div class="v7-policy-links"><a href="${commerceConfig.policies.returns}">${t('Product return policy','整机退货政策')} ↗</a><a href="${commerceConfig.policies.warranty}">${t('Limited warranty','有限保修')} ↗</a><a href="./?view=support">${t('Contact support','联系支持')} ↗</a></div></div>
 <section id="reserve-interest" class="v7-finale-glass" aria-labelledby="reserve-finale-title">
  <img class="v7-finale-product" src="${escapeHtml(commerceHost.dataset.finaleImage||globalThis.HBSiriusDraft.asset("/assets/reserve-v7/finale-bow-studio.webp"))}" width="896" height="962" alt="${t('Sirius lowering its head in a playful bow','Sirius 低头摆出邀请玩耍的姿势')}" loading="lazy" decoding="async">
  <div class="v7-finale-invitation">
   <h3 id="reserve-finale-title">${hostCopy(commerceHost,'finale','Your next hello.','期待下一次招呼。')}<br>${hostCopy(commerceHost,'finale-line','A little closer.','再近一点。')}</h3>
   ${direct?'':`<div class="v7-finale-value" role="group" aria-label="${t(`${money(a.today)} voucher for ${money(a.credit)} credit toward an eligible order`,`${money(a.today)} 定金券，符合条件的订单可抵扣 ${money(a.credit)}`)}"><span>${money(a.today)}</span><i aria-hidden="true">→</i><span>${money(a.credit)}</span></div>`}
   <button type="button" class="v7-button" data-v7-buy>${direct?t('Preview robot order','预览整机订单'):hostCopy(commerceHost,'button','Preview the $10 voucher','预览 $10 定金券')}${arrow}</button>
  </div>
 </section>`;
 renderFaq(commerceHost);
}
function faqItem(index,question,answer){
 return `<h4><button type="button" data-faq-item="${index}" aria-expanded="false" aria-controls="v7-answer-${index}">${escapeHtml(question)}<span aria-hidden="true">+</span></button></h4><div class="v7-faq-answer" id="v7-answer-${index}" aria-hidden="true" inert><div><p>${escapeHtml(answer)}</p></div></div>`;
}
function renderFaq(host){
 const container=host.querySelector('.v7-faq-items');
 if(!container)return;
 container.replaceChildren();
 let index=0;
 for(const template of merchantFaq()){
  const active=template.dataset.topic===faqGroup;
  if(!active&&!window.Shopify?.designMode)continue;
  const [stockGroup,stockIndex]=template.dataset.stockQuestion.split('_');
  const stock=questions[stockGroup]?.[Number(stockIndex)];
  const question=template.dataset[language==='zh'?'questionZh':'questionEn']||stock?.[language==='zh'?1:0]
   ||template.dataset.questionEn||template.dataset.questionZh;
  const answer=template.dataset[language==='zh'?'answerZh':'answerEn']||stock?.[2]()
   ||template.dataset.answerEn||template.dataset.answerZh;
  if(!question&&!window.Shopify?.designMode)continue;
  const block=template.content.firstElementChild.cloneNode();
  block.hidden=!active;
  block.dataset.reserveFaqItem=template.dataset.reserveFaqBlock;
  block.innerHTML=faqItem(index++,question||t('Add a question','填写问题'),answer);
  container.append(block);
 }
 container.scrollTop=0;
}
function setFaqGroup(host, group){
 if(!Object.hasOwn(groups,group)||faqGroup===group)return;
 faqGroup=group;
 host.querySelectorAll('[data-faq-group]').forEach(button=>{
  const active=button.dataset.faqGroup===faqGroup;
  button.classList.toggle('is-active',active);
  button.setAttribute('aria-pressed',String(active));
 });
 renderFaq(host);
}
function setOpenFaq(host, button, expanded){
 host.querySelectorAll('[data-faq-item]').forEach(item=>{
  const open=item===button&&expanded;
  item.setAttribute('aria-expanded',String(open));
  const panel=document.getElementById(item.getAttribute('aria-controls'));
  panel.setAttribute('aria-hidden',String(!open));
  panel.inert=!open;
  panel.classList.toggle('is-open',open);
 });
}
function selectKit(id){if(!kits.some(k=>k.id===id))return;selected=id;const url=new URL(location.href);url.searchParams.set('plan',selected);history.replaceState(null,'',url);renderCommerce();window.dispatchEvent(new CustomEvent('v7:selection'))}
function render(){renderKits();renderCommerce();window.dispatchEvent(new CustomEvent('v7:selection'))}
render();

const dialog=document.createElement('dialog');dialog.className='v7-preview-dialog';dialog.setAttribute('aria-labelledby','v7-preview-title');document.body.append(dialog);
function openPreview(opener){
 returnFocus=opener instanceof HTMLElement?opener:document.activeElement;const a=kitTotals(selected,quantity);const direct=mode==='direct_purchase';
 dialog.innerHTML=`<button class="v7-dialog-close" aria-label="${t('Close preview','关闭预览')}" data-v7-close>×</button><p class="v7-dialog-kicker">${t('Preview only','仅供预览')}</p><h2 id="v7-preview-title">${direct?t('Your robot preview.','整机订单预览。'):t('Your voucher preview.','定金券预览。')}</h2><div class="v7-modal-amount"><strong>${money(direct?a.directTotal:a.today)}</strong><span>${direct?t('Reference total','参考合计'):t('Voucher payment','定金券金额')}</span></div><p>${direct?t(`${a.quantity} × Sirius ${a.kit.name}. Final SKU, stock, tax and shipping are not connected.`,`${a.quantity} × Sirius ${a.kit.name}。尚未连接正式 SKU、库存、税费和配送。`):t('$50 credit toward an eligible future Sirius order. The robot is a separate purchase.','$50 用于未来符合条件的 Sirius 订单，整机须另行购买。')}</p><p class="v7-modal-highlight">${t('No charge. No order created.','不会扣款，也不会创建订单。')}</p><p class="v7-modal-note">${t('Payment and final offer terms are not activated in this local Demo.','本地 Demo 未启用支付及最终活动条款。')}</p><button class="v7-button" data-v7-close>${t('Back to Sirius','返回页面')}</button>`;
 if(!dialog.open)dialog.showModal();dialog.querySelector('[data-v7-close]').focus();
}
function closePreview(){dialog.close();returnFocus?.focus()}
document.addEventListener('click',e=>{
 const target=e.target instanceof Element?e.target:null;if(!target)return;
 const buy=target.closest('[data-v7-buy]');if(buy){e.preventDefault();openPreview(buy);return}
 const close=target.closest('[data-v7-close]');if(close){closePreview();return}
 const picker=target.closest('[data-kit-picker]');if(picker){if(picker.dataset.kitPicker!==selected){selectKit(picker.dataset.kitPicker);document.getElementById('v7-commerce')?.querySelector(`[data-kit-picker="${selected}"]`)?.focus({preventScroll:true})}return}
 const host=target.closest('#v7-commerce');
 if(!host)return;
 const group=target.closest('[data-faq-group]');
 if(group){setFaqGroup(host,group.dataset.faqGroup);return;}
 const faq=target.closest('[data-faq-item]');
 if(faq)setOpenFaq(host,faq,faq.getAttribute('aria-expanded')!=='true');
});
document.addEventListener('shopify:section:load',event=>{
 if(event.target.querySelector('#v7-commerce'))renderCommerce();
 if(event.target.querySelector('#v7-kits'))renderKits();
});
document.addEventListener('shopify:block:select',event=>{
 const template=merchantFaq().find(item=>item.dataset.reserveFaqBlock===event.detail?.blockId);
 const host=template?.parentElement.previousElementSibling;
 if(!host?.matches('#v7-commerce'))return;
 setFaqGroup(host,template.dataset.topic);
 const row=[...host.querySelectorAll('[data-reserve-faq-item]')].find(item=>item.dataset.reserveFaqItem===template.dataset.reserveFaqBlock);
 const button=row?.querySelector('[data-faq-item]');
 if(button){setOpenFaq(host,button,true);row.scrollIntoView({block:'nearest'});}
});
function setQuantity(value){
 const next=kitTotals(selected,value).quantity;
 if(next===quantity)return;
 quantity=next;
 renderCommerce();
 window.dispatchEvent(new CustomEvent('v7:selection'));
}
document.addEventListener('change',e=>{if(e.target.matches('[data-v7-quantity]'))setQuantity(e.target.value)});
dialog.addEventListener('click',e=>{if(e.target===dialog){const b=dialog.getBoundingClientRect();if(e.clientX<b.left||e.clientX>b.right||e.clientY<b.top||e.clientY>b.bottom)closePreview()}});
dialog.addEventListener('cancel',()=>returnFocus?.focus());
function setLanguage(lang){const next=String(lang).startsWith('zh')?'zh':'en';if(language!==next){language=next;render();if(dialog.open)openPreview(returnFocus)}}
window.addEventListener('v7:language',e=>setLanguage(e.detail?.lang||e.detail?.language||'en'));
window.ReserveV7Commerce={setLanguage,selectKit,setQuantity,openPreview,getSelection:()=>({mode,kit:selected,quantity,...kitTotals(selected,quantity),checkoutEnabled:false})};
function resolveHash(){document.getElementById(location.hash.slice(1))?.scrollIntoView({block:'start'})}
addEventListener('hashchange',resolveHash);if(location.hash)requestAnimationFrame(resolveHash);
