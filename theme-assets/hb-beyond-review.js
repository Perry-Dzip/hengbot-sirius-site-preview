// Concepts remain proposals until explicitly chosen. Previewing a scene is read-only.
function createCompanionReview(storeKey, pages, refresh, onExport) {
  const options = [
  {
    "title": "狐狸与甲虫",
    "mode": "field",
    "art": [
      "fox-hero",
      "beetle-hero"
    ],
    "en": [
      "Beyond Sirius.",
      "Sirius is our robot dog. Now we’re sketching other companions, from a curious fox to a six-legged beetle.",
      "Explore the concepts"
    ],
    "zh": [
      "Sirius 之后。",
      "我们从机器狗 Sirius 出发，把目光投向了更多动物。好奇的狐狸、六条腿的甲虫，都出现在了设计师的草稿里。",
      "看看新物种构想"
    ]
  },
  {
    "title": "设计手稿",
    "mode": "studio",
    "art": [
      "sketch"
    ],
    "en": [
      "Back to the sketchbook.",
      "A dog’s stride shaped Sirius. See how a different set of legs, a longer tail or a suit of armor could shape our next robot.",
      "See the sketches"
    ],
    "zh": [
      "翻到草稿的下一页。",
      "狗狗的步态启发了 Sirius。换一双腿、一条长尾巴，或是添一身甲壳，下一个机器人会长成什么样？",
      "翻看设计手稿"
    ]
  },
  {
    "title": "窗边的猫",
    "mode": "home",
    "art": [
      "cat-scene"
    ],
    "en": [
      "A quieter kind of company.",
      "A robot dog might come running. A cat might just sit beside you. We’re sketching both kinds of company.",
      "Meet the other ideas"
    ],
    "zh": [
      "安静陪着你。",
      "机器狗可能会小跑着来迎接你。一只猫，也许只想坐在你身边。我们把这两种陪伴都画了下来。",
      "认识更多新伙伴"
    ]
  },
  {
    "title": "甲壳与步态",
    "mode": "tide",
    "art": [
      "hermit-crab-hero",
      "turtle-hero"
    ],
    "en": [
      "There’s more than one way to walk.",
      "A crab steps sideways. A turtle takes its time. We’re studying both as we sketch the robots that might follow Sirius.",
      "Explore the designs"
    ],
    "zh": [
      "走路，也有很多种。",
      "螃蟹横着走，乌龟慢慢踱步。Sirius 之后，我们开始研究这些步态，试着把它们画进新机器人的设计里。",
      "探索设计构想"
    ]
  },
  {
    "title": "书桌上的小伙伴",
    "mode": "desk",
    "art": [
      "mouse-scene",
      "mouse-hero"
    ],
    "en": [
      "Small enough for a desk.",
      "Sirius has room to roam. For our next companion, we’re exploring a smaller world between a pencil and a coffee cup.",
      "Visit the sketchbook"
    ],
    "zh": [
      "小到能住在书桌上。",
      "Sirius 在屋子里跑动。下一位伙伴的世界，也许只有铅笔到咖啡杯之间那么大。",
      "看看我们的草图"
    ]
  },
  {
    "title": "史前访客",
    "mode": "fossil",
    "art": [
      "tyrannosaurus-hero",
      "tyrannosaurus-scene"
    ],
    "en": [
      "A dinosaur in the living room.",
      "From a robot dog to a tabletop T. rex, our designers are exploring how even a prehistoric animal could feel at home.",
      "Browse the concepts"
    ],
    "zh": [
      "客厅里来了一只恐龙。",
      "从机器狗到桌面上的迷你霸王龙，我们在草图里试着让史前动物也融入日常生活。",
      "浏览新物种概念"
    ]
  }
];
  const approved = options.findIndex(item => item.mode === 'fossil');
  const original = options[approved];
  options[approved] = {...original, en:["Beyond Sirius.","We’re exploring new robot companions, from beetles to a T. rex.","See the sketches"], zh:["Sirius 之后。","从甲虫到霸王龙，我们正在探索更多形态的机器伙伴。","看看设计手稿"]};
  const key = 'companions', storage = storeKey + '.companions.20261230';
  const code = i => String(i + 1).padStart(2, '0');
  const src = name => './theme-assets/hb-' + (name === 'sketch' ? 'sketch-species-dark-1223' : 'research-species-' + name) + '.webp';
  function read() {
    let v;
    try { v = JSON.parse(localStorage.getItem(storage)) } catch { return null }
    return {
      index: Number.isInteger(v?.index) && options[v.index] ? v.index : -1,
      note: typeof v?.note === 'string' ? v.note : ''
    };
  }
  let vote = read() || {index:-1, note:''}, dirty = false;
  let current = approved, lang = 'en', device = matchMedia('(max-width:640px)').matches ? 'mobile' : 'desktop';
  function save(change) {
    vote = {...(!dirty && read() || vote), ...change};
    try {localStorage.setItem(storage, JSON.stringify(vote)); dirty=false} catch {dirty=true}
    document.querySelector('#saved').textContent = dirty ? '请复制清单保存' : '已保存在本机';
    if ('index' in change) {refresh();updateStatus()}
  }
  window.addEventListener('storage', e => {
    if (dirty || (e.key !== storage && e.key !== null)) return;
    vote = read() || vote;
    const note = document.querySelector('#companion-note');
    if (note && document.activeElement !== note) note.value = vote.note;
    refresh();updateStatus();
  });
  function summary() {
    const selected = options[vote.index];
    const live = options[approved];
    return ['首页新物种 · 已定稿 '+code(approved)+' '+live.title, ...live.en, ...live.zh,
      ...(selected && vote.index!==approved ? ['本机改选 · '+code(vote.index)+' '+selected.title,...selected.en,...selected.zh] : []),vote.note.trim()].filter(Boolean).join('\n');
  }
  function art(item) {
    return '<div class="beyond-art" aria-hidden="true">'+item.art.map((img,j)=>
      '<img class="beyond-'+(j?'detail':'main')+'" alt="" src="'+src(img)+'" decoding="async">').join('')+'</div>';
  }
  function picture(item) {
    const [head,copy,action] = item[lang];
    return '<div class="hb-beyond"><div class="beyond-scene" data-look="'+item.mode+'">'+art(item)+
      '<div class="beyond-copy" lang="'+(lang==='zh'?'zh-CN':'en')+'"><h2>'+head+'</h2><p>'+copy+
      '</p><a class="beyond-action" target="_blank" rel="noopener" href="'+pages+'new-companions.html">'+
      action+'<span aria-hidden="true">↗</span></a></div></div></div>';
  }
  function updateStatus() {
    const root=document.querySelector('.hb-concepts');
    if(!root)return;
    const changed=vote.index>=0&&vote.index!==approved;
    root.querySelector('[data-b-status]').textContent='首页已采用 06'+(changed?' · 本机改选 '+code(vote.index):'');
    const voteBtn=root.querySelector('[data-b-vote]');
    voteBtn.disabled=current===approved&&!changed;
    voteBtn.textContent=current===approved?(changed?'恢复定稿':'已定稿'):vote.index===current?'取消改选':'本机改选 '+code(current);
    root.querySelectorAll('[data-b-show]').forEach(b=>{
      const n=Number(b.dataset.bShow);
      b.setAttribute('aria-pressed',String(n===current));
      b.querySelector('i').hidden=n!==(changed?vote.index:approved);
    });
  }
  function paint(root) {
    const item=options[current];
    root.dataset.device=device;
    root.querySelectorAll('[data-b-device]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.bDevice===device)));
    root.querySelectorAll('[data-b-lang]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.bLang===lang)));
    root.querySelectorAll('.bc-live').forEach(el=>el.innerHTML=picture(item));
    root.querySelectorAll('[data-b-name]').forEach(el=>el.textContent=code(current)+' · '+item.title+(current===approved?' · 首页已采用':''));
    root.querySelector('.bc-lines').innerHTML=['en','zh'].map(k=>'<div lang="'+(k==='en'?'en':'zh-CN')+'"><strong>'+item[k][0]+'</strong><p>'+item[k][1]+'</p><small>'+item[k][2]+' ↗</small></div>').join('');
    const draft=root.querySelector('.bc-original');
    draft.hidden=current!==approved;
    draft.open=false;
    updateStatus();
  }
  const controls='<div class="bc-controls"><div role="group" aria-label="画面比例"><button data-b-device="desktop">桌面</button><button data-b-device="mobile">手机</button></div><div role="group" aria-label="图上语言"><button data-b-lang="en">EN</button><button data-b-lang="zh">中文</button></div></div>';
  const steps='<div class="bc-steps"><button data-b-step="-1" aria-label="上一套">←</button><button data-b-step="1" aria-label="下一套">→</button></div>';
  let observer;
  function dispose(){observer?.disconnect();observer=null}
  function mount(view) {
    dispose();
    view.innerHTML='<section class="hb-concepts"><div class="row bc-row"><h1>新物种探索<span data-b-status role="status"></span></h1><button data-b-export>本轮清单</button></div>'+
      '<div class="bc-strip" role="group" aria-label="预览六套图文">'+options.map((item,i)=>
      '<button data-b-show="'+i+'"><span class="bc-mini" data-look="'+item.mode+'">'+art(item)+'</span><b>'+code(i)+' '+item.title+'</b><i hidden>✓</i></button>').join('')+'</div>'+
      '<div class="row bc-row bc-tools"><div class="bc-label" data-b-name></div>'+controls+'<button data-b-open>放大预览</button></div>'+
      '<div class="bc-film"><div class="bc-live"></div></div>'+
      '<div class="row bc-row bc-actions">'+steps+'<a target="_blank" rel="noopener" href="'+pages+'index.html#co-create">查看首页过渡 ↗</a><button class="primary" data-b-vote></button></div>'+
      '<div class="bc-lines"></div><details class="bc-original"><summary>查看 06 原文案</summary><p lang="en">'+original.en.join(" ") +'</p><p>'+original.zh.join(" ")+'</p></details><label class="bc-note" for="companion-note">修改备注</label><textarea id="companion-note" rows="2" placeholder="记录想调整的画面、标题或说明"></textarea>'+
      '<dialog class="bc-dialog" aria-label="新物种大图预览"><div class="row bc-row"><strong data-b-name></strong>'+controls+'<button data-close>关闭</button></div><div class="bc-film"><div class="bc-live"></div></div>'+steps+'</dialog></section>';
    const root=view.firstElementChild, note=root.querySelector('textarea'),modal=root.querySelector('dialog');
    observer=new ResizeObserver(entries=>{
      for (const entry of entries){
        const w=entry.contentRect.width;
        if(!w) continue;
        entry.target.style.setProperty('--bc-width',w<860?'1100px':'100%');
        entry.target.style.setProperty('--bc-scale',Math.min(1,w<860?w/1100:1));
      }
    });
    root.querySelectorAll('.bc-film').forEach(el=>observer.observe(el));
    note.value=vote.note;
    note.oninput=()=>save({note:note.value});
    const next=step=>{current=(current+step+options.length)%options.length;paint(root)};
    modal.onkeydown=e=>{if(e.key==='ArrowLeft'||e.key==='ArrowRight'){e.preventDefault();next(e.key==='ArrowLeft'?-1:1)}};
    root.onclick=e=>{
      const btn=e.target.closest('button');if(!btn)return;
      const d=btn.dataset;
      if('bOpen' in d){modal.showModal();return}
      if('bExport' in d){onExport();return}
      if('bVote' in d){save({index:vote.index===current?approved:current});return}
      if('bStep' in d){next(+d.bStep);return}
      if('bShow' in d)current=+d.bShow;
      else if(d.bLang)lang=d.bLang;
      else if(d.bDevice)device=d.bDevice;
      else return;
      paint(root);
    };
    paint(root);
  }
  return {key,mount,dispose,summary,count:()=>Number(vote.index>=0),tab:()=>({key,title:'新物种'+(vote.index>=0?'<i>✓</i>':'')})};
}
