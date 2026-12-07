/** Native text decode. One short-lived animation clock, no animation dependency. */
export function initHeroCipher(hero, isReduced, scope) {
 const heading=hero.querySelector('.hero-reveal');
 if(!heading)return {reveal(){},cancel(){},refresh(){}};
 const originals=new Map(),running=new Map();
 const glyphs='ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
 let frame=0,visible=true;
 const remember=()=>{for(const line of heading.querySelectorAll('.hero-phrase > span'))originals.set(line,line.textContent);};
 function cancel(){
  cancelAnimationFrame(frame);frame=0;
  for(const [line,text]of originals){line.textContent=text;line.style.removeProperty('width');}
  running.clear();
 }
 function tick(now){
  frame=0;
  if(isReduced()||document.hidden||!visible){cancel();return;}
  for(const [line,state]of running){
   const progress=Math.max(0,Math.min(1,(now-state.start)/800));
   const unlocked=Math.floor(progress*state.text.length);
   if(now-state.drawAt<38&&progress<1)continue;
   state.drawAt=now;
   line.textContent=[...state.text].map((char,i)=>i<unlocked||/[\s\p{P}]/u.test(char)?char:glyphs[(i*13+Math.floor(now/48))%glyphs.length]).join('');
   if(progress===1){line.textContent=state.text;line.style.removeProperty('width');running.delete(line);}
  }
  if(running.size)frame=requestAnimationFrame(tick);
 }
 function reveal(phrase){
  cancel();remember();
  if(!phrase||isReduced()||document.hidden||!visible)return;
  const start=performance.now();
  for(const [i,line]of [...phrase.children].entries()){
   const text=originals.get(line)??line.textContent;
   const width=line.getBoundingClientRect().width;
   if(width)line.style.width=width+'px';
   running.set(line,{text,start:start+i*70,drawAt:0});
  }
  if(!frame)frame=requestAnimationFrame(tick);
 }
 scope.on(heading, 'pointerenter',()=>reveal(heading.querySelector('.hero-phrase.is-current')));
 scope.observe(new IntersectionObserver(entries=>{visible=entries[0].isIntersecting;if(!visible)cancel();},{threshold:.02}),hero);
 scope.on(document, 'visibilitychange',()=>{if(document.hidden)cancel();});
 scope.on(window, 'resize',cancel,{passive:true});
 scope.on(window, 'sirius:motionchange',cancel);
 scope.on(window, 'pagehide',cancel);
 scope.cleanup(cancel);
 remember();
 return {reveal,cancel,refresh:remember};
}
