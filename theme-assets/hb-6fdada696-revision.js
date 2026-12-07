import {initFAQDrawers} from "./hb-2655453d4-faq-drawers.js";
import {initScenarioDrawer} from "./hb-b5afe9e04-scenario-drawer.js";
if (document.body.dataset.page !== 'home') initFAQDrawers();
const navigationLanguage=new URL(location.href).searchParams.get('lang')==='zh'?'zh':'en';
for(const link of document.querySelectorAll('[data-scenario-link],[data-detail-link]')){const url=new URL(link.href);url.searchParams.set('lang',navigationLanguage);link.href=url.href;}
const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];
const menu=$('#scenario-menu');
initScenarioDrawer();

if(document.body.dataset.page==='reserve'){
 const subnav=$('.reserve-subnav'),details=$('#reserve-details'),header=$('.site-header'),buybar=$('.reserve-buybar');
 const idleDelay=3500;
 let idleTimer=0,scheduled=0,lastScrollAt=0,interactionUntil=0;
 document.body.classList.remove('chrome-hidden');
 function clearIdle(){clearTimeout(idleTimer);idleTimer=0;}
 function showChrome(){clearIdle();document.body.classList.remove('reserve-tools-hidden');}
 function chromeInUse(){
  const focused=document.activeElement;
  return performance.now()<interactionUntil||menu?.getAttribute('aria-expanded')==='true'||header?.dataset.menuOpen==='true'||document.querySelector('dialog[open]')||[header,subnav,buybar].some(el=>el?.contains(focused)&&focused?.matches(':focus-visible'));
 }
 function revealAfterIdle(){
  idleTimer=0;
  const remaining=idleDelay-(performance.now()-lastScrollAt);
  if(remaining>1){idleTimer=setTimeout(revealAfterIdle,remaining);return;}
  document.body.classList.remove('reserve-tools-hidden');
 }
 function updateChrome(){scheduled=0;subnav.hidden=details.getBoundingClientRect().top>140;}
 addEventListener('scroll',()=>{
  lastScrollAt=performance.now();clearIdle();
  if(chromeInUse())showChrome();else document.body.classList.add('reserve-tools-hidden');
  idleTimer=setTimeout(revealAfterIdle,idleDelay);
  if(!scheduled)scheduled=requestAnimationFrame(updateChrome);
 },{passive:true});
 document.addEventListener('focusin',showChrome);
 document.addEventListener('keydown',event=>{if(['Tab','ArrowUp','ArrowDown','Home','End','PageUp','PageDown'].includes(event.key))showChrome();});
 document.addEventListener('pointerdown',event=>{
  if(event.target.closest('.reserve-subnav,.reserve-buybar,.site-header')){interactionUntil=performance.now()+500;showChrome();}
 });
 addEventListener('pagehide',()=>{clearIdle();cancelAnimationFrame(scheduled);scheduled=0;});
 addEventListener('pageshow',()=>{showChrome();updateChrome();});
 document.addEventListener('visibilitychange',()=>{
  if(document.hidden){clearIdle();cancelAnimationFrame(scheduled);scheduled=0;}
  else{showChrome();updateChrome();}
 });
 const links=[...subnav.querySelectorAll('nav a')],observer=new IntersectionObserver(entries=>{for(const entry of entries)if(entry.isIntersecting)links.forEach(a=>a.toggleAttribute('aria-current',a.hash==='#'+entry.target.id));},{rootMargin:'-20% 0px -60% 0px'});
 links.map(a=>$(a.hash)).filter(Boolean).forEach(el=>observer.observe(el));updateChrome();
 const tabs=$$('[data-calculation]');function calculation(id){const direct=id==='direct';tabs.forEach(b=>{const active=b.dataset.calculation===id;b.setAttribute('aria-selected',String(active));b.tabIndex=active?0:-1;});$('#calculation-panel').setAttribute('aria-labelledby','calc-'+id);$('#calc-first').textContent=direct?'—':'D';$('#calc-later').textContent=direct?'P':'P − C';$('#calc-total').textContent=direct?'P':'P − C + D';$('#calc-saving').textContent=direct?'No voucher applied':'Net savings = C − D';}
 tabs.forEach((b,i)=>{b.addEventListener('click',()=>calculation(b.dataset.calculation));b.addEventListener('keydown',e=>{if(['ArrowLeft','ArrowRight','Home','End'].includes(e.key)){e.preventDefault();const next=e.key==='Home'?0:e.key==='End'?1:1-i;tabs[next].focus();tabs[next].click();}});});
}
