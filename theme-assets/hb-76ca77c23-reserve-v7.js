import { bindSpringScroll, installSpringPress, reducedMotion } from "./hb-b665df3ac-spring-motion.js";
installSpringPress();
const commerceReady=import("./hb-bc44a1a92-reserve-v7-commerce.js?v=2a9df44f9b54");
commerceReady.then(()=>window.ReserveV7Commerce?.setLanguage(lang)).catch(error=>console.error('Commerce preview unavailable',error));

const root=document.documentElement;
const reduced=matchMedia('(prefers-reduced-motion: reduce)');
const mobile=matchMedia('(max-width:700px)');
let paused=false;
let lang=new URLSearchParams(location.search).get('lang')||(/zh/.test(new URLSearchParams(location.search).get('review')||'')?'zh':'en');
lang=lang.startsWith('zh')?'zh':'en';
function localize(scope){
 scope.querySelectorAll('[data-en][data-zh]').forEach(el=>el.textContent=el.dataset[lang]);
}
function setLanguage(value){
 lang=value;root.lang=lang==='zh'?'zh-CN':'en';
 localize(document);
 window.ReserveV7Commerce?.setLanguage(lang);
 window.dispatchEvent(new CustomEvent('v7:language',{detail:{lang}}));
 const url=new URL(location.href);url.searchParams.set('lang',lang);history.replaceState(null,'',url);
}
setLanguage(lang);
const directory='/assets/reserve-v7/';
function studioLighting(video){
 const data=video.dataset;
 if(!data.nightPoster)return false;
 data.dayPoster??=video.getAttribute('poster');
 const dark=root.dataset.appearance==='dark';
 const frame=dark?data.nightPoster:data.dayPoster;
 if(video.getAttribute('poster')!==frame)video.setAttribute('poster',frame);
 return dark;
}
function prepareFilm(video,force=false){
 const night=studioLighting(video);
 const mobileSource=mobile.matches&&video.dataset.filmMobileSrc;
 const source=night?video.dataset.nightFilm:mobileSource||video.dataset.filmSrc;
 const variant=night?'night':mobileSource?'fixed-mobile':source?'fixed':mobile.matches?'mobile':'desktop';
 const key=video.dataset.film;
 const poster=mobileSource?video.dataset.filmMobilePoster:video.dataset.filmDesktopPoster;
 if(poster&&video.getAttribute('poster')!==poster)video.setAttribute('poster',poster);
 if(!source&&!video.hasAttribute('data-film-poster')&&!video.closest('.v7-media-loop'))video.poster=globalThis.HBSiriusDraft.media(`${directory}${key}-${variant}.webp`);
 if(video.dataset.variant!==variant||force){
  video.dataset.variant=variant;video.pause();video.removeAttribute('src');
  video.classList.remove('is-playing');
  if(!reducedMotion()&&!navigator.connection?.saveData){video.dataset.src=globalThis.HBSiriusDraft.media(source||`${directory}${key}-${variant}.mp4`);video.dataset.loaded='false'}
  else{delete video.dataset.src;video.load()}
 }
}
const videos=new Map();
function mountFilms(scope) {
 scope.querySelectorAll('video[data-night-poster]:not([data-film])').forEach(studioLighting);
 for(const video of scope.querySelectorAll('video[data-film]')){
  if(videos.has(video))continue;
  const controller=new AbortController();
  const observer=video.parentElement.querySelector('.v7-shell-preview')?finishObserver:video.closest('.v7-media-loop')?cardFilmObserver:filmObserver;
  const {signal}=controller;
  videos.set(video,{controller,observer});
  prepareFilm(video);
  if(video.closest('.v7-media-loop')){
   video.addEventListener('playing',()=>video.classList.add('is-playing'),{signal});
   for(const event of ['error','emptied'])video.addEventListener(event,()=>video.classList.remove('is-playing'),{signal});
  }
  observer.observe(video);
 }
}
function unmountFilms(scope) {
 for(const video of scope.querySelectorAll('video[data-film]')){
  const mounted=videos.get(video);
  if(!mounted)continue;
  mounted.controller.abort();
  mounted.observer.unobserve(video);
  video.pause();
  videos.delete(video);
 }
}
function playVisible(video){
 if(paused||reducedMotion()||document.hidden||video.dataset.inView!=='true'||video.closest('.reserve-gallery-slide[aria-hidden=true]'))return;
 if(video.dataset.loaded!=='true'&&video.dataset.src){video.src=globalThis.HBSiriusDraft.media(video.dataset.src);video.load();video.dataset.loaded='true'}
 if(video.hasAttribute('src'))video.play().catch(()=>{});
}
function updateFilmVisibility(entries){
 for(const { target, isIntersecting, intersectionRatio } of entries){
  const inView=isIntersecting&&intersectionRatio>=.02;
  target.dataset.inView=String(inView);
  inView?playVisible(target):target.pause();
 }
}
const filmObserver=new IntersectionObserver(updateFilmVisibility,{rootMargin:'120px',threshold:.02});
const finishObserver=new IntersectionObserver(updateFilmVisibility,{rootMargin:'80px 0px 720px',threshold:.02});
const cardFilmObserver=new IntersectionObserver(updateFilmVisibility,{threshold:.02});
mountFilms(document);
function updateMedia(force=false){for(const video of videos.keys()){prepareFilm(video,force);playVisible(video)}}
mobile.addEventListener('change',()=>updateMedia());reduced.addEventListener('change',()=>{updateMedia(true);scheduleScroll()});
new MutationObserver(()=>{
 document.querySelectorAll('video[data-night-poster]:not([data-film])').forEach(studioLighting);
 for(const video of videos.keys()){
  if(!video.dataset.nightFilm)continue;
  const time=video.currentTime;
  prepareFilm(video);
  playVisible(video);
  if(time>0&&video.hasAttribute('src'))video.currentTime=time;
 }
}).observe(root,{attributes:true,attributeFilter:['data-appearance']});
new MutationObserver(()=>updateMedia(true)).observe(root,{attributes:true,attributeFilter:['data-reduce']});
document.addEventListener('visibilitychange',()=>{
 for(const video of videos.keys())document.hidden?video.pause():playVisible(video);
});
document.querySelector('[data-film-pause]')?.addEventListener('click',event=>{
 paused=!paused;event.currentTarget.setAttribute('aria-pressed',String(paused));
 event.currentTarget.setAttribute('aria-label',paused?'Play rendered films':'Pause rendered films');
 event.currentTarget.innerHTML=paused?'<svg viewBox="0 0 24 24" fill="currentColor"><path d="m9 5 11 7-11 7Z"/></svg>':'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M9 5v14M15 5v14"/></svg>';
 for(const video of videos.keys())paused?video.pause():playVisible(video);
});
let reveals;
if(!reduced.matches){
 root.classList.add('v7-js');
 reveals=new IntersectionObserver(entries=>{for(const e of entries)if(e.isIntersecting){e.target.classList.add('is-visible');reveals.unobserve(e.target)}},{threshold:.12});
}
function mountReveals(scope) {
 scope.querySelectorAll('.v7-reveal').forEach((el,i)=>{el.style.transitionDelay=`${i%2*80}ms`;reveals?.observe(el)});
}
mountReveals(document);
const header=document.querySelector('.fusion-header');
const sequences=new WeakMap();
function mountSequences(scope){
 for(const sequence of scope.querySelectorAll('[data-card-sequence]')){
  if(sequences.has(sequence))continue;
  const controller=new AbortController();
  sequences.set(sequence,controller);
  bindSpringScroll(
   sequence.querySelector('.v7-card-window'),
   [...sequence.querySelectorAll('.v7-capability')],
   {previous:sequence.querySelector('[data-card-prev]'),next:sequence.querySelector('[data-card-next]'),signal:controller.signal}
  );
 }
}
mountSequences(document);
document.addEventListener('shopify:section:load',event=>{
 const scope=event.target;
 localize(scope);
 mountFilms(scope);
 mountReveals(scope);
 mountSequences(scope);
 scheduleScroll();
});
document.addEventListener('shopify:section:unload',event=>{
 const scope=event.target;
 unmountFilms(scope);
 for(const element of scope.querySelectorAll('.v7-reveal'))reveals?.unobserve(element);
 for(const sequence of scope.querySelectorAll('[data-card-sequence]')){
  sequences.get(sequence)?.abort();
  sequences.delete(sequence);
 }
 scheduleScroll();
});
document.addEventListener('shopify:section:reorder',scheduleScroll);
let queued=false;
const clamp=v=>Math.max(0,Math.min(1,v));
function scrollState(){
 queued=false;
 const hero=document.querySelector('#overview');
 const sections=[...document.querySelectorAll('#main .v7-chapter')];
 const active=sections.find(s=>{const b=s.getBoundingClientRect();return b.top<=86&&b.bottom>86});
 header?.classList.toggle('v7-over-dark',(!active||['overview','v7-discover','v7-design','v7-control-modes','v7-kits','v7-commerce'].includes(active.id))&&!(active?.id==='overview'&&hero?.classList.contains('v7-shop')));
 if(hero&&!reduced.matches&&!hero.classList.contains('v7-shop')) {
  const h=hero.getBoundingClientRect();
  document.querySelector('.v7-hero-film')?.style.setProperty('transform',`scale(${1+clamp(-h.top/innerHeight)*.045})`);
 }
}
function scheduleScroll(){if(!queued){queued=true;requestAnimationFrame(scrollState)}}
addEventListener('scroll',scheduleScroll,{passive:true});addEventListener('resize',scheduleScroll);scheduleScroll();
const detail=document.querySelector('.v7-detail-film video');
const detailCopy={design:{en:['Built as one.','From the head to the feet, one connected mechanical design.'],zh:['完整，协调。','从头部到脚端，一套协调的机械结构。']},joint:{en:['Motion, connected.','The real joints and linkages, brought into focus.'],zh:['连接，每一次动作。','走近真实的机械关节与连杆。']},face:{en:['Face to face.','The actual display, camera opening and head assembly.'],zh:['表情，都在眼里。','真实的面屏、摄像头开孔与头部结构。']}};
document.querySelectorAll('[data-detail]').forEach(button=>button.addEventListener('click',()=>{
 const key=button.dataset.detail;detail.dataset.film=key;prepareFilm(detail,true);playVisible(detail);
 document.querySelectorAll('.v7-detail-choices button').forEach(b=>{const on=b.dataset.detail===key;b.classList.toggle('is-active',on);b.setAttribute('aria-pressed',String(on))});
 const texts=detailCopy[key];const title=document.querySelector('.v7-detail-caption h3'),copy=document.querySelector('.v7-detail-caption p');
 title.dataset.en=texts.en[0];title.dataset.zh=texts.zh[0];copy.dataset.en=texts.en[1];copy.dataset.zh=texts.zh[1];title.textContent=texts[lang][0];copy.textContent=texts[lang][1];
 document.querySelectorAll('.v7-hotspot').forEach(h=>h.hidden=key!=='design');
}));

// Local-only QA uses an inert DOM signal; it cannot reach any checkout service.
document.body.dataset.v7Ready='true';
