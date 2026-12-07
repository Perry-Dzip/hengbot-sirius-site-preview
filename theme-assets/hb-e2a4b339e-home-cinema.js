import { homeLanguage, mountHomeSection } from "./hb-home-editor.js";
import {initCoverflow} from "./hb-d1b1f7348-coverflow.js";
import {initHeroCipher} from "./hb-d5fca9c6c-hero-cipher.js";

initCoverflow(document.querySelector('.joy-carousel-section'));

export function initHeroFilm(hero,video,scope) {
 const heading=hero.querySelector('.hero-reveal');
 const phrases=[...hero.querySelectorAll('.hero-phrase')];
 const reduced=matchMedia('(prefers-reduced-motion:reduce)');
 const root=document.documentElement;
 const isSketch=()=>root.dataset.style==='sketch';
 const isReduced=()=>reduced.matches||root.dataset.reduce==='true';
 const portrait=matchMedia('(max-width:760px)');
 let chinese=homeLanguage()==='zh';
 let playRequested=false,editing=false,generation=0,phase=-1;
 const posterOnly=video.hasAttribute('data-poster-only');
 const cipher=initHeroCipher(hero,isReduced,scope);

 function setHeroLanguage(language){
  cipher.cancel();
  chinese=language==='zh';
  const key = chinese ? 'zh' : 'en';
  const lines = [];
  phrases.forEach(phrase => [...phrase.children].forEach(line => {
    line.textContent = line.dataset[key] || line.dataset.en;
    lines.push(line.textContent);
  }));
  heading?.setAttribute('aria-label', 'Sirius. ' + lines.join(' '));
  const cta = hero.querySelector('.hero-bottom-cta [data-en]');
  if (cta) cta.textContent = cta.dataset[key] || cta.dataset.en;
  cipher.refresh();
  cipher.reveal(phrases[Math.max(0,phase)]);
 }
 scope.on(document, 'sirius-site-language',event=>setHeroLanguage(event.detail.language));
 setHeroLanguage(chinese?'zh':'en');

 function showPhase(next){
  if(next===phase)return;
  phase=next;
  phrases.forEach((phrase,index)=>phrase.classList.toggle('is-current',index===phase));
  hero.dataset.phase=String(phase+1);
  requestAnimationFrame(()=>{ if (!scope.signal.aborted) cipher.reveal(phrases[phase]); });
 }
 function updateStatement(){
  if(!phrases.length||isSketch())return;
  const duration=Number.isFinite(video.duration)&&video.duration>0?video.duration:24;
  showPhase(Math.min(phrases.length-1,Math.floor(video.currentTime/duration*phrases.length)));
 }

 function shouldPlay(){return playRequested&&!editing&&!posterOnly&&!isSketch()&&!isReduced()&&!document.hidden;}

 async function sync(){
  const token=++generation;
  if(!shouldPlay()){
   video.pause();
   if(editing||posterOnly||isSketch()||isReduced()){
    video.classList.remove('is-playing');
    hero.dataset.film='poster';
    showPhase(0);
   }
   return;
  }

  const source=portrait.matches?video.dataset.portrait:video.dataset.wide;
  if(video.getAttribute('src')!==source){
   video.classList.remove('is-playing');
   hero.dataset.film='loading';
   video.src=globalThis.HBSiriusDraft.media(source);
   video.muted=true;
   video.load();
  }
  try{
   await video.play();
   if(token!==generation)return;
   if(!shouldPlay()){video.pause();return;}
   video.classList.add('is-playing');
   hero.dataset.film='playing';
   updateStatement();
  }catch{
   if(token!==generation)return;
   video.classList.remove('is-playing');
   hero.dataset.film='poster';
  }
 }

 scope.on(video, 'timeupdate',updateStatement);
 scope.on(video, 'seeked',updateStatement);
 scope.on(video, 'loadedmetadata',updateStatement);
 scope.on(video, 'error',()=>{
  ++generation;
  video.classList.remove('is-playing');
  hero.dataset.film='poster';
 });
 scope.on(portrait, 'change',sync);
 scope.on(reduced, 'change',sync);
 scope.on(window, 'sirius:stylechange',sync);
 scope.observe(new MutationObserver(sync),root,{attributes:true,attributeFilter:['data-reduce']});
 function pauseFilm(){
  ++generation;
  playRequested=false;
  cipher.cancel();
  video.pause();
 }
 scope.on(window, 'pagehide', pauseFilm);
 scope.cleanup(pauseFilm);
 updateStatement();
 sync();

 return {
  setEditing(selected){
   editing=selected;
   sync();
  },
  setPlaying(playing){
   if(playing===playRequested)return;
   playRequested=playing;
   sync();
  },
  restart(){
   video.currentTime=0;
   showPhase(0);
  },
 };
}

// The photo owns the copy reveal: the text follows its entrance instead of arriving early.
mountHomeSection('.home-companion', (section, scope) => {
 const pieces=[...section.querySelectorAll('h2,p,a')];
 const media=matchMedia('(prefers-reduced-motion:reduce)');
 const isReduced=()=>media.matches||document.documentElement.dataset.reduce==='true';
 let near=false,frame=0;
 const clamp=n=>Math.max(0,Math.min(1,n));
 function paint(){
  frame=0;
  if(isReduced()){pieces.forEach(el=>{el.style.removeProperty('opacity');el.style.removeProperty('transform');});return;}
  const rect=section.getBoundingClientRect();
  const progress=clamp((innerHeight*.88-rect.top)/Math.max(1,Math.min(rect.height,innerHeight*.68)));
  pieces.forEach((el,i)=>{const raw=clamp((progress-i*.11)/.68),value=raw*raw*(3-2*raw);el.style.opacity=String(value);el.style.transform=`translateY(${((1-value)*26).toFixed(2)}px)`;});
 }
 function schedule(){if(!frame&&!document.hidden&&(near||isReduced()))frame=requestAnimationFrame(paint);}
 scope.observe(new IntersectionObserver(entries=>{near=entries[0].isIntersecting;if(near)schedule();},{rootMargin:'20% 0px'}),section);
 scope.on(window, 'scroll',schedule,{passive:true});scope.on(window, 'resize',schedule,{passive:true});
 scope.on(media, 'change',schedule);
 scope.observe(new MutationObserver(schedule),document.documentElement,{attributes:true,attributeFilter:['data-reduce']});
 scope.cleanup(() => cancelAnimationFrame(frame));
 paint();
});
