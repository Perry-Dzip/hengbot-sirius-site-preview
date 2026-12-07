// One animation owns the height; reversals start at the visible partial state.
export function initScenarioDrawer(){
 const button=document.querySelector('#scenario-menu'),drawer=document.querySelector('#scenario-drawer'),header=document.querySelector('.site-header');
 if(!button||!drawer||!header)return null;
 const inner=drawer.querySelector('.scenario-drawer-inner'),mobile=matchMedia('(max-width:760px)'),reduced=matchMedia('(prefers-reduced-motion:reduce)');
 const controller=new AbortController(),on=(target,type,callback)=>target?.addEventListener(type,callback,{signal:controller.signal});
 let wanted=false,animation=null,generation=0,openedByHover=false;
 function setOpen(open,{immediate=false}={}){
  if(open===wanted&&!immediate)return;
  const token=++generation,start=drawer.hidden?0:drawer.getBoundingClientRect().height,opacity=drawer.hidden?0:Number(getComputedStyle(drawer).opacity);
  wanted=open;if(!open)openedByHover=false;animation?.cancel();animation=null;
  button.setAttribute('aria-expanded',String(open));drawer.inert=!open;drawer.hidden=false;
  drawer.dataset.state=open?'opening':'closing';drawer.style.height=start+'px';drawer.style.opacity=String(opacity);
  if(open)document.body.classList.remove('chrome-hidden');
  const border=parseFloat(getComputedStyle(drawer).borderTopWidth)||0,target=open?inner.getBoundingClientRect().height+border:0;
  function finish(){
   if(token!==generation)return;
   drawer.style.height=open?'auto':'0px';drawer.style.opacity=open?'1':'0';drawer.hidden=!open;drawer.inert=!open;drawer.dataset.state=open?'open':'closed';
   animation?.cancel();animation=null;
  }
  if(immediate||reduced.matches||!drawer.animate){finish();return;}
  const duration=Math.max(130,(open?520:300)*Math.min(1,Math.abs(target-start)/Math.max(target,start,1)));
  animation=drawer.animate({height:[start+'px',target+'px'],opacity:[opacity,open?1:0]},{duration,easing:open?'cubic-bezier(.22,1,.36,1)':'cubic-bezier(.4,0,.6,1)',fill:'both'});
  animation.onfinish=finish;
 }
 on(button,'click',()=>{const next=!wanted||openedByHover;openedByHover=false;setOpen(next);});
 function hoverOpen(e){if(e.pointerType!=='touch'&&!mobile.matches&&!wanted){openedByHover=true;setOpen(true);}}
 on(button.parentElement,'pointerenter',hoverOpen);
 on(drawer,'pointerenter',hoverOpen);
 on(header,'pointerleave',()=>{if(!mobile.matches&&!header.contains(document.activeElement))setOpen(false);});
 // During pointer focus transfer, activeElement can briefly be <body> between
 // blur and focus. Closing in that microtask makes the destination link inert
 // before its click, so preserve transfers within the header explicitly.
 on(header,'focusout',event=>{
  if(event.relatedTarget&&header.contains(event.relatedTarget))return;
  requestAnimationFrame(()=>{if(!controller.signal.aborted&&!header.contains(document.activeElement))setOpen(false);});
 });
 on(header,'click',e=>{if(e.target.closest('a'))requestAnimationFrame(()=>{if(!controller.signal.aborted)setOpen(false);});});
 on(document,'click',e=>{if(!header.contains(e.target))setOpen(false);});
 on(document,'keydown',e=>{if(e.key==='Escape'&&wanted){e.preventDefault();setOpen(false);button.focus({preventScroll:true});}});
 on(document.querySelector('#menu-toggle'),'click',()=>queueMicrotask(()=>{if(header.dataset.menuOpen!=='true')setOpen(false,{immediate:true});}));
 function place(){setOpen(false,{immediate:true});(mobile.matches?button.parentElement:header).append(drawer);}
 on(mobile,'change',place);on(reduced,'change',()=>setOpen(wanted,{immediate:true}));
 on(window,'resize',()=>{if(wanted)setOpen(true,{immediate:true});});place();
 return {setOpen,dispose(){generation++;animation?.cancel();controller.abort();},getState:()=>({open:wanted,state:drawer.dataset.state})};
}
