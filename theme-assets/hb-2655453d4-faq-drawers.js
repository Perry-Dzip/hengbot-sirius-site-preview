export function initFAQDrawers(root = document, signal){
 const media=matchMedia('(prefers-reduced-motion:reduce)');
 const reduced=()=>media.matches||document.documentElement.dataset.reduce==='true';
 for(const list of root.querySelectorAll('.faq-list')){
  if(list.dataset.faqReady==='true')continue;list.dataset.faqReady='true';
  const items=[...list.querySelectorAll(':scope > details')],states=new Map();
  function setOpen(item,open){
   const state=states.get(item),{summary,body}=state;if(state.open===open&&!state.animation)return;
   const start=item.open?body.getBoundingClientRect().height:0;state.animation?.cancel();state.open=open;
   item.open=true;item.classList.toggle('is-expanded',open);summary.setAttribute('aria-expanded',String(open));body.inert=!open;
   const end=open?body.firstElementChild.getBoundingClientRect().height:0;
   function finish(){if(state.open!==open)return;item.open=open;body.style.height='';state.animation=null;}
   if(reduced()){finish();return;}
   body.style.height=start+'px';
   const animation=body.animate({height:[start+'px',end+'px'],opacity:[open?.45:1,open?1:0]},{duration:open?420:320,easing:'cubic-bezier(.22,.75,.25,1)',fill:'forwards'});
   state.animation=animation;animation.onfinish=()=>{if(state.animation!==animation)return;animation.cancel();finish();};
  }
  let initial=items.find(item=>item.open);
  for(const item of items){
   const summary=item.querySelector('summary'),body=document.createElement('div'),inner=document.createElement('div');body.className='faq-answer';inner.className='faq-answer-inner';
   [...item.children].filter(el=>el!==summary).forEach(el=>inner.append(el));body.append(inner);item.append(body);
   const open=item===initial;item.open=open;item.classList.toggle('is-expanded',open);summary.setAttribute('aria-expanded',String(open));body.inert=!open;states.set(item,{summary,body,open,animation:null});
   function change(open) {
    if (open) for (const other of items) if (other !== item && states.get(other).open) setOpen(other,false);
    setOpen(item,open);
   }
   summary.addEventListener('click',event=>{event.preventDefault();change(!states.get(item).open);},{signal});
   item.addEventListener('hb:faq:open', () => change(true), {signal});
  }
  media.addEventListener('change',()=>{for(const [item,state]of states){state.animation?.cancel();state.animation=null;item.open=state.open;state.body.style.height='';}},{signal});
  signal?.addEventListener('abort',()=>{for(const state of states.values())state.animation?.cancel();},{once:true});
 }
}
