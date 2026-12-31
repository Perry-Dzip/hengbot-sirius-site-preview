(() => {
  'use strict';
  const root=new URL('.',document.currentScript.src), local=window.HBLocal;
  const meta=[
    ['launch','上线前检查','grid'],['launch-hero','首屏与加载速度','film'],
    ['launch-buy','预售价与库存','box'],['launch-data','共创与调研','file'],['launch-account','账户样式','screen']
  ];
  const access='hb.onsite.dec31', choices=access+'.review';
  const incoming=/^#(launch(?:-(?:hero|buy|data|account))?)~([A-Za-z0-9_-]{43})$/.exec(location.hash);
  let token=incoming?.[2], payload, job, sheetKey, clean=()=>{}, bump=()=>{};
  if(!local){
    if(token) {
      try {sessionStorage.setItem(access,token)}catch{}
      history.replaceState(null,'','#'+incoming[1]);
    }else try{token=sessionStorage.getItem(access)}catch{}
  }
  window.addEventListener('hashchange',()=>{if(/^#launch[^~]*~[A-Za-z0-9_-]{43}$/.test(location.hash))location.reload()});
  const active=!!(local||token||/^#launch(?:-|$)/.test(location.hash));
  const routes=active?meta.map(v=>v[0]):[];
  const nav=Object.fromEntries(meta.map(x=>[x[0],x[1]]));
  
  let pending={};
  const get=k=>{
    if(pending[k])return pending[k];
    let record;
    try {record = JSON.parse(localStorage.getItem(choices+'.'+k))}catch{}
    return {choice:payload?.defaults?.[k]||'',...record};
  };
  const put=(k,fields)=>{
    const obj={...get(k),...fields};
    try{localStorage.setItem(choices+'.'+k,JSON.stringify(obj));delete pending[k];return true}
    catch{pending[k]=obj;return false}
  };
  const reviews=()=>active?meta.map(([key,label,art],i)=>({
    key,label,art,channel:'上线前检查',done:!i||!!get(key).choice
  })):[];
  function summary(){
    return routes.slice(1).map(k=>{
      const v=get(k);
      return nav[k]+' · '+(v.choice||'待确认')+(v.note?.trim()?'　'+v.note.trim():'');
    }).join('\n');
  }
  const pack='hb-review-1231-';
  async function read(path){
    if(!sheetKey){
      if(!token||!window.crypto?.subtle)throw Error('link');
      const buf=Uint8Array.from(atob(token.replace(/-/g,'+').replace(/_/g,'/')+'='),c=>c.charCodeAt(0));
      sheetKey=await crypto.subtle.importKey('raw',buf,'AES-GCM',false,['decrypt']);
    }
    const res=await fetch(new URL(pack+path+'.bin'+(path==='index'?'?v=bc4af6abbf5b':''),root),{credentials:'omit',referrerPolicy:'no-referrer'});
    if(!res.ok)throw Error('file');
    const bytes=new Uint8Array(await res.arrayBuffer());
    return crypto.subtle.decrypt({name:'AES-GCM',iv:bytes.slice(0,12),additionalData:new TextEncoder().encode(path)},sheetKey,bytes.slice(12));
  }
  function getData(){
    if(!job)job=local?Promise.resolve(local):read('index').then(buf=>JSON.parse(new TextDecoder().decode(buf))).catch(e=>{job=null;throw e});
    return job;
  }
  function exit(){clean();clean=()=>{}}
  function frame(title,subtitle){
    const box=document.createElement('section');box.className='lr';
    box.innerHTML='<h1></h1><p class="lr-sub"></p>';
    box.querySelector('h1').textContent=title;box.querySelector('p').textContent=subtitle;return box;
  }
  async function mount(view,k,update){
    exit();bump=update||(()=>{});
    const urls=new Set(),cache=new Map(),signal=new AbortController();
    const progress=frame(nav[k],'正在打开审阅内容…');
    view.replaceChildren(progress);
    let box=progress;
    const live=()=>!signal.signal.aborted&&box.isConnected;
    const media=async name=>{
      if(!live())return '';
      if(name.startsWith('hb-'))return new URL(name,root).href;
      if(local)return new URL('media/'+name,root).href;
      if(!payload.files[name])throw Error('media');
      if(!cache.has(name)){
        const p=read(payload.files[name]).then(buf=>{
          if(!live())return '';
          const url=URL.createObjectURL(new Blob([buf],{type:name.endsWith('.mp4')?'video/mp4':'image/webp'}));
          urls.add(url);return url;
        }).catch(e=>{cache.delete(name);throw e});
        cache.set(name,p);
      }
      return cache.get(name);
    };
    clean=()=>{
      signal.abort();
      box.querySelectorAll('video').forEach(v=>{v.pause();v.removeAttribute('src');v.load()});
      box.querySelectorAll('dialog[open]').forEach(d=>d.close());
      urls.forEach(url=>URL.revokeObjectURL(url));
    };
    try{
      payload=await getData();
      if(!live())return;
      box.className='lr lr-'+k;
      box.innerHTML=payload.pages[k];
    }catch(e){
      if(!live())return;
      box.replaceChildren(...frame('内部审阅',!token?'请使用对话里附带的完整工作台链接，或在私人 NAS 打开离线版。':'没有载入本次审阅。请重试，或从对话中的完整链接进入。').childNodes);
      if(token){const again=document.createElement('button');again.textContent='重试';again.onclick=()=>mount(view,k,update);box.append(again)}
      return;
    }
    const q=s=>box.querySelector(s),qa=s=>[...box.querySelectorAll(s)];
    function reflect(){
      const v=get(k);
      for(const b of qa('[data-lr-vote]'))b.setAttribute('aria-pressed',String(v.choice===b.dataset.lrVote));
      const memo=q('[data-lr-note]');
      if(memo&&memo!==document.activeElement)memo.value=v.note||'';
      if(q('[data-lr-status]'))q('[data-lr-status]').textContent=pending[k]?'仅保留在当前页面，请复制选稿清单':v.choice?'已在本机选定 · 可再次点击取消':v.note?'备注已保存在本机':'选择只记在本机，不会修改店铺';
      for(const el of qa('[data-lr-status-for]')){
        const c=get(el.dataset.lrStatusFor).choice;
        el.textContent=c?'已选':'待选';el.classList.toggle('lr-ok',!!c);
      }
    }
    for(const b of qa('[data-lr-vote]'))b.onclick=()=>{
      const choice=b.dataset.lrVote;
      put(k,{choice:get(k).choice===choice?'':choice});reflect();bump();
    };
    const memo=q('[data-lr-note]');
    if(memo)memo.oninput=()=>{put(k,{note:memo.value});reflect()};
    window.addEventListener('storage',e=>{if(!e.key||e.key.startsWith(choices)){reflect();bump()}},{signal:signal.signal});
    reflect();bump();
    for(const img of qa('[data-lr-src]'))media(img.dataset.lrSrc).then(u=>{if(u)img.src=u}).catch(()=>{img.alt='图片暂时无法载入'});
    for(const btn of qa('[data-lr-toggle]')){
      btn.onclick=()=>{
        const group=btn.dataset.lrToggle,value=btn.dataset.lrValue;
        qa(`[data-lr-toggle="${group}"]`).forEach(e=>e.setAttribute('aria-pressed',String(btn===e)));
        qa(`[data-lr-panel="${group}"]`).forEach(e=>e.hidden=e.dataset.lrValue!==value);
      };
    }
    const zoom=q('.lr-zoom');
    async function enlarge(file,label){
      if(!zoom)return;
      const img=zoom.querySelector('img'),msg=zoom.querySelector('span');
      img.removeAttribute('src');img.alt=label;img.classList.remove('lr-natural');
      msg.textContent='载入原图…';zoom.showModal();
      try{
        const u=await media(file);if(!u||!zoom.open)return;
        img.src=u;await img.decode();
        msg.textContent=`${label} · ${img.naturalWidth} × ${img.naturalHeight} · 点击图片切换原尺寸`;
      }catch{msg.textContent='图片载入失败，请关闭后重试'}
    }
    if(zoom){
      zoom.querySelector('button').onclick=()=>zoom.close();
      zoom.querySelector('img').onclick=e=>e.target.classList.toggle('lr-natural');
      zoom.onclick=e=>{if(e.target===zoom)zoom.close()};
      for(const btn of qa('[data-lr-full]'))btn.onclick=()=>enlarge(btn.dataset.lrFull,btn.textContent.trim());
    }
    if(k==='launch-hero')hero(q,qa,live,signal,media,enlarge);
  }
function hero(q,qa,live,signal,media,enlarge){
  const stage=q('.lr-stage'),a=q('[data-lr-art="a"]'),b=q('[data-lr-art="b"]'),range=q('[data-lr-split]'),replay=q('[data-lr-play]'),full=q('[data-lr-preview]'),film=q('.lr-stage video'),status=q('[data-lr-media]'),busy=q('[data-lr-busy]');
  const model={version:'b',screen:window.innerWidth<600?'tall':'wide',theme:'light',angle:'side'};
  let seq=0;
  const isPortrait=()=>model.screen==='tall';
  function file(v,motion=false,hq=false){
    const {screen,theme,angle}=model;
    if(v==='a')return `hb-home-prologue-${theme==='dark'?'':'light-'}${motion?'angle-enter':angle==='side'?'side':'angle'}-${isPortrait()?'portrait':'wide'}-hq.${motion?'mp4':'webp'}`;
    return `${screen}-${theme}`+(motion?'.mp4':`-${angle}${hq?'-hq':''}.webp`);
  }
  function update(){
    const {version,screen,theme,angle}=model;
    for(const el of qa('button[data-lr-action]')){
      el.setAttribute('aria-pressed',String(el.dataset.lrValue===model[el.dataset.lrAction]));
    }
    stage.dataset.screen=screen;stage.dataset.theme=theme;
    stage.dataset.version=version;stage.dataset.angle=angle;
    range.hidden=version!=='both';
    full.textContent=version==='a'?'查看旧版原图':'查看 R01 原图';
    replay.textContent=version==='a'?'播放旧版运镜':'播放 R01 运镜';
    const name=file('b'),bytes=payload.sizes[name];
    status.textContent=version==='a'?'旧版 · 12 月 31 日':version==='both'?'左侧为旧版，右侧为 R01。左右拖动滑块。':`R01 · ${Math.round(bytes/1000)} KB · ${isPortrait()?'900 × 1600':'1920 × 1080'}`;
  }
  function halt(){
    seq++;film.onended=film.onerror=null;
    film.pause();film.hidden=true;film.removeAttribute('src');film.load();
    stage.classList.remove('lr-moving');busy.hidden=true;
    replay.disabled=false;
  }
  async function still(){
    halt();update();const ticket=seq;busy.hidden=false;
    const render=async(img,version)=>{
      const name=file(version);
      if(img.dataset.name===name)return;
      const url=await media(name);if(!url||!live()||ticket!==seq)return;
      const item=new Image();item.src=url;await item.decode();
      if(!live()||ticket!==seq)return;
      img.src=url;img.dataset.name=name;
    };
    try{
      await Promise.all([model.version!=='b'?render(a,'a'):null,model.version!=='a'?render(b,'b'):null]);
    }catch{if(ticket===seq)status.textContent='未能打开图片。请重试，或从私人 NAS 打开。'}
    finally{if(ticket===seq)busy.hidden=true}
  }
  for(const btn of qa('button[data-lr-action]')){
    btn.onclick=()=>{model[btn.dataset.lrAction]=btn.dataset.lrValue;still()};
  }
  range.oninput=()=>stage.style.setProperty('--divider',range.value+'%');
  full.onclick=()=>enlarge(file(model.version==='a'?'a':'b',false,true),`${model.version==='a'?'旧版':'R01'} · ${model.angle==='side'?'侧面':'转身后'}`);
  replay.onclick=async()=>{
    if(model.version==='both')model.version='b';
    model.angle='side';await still();
    if(!live())return;
    const ticket=seq;
    replay.disabled=true;busy.hidden=false;
    const fail=()=>{if(ticket!==seq||!live())return;halt();status.textContent='当前浏览器未播放短片，可切换角度查看静帧。'};
    try{
      const name=file(model.version,true);
      const url=await media(name);if(!url||!live()||seq!==ticket)return;
      film.onerror=fail;
      film.onended=async()=>{
        if(!live()||seq!==ticket)return;
        film.onended=null;model.angle='front';update();
        try{
          const img=model.version==='b'?b:a;
          const name=file(model.version);
          const url=await media(name);if(!url||!live()||seq!==ticket)return;
          img.src=url;img.dataset.name=name;await img.decode();
          if(ticket===seq)halt();
        }catch{fail()}
      };
      film.src=url;film.muted=true;film.hidden=false;
      stage.classList.add('lr-moving');await film.play();if(ticket===seq)busy.hidden=true;
    }catch{fail()}
  };
  const theater=q('[data-lr-cinema]'),launch=q('[data-lr-launch]'),showroom=q('.lr-showroom'),home=showroom.parentNode;
  const next=showroom.nextSibling;
  function normal(){
    if(!theater.open)return;
    theater.close();
  }
  const change=dir=>{
    if(!theater.open||model.version==='both'||stage.classList.contains('lr-moving'))return;
    if(dir>0&&model.angle==='side'){
      if(matchMedia('(prefers-reduced-motion: reduce)').matches){model.angle='front';still()}
      else replay.click();
    }
    if(dir<0&&model.angle==='front'){model.angle='side';still()}
  };
  launch.onclick=()=>{
    theater.append(showroom);theater.showModal();
    document.documentElement.classList.add('lr-hold');
    theater.querySelector('button').focus({preventScroll:true});
  };
  const restore=()=>{
    document.documentElement.classList.remove('lr-hold');
    if(showroom.parentNode===theater)home.insertBefore(showroom,next);
  };
  theater.onclose=restore;
  theater.querySelector('button').onclick=normal;
  signal.signal.addEventListener('abort',()=>{normal();restore()},{once:true});
  let when=0,y;
  theater.onwheel=e=>{
    if(!stage.contains(e.target)||!theater.open||e.ctrlKey||Math.abs(e.deltaY)<5||Math.abs(e.deltaX)>Math.abs(e.deltaY))return;
    const now=performance.now();if(now-when<900)return;
    when=now;change(e.deltaY);
  };
  theater.onkeydown=e=>{
    if(e.target.matches('input'))return;
    if(e.key==='ArrowDown'||e.key==='ArrowUp'){e.preventDefault();change(e.key==='ArrowDown'?1:-1)}
  };
  stage.addEventListener('touchstart',e=>{if(e.touches.length===1)y=e.touches[0].clientY},{passive:true});
  stage.addEventListener('touchend',e=>{if(y!=null&&e.changedTouches[0]){
    const dy=y-e.changedTouches[0].clientY;
    if(Math.abs(dy)>45)change(dy);
  }y=null},{passive:true});
  signal.signal.addEventListener('abort',halt,{once:true});
  still();
}
  window.HBLaunch={routes,reviews,summary,mount,exit,active};
})();
