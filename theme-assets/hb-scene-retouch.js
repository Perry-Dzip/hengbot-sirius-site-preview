// A retouch round references the original images by id. Its votes never enter
// the older index-based ballot, even when the reviewer chooses the original.
function createRetouchReview(batch, originals, storeKey) {
  const {pair, frame, photo, toggleMode, connectFrames, escapeText} = sceneReview;
  const rounds = batch.groups.map(group => {
    const source = originals.find(g => g.items.some(x => x.id === group.original));
    if (!source || !group.items.length) return null;
    const before = source.items.find(x => x.id === group.original);
    return {...group, source:source.key, before, options:[before,...group.items],
      storageKey:`${storeKey}.retouch.${batch.batch}.${group.key}`};
  });
  // A partial batch must not break access to any of the earlier rounds.
  if (!rounds.length || rounds.some(g => !g)) return null;
  const keys = rounds.map(g => g.key);
  let last = keys[0];

  function read(g) {
    let saved;
    try { saved = JSON.parse(localStorage.getItem(g.storageKey)); }
    catch { return g.vote || {id:null,note:''}; }
    return {
      id:g.options.find(x => x.id === saved?.id)?.id ?? null,
      note:typeof saved?.note === 'string' ? saved.note : ''
    };
  }
  for (const g of rounds) {
    g.vote = read(g);
    g.preview = g.items.find(x => x.id === g.vote.id) || g.items.find(x=>x.id==='D01A') || g.items[0];
  }

  function updateBallot(g) {
    const root = document.querySelector('.retouch[data-round="'+g.key+'"]');
    if (!root) return;
    const id = g.vote.id;
    const selected = g.options.find(x => x.id === id);
    root.querySelector('[data-verdict]').textContent = selected
      ? `已选 ${selected.id} · ${selected.title}` : '已归档';
    root.querySelector('[data-reset-choice]').hidden = !selected;
    for (const button of root.querySelectorAll('[data-vote]')) {
      const isSelected = button.dataset.vote === id;
      const label = button.dataset.vote === g.original ? '原稿' : '精修稿';
      button.setAttribute('aria-pressed', String(isSelected));
      button.textContent = `${isSelected ? '✓ 已选' : '选定'}${label} ${button.dataset.vote}`;
    }
    for (const item of root.querySelectorAll('[data-preview-id]')) {
      const chosen = item.dataset.previewId === id;
      item.querySelector('i').hidden = !chosen;
      item.setAttribute('aria-label', item.title + (chosen ? '，已选' : ''));
    }
  }
  function saveChange(g, patch) {
    g.vote = {...(g.unsaved ? g.vote : read(g)), ...patch};
    try { localStorage.setItem(g.storageKey, JSON.stringify(g.vote)); g.unsaved = false; }
    catch { g.unsaved = true; }
    document.querySelector('.retouch [data-persist]').textContent = g.unsaved ? '浏览器无法保存，请复制清单。' : '';
    $('#saved').textContent = g.unsaved ? '请复制清单保存' : '已保存在本机';
    if ('id' in patch) {updateBallot(g); tabs();}
  }
  window.addEventListener('storage', event => {
    for (const g of rounds) {
      if (event.key !== g.storageKey && event.key !== null) continue;
      if (g.unsaved) continue;
      g.vote = read(g);
      updateBallot(g);
      const note = document.querySelector('.retouch[data-round="'+g.key+'"] textarea');
      if (note && document.activeElement !== note) note.value = g.vote.note;
    }
    if (event.key === null || rounds.some(g => event.key === g.storageKey)) tabs();
  });

  const panels = (g, enlarged=false) => [g.before,g.preview].map((item,i) => `
    <article>
      <h2><small>${i?'精修稿':'原稿'}</small><span class="no">${item.id}</span><span class="retouch-name">${escapeText(item.title)}</span></h2>
      ${enlarged?`<div class="retouch-pan">${frame(item,i)}</div>`:frame(item,i)}
      ${enlarged?'':`<p>${escapeText(item.description)}</p>
        <button class="retouch-vote" data-vote="${item.id}"></button>`}
    </article>`).join('');

  // Touch uses native scrolling. Support dragging with a mouse too, while
  // keeping a stationary click available for inspecting just one image.
  function bindPan(box, moveBoth) {
    const frame = box.firstElementChild;
    frame.querySelector('img').draggable = false;
    let start, moved = false;
    frame.addEventListener('pointerdown', event => {
      moved = false;
      if (event.pointerType !== 'mouse' || event.button !== 0 || !box.classList.contains('is-large')) return;
      start = {id:event.pointerId, x:event.clientX, y:event.clientY, left:box.scrollLeft, top:box.scrollTop};
      frame.setPointerCapture(event.pointerId);
    });
    frame.addEventListener('pointermove', event => {
      if (start?.id !== event.pointerId) return;
      const dx = event.clientX - start.x, dy = event.clientY - start.y;
      if (!moved && Math.hypot(dx,dy) < 4) return;
      moved = true;
      moveBoth(start.left - dx, start.top - dy);
    });
    frame.addEventListener('lostpointercapture', () => { start = null; });
    frame.addEventListener('click', event => {
      if (moved && event.detail) event.stopImmediatePropagation();
      moved = false;
    }, true);
  }

  function sideBySide(g) {
    const dialog = $('#compare'), gallery = dialog.querySelector('.gallery');
    $('#compareTitle').textContent = g.title+' · 并排查看';
    dialog.classList.add('retouch-wide');
    gallery.className = 'gallery retouch-pair';
    gallery.innerHTML = panels(g, true);
    connectFrames(gallery,{items:[g.before,g.preview]});
    // Magnify both crops around the same point. Panning either side moves
    // the other, leaving the normal single-image zoom available on click.
    const pan = [...gallery.querySelectorAll('.retouch-pan')];
    const toggle = document.createElement('button');
    toggle.setAttribute('aria-label','同步放大两张图片');
    toggle.textContent = '2×';
    $('#compareTitle').after(toggle);
    // A delayed scroll event from the follower must not rewind the leading pane.
    const linked = new WeakMap();
    function move(box, x, y) {
      box.scrollTo({left:x, top:y, behavior:'instant'});
      linked.set(box, [box.scrollLeft, box.scrollTop]);
    }
    function resize(zoom) {
      toggle.setAttribute('aria-pressed', String(zoom));
      for (const box of pan) {
        box.classList.toggle('is-large',zoom);
        move(box, (box.scrollWidth-box.clientWidth)/2, (box.scrollHeight-box.clientHeight)/2);
      }
    }
    toggle.onclick = () => resize(!pan[0].classList.contains('is-large'));
    for (const [i,box] of pan.entries()) {
      box.dataset.format = box.firstElementChild.dataset.format;
      bindPan(box, (x,y) => pan.forEach(el => move(el,x,y)));
      box.onscroll = () => {
        const last = linked.get(box);
        if (last && last[0]===box.scrollLeft && last[1]===box.scrollTop) return;
        linked.delete(box);
        move(pan[1-i], box.scrollLeft, box.scrollTop);
      };
    }
    dialog.addEventListener('close', () => {
      toggle.remove();
      dialog.classList.remove('retouch-wide');
      gallery.className = 'gallery';
    }, {once:true});
    dialog.showModal();
    resize(matchMedia('(max-width:760px)').matches);
  }

  function showReview(view, key) {
    const g = rounds.find(x => x.key === key);
    last = key;
    const next = rounds[rounds.indexOf(g)+1];
    const variants = g.items.length > 1;
    view.innerHTML = `<section class="retouch" data-round="${key}">
      <div class="row retouch-top">
        <h1>精修对比</h1>
        <div class="retouch-groups" aria-label="精修分组" role="group">
          ${rounds.map(x=>`<a href="#${x.key}" aria-current="${x===g?'page':'false'}">${escapeText(x.title)}</a>`).join('')}
        </div>
        <a class="retouch-back" href="#${g.source}">返回原组</a>
        <div class="retouch-views">${pair()}<button data-enlarge>并排放大</button></div>
      </div>
      <div class="retouch-pair"></div>
      ${variants?`<div class="retouch-swatches" role="group" aria-label="预览精修稿">
        ${g.items.map(x=>`<button data-preview-id="${x.id}" title="预览 ${x.id} ${escapeText(x.title)}">
          ${photo(x,'thumbnail')}<span>${x.id}</span><small>${escapeText(x.title)}</small><i hidden>✓</i>
        </button>`).join('')}
      </div>`:''}
      <div class="retouch-bottom">
        <div class="retouch-result"><span aria-live="polite" data-verdict></span>
          <button hidden data-reset-choice>取消选定</button></div>
        <label for="retouch-note">本组备注（选填）</label>
        <textarea id="retouch-note" rows="2" maxlength="1500" placeholder="想保留或继续调整的细节"></textarea>
        <small role="status" data-persist></small>
        <button data-revision-next class="primary">${next?'下一组 →':'查看清单'}</button>
      </div>
    </section>`;
    const root = view.querySelector('.retouch');
    const images = root.querySelector('.retouch-pair');
    function refresh() {
      images.innerHTML = panels(g);
      connectFrames(images,{items:[g.before,g.preview]});
      for (const button of images.querySelectorAll('[data-vote]')) {
        button.onclick = () => {
          if (g.vote.id !== button.dataset.vote) saveChange(g,{id:button.dataset.vote});
        };
      }
      if (variants) {
        for (const button of root.querySelectorAll('[data-preview-id]')) {
          button.setAttribute('aria-pressed',String(g.preview.id === button.dataset.previewId));
        }
      }
      updateBallot(g);
    }
    toggleMode(root,refresh);
    root.querySelector('[data-enlarge]').onclick = () => sideBySide(g);
    for (const button of root.querySelectorAll('[data-preview-id]')) {
      button.onclick = () => {
        g.preview = g.items.find(x=>x.id === button.dataset.previewId);
        refresh();
      };
    }
    const note = root.querySelector('textarea');
    note.value = g.vote.note;
    note.oninput = () => saveChange(g,{note:note.value});
    root.querySelector('[data-reset-choice]').onclick = () => {
      saveChange(g,{id:null});
      images.querySelector('[data-vote]').focus({preventScroll:true});
    };
    root.querySelector('[data-revision-next]').onclick = () => next ? show(next.key) : summary();
    refresh();
  }

  function summaryText() {
    return '精修对比\n\n'+rounds.map(g => {
      const selected = g.options.find(x => x.id === g.vote.id);
      const winner = selected
        ? (selected===g.before?'原稿':'精修稿')+' '+selected.id+' '+selected.title : '已归档';
      return [g.title+' · '+winner, g.vote.note.trim()].filter(Boolean).join('\n');
    }).join('\n\n');
  }
  return {
    keys, show:showReview, summary:summaryText,
    count:()=>rounds.filter(g => g.vote.id).length,
    forScene:source=>rounds.find(g=>g.source===source)?.key,
    tab:active=>({key:keys.includes(active)?active:last,title:'精修对比'})
  };
}
