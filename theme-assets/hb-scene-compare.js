/* A comparison is a viewing action. Only the decision buttons change a ballot. */
const sceneCompare = (() => {
  const keyFor = item => 'hb.sirius.scene.r6.' + item.id + (item.id==='A01F'?'.05':'');
  const labels = {old:'调整前', current:'调整后'};
  const fallback = new Map();
  let frame = '';
  function read(item) {
    const key = keyFor(item);
    if (fallback.has(key)) return fallback.get(key);
    let data;
    try { data = JSON.parse(localStorage.getItem(key)); } catch {}
    return {choice:['old','current'].includes(data?.choice) ? data.choice : (item.id==='A01F'?'current':''),
      note:typeof data?.note === 'string' ? data.note : ''};
  }
  function save(item, delta) {
    const key = keyFor(item);
    const data = {...read(item), ...delta};
    let ok = true;
    try {
      localStorage.setItem(key, JSON.stringify(data));
      fallback.delete(key);
    } catch { fallback.set(key,data); ok = false; }
    document.querySelector('#saved').textContent = ok ? '已保存在本机' : '请复制清单保存';
    if ('choice' in delta) tabs();
  }
  function report() {
    return ['首页三图 · 赛事 05 与其他场景', ...homeRefinements.map(item => {
      const {choice,note} = read(item);
      return item.id + ' ' + item.scene + ' · ' + (labels[choice] || '待选') +
        (note.trim() ? '\n备注 · ' + note.trim() : '');
    })].join('\n');
  }
  function mount(view, key) {
    const item = homeRefinements.find(i => i.key === key);
    if (!frame) frame = matchMedia('(max-width: 640px) and (orientation:portrait)').matches ? 'phone' : 'wide';
    let showing = 'current';
    const stageHTML = '<div class="sc-photo"><img data-layer="old" alt=""><img data-layer="current" alt=""><span class="sc-stamp" aria-live="polite"></span></div>';
    const flip = '<button type="button" class="sc-flip" data-flip></button>';
    view.innerHTML = `<section class="sc-review" aria-label="首页图片对比">
      <nav class="sc-scenes" aria-label="切换场景">${homeRefinements.map(i =>
        '<a href="#'+i.key+'"'+(i===item?' aria-current="page"':'')+'>'+i.scene+'</a>').join('')}</nav>
      <div class="sc-heading"><div><small>首页全宽图　/　${item.id}</small>
        <h1>${item.name}</h1><p>${item.description}</p></div>
        <div class="sc-formats" role="group" aria-label="画幅">
          <button type="button" data-format="wide">桌面</button><button type="button" data-format="phone">手机</button>
        </div></div>
      <div class="sc-viewer">${stageHTML}
        <div class="sc-bar">${flip}<button type="button" data-zoom>放大查看</button></div>
      </div>
      <div class="sc-choice"><div><h2>选稿</h2><div class="sc-picks" role="group" aria-label="选稿">
        <button type="button" data-vote="old">选调整前</button><button type="button" data-vote="current">选调整后</button>
        <button type="button" data-vote="">清除选择</button></div>
        <small class="sc-status" aria-live="polite"></small></div>
        <label>修改备注<textarea rows="2" placeholder="记录需要再调整的细节"></textarea></label>
      </div>
      <dialog class="sc-lightbox" aria-label="${item.scene}放大对比">
        <div class="sc-bar">${flip}<button type="button" data-size>查看细节</button><button type="button" data-dismiss>关闭</button></div>
        <div class="sc-scroll">${stageHTML}</div>
      </dialog>
    </section>`;
    const root = view.querySelector('.sc-review');
    const viewer = root.querySelector('.sc-viewer'), zoom = root.querySelector('dialog');
    const note = root.querySelector('textarea'), scroller = zoom.querySelector('.sc-scroll');
    const show = target => {
      target.querySelectorAll('[data-layer]').forEach(img => {
        const active = img.dataset.layer === showing;
        img.dataset.shown = String(active);
        img.setAttribute('aria-hidden', String(!active));
      });
      target.querySelector('[data-flip]').textContent = showing === 'old' ? '查看调整后' : '查看调整前';
      target.querySelector('.sc-stamp').textContent = labels[showing];
    };
    const load = async target => {
      const portrait = frame === 'phone';
      const slot = portrait ? 'mobilePortrait' : (target === zoom ? 'desktop4k' : 'desktop');
      const generation = target.dataset.request = String(1 + Number(target.dataset.request || 0));
      target.dataset.layout = frame;
      const button = target.querySelector('[data-flip]');
      button.disabled = true;
      const ready = [...target.querySelectorAll('[data-layer]')].map(async img => {
        const layer = img.dataset.layer;
        img.alt = layer === 'current' ? item.alt : item.scene + '，上一版';
        img.style.objectPosition = portrait && layer === 'old' ? item.beforePosition.join('% ')+'%' : '50% 50%';
        img.src = './theme-assets/' + item[layer][slot];
        await img.decode();
      });
      show(target);
      try { await Promise.all(ready); }
      catch {
        if (generation !== target.dataset.request) return;
        target.querySelector('.sc-stamp').textContent = '图片加载失败';
        button.textContent = '重新加载';
        button.dataset.retry = 'true';
      }
      if (generation === target.dataset.request) button.disabled = false;
    };
    const update = () => {
      const {choice,note:text} = read(item);
      if (note !== document.activeElement) note.value = text;
      root.querySelectorAll('[data-vote]').forEach(button => {
        if (button.dataset.vote) button.setAttribute('aria-pressed',String(choice === button.dataset.vote));
        else button.disabled = !choice;
      });
      root.querySelector('.sc-status').textContent = choice ? '本机已选 · ' + labels[choice] : '待选 · 切换图片不会修改选择';
    };
    const format = () => {
      root.querySelectorAll('[data-format]').forEach(button => button.setAttribute('aria-pressed',String(button.dataset.format === frame)));
      load(viewer);
    };
    note.oninput = () => save(item, {note:note.value});
    const resetZoom = () => {
      zoom.classList.remove('is-large');
      zoom.querySelector('[data-size]').textContent = '查看细节';
    };
    zoom.onclose = () => {
      resetZoom();
      zoom.querySelectorAll('img').forEach(img => img.removeAttribute('src'));
      zoom.dataset.request = String(1 + Number(zoom.dataset.request || 0));
    };
    const sync = e => {
      if (e.key === keyFor(item)) { update(); tabs(); }
    };
    window.addEventListener('storage',sync);
    root.addEventListener('dispose', () => {
      window.removeEventListener('storage',sync);
      if (zoom.open) zoom.close();
    },{once:true});
    root.onclick = e => {
      const button = e.target.closest('button');
      if (!button) return;
      if (button.dataset.retry) {
        delete button.dataset.retry;
        load(zoom.open ? zoom : viewer);
      } else if ('flip' in button.dataset) {
        showing = showing === 'old' ? 'current' : 'old';
        show(viewer);
        if (zoom.open) show(zoom);
      } else if ('vote' in button.dataset) {
        save(item,{choice:button.dataset.vote}); update();
      } else if (button.dataset.format && button.dataset.format !== frame) {
        frame = button.dataset.format; format();
      } else if ('zoom' in button.dataset) {
        zoom.showModal(); load(zoom);
      } else if ('size' in button.dataset) {
        const large = zoom.classList.toggle('is-large');
        button.textContent = large ? '适应窗口' : '查看细节';
        scroller.scrollTo((scroller.scrollWidth - scroller.clientWidth)/2,(scroller.scrollHeight - scroller.clientHeight)/2);
      } else if ('dismiss' in button.dataset) zoom.close();
    };
    update(); format();
  }
  return {mount,read,summary:report};
})();
