import { homeLanguage, mountHomeSection } from './hb-home-editor.js';

const conversation = [
  {
    prompt: ['Remember, I like cycling.', '记住，我喜欢骑车。'],
    reply: ['Got it.', '记住了。'],
    preference: ['cycling', '骑车'],
  },
  {
    prompt: ["It's Sunday morning.", '今天是星期天，刚起床。'],
    reply: ['Any plans?', '今天有什么安排？'],
  },
  {
    prompt: ['What should I do today?', '你推荐我今天做什么？'],
    reply: ([en, zh]) => [`A bike ride? You said you like ${en}.`, `要不要去${zh}？你说过你喜欢${zh}。`],
  },
];

const careActions = {
  feed: { changes: { feed: 28 }, mood: ['Content', '满足'] },
  play: { changes: { play: 25 }, mood: ['Happy', '开心'] },
  rest: { changes: { rest: 20, energy: 36, drowsiness: -24 }, mood: ['Calm', '平静'] },
};

const moveActions = {
  dance: { energy: -16, drowsiness: 10 },
  moonwalk: { energy: -14, drowsiness: 8 },
  wave: { energy: -7, drowsiness: 4 },
  stretch: { energy: -9, drowsiness: 5 },
  bow: { energy: -11, drowsiness: 6 },
  handstand: { energy: -22, drowsiness: 15 },
};

mountHomeSection('[data-home-action]', (root, scope) => {
  const tabs = [...root.querySelectorAll('[data-glance-tab]')];
  const tablist = root.querySelector('[role="tablist"]');
  const stacked = matchMedia('(max-width: 900px)');
  const panels = [...root.querySelectorAll('[data-glance-panel]')];
  const model = root.querySelector('[data-glance-model]');
  const poster = model.querySelector('.hb-glance-poster');
  const studioPoster = poster.getAttribute('src');
  const scenes = [...root.querySelectorAll('[data-glance-scene]')];
  const photos = [...root.querySelectorAll('[data-glance-photo]')];
  const log = root.querySelector('[data-glance-log]');
  const thinkingStatus = root.querySelector('[data-glance-thinking-status]');
  const next = root.querySelector('[data-glance-next]');
  const send = root.querySelector('[data-glance-send]');
  const moodText = root.querySelector('[data-glance-mood]');
  const result = root.querySelector('[data-glance-result]');
  const buttons = [...root.querySelectorAll('[data-glance-care]')];
  const moves = [...root.querySelectorAll('[data-glance-move]')];
  const stats = [...root.querySelectorAll('[data-glance-stat]')].map(row => ({
    key: row.dataset.glanceStat,
    row,
    meter: row.querySelector('[role="progressbar"]'),
    value: row.querySelector('.hb-glance-value'),
    label: row.querySelector('dt'),
  }));
  const scores = Object.fromEntries(stats.map(({ key, meter }) => [key, Number(meter.getAttribute('aria-valuenow'))]));

  let locale = homeLanguage();
  let activeTab = tabs[0];
  let scene = 'studio';
  let stage;
  let remembered = [];
  let preference;
  let replyTimer = 0;
  let thinkingTimer = 0;
  let typing;
  let careTimer = 0;
  let careRun = 0;
  let pendingCare = '';
  let lastCare;
  const copy = (en, zh) => locale === 'zh' ? zh : en;
  const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)');
  const bounded = score => Math.max(0, Math.min(100, score));
  const syncInteraction = () => stage?.setInteracting?.(Boolean(replyTimer || pendingCare));

  function applyScene() {
    const atHome = activeTab.dataset.glanceTab === 'compact' && scene === 'home';
    root.dataset.scene = atHome ? 'home' : 'studio';
    for (const button of scenes) {
      button.setAttribute('aria-pressed', String(button.dataset.glanceScene === scene));
    }
    for (const photo of photos) {
      const visible = photo.dataset.glancePhoto === scene;
      if (visible && !photo.hasAttribute('src')) photo.src = photo.dataset.src;
      photo.hidden = !visible;
    }
    stage?.setAtHome(atHome);
    if (model.dataset.glanceFallback === 'true') poster.src = atHome ? poster.dataset.posterHome : studioPoster;
  }

  function showLatestMessage(smooth = false) {
    if (activeTab.dataset.glanceTab !== 'memory') return;
    const animate = smooth && !reduceMotion.matches && document.documentElement.dataset.reduce !== 'true';
    log.scrollTo({ top: log.scrollHeight, behavior: animate ? 'smooth' : 'instant' });
  }

  function appendMessage(line, fromUser, finalReply = false) {
    const bubble = document.createElement('p');
    bubble.className = 'hb-glance-message';
    bubble.classList.toggle('is-user', fromUser);
    bubble.classList.toggle('is-final', finalReply);
    const speaker = document.createElement('span');
    speaker.className = 'hb-glance-sr';
    speaker.textContent = fromUser ? copy('You: ', '你：') : 'Sirius: ';
    bubble.append(speaker, copy(...line));
    if (typing?.isConnected) {
      typing.replaceWith(bubble);
      typing = undefined;
    } else {
      log.append(bubble);
    }
    showLatestMessage(true);
  }

  function showTyping() {
    typing = document.createElement('p');
    typing.className = 'hb-glance-message is-typing';
    typing.setAttribute('aria-hidden', 'true');
    for (let dot = 0; dot < 3; dot++) typing.append(document.createElement('span'));
    log.append(typing);
    thinkingStatus.textContent = copy('Sirius is thinking…', 'Sirius 正在思考…');
    showLatestMessage(true);
  }

  function updateSend() {
    send.disabled = Boolean(replyTimer) || remembered.length === conversation.length;
    next.textContent = !replyTimer && remembered.length < conversation.length ? copy(...conversation[remembered.length].prompt) : '';
  }

  function sendPrompt() {
    if (send.disabled) return;
    const index = remembered.length;
    const turn = conversation[index];
    appendMessage(turn.prompt, true);
    thinkingTimer = window.setTimeout(() => {
      thinkingTimer = 0;
      showTyping();
      if (activeTab.dataset.glanceTab === 'memory') stage?.react('think');
    }, 150);
    replyTimer = window.setTimeout(() => {
      replyTimer = 0;
      thinkingStatus.textContent = '';
      if (turn.preference) preference = turn.preference;
      const reply = typeof turn.reply === 'function' ? turn.reply(preference) : turn.reply;
      remembered.push({ prompt: turn.prompt, reply });
      appendMessage(reply, false, index === conversation.length - 1);
      updateSend();
      if (activeTab.dataset.glanceTab === 'memory') stage?.react('memory');
      syncInteraction();
    }, 1420);
    syncInteraction();
    updateSend();
  }

  function retryConversation() {
    clearTimeout(replyTimer);
    clearTimeout(thinkingTimer);
    replyTimer = 0;
    thinkingTimer = 0;
    thinkingStatus.textContent = '';
    typing = undefined;
    remembered = [];
    preference = undefined;
    log.replaceChildren();
    updateSend();
    stage?.reset();
    syncInteraction();
  }

  function canApply(changes) {
    return Object.entries(changes).some(([key, change]) => bounded(scores[key] + change) !== scores[key]);
  }

  function renderCare() {
    for (const { key, row, meter, value } of stats) {
      const score = scores[key];
      meter.setAttribute('aria-valuenow', String(score));
      meter.style.setProperty('--glance-progress', score + '%');
      value.textContent = score + '%';
      row.toggleAttribute('data-changed', Boolean(lastCare?.changed.includes(key)));
    }
    for (const button of buttons) {
      const key = button.dataset.glanceCare;
      const full = !canApply(careActions[key].changes);
      button.disabled = Boolean(pendingCare) || full;
      button.toggleAttribute('data-changed', (pendingCare || lastCare?.key) === key);
      button.textContent = full ? copy('Full', '已满') : button.dataset[locale === 'zh' ? 'glanceZh' : 'glanceEn'];
      if (full) button.setAttribute('aria-label', button.dataset[locale === 'zh' ? 'glanceZh' : 'glanceEn'] + ' · ' + copy('Full', '已满'));
      else button.removeAttribute('aria-label');
    }
    for (const button of moves) {
      const key = button.dataset.glanceMove;
      const tired = scores.energy < -moveActions[key].energy;
      button.disabled = Boolean(pendingCare) || !stage?.canReact?.(key) || tired;
      button.toggleAttribute('data-playing', pendingCare === key);
      const label = button.dataset[locale === 'zh' ? 'glanceLabelZh' : 'glanceLabelEn'];
      button.title = tired ? label + copy(' · Needs rest', ' · 需要休息') : label;
      button.setAttribute('aria-label', button.title);
    }
    moodText.textContent = lastCare ? copy(...lastCare.mood) : copy('Curious', '好奇');
    const feedback = lastCare ? stats.filter(({ key }) => lastCare.changed.includes(key))
      .map(({ key, label }) => label.textContent + ' ' + scores[key] + '%').join(', ') : '';
    if (result.textContent !== feedback) result.textContent = feedback;
  }

  function commitCare(key, changes, mood) {
    const changed = [];
    for (const [metric, delta] of Object.entries(changes)) {
      const nextScore = bounded(scores[metric] + delta);
      if (scores[metric] !== nextScore) changed.push(metric);
      scores[metric] = nextScore;
    }
    lastCare = { key, changed, mood };
    pendingCare = '';
    renderCare();
    syncInteraction();
  }

  function performCare(button) {
    if (button.disabled) return;
    const key = button.dataset.glanceCare;
    pendingCare = key;
    renderCare();
    syncInteraction();
    stage?.react(key);
    careTimer = window.setTimeout(() => {
      careTimer = 0;
      commitCare(key, careActions[key].changes, careActions[key].mood);
    }, 460);
  }

  async function performMove(button) {
    if (button.disabled) return;
    const key = button.dataset.glanceMove;
    const run = ++careRun;
    pendingCare = key;
    renderCare();
    syncInteraction();
    const completed = await stage.react(key).catch(() => false);
    if (scope.signal.aborted || run !== careRun) return;
    if (completed) commitCare(key, moveActions[key], ['Happy', '开心']);
    else cancelCare();
  }

  function cancelCare() {
    careRun++;
    clearTimeout(careTimer);
    careTimer = 0;
    pendingCare = '';
    renderCare();
    syncInteraction();
  }

  function activate(tab) {
    if (tab === activeTab) return;
    if (pendingCare) cancelCare();
    stage?.reset();
    activeTab = tab;
    for (const item of tabs) {
      item.tabIndex = item === tab ? 0 : -1;
      item.setAttribute('aria-selected', String(item === tab));
    }
    for (const panel of panels) panel.hidden = panel.dataset.glancePanel !== tab.dataset.glanceTab;
    applyScene();
    if (tab.dataset.glanceTab === 'memory' && typing?.isConnected) stage?.react('think');
    showLatestMessage();
  }

  function translate(language) {
    locale = language === 'zh' ? 'zh' : 'en';
    const suffix = locale === 'zh' ? 'Zh' : 'En';
    for (const node of root.querySelectorAll('[data-glance-en]')) node.textContent = node.dataset['glance' + suffix];
    for (const node of root.querySelectorAll('[data-glance-label-en]')) node.setAttribute('aria-label', node.dataset['glanceLabel' + suffix]);
    for (const photo of photos) photo.alt = photo.dataset['glanceAlt' + suffix];
    const wasTyping = typing?.isConnected;
    typing = undefined;
    log.replaceChildren();
    remembered.forEach((turn,index) => {
      appendMessage(turn.prompt, true);
      appendMessage(turn.reply, false, index === conversation.length - 1);
    });
    if (replyTimer) appendMessage(conversation[remembered.length].prompt, true);
    if (wasTyping) showTyping();
    updateSend();
    renderCare();
  }

  for (const [index, tab] of tabs.entries()) {
    scope.on(tab, 'click', () => activate(tab));
    scope.on(tab, 'keydown', event => {
      if (stacked.matches && (event.key === 'ArrowUp' || event.key === 'ArrowDown')) return;
      if (!stacked.matches && (event.key === 'ArrowLeft' || event.key === 'ArrowRight')) return;
      const target = {
        ArrowUp: (index + tabs.length - 1) % tabs.length,
        ArrowLeft: (index + tabs.length - 1) % tabs.length,
        ArrowDown: (index + 1) % tabs.length,
        ArrowRight: (index + 1) % tabs.length,
        Home: 0,
        End: tabs.length - 1,
      }[event.key];
      if (target === undefined) return;
      event.preventDefault();
      activate(tabs[target]);
      tabs[target].focus({ preventScroll: true });
    });
  }
  const syncOrientation = () => tablist.setAttribute('aria-orientation', stacked.matches ? 'horizontal' : 'vertical');
  scope.on(stacked, 'change', syncOrientation);
  syncOrientation();
  for (const button of scenes) scope.on(button, 'click', () => {
    scene = button.dataset.glanceScene;
    applyScene();
  });
  for (const button of buttons) scope.on(button, 'click', () => performCare(button));
  for (const button of moves) scope.on(button, 'click', () => void performMove(button));
  scope.on(send, 'click', sendPrompt);
  scope.on(root.querySelector('[data-glance-retry]'), 'click', retryConversation);
  scope.on(document, 'sirius-site-language', event => translate(event.detail?.language));
  scope.cleanup(() => {
    clearTimeout(replyTimer);
    clearTimeout(thinkingTimer);
    clearTimeout(careTimer);
    stage?.dispose();
  });
  function usePoster() {
    if (scope.signal.aborted) return;
    model.dataset.glanceFallback = 'true';
    applyScene();
  }
  const stageLoader = new IntersectionObserver(async ([entry]) => {
    if (!entry.isIntersecting) return;
    stageLoader.disconnect();
    try {
      const { mountHomeGlanceStage } = await import('./hb-home-glance-stage.js?v=5eee3b1c6588');
      if (!scope.signal.aborted) {
        stage = mountHomeGlanceStage(model);
        applyScene();
        syncInteraction();
        if (!await stage.ready) usePoster();
        else if (!scope.signal.aborted) renderCare();
      }
    } catch {
      usePoster();
    }
  }, { rootMargin: '450px' });
  scope.observe(stageLoader, model);
  translate(locale);
});
