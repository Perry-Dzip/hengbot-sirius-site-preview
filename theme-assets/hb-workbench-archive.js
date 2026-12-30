/* Project decisions and this browser's review notes are intentionally different state. */
'use strict';
const desk=(()=>{
 const icon=(name,size=18)=>`<svg viewBox="0 0 24 24" width="${size}" height="${size}" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.7" aria-hidden="true"><path d="${{
  file:'M5 3h10l4 4v14H5zM9 12h6M9 16h4M14 3v5h5',grid:'M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z',
  arrow:'M5 12h14m-6-6 6 6-6 6',out:'M6 18 18 6M6 6h12v12',
  stack:'m12 3 9.5 5-9.5 5L2.5 8 12 3ZM2.5 12l9.5 5 9.5-5M2.5 16l9.5 5 9.5-5',
  check:'M4.5 12 10 17.5 20 6.5',down:'m6 9 6 6 6-6',photo:'M3 4h18v16H3zM3 16l5-5 5 5 3-3 5 5M15 8h.2',
  done:'M22 12a10 10 0 1 1-3-7m-12 7 4 4 10-11',clock:'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0Zm-10-6v6l4 2',
  film:'M3 4h18v16H3zM10 9v6l5-3-5-3Z',screen:'M3 4h18v13H3zm6 16h6m-3-3v3',
  folder:'M2.5 6A1.5 1.5 0 0 1 4 4.5h5l2 2h9A1.5 1.5 0 0 1 21.5 8v10A1.5 1.5 0 0 1 20 19.5H4A1.5 1.5 0 0 1 2.5 18z',
  box:'m12 2 9 5v10l-9 5-9-5V7zM3 7l9 5 9-5m-9 5v10M7.5 4.5l9 5'
 }[name]}"/></svg>`;
 const plural=['宠物抢球','3D 打印','赛事对抗'];
 const make=(title,when,keys,suffix='')=>({title,when,keys,suffix});
 const sceneRows=[
  make('景深对比','12/30 10:26',['final-pet','final-print','final-arena'],'20 张'),
  make('场景文案','12/30 10:13',captions.keys,'A · D · B'),
  make('终选对比','12/30 00:20',['history-pet','history-print','history-arena'],'20 张'),
  make('精修对比','12/29 19:40',retouch.keys,'8 张'),
  make('图片选择','12/29 12:30',photoGroups.map(g=>g.key),'15 张')
 ];
 const partRows=[
  make('部件文案','12/30 10:13',['design-copy'],'4 组'),
  make('套装图','12/29 18:20',['kit-art'],'04'),
  make('玩球动效','12/28 11:45',['autonomy'],'03'),
  make('仿生特写','12/28 11:45',['bionic'],'03')
 ];
 const extras={overview:'选稿概览',approved:'已定稿',exploded:'部件拆解动效',shortlist:'终选图集','history-board':'上版图集',heroes:'首页 Hero',display:'大屏预览'};
 const getGroup=key=>[...sceneRows,...partRows].find(i=>i.keys.includes(key));
 const menu=$('#wb-nav'),side=$('#wb-side'),main=$('#wb-work'),toggle=$('#wb-toggle'),mask=$('#wb-mask'),small=matchMedia('(max-width: 959px)');
 let lastKey='',lastFlag=null;
 document.querySelector('.wb-skip').onclick=e=>{e.preventDefault();$('#view').focus({preventScroll:true})};
 const chosen=()=>votes.exploded.index===0;
 const draftMark=()=>chosen()?'本机已确认':'待确认';
 const navLink=(key,label,ico='',end='')=>`<a href="#${key}" data-wb-go="${key}"${key===active?' aria-current="page"':''}>${ico?icon(ico):''}<span>${label}</span>${end}</a>`;
 const navItem=r=>{
   const isCurrent=r.keys.includes(active);
   const idx=r.keys.length===1?0:Math.max(0,sceneRows.find(v=>v.keys.includes(active))?.keys.indexOf(active)||0);
   const key=isCurrent?active:r.keys[idx];
   return navLink(key,r.title,'',`<time datetime="2026-${r.when.replace('/','-').replace(' ','T')}:00+08:00">${r.when}</time>`);
 };
 const group=(key,label,rows,other,preserve)=>{
   const hasKey=rows.some(row=>row.keys.includes(active))||(key==='scene'&&['shortlist','history-board'].includes(active));
   const open=hasKey||(preserve??(key==='scene'));
   return `<details class="wb-tree" data-tree="${key}"${open?' open':''}><summary>${icon('folder')}${label}${icon('down',15)}</summary>
     <div>${rows.map(navItem).join('')}${other}</div></details>`;
 };
 const setDrawer=opened=>{
   const on=opened&&small.matches;
   document.body.classList.toggle('wb-drawer',on);mask.hidden=!on;
   toggle.setAttribute('aria-expanded',String(on));
   side.inert=small.matches&&!on;main.inert=on;
   if(on){side.setAttribute('aria-modal','true');side.setAttribute('role','dialog');(menu.querySelector('[aria-current=page]')||side.querySelector('a')).focus({preventScroll:true})}
   else{side.removeAttribute('aria-modal');side.removeAttribute('role')}
 };
 document.querySelectorAll('[data-wb-menu]').forEach(button=>button.onclick=()=>{setDrawer(button===toggle);if(button!==toggle)toggle.focus()});
 mask.onclick=()=>{setDrawer(false);toggle.focus()};
 small.addEventListener('change',()=>setDrawer(false));
 document.addEventListener('keydown',ev=>{
   if(mask.hidden)return;
   if(ev.key==='Escape'){ev.preventDefault();setDrawer(false);toggle.focus()}
   if(ev.key==='Tab'){
     const els=[...side.querySelectorAll('button,a,summary')].filter(x=>x.getClientRects().length);
     if(ev.shiftKey&&document.activeElement===els[0]){ev.preventDefault();els.at(-1).focus()}
     else if(!ev.shiftKey&&document.activeElement===els.at(-1)){ev.preventDefault();els[0].focus()}
   }
 });
 document.addEventListener('click',ev=>{
   const a=ev.target.closest('a[href^="#"]');
   if(!a||ev.defaultPrevented||ev.altKey||ev.shiftKey||ev.ctrlKey||ev.metaKey||ev.button!==0||!screenKeys.has(a.hash.slice(1)))return;
   ev.preventDefault();const focusView=side.contains(a)||a.closest('.wb-dash')||a.closest('#wb-context');
   const key=a.hash.slice(1);
   if(a.closest('.wb-dash,.approved,#wb-context')){
     const headline=captions.scenes.find(x=>x.key===key);
     if(headline)headline.preview=captionChoice[headline.id];
   }
   show(key,a.closest('.wb-dash,#wb-context')?homeChoice[recentGroups.find(p=>p.key===key)?.code]:undefined);
   if(focusView)$('#view').focus({preventScroll:true});
 });
 setDrawer(false);
 function update(){
   const review=reviewList(),pending=review.filter(x=>!x.done),done=review.filter(x=>x.done),ok=pending.length===0,flag=review.map(q=>+q.done).join(''),entry=review.find(x=>x.key===active),row=getGroup(active),scene=sceneRows.includes(row),sub=scene?plural[row.keys.indexOf(active)]:'';
   const parent=scene?'首页场景':row?'预购页':['shortlist','history-board'].includes(active)?'首页场景':['heroes','display'].includes(active)?'展示预览':entry?(entry.done?'已归档':'待确认'):'';
   const title=entry?.label||row?.title||extras[active], trail=[parent,title,sub].filter(Boolean);
   document.title=trail.slice(-2).join(' · ')+' · Sirius 选稿工作台';
   document.body.dataset.review=active;
   $('#wb-trail').innerHTML=trail.map(t=>`<span>${t}</span>`).join('<i>/</i>');
   $('#count').textContent=ok?'已全部确认':'待确认 '+pending.length;
   $('#wb-remaining').href=pending.length!==1?'#overview':'#'+pending[0].key;
   $('#wb-remaining').classList.toggle('is-done',ok);
   if(lastKey!==active||lastFlag!==flag){
     const open=Object.fromEntries([...menu.querySelectorAll('details')].map(x=>[x.dataset.tree,x.open]));
     const position=side.scrollTop;
     const initiative=x=>navLink(x.key,(x.short||'')+x.label,x.done?'done':x.art,x.done?icon('check',14):'');
     menu.innerHTML=navLink('overview','选稿概览','grid')+navLink('approved','已定稿','done')+
      (ok?'':'<h2>待确认 <small>'+pending.length+'</small></h2>'+pending.map(initiative).join(''))+
      '<h2>已归档</h2>'+ done.map(initiative).join('')+
      group('scene','首页场景',sceneRows,'',open.scene)+
      group('detail','预购页',partRows,'',open.detail)+
      '<h2>展示预览</h2>'+navLink('shortlist','终选图集','photo','<small>20 张</small>')+
      navLink('heroes','首页 Hero','film')+navLink('display','大屏预览','screen');
     side.scrollTop=position;
     lastKey=active;lastFlag=flag;if(active==='overview'&&$('#view .wb-dash'))dashboard($('#view'));
   }
   const aux=$('#wb-context');
   aux.hidden=!row&&active!=='history-board';
   if(!aux.hidden){
     const r=row||make('上版图集','12/30 00:20',[],''),current=r===sceneRows[0];
     const shortcut=scene?`<a href="#final-${['pet','print','arena'][row.keys.indexOf(active)]}">查看景深对比 ${icon('arrow',15)}</a>`:'';
     const adopted=scene?homeChoice[['P','D','A'][row.keys.indexOf(active)]]:null;
     let tag=scene?'首页采用 '+adopted+(r===sceneRows[1]?' · '+'ABCDE'[captionChoice[adopted]]:''):active==='design-copy'?'预购页采用 05 / 02 / 02 / 05':active==='history-board'?'上一版存档':'预购页采用 '+r.suffix;
     aux.innerHTML=`<div class="wb-round"><div><span>${icon('check',14)}已归档</span><time>${r.when}</time><b>${tag}</b></div>
       ${current?`<a href="#${sceneRows[1].keys[row.keys.indexOf(active)]}">查看图文 ${icon('arrow',15)}</a>`:
        active==='history-board'?'<a href="#shortlist">查看当前图集 →</a>':shortcut}</div>`+
       (r===sceneRows[4]?sceneTabs(photoGroups.map(g=>g.key)):'');
   }else aux.replaceChildren();
 }
 function sceneTabs(keys){
    return `<div class="wb-round-tabs">${keys.map((k,i)=>navLink(k,plural[i])).join('')}</div>`;
 }
 const acceptedText=g=>g.lines[captionChoice[g.id]].slice(1);
 const approvedScene=g=>{
   const [h,t,zh,zt]=acceptedText(g),key=sceneRows[0].keys[g.order-1];
   return `<article class="wb-story">
     <a href="#${key}" class="wb-img" aria-label="对比 ${g.id} 调整前后">
       <img src="./theme-assets/${g.photo.desktop}" alt="${g.photo.alt}" width="640" height="360"><span>${icon('stack',16)}前后对比</span>
     </a>
     <div class="wb-chapter"><span>${g.title}</span><small>${g.id} · ${'ABCDE'[captionChoice[g.id]]}</small></div>
     <a href="#${g.key}" class="wb-lines"><strong lang="en">${h}</strong><span lang="en">${t}</span>
     <small>${zh}${zt}</small></a>
   </article>`;
 };
 const ext=(path,title)=>`<a class="wb-out" href="${pages}${path}" target="_blank" rel="noopener">${title}${icon('out',15)}</a>`;
 function dashboard(v){
   const todo=reviewList().filter(r=>!r.done),ok=todo.length===0,others=todo.filter(r=>r.key!=='exploded');
   v.innerHTML=`<section class="wb-dash">
     <div class="wb-intro"><h1>${ok?'本轮选稿已确认':'还有 '+todo.length+' 项待确认'}</h1>
       <p>${ok?'打开选稿清单可复制或下载本机记录。':'首页三张场景图、套装图和中英文案已确定。'}</p></div>
     ${chosen()?'':`<a href="#exploded" class="wb-motion">
       <img src="./theme-assets/hb-engineering-1223-head.webp" alt="Sirius 头部结构" width="150" height="100">
       <div><span>预购页 · ${draftMark()}</span><h2>部件拆解动效</h2><p>机身、腿部、头部和电源的聚焦镜头与分解节奏</p></div>
       <b>${ok?'回看动效':'查看动效'} ${icon('arrow')}</b>
     </a>`}
     ${others.length?`<div class="wb-more">${others.map(o=>`<a href="#${o.key}">${icon(o.art)}<span>${o.channel?`<small>${o.channel}</small>`:""}${o.label}</span>${icon('arrow')}</a>`).join('')}</div>`:''}
     <div class="wb-sec"><h2>首页场景</h2>${ext('index.html?v=1230depth#home-scene-1','在首页查看')}</div>
     <div class="wb-stories">${captions.scenes.map(approvedScene).join('')}</div>
     <div class="wb-sec"><h2>预购页定稿</h2>${ext('pre-order.html?v=1230depth#design-title','在预购页查看')}</div>
     <div class="wb-decisions">${partRows.map(row=>{
         let id=row.keys[0],detail=id==='design-copy'?'机身 05　腿部 02　头部 02　电源 05':info.find(z=>z.key===id).items[previewChoices[id]][0];
         return `<a href="#${id}">${icon('check',16)}<b>${row.title}</b><span>${id==='design-copy'?'':row.suffix+'　'}${detail}</span><time>${row.when}</time>${icon('arrow',16)}</a>`;
     }).join('')}</div>
     <p class="wb-foot">时间为北京时间。归档按各轮首次发布或定稿时间倒序排列，历史稿可以随时回看。</p>
   </section>`;
 }
 return {update,dashboard,setDrawer,acceptedText,icon};
})();
