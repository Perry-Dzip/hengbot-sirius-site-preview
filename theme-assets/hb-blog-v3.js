/* Single topic review. Separate public estimates, private metrics and local edits. */
(function(){
 'use strict';
 const book=window.hbPrintReview;if(!book)return;
 const s=book.sample, access='hb-edition-006-007-dec30', cache='hb-sirius-blog-006-print-v2-20261230';
 const esc=v=>String(v??'').replace(/[&<>"']/g,k=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[k]));
 const money=v=>v==null?'—':'$'+v.toFixed(2);
 const num=v=>v==null?'—':v.toLocaleString('en-US'), pct=(c,i)=>i?(100*c/i).toFixed(2)+'%':'—';
 const a=(url,label)=>url?`<a href="${esc(url)}" rel="noopener noreferrer" target="_blank">${esc(label)}&nbsp;↗</a>`:esc(label);
 const tag=(n,t,extra='')=>`<button type="button" data-pr="${n}" ${extra}>${t}</button>`;
 const fold=(title,t,open=false)=>`<details ${open?'open':''}><summary>${title}</summary><div class="p6-inner">${t}</div></details>`;
 const one=(id,arr,cur)=>`<div class="p6-chips">${arr.map((x,i)=>tag(id+i,x,`aria-pressed="${cur===i}"`)).join('')}</div>`;
 const get=k=>{try{return JSON.parse(localStorage.getItem(k)||'{}')||{}}catch{return {}}};
 const decode=v=>Uint8Array.from(atob(v.replace(/-/g,'+').replace(/_/g,'/')),c=>c.charCodeAt(0));
 function readKey(){
    const r=location.hash.match(/^#(blog-00[67])~([A-Za-z0-9_-]{43})$/);
    if(!r)return '';
    history.replaceState(history.state,'',location.pathname+location.search+'#'+r[1]);
    return r[2]
 }
 const first=readKey();
 let internal=book.offline||null,failed=false;
 async function unlock(k){
    if(book.offline)return;
    try{
      if(!k)try{k=sessionStorage.getItem(access)}catch{}
      if(!k)return;
      const key=await crypto.subtle.importKey('raw',decode(k),'AES-GCM',false,['decrypt']);
      const bytes=decode(book.packet),msg=await crypto.subtle.decrypt({name:'AES-GCM',iv:bytes.slice(0,12)},key,bytes.slice(12));
      internal=JSON.parse(new TextDecoder().decode(msg));failed=false;
      try{sessionStorage.setItem(access,k)}catch{};return key
    }catch{failed=true}
 }
 const term=i=>{const r=s.terms[i],m=internal?.market?.[r[0]];return m?[r[0],r[1],...m,...r.slice(5)]:r};
 const ref=k=>{const [label,date,url]=s.sources[k];return a(url,label)+' · '+date};
 const allSources=()=>fold('数据来源与统计口径',Object.entries(s.sources).filter(([k])=>internal||!['O','D'].includes(k)).map(([k,v])=>`<p><strong>${ref(k)}</strong><br>${esc(v[3])}</p>`).join('')+`<p>各供应商独立估算。近义词与不同类别可能指向同一批搜索，表内数字不相加。CPC 是广告每次点击的估价。KD 是自然排名难度，0 也不表示一定能排上首页。空值表示缺少可比数据。</p>`+(internal?'<p>本轮 OpenSEO 点数不足以整批刷新，Ahrefs 当前套餐未返回新指标。历史数据保留采集日期。本站展示和点击来自 Google Search Console，单独列示。</p>':''));
 const table=(head,body,cl='')=>`<div class="p6-table ${cl}"><table><thead><tr>${head.map(z=>`<th scope="col">${z}</th>`).join('')}</tr></thead><tbody>${body}</tbody></table></div>`;
 const cols=list=>list.map(q=>`<td>${q}</td>`).join('');
 const prior=()=>['007','006'].map(id=>{
   const v=get('hb-sirius-blog-20261230-'+id), title=s.legacy[id][v.pick];
   return (title||v.note)?`<p><b>原 ${id} · ${id==='007'?'3D 打印':'动作与指令'}</b><br>${esc(title?.[1]||'未选题')}<br>${esc(v.note)}</p>`:''
 }).join('');
 window.makeBlogReview=({refresh,summary})=>{
   const saved=get(cache),pick=v=>[0,1,2].includes(v)?v:-1;
   let vote=pick(saved.pick),note=String(saved.note||''),draft=Math.max(vote,0),host,locked=false;
   let tab=0,market=0,category=0,mechanism=0,filter='',maxKD=false,chosen=-1,rank=0;
   const panels=['选题判断','关键词 <sup>'+s.terms.length+'</sup>','内容与案例','站内表现','审阅'];
   const exportText=()=>['BLOG-006 · 3D 打印创意 · '+(vote<0?'待定':'选择 '+('ABC'[vote])),...(vote<0?[]:s.headlines[vote].slice(0,2)), '主关键词 · 3d print ideas','切入点 · 7 个会动的项目，按所需硬件从少到多排列。','备注 · '+(note.trim()||'无')].join('\n');
   const store=()=>{
     try{localStorage.setItem(cache,JSON.stringify({pick:vote,note}));locked=false}catch{locked=true}
     const tip=host.querySelector('.p6-save');if(tip)tip.textContent=locked?'本机存储不可用，请导出意见':'已保存在本机';
   };
   const tt=(t,r='')=>`<div class="p6-title"><h2>${t}</h2>${r}</div>`;
   function intro(){
     const picked=vote>=0,h=s.headlines[picked?vote:0];
     return `<div class="p6-over"><span><i></i>BLOG–006</span><span>美国 · 英语</span><span>${s.date}</span><span class="p6-flag">${picked?'已选 '+('ABC'[vote]):'待审阅'}</span></div>
      <div class="p6-hero">
       <div><h1 lang="en">${esc(h[0])}</h1><p class="p6-cn">${esc(h[1])}</p>
       <div class="p6-row">${tag('t4',picked?'查看我的选择 →':'审阅选题 →','class="p6-main"')}${tag('t1','查关键词','class="p6-alt"')}</div></div>
       <figure><img src="${esc(book.pic||'./theme-assets/'+s.pic)}" alt="打印工作台上的 Sirius 外饰概念示意"><figcaption>外饰概念图</figcaption></figure>
      </div>
      <div class="p6-stats">
       <div><span>主词 · 美国月搜索量</span><strong>18,000</strong><small>3d print ideas</small></div>
       <div><span>关键词难度 KD</span><strong>26<em> / 100</em></strong><small>筛选条件为 KD &lt; 30</small></div>
       <div><span>广告点击估价</span><strong>$0.60</strong><small>美元 · CPC</small></div>
       <div><span>近义词组月均同比</span><strong>+53<em>%</em></strong><small>截至 2026.10 的 12 个月</small></div>
      </div>
      <nav class="p6-nav" aria-label="选题分析">${panels.map((x,i)=>tag('t'+i,x,'aria-pressed="'+(tab===i)+'"')).join('')}</nav>`
   }
   function chart(){
     const t=s.trend;
     return `<section class="p6-chart">${tt('打印灵感的需求在涨')}
       <p>对比连续两个 12 个月，近义词组的月均搜索量从 <b>25,583</b> 升到 <b>39,133</b>。两年的年末都比夏季高，后续可在旺季前更新项目。</p>
       <div class="p6-legend"><span>2024.11 – 2025.10</span><span>2025.11 – 2026.10</span></div>
       <div class="p6-bars" role="group" aria-label="按月查看两年同期搜索量">${t.slice(12).map(([dt,v],i)=>tag('month'+i,`<span><i style="height:${t[i][1]/620}%"></i><i style="height:${v/620}%"></i></span>${+dt.slice(-2)}月`,`aria-label="${t[i][0]} 月 ${num(t[i][1])}，${dt} 月 ${num(v)}" title="${t[i][0]} · ${num(t[i][1])} / ${dt} · ${num(v)}"`)).join('')}</div>
       <output class="p6-read">2025-10　27,100　→　2026-10　40,500</output>
       <p class="p6-note">${ref('L')}。3d print ideas、3d printer ideas、3d printing ideas、3d printing idea、3d printed ideas 五种写法的 48 个月数列相同。此处只比较一组趋势，不与主词估算相加。</p>
       ${fold('查看 24 个月的月值',table(['月份','上年','近年','同比'],t.slice(12).map(([dt,v],i)=>'<tr>'+cols([+dt.slice(-2)+' 月',num(t[i][1]),num(v),((v/t[i][1]-1)*100).toFixed(1)+'%'])+'</tr>').join('')))}
     </section>`
   }
   function overview(){
     const use=['标题与导语','项目 01','项目 01–04','项目 01–02','文件问答','项目 07'];
     return `<div class="p6-grid"><section>${tt('先帮读者挑项目，再聊机器狗')}
       <p><strong>手头只有一卷耗材，能打印什么会动的东西？</strong> 先看能用手摆动的关节龙，再看能自己跑的橡皮筋小车。到了机器狗，读者自然会问，打印好的四条腿要怎么才能迈步？</p>
       <p>${internal?'原主词 <b>3d printed robot dog</b> 月量约 110，KD 1。':'原主词 <b>3d printed robot dog</b> 只覆盖一种具体成品。'}把采购清单放到第七个项目里，保留动手需求，扩大前六个项目的受众。</p>
       <p class="p6-call"><b>18,000</b> 覆盖所有打印灵感。完整词组 <b>3d print ideas that move</b> 暂无单独估量。新文章能分到多少点击，要看发布后的实际表现。</p>
       ${tag('t2','看 7 个项目和文章结构 →','class="p6-text"')}</section>
       <section>${tt('关键词分工',tag('t1','全部 31 个 →','class="p6-text"'))}
       ${table(['搜索词','美国月量','KD','放在哪里'],use.map((u,i)=>{const r=term(i);return `<tr>${cols([tag('open'+i,r[0],'class="p6-key"'),num(r[2])+(r[5]==='T'?'*':''),num(r[3]),u])}</tr>`}).join(''),'p6-compact')}
       <p class="p6-note">主词、龙和文件词取自 ${a(s.sources.K[2],'KWS Trends')}。* 为 ${a(s.sources.T[2],'DataForSEO')} 的月中位数。${internal?'机器狗沿用 12 月 17 日的 OpenSEO 数据。':''}点词查看依据。</p>
       ${fold('龙的搜索量更高，为什么不拿它做主词？','<p>搜龙的人通常先看造型和文件。七个项目里只有第一个能满足这个需求。把龙写进标题和开篇，能让读者直接找到模型，同时保留其他六个项目。</p><p>KWS Trends 的估算是 33,000，AutoPrintFarm 在另一年度窗口报告的月中位数为 49,500。两份资料都支持把龙放在第一位。两种口径分开使用。</p>')}</section></div>
       <div class="p6-rule"></div><div class="p6-grid">${chart()}<section>${tt('同类页面已经讲了什么')}
       <p class="p6-note">按搜索意图对照代表页面。这里比较内容，不推断固定排名。</p>
       ${s.serp.map(([intent,site,offer,diff,url])=>`<div class="p6-snippet"><b>${intent}　${a(url,site)}</b><p>${esc(offer)}<br>本篇补充　${esc(diff)}</p></div>`).join('')}</section></div>${allSources()}`
   }
   const mask=()=>`<p class="p6-call">${failed?'专用链接无效，请使用完整的本次审阅链接。':'公开预览只展示市场资料。通过专用审阅链接或 NAS 文件查看站内表现和历史词库。'}</p>`;
   function inspect(i){
     const r=term(i),g=internal?.gsc[r[0]],periods=[['us28','美国 · 28 天'],['usprev','美国 · 前期'],['us90','美国 · 90 天'],['ww28','全球 · 28 天'],['wwprev','全球 · 前期'],['ww90','全球 · 90 天']];
     return `<div class="p6-info"><strong>${esc(r[0])}</strong>　${esc(r[6])}<p>${esc(r[8])}</p><div>${ref(r[5])}　${esc(r[7])}</div>${!internal?'':g?`<p class="p6-note">Google Search Console · 本站完全匹配查询 · 网页搜索。全球包含美国。</p>${table(['市场','展示','点击','CTR','排名'],periods.map(([k,t])=>{const z=g[k];return '<tr>'+cols(z?[t,num(z[0]),num(z[1]),pct(z[1],z[0]),z[3]]:[t,'—','—','—','—'])+'</tr>'}).join(''))}${['uslinks','wwlinks'].map((k,j)=>g[k]?.length?`<p>${j?'全球':'美国'}近 28 天　${g[k].map(([u,im,cl,p])=>a(u,new URL(u).pathname)+' '+im+' 展示 / '+cl+' 点击 / 排名 '+p).join('　')}</p>`:'').join('')}`:'<p>Google Search Console 在这几个窗口未返回该完整词。低频查询可能被隐藏。</p>'}</div>`
   }
   function result(){
     const rows=s.terms.map((r,i)=>[term(i),i]).filter(([r])=>(!category||r[1]===category-1)&&(!maxKD||(r[3]!=null&&r[3]<30&&r[2]>0))&&[r[0],s.groups[r[1]],...r.slice(6)].join(' ').toLowerCase().includes(filter.trim().toLowerCase()));
     if(rank)rows.sort(([l],[r])=>rank===1?(r[2]??-1)-(l[2]??-1):(l[3]??999)-(r[3]??999));
     return `<div class="p6-note" role="status">${rows.length} / ${s.terms.length}　·　其中 ${rows.filter(([r])=>r[1]!==5).length} 个供本篇参考，${rows.filter(([r])=>r[1]===5).length} 个排除。点词看理由、来源和本站表现。* 为月中位数。</div>`+(rows.length?table(['关键词','美国月量','KD','CPC','搜索意图','建议位置'],rows.map(([r,i])=>`<tr class="${chosen===i?'p6-hit':''}">${cols([tag('key'+i,esc(r[0]),`class="p6-key" aria-expanded="${chosen===i}"`)+`<small>${s.groups[r[1]]}</small>`,num(r[2])+(r[5]==='T'?'*':''),num(r[3]),money(r[4]),esc(r[6]),esc(r[7])])}</tr>${chosen===i?`<tr class="p6-detail"><td colspan="6">${inspect(i)}</td></tr>`:''}`).join(''),'p6-terms'):'<p>当前条件没有结果。请放宽筛选范围。</p>')
   }
   function research(){
     return tt('按搜索需求选词',tag('reset','清除筛选','class="p6-text"'))+
       `<p>主词负责“下一件打印什么”，项目词给出成品，文件词回答怎样开工。排除组用于检查选题是否偏离，已由其他文章回答的词不争同一个标题。</p>
       ${one('cat',['全部',...s.groups],category)}
       <div class="p6-tools"><input type="search" class="p6-find" placeholder="搜英文词、意图或项目" aria-label="搜索关键词" value="${esc(filter)}"><label><input type="checkbox" class="p6-kd" ${maxKD?'checked':''}>有月量且 KD &lt; 30</label><select class="p6-sort" aria-label="排序">${['推荐顺序','月量从高到低','KD 从低到高'].map((x,i)=>`<option value="${i}" ${rank===i?'selected':''}>${x}</option>`).join('')}</select></div>
       <div class="p6-result">${result()}</div>
       <p class="p6-note">美国市场估算单列。站内统计为 12/01–12/28，对比 11/03–11/30。90 天窗口为 09/30–12/28。破折号表示暂缺，不视为零。</p>${allSources()}`
   }
   const site=(id,t)=>a('https://hengbot.com/blogs/news/'+s.links[Number(id)-1][3],t);
   function content(){
     const types=['全部 7 个','一体打印','机械装配','电机驱动'];
     const cards=s.projects.map(([cn,en,m,how,add,k,label,url],i)=>mechanism&&types[mechanism]!==m?'':`<div class="p6-model"><span>0${i+1}</span><div><b>${cn}</b> · ${en}<small>${m}　/　${k}</small></div><div>${how}<small>${add}</small></div><div>${a(url,label)}</div></div>`).join('');
     return tt('7 个项目，按手头的零件挑')+
       `<p>先展示动作，再给每个原作入口。前四个不用电机，后面三个逐步加入供电、传动和控制。以下是公开项目调研，尚未实打验证。</p>
       ${one('type',types,mechanism)}<div class="p6-models">${cards}</div>
       <p class="p6-call"><b>品牌出现的位置</b>　先用 ${a(s.serp[3][4],'ARES')} 解释怎样做整机。再从 ${a('https://www.petoi.com/pages/3d-printed-robot-dog-robot-cat','Petoi 的打印件')} 过渡到已有整机的玩家。用 ${a('https://hengbot.com/pages/hengbot-sirius-ai-dog-robot','Hengbot Sirius')} 演示外饰设计时要给耳朵、腿和尾巴留空间。不承诺提供 STL、适配配件或整机开源文件。</p>
       <div class="p6-rule"></div>${tt('从读者的问题安排正文')}
       ${s.outline.map(([lvl,en,cn,ans,kw])=>`<div class="p6-line"><span>${lvl}</span><div><b lang="en">${esc(en)}</b><div>${cn}</div><p>${esc(ans)}</p><small>${esc(kw)}</small></div></div>`).join('')}
       ${fold('搜索结果标题、摘要和路径建议',`<p>${esc(s.seo)}</p><p>${esc(s.meta)}</p><code>/blogs/news/${s.slug}</code><p>题目 A 的搜索预览。标题可在审稿时调整。</p>`)}
       ${fold('与前五篇的分工',s.links.map(([id,title,why])=>`<p>${site(id,id+' · '+title)}　${why}</p>`).join('')+'<p>正文优先链接 001 和 005。价格、购买和通用原理放回原文，避免让一篇文章回答五种问题。</p>')}
       ${fold('发布前需要哪些证据','<p>逐个打开原作，复核版本、下载按钮、授权与物料清单。只链接原作者，不打包转载。没有实物证据不写“实测”、成功率、打印时长或成本。</p><p>图片建议做七格动作对照，注明手拨、储能或电机。每个小节先给一句明确答案，再放结构图和来源。FAQ 分清模型文件、切片配置与零件清单的用途。</p>')}
       ${channels()}`
   }
   const channels=()=>fold('从哪些渠道触达读者',`<div class="p6-paths">
    <p><b>Google 网页</b>　用灵感词吸引选项目的人。首屏直接对照动作和所需硬件，按项目拆分小标题。追踪非品牌查询、点击和排名。</p>
    <p><b>图片与短视频</b>　用同角度展示手指拨动小狗和电动步行的区别。独立图片写清主体、动作和材料，观察图片点击与视频引导访问。</p>
    <p><b>模型社区</b>　取得作者许可并准备好实拍后，在允许分享的社区贴出测试记录。给出项目原址，站外入口区分渠道。记录模型来源点击和读者提问。</p>
    <p><b>AI 问答</b>　每个案例用一句话说清“怎么动、另买什么”，紧跟可查证原作。跟踪固定问法下的引用网址和可辨识的引荐访问，不预设一定被引用。</p></div>`,true);
   function report(){
     if(!internal)return mask()+channels();
     const z=internal.pages[market?'ww':'us'], im=z.reduce((n,r)=>n+r[1],0), clicks=z.reduce((n,r)=>n+r[2],0);
     return tt('已有文章能带来多少访问',one('geo',['美国','全球'],market))+
       `<p class="p6-note">GSC 网页搜索 · 2026.12.01 – 12.28 · 太平洋时间 · 5 个正式网址汇总 · 全球包含美国</p>
       <div class="p6-total"><span>展示 <b>${num(im)}</b></span><span>点击 <b>${num(clicks)}</b></span><span>CTR <b>${pct(clicks,im)}</b></span></div>
       ${table(['文章','展示','点击','CTR','均位'],z.map(([id,i,c,p])=>'<tr>'+cols([site(id,id+' '+s.links[Number(id)-1][1]),num(i),num(c),pct(c,i),p.toFixed(1)])+'</tr>').join(''))}
       <div class="p6-grid"><section>${tt('缺口在哪里')}
       <p>网页搜索过去 28 天，美国可见 201 个查询，全球 578 个。放宽到 90 天，分别有 246 和 762 个。都没找到明确的 3D 打印查询。图片搜索近 28 天的美国 53 个、全球 124 个查询也未见相关词。低频查询可能被隐藏。</p>
       <p>美国现有五篇有 731 次展示但还没带来点击。006 需要用具体成品吸引读者，且应让想动手的人在开篇找到可用文件。</p>
       <p>美国查询 <b>robot dog for adults</b> 有 115 次展示、0 点击，平均第 11.8 位。<b>sirius robot dog</b> 有 21 次展示、7 点击。这些品牌点击不能归给打印主题。</p>
       ${tag('open21','查看品牌查询 →','class="p6-text"')}</section><section>${tt('发布后如何判断')}
       <p><b>第 7 天</b>　核对正式网址能否被索引，检查站内入口、图片抓取和各原作链接。确认 GA4 能识别从该页进入的访问。</p>
       <p><b>第 14 天</b>　把 GSC 查询分成灵感、动物、文件和机器人四组，看新增非品牌展示。若主要是文件查询，把原作入口提前。</p>
       <p><b>第 28 天</b>　按国家、设备和相近排名对比点击率。只有曝光且样本充足，先测标题。若有点击却很少到达机器狗案例，先检查项目排序、到达率和内链。</p>
       <p class="p6-note">GA4 的 Organic Search 结果中未见前五篇着陆页，不能据此判断零转化。发布前先验证站内跳转与原作链接点击，再区分读者离开和漏记。</p></section></div>
       ${fold('数据边界','<p>Google Search Console · sc-domain:hengbot.com · 已完成数据。页面合计和全站查询是两种统计维度，同一次搜索可能对应多个页面。不能把相同查询在各页面的展示相加当作独立搜索。</p><p>GA4 自然搜索报告与 GSC 点击口径不同。先核对数据流、域名和着陆页，再做下游归因。页面还没上线，当前没有 006 的流量基线。</p>')}${channels()}`
   }
   function review(){
     const earlier=prior();
     return tt('同一个选题，选一种标题')+
       `<p>主词固定为 <b>3d print ideas</b>。推荐 A，读者在搜索时就能看到项目从关节龙延伸到机器狗。</p>
       <div class="p6-opts">${s.headlines.map(([en,cn,tip],i)=>tag('option'+i,`<span>${'ABC'[i]}</span><div><b lang="en">${esc(en)}</b><div>${esc(cn)}</div><small>${esc(tip)}</small></div>`,`aria-pressed="${draft===i}"`)).join('')}</div>
       <div class="p6-title"><label for="p6-comment">审阅意见</label><small class="p6-save">${locked?'本机存储不可用，请导出意见':'备注自动保存在本机'}</small></div>
       <textarea id="p6-comment" rows="4" placeholder="记录想替换的案例、用词或需要核实的地方">${esc(note)}</textarea>
       <div class="p6-row">${tag('approve',vote===draft?'已选 '+('ABC'[draft])+'　✓':'确认标题 '+('ABC'[draft]),'class="p6-main"')}${tag('export','导出审阅意见')}${vote<0?'':tag('clear','撤回选择')}</div>
       <p class="p6-note">选择和备注仅存于当前浏览器，导出后可复制或下载。本次不会发布文章。下一篇初稿请从左侧进入 BLOG-007。</p>
       ${earlier?fold('上版选题的本机记录 · 只读',earlier):''}`
   }
   const renderers=[overview,research,content,report,review];
   const q=l=>host.querySelector(l);
   function body(){
     if(!host||!q('.pr6'))return;
     q('.p6-body').innerHTML=renderers[tab]();
     q('.pr6').dataset.audience=internal?'internal':'public';
     host.querySelectorAll('.p6-nav button').forEach((v,i)=>v.setAttribute('aria-pressed',String(i===tab)))
   }
   function chartValue(el){
     if(!el?.dataset.pr?.startsWith('month'))return;
     const i=Number(el.dataset.pr.slice(5)),m=s.trend;
     q('.p6-read').textContent=m[i][0]+'　'+num(m[i][1])+'　→　'+m[i+12][0]+'　'+num(m[i+12][1])
   }
   function rows(){q('.p6-result').innerHTML=result()}
   function clear(){category=0;filter='';maxKD=false;rank=0;chosen=-1}
   function handle(e){
     const el=e.target.closest('button[data-pr]');if(!el)return;
     const [,name,n]=el.dataset.pr.match(/^([a-z]+)(\d*)$/),i=Number(n);
     e.preventDefault();e.stopPropagation();
     if(name==='month')return chartValue(el);
     if(name==='export')return summary();
     if(name==='approve'||name==='clear'){
       vote=name==='clear'?-1:draft;store();refresh();draw();
       q('.p6-body [data-pr=approve]').focus({preventScroll:true});return
     }
     if(name==='key'){
       chosen=chosen===i?-1:i;rows();
       q('[data-pr="key'+i+'"]').focus({preventScroll:true});return
     }
     if(name==='t')tab=i;
     if(name==='cat'){category=i;chosen=-1}
     if(name==='type')mechanism=i;
     if(name==='geo')market=i;
     if(name==='option')draft=i;
     if(name==='reset'||name==='open')clear();
     if(name==='open'){tab=1;chosen=i}
     body();
     if(name==='t'||name==='open'){
       const dest=name==='open'?q('.p6-hit'):q('.p6-nav');
       dest?.scrollIntoView({block:'start'});
       q(name==='open'?'[data-pr="key'+i+'"]':'.p6-nav [aria-pressed=true]')?.focus({preventScroll:true})
     }else q('[data-pr="'+el.dataset.pr+'"]')?.focus({preventScroll:true})
   }
   function draw(){
      host.innerHTML=`<article class="pr6">${intro()}<div class="p6-body"></div><footer><span>BLOG-006　/　3D 打印创意</span><span><a href="#blog-007">下一篇　007 · 粗稿 1 →</a></span></footer></article>`;
      body();
      const root=q('.pr6');
      root.addEventListener('click',handle);
      root.addEventListener('focusin',e=>chartValue(e.target.closest('[data-pr]')));
      root.addEventListener('pointerover',e=>chartValue(e.target.closest('[data-pr]')));
      root.addEventListener('input',e=>{
        const f=e.target;
        if(f.id==='p6-comment'){note=f.value;store()}
        else if(f.matches('.p6-find')){filter=f.value;chosen=-1;rows()}
        else if(f.matches('.p6-kd')){maxKD=f.checked;chosen=-1;rows()}
        else if(f.matches('.p6-sort')){rank=Number(f.value);chosen=-1;rows()}
      })
   }
   function hydrate(k){if(book.offline)return;opened=unlock(k);opened.then(()=>{if(host&&q('.pr6')&&!q('#p6-comment:focus'))body()})}
   hydrate(first);
   return {keys:['blog-006'],count:()=>+(vote!==-1),pending:()=>vote===-1?['blog-006']:[],summary:exportText,
     show(view){host=view;draw()},consume(){const key=readKey();if(key)hydrate(key)}}
 }
 /* BLOG-006. The topic and manuscript share the same review session. */
 let opened;
 const makeTopic=window.makeBlogReview;
 window.makeBlogReview=(api)=>{
   const topic=makeTopic(api);
   if(book.offline)return topic;
   const files=["hb-blog006-v3-01.bin?v=e05e143733cd","hb-blog006-v3-02.bin?v=211b3d5d41a7","hb-blog006-v3-03.bin?v=15b6d8090066","hb-blog006-v3-04.bin?v=9de57a47e81e","hb-blog006-v3-05.bin?v=c3bd82b691c4","hb-blog006-v3-06.bin?v=ad0e6f84c943","hb-blog006-v3-07.bin?v=cac84ca76960","hb-blog006-v3-08.bin?v=4d0773ff8c18","hb-blog006-v3-09.bin?v=fb84332e6fbb"];
   let mode='draft',doc='',last=null,revision=0,haveData=false,flag=false,brief='';
   function heading(){
     const top=document.createElement('div');top.className='hb6bar';return top;
   }
   function openTopic(view,available){
     revision++;mode='topic';topic.show(view);
     if(available){
       const bar=heading();
       bar.innerHTML='<button type="button" data-hb06="draft">← 返回粗稿 V3</button><span>BLOG-006　/　选题与关键词</span>';
       view.prepend(bar);bar.firstElementChild.onclick=()=>{mode='draft';open(view);window.scrollTo(0,0)};
     }
   }
   async function open(view){

     last=view;

     if(mode==='topic')return openTopic(view,true)
     const ticket=++revision,bar=heading();
     bar.innerHTML='<span role="status">正在打开 BLOG-006 双语审阅稿…</span><button type="button" data-hb06="topic">选题与关键词</button>';
     view.replaceChildren(bar);
     bar.querySelector('button').onclick=()=>openTopic(view,true);
     try{
       if(!doc){
         const key=await opened;
         if(ticket!==revision||!bar.isConnected)return;
         if(!key){topic.show(view);return}
         const blobs=await Promise.all(files.map(async name=>{
           const response=await fetch('./theme-assets/'+name,{referrerPolicy:'no-referrer'});
           if(!response.ok)throw Error('draft unavailable');
           return response.arrayBuffer()
         }));
         const bytes=new Uint8Array(await new Blob(blobs).arrayBuffer());
         const raw=await crypto.subtle.decrypt({name:'AES-GCM',iv:bytes.slice(0,12)},key,bytes.slice(12));
         if(ticket!==revision||!bar.isConnected)return;
         doc=new TextDecoder().decode(raw);haveData=true;
       }
       if(ticket!==revision||!bar.isConnected)return;
       const frame=document.createElement('iframe');
       frame.title='BLOG-006 · 粗稿 V3 中英对照';frame.id='hb6draft';frame.referrerPolicy='no-referrer';
       frame.onload=()=>{
         const article=frame.contentDocument;if(!article||!article.querySelector('#toolbar'))return;
         const b=article.querySelector('[data-topic]');b.hidden=false;article.querySelector('.brand').remove();
         b.onclick=()=>{openTopic(view,true);window.scrollTo(0,0)};
         if(!brief)brief=frame.contentWindow.hbDraftReview?.result?.()||'';
         api.refresh();
       };
       frame.srcdoc=doc;view.replaceChildren(frame);
     }catch{
       if(ticket!==revision||!bar.isConnected)return;
       bar.querySelector('span').textContent='审阅稿未加载。请用完整内部链接重试。';
       const retry=document.createElement('button');retry.type='button';retry.textContent='重试';bar.append(retry);retry.onclick=()=>open(view)
     }
   }
   addEventListener('message',e=>{
      const f=last?.querySelector('#hb6draft');
      if(!f||e.source!==f.contentWindow||e.origin!==location.origin||e.data?.type!=='hb006-v3-review')return;
      brief=f.contentWindow.hbDraftReview?.result()||'';flag=!!e.data.decision;
      api.refresh()
   });
   const sevenId='blog-007',memo='hb-sirius-review-007-draft1-20270101';
   const question=['What Can Canine Robots Do on Their Own?','Can an AI Dog Understand You?','What’s It Like to Live With a Robotic Pet?'];
   const kw=['canine robots','ai dog','robotic pet'];
   let latest=null,unsaved=false,activePage='',moduleJob;
   function read(){
      let rec=unsaved?latest:get(memo);
      return {vote:[0,1,2].includes(rec?.vote)?rec.vote:null,note:typeof rec?.note==='string'?rec.note.slice(0,3500):''}
   }
   function report(){
      const {vote,note}=read();
      return ['BLOG-007 · 网站-SEO · 方案 A · 粗稿 1',question[0],'主关键词 · '+kw[0],'审阅 · '+(vote==null?'待审':['通过，继续下一稿','修改后再审','重新梳理'][vote]),'备注 · '+(note.trim()||'无')].join('\n');
   }
   const ui={read,save(v){
      latest=v;try{localStorage.setItem(memo,JSON.stringify(v));unsaved=false}catch{unsaved=true}
      api.refresh();return !unsaved;
   },export(){api.summary()}};
   const getFile=(el,attr,url)=>new Promise((ok,fail)=>{
     const node=document.createElement(el);
     if(el==='link')node.rel='stylesheet';
     node.onload=ok;node.onerror=()=>{node.remove();fail(new Error('resource unavailable'))};
     node[attr]=url;document.head.append(node)
   });
   async function render7(view){
      const ticket=++revision;
      const hook=document.querySelector('#hb7-module').dataset;
      if(!moduleJob)moduleJob=Promise.all([
        getFile('link','href',hook.css),getFile('script','src',hook.js)
      ]);
      const mount=document.createElement('div');mount.setAttribute('role','status');mount.textContent='正在打开审稿资料…';view.replaceChildren(mount);
      try{
        await moduleJob;
        if(ticket===revision&&mount.isConnected)await window.hb7desk(view,opened,ui);
      }catch{
        moduleJob=null;if(ticket!==revision||!view.isConnected||!['blog-007','seo'].includes(document.body.dataset.review))return;
        const retry=document.createElement('button');retry.textContent='重新载入 007';retry.onclick=()=>render7(view);view.replaceChildren(retry)
      }
   }
   const priorNotes=()=>[last?.querySelector('#hb6draft')?.contentWindow?.hbDraftReview?.result?.()||brief,topic.summary()].filter(Boolean).join('\n\n');
   const pending=()=>read().vote==null?[sevenId]:[];
   window.addEventListener('storage',e=>{if(e.key===memo&&!unsaved)api.refresh()});
   return {...topic,keys:[sevenId,...topic.keys],
     show(view,page){activePage=page;return page===sevenId?render7(view):open(view)},pending,count:()=>2-pending().length,
     summary:single=>single?(activePage===sevenId?report():priorNotes()):[report(),'BLOG-006 · 3D 打印创意 · 已发布',brief].filter(Boolean).join('\n\n'),
     consume(){if(location.hash.includes('~')){mode='draft';doc='';brief='';haveData=flag=false}topic.consume()}
   };
 }
})();
