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
  make('质感对比','12/30 14:25',['final-pet','final-print','final-arena'],'3 张'),
  make('景深对比','12/30 10:26',['depth-pet','depth-print','depth-arena'],'20 张'),
  make('场景文案','12/30 10:13',captions.keys,'A · D · B'),
  make('终选对比','12/30 00:20',['history-pet','history-print','history-arena'],'20 张'),
  make('精修对比','12/29 19:40',retouch.keys,'8 张'),
  make('图片选择','12/29 12:30',photoGroups.map(g=>g.key),'15 张')
 ];
 const [,depthRow,captionRow,,,originalRow]=sceneRows;
 const partRows=[
  make('部件文案','12/30 10:13',['design-copy'],'4 组'),
  make('套装图','12/30 14:25',['kit-art'],'04'),
  make('玩球动效','12/28 11:45',['autonomy'],'03'),
  make('仿生特写','12/28 11:45',['bionic'],'03')
 ];
 const extras={overview:'选稿概览',approved:'已定稿',exploded:'部件拆解动效',shortlist:'终选图集','depth-board':'景深版图集','history-board':'上版图集',heroes:'首页 Hero',display:'大屏预览'};
 const getGroup=key=>[...sceneRows,...partRows].find(i=>i.keys.includes(key));
 const menu=$('#wb-nav'),side=$('#wb-side'),main=$('#wb-work'),toggle=$('#wb-toggle'),mask=$('#wb-mask'),small=matchMedia('(max-width: 959px)');
 let lastKey='',lastFlag=null;
 document.querySelector('.wb-skip').onclick=e=>{e.preventDefault();$('#view').focus({preventScroll:true})};
 const navLink=(key,label,ico='',end='')=>`<a href="#${key}" data-wb-go="${key}"${key===active?' aria-current="page"':''}>${ico?icon(ico):''}<span>${label}</span>${end}</a>`;
 const tagFor=(key,review)=>key==='launch'?'验收':key.startsWith('launch-')&&review.find(x=>x.key===key)?.done?'已选':review.find(x=>x.key===key)?.done===false?'待选':(key.startsWith('scene-')||key.startsWith('blog-'))?'本机已选':
   ['heroes','display'].includes(key)?'预览':key==='companions'?'06 · 已采用':key==='kit-art'?'04 · 已采用':
   ['bionic','autonomy'].includes(key)?'03 · 已采用':['exploded','design-copy'].includes(key)?'已采用':'归档';
 const entries=(track,review)=>{
   const item=(key,label,ico='file',suffix=tagFor(key,review),keys=[key])=>({key,label,ico,suffix,keys});
   const page=key=>{const r=review.find(x=>x.key===key);return item(key,(r.short||'')+r.label,r.art)};
   switch(track.key){
     case 'ops':return track.routes.map(key=>{const r=review.find(x=>x.key===key);return item(key,r.label,r.art,r.done?'已选':'待选')});
     case 'seo':return track.routes.map(page);
     case 'images':return [...homeRefinements.map(i=>page(i.key)),page('companions'),item('kit-art','套装图','box'),item('shortlist','上版终选图集','photo','历史记录'),
       ...sceneRows.map(row=>item(row.keys[0],row.title,row===captionRow?'file':'stack',row.when,row.keys)),
       item('depth-board','景深版图集','folder'),item('history-board','上版图集','folder')];
     case 'frontend':return [...reviewDesk.routes.map(page),page('exploded'),item('design-copy','部件文案'),item('heroes','首页 Hero','film'),item('display','大屏预览','screen')];
     case 'motion':return [item('autonomy','玩球动效','film'),item('bionic','仿生特写','film')];
   }
 };
 const remaining=(track,review)=>review.filter(x=>!x.done&&trackFor(x.key)===track).length;
 const trackNav=(track,review)=>{
   const n=remaining(track,review),isActive=trackFor(active)===track;
   const link=navLink(track.key,track.title,track.icon,n?`<b>${n}</b>`:icon('arrow',14));
   const links=isActive?entries(track,review):[];
   const entryLink=entry=>{
     const id=entry.keys.includes(active)?active:entry.key;
     return navLink(id,entry.label,'',entry.suffix==='待选'?'<small>待选</small>':'');
   };
   const children=track.key==='images'&&isActive
     ?links.slice(0,6).map(entryLink).join('')+'<details'+(links.slice(6).some(row=>row.keys.includes(active))?' open':'')+'><summary>历史选稿'+icon('down',14)+'</summary><div>'+links.slice(6).map(entryLink).join('')+'</div></details>'
     :links.map(entryLink).join('');
   return `<div class="wb-channel${isActive?' is-current':''}">${link}${isActive?'<div>'+children+'</div>':''}</div>`;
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
   const review=reviewList(),pending=review.filter(x=>!x.done),ok=pending.length===0,flag=review.map(q=>+q.done).join(''),entry=review.find(x=>x.key===active),row=getGroup(active),scene=sceneRows.includes(row),sub=scene?plural[row.keys.indexOf(active)]:'';
   const owner=trackFor(active),parent=owner?.title;
   const title=entry?.label||row?.title||extras[active], trail=[parent,title,sub].filter(Boolean);
   document.title=trail.slice(-2).join(' · ')+' · Sirius 选稿工作台';
   document.body.dataset.review=active;
   $('#wb-trail').innerHTML=trail.map((t,i)=>i===0&&owner&&owner.key!==active?`<a href="#${owner.key}">${t}</a>`:`<span>${t}</span>`).join('<i>/</i>');
   $('#count').textContent=ok?'已全部确认':'待确认 '+pending.length;
   $('#wb-remaining').href=pending.length!==1?'#overview':'#'+pending[0].key;
   $('#wb-remaining').classList.toggle('is-done',ok);
   if(lastKey!==active||lastFlag!==flag){
     const position=side.scrollTop;
     menu.innerHTML=navLink('overview','选稿概览','grid')+navLink('approved','已定稿','done')+
       '<h2>按负责会话</h2>'+tracks.map(t=>trackNav(t,review)).join('');
     side.scrollTop=position;
     lastKey=active;lastFlag=flag;if((active==='overview'||active===owner?.key)&&$('#view .wb-dash'))dashboard($('#view'));
   }
   const aux=$('#wb-context');
   const archivedBoard=active==='history-board'||active==='depth-board';
   aux.hidden=!row&&!archivedBoard;
   if(!aux.hidden){
     const r=row||(active==='depth-board'?depthRow:make('上版图集','12/30 00:20',[],'')),current=r===captionRow;
     const shortcut=scene?`<a href="#${homeRefinements[row.keys.indexOf(active)].key}">查看本轮对比 ${icon('arrow',15)}</a>`:'';
     const adopted=scene?homeChoice[['P','D','A'][row.keys.indexOf(active)]]:null;
     let tag=scene?(current||r===captionRow?'首页采用 ':'历史对照 ')+adopted+(current||r===captionRow?' · '+approvedVersion(adopted):'')+(r===captionRow?' · '+'ABCDE'[captionChoice[adopted]]:''):active==='design-copy'?'预购页采用 05 / 02 / 02 / 05':archivedBoard?'历史存档':'预购页采用 '+r.suffix;
     aux.innerHTML=`<div class="wb-round"><div><span>${icon('check',14)}${current||active==='kit-art'?'已定稿':'已归档'}</span><time>${r.when}</time><b>${tag}</b></div>
       ${archivedBoard?'<a href="#shortlist">查看上版图集 →</a>':shortcut}</div>`+
       (r===originalRow?sceneTabs(photoGroups.map(g=>g.key)):'');
   }else aux.replaceChildren();
 }
 function sceneTabs(keys){
    return `<div class="wb-round-tabs">${keys.map((k,i)=>navLink(k,plural[i])).join('')}</div>`;
 }
 const acceptedText=g=>g.lines[captionChoice[g.id]].slice(1);
 const approvedScene=g=>{
   const [h,t,zh,zt]=acceptedText(g),key=homeRefinements[g.order-1].key;
   return `<article class="wb-story">
     <a href="#${key}" class="wb-img" aria-label="对比 ${g.id} 调整前后">
       <img src="./theme-assets/${g.photo.desktop}" alt="${g.photo.alt}" width="640" height="360"><span>${icon('stack',16)}前后对比</span>
     </a>
     <div class="wb-chapter"><span>${g.title}</span><small>${g.id} · ${approvedVersion(g.id)} · ${'ABCDE'[captionChoice[g.id]]}</small></div>
     <a href="#${g.key}" class="wb-lines"><strong lang="en">${h}</strong><span lang="en">${t}</span>
     <small>${zh}${zt}</small></a>
   </article>`;
 };
 const ext=(path,title)=>`<a class="wb-out" href="${pages}${path}" target="_blank" rel="noopener">${title}${icon('out',15)}</a>`;
 function dashboard(v){
   const review=reviewList(),current=tracks.find(t=>t.key===active);
   if(current){
     const rows=entries(current,review);
     const list=items=>items.map(r=>'<div class="wb-index-row"><a href="#'+r.key+'">'+icon(r.ico,19)+'<strong>'+r.label+'</strong><small>'+r.suffix+'</small>'+icon('arrow',16)+'</a>'+(r.keys.length>1?sceneTabs(r.keys):'')+'</div>').join('');
     v.innerHTML=`<section class="wb-dash">
      <div class="wb-intro"><h1>${current.title}</h1><p>负责会话 · ${current.owner}</p></div>
      ${current.key==='images'?`<div class="wb-sec"><h2>首页图文定稿</h2>${ext('index.html#home-scene-1','查看首页')}</div>
       <div class="wb-stories">${captions.scenes.map(approvedScene).join('')}</div>`:''}
      <div class="wb-index">${current.key==='images'?list(rows.slice(0,6))+'<details class="wb-past"><summary>'+icon('folder')+'历史选稿与修改记录'+icon('down',16)+'</summary>'+list(rows.slice(6))+'</details>':list(rows)}</div>
      ${current.key==='motion'?`<div class="wb-sec"><h2>功能卡动效</h2>${ext('pre-order.html#reserve-features','查看预购页')}</div>
       <div class="wb-clips">${[['ai',5,'俯身问候'],['autonomy',2,'绕到侧面'],['bionic',2,'从脚爪往上看']].map(([key,take,label])=>`<button data-clip="${key}" data-take="${take}" aria-label="播放或暂停${label}"><img src="${film(key,take)}" alt="">${icon('film',16)} ${label}</button>`).join('')}</div>`:''}
      <p class="wb-foot">右上角的选稿清单默认只包含这个会话的内容。时间为北京时间。</p></section>`;
     for(const btn of v.querySelectorAll('[data-clip]'))playback(btn,btn.dataset.clip,Number(btn.dataset.take));
     return;
   }
   const todo=review.filter(r=>!r.done);
   v.innerHTML=`<section class="wb-dash">
     <div class="wb-intro"><h1>选稿概览</h1><p>按任务进入对应会话的选稿区。复制清单时，负责会话会一起带上。</p></div>
     ${reviewDesk.active?'<a href="#launch" class="lr-entry"><b>上线前检查</b><span>首屏、预售价、调研与账户　→</span></a>':''}
     <div class="wb-hubs">${tracks.map(t=>{
       const n=remaining(t,review);
       return `<a href="#${t.key}"><div>${icon(t.icon,21)}<h2>${t.title}</h2>${n?`<small>${n} 项待选</small>`:''}${icon('arrow',17)}</div>
         <p>${t.description}</p><span>${t.owner}</span></a>`
     }).join('')}</div>
     ${todo.length?`<div class="wb-sec"><h2>待确认</h2></div>
       <div class="wb-more">${todo.map(o=>`<a href="#${o.key}">${icon(o.art)}<span><small>${trackFor(o.key).title} · ${o.channel}</small>${o.label}</span>${icon('arrow')}</a>`).join('')}</div>`:''}
     <div class="wb-sec"><h2>最近定稿</h2><a class="wb-out" href="#approved">全部定稿 ${icon('arrow',15)}</a></div>
     ${approvedBanner()}
     <div class="wb-stories">${captions.scenes.map(approvedScene).join('')}</div>
   </section>`;
 }
 function approvedBanner(){
   return `<a href="#companions" class="wb-rex"><div><small>新物种探索　/　06 史前访客</small>
     <strong lang="en">Beyond Sirius.</strong><span>回看图文 ${icon('arrow',15)}</span></div>
     <img src="./theme-assets/hb-research-species-tyrannosaurus-hero.webp" alt="机械霸王龙手稿"></a>`;
 }
 return {update,dashboard,setDrawer,acceptedText,icon,approvedBanner};
})();
