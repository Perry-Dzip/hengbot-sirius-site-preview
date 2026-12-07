import "./hb-bc44a1a92-reserve-v7-commerce.js";
import { bindDragX, clamp, createSpring, reducedMotion, rubberBand } from "./hb-b665df3ac-spring-motion.js";
import {commerceConfig,kitTotals} from "./hb-e947cba40-reserve-v7-config.js";
const money=new Intl.NumberFormat('en-US',{style:'currency',currency:commerceConfig.currency,maximumFractionDigits:0}).format;
function mountGallery(gallery, controller) {
  const slides=[...gallery.querySelectorAll('[data-gallery-slide]')];
  const thumbs=[...gallery.querySelectorAll('[data-gallery-index]')];
  const stage = gallery.querySelector('.reserve-gallery-stage');
  const thumbRail = gallery.querySelector('.reserve-gallery-thumbs');
  if (!stage || !thumbRail || !slides.length || slides.length !== thumbs.length) return;
  const lastSlide = slides.length - 1;
  const { signal } = controller;
  const wrap = position => ((position % slides.length) + slides.length) % slides.length;
  let current = 0, origin = 0, stride = 1, draggingAcrossEnds = false;
  stage.classList.add('spring-gallery');

  const gallerySpring = createSpring(position => {
   slides.forEach((slide, index) => {
    const delta = draggingAcrossEnds ? index - position : wrap(index - position + slides.length / 2) - slides.length / 2;
    slide.style.translate = `${delta * 100}% 0`;
   });
  }, { epsilon: .002, velocityEpsilon: .03 });

  function showSlide(index, velocity) {
   draggingAcrossEnds = velocity !== undefined;
   current = wrap(index);
   slides.forEach((slide, i) => {
    const on = i === current;
    slide.classList.toggle('is-current', on);
    slide.setAttribute('aria-hidden', String(!on));
   });
   thumbs.forEach((button, i) => {
    button.classList.toggle('is-current', i === current);
    button.setAttribute('aria-pressed', String(i === current));
   });
   const active = thumbs[current];
   if (active.offsetLeft < thumbRail.scrollLeft || active.offsetLeft + active.offsetWidth > thumbRail.scrollLeft + thumbRail.clientWidth) {
    thumbRail.scrollTo({left: active.offsetLeft - (thumbRail.clientWidth - active.offsetWidth) / 2, behavior: reducedMotion() ? 'instant' : 'smooth'});
   }
   gallery.querySelector('.reserve-gallery-status').textContent = `${current + 1} / ${slides.length}`;
   gallerySpring.to(index, velocity, () => { if (index !== current) gallerySpring.set(current); });
  }
  slides.forEach(slide => { slide.hidden = false; });
  showSlide(0);
  gallery.addEventListener('click', event => {
   const button = event.target.closest('button');
   if (button?.hasAttribute('data-gallery-index')) showSlide(Number(button.dataset.galleryIndex));
   if (button?.hasAttribute('data-gallery-step')) showSlide(current + Number(button.dataset.galleryStep));
  }, { signal });
  stage.addEventListener('keydown', event => {
   if (['ArrowLeft', 'ArrowRight'].includes(event.key)) {
    event.preventDefault();
    showSlide(current + (event.key === 'ArrowRight' ? 1 : -1));
   }
  }, { signal });
  if (lastSlide) bindDragX(stage, {
   start() {
    stride = stage.clientWidth;
    draggingAcrossEnds = true;
    origin = gallerySpring.value;
    gallerySpring.stop();
    return origin * stride;
   },
   move(dx) {
    const raw = origin - dx / stride;
    const bounded = clamp(raw, 0, lastSlide);
    gallerySpring.set(bounded + rubberBand((raw - bounded) * stride, 220) / stride);
    return gallerySpring.value * stride;
   },
   end(velocity, cancelled) {
    const projected = gallerySpring.value + velocity / stride * .18;
    showSlide(clamp(Math.round(cancelled ? origin : projected), 0, lastSlide), velocity / stride);
   },
  }, { signal });
    const onBlockSelect = event => {
      const block = thumbs.find(button => button.dataset.galleryBlock === event.detail?.blockId);
      if (!block) return;
      showSlide(Number(block.dataset.galleryIndex));
      gallerySpring.set(current);
    };
    document.addEventListener('shopify:block:select', onBlockSelect, { signal });
    signal.addEventListener('abort', gallerySpring.stop, { once: true });
}
function updateShop(){
 const selection=window.ReserveV7Commerce?.getSelection();if(!selection)return;
 const zh=document.documentElement.lang.startsWith('zh');
 const text=(selector,en,cn)=>{const el=document.querySelector(selector);if(el)el.textContent=zh?cn:en};
 const direct=selection.mode==='direct_purchase';
 const quantity=selection.quantity;
 const quantityGroup=document.querySelector('.reserve-shop-quantity');
 if(!quantityGroup)return;
 quantityGroup.hidden=!direct;
 quantityGroup.setAttribute('aria-label',zh?'数量':'Quantity');
 quantityGroup.querySelector('[data-shop-count]').value=quantity;
 for(const button of quantityGroup.querySelectorAll('[data-shop-step]')){
  const decrease=button.dataset.shopStep==='-1';
  button.disabled=decrease?quantity<=1:quantity>=9;
  button.setAttribute('aria-label',decrease?(zh?'减少数量':'Decrease quantity'):(zh?'增加数量':'Increase quantity'));
 }
 document.querySelectorAll('[data-shop-kit]').forEach(button=>{
  const kit=kitTotals(button.dataset.shopKit);
  const on=kit.kit.id===selection.kit.id;
  button.classList.toggle('is-selected',on);
  button.setAttribute('aria-pressed',String(on));
  const original=button.querySelector('[data-shop-kit-original]');
  original.hidden=direct;
  original.textContent=money(kit.kit.price);
  button.querySelector('[data-shop-kit-price]').textContent=money(direct?kit.kit.price:kit.later);
 });
 document.querySelector('.reserve-shop-ticket').classList.toggle('is-direct',direct);
 document.querySelector('[data-shop-credit-stub]').hidden=direct;
 if(direct){
  text('#hero-title','Sirius robot order','Sirius 整机订单');
  text('[data-shop-price]',money(selection.directTotal),money(selection.directTotal));
  text('[data-shop-price-label]','Robot reference total','整机参考合计');
  text('#reserve-shop-kits-label','Kit reference prices','套装参考价');
  text('[data-shop-buy-label]','Preview robot order','预览整机订单');
 }else{
  text('[data-shop-price]',money(selection.today),money(selection.today));
  text('[data-shop-credit]',money(selection.credit),money(selection.credit));
 }
}
document.addEventListener('click', event => {
 const button=event.target.closest('[data-shop-kit],[data-shop-step]');
 if(!button)return;
 const commerce=window.ReserveV7Commerce;
 if(button.dataset.shopKit)commerce?.selectKit(button.dataset.shopKit);
 else if(commerce)commerce.setQuantity(commerce.getSelection().quantity+Number(button.dataset.shopStep));
});
window.addEventListener('v7:selection',updateShop);
window.addEventListener('v7:language',updateShop);
updateShop();

function mountDetail(host, controller) {
 const { signal }=controller;
 const controls=host.closest('#v7-design');
 let detailController,detailLoading;
 function loadDetail(){
  if(detailLoading)return detailLoading;
  detailLoading=import("./hb-d8f6484fe-showcase.js").then(({mountReserveDetailShowcase})=>{
   if(!signal.aborted)return mountReserveDetailShowcase(host,{controls,preset:'body'});
  }).then(renderer=>{
   if(signal.aborted){renderer?.dispose();return;}
   detailController=renderer;
   return renderer;
  }).catch(error=>{
   if(signal.aborted)return;
   host.dataset.reserveDetailError='true';
   console.error('Sirius detail renderer unavailable',error);
  });
  return detailLoading;
 }
 host.addEventListener('reserve-detail-change',event=>{
  const names={body:'Body',leg:'Leg mechanism',head:'Head and expression',battery:'Removable battery'};
  host.setAttribute('aria-label',`Sirius — ${names[event.detail.preset]||'Mechanical detail'}`);
 },{signal});
 const observer=new IntersectionObserver(entries=>{
  if(entries.some(entry=>entry.isIntersecting)){loadDetail();observer.disconnect();}
 },{rootMargin:'550px'});
 observer.observe(host);
 controls.querySelectorAll('[data-reserve-detail-preset]').forEach(button=>{
  button.addEventListener('click',async()=>{
   if(detailController)return;
   const renderer=await loadDetail();
   renderer?.setPreset(button.dataset.reserveDetailPreset);
  },{signal});
 });
 signal.addEventListener('abort',()=>{
  observer.disconnect();
  detailController?.dispose();
 },{once:true});
}

const mounted=new WeakMap();
const features=[
 ['.reserve-gallery',mountGallery],
 ['[data-reserve-detail]',mountDetail],
];
function forParts(root, action) {
 for(const [selector, mount] of features){
  const matches=root.querySelectorAll(selector);
  for(const element of matches)action(element,mount);
 }
}
function mountParts(root){
 forParts(root,(element,mount)=>{
  if(mounted.has(element))return;
  const controller=new AbortController();
  mounted.set(element,controller);
  mount(element,controller);
 });
}
mountParts(document);
document.addEventListener('shopify:section:load',event=>{
 mountParts(event.target);
 updateShop();
});
document.addEventListener('shopify:section:unload',event=>{
 forParts(event.target,element=>{
  mounted.get(element)?.abort();
  mounted.delete(element);
 });
});
