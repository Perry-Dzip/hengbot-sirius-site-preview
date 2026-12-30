/* Sirius R3. The earlier ballots stay independent. Only explicit button actions select a take. */
(function(window){
'use strict';
const escape=x=>String(x??'').replace(/[&<>"']/g,s=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[s]));
const icon=(s,w=20)=>`<svg width="${w}" height="${w}" aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round">${s}</svg>`;
const heart=icon('<path d="M12 20.5C9 18 2.5 13.8 2.5 8.1c0-4.8 6.1-6.3 9.5-2.1 3.4-4.2 9.5-2.7 9.5 2.1C21.5 13.8 15 18 12 20.5Z"/>',17);
const expand=icon('<path d="M9 4H4v5M15 4h5v5M9 20H4v-5M15 20h5v-5"/>',18);
const check=icon('<path d="m4 12 5 5L20 6"/>',17),left=icon('<path d="m15 5-7 7 7 7"/>',16),right=icon('<path d="m9 5 7 7-7 7"/>',16);
const phone=icon('<rect x="6" y="2" width="12" height="20" rx="2.3"/><path d="M11 18.5h2"/>',16),desktop=icon('<rect x="2" y="3.5" width="20" height="13.5" rx="2"/><path d="M12 17v3.4M8 20.4h8"/>',16);
const down=icon('<path d="M12 3v12m-5-5 5 5 5-5M4 15v5h16v-5"/>',17),close=icon('<path d="m6 6 12 12m0-12L6 18"/>',21);
const zoom=icon('<circle cx="10" cy="10" r="6.8"/><path d="m15 15 6 6M7 10h6M10 7v6"/>',17);
const safeNames=new Set(['final-pet','final-print','final-arena','shortlist']);
const by=(arr,k='id')=>Object.fromEntries(arr.map(q=>[q[k],q]));
function makeSceneFinal(config){
 const {groups:comparisons,old,base='',offline=false,show,refresh,logo}=config,keys=[...safeNames],lookup=by(comparisons,'key');
 let groups=comparisons;
 const finish=config.edition==='finish',archive=config.edition==='depth',depth=finish||archive,adopted=config.adopted||{},date=depth?'2026-12-30':'2026-12-29';
 const previous=by(old);
 const finals=by(groups.flatMap(g=>g.items)),all={...previous,...finals};
 // Gallery slots follow the selected revision, including a take on the left.
 // Previous per-image notes must never be relabelled as feedback on a different picture.
 const galleryById={...finals};
 const galleryGroups=()=>comparisons.map(group=>({...group,items:group.items.flatMap(item=>{
  const selected=adopted[group.code];
  if(!finish||!previous[selected]||item.before!==selected)return [item];
  const retained=checked(item.id,true)||liked(item.id,true)||text(item.id,true).trim();
  return retained?[previous[selected],item]:[previous[selected]];
 })}));
 if(finish)for(const id of Object.values(adopted))if(previous[id])galleryById[id]=previous[id];
 const selectedNames={P01R:'本次所选',D01A:'外观参考',A01R:'本次所选'};
 for(const g of groups)for(const x of g.items){if(!previous[x.before])throw Error('Missing reference '+x.before)}
 const storagePrefix=finish?'hb-sirius-scenes-r5-1230:':depth?'hb-sirius-scenes-r4-1230:':'hb-sirius-scenes-r3-1229:',temp=Object.create(null),unsaved=new Set();let noDisk=false;
 // A local file can lose its origin store on reload. Keep this tab's edits available
 // for export without copying them into other browsers or earlier rounds.
 const tabPrefix=offline&&location.protocol==='file:'?storagePrefix+'tab:'+location.pathname+':':'';
 const mirror=(tag,value,dirty)=>{
  if(tabPrefix)try{sessionStorage.setItem(tabPrefix+tag,JSON.stringify([value,dirty]))}catch{}
 };
 function read(tag){
  if(!unsaved.has(tag)){
   let stored=null,cached=null;
   try{stored=localStorage.getItem(storagePrefix+tag)}catch{noDisk=true}
   if(tabPrefix)try{cached=JSON.parse(sessionStorage.getItem(tabPrefix+tag))}catch{}
   if(Array.isArray(cached)&&typeof cached[0]==='string'&&(cached[1]===true||stored===null)){
    temp[tag]=cached[0];
    if(cached[1]||cached[0])unsaved.add(tag)
   }else if(stored!==null){
    temp[tag]=stored;
    if(tabPrefix&&cached?.[0]!==stored)mirror(tag,stored,false)
   }else if(!noDisk)temp[tag]=''
  }
  return temp[tag]||''
 }
 function write(tag,value){
  temp[tag]=String(value);
  try{localStorage.setItem(storagePrefix+tag,value);unsaved.delete(tag)}catch{unsaved.add(tag)}
  mirror(tag,temp[tag],unsaved.has(tag))
 }
 let view,root,g=groups[0],isBoard=false,device='desktop',dlg,signal,bye,flashTimer;
 let selectedOnly=false;
 const pos=Object.fromEntries(groups.map(t=>[t.key,Math.max(0,t.items.findIndex(q=>q.id===(config.featured||adopted)[t.code]))])),manualBefore={};
 const prefix=mode=>mode?'board:':'edit:';
 const groupFor=id=>groups.find(row=>row.code===id[0]);
 const now=()=>g.items[pos[g.key]];
 const sameCamera=q=>(q?.origin||q?.before)==='D01A';
 let pinned='';
 const LEFT=item=>all[sameCamera(item)&&pinned?(pinned===item.id?item.before:pinned):manualBefore[item.id]||item.before];
 function useReference(id){
  const lock=sameCamera(now())&&sameCamera(finals[id]);
  if(sameCamera(now())){
   pinned=lock?id:'';
   if(lock)for(const x of g.items)if(sameCamera(x))delete manualBefore[x.id]
  }
  if(!lock)manualBefore[now().id]=id;
  editor();
  if(lock)cue('同机位的六款共用左图 '+id+'，选旧稿可解除')
 }
 const current=()=>[LEFT(now()),now()];
 const safePath=(x)=>escape(x);
 const path=(item,key)=>safePath((item.absolute?'':base)+item[key]);
 const first=(tag,mode)=>read(prefix(mode)+'chosen:'+tag)||adopted[tag]||'';
 const checked=(id,mode=isBoard)=>first(id[0],mode)===id;
 const liked=(id,mode=isBoard)=>read(prefix(mode)+'reserve:'+id)==='1';
 const text=(id,mode=isBoard)=>read(prefix(mode)+'note:'+id);
 const chosen=(group,mode=isBoard)=>{
  const id=first(group.code,mode);
  return id[0]===group.code&&(mode?galleryById:all)[id]||null;
 };
 const count=(mode=false)=>groups.filter(c=>chosen(c,mode)).length;
 const ballot=(mode=isBoard)=>{
  const ids=Object.keys(mode?galleryById:all),list=groups.map(row=>({
   group:row.title,first:chosen(row,mode)?.id||'',alternates:ids.filter(id=>id[0]===row.code&&liked(id,mode)&&!checked(id,mode)),
   notes:ids.filter(id=>id[0]===row.code&&text(id,mode).trim()).map(id=>({id,text:text(id,mode)}))
  }));
  return {owner:'运营-图片处理',round:'Sirius / '+date,view:finish?(mode?'终选图集':'质感对比'):depth?(mode?'景深版图集':'景深对比'):(mode?'上版图集':'终选对比'),list};
 };
 const printed=id=>id.endsWith('-R4')?id.slice(0,-3)+'（景深版）':id.endsWith('-R3')?id.slice(0,-3)+(finish?'（终选版）':'（调整前）'):id;
 const label=id=>printed(id)+(finish&&finals[id]?.baseline?'（质感版）':'')+' '+(all[id]?.title||'');
 function summary(mode=false){
  const b=ballot(mode);
  return '负责会话 · '+b.owner+'\n'+b.round+' · '+b.view+'\n\n'+b.list.map(q=>[q.group+' · '+(q.first?label(q.first):'已归档'),q.alternates.length?'备选  '+q.alternates.map(label).join('、'):'',...q.notes.map(t=>'['+t.id+'] '+t.text.trim())].filter(Boolean).join('\n')).join('\n\n');
 }
 function file(name,payload,mime='text/plain;charset=utf-8'){
  const a=document.createElement('a'),url=URL.createObjectURL(new Blob([payload],{type:mime}));
  a.href=url;a.download=name;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),4000);
 }
 function cue(s){
  const a=root?.querySelector('.hbf-toast');if(!a)return;
  a.textContent=s;a.classList.add('hbf-lit');clearTimeout(flashTimer);flashTimer=setTimeout(()=>a.classList.remove('hbf-lit'),2700)
 }
 const msg=()=>noDisk||unsaved.size?'本机未能保存，请下载清单':finish?'本机改选不影响首页':'历史记录保存在当前浏览器';
 function update(hint=''){
  if(!root)return;
  root.querySelectorAll('[data-r3-role]').forEach(el=>{
   const id=el.dataset.r3Id,t=el.dataset.r3Role;
   if(t==='pick'){
    const h=checked(id);el.setAttribute('aria-pressed',String(h));
    const onSite=id===adopted[id[0]];
    el.innerHTML=(h?check:'')+(onSite?(archive?(h?'当时采用':'恢复当时稿'):h?'首页采用':'恢复首页稿'):h?'本机首选':'设为首选');
    el.disabled=onSite&&h;
    el.setAttribute('aria-label',el.textContent+' '+printed(id))
   }else if(t==='like'){
    const h=liked(id);el.disabled=checked(id);el.setAttribute('aria-pressed',String(h));el.innerHTML=heart+(h?'已备选':'备选');
    el.setAttribute('aria-label',(h?'移出备选 ':'加入备选 ')+id)
   }else if(t==='badge'){
    el.classList.toggle('is-chosen',checked(id));el.classList.toggle('is-liked',liked(id)&&!checked(id));
    el.innerHTML=checked(id)?check:liked(id)?heart:'';
   }else if(t==='number'){el.hidden=true}
   else if(t==='save'){el.textContent=msg()}
   else if(t==='group'){
    const pick=chosen(lookup[el.dataset.r3Group]);
    el.textContent=pick?(pick.id===adopted[pick.id[0]]?(archive?'当时采用 ':finish?'首页采用 ':'首选 '):'首选 ')+printed(pick.id):'已归档'
   }else if(t==='note'){
    if(el!==document.activeElement)el.value=text(id)
   }
  });
  if(isBoard){
   let total=0;
   root.querySelectorAll('.hbf-entry').forEach(card=>{
    const k=card.querySelector('[data-r3=pick]').dataset.r3Id;
    const showTake=checked(k)||liked(k);
    if(showTake)total++;
    card.hidden=selectedOnly&&!showTake;
   });
   const f=root.querySelector('[data-r3=filter]');
   if(f){f.textContent=selectedOnly?'查看全部':'只看已选 '+total;f.disabled=!total&&!selectedOnly;f.setAttribute('aria-pressed',String(selectedOnly))}
   for(const q of groups){
    const sec=root.querySelector('#section-'+q.code);
    if(!sec)continue;
    sec.hidden=selectedOnly&&!sec.querySelector('.hbf-entry:not([hidden])');
    const jump=root.querySelector('[data-r3=jump][data-r3-dst="'+q.key+'"]');
    if(jump)jump.disabled=sec.hidden
   }
   const none=root.querySelector('.hbf-empty');if(none)none.hidden=!(selectedOnly&&total===0);
  }
  if(!isBoard&&hint)refresh?.();
  if(hint)cue(hint);
 }
 const btn=(op,inner,cls='',attrs='')=>`<button type="button" data-r3="${op}" class="${cls}" ${attrs}>${inner}</button>`;
 const action=(op,id)=>btn(op,'','hbf-'+op,`data-r3-role="${op}" data-r3-id="${id}"`);
 const mark=id=>`<b class="hbf-badge" data-r3-role="badge" data-r3-id="${id}"></b>`;
 const notes=q=>`<label class="hbf-noteline"><span>${printed(q.id)} 备注</span><textarea data-r3-id="${q.id}" data-r3-role="note" rows="2" maxlength="4000" aria-label="${q.id} 修改备注" placeholder="写下想保留或调整的细节">${escape(text(q.id))}</textarea></label>`;
 const orig=q=>q.png?`<a class="hbf-orig" href="${escape(q.png)}" target="_blank" rel="noopener">${down}4K 原图</a>`:'';
 const bar=q=>`<div class="hbf-bar">${action('pick',q.id)}${action('like',q.id)}${orig(q)}</div>`;
 const modes=()=>`<div class="hbf-mode" role="group" aria-label="预览画幅">${btn('desktop',desktop+'桌面','',`aria-pressed="${device==='desktop'}"`)}${btn('mobile',phone+'手机','',`aria-pressed="${device==='mobile'}"`)}</div>`;
 const savebuttons=()=>`<div class="hbf-tools">${btn('report',down+(finish?'本轮清单':'历史清单')+'<span data-r3-role="number"></span>','hbf-dark')}</div>`;
 const pic=(q,style='',key=device)=>`<img class="${style}" draggable="false" alt="${escape(q.alt||q.title)}" style="object-position:${escape(q.objectPosition||'50% 50%')}" src="${path(q,key)}" decoding="async">`;
 function displayChange(){
  const href=offline?'新稿终选.html':location.pathname+location.search+(config.history?'#history-board':archive?'#depth-board':'#shortlist');
  return `<a class="hbf-boardlink" href="${escape(href)}" rel="noopener" target="_blank">查看图集 ${icon('<path d="M6 18 18 6M7 6h11v11"/>',16)}</a>`;
 }
 const refs=item=>[...new Set([item.before,item.baseline,item.origin,g.anchor,item.id.slice(0,3),...(item.id.startsWith('D01')?['D01R','D01B','D01C','D01D','D01E']:[])])].filter(k=>previous[k]);
 const order=item=>[...refs(item),...g.items.map(x=>x.id).filter(id=>id!==item.id)];
 function pairCard(q,side){
  const labels=q.id.endsWith('-R4')?'景深版':q.id.endsWith('-R3')?(finish?'终选版':'调整前'):selectedNames[q.id]||(finals[q.id]?'同组新稿':'同场旧稿');
  return `<section class="hbf-card"><div class="hbf-line">
    <div class="hbf-caption"><span class="hbf-type ${side?'hbf-new':''}">${side?(finish?(q.baseline?'质感版':'景深版'):depth?'调整后':'终选稿'):labels}</span><span class="hbf-id">${q.id.replace(/-R[34]$/,'')}</span><strong>${escape(q.title)}</strong></div>
    ${side?'':`<label class="hbf-refs">换参照<select data-r3-refs aria-label="切换左侧对照图">${[['旧稿',refs(now())],['同组新稿',g.items.map(r=>r.id).filter(id=>id!==now().id)]].map(([group,ids])=>`<optgroup label="${group}">${ids.map(id=>`<option value="${id}" ${q.id===id?'selected':''}>${escape(label(id))}</option>`).join('')}</optgroup>`).join('')}</select></label>`}
    </div>${btn('zoom',pic(q)+`<span class="hbf-expand">${expand}</span>`,'hbf-image',`data-r3-id="${q.id}" aria-label="放大对比 ${q.id}"`)}
    ${bar(q)}${notes(q)}</section>`;
 }
 function thumb(q,i){
  return btn('thumb',`<span class="hbf-tile">${pic(q,'','thumbnail')}${mark(q.id)}</span><span class="hbf-thid">${q.id}</span>`,'hbf-thumb',`data-r3-idx="${i}" title="${escape(q.title)}" aria-label="${escape(label(q.id))}" aria-pressed="${pos[g.key]===i}"`);
 }
 const topnav=()=>`<div class="hbf-switch" role="group" aria-label="场景分类">${groups.map(q=>btn('group',escape(q.title)+`<span>${q.items.length}</span>`,'',`data-r3-dst="${q.key}" aria-pressed="${q.key===g.key}"`)).join('')}</div>`;
 function moveStrip(){
  const row=root.querySelector('.hbf-strip'),el=row?.querySelector('[aria-pressed=true]');
  if(!el)return;
  row.scrollLeft=Math.max(0,el.offsetLeft+el.offsetWidth/2-row.clientWidth/2);
 }
 function editor(){
  const i=now();
  root.innerHTML=`<div class="hbf-hd">${topnav()}<div class="hbf-tools">${displayChange()}${savebuttons()}</div></div>
   <div class="hbf-strip" style="--r3-n:${g.items.length}" aria-label="本组候选">${g.items.map(thumb).join('')}</div>
   <div class="hbf-mid"><div class="hbf-pager">${btn('back',left,'','aria-label="上一张"')}<span>${pos[g.key]+1} / ${g.items.length}</span>${btn('next',right,'','aria-label="下一张"')}</div>
    <p>${escape(i.description)}</p><div class="hbf-tools">${modes()}${btn('zoom',zoom+'同步放大','hbf-zoomlink')}</div></div>
   <div class="hbf-pair is-${device}">${current().map(pairCard).join('')}</div>
   <div class="hbf-foot"><span data-r3-role="save"></span><span>${depth?'左侧可切换往期稿。点击图片可同步放大。':'本轮已归档，选择和备注可随清单导出。'}</span>
   ${offline&&g.code==='D'?'<a href="外壳分析/外壳与配件.html#'+i.id+'" target="_blank" rel="noopener">查看 '+i.id+' 的外壳模型 ↗</a>':''}</div>
   <div class="hbf-toast" role="status"></div>`;
  update();moveStrip()
 }
 const boardCard=q=>`<article class="hbf-entry" data-home="${q.id===adopted[q.id[0]]}">
  ${btn('single',pic(q).replace('decoding="async"','loading="lazy" decoding="async"')+mark(q.id)+'<span class="hbf-expand">'+expand+'</span>','hbf-image',`data-r3-id="${q.id}" aria-label="查看 ${escape(label(q.id))}"`)}
  <div class="hbf-caption"><span class="hbf-id">${printed(q.id)}${finish&&q.baseline?'（质感版）':''}</span><strong>${escape(q.title)}</strong></div>
  <div class="hbf-choices">${bar(q)}${btn('remark','备注','hbf-comment',`data-r3-id="${q.id}"`)}</div></article>`;
 function board(){
  root.innerHTML=`<div class="hbf-brief">
   <div class="hbf-brand">${logo?`<img alt="Hengbot" src="${escape(logo)}">`:''}<h1>Sirius <span>场景终选</span></h1></div>
   <div class="hbf-tools">${modes()}${savebuttons()}</div></div>
   <div class="hbf-bsub"><span>${finish?'首页定稿　P01F 景深版 · D01J 质感版 · A01F 质感版':depth?'12 月 30 日 10:26 的景深版，共 20 张。':'12 月 30 日首轮终选，共 20 张。'}</span><span data-r3-role="save"></span></div>
   <div class="hbf-bnav">${groups.map(q=>btn('jump',q.title+`<small>${q.items.length}</small>`,'',`data-r3-dst="${q.key}"`)).join('')}${btn('filter','只看已选','hbf-filter')}</div>
   <div class="hbf-empty" hidden>这里还没有首选或备选。${btn('filter','回到全部新稿')}</div>
   ${groups.map((row,j)=>`<section class="hbf-section" id="section-${row.code}">
   <div class="hbf-cap"><h2><small>0${j+1}</small>${escape(row.title)}</h2><span data-r3-role="group" data-r3-group="${row.key}"></span></div>
   <div class="hbf-grid is-${device}">${row.items.map(boardCard).join('')}</div></section>`).join('')}
   <div class="hbf-end"><span>SIRIUS　/　HENGBOT</span>${btn('report',down+'查看并下载选择','hbf-dark')}</div><div class="hbf-toast" role="status"></div>`;
  update();
 }
 const locate=(t)=>{const c=groupFor(t);g=c;pos[c.key]=c.items.findIndex(x=>x.id===t)};
 function cycle(w,zooming=false){
  const n=g.items.length;
  if(isBoard&&selectedOnly){
   const pool=groups.flatMap(t=>t.items).filter(v=>checked(v.id,true)||liked(v.id,true));
   if(pool.length){const x=pool.findIndex(u=>u.id===now().id);locate(pool[(Math.max(x,0)+w+pool.length)%pool.length].id)}
  }else pos[g.key]=(pos[g.key]+w+n)%n;
  if(!isBoard&&!zooming){editor();root.querySelector('.hbf-thumb[aria-pressed=true]')?.focus({preventScroll:true})}
 }
 function modal(cls,title){
  if(dlg?.open)dlg.close();
  let d=document.createElement('dialog');
  d.className='hbf-dialog '+cls;d.setAttribute('aria-label',title);
  root.append(d);dlg=d;
  document.documentElement.classList.add('hbf-noscroll');
  d.addEventListener('close',()=>{
   d.remove();
   if(dlg===d){
    dlg=null;
    document.documentElement.classList.remove('hbf-noscroll');
    if(!isBoard&&d.dataset.r3Redraw==='yes'){
     editor();root.querySelector('.hbf-thumb[aria-pressed="true"]')?.focus({preventScroll:true})
    }
   }
  },{once:true});
  return d;
 }
 function report(){
  let d=modal('hbf-report','本轮清单');
  d.innerHTML=`<div class="hbf-dialoghead"><h2>${isBoard?'场景终选':'横向对比'} · ${finish?'本轮清单':'历史清单'}</h2>${btn('dismiss',close,'hbf-cross','aria-label="关闭清单"')}</div>
    <textarea readonly aria-label="本轮选图和备注"></textarea>
    <p>清单含首选、备选和所有备注。负责会话为「运营-图片处理」。</p>
    <div class="hbf-tools">${btn('copy','复制清单')}${btn('json','下载 JSON')}${btn('txt',down+'下载清单','hbf-dark')}</div>`;
  d.querySelector('textarea').value=summary(isBoard);d.showModal()
 }
 function zoomView(boardMode=false,focus=false){
  const d=modal('hbf-viewer',boardMode?'查看候选图':'同步放大对比');
  let scale=1,mid=[.5,.5],sides='both',drag=null,frames=[],clean;
  function updateZoom(){
   const bound=.5/scale;
   mid=mid.map(k=>Math.min(1-bound,Math.max(k,bound)));
   for(let box of frames){
    const img=box.firstElementChild;
    img.style.transform=`translate(${(0.5-scale*mid[0])*100}%,${(0.5-scale*mid[1])*100}%) scale(${scale})`;
    box.style.cursor=scale>1?'grab':'zoom-in'
   }
   d.querySelector('.hbf-level').textContent=(Math.round(scale*10)/10)+'×';
   d.querySelector('[data-r3="plus"]').disabled=scale>=6;
   d.querySelector('[data-r3="minus"]').disabled=scale<=1;
  }
  const adjust=(next,p=[.5,.5])=>{
   let target=Math.min(6,Math.max(1,next));
   mid=mid.map((k,i)=>k+(p[i]-.5)*(1/scale-1/target));scale=target;updateZoom()
  };
  const xy=(ev,node)=>{const r=node.getBoundingClientRect();return [(ev.clientX-r.left)/r.width,(ev.clientY-r.top)/r.height]};
  const focusPoint=(alt=false)=>now()[device==='mobile'?(alt?'phoneNear':'phoneFocus'):(alt?'near':'focus')]||[.5,.5];
  function draw(){
   clean?.abort();clean=new AbortController();drag=null;
   const group=boardMode?[now()]:current(),subset=boardMode||sides==='both'?group:[group[sides==='L'?0:1]];
   d.innerHTML=`<div class="hbf-dialoghead">
   <div class="hbf-tools">${btn('zp',left,'','aria-label="上一张大图"')}<span>${escape(g.title)} · ${pos[g.key]+1} / ${g.items.length}</span>${btn('zn',right,'','aria-label="下一张大图"')}</div>
   ${boardMode?'':`<div class="hbf-mode">${[['L','左图'],['both','双图'],['R','右图']].map(([v,label])=>btn('side',label,'',`data-r3-opt="${v}" aria-pressed="${sides===v}"`)).join('')}</div>`}
   <div class="hbf-tools hbf-scales">${btn('minus','−','','aria-label="缩小"')}${btn('reset','1×','hbf-level','aria-label="重置缩放"')}${btn('plus','+','','aria-label="放大"')}${btn('focus',({P:'看面屏',D:'看背壳',A:'看机身'})[g.code])}${btn('near',({P:'看落脚',D:'看面屏',A:'看后车'})[g.code])}</div>
   ${btn('dismiss',close,'hbf-cross','aria-label="关闭大图"')}</div>
   <div class="hbf-stage is-${device}" style="--r3-count:${subset.length}">
    ${subset.map(q=>`<div class="hbf-pane"><div class="hbf-canvas" role="img" aria-label="${escape(label(q.id))}">${pic(q,'',device==='desktop'&&offline&&q.png?'png':device)}</div><div class="hbf-zoomfoot"><span>${escape(label(q.id))}</span>${bar(q)}</div></div>`).join('')}
   </div>
   ${boardMode?notes(now()):'<p class="hbf-hint">双指或滚轮缩放，拖动可同步查看两图。双击复位。</p>'}`;
   frames=Array.from(d.querySelectorAll('.hbf-canvas'));
   for(const box of frames){
    const on=(k,fn,opts={})=>box.addEventListener(k,fn,{...opts,signal:clean.signal});
    on('wheel',e=>{e.preventDefault();adjust(scale*Math.exp(-e.deltaY*.0021),xy(e,box))},{passive:false});
    const held=new Map();
    const pinch=()=>{
      const [a,b]=Array.from(held.values()),aspect=box.clientWidth/Math.max(1,box.clientHeight);
      return {p:[(a[0]+b[0])/2,(a[1]+b[1])/2],distance:Math.max(.02,Math.hypot((a[0]-b[0])*aspect,a[1]-b[1]))}
    };
    on('pointerdown',e=>{
     if(e.button!==0||held.size>=2||(drag&&drag.box!==box))return;
     box.setPointerCapture(e.pointerId);held.set(e.pointerId,xy(e,box));
     drag=held.size===2?{...pinch(),c:mid.slice(),moved:true,s:scale,box}:{p:xy(e,box),c:mid.slice(),moved:false,box};
     box.style.cursor='grabbing'
    });
    on('pointermove',e=>{
     if(!drag||drag.box!==box||!held.has(e.pointerId)||!box.hasPointerCapture(e.pointerId))return;
     const pt=xy(e,box);held.set(e.pointerId,pt);
     if(held.size===2){
      const q=pinch();scale=Math.min(6,Math.max(1,drag.s*q.distance/drag.distance));
      mid=drag.c.map((v,i)=>v+(drag.p[i]-.5)/drag.s-(q.p[i]-.5)/scale);
      updateZoom();return
     }
     if(Math.hypot(pt[0]-drag.p[0],pt[1]-drag.p[1])>.01)drag.moved=true;
     if(drag.moved){mid=drag.c.map((c,j)=>c+(drag.p[j]-pt[j])/scale);updateZoom()}
    });
    const finish=e=>{
     if(!held.delete(e.pointerId)||!drag||drag.box!==box)return;
     if(held.size){drag={p:Array.from(held.values())[0],c:mid.slice(),moved:true,box};return}
     const tap=e.type==='pointerup'&&!drag.moved;drag=null;
     if(tap&&scale===1)adjust(2.4,xy(e,box));else updateZoom()
    };
    for(const signal of ['pointerup','pointercancel','lostpointercapture'])on(signal,finish);
    on('dblclick',()=>adjust(1))
   }
   update();updateZoom()
  }
  const next=k=>{
   const matched=sameCamera(now());
   cycle(k,true);d.dataset.r3Redraw='yes';
   if(!matched||!sameCamera(now())){scale=1;mid=[.5,.5]}
   draw()
  };
  d.addEventListener('click',e=>{
   const t=e.target.closest('[data-r3]');if(!t)return;
   switch(t.dataset.r3){
    case 'zp':next(-1);break; case 'zn':next(1);break;
    case 'side':sides=t.dataset.r3Opt;draw();break;
    case 'focus':mid=focusPoint().slice();scale=({P:3.6,D:2.6,A:2.1})[g.code];updateZoom();break;case 'near':mid=focusPoint(true).slice();scale=g.code==='D'?4.5:3.1;updateZoom();break;
    case 'minus':adjust(scale/1.5);break;case 'plus':adjust(scale*1.5);break;
    case 'reset':adjust(1);break;
   }
  });
  d.addEventListener('keydown',e=>{
   if(e.target.tagName==='TEXTAREA')return;
   if(['ArrowLeft','ArrowRight','+','=','-','0'].includes(e.key)){e.preventDefault();e.stopPropagation()}
   if(e.key==='ArrowLeft')next(-1);if(e.key==='ArrowRight')next(1);
   if(e.key==='+'||e.key==='=')adjust(scale*1.5);if(e.key==='-')adjust(scale/1.5);if(e.key==='0')adjust(1)
  });
  d.addEventListener('close',()=>clean?.abort(),{once:true});
  draw();d.showModal();
  if(focus&&boardMode)d.querySelector('textarea')?.focus()
 }
 function init(v,key,itemId){
  dispose();
  view=v;isBoard=key==='shortlist';
  groups=isBoard&&finish?galleryGroups():comparisons;
  g=lookup[key]||groups[0];
  if(!isBoard&&view.dataset.hbfVisited!==(finish?'f':depth?'d':'h')+key){
   const selection=depth?all[adopted[g.code]]:chosen(g,false);
   if(selection&&!view.dataset[(finish?'hbf':depth?'hbd':'hbh')+g.code]){
    let at=g.items.findIndex(q=>q.id===selection.id);
    if(at<0){
     at=g.items.findIndex(q=>q.before===selection.id);
     if(at<0)at=g.items.findIndex(q=>q.id.slice(0,3)===selection.id.slice(0,3));
     if(at>=0&&refs(g.items[at]).includes(selection.id))manualBefore[g.items[at].id]=selection.id;
    }
    if(at>=0)pos[g.key]=at;
   }
   view.dataset[(finish?'hbf':depth?'hbd':'hbh')+g.code]='1';view.dataset.hbfVisited=(finish?'f':depth?'d':'h')+key;
  }
  if(!isBoard&&itemId){pinned='';delete manualBefore[itemId];const at=g.items.findIndex(e=>e.id===itemId);if(at>=0)pos[g.key]=at}
  document.body.classList.toggle('hbf-present',offline&&isBoard);
  view.innerHTML=`<div class="hbf ${isBoard?'hbf-board':'hbf-compare'}" aria-label="${isBoard?'场景新稿':'修订对比'}"></div>`;
  root=view.firstElementChild;bye=new AbortController();signal=bye.signal;
  root.addEventListener('input',e=>{
   if(e.target.dataset.r3Role!=='note')return;
   const k=e.target.dataset.r3Id;if(all[k]){write(prefix(isBoard)+'note:'+k,e.target.value);update()}
  },{signal});
  root.addEventListener('change',e=>{
   if(e.target.matches('[data-r3-refs]')&&order(now()).includes(e.target.value)){
    useReference(e.target.value)
   }
  },{signal});
  root.addEventListener('click',async e=>{
   const b=e.target.closest('[data-r3]');if(!b)return;
   const d=b.dataset,id=d.r3Id;let value;
   switch(d.r3){
   case 'group':show(d.r3Dst);return;
   case 'filter':selectedOnly=!selectedOnly;update();return;
   case 'jump':root.querySelector('#section-'+lookup[d.r3Dst].code)?.scrollIntoView({block:'start'});return;
   case 'thumb':pos[g.key]=Number(d.r3Idx);editor();break;
   case 'back':case 'next':cycle(d.r3==='back'?-1:1);break;
   case 'desktop':case 'mobile':device=d.r3;isBoard?board():editor();break;
   case 'single':case 'remark':locate(id);zoomView(true,d.r3==='remark');break;
   case 'zoom':zoomView();break;
   case 'dismiss':dlg?.close();break;
   case 'like':
    if(!all[id])return;
    value=!liked(id);
    if(checked(id)&&value){cue('这张已是首选');return}
    write(prefix(isBoard)+'reserve:'+id,value?'1':'');
    update(id+(value?' 已加入备选':' 已移出备选'));break;
   case 'pick':
    if(!all[id])return;
    value=!checked(id);
    write(prefix(isBoard)+'chosen:'+id[0],value?id:'');
    if(value)write(prefix(isBoard)+'reserve:'+id,'');
    update(value?groupFor(id).title+' · 本机首选 '+printed(id):(depth?(archive?'已恢复当时稿 ':'已恢复首页稿 ')+printed(adopted[id[0]]):'已取消首选 '+id));break;
   case 'report':report();break;
   case 'txt':case 'json':
    file('Sirius-运营-图片处理-'+(finish?'质感版-':archive?'景深版-':'')+(isBoard?'场景终选':'修订对比')+'-'+date+'.'+d.r3,d.r3==='json'?JSON.stringify(ballot(),null,2):summary(isBoard),d.r3==='json'?'application/json':'text/plain;charset=utf-8');break;
   case 'copy':
    try{await navigator.clipboard.writeText(summary(isBoard));b.textContent='已复制'}
    catch{const a=dlg.querySelector('textarea');a.select();b.textContent=document.execCommand('copy')?'已复制':'请手动复制'}break;
   }
  },{signal});
  window.addEventListener('storage',e=>{if(!e.key||e.key.startsWith(storagePrefix)){update();if(!isBoard)refresh?.()}},{signal});
  document.addEventListener('keydown',e=>{
   if(isBoard||document.querySelector('dialog[open]')||e.defaultPrevented||e.altKey||e.metaKey||e.ctrlKey||e.shiftKey||/TEXTAREA|INPUT|SELECT/.test(e.target.tagName))return;
   if(e.key==='ArrowLeft'||e.key==='ArrowRight'){e.preventDefault();cycle(e.key==='ArrowLeft'?-1:1)}
  },{signal});
  isBoard?board():editor()
 }
 function dispose(){
  if(bye)bye.abort();
  if(dlg){dlg.close();dlg.remove();dlg=null}
  clearTimeout(flashTimer);
  document.documentElement.classList.remove('hbf-noscroll');document.body.classList.remove('hbf-present');
  root=null;
 }
 const tab=active=>({key:keys.includes(active)?active:groups[0].key,title:'场景终选'+(count(false)===3?'<i>✓</i>':'')});
 return {show:init,dispose,tab,keys,summary,count,ballot};
}
window.makeSceneFinal=makeSceneFinal;
})(window);
