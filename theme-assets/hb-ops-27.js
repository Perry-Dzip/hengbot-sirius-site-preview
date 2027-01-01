(function promoModule(){
'use strict';
const current=document.currentScript;
const root=new URL('.',current.src||location.href), offline=window.OPS_LOCAL;
const gate='hb.ops.r1', prefix=gate+'.choice', routes=['ops-duo','ops-year'];
const entry=/^#(ops-(?:duo|year))~([a-zA-Z0-9_-]{43})$/.exec(location.hash);
let key=entry?.[2], doc=offline?.data, pending, tick=0, memo, cacheOk=true;
if(entry){try{sessionStorage.setItem(gate,key)}catch{} history.replaceState(null,'','#'+entry[1])}
else if(!offline)try{key=sessionStorage.getItem(gate)}catch{}
window.addEventListener('hashchange',()=>{if(/^#ops-(duo|year)~/.test(location.hash))location.reload()});
const active=!!(key||offline||/^#ops(?:-|$)/.test(location.hash));
const read=()=>{let saved={};try{saved=JSON.parse(localStorage.getItem(prefix))||{}}catch{cacheOk=false}
  if(!cacheOk&&memo)return memo;
  return {pair:['A','B','C'].includes(saved.pair)?saved.pair:'',year:['D','E','F'].includes(saved.year)?saved.year:'',note:typeof saved.note==='string'?saved.note.slice(0,650):''};
};
const set=fields=>{memo={...read(),...fields};try{localStorage.setItem(prefix,JSON.stringify(memo))}catch{cacheOk=false}};
const cur=read(); const preview={pair:cur.pair||'B',year:cur.year||'D'};
const load=async()=>{
 if(doc)return doc;
 if(!key)throw Error('link');
 if(!pending)pending=(async()=>{
  const raw=Uint8Array.from(atob(key.replace(/-/g,'+').replace(/_/g,'/')+'='),a=>a.charCodeAt(0));
  const k=await crypto.subtle.importKey('raw',raw,'AES-GCM',false,['decrypt']);
  const res=await fetch(new URL('hb-ops-27.bin?v=b1bb353b800e',root),{credentials:'omit',referrerPolicy:'no-referrer'});
  if(!res.ok)throw Error('missing');
  const b=new Uint8Array(await res.arrayBuffer());
  const content=await crypto.subtle.decrypt({name:'AES-GCM',iv:b.slice(0,12)},k,b.slice(12));
  doc=JSON.parse(new TextDecoder().decode(content));return doc;
 })();
 return pending;
};
const image=offline?.image||new URL('hb-kit-compare-sirius.webp',root).href;
const reviews=()=>active?routes.map((r,i)=>({key:r,label:i?'全年活动节奏':'情人节组合',channel:'2027 活动初选',done:!!(doc&&read()[i?'year':'pair']),art:i?'file':'box'})):[];
function summary(){
 if(!doc)return '内部活动初选 · 请从运营会话进入';
 const m=read();
 const get=(opts,id)=>{let a=opts.find(x=>x.key===id);return a?`${id} · ${a.name}（${a.headline}）`:'待选'};
 return ['2027 年活动初选 · 仅供细化，未批准执行','情人节　'+get(doc.duoChoices,m.pair),'后续节奏　'+get(doc.yearChoices,m.year),m.note?'备注　'+m.note.trim():''].filter(Boolean).join('\n');
}
const money=x=>'$'+x.toLocaleString('en-US');
const pick=(kind,id)=>doc[kind==='pair'?'duoChoices':'yearChoices'].find(x=>x.key===id);
function exit(){tick++}
async function mount(view,route,update,exporter){
 const id=++tick, pair=route!=='ops-year',kind=pair?'pair':'year';
 view.innerHTML='<section class="opx opx-wait"><h2>运营活动初选</h2><p>正在打开内部审阅…</p></section>';
 try{await load()}catch{
  pending=null;if(id!==tick)return;
  view.innerHTML='<section class="opx opx-wait"><h2>内部审阅</h2><p>请使用「运营」会话里的完整链接，或打开私人离线版。</p>'+(key?'<button type="button">重新载入</button>':'')+'</section>';
  const b=view.querySelector('button');if(b)b.onclick=()=>mount(view,route,update,exporter);return
 }
 if(id!==tick)return;
 const d=doc,opts=pair?d.duoChoices:d.yearChoices;
 const art=`<div class="op-art" aria-hidden="true"><img src="${image}" alt=""><img src="${image}" alt=""><svg viewBox="0 0 36 34" fill="currentColor"><path d="M18 32 4 18C-6 8 8-5 18 6 28-5 42 8 32 18Z"/></svg></div>`;
 const banner=`<div class="op-banner"><div><span>${pair?d.duoMeta:'2027　/　美西日历　·　18 个节点'}</span><h1>${pair?d.duoTitle:d.yearTitle}</h1><p>${pair?d.duoSub:'先定春促方向，再看年中、夏促、黑五和圣诞怎么接。'}</p></div>${pair?art:`<div class="op-seasons" aria-hidden="true">${['03','06','07','11'].map((v,i)=>`<div><b>${v}</b>${['春促','年中','夏促','黑五'][i]}</div>`).join('')}</div>`}</div>`;
 const cards=opts.map(x=>`<button type="button" data-plan="${x.key}" aria-pressed="false"><span class="op-row"><span><b>${x.key}</b>${x.name}</span><small>${x.tag}</small></span><strong>${x.headline}</strong><span class="op-why">${x.why}</span></button>`).join('');
 const tabs=`<div class="op-tabs"><div>${routes.map((r,i)=>`<a href="#${r}" ${i===+!pair?'aria-current="page"':''}>${i?'全年节奏':'情人节方案'}</a>`).join('')}</div><span>${d.date}　内部初选</span></div>`;
 const rule=(a,b)=>`<div class="op-rule"><b>${a}</b><span>${b}</span></div>`;
 const table=`<div class="op-line"><h2>两台一单，实际付多少</h2><span>美元 · 商品小计，未含税</span></div>
 <table class="op-price"><thead><tr><th>两台组合</th><th>预售小计</th>${opts.map(x=>`<th data-col="${x.key}">${x.key}　${x.off?'−'+money(x.off):'赠品'}</th>`).join('')}</tr></thead>
 <tbody>${d.kits.map(([name,x,y])=>`<tr><th scope="row">${name}</th><td>${money(x+y)}</td>${opts.map(o=>`<td data-col="${o.key}" data-label="${o.key}">${money(x+y-o.off)}</td>`).join('')}</tr>`).join('')}</tbody></table>
 <p class="op-small">${d.delivery}</p>`;
 const timeline=`<div class="op-line"><h2>年度活动日历</h2><span>下列日期沿用飞书预排，按美西时间</span></div><div class="op-filters">${['全年','Q1','Q2','Q3','Q4'].map((q,i)=>`<button type="button" data-quarter="${q}" aria-pressed="${!i}">${q}</button>`).join('')}</div>
 <div class="op-year">${[1,2,3,4].map((n,i)=>`<section data-q="Q${n}"><h3>Q${n}　${['预售与首批交付','复盘与年中促销','暑期创作','黑五与礼赠'][i]}</h3>${d.rows.filter(r=>r[0]==='Q'+n).map(([q,t,title,val])=>`<div class="op-event ${Array.isArray(val)||val==='@duo'?'op-key':''}"><time>${t}</time><b>${title}</b><span ${Array.isArray(val)?'data-vary="'+d.rows.findIndex(r=>r[2]===title)+'"':''}>${val==='@duo'?'<a href="#ops-duo" data-duo></a>':Array.isArray(val)?'':val}</span></div>`).join('')}</section>`).join('')}</div>`;
 const extras=pair?`<div class="op-line"><h2>活动前后怎么排</h2><span>内部准备按北京时间，销售窗口按美西时间</span></div><div class="op-steps">${d.pairSteps.map(([a,b,c])=>`<div><time>${a}</time><h3>${b}</h3><p>${c}</p></div>`).join('')}</div><p class="op-tip">${d.risk}</p>
 <details><summary>查看用码、配送和退单规则</summary>${d.rules.map(r=>rule(...r)).join('')}${rule('上线前','核对 1 台、混搭 2 台、3 台和旧码互斥。单退一台后不满足条件，先确定退款分摊与赠品退回条款，再公示。')}</details>`:`<p class="op-tip">${d.threshold}</p>${timeline}<p class="op-tip">${d.supply}</p>`;
 view.innerHTML=`<section class="opx ${pair?'is-pair':'is-year'}">${tabs}${banner}
 <p class="op-lead">${pair?d.duoLead:d.yearLead}</p>
 <div class="op-line op-choice"><h2>${pair?'任意两台 · 每单一次':'后续活动怎么做'}</h2><span>点卡片预览，确认选择后加入清单</span></div>
 <div class="op-options">${cards}</div>
 ${pair?table:''}
 <div class="op-note" aria-live="polite"></div>
 <div class="op-pickbar"><div><button type="button" class="op-save"></button><button type="button" class="op-clear">撤销选择</button><span class="op-saved" role="status"></span></div><a href="${pair?'#ops-year':'#ops-duo'}">${pair?'看全年节奏 →':'← 返回情人节'}</a></div>
 ${extras}
 <div class="op-foot"><label>给运营的备注 <span>两页共用，仅保存在当前浏览器</span><textarea maxlength="650" placeholder="写下想调整的金额、搭配或时间。"></textarea></label><button type="button" class="op-export">查看选稿清单</button></div>
 <div class="op-sources">核对依据　${d.sources.map(([a,b])=>`<a href="${b}" target="_blank" rel="noopener noreferrer">${a} ↗</a>`).join('')}</div>
 <p class="op-small">以上为内部测算。价格按 1 月 1 日官网预售价计算，后续按当期售价复核。此处选择不会修改飞书、创建折扣或对外发布。</p></section>`;
 const q=s=>view.querySelector(s),all=s=>[...view.querySelectorAll(s)];
 function refresh(){
  const v=preview[kind],choice=pick(kind,v),selected=read()[kind];
  all('[data-plan]').forEach(x=>{x.setAttribute('aria-pressed',String(x.dataset.plan===v));x.classList.toggle('op-chosen',x.dataset.plan===selected)});
  all('[data-col]').forEach(x=>x.classList.toggle('op-current',x.dataset.col===v));
  q('.op-note').innerHTML=`<b>${v}　${pair?(choice.off?'每 10 单共让利 '+money(choice.off*10):'每 10 单需预留 10 个底座'):'春促示例'}</b><span>${choice.detail}</span>`;
  q('.op-save').textContent=selected===v?`已选 ${v}`:`${selected?'改选':'选择'} ${v} 方案`;q('.op-save').disabled=selected===v;
  q('.op-clear').hidden=!selected;
  q('.op-saved').textContent=!cacheOk?'浏览器未能保存，请复制清单':selected?`已选 ${selected} · 仅供细化`:'尚未选择';
  if(!pair){
    all('[data-vary]').forEach(e=>e.textContent=d.rows[+e.dataset.vary][3][opts.indexOf(choice)]);
    const dup=read().pair;q('[data-duo]').textContent=dup?`已选 ${dup} · ${pick('pair',dup).headline}。查看三种搭配 →`:'双机同单优惠待选，查看 A / B / C →';
  }
  update();
 }
 all('[data-plan]').forEach(e=>e.onclick=()=>{preview[kind]=e.dataset.plan;refresh()});
 all('[data-quarter]').forEach(e=>e.onclick=()=>{all('[data-quarter]').forEach(b=>b.setAttribute('aria-pressed',String(b===e)));all('[data-q]').forEach(s=>s.hidden=e.dataset.quarter!=='全年'&&e.dataset.quarter!==s.dataset.q)});
 q('.op-save').onclick=()=>{set({[kind]:preview[kind]});refresh()};
 q('.op-clear').onclick=()=>{set({[kind]:''});refresh()};
 q('textarea').value=read().note;q('textarea').oninput=e=>set({note:e.target.value});
 q('.op-export').onclick=()=>exporter();
 refresh();
}
window.HBOps={active,mount,reviews,summary,exit,routes};
})();
