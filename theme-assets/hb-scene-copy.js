// Each choice contains a tone, English title and line, then their Chinese counterparts.
const sceneCaptionBook = [
  {key:"copy-pet", id:"P01F", lines:[
    ["极简短句","One ball.","Two very good dogs.","一颗球。","两只好狗狗。"],
    ["Sirius 自述","My turn!","The beagle and I said it at the same time.","轮到我了！","我和小比格异口同声。"],
    ["轻松幽默","Still waiting.","You’ve faked that throw twice already.","还等着呢。","你都假装扔出去两回了。"],
    ["找不同","Spot the difference.","Only one of us needs a charger.","找找不同。","我俩只有一个要充电。"],
    ["故事镜头","Any second now.","Eight paws on the porch. All eyes on the ball.","就等你松手。","八只爪子撑在木廊上，目光全落在球上。"]
  ]},
  {key:"copy-print", id:"D01J", lines:[
    ["创作故事","Part dog. Part dragon.","It started with a spool of red filament.","一半是狗，一半是龙。","故事从一卷红色打印线材开始。"],
    ["Sirius 自述","My little double.","Same ears. Same tail. Still waiting on the scales.","我的迷你分身。","耳朵一样，尾巴一样。龙鳞还得再等等。"],
    ["轻松幽默","You printed a puppy.","Now I have to teach it to sit.","你打印了一只小狗。","这下我得教它坐下了。"],
    ["创作邀请","Your turn to design.","What would you 3D print for Sirius to wear?","轮到你设计了。","你想用 3D 打印机给 Sirius 做件什么新衣？"],
    ["桌游场景","Every castle needs a dragon.","Sirius got the part. The little one’s the understudy.","城堡总得有条龙。","Sirius 演主角，小的那只当替补。"]
  ]},
  {key:"copy-arena", id:"A01F", lines:[
    ["故事镜头","There you are.","A flash of orange under the red bridge.","找到你了。","红桥下，露出了一点橙色。"],
    ["极简短句","Paws vs. wheels.","Best two out of three?","四爪对车轮。","三局两胜，怎么样？"],
    ["Sirius 自述","Just one peek.","I know we said no looking back.","就看一眼。","我知道，说好了不许回头。"],
    ["赛场对峙","Your move.","Sirius stands still. The rover inches forward.","该你了。","Sirius 一动不动，小车往前挪了挪。"],
    ["轻松幽默","Nice hiding spot.","Next time, tuck in the orange bit.","藏得不错。","下次记得把橙色那截也藏好。"]
  ]}
];

// Keep caption choices independent of photo ballots, including the final shortlist.
function createSceneCaptions(finalGroups, storeKey, pages, adopted) {
  const escape = sceneReview.escapeText;
  const letter = i => 'ABCDE'[i];
  const scenes = sceneCaptionBook.map((g, index) => {
    const group = finalGroups.find(row => row.items.some(item => item.id === g.id));
    if (!group) return null;
    const photo = group.items.find(item => item.id === g.id);
    return {...g, photo, title:group.title, order:index+1, storage:storeKey+'.captions.20261230.'+g.id};
  });
  if (scenes.some(x => !x)) return null;
  const keys = scenes.map(g => g.key);
  let current = keys[0], mobile = matchMedia('(max-width:720px)').matches, chinese = false;

  function read(g) {
    if (g.unsaved) return g.vote;
    let value;
    try { value = JSON.parse(localStorage.getItem(g.storage)); }
    catch { return g.vote || {index:adopted[g.id],note:''}; }
    return {
      index:Number.isInteger(value?.index) && g.lines[value.index] ? value.index : adopted[g.id],
      note:typeof value?.note==='string' ? value.note : ''
    };
  }
  for (const g of scenes) {
    g.vote = read(g);
    g.preview = adopted[g.id];
  }
  const count = () => scenes.filter(g => g.vote.index >= 0).length;
  const tab = () => ({key:current, title:'场景文案'+(count()===scenes.length?'<i>✓</i>':'')});
  function summaryText() {
    return '首页场景文案\n\n' + scenes.map(g => {
      const {index,note} = g.vote;
      const line = g.lines[index];
      const heading = '图 '+g.order+' · '+g.title+' · '+g.id+' '+g.photo.title+' · ';
      return [heading+(line?letter(index)+' '+line[0]:'无本机改选'), ...(line?line.slice(1):[]), note.trim()].filter(Boolean).join('\n');
    }).join('\n\n');
  }
  function update(g, patch) {
    g.vote = {...read(g), ...patch};
    try { localStorage.setItem(g.storage, JSON.stringify(g.vote)); g.unsaved=false; }
    catch { g.unsaved=true; }
    $('#saved').textContent = g.unsaved ? '请复制清单保存' : '已保存在本机';
    if ('index' in patch) tabs();
    paintVote();
  }
  window.addEventListener('storage', e => {
    const changed=scenes.filter(g=>!g.unsaved && (e.key===g.storage || e.key===null));
    if (!changed.length) return;
    for (const g of changed) {
      g.vote = read(g);
      const note = document.querySelector('[data-caption-view="'+g.key+'"] textarea');
      if (note && document.activeElement !== note) note.value=g.vote.note;
    }
    tabs();
    paintVote();
  });

  const icon = path => '<svg viewBox="0 0 24 24" width="17" height="17" stroke="currentColor" stroke-width="1.7" fill="none" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+path+'</svg>';
  const screen = icon('<rect x="2" y="4" width="20" height="13" rx="2"/><path d="M12 17v4m-4 0h8"/>');
  const phone = icon('<rect x="6" y="2" width="12" height="20" rx="2.5"/><path d="M11 18.5h2"/>');
  const expand = icon('<path d="M9 4H4v5m11-5h5v5M4 15v5h5m11-5v5h-5"/>');
  const check = icon('<path d="m4.5 12 5 5 10-10"/>');
  const modes = () => `<div class="sc-modes">
    <div role="group" aria-label="画面比例">
      <button data-frame="desktop">${screen}桌面</button><button data-frame="mobile">${phone}手机</button>
    </div>
    <div role="group" aria-label="图上语言">
      <button data-language="en">EN</button><button data-language="zh">中文</button>
    </div>
  </div>`;
  const picks = g => g.lines.map(([tone],i)=>`<button data-try="${i}" aria-label="预览 ${letter(i)} · ${tone}">${letter(i)}</button>`).join('');
  const poster = g => `<span class="sc-poster"><img alt="${escape(g.photo.alt)}">
    <span class="sc-overlay"><strong></strong><span></span></span>
  </span>`;
  const list = g => g.lines.map(([tone,h,d,zh,zd],i)=>`<button data-try="${i}" class="sc-line">
    <span class="sc-line-top"><b>${letter(i)}</b> ${tone}${i===adopted[g.id]?'<small>首页采用</small>':''}<i hidden>${check}已选</i></span>
    <strong lang="en">${escape(h)}</strong>
    <span lang="en">${escape(d)}</span>
    <span class="sc-zh"><b>${escape(zh)}</b> ${escape(zd)}</span>
  </button>`).join('');

  function paintVote() {
    const root = $('[data-caption-view]');
    if (!root) return;
    const g = scenes.find(s=>s.key===root.dataset.captionView);
    const picked = g.vote.index, same = picked===g.preview;
    root.querySelector('[data-sc-progress]').textContent='已定稿 · '+letter(adopted[g.id]);
    for (const s of scenes) {
      const el=root.querySelector('[data-scene="'+s.key+'"]');
      el.querySelector('i').hidden = s.vote.index<0;
      el.querySelector('small').textContent = s.id;
      el.querySelector('i').setAttribute('aria-label',s.vote.index<0?'无本机改选':'已选 '+letter(s.vote.index));
    }
    for (const btn of root.querySelectorAll('[data-try]')) {
      const i=Number(btn.dataset.try);
      btn.setAttribute('aria-pressed', String(i===g.preview));
      const badge=btn.querySelector('i');
      if (badge) badge.hidden = i!==picked;
    }
    root.querySelector('[data-sc-status]').textContent='首页采用 '+letter(adopted[g.id])+(picked!==adopted[g.id]?' · 本机改选 '+letter(picked):' · '+g.lines[picked][0]);
    const button=root.querySelector('[data-sc-vote]');
    button.textContent=same?(picked===adopted[g.id]?'已定稿':'恢复首页稿'):g.preview===adopted[g.id]?'恢复首页稿':'本机改选 '+letter(g.preview);
    button.disabled=same&&picked===adopted[g.id];
    root.querySelector('[data-sc-vote]').setAttribute('aria-pressed',String(same));
    root.querySelector('[data-sc-warn]').textContent=g.unsaved?'浏览器无法保存，请复制本轮清单。':'';
  }
  function preview(root,g) {
    const [tone,h,d,zh,zd]=g.lines[g.preview];
    for (const frame of root.querySelectorAll('.sc-poster')) {
      frame.classList.toggle('sc-phone',mobile);
      const img=frame.querySelector('img');
      const src='./theme-assets/'+(mobile?g.photo.mobile:g.photo.desktop);
      if (img.getAttribute('src')!==src) img.setAttribute('src',src);
      img.style.objectPosition=mobile?g.photo.objectPosition:'50% 50%';
      frame.querySelector('.sc-overlay').lang=chinese?'zh-CN':'en';
      frame.querySelector('strong').textContent=chinese?zh:h;
      frame.querySelector('.sc-overlay span').textContent=chinese?zd:d;
    }
    for (const button of root.querySelectorAll('[data-language]'))
      button.setAttribute('aria-pressed',String(button.dataset.language===(chinese?'zh':'en')));
    for (const button of root.querySelectorAll('[data-frame]'))
      button.setAttribute('aria-pressed',String(button.dataset.frame===(mobile?'mobile':'desktop')));
    root.querySelector('[data-sc-current]').textContent=letter(g.preview)+' · '+tone;
    paintVote();
  }

  function mount(view, key) {
    current = key;
    const g=scenes.find(s=>s.key===key), next=scenes[g.order];
    view.innerHTML=`<section class="sc-review" data-caption-view="${g.key}">
      <div class="row sc-heading">
        <h1>首页场景文案<span data-sc-progress></span></h1>
        <button data-sc-list>文案清单</button>
      </div>
      <div class="sc-scenes" role="group" aria-label="首页场景">
        ${scenes.map(s=>`<button data-scene="${s.key}" aria-current="${s===g?'page':'false'}">
          <img src="./theme-assets/${s.photo.thumbnail}" alt="">
          <span><b>${s.title}</b><small></small></span><i hidden>${check}</i>
        </button>`).join('')}
      </div>
      <div class="sc-layout">
        <div class="sc-main">
          <div class="sc-stage">
            <div class="sc-tools">${modes()}<a target="_blank" rel="noopener" href="${pages}index.html#home-scene-${g.order}">查看首页 ↗</a></div>
            <button class="sc-open" aria-label="放大查看图文">${poster(g)}<span class="sc-expand">${expand}</span></button>
          </div>
          <div class="sc-editor">
            <div class="sc-actions">
              <span data-sc-status aria-live="polite"></span>
              <button data-sc-vote class="primary"></button><button data-sc-next>${next?'下一张 →':'查看清单'}</button>
            </div>
            <label for="sc-note">本图备注（选填）</label>
            <textarea id="sc-note" rows="2" maxlength="1500" placeholder="想保留哪一句，或希望怎么改？"></textarea>
            <small data-sc-warn role="status"></small>
          </div>
        </div>
        <div class="sc-options">
          <div class="row sc-hint"><h2>五版文案</h2><span>可试读其他版本，改选只记在本机</span></div>
          <div class="sc-compact"><div class="sc-picks" role="group" aria-label="切换文案">${picks(g)}</div><button data-sc-all>五版同看</button></div>
          <div class="sc-lines">${list(g)}</div>
        </div>
      </div>
      <dialog class="sc-large" aria-label="放大查看图文">
        <div class="sc-tools">${modes()}<button data-close>关闭</button></div>
        ${poster(g)}
        <div class="row sc-light-controls"><div class="sc-picks" role="group" aria-label="切换文案">${picks(g)}</div><span data-sc-current></span></div>
      </dialog>
      <dialog class="sc-all" aria-label="五版文案对照">
        <div class="row sc-tools"><h2>${g.title} · 五版文案</h2><button data-close>关闭</button></div>
        <div class="sc-lines">${list(g)}</div>
      </dialog>
    </section>`;
    const root=view.firstElementChild;
    const note=root.querySelector('textarea');
    note.value=g.vote.note;
    note.oninput=()=>update(g,{note:note.value});
    root.onclick=event=>{
      const btn=event.target.closest('button');
      if (!btn) return;
      const d=btn.dataset;
      if (d.scene) { show(d.scene); return; }
      if ('scList' in d || ('scNext' in d && !next)) { summary(true); return; }
      if ('scNext' in d) { show(next.key); return; }
      if ('scVote' in d) { if(g.vote.index===g.preview)g.preview=adopted[g.id]; update(g,{index:g.preview}); preview(root,g); return; }
      if ('scAll' in d) { root.querySelector('.sc-all').showModal(); return; }
      if (btn.classList.contains('sc-open')) { root.querySelector('.sc-large').showModal(); return; }
      if ('try' in d) {
        g.preview=Number(d.try);
        btn.closest('.sc-all')?.close();
      } else if (d.language) chinese=d.language==='zh';
      else if (d.frame) mobile=d.frame==='mobile';
      else return;
      preview(root,g);
    };
    preview(root,g);
  }
  return {keys, scenes, tab, count, show:mount, summary:summaryText};
}
