(() => {
"use strict";
const researchRoot = document.querySelector('[data-hb-research="species"]');
if (!researchRoot) return;
const researchLocaleKey = 'hengbot.research.locale.v1';
const researchLocales = ['zh', 'en'];
const speciesStrings = {
  previewNotice: ['概念预览。当前未开放提交反馈。', 'Concept preview. Feedback is not open yet.'],
  previewOnly: ['当前未开放提交反馈。', 'Feedback is not open yet.'],
  pageTitle: ['新物种探索 · HENGBOT', 'Exploring New Species · HENGBOT'],
  skipLink: ['跳到新物种', 'Skip to new species'],
  brandHome: ['HENGBOT 调研首页', 'HENGBOT research home'],
  siteNav: ['调研导航', 'Research navigation'],
  coCreation: ['Sirius 共创', 'Sirius Owner Feedback'],
  coCreationCompact: ['Sirius 共创', 'Owner Feedback'],
  newSpecies: ['新物种探索', 'Explore New Companions'],
  newSpeciesCompact: ['新物种', 'New Companions'],
  locale: ['页面语言', 'Page language'],
  heroTitle: ['新物种探索', 'Exploring new species.'],
  concepts: ['新物种概念', 'New species concepts'],
  noneOfThese: ['没有喜欢的物种？', 'None of these?'],
  suggestSpecies: ['推荐一个新物种', 'Suggest a species'],
  closeDetails: ['关闭物种详情', 'Close species details'],
  closeSuggestion: ['关闭物种推荐', 'Close suggestion form'],
  imageViews: ['查看概念插图', 'Concept image views'],
  appearance: ['完整外观', 'Appearance'],
  everydayScene: ['生活场景', 'Everyday scene'],
  conceptIllustration: ['概念插图', 'Concept illustration'],
  commentLabel: ['留言', 'Your comment'],
  commentPlaceholder: ['例：我喜欢它的外形，想用它做桌面迷宫，但希望它能静音。', 'Example: I like how it looks. I’d build it a desk maze, but I’d want it to be quiet.'],
  submitComment: ['提交评论', 'Post comment'],
  myComments: ['我在此浏览器的留言', 'My comments in this browser'],
  suggestionName: ['物种名称', 'Species name'],
  suggestionNamePlaceholder: ['例：乌鸦', 'Example: Crow'],
  suggestionText: ['留言', 'Your idea'],
  suggestionTextPlaceholder: ['你希望它怎么和你互动？', 'How would you want it to interact with you?'],
  attachmentLabel: ['图片或视频', 'Photos or videos'],
  optional: ['选填', 'Optional'],
  chooseFiles: ['选择文件', 'Choose files'],
  attachmentHint: ['支持 JPG、PNG、GIF、WebP、AVIF、MP4、WebM、MOV，最多 3 个文件，单个不超过 12 MiB，总计不超过 24 MiB。', 'JPG, PNG, GIF, WebP, AVIF, MP4, WebM or MOV. Up to 3 files, 12 MiB per file and 24 MiB total.'],
  selectedFiles: ['已选文件', 'Selected files'],
  submitSuggestion: ['提交推荐', 'Submit suggestion'],

  actions: ['{name}互动', 'Actions for {name}'],
  like: ['点赞', 'Like'],
  unlike: ['取消点赞', 'Unlike'],
  comment: ['评论', 'Comment'],
  share: ['分享', 'Share'],
  likeLabel: ['点赞：{name}（{count}）', 'Like {name} ({count})'],
  unlikeLabel: ['取消点赞：{name}（{count}）', 'Unlike {name} ({count})'],
  commentActionLabel: ['评论：{name}（{count}）', 'Comment on {name} ({count})'],
  shareLabel: ['分享：{name}', 'Share {name}'],
  appearanceAlt: ['{name}的完整外观概念图', 'Appearance concept for {name}'],
  commentNudge: ['也说说你为什么喜欢它？', 'Want to tell us why you like it?'],
  writeComment: ['写评论', 'Write a comment'],
  retry: ['重试', 'Retry'],
  commentRequired: ['请先写点想法。', 'Please write a comment first.'],
  sending: ['正在提交…', 'Submitting…'],
  commentPosted: ['评论已提交。', 'Comment posted.'],
  copiedLink: ['已复制可直达这个物种的链接。', 'Link copied. It opens this species directly.'],
  copyLink: ['复制这个物种的链接', 'Copy the link to this species'],
  remove: ['移除', 'Remove'],
  removeFile: ['移除 {name}', 'Remove {name}'],
  fileSize: ['{name} · {size} KiB', '{name} · {size} KiB'],
  tooManyFiles: ['最多可以添加 3 个文件。', 'Add up to 3 files.'],
  invalidFiles: ['请选择支持的图片或视频，单个不超过 12 MiB，总计不超过 24 MiB。', 'Choose supported images or videos, up to 12 MiB each and 24 MiB total.'],
  attachmentRead: ['附件未读完，请重新选择后重试。', 'We couldn’t read an attachment. Select it again to retry.'],
  suggestionRequired: ['请填写物种名称和留言。', 'Enter a species name and a note.'],
  suggestionPosted: ['已收到你推荐的物种。', 'We received your suggestion.'],

  networkFailure: ['暂时连不上反馈服务，请重试。', 'Couldn’t reach the feedback service. Please try again.'],
  serviceUnavailable: ['反馈服务暂时不可用，请重试。', 'Feedback is temporarily unavailable. Please try again.'],
  saveFailure: ['没有保存成功，请重试。', 'Your feedback wasn’t saved. Please try again.'],
  incompleteReply: ['反馈服务没有返回完整结果，请重试。', 'The feedback service returned an incomplete response. Please try again.'],
  localOnly: ['请通过本机预览提交。', 'Submit your feedback from the local preview.'],
  invalidVisitor: ['访客标识无效，请重新打开页面。', 'Your browser session couldn’t be identified. Reopen the page and try again.'],
  invalidSpecies: ['请选择一个有效的物种。', 'Choose a species from this gallery.'],
  fileType: ['不支持附件「{file}」。请选择支持的图片或视频。', '“{file}” isn’t supported. Choose one of the listed image or video formats.'],
  fileTooLarge: ['附件「{file}」超过 12 MiB。', '“{file}” exceeds 12 MiB.'],
  allFilesTooLarge: ['附件总大小不能超过 24 MiB。', 'Attachments can’t exceed 24 MiB in total.'],
  fileName: ['附件文件名无效，请重命名后重试。', 'Rename the attachment and try again.'],
  invalidFile: ['无法读取附件「{file}」。请重新选择。', 'Couldn’t read “{file}”. Choose it again.'],
  invalidText: ['反馈文字包含无法保存的字符或超出长度限制。', 'Some characters couldn’t be saved, or the text is too long.'],
};
const speciesEnglish = {
  turtle: ['Desk tortoise', 'Imagine it peeking out and taking slow steps along a path you build.', 'A robotic tortoise on a wooden balcony path beside an older adult'],
  piglet: ['Piglet', 'Lift a leaf together and find what’s hidden in its miniature forest.', 'A spotted robotic piglet nudging a felt leaf as a child watches'],
  beetle: ['Modular beetle', 'Swap the horns and see how its look and responses could change.', 'A tabletop robotic beetle and its interchangeable horns'],
  fox: ['Fox', 'Imagine a studio companion that responds to objects you show it.', 'A pink robotic fox looking up at a fabric swatch at a worktable'],
  panda: ['Panda', 'Make a little room at your desk for quiet company.', 'A concept of the robotic panda in an everyday scene'],
  otter: ['Otter', 'Push small pebbles together in a miniature dry creek.', 'A robotic otter and a family beside a tabletop dry creek'],
  'hermit-crab': ['Crab', 'Picture it sidestepping, raising a claw and navigating a tabletop course.', 'A robotic crab picking up a disc in a dry tide pool diorama'],
  cat: ['Cat', 'Imagine a reading companion with familiar colors and markings.', 'A lilac gray robotic ragdoll cat beside a reading nook'],
  dog: ['Dog', 'Imagine a dachshund that peeks over the edge and comes a little closer.', 'A concept of the robotic dachshund in a home setting'],
  tyrannosaurus: ['T. rex', 'Build a small course and imagine how it might step over each obstacle.', 'An early concept of the robotic T. rex crossing a tabletop obstacle'],
  hamster: ['Hamster', 'Imagine a tiny companion that helps look for things by your earbuds case.', 'An everyday scene with the pocket-sized robotic hamster'],
  mouse: ['Pocket mouse', 'Picture a companion you can carry that has a little home of its own.', 'A concept of the robotic pocket mouse in its miniature home'],
};

function isResearchLocale(value) {
  return researchLocales.includes(value);
}

function storedResearchLocale() {
  try {
    const value = localStorage.getItem(researchLocaleKey);
    return isResearchLocale(value) ? value : 'en';
  } catch { return 'en'; }
}

function rememberResearchLocale(value) {
  try { localStorage.setItem(researchLocaleKey, value); } catch {}
}

const requestedResearchLocale = new URL(location.href).searchParams.get('lang');
let researchLocale = isResearchLocale(requestedResearchLocale) ? requestedResearchLocale : storedResearchLocale();
if (isResearchLocale(requestedResearchLocale)) rememberResearchLocale(researchLocale);

function speciesText(key, values = {}) {
  if (!key) return '';
  return speciesStrings[key][researchLocale === 'en' ? 1 : 0].replace(/\{(\w+)\}/g, (_, field) => values[field] ?? '');
}

function localConcept(concept) {
  if (researchLocale === 'zh') return concept;
  const [name, note, sceneAlt] = speciesEnglish[concept.id];
  return { id: concept.id, name, note, sceneAlt };
}

class FeedbackTextError extends Error {
  constructor(key, values) {
    super(key);
    this.values = values;
  }
}

function feedbackResponseError(detail, status) {
  const message = typeof detail === 'string' ? detail : '';
  const fileError = message.match(/^附件「(.+)」(.*)$/);
  const unreadableFile = message.match(/^无法读取附件「(.+)」/);
  if (unreadableFile) return new FeedbackTextError('invalidFile', { file: unreadableFile[1] });
  if (fileError) {
    const [, file, issue] = fileError;
    const key = issue.includes('12 MiB') ? 'fileTooLarge' : issue.startsWith('为空') ? 'invalidFile' : 'fileType';
    return new FeedbackTextError(key, { file });
  }
  if (status === 413) return new FeedbackTextError('allFilesTooLarge');
  if (status === 403 || message.includes('本机预览')) return new FeedbackTextError('localOnly');
  if (message.includes('访客标识')) return new FeedbackTextError('invalidVisitor');
  if (message.includes('有效的物种')) return new FeedbackTextError('invalidSpecies');
  if (message.includes('3 个附件')) return new FeedbackTextError('tooManyFiles');
  if (message.includes('文件名')) return new FeedbackTextError('fileName');
  if (message.includes('附件格式')) return new FeedbackTextError('invalidFiles');
  if (/超过 \d+ 个字符|无法保存的字符/.test(message)) return new FeedbackTextError('invalidText');
  return new FeedbackTextError('saveFailure');
}

function feedbackMessage(content) {
  if (!content || typeof content === 'string') return speciesText(content);
  if (content instanceof FeedbackTextError) return speciesText(content.message, content.values);
  return speciesText('saveFailure');
}

const specimen = [
  { id: 'turtle', name: '桌面陆龟', note: '把探头、慢行和可搭建的小路放在一起试。', sceneAlt: '机器人陆龟和长者在阳台的木板步道旁' },
  { id: 'piglet', name: '小奶猪', note: '在桌面小林地里拱开叶片，找出藏好的东西。', sceneAlt: '一只斑点机器小猪用鼻尖拱起毡叶，孩子在旁边观察' },
  { id: 'beetle', name: '换甲兜虫', note: '换一副角件，试试不同的外观和回应。', sceneAlt: '桌面甲虫与可更换的头角，成人拿着备用角件' },
  { id: 'fox', name: '狐狸', note: '在你的创作桌边，试着回应你递过来的物件。', sceneAlt: '概念图，粉狐在创作桌上抬头看向一片布料色样' },
  { id: 'panda', name: '熊猫', note: '给桌边留一处温和、安静的陪伴。', sceneAlt: '竹间团子熊猫的生活场景构想' },
  { id: 'otter', name: '水獭', note: '一起在桌上的旱式小溪里推圆石。', sceneAlt: '机器水獭和家人在桌面旱式溪流托盘旁' },
  { id: 'hermit-crab', name: '螃蟹', note: '横移、举钳，用桌面地形玩小挑战。', sceneAlt: '小螃蟹在干式潮池造景上用钳子拾起圆片' },
  { id: 'cat', name: '猫', note: '从熟悉的花色出发，想象一个阅读搭子。', sceneAlt: '丁香灰布偶猫陪人在阅读桌边的构想' },
  { id: 'dog', name: '犬', note: '一只可以在桌边探头、贴近你的腊肠狗。', sceneAlt: '腊肠 · 贴贴长条的居家场景构想' },
  { id: 'tyrannosaurus', name: '霸王龙', note: '让你布置桌面路线，看看它怎么过小障碍。', sceneAlt: '曜脊霸王龙早期的桌面跨越障碍概念图' },
  { id: 'hamster', name: '仓鼠', note: '在耳机盒旁放一位小小的寻物伙伴。', sceneAlt: '仓鼠 · 籽间小客的生活场景构想' },
  { id: 'mouse', name: '口袋小鼠', note: '想象一个能随身带，也有自己小窝的伙伴。', sceneAlt: '口袋小鼠的小天地场景构想' },
];

const byId = new Map(specimen.map(concept => [concept.id, concept]));
const researchImages = JSON.parse(researchRoot.querySelector('[data-hb-research-images]').textContent);
const pageTone = () => document.documentElement.dataset.theme === 'dev' ? 'dark' : 'light';
const imgPath = (id, view) => researchImages[id][view][pageTone()];
const feedbackApi = researchRoot.dataset.hbResearchApi;
const icons = {
  like: '<path class="heart" d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78Z"/>',
  comment: '<path d="M21 11.5a8.4 8.4 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.4 8.4 0 0 1-3.8-.9L3 21l1.9-5.7a8.4 8.4 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.4 8.4 0 0 1 3.8-.9h.5a8.5 8.5 0 0 1 8 8v.5Z"/>',
  share: '<path d="M12 15V3m-4 4 4-4 4 4M5 12v7a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-7"/>',
  close: '<path d="m6 6 12 12M18 6 6 18"/>',
};
const svg = name => '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + icons[name] + '</svg>';

const concepts = researchRoot.querySelector('#concepts');
const detail = researchRoot.querySelector('#species-detail');
const detailName = researchRoot.querySelector('#detail-name');
const detailImage = researchRoot.querySelector('#detail-image');
const detailNote = researchRoot.querySelector('#detail-note');
const detailActions = researchRoot.querySelector('#detail-actions');
const commentForm = researchRoot.querySelector('#comment-form');
const commentText = researchRoot.querySelector('#comment-text');
const commentStatus = researchRoot.querySelector('#comment-status');
const ownComments = researchRoot.querySelector('#own-comments');
const commentsList = researchRoot.querySelector('#own-comments-list');
const suggestionOpen = researchRoot.querySelector('#suggestion-open');
const suggestDialog = researchRoot.querySelector('#suggestion-dialog');
const suggestForm = researchRoot.querySelector('#suggestion-form');
const suggestionStatus = researchRoot.querySelector('#suggestion-status');
const attachmentInput = researchRoot.querySelector('#attachment-input');
const attachmentPick = researchRoot.querySelector('#attachment-pick');
const attachmentList = researchRoot.querySelector('#attachment-list');
const toast = researchRoot.querySelector('#toast');
const toastMessage = researchRoot.querySelector('#toast-message');
const toastAction = researchRoot.querySelector('#toast-action');
const prefersReducedMotion = matchMedia('(prefers-reduced-motion: reduce)');

const emptyFeedback = { likes: {}, liked: [], commentCounts: {}, comments: {} };
let feedback = emptyFeedback;
const pendingLikes = new Map();
const sendingLikes = new Set();
const pendingComments = new Set();
const commentDrafts = new Map();
const statusMessages = new Map();
let activeSpecies = null;
let activeImageView = 'hero';
let savedScroll = 0;
let opener = null;
let modalClosing = false;
let modalAnimation = null;
let toastTimer;
let toastContent;
let uploadFiles = [];
let queue = Promise.resolve();

function visitorId() {
  const key = 'hengbot.species-feedback.visitor.v1';
  try {
    const saved = localStorage.getItem(key);
    if (saved && /^[a-f\d-]{36}$/i.test(saved)) return saved;
    const id = crypto.randomUUID();
    localStorage.setItem(key, id);
    return id;
  } catch {
    return crypto.randomUUID();
  }
}
const visitor = feedbackApi ? visitorId() : null;

function actionButtons(concept) {
  return ['like', 'comment', 'share'].map(action =>
    '<button class="icon-button" type="button" data-action="' + action + '" data-species="' + concept.id +
    '"' + (action === 'like' ? ' aria-pressed="false"' : '') + '>' + svg(action) +
    (action === 'share' ? '' : '<span class="count" hidden aria-hidden="true"></span>') + '</button>'
  ).join('');
}

concepts.innerHTML = specimen.map((concept, index) => `
  <article class="concept" data-concept="${concept.id}">
    <button type="button" class="concept-open" data-open="${concept.id}" aria-haspopup="dialog">
      <span class="concept-media"><img src="${imgPath(concept.id, 'hero')}" alt="" width="1500" height="1000" decoding="async"${index < 4 ? '' : ' loading="lazy"'}></span>
      <span class="concept-name">${localConcept(concept).name}</span>
    </button>
    <div class="concept-actions" role="group">${actionButtons(concept)}</div>
  </article>`
).join('');

// Reuse the open detail and its selected view across an appearance change.
const sketchTone = new MutationObserver(() => {
  for (const card of concepts.querySelectorAll('[data-concept]')) {
    card.querySelector('.concept-media img').src = imgPath(card.dataset.concept, 'hero');
  }
  if (activeSpecies && detail.open) detailImage.src = imgPath(activeSpecies, activeImageView);
});
sketchTone.observe(document.documentElement, {attributes:true, attributeFilter:['data-theme']});

for (const close of researchRoot.querySelectorAll('[data-close]')) close.innerHTML = svg('close');


async function request(payload) {
  if (!feedbackApi) throw new FeedbackTextError('previewOnly');
  const url = new URL(feedbackApi, location.href);
  if (url.origin !== location.origin) throw new FeedbackTextError('localOnly');
  if (!payload) url.searchParams.set('visitor', visitor);
  const response = await fetch(url, {
    method: payload ? 'POST' : 'GET',
    headers: payload ? { 'Content-Type': 'application/json' } : { Accept: 'application/json' },
    body: payload ? JSON.stringify({ visitor, ...payload }) : undefined,
    cache: 'no-store',
    signal: AbortSignal.timeout(35000),
  }).catch(() => { throw new FeedbackTextError('networkFailure'); });
  let data;
  try { data = await response.json(); }
  catch { throw new FeedbackTextError('serviceUnavailable'); }
  if (!response.ok) throw feedbackResponseError(data.error, response.status);
  if (!Array.isArray(data.liked) || !data.likes || !data.commentCounts || !data.comments) {
    throw new FeedbackTextError('incompleteReply');
  }
  feedback = data;
  updateFeedback();
  return data;
}

function enqueue(payload) {
  const result = queue.then(() => request(payload));
  queue = result.catch(() => {});
  return result;
}

function setCount(button, count) {
  const label = button.querySelector('.count');
  label.hidden = !count;
  label.textContent = count ? String(count) : '';
}

function updateFeedback() {
  for (const button of researchRoot.querySelectorAll('[data-action]')) {
    const id = button.dataset.species;
    const { name } = localConcept(byId.get(id));
    const action = button.dataset.action;
    if (action === 'like') {
      const stored = feedback.liked.includes(id);
      const current = pendingLikes.get(id) ?? stored;
      const count = Math.max(0, (Number(feedback.likes[id]) || 0) + Number(current) - Number(stored));
      button.setAttribute('aria-pressed', String(current));
      button.setAttribute('aria-label', speciesText(current ? 'unlikeLabel' : 'likeLabel', { name, count }));
      button.title = speciesText(current ? 'unlike' : 'like');
      setCount(button, count);
    } else if (action === 'comment') {
      const count = Number(feedback.commentCounts[id]) || 0;
      button.setAttribute('aria-label', speciesText('commentActionLabel', { name, count }));
      button.title = speciesText('comment');
      setCount(button, count);
    } else {
      button.setAttribute('aria-label', speciesText('shareLabel', { name }));
      button.title = speciesText('share');
    }
  }
  if (!activeSpecies) return;
  commentsList.replaceChildren();
  const myComments = feedback.comments[activeSpecies] || [];
  for (const item of myComments) {
    const li = document.createElement('li');
    li.textContent = item.text;
    commentsList.append(li);
  }
  ownComments.hidden = !myComments.length;
}

function setStatus(element, message, error = false) {
  statusMessages.set(element, message);
  element.textContent = feedbackMessage(message);
  element.toggleAttribute('data-error', error);
}

function hideToast() {
  clearTimeout(toastTimer);
  toast.hidden = true;
  toastContent = null;
  toastAction.onclick = null;
}

function showToast(message, action) {
  hideToast();
  const modal = researchRoot.querySelector('dialog[open]');
  (modal || researchRoot).append(toast);
  toastContent = { message, action };
  toastMessage.textContent = feedbackMessage(message);
  toastAction.hidden = !action;
  if (action) {
    toastAction.textContent = speciesText(action.label);
    toastAction.onclick = () => {
      hideToast();
      action.run();
    };
  }
  toast.hidden = false;
  if (!prefersReducedMotion.matches) {
    toast.animate([{ opacity: 0, transform: 'translateY(9px)' }, { opacity: 1, transform: 'none' }], {
      duration: 240,
      easing: 'cubic-bezier(.22,1,.36,1)',
    });
  }
  toastTimer = setTimeout(hideToast, action ? 6400 : 3200);
}

async function toggleLike(id, button, next) {
  if (!feedbackApi) {
    showToast('previewOnly');
    return;
  }
  const nextValue = next ?? !(pendingLikes.get(id) ?? feedback.liked.includes(id));
  pendingLikes.set(id, nextValue);
  updateFeedback();
  if (nextValue && button?.isConnected && !prefersReducedMotion.matches) {
    button.querySelector('svg').animate([{ transform: 'scale(.84)' }, { transform: 'scale(1.24)' }, { transform: 'scale(1)' }], {
      duration: 380,
      easing: 'cubic-bezier(.22,1,.36,1)',
    });
  }
  if (sendingLikes.has(id)) return;
  sendingLikes.add(id);
  let lastSent;
  try {
    while (pendingLikes.get(id) !== feedback.liked.includes(id)) {
      lastSent = pendingLikes.get(id);
      await enqueue({ kind: 'like', speciesId: id, liked: lastSent });
      if (feedback.liked.includes(id) !== lastSent) throw new FeedbackTextError('saveFailure');
    }
    if (lastSent) {
      showToast('commentNudge', { label: 'writeComment', run: () => openDetail(id, button, true) });
    }
  } catch (error) {
    const intended = pendingLikes.get(id);
    showToast(error, { label: 'retry', run: () => toggleLike(id, button, intended) });
  } finally {
    sendingLikes.delete(id);
    pendingLikes.delete(id);
    updateFeedback();
  }
}

function setImage(view) {
  activeImageView = view;
  detailImage.src = imgPath(activeSpecies, view);
  translateDetail();
  for (const button of detail.querySelectorAll('[data-image-view]')) {
    button.setAttribute('aria-pressed', String(button.dataset.imageView === view));
  }
}

function translateDetail() {
  if (!activeSpecies) return;
  const { name, note, sceneAlt } = localConcept(byId.get(activeSpecies));
  detailName.textContent = name;
  detailNote.textContent = note;
  detailImage.alt = activeImageView === 'scene' ? sceneAlt : speciesText('appearanceAlt', { name });
}

function originTransform(from, to) {
  const x = from.left + from.width / 2 - to.left - to.width / 2;
  const y = from.top + from.height / 2 - to.top - to.height / 2;
  const scale = Math.max(.18, Math.min(.92, from.width / to.width, from.height / to.height));
  return 'translate(' + x + 'px, ' + y + 'px) scale(' + scale + ')';
}

function animateModal(dialog, origin, closing) {
  modalAnimation?.cancel();
  if (prefersReducedMotion.matches || !origin) return null;
  const starting = { transform: originTransform(origin, dialog.getBoundingClientRect()), opacity: 0.18 };
  const settled = { transform: 'none', opacity: 1 };
  modalAnimation = dialog.animate(closing ? [settled, starting] : [starting, settled], {
    duration: closing ? 280 : 400,
    easing: 'cubic-bezier(.22,1,.36,1)',
    fill: closing ? 'forwards' : 'none',
  });
  return modalAnimation;
}

function openModal(dialog, target, initialFocus) {
  hideToast();
  if (!dialog.open) {
    opener = target || null;
    const origin = target?.getBoundingClientRect();
    savedScroll = window.scrollY;
    document.body.style.setProperty('--scroll-offset', -savedScroll + 'px');
    document.body.dataset.hbResearchModal = '';
    dialog.showModal();
    animateModal(dialog, origin, false);
  }
  initialFocus.focus({ preventScroll: true });
}

async function closeModal(dialog) {
  if (!dialog.open || modalClosing) return;
  modalClosing = true;
  dialog.dataset.closing = '';
  hideToast();
  try {
    const origin = opener?.getBoundingClientRect();
    await animateModal(dialog, origin, true)?.finished;
  } catch { /* CSS reduced motion or a cancelled transition. */ }
  dialog.close();
  delete dialog.dataset.closing;
  modalAnimation?.cancel();
  modalAnimation = null;
  restorePage(dialog);
}

function restorePage(dialog) {
  if (researchRoot.querySelector('dialog[open]') || !document.body.hasAttribute('data-hb-research-modal')) return;
  if (dialog === detail) {
    activeSpecies = null;
    const url = new URL(location.href);
    if (url.searchParams.has('species')) {
      url.searchParams.delete('species');
      history.replaceState(history.state, '', url);
    }
  }
  delete document.body.dataset.hbResearchModal;
  document.body.style.removeProperty('--scroll-offset');
  window.scrollTo({ top: savedScroll, behavior: 'instant' });
  if (opener?.isConnected) opener.focus({ preventScroll: true });
  else concepts.focus({ preventScroll: true });
  opener = null;
  modalClosing = false;
}

function openDetail(id, target, focusComment = false) {
  if (!byId.has(id) || modalClosing) return;
  if (detail.open && activeSpecies === id) {
    if (focusComment) commentText.focus();
    return;
  }
  activeSpecies = id;
  const concept = byId.get(id);
  detailActions.innerHTML = actionButtons(concept);
  commentText.value = commentDrafts.get(id) || '';
  commentForm.querySelector('button[type="submit"]').disabled = pendingComments.has(id);
  setStatus(commentStatus, '');
  setImage('hero');
  updateFeedback();
  openModal(detail, target, focusComment ? commentText : detail.querySelector('[data-close]'));
  if (focusComment) commentText.scrollIntoView({ block: 'nearest', behavior: 'instant' });
}

for (const dialog of [detail, suggestDialog]) {
  dialog.addEventListener('cancel', event => {
    event.preventDefault();
    closeModal(dialog);
  });
  dialog.addEventListener('click', event => {
    if (event.target.closest('[data-close]') || event.target === dialog) closeModal(dialog);
  });
  dialog.addEventListener('close', () => restorePage(dialog));
}

detail.addEventListener('click', event => {
  const button = event.target.closest('[data-image-view]');
  if (button) setImage(button.dataset.imageView);
});
commentText.addEventListener('input', () => {
  if (activeSpecies) commentDrafts.set(activeSpecies, commentText.value);
});

commentForm.addEventListener('submit', async event => {
  event.preventDefault();
  if (!feedbackApi) { setStatus(commentStatus, 'previewOnly', true); return; }
  const id = activeSpecies;
  const message = commentText.value.trim();
  if (!id || pendingComments.has(id)) return;
  if (!message) {
    setStatus(commentStatus, 'commentRequired', true);
    commentText.focus();
    return;
  }
  pendingComments.add(id);
  const submit = commentForm.querySelector('button[type="submit"]');
  submit.disabled = true;
  setStatus(commentStatus, 'sending');
  try {
    await enqueue({ kind: 'comment', speciesId: id, text: message });
    if (commentDrafts.get(id)?.trim() === message) commentDrafts.delete(id);
    if (activeSpecies === id) {
      if (commentText.value.trim() === message) commentText.value = '';
      setStatus(commentStatus, 'commentPosted');
    }
  } catch (error) {
    if (activeSpecies === id) setStatus(commentStatus, error, true);
  } finally {
    pendingComments.delete(id);
    if (activeSpecies === id) submit.disabled = false;
  }
});

async function shareConcept(id) {
  const url = new URL(location.href);
  url.searchParams.set('species', id);
  url.searchParams.set('lang', researchLocale);
  url.hash = '';
  if (navigator.share) {
    try {
      await navigator.share({ title: localConcept(byId.get(id)).name + ' · HENGBOT', url: url.href });
      return;
    } catch (error) {
      if (error.name === 'AbortError') return;
    }
  }
  try {
    await navigator.clipboard.writeText(url.href);
    showToast('copiedLink');
  } catch {
    const field = document.createElement('textarea');
    field.value = url.href;
    field.readOnly = true;
    field.style.position = 'fixed';
    field.style.top = '-150vh';
    (researchRoot.querySelector('dialog[open]') || researchRoot).append(field);
    const focus = document.activeElement;
    field.select();
    let copied = false;
    try { copied = document.execCommand('copy'); } catch {}
    field.remove();
    if (focus instanceof HTMLElement) focus.focus({ preventScroll: true });
    if (copied) showToast('copiedLink');
    else window.prompt(speciesText('copyLink'), url.href);
  }
}

researchRoot.addEventListener('click', event => {
  const trigger = event.target.closest('[data-open], [data-action]');
  if (!trigger) return;
  if (trigger.hasAttribute('data-open')) {
    openDetail(trigger.dataset.open, trigger);
    return;
  }
  const id = trigger.dataset.species;
  const action = trigger.dataset.action;
  if (action === 'like') toggleLike(id, trigger);
  if (action === 'comment') openDetail(id, trigger, true);
  if (action === 'share') shareConcept(id);
});

suggestionOpen.addEventListener('click', () => {
  openModal(suggestDialog, suggestionOpen, suggestForm.elements.name);
});

const typeByExtension = {
  jpg: 'image/jpeg', jpeg: 'image/jpeg', png: 'image/png', gif: 'image/gif', webp: 'image/webp', avif: 'image/avif',
  mp4: 'video/mp4', webm: 'video/webm', mov: 'video/quicktime',
};
const fileTypes = new Set(Object.values(typeByExtension));
const mb = 1024 * 1024;
function attachmentType(file) {
  return fileTypes.has(file.type) ? file.type : typeByExtension[file.name.split('.').at(-1).toLowerCase()];
}

function translateAttachment(row, file) {
  const size = Math.max(1, Math.round(file.size / 1024));
  row.querySelector('span').textContent = speciesText('fileSize', { name: file.name, size });
  const remove = row.querySelector('button');
  remove.textContent = speciesText('remove');
  remove.setAttribute('aria-label', speciesText('removeFile', { name: file.name }));
}

function renderAttachments() {
  attachmentList.replaceChildren();
  uploadFiles.forEach((file, index) => {
    const li = document.createElement('li');
    const name = document.createElement('span');
    const remove = document.createElement('button');
    remove.type = 'button';
    remove.addEventListener('click', () => {
      uploadFiles.splice(index, 1);
      renderAttachments();
      attachmentPick.focus();
    });
    li.append(name, remove);
    translateAttachment(li, file);
    attachmentList.append(li);
  });
}

attachmentPick.addEventListener('click', () => attachmentInput.click());

attachmentInput.addEventListener('change', () => {
  const combined = [...uploadFiles, ...attachmentInput.files].filter((file, index, files) =>
    index === files.findIndex(other => other.name === file.name && other.size === file.size && other.lastModified === file.lastModified)
  );
  attachmentInput.value = '';
  if (combined.length > 3) {
    setStatus(suggestionStatus, 'tooManyFiles', true);
    return;
  }
  if (combined.some(file => !attachmentType(file) || !file.size || file.size > 12 * mb) ||
      combined.reduce((total, file) => total + file.size, 0) > 24 * mb) {
    setStatus(suggestionStatus, 'invalidFiles', true);
    return;
  }
  uploadFiles = combined;
  setStatus(suggestionStatus, '');
  renderAttachments();
});

function attachmentData(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve({
      name: file.name,
      type: attachmentType(file),
      data: reader.result.slice(reader.result.indexOf(',') + 1),
    });
    reader.onerror = () => reject(new FeedbackTextError('attachmentRead'));
    reader.readAsDataURL(file);
  });
}

suggestForm.addEventListener('submit', async event => {
  event.preventDefault();
  if (!feedbackApi) { setStatus(suggestionStatus, 'previewOnly', true); return; }
  const submit = suggestForm.querySelector('button[type="submit"]');
  if (submit.disabled) return;
  const values = new FormData(suggestForm);
  const name = values.get('name').trim();
  const text = values.get('text').trim();
  if (!name || !text) {
    setStatus(suggestionStatus, 'suggestionRequired', true);
    suggestForm.elements[!name ? 'name' : 'text'].focus();
    return;
  }
  const fields = [...suggestForm.elements];
  for (const field of fields) field.disabled = true;
  setStatus(suggestionStatus, 'sending');
  try {
    const attachments = await Promise.all(uploadFiles.map(attachmentData));
    await enqueue({ kind: 'suggestion', name, text, attachments });
    suggestForm.reset();
    uploadFiles = [];
    renderAttachments();
    setStatus(suggestionStatus, 'suggestionPosted');
  } catch (error) {
    setStatus(suggestionStatus, error, true);
  } finally {
    for (const field of fields) field.disabled = false;
  }
});

async function refresh() {
  try { await enqueue(); }
  catch (error) { showToast(error, { label: 'retry', run: refresh }); }
}

function renderLocale() {
  const modal = researchRoot.querySelector('dialog[open]');
  const scrollTop = modal ? modal.scrollTop : window.scrollY;
  document.documentElement.lang = researchLocale === 'en' ? 'en' : 'zh-CN';
  document.title = speciesText('pageTitle');
  researchRoot.dispatchEvent(new CustomEvent('hengbot:researchlanguagechange', { bubbles: true, detail: { language: researchLocale } }));
  for (const node of researchRoot.querySelectorAll('[data-i18n]')) node.textContent = speciesText(node.dataset.i18n);
  for (const node of researchRoot.querySelectorAll('[data-i18n-aria]')) node.setAttribute('aria-label', speciesText(node.dataset.i18nAria));
  for (const node of researchRoot.querySelectorAll('[data-i18n-placeholder]')) node.placeholder = speciesText(node.dataset.i18nPlaceholder);
  for (const button of document.querySelectorAll(".hb-research-locale [data-locale], .hb-research .locale-switch [data-locale]")) {
    button.setAttribute('aria-pressed', String(button.dataset.locale === researchLocale));
    button.closest('[role=group]')?.setAttribute('aria-label', speciesText('locale'));
  }
  for (const card of concepts.children) {
    const { name } = localConcept(byId.get(card.dataset.concept));
    card.querySelector('.concept-name').textContent = name;
    card.querySelector('.concept-actions').setAttribute('aria-label', speciesText('actions', { name }));
  }
  for (const [element, message] of statusMessages) element.textContent = feedbackMessage(message);
  if (toastContent) {
    toastMessage.textContent = feedbackMessage(toastContent.message);
    if (toastContent.action) toastAction.textContent = speciesText(toastContent.action.label);
  }
  Array.from(attachmentList.children).forEach((row, index) => translateAttachment(row, uploadFiles[index]));
  translateDetail();
  updateFeedback();
  if (modal) modal.scrollTop = scrollTop;
  else window.scrollTo({ top: scrollTop, behavior: 'instant' });
}

function selectLocale(locale) {
  if (!isResearchLocale(locale) || researchLocale === locale) return;
  researchLocale = locale;
  const url = new URL(location.href);
  if (url.searchParams.has('lang')) {
    url.searchParams.set('lang', locale);
    history.replaceState(history.state, '', url);
  }
  renderLocale();
}

for (const button of document.querySelectorAll(".hb-research-locale [data-locale], .hb-research .locale-switch [data-locale]")) {
  button.addEventListener('click', () => {
    rememberResearchLocale(button.dataset.locale);
    selectLocale(button.dataset.locale);
  });
}
window.addEventListener('storage', event => {
  if (event.key === researchLocaleKey) selectLocale(storedResearchLocale());
});
window.addEventListener('pageshow', event => {
  if (event.persisted) selectLocale(storedResearchLocale());
});

renderLocale();
if (feedbackApi) refresh();

const linkedSpecies = new URL(location.href).searchParams.get('species');
if (byId.has(linkedSpecies)) openDetail(linkedSpecies, null);

})();
