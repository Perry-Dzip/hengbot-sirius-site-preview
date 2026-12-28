(() => {
  const view = document.documentElement.dataset.hbView;
  const article = document.querySelector('[data-article-id]')?.dataset.articleId;
  const sources = ['home','sirius','support','blog-001','blog-002','blog-003','blog-004','direct','other'];
  const url = new URL(location.href);
  const source = sources.includes(url.searchParams.get('from')) ? url.searchParams.get('from') : 'direct';
  const currentSource = article || (sources.includes(view) ? view : 'other');
  const picker = document.querySelector('[data-preorder]');
  const options = () => [...document.querySelectorAll('[name="sirius-kit"]')];
  const selected = () => options().find(el => el.checked);
  const emit = (event, entry, option) => {
    if (window.Shopify?.designMode) return;
    (window.dataLayer ||= []).push({
      event, source:entry, kit:option?.dataset.kit || 'both', variant_id:option?.value || '',
      currency:'USD', reference_price:option ? Number(option.dataset.price) : null,
      orderable:false, test_inbox:Boolean(document.querySelector('[data-notify]'))
    });
  };
  // Carry only known page identifiers across pages. Never copy visitor input into analytics.
  if (view === 'shipping' || document.querySelector('[data-estimate]')) {
    connectEstimator();
    document.addEventListener('shopify:section:load',connectEstimator);
  }
  if (!picker) {
    document.querySelectorAll('a[href*="pre-order.html"]').forEach(a => {
      const target = new URL(a.href);
      if (target.origin !== location.origin) return;
      target.searchParams.set('from',currentSource);
      a.href = target.href;
    });
    if (article) document.addEventListener('click', event => {
      const link = event.target.closest('a[href*="pre-order.html"]');
      if (!link) return;
      const id = new URL(link.href).searchParams.get('variant');
      emit('article_to_kit',article,link.dataset.kit ? {value:id, dataset:link.dataset} : null);
    });
    return;
  }

  // Keep the poster in place while the GIF loads. Removing its layer on exit
  // lets browsers stop animation and always restores an exact still frame.
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  const featureCards = new Map();
  const observer = new IntersectionObserver(entries => {
    for (const entry of entries) if (!entry.isIntersecting) featureCards.get(entry.target)?.stop();
  });
  function mountFeatures(scope) {
    for (const poster of scope.querySelectorAll('#reserve-features [data-feature-gif]')) {
      const card = poster.closest('.reserve-feature');
      if (featureCards.has(card)) continue;
      const key = poster.dataset.feature;
      const choice = url.searchParams.get(key === 'ai' ? 'ai-pose' : key);
      if (key === 'ai' && /^0[1-5]$/.test(choice)) {
        const name = 'hb-ai-pose-' + choice;
        poster.dataset.featureGif = poster.src.replace('hb-feature-ai-06.webp', name + '.webp');
        poster.src = poster.src.replace('hb-feature-ai-06.webp', name + '-still.webp');
      } else if (/^0[12]$/.test(choice) && poster.hasAttribute('data-poster-' + choice)) {
        // The approved take is in the markup. Review links use their own
        // versioned URLs so resizing the eyes never serves a stale GIF.
        poster.src = poster.getAttribute('data-poster-' + choice);
        poster.dataset.featureGif = poster.getAttribute('data-motion-' + choice);
      }
      let motion;
      function stop() {
        motion?.remove();
        motion = null;
        poster.hidden = false;
        card.classList.remove('show-copy');
      }
      function play() {
        if (motion || reduce.matches || document.documentElement.dataset.reduce === 'true') return;
        const gif = motion = new Image();
        gif.alt = '';
        gif.onload = () => {
          if (motion !== gif) return;
          poster.after(gif);
          poster.hidden = true;
        };
        gif.onerror = () => { if (motion === gif) stop(); };
        gif.src = poster.dataset.featureGif;
      }
      card.addEventListener('pointerenter', e => { if (e.pointerType === 'mouse') play(); });
      card.addEventListener('pointerleave', e => { if (e.pointerType === 'mouse') stop(); });
      card.addEventListener('focus', () => { if (card.matches(':focus-visible')) play(); });
      card.addEventListener('blur', stop);
      card.addEventListener('pointerup', e => {
        if (e.pointerType === 'mouse') return;
        if (e.target.closest('.reserve-feature-copy')) card.classList.toggle('show-copy');
        else motion ? stop() : play();
      });
      card.addEventListener('keydown', e => { if (e.key === 'Escape') stop(); });
      featureCards.set(card, {stop});
      observer.observe(card);
    }
  }
  mountFeatures(document);
  document.addEventListener('shopify:section:load', e => mountFeatures(e.target));
  document.addEventListener('shopify:section:unload', e => {
    for (const [card, state] of featureCards) if (e.target.contains(card)) {
      state.stop();
      observer.unobserve(card);
      featureCards.delete(card);
    }
  });
  const stopFeatures = () => featureCards.forEach(state => state.stop());
  reduce.addEventListener('change', stopFeatures);
  new MutationObserver(stopFeatures).observe(document.documentElement, {attributes:true, attributeFilter:['data-reduce']});
  document.addEventListener('visibilitychange', () => { if (document.hidden) stopFeatures(); });

  function previewKit(option, pad, show) {
    const gallery = option.closest('#overview')?.querySelector('.reserve-gallery');
    const large = gallery?.querySelector('[data-kit-slide] img');
    const thumb = gallery?.querySelector('[data-kit-thumb]');
    if (!large || !thumb) return;
    const photos = option.closest('.hb-choice').querySelectorAll('[data-large]');
    const photo = [...photos].find(img => img.dataset.pad === pad?.value) || photos[0];
    if (!photo) return;
    if (large.getAttribute('src') !== photo.dataset.large) {
      large.src = photo.dataset.large;
      thumb.querySelector('img').src = photo.src;
    }
    large.parentElement.style.setProperty('--kit-photo', 'url("' + large.src + '")');
    const color = photo.dataset.pad;
    const label = color ? 'Sirius Essentials kit with ' + color + ' gamepad' : 'Sirius Starter kit';
    large.alt = label;
    thumb.setAttribute('aria-label', label);
    gallery.toggleAttribute('data-show-kit', show);
    if (show) gallery.dispatchEvent(new Event('hb:show-kit'));
  }

  function renderSelection(changed) {
    const current = new URL(location.href);
    const option = changed || options().find(input => input.value === current.searchParams.get('variant'))
      || options().find(input => input.dataset.kit === current.searchParams.get('plan')) || options()[0];
    if (!option) return;
    option.checked = true;
    // A preview preference within Essentials, never a separate purchasable variant.
    const pads = [...document.querySelectorAll('[name="gamepad-color"]')];
    const kitHasPad = option.dataset.kit === 'essentials';
    const pad = (!changed && pads.find(input => input.value === current.searchParams.get('gamepad')))
      || pads.find(input => input.checked) || pads[0];
    if (pad) pad.checked = true;
    pads.forEach(input => { input.disabled = !kitHasPad; });
    const explicitKit = current.searchParams.get('variant') === option.value || current.searchParams.get('plan') === option.dataset.kit;
    previewKit(option, pad, !!changed || explicitKit);
    const name = document.querySelector('[data-kit-name]');
    if (name) name.textContent = document.getElementById('name-'+option.dataset.kit).textContent;
    const signup = document.querySelector('[data-notify-link]');
    if (signup) {
      const target = new URL(signup.href);
      target.searchParams.set('kit', option.dataset.kit);
      target.searchParams.set('from', source);
      signup.href = target.href;
    }
    if (changed || current.searchParams.has('plan') || current.searchParams.has('variant') || current.searchParams.has('gamepad')) {
      current.searchParams.set('variant',option.value);
      current.searchParams.delete('plan');
      if (kitHasPad && pad) current.searchParams.set('gamepad',pad.value);
      else current.searchParams.delete('gamepad');
      history.replaceState(history.state,'',current);
    }
    if (changed) emit('kit_select',source,option);
  }
  renderSelection();
  emit('kit_view',source,selected());
  // This closed preview saves only existing kit/color combinations for this tab.
  // Keep the store cart and checkout untouched until sales actually open.
  const previewKey = 'hb-kit-preview-v1';
  const combinations = () => options().flatMap(input => {
    const choice = input.closest('.hb-choice');
    return [...choice.querySelectorAll('[data-large]')].map(photo => ({
      id: input.value + (photo.dataset.pad ? '-' + photo.dataset.pad : ''),
      photo, choice, input
    }));
  });
  const preview = new Set();
  try {
    const saved = JSON.parse(sessionStorage.getItem(previewKey));
    if (Array.isArray(saved)) {
      for (const item of combinations()) if (saved.includes(item.id)) preview.add(item.id);
    }
  } catch { /* An in-memory preview still works with storage blocked. */ }
  function syncPreview() {
    const view = document.querySelector('[data-kit-action="view"]');
    if (view) view.hidden = !preview.size;
    try {
      if (preview.size) sessionStorage.setItem(previewKey,JSON.stringify([...preview]));
      else sessionStorage.removeItem(previewKey);
    } catch { /* Storage is optional. */ }
  }
  syncPreview();
  document.addEventListener('shopify:section:load',syncPreview);
  function reviewKits(action) {
    const dialog = document.getElementById('hb-kit-review');
    const kits = combinations();
    const color = document.querySelector('[name="gamepad-color"]:checked')?.value;
    const current = kits.find(({input,photo}) => input.checked && (!photo.dataset.pad || color === photo.dataset.pad));
    if (!dialog || !current) return;
    if (action === 'add') {
      preview.add(current.id);
      syncPreview();
    }
    const cart = action !== 'buy';
    const zh = document.documentElement.lang.startsWith('zh');
    dialog.querySelectorAll('[data-review-cart]').forEach(el => {el.hidden = !cart;});
    dialog.querySelectorAll('[data-review-buy]').forEach(el => {el.hidden = cart;});
    const list = dialog.querySelector('[data-review-items]');
    list.replaceChildren();
    for (const item of cart ? kits.filter(k => preview.has(k.id)) : [current]) {
      const row = document.createElement('div');
      row.className = 'hb-review-row';
      const image = new Image();
      image.src = item.photo.src;
      image.alt = '';
      const label = document.createElement('span');
      label.textContent = item.choice.querySelector('strong').textContent;
      const pad = item.photo.dataset.pad;
      if (pad) {
        const name = pad === 'white' ? (zh ? '白色手柄' : 'White gamepad') : (zh ? '黑色手柄' : 'Black gamepad');
        label.append(' · ' + name);
      }
      const price = document.createElement('small');
      price.textContent = item.choice.querySelector('.hb-kit-price').textContent;
      label.append(price);
      row.append(image,label);
      if (cart) {
        const remove = document.createElement('button');
        remove.type = 'button';
        remove.className = 'hb-text-link';
        remove.textContent = zh ? '移除' : 'Remove';
        remove.setAttribute('aria-label', remove.textContent + ' ' + label.textContent);
        remove.onclick = () => {
          preview.delete(item.id);
          syncPreview();
          if (!preview.size) {
            dialog.close();
            document.querySelector('[data-kit-action="add"]').focus({preventScroll:true});
          } else {
            row.remove();
            list.querySelector('button').focus();
          }
        };
        row.append(remove);
      }
      list.append(row);
    }
    dialog.showModal();
    dialog.querySelector('.hb-policy-content').scrollTop = 0;
  }
  // Native dialog handles Escape, focus containment and return to the opener.
  // Support browsers without declarative button commands as well.
  document.addEventListener('click', event => {
    const control = event.target.closest('button[commandfor="hb-shipping-returns"]');
    const action = event.target.closest('[data-kit-action]');
    if (action) {
      reviewKits(action.dataset.kitAction);
    } else if (event.target.closest('[data-review-close]')) {
      document.getElementById('hb-kit-review').close();
    } else if (control) {
      event.preventDefault();
      const dialog = document.getElementById('hb-shipping-returns');
      if (control.getAttribute('command') === 'close') dialog.close();
      else {
        dialog.showModal();
        dialog.querySelector('.hb-policy-content').scrollTop = 0;
      }
    } else if (event.target.matches('.hb-policy[open]')) {
      event.target.close();
    }
  });
  // A second click on a checked radio still brings the kit back into view.
  document.addEventListener('click', e => {
    if (e.target.matches('[name="sirius-kit"], [name="gamepad-color"]')) {
      e.target.closest('#overview')?.querySelector('.reserve-gallery')?.dispatchEvent(new Event('hb:show-kit'));
    }
  });
  document.addEventListener('change', e => {
    if (e.target.matches('[name="sirius-kit"]')) renderSelection(e.target);
    if (e.target.matches('[name="gamepad-color"]') && selected()?.dataset.kit === 'essentials') {
      previewKit(selected(), e.target, true);
      const current = new URL(location.href);
      current.searchParams.set('gamepad',e.target.value);
      history.replaceState(history.state,'',current);
    }
  });
  addEventListener('popstate', () => renderSelection());
  document.addEventListener('shopify:section:load',()=>renderSelection());
  document.addEventListener('shopify:block:select',e=>{
    const row=e.target.closest('.hb-questions details');
    if (row) row.open=true;
  });
  // Keep native details usable without scripts. Reserve one answer's height so
  // the page end stays put. Additional answers can still grow the column.
  const slides = new WeakMap();

  function sizeQuestions() {
    const list = document.querySelector('.hb-questions');
    if (!list) return;
    const headings = list.querySelectorAll('summary');
    const closed = [...headings].reduce((sum, el) => sum + el.getBoundingClientRect().height +
      parseFloat(getComputedStyle(el.parentElement).borderTopWidth), 0);
    const measure = document.createElement('div');
    measure.style.cssText = 'position:absolute;inset:0 0 auto;visibility:hidden;pointer-events:none';
    measure.setAttribute('aria-hidden', 'true');
    list.querySelectorAll('details > .hb-answer').forEach(el => measure.append(el.cloneNode(true)));
    list.append(measure);
    const space = Math.max(0, ...Array.from(measure.children, el => el.getBoundingClientRect().height));
    measure.remove();
    list.style.minBlockSize = Math.ceil(closed + space + 1) + 'px';
  }
  function showAnswer(row, opening) {
    const answer = row.querySelector('.hb-answer');
    if (!answer) return;
    const from = row.open ? answer.getBoundingClientRect().height : 0;
    const prior = slides.get(row);
    if (prior) {
      prior.onfinish = null;
      prior.cancel();
      slides.delete(row);
    }
    row.removeAttribute('data-closing');
    if (reduce.matches || !answer.animate || document.documentElement.dataset.reduce === 'true') {
      row.open = opening;
      return;
    }
    row.open = true;
    row.toggleAttribute('data-closing', !opening);
    const to = opening ? answer.getBoundingClientRect().height : 0;
    const slide = answer.animate([{height: from + 'px'}, {height: to + 'px'}], {
      duration: opening ? 360 : 290, easing: 'cubic-bezier(.22,.7,.23,1)'
    });
    slides.set(row, slide);
    slide.onfinish = () => {
      row.open = opening;
      row.removeAttribute('data-closing');
      slides.delete(row);
    };
  }
  document.addEventListener('click', event => {
    const summary = event.target.closest('.hb-questions summary');
    if (!summary || event.defaultPrevented) return;
    event.preventDefault();
    const row = summary.parentElement;
    showAnswer(row, !row.open || row.hasAttribute('data-closing'));
  });
  sizeQuestions();
  document.fonts?.ready.then(sizeQuestions);
  let sizeFrame;
  function scheduleSize() {
    cancelAnimationFrame(sizeFrame);
    sizeFrame = requestAnimationFrame(sizeQuestions);
  }
  window.addEventListener('resize', scheduleSize);
  window.addEventListener('v7:language', scheduleSize);
  document.addEventListener('shopify:section:load', scheduleSize);
  function openAnchor() {
    const key=location.hash.slice(1);
    const old = {'deposit-rules':'reserve-faq','deposit-accessories':'v7-kits','voucher':'reserve-faq','reserve':'overview'};
    const id=Object.hasOwn(old,key) ? old[key] : key.replace(/^deposit-/,'sirius-');
    const node=document.getElementById(id);
    if (node?.matches('.hb-questions details')) node.open=true;
    if (node && (key!==id || id==='reserve-faq' || node.open)) node.scrollIntoView({block:'start',behavior:'instant'});
  }
  addEventListener('hashchange',openAnchor);
  addEventListener('load',openAnchor,{once:true});
  openAnchor();

  function connectEstimator() {
    const box=document.querySelector('[data-estimate]');
    if (!box || !box.hidden) return;
    const region=box.querySelector('[name="eligibility"]');
    const orderType=box.querySelector('[name="order_type"]');
    const input=box.querySelector('[name="amount"]');
    const result=box.querySelector('output');
    function estimate() {
      const t=(en,zh)=>document.documentElement.lang.startsWith('zh') ? zh : en;
      const us=region.value==='us';
      box.querySelector('[data-us-amount]').hidden=!us;
      if (!us) {
        result.textContent=region.value==='other'
          ? t('Ships from mainland China. Rates and transit times depend on your address and the carrier route.', '从中国内地发货。运费和时效取决于收货地址和承运商线路。')
          : region.value==='unavailable' ? t('No service or shipping quote for this address.', '该地址不在配送范围内，无法报价。')
          : t('Confirm the country and postal code with support before estimating shipping.', '请先联系客服核实国家和邮编。');
        return;
      }
      const raw=input.value.trim();
      if (!/^(?:\d{1,8}|\d{1,3}(?:,\d{3}){1,2})(?:\.\d{1,2})?$/.test(raw)) {
        result.textContent=t('Enter the subtotal before tax and shipping, with up to two decimal places.', '请输入不含税费和运费的折后商品小计，最多两位小数。');
        return;
      }
      const [dollars, cents='']=raw.replaceAll(',','').split('.');
      const amount=Number(dollars)*100 + Number(cents.padEnd(2,'0'));
      const fee=amount>=100000 ? 0 : orderType?.value==='accessories' ? 2000 : 6000;
      const format=n=>new Intl.NumberFormat('en-US',{style:'currency', currency:'USD'}).format(n/100);
      result.textContent=t('Estimated shipping '+format(fee)+' · Total before tax '+format(amount+fee),
        '预计运费 '+format(fee)+' · 税前合计 '+format(amount+fee));
    }
    box.hidden=false;
    box.addEventListener('input',estimate);
    window.addEventListener('v7:language',estimate);
    estimate();
  }

  // A link click is never a registration. Only a first, confirmed receipt qualifies.
  document.addEventListener('submit', async event => {
    const form=event.target;
    if (!form.matches('[data-notify]')) return;
    event.preventDefault();
    const button=form.querySelector('button');
    if (button.disabled || !form.reportValidity()) return;
    const option=selected();
    const status=form.querySelector('[role=status]');
    button.disabled=true;
    status.textContent='Checking…';
    try {
      const response=await fetch(form.action,{
        method:'POST', headers:{'Content-Type':'application/json'}, mode:'same-origin',
        signal:AbortSignal.timeout(10000),
        body: JSON.stringify({email:form.elements.email.value,consent:form.elements.consent.checked,kit:option.dataset.kit,source})
      });
      const result=await response.json();
      if (response.status===201 && result.status==='recorded') {
        status.textContent='Saved in the local test inbox. No email was sent.';
        emit('notification_signup',source,option);
      } else if (response.status===200 && result.status==='duplicate') {
        status.textContent='Already recorded in this local test. No email was sent.';
      } else throw new Error('No confirmed receipt');
    } catch {
      status.textContent='No confirmation received. Check your test address and try again.';
    } finally { button.disabled=false; }
  });
})();
