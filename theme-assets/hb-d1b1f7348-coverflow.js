// Independently authored coverflow, following the user's visual reference.
// No React Bits source or licensed package is included.
export function initCoverflow(section){
 if(!section)return;
 const stage=section.querySelector('.joy-carousel'),cards=[...stage.querySelectorAll('.joy-slide')],count=section.querySelector('.carousel-count'),caption=section.querySelector('.carousel-caption'),pause=section.querySelector('.carousel-autoplay'),media=matchMedia('(prefers-reduced-motion:reduce)');
 let index=0,drag=null,timer=0,inView=false,hover=false,userPaused=false,wheelAt=0,suppressClick=false;
 stage.classList.add('is-ready');
 function layout(offset=0){
  const w=stage.clientWidth,active=Math.min(w*(w<760?.78:.43),960),h=active/1.5,neighbor=active*.33,sliver=active*.075,gap=w<760?12:22;
  stage.style.setProperty('--active-height',h+'px');
  cards.forEach((card,i)=>{
   let d=(i-index+cards.length)%cards.length;if(d>cards.length/2)d-=cards.length;const a=Math.abs(d),width=a===0?active:a===1?neighbor:sliver,height=a===0?h:h*.66;
   const x=a===0?0:Math.sign(d)*(active/2+gap+(a===1?neighbor/2:neighbor+gap+sliver/2));
   card.style.width=width+'px';card.style.height=height+'px';card.style.transform=`translate(calc(-50% + ${x+offset}px),-50%)`;card.style.zIndex=String(5-a);
  });
 }
 function schedule(){clearTimeout(timer);if(inView&&!hover&&!document.hidden&&!userPaused&&!media.matches&&!section.contains(document.activeElement))timer=setTimeout(()=>go(index+1),5000);}
 function go(next){
  const previous=index;index=(next+cards.length)%cards.length;stage.dataset.index=String(index);
  cards.forEach((card,i)=>{const active=i===index,link=card.querySelector('a');card.classList.toggle('is-active',active);link.tabIndex=active?0:-1;link.setAttribute('aria-current',String(active));link.setAttribute('aria-label',active?card.dataset.title+' Explore Sirius':'Show scene: '+card.dataset.title);});
  if(previous!==index){const active=cards[index];active.classList.remove('color-arriving');void active.offsetWidth;active.classList.add('color-arriving');}
  count.textContent=String(index+1).padStart(2,'0')+' / '+String(cards.length).padStart(2,'0');caption.querySelector('h2').textContent=cards[index].dataset.title;caption.querySelector('a').href=cards[index].querySelector('a').href;layout();schedule();
 }
 section.querySelectorAll('[data-carousel-step]').forEach(b=>b.addEventListener('click',()=>go(index+Number(b.dataset.carouselStep))));
 pause.addEventListener('click',()=>{userPaused=!userPaused;pause.setAttribute('aria-pressed',String(userPaused));pause.setAttribute('aria-label',userPaused?'Resume scene rotation':'Pause scene rotation');pause.textContent=userPaused?'Play':'Pause';schedule();});
 stage.addEventListener('click',e=>{if(suppressClick){e.preventDefault();suppressClick=false;return;}const card=e.target.closest('.joy-slide');if(!card)return;const next=cards.indexOf(card);if(next!==index){e.preventDefault();go(next);}});
 stage.addEventListener('keydown',e=>{if(e.altKey||e.ctrlKey||e.metaKey)return;const key=e.key;if(['ArrowLeft','ArrowRight','Home','End'].includes(key)){e.preventDefault();go(key==='Home'?0:key==='End'?cards.length-1:index+(key==='ArrowRight'?1:-1));}if(e.target===stage&&key==='Enter')cards[index].querySelector('a').click();});
 stage.addEventListener('wheel',e=>{
  if(e.ctrlKey||e.deltaMode===2)return;const delta=Math.abs(e.deltaX)>Math.abs(e.deltaY)?e.deltaX:e.deltaY;if(!delta)return;
  if(delta<0&&index===0||delta>0&&index===cards.length-1)return;
  e.preventDefault();if(performance.now()-wheelAt<750||Math.abs(delta)<8)return;wheelAt=performance.now();go(index+Math.sign(delta));
 },{passive:false});
 stage.addEventListener('pointerdown',e=>{if(e.button!==0)return;clearTimeout(timer);suppressClick=false;drag={x:e.clientX,y:e.clientY,time:performance.now(),active:false,id:e.pointerId};});
 stage.addEventListener('pointermove',e=>{if(!drag)return;const dx=e.clientX-drag.x,dy=e.clientY-drag.y;if(!drag.active&&Math.abs(dy)>Math.abs(dx)&&Math.abs(dy)>9){drag=null;schedule();return;}if(!drag.active&&Math.abs(dx)>9){drag.active=true;stage.setPointerCapture(e.pointerId);stage.classList.add('is-dragging');}if(drag.active){e.preventDefault();layout(dx*.75);}});
 function release(e,cancel=false){if(!drag)return;const d=drag;drag=null;stage.classList.remove('is-dragging');if(d.active){suppressClick=true;setTimeout(()=>suppressClick=false,250);const dx=e.clientX-d.x,velocity=dx/Math.max(16,performance.now()-d.time);if(!cancel&&(Math.abs(dx)>35||Math.abs(velocity)>.3))go(index-Math.sign(dx));else layout();if(stage.hasPointerCapture(d.id))stage.releasePointerCapture(d.id);}schedule();}
 stage.addEventListener('pointerup',e=>release(e));stage.addEventListener('pointercancel',e=>release(e,true));stage.addEventListener('dragstart',e=>e.preventDefault());
 section.addEventListener('pointerenter',e=>{if(e.pointerType!=='touch'){hover=true;schedule();}});section.addEventListener('pointerleave',()=>{hover=false;schedule();});
 section.addEventListener('focusin',schedule);section.addEventListener('focusout',()=>queueMicrotask(schedule));document.addEventListener('visibilitychange',schedule);media.addEventListener('change',()=>{stage.classList.toggle('reduced-motion',media.matches);schedule();});
 const observer=new IntersectionObserver(entries=>{inView=entries[0].isIntersecting;schedule();},{threshold:.2});observer.observe(section);new ResizeObserver(()=>layout()).observe(stage);
 stage.classList.toggle('reduced-motion',media.matches);go(0);
}
