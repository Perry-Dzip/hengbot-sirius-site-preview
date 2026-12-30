// Photos share the workbench ballot. Browsing, changing aspect and zooming never cast a vote.
const sceneReview = (() => {
  let mode = matchMedia('(max-width: 720px)').matches ? 'mobile' : 'desktop';
  const icon = path => `<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round">${path}</svg>`;
  const desktop = icon('<rect x="2.5" y="4" width="19" height="13" rx="2"/><path d="M12 17v3m-4 0h8"/>');
  const phone = icon('<rect x="6" y="2" width="12" height="20" rx="2.5"/><path d="M11 19h2"/>');
  const expand = icon('<path d="M9 4H4v5M4 4l6 6m5 10h5v-5m0 5-6-6M4 15v5h5m-5 0 6-6m5-10h5v5m0-5-6 6"/>');
  const pair = () => `<div class="scene-modes" role="group" aria-label="画面比例">
    <button data-display="desktop" aria-pressed="${mode==='desktop'}">${desktop}桌面</button>
    <button data-display="mobile" aria-pressed="${mode==='mobile'}">${phone}手机</button></div>`;
  const escapeText = value => String(value).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
  function photo(x, m) {
    const pos = m === 'mobile' ? x.objectPosition : '50% 50%';
    return `<img src="./theme-assets/${x[m]}" alt="${m==='thumbnail'?'':escapeText(x.alt)}" style="object-position:${pos}">`;
  }
  function frame(x, j) {
    return `<button class="scene-frame" data-open="${j}" data-format="${mode}" aria-label="放大 ${x.id} ${escapeText(x.title)}">
      ${photo(x, mode)}<span>${expand}</span></button>`;
  }
  const caption = x => `<span class="no">${x.id}</span>${escapeText(x.title)}`;
  function toggleMode(root, refresh) {
    root.querySelector('.scene-modes').onclick = e => {
      const value = e.target.closest('[data-display]')?.dataset.display;
      if (!value || value === mode) return;
      mode = value;
      // The retouch view keeps its toolbar while replacing just the two images.
      for (const button of root.querySelectorAll('.scene-modes [data-display]')) {
        button.setAttribute('aria-pressed', String(button.dataset.display === mode));
      }
      refresh();
      root.querySelector('[data-display="'+mode+'"]').focus({preventScroll:true});
    };
  }
  function zoom(group, start) {
    const dialog = $('#scene-zoom');
    let index = start;
    function update() {
      const x = group.items[index];
      dialog.innerHTML = `<div class="scene-zoom-bar"><h2>${caption(x)}</h2>
        <div class="tools"><button data-back aria-label="上一张">←</button>
        <button data-forward aria-label="下一张">→</button><button data-close>关闭</button></div></div>
        <div class="scene-canvas"><button class="scene-large" data-format="${mode}" aria-label="切换放大倍率" aria-pressed="false">${photo(x,mode)}</button></div>`;
      const canvas = dialog.querySelector('.scene-canvas');
      const target = canvas.firstElementChild;
      target.onclick = () => {
        const on = canvas.classList.toggle('magnified');
        target.setAttribute('aria-pressed',String(on));
        canvas.scrollLeft = (canvas.scrollWidth-canvas.clientWidth)/2;
        canvas.scrollTop = (canvas.scrollHeight-canvas.clientHeight)/2;
      };
      dialog.querySelector('[data-back]').onclick = () => move(-1);
      dialog.querySelector('[data-forward]').onclick = () => move(1);
    }
    function move(delta) {
      index = (index+delta+group.items.length)%group.items.length;
      update();
      dialog.querySelector(delta>0?'[data-forward]':'[data-back]').focus({preventScroll:true});
    }
    dialog.onkeydown = e => {
      if (dialog.querySelector('.magnified')) return;
      if (e.key==='ArrowLeft'||e.key==='ArrowRight') {
        e.preventDefault();
        move(e.key==='ArrowLeft'?-1:1);
      }
    };
    update();
    dialog.showModal();
    dialog.onclose = () => {dialog.replaceChildren();dialog.onkeydown=null};
  }
  function connectFrames(scope, group) {
    for (const btn of scope.querySelectorAll('[data-open]')) btn.onclick = () => zoom(group, Number(btn.dataset.open));
  }
  function compare(group) {
    const dialog = $('#compare');
    const gallery = dialog.querySelector('.gallery');
    dialog.classList.add('scene-comparison');
    $('#compareTitle').textContent = group.title+' · 五稿同看';
    function paint() {
      gallery.className = 'gallery scene-grid';
      gallery.innerHTML = pair()+group.items.map((x,j) => {
        const selected = votes[group.key].index===j;
        return `<article>${frame(x,j)}<div><h3>${caption(x)}</h3>
          <button data-pick="${j}" aria-label="选定 ${x.id}" aria-pressed="${selected}">${selected?'✓ 已选':'选定'}</button></div></article>`;
      }).join('');
      toggleMode(gallery,()=>{paint();render()});
      connectFrames(gallery,group);
    }
    paint();
    dialog.addEventListener('close',()=>{
      dialog.classList.remove('scene-comparison');
      gallery.className='gallery';
    },{once:true});
    dialog.showModal();
  }
  function showGroup(view, group, revisionKey) {
    const key=group.key, i=current[key], x=group.items[i], choice=votes[key];
    const next=photoGroups[photoGroups.indexOf(group)+1]?.key;
    view.innerHTML = `<div class="scene-layout">
      <section class="scene-main" aria-label="场景预览">
        <div class="row scene-top"><h1>${group.title}</h1>
          ${revisionKey?`<a class="retouch-link" href="#${revisionKey}">精修对比 <span aria-hidden="true">→</span></a>`:''}
          ${pair()}</div>
        ${frame(x,i)}
        <div class="scene-caption">
          <h2 aria-live="polite">${caption(x)}</h2>
          <div class="tools"><button data-shift="-1" aria-label="上一稿">←</button><span>${i+1} / ${group.items.length}</span><button data-shift="1" aria-label="下一稿">→</button></div>
        </div>
        <p class="scene-detail">${x.description}</p>
      </section>
      <section class="scene-ballot">
        <div class="row"><h2>首轮方案</h2><button id="compareBtn">五稿同看</button></div>
        <div class="scene-options">${group.items.map((item,j)=>`<button data-index="${j}" aria-pressed="${j===i}" aria-label="预览 ${item.id} ${item.title}${j===choice.index?'，已选':''}">
          ${photo(item,'thumbnail')}<span class="scene-code">${item.id}</span>
          <span class="scene-title">${item.title}</span>${j===choice.index?'<span class="scene-check" aria-hidden="true">✓</span>':''}</button>`).join('')}</div>
        <div class="scene-actions"><button class="primary" id="choose">${choice.index===i?'取消选定 '+x.id:'选定 '+x.id}</button>
          <button id="next">${next?'下一组 →':'查看清单'}</button></div>
        <label for="comment">本组备注（选填）<span class="scene-vote">${choice.index===-1?'已归档':'已选 '+group.items[choice.index].id}</span></label>
        <textarea id="comment" maxlength="1500" rows="2" placeholder="写下喜欢的细节或修改意见"></textarea>
      </section>
    </div>`;
    toggleMode(view, render);
    connectFrames(view,group);
    $('#comment').value=choice.note;
    $('#comment').oninput=e=>{choice.note=e.target.value; save()};
    $('#choose').onclick=()=>{
      choice.index=choice.index===i ? -1 : i;
      save();render();$('#choose').focus({preventScroll:true});
    };
    $('#next').onclick=()=>next?show(next):summary();
    $('#compareBtn').onclick=()=>compare(group);
  }
  return {showGroup, pair, frame, photo, caption, toggleMode, connectFrames, escapeText};
})();
