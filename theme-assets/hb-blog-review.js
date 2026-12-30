/* Review proposals separately from shop and photo selections. */
(function(){
  'use strict';
  const book=window.hbEditorialBook;
  if(!book) return;
  const access='hb-edition-006-007-dec30';
  const clean=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const decode=s=>Uint8Array.from(atob(s.replace(/-/g,'+').replace(/_/g,'/')),c=>c.charCodeAt(0));
  let data=book.offline||null, error=false;
  function takeLink(){
    const m=location.hash.match(/^#(blog-00[67])~([A-Za-z0-9_-]{43})$/);
    if(!m) return null;
    history.replaceState(history.state,'',location.pathname+location.search+'#'+m[1]);
    return m[2];
  }
  const initial=takeLink();
  async function unlock(key){
    if(book.offline)return;
    try{
      if(!key)try{key=sessionStorage.getItem(access)}catch{}
      if(!key)return;
      const c=await crypto.subtle.importKey('raw',decode(key),'AES-GCM',false,['decrypt']);
      const packet=decode(book.packet);
      const raw=await crypto.subtle.decrypt({name:'AES-GCM',iv:packet.slice(0,12)},c,packet.slice(12));
      data=JSON.parse(new TextDecoder().decode(raw)); error=false;
      try{sessionStorage.setItem(access,key)}catch{}
    }catch{error=true}
  }
  window.makeBlogReview=function({show,refresh,summary}){
    const ids=['006','007'],keys=ids.map(id=>'blog-'+id), letters='ABC';
    const current={},state={},memory={},notesKey=id=>'hb-sirius-blog-20261230-'+id;
    let page='pitch',market='us',host,article,latestKey='blog-006';
    const read=id=>{
      if(memory[id])return;
      let v;
      try{v=JSON.parse(localStorage.getItem(notesKey(id))||'{}')}catch{}
      state[id]={pick:[0,1,2].includes(v?.pick)?v.pick:-1,note:typeof v?.note==='string'?v.note:''};
    };
    for(let id of ids){read(id);current[id]=Math.max(0,state[id].pick)}
    const selected=id=>state[id].pick>-1;
    function persist(id){
      try{localStorage.setItem(notesKey(id),JSON.stringify(state[id]));memory[id]=false}
      catch{memory[id]=true}
      const s=document.getElementById('saved');
      if(s)s.textContent=memory[id]?'未能保存，请导出清单':'已存到本机';
    }
    function exportText(){
      return '博客选题 · 审核意见\n'+ids.map(id=>{
        const {pick,note}=state[id],e=book.sample[id],opt=e.options[pick];
        return `BLOG-${id} · ${opt?letters[pick]+'  '+opt[0]+'\n'+opt[1]+'\n'+opt[2]+'\n主词  '+opt[3]:'待定'}${note.trim()?'\n备注  '+note.trim():''}`
      }).join('\n\n')
    }
    const pill=(v,suffix='')=>v==null?'—':clean(v)+suffix;
    const cell=(k,v,small='')=>`<div><dt>${k}</dt><dd>${v}</dd>${small?'<small>'+small+'</small>':''}</div>`;
    const stat=(id,q)=>{
      const r=data?.metrics[q];if(!r)return '';
      return `<dl class="be-stats">${cell('美国月搜',pill(r.vol),'12/17 估算')}${cell('难度 KD',pill(r.kd),r.kd==null?'未返回':r.kd<30?'低于 30':'高于门槛')}${cell('美国展示',r.us?r.us[0]:'—','12/01–28')}${cell('点击',pill(r.us?.[1]),r.us?'CTR '+r.us[2]:'未返回')}${cell('美国排名',pill(r.us?.[3]),'平均位置')}</dl>`
    };
    const url=(u,t)=>`<a target="_blank" rel="noopener noreferrer" href="${clean(u)}">${clean(t)} ↗</a>`;
    const table=(head,rows)=>`<div class="be-table" tabindex="0"><table><thead><tr>${head.map(t=>'<th scope="col">'+t+'</th>').join('')}</tr></thead><tbody>${rows.map(cols=>'<tr>'+cols.map(c=>'<td>'+c+'</td>').join('')+'</tr>').join('')}</tbody></table></div>`;
    function evidence(e){
      return `<div class="be-proof">${e.proof.map(([who,act,detail,i])=>{
        let ref=e.refs.find(([u])=>i===0?u.includes('sony.com'):i===1?u.includes('petoi.com/extensible'):i===2?u.includes('sirius-usage'):i===4?u.includes('github.com/aaedmusa'):i===5?u.includes('petoi.com/pages/'):false);
        return `<section><small>${who}</small><h3>${act}</h3><p>${detail}</p>${ref?url(...ref):'<small>待实物验证</small>'}</section>`
      }).join('')}</div>
      ${e.gate?`<p class="be-alert"><b>写作前核对</b>${e.gate}</p>`:''}
      <p class="be-links">${e.refs.map(t=>url(...t)).join('')}</p>`
    }
    function terms(id,e,q){
      if(!data)return `<p class="be-note">完整指标请从本轮专属审核链接查看。</p>${table(['关键词','用途','意图'],e.terms.map(([w,r,t])=>[w===q?'<strong class="be-accent">'+clean(w)+'</strong>':clean(w),w===q?'当前主词':r,t]))}`;
      const period=market==='prev'?'11/03–11/30':'12/01–12/28';
      const rows=e.rows.slice().sort((a,b)=>Number(b[0]===q)-Number(a[0]===q)).map(([word,role,intent,where])=>{
        const r=data.metrics[word],x=r[market],is=word===q;
        return [`<strong${is?' class="be-accent"':''}>${clean(word)}</strong><small>${is?'当前主词':role} · ${intent}</small>`,pill(r.vol),pill(r.kd),r.cpc!=null?'$'+r.cpc.toFixed(2):'—',pill(x?.[0]),pill(x?.[1]),pill(x?.[2]),pill(x?.[3]),is?'标题及首段':(role==='推荐主词'?'A 稿主词':where)]
      });
      return `<div class="be-bar"><h3>关键词与落点</h3><div class="be-segment">${[['us','美国'],['ww','全球'],['prev','美国前期']].map(([v,t])=>`<button data-be-market="${v}" aria-pressed="${market===v}">${t}</button>`).join('')}</div></div>
      <p class="be-note">市场估算固定为美国英语。展示、点击、CTR 和平均排名来自本站 Google 网页搜索 · ${period} 美西定稿。表格可横向滑动。</p>
      ${table(['查询与意图','月搜','KD','CPC','展示','点击','CTR','排名','建议位置'],rows)}
      <p class="be-note">月搜、KD 与 CPC（美元）为 2026 年 12 月 17 日 OpenSEO 美国估算，hengbot sirius app 取 12 月 14 日。12 月 30 日 OpenSEO 额度不足，Ahrefs 当前套餐不支持刷新。近义词不相加。— 表示未返回可核实的数值，0 是明确返回的数值。</p>
      <p class="be-note">本站数据来自 Search Console 域名资源。全球含美国，前期为等长的 28 天。搜索词明细可能缺行，未返回不能推断为零。意图和落点为编辑判断。</p>`
    }
    function content(id,e,opt){
      if(page==='data')return terms(id,e,opt[3]);
      if(page==='facts')return evidence(e);
      const pick=current[id],a=pick?data?.alternates[id][pick-1]:data?.analysis[id],story=pick===0?e.story:[
        ...e.outlines[pick-1].map(([h,t],i)=>['0'+(i+1),h,t])];
      return `<p class="be-question"><b>读者的问题</b> ${opt[4]}</p><div class="be-flow">${story.map(([n,h,p])=>`<div><span>${n}</span><div><h3>${h}</h3><p>${p}</p></div></div>`).join('')}</div>
      ${a?`<div class="be-analysis"><div><h3>${a[0]}</h3><p>${a[1]}</p></div><div><h3>${a[2]}</h3><p>${a[3]}</p></div></div>`:''}
      <p class="be-alert"><b>${pick?"主稿对照":"选题依据"}</b>${pick?"A 稿 · ":""}${e.why||e.options[0][5]}</p>
      ${e.boundary?`<p class="be-alert"><b>与旧文分工</b>${e.boundary}</p>`:''}
      <p class="be-links">${e.refs.slice(0,4).map(t=>url(...t)).join('')}</p>`
    }
    function paint(focus=''){
      if(!host?.querySelector('.be-root'))return;
      const id=article, e=data?.cp[id]||book.sample[id],i=current[id],opt=e.options[i],st=state[id],pick=st.pick;
      const is=i===pick;
      const wrap=host.querySelector('.be-root');
      wrap.innerHTML=`<div class="be-bar be-top">
        <div class="be-segment be-switch">${ids.map(x=>`<button aria-pressed="${id===x}" data-be-id="${x}">${x} <span>${book.sample[x].title}</span>${selected(x)?' ✓':''}</button>`).join('')}</div>
        <button class="be-summary" data-be-list>导出选题清单　${ids.filter(selected).length}/2</button></div>
        <div class="be-layout"><div class="be-hero"><div class="be-copy">
        <div class="be-kicker"><b>BLOG-${id}　/　${letters[i]}</b>　${opt[7]}${i===0?'　·　推荐':''}</div>
        <h1 lang="en">${opt[1]}</h1><p class="be-cn">${opt[2]}</p>
        <p class="be-key"><span>主词</span> <strong lang="en">${clean(opt[3])}</strong></p>
        <p class="be-lead">${opt[6]}</p>
        </div>
        <figure class="${id==='007'?'be-print':''}"><img src="${e.src||'./theme-assets/'+e.image}" alt="${e.alt}"><figcaption>${id==='006'?'场景示意':'外饰概念图'}</figcaption></figure>
        ${data?stat(id,opt[3]):`<p class="be-locked">${error?'审核链接无效，请重新打开原链接。':'当前为公开预览。内部数据请从本轮专属链接查看。'}</p>`}
        </div>
        <aside class="be-side"><div class="be-bar"><h2>选一个方向</h2><small>${pick<0?'待选':'已选 '+letters[pick]}</small></div>
        ${e.options.map((v,j)=>`<button data-be-option="${j}" aria-pressed="${i===j}"><em>${letters[j]}</em><span><b>${v[0]}</b><small>${v[3]}</small></span><i>${j===pick?'✓ 已选':j===0?'推荐':''}</i></button>`).join('')}
        <button class="be-pick" data-be-pick aria-pressed="${is}">${is?'取消选择 '+id+'-'+letters[i]:(pick<0?'选定 ':'改选 ')+id+'-'+letters[i]}</button>
        <label>给 ${id} 的备注<textarea rows="2" maxlength="2000" placeholder="写下想保留的角度或关键词">${clean(st.note)}</textarea></label>
        <small class="be-save" role="status">${memory[id]?'保存失败，请导出清单':'选择仅保存在当前浏览器，不会自动发布。'}</small></aside></div>
        <section class="be-reading"><div class="be-bar"><div class="be-tabs">${[['pitch','写作思路'],['data','关键词数据'],['facts','案例与依据']].map(([k,t])=>`<button data-be-page="${k}" aria-pressed="${page===k}">${t}</button>`).join('')}</div><small>${data?'美国英语 · 2026/12/30　待审':'选题预览'}</small></div><div class="be-body">${content(id,e,opt)}</div></section>
        <div class="be-foot"><span>建议路径　/blogs/news/${opt[8]}</span><button data-be-id="${id==='006'?'007':'006'}">查看 ${id==='006'?'007 →':'006 →'}</button></div>`;
      wrap.querySelector('textarea').oninput=ev=>{st.note=ev.target.value;persist(id);wrap.querySelector('.be-save').textContent=memory[id]?'保存失败，请导出清单':'备注已保存在当前浏览器'};
      if(focus)wrap.querySelector(focus)?.focus({preventScroll:true})
    }
    function mount(view,key){
      host=view;latestKey=key;article=key.slice(-3);page='pitch';market='us';read(article);
      view.innerHTML='<div class="be-root"></div>';
      view.querySelector('.be-root').onclick=ev=>{
        const btn=ev.target.closest('button');if(!btn)return;
        const d=btn.dataset;
        if(d.beId){if(d.beId!==article)show('blog-'+d.beId);return}
        if('beList' in d){summary();return}
        if('bePick' in d){const st=state[article];st.pick=st.pick===current[article]?-1:current[article];persist(article);refresh();paint('[data-be-pick]');return}
        if('beOption' in d){current[article]=Number(d.beOption);paint('[data-be-option="'+d.beOption+'"]');return}
        if(d.bePage){page=d.bePage;paint('[data-be-page="'+page+'"]');return}
        if(d.beMarket){market=d.beMarket;paint('[data-be-market="'+market+'"]');return}
      };
      paint()
    }
    window.addEventListener('storage',ev=>{
      const id=ids.find(x=>notesKey(x)===ev.key);if(!id)return;
      if(id===article&&host?.querySelector('textarea:focus'))return;
      read(id);if(selected(id))current[id]=state[id].pick;
      refresh();paint()
    });
    unlock(initial).then(()=>{if(data||error)paint()});
    return {keys,show:mount,summary:exportText,count:()=>ids.filter(selected).length,
      tab:active=>({key:keys.includes(active)?active:latestKey,title:'博客选题'}),
      consume(){const link=takeLink();if(link)unlock(link).then(()=>paint())}};
  };
})();
