(() => {
"use strict";
const researchRoot = document.querySelector('[data-hb-research="species"]');
if (!researchRoot) return;
// Draft links are for internal review. Never copy arbitrary query strings or editor tokens.
const previewTheme = window.Shopify?.theme;
const draftId = previewTheme?.role === 'unpublished' && Number.isSafeInteger(previewTheme.id) ? previewTheme.id : null;
const speciesStrings = {
  actions: "Actions for {name}",
  like: "Like",
  unlike: "Unlike",
  comment: "Comment",
  share: draftId ? "Copy draft link" : "Share",
  likeLabel: "Like {name} ({count})",
  unlikeLabel: "Unlike {name} ({count})",
  commentActionLabel: "Comment on {name} ({count})",
  shareLabel: draftId ? "Copy draft link for {name}" : "Share {name}",
  appearanceAlt: "Appearance concept for {name}",
  commentNudge: "Want to tell us why you like it?",
  writeComment: "Write a comment",
  retry: "Retry",
  commentRequired: "Please write a comment first.",
  sending: "Submitting…",
  commentPosted: "Comment posted.",
  copiedLink: draftId ? "Draft link copied for internal review." : "Link copied. It opens this species directly.",
  copyLink: "Copy the link to this species",
  remove: "Remove",
  removeFile: "Remove {name}",
  fileSize: "{name} · {size} KiB",
  tooManyFiles: "Add up to 3 files.",
  invalidFiles: "Choose supported images or videos, up to 12 MiB each and 24 MiB total.",
  attachmentRead: "We couldn’t read an attachment. Select it again to retry.",
  suggestionRequired: "Enter a species name and a note.",
  suggestionPosted: "We received your suggestion.",
  networkFailure: "Couldn’t reach the feedback service. Please try again.",
  serviceUnavailable: "Feedback is temporarily unavailable. Please try again.",
  saveFailure: "Your feedback wasn’t saved. Please try again.",
  incompleteReply: "The feedback service returned an incomplete response. Please try again.",
  localOnly: "This feedback service is unavailable.",
  invalidVisitor: "Your browser session couldn’t be identified. Reopen the page and try again.",
  invalidSpecies: "Choose a species from this gallery.",
  fileType: "“{file}” isn’t supported. Choose one of the listed image or video formats.",
  fileTooLarge: "“{file}” exceeds 12 MiB.",
  allFilesTooLarge: "Attachments can’t exceed 24 MiB in total.",
  fileName: "Rename the attachment and try again.",
  invalidFile: "Couldn’t read “{file}”. Choose it again.",
  invalidText: "Some characters couldn’t be saved, or the text is too long.",
  previewFailure: "Couldn’t save in this browser. Check your storage and try again.",
  previewComment: "Saved in this browser only.",
  savingLocally: "Saving in this browser…",
};

function speciesText(key, values = {}) {
  if (!key) return '';
  return speciesStrings[key].replace(/\{(\w+)\}/g, (_, field) => values[field] ?? '');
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
  { id: "turtle", name: "Desk tortoise", note: "Imagine it peeking out and taking slow steps along a path you build." },
  { id: "piglet", name: "Piglet", note: "Lift a leaf together and find what’s hidden in its miniature forest." },
  { id: "beetle", name: "Modular beetle", note: "Swap the horns and see how its look and responses could change." },
  { id: "fox", name: "Fox", note: "Imagine a studio companion that responds to objects you show it." },
  { id: "panda", name: "Panda", note: "Make a little room at your desk for quiet company." },
  { id: "otter", name: "Otter", note: "Push small pebbles together in a miniature dry creek." },
  { id: "hermit-crab", name: "Crab", note: "Picture it sidestepping, raising a claw and navigating a tabletop course." },
  { id: "cat", name: "Cat", note: "Imagine a reading companion with familiar colors and markings." },
  { id: "dog", name: "Dog", note: "Imagine a dachshund that peeks over the edge and comes a little closer." },
  { id: "tyrannosaurus", name: "T. rex", note: "Build a small course and imagine how it might step over each obstacle." },
  { id: "hamster", name: "Hamster", note: "Imagine a tiny companion that helps look for things by your earbuds case." },
  { id: "mouse", name: "Pocket mouse", note: "Picture a companion you can carry that has a little home of its own." },
];

const byId = new Map(specimen.map(concept => [concept.id, concept]));
const researchImages = JSON.parse(researchRoot.querySelector('[data-hb-research-images]').textContent);
const pageTone = () => document.documentElement.dataset.theme === 'dev' ? 'dark' : 'light';
const imgPath = id => researchImages[id][pageTone()];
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

const previewKey = 'hengbot.species-gallery.preview.v1';
const community = researchRoot.querySelector('[data-community-preview]');
const ranking = researchRoot.querySelector('#species-ranking');
let feedback = feedbackApi ? emptyFeedback() : readPreview();

function emptyFeedback() {
  return { likes: {}, liked: [], commentCounts: {}, comments: {} };
}

// Never send example or local-only feedback to the storefront endpoint.
function readPreview() {
  try {
    const data = JSON.parse(localStorage.getItem(previewKey));
    if (Array.isArray(data?.liked) && data.likes && data.commentCounts && data.comments) return data;
  } catch {}
  return emptyFeedback();
}

async function savePreview(payload) {
  if (payload.kind === 'suggestion') {
    if (!community?.saveIdea) throw new FeedbackTextError('previewFailure');
    try { await community.saveIdea(payload.name, payload.text, payload.attachments); }
    catch { throw new FeedbackTextError('previewFailure'); }
    return;
  }
  const next = readPreview();
  const id = payload.speciesId;
  if (!byId.has(id)) throw new FeedbackTextError('invalidSpecies');
  if (payload.kind === 'like') {
    next.liked = next.liked.filter(item => item !== id);
    if (payload.liked) next.liked.push(id);
    next.likes[id] = Number(payload.liked);
  } else if (payload.kind === 'comment') {
    const notes = next.comments[id] ??= [];
    notes.push({ text: payload.text });
    next.commentCounts[id] = notes.length;
  }
  try { localStorage.setItem(previewKey, JSON.stringify(next)); }
  catch { throw new FeedbackTextError('previewFailure'); }
  feedback = next;
  updateFeedback();
}

if (!feedbackApi) window.addEventListener('storage', event => {
  if (event.key === previewKey || event.key === null) {
    feedback = readPreview();
    updateFeedback();
  }
});
const pendingLikes = new Map();
const sendingLikes = new Set();
const pendingComments = new Set();
const commentDrafts = new Map();
let activeSpecies = null;
let savedScroll = 0;
let opener = null;
let modalClosing = false;
let modalAnimation = null;
let toastTimer;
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
      <span class="concept-media"><img src="${imgPath(concept.id)}" alt="" width="1536" height="1024" decoding="async"${index < 4 ? '' : ' loading="lazy"'}></span>
      <span class="concept-name">${concept.name}</span>
    </button>
    <div class="concept-actions" role="group" aria-label="${speciesText('actions', { name: concept.name })}">${actionButtons(concept)}</div>
  </article>`
).join('');

// Keep the same species open when the site theme changes.
const sketchTone = new MutationObserver(() => {
  for (const card of concepts.querySelectorAll('[data-concept]')) {
    card.querySelector('.concept-media img').src = imgPath(card.dataset.concept);
  }
  if (activeSpecies && detail.open) detailImage.src = imgPath(activeSpecies);
});
sketchTone.observe(document.documentElement, {attributes:true, attributeFilter:['data-theme']});

for (const close of researchRoot.querySelectorAll('[data-close]')) close.innerHTML = svg('close');


async function request(payload) {
  if (!feedbackApi) return savePreview(payload);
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
  if (ranking) renderRanking();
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

// Only aggregate totals may be public. The visitor’s own comments stay in the detail.
function renderRanking() {
  const count = ({ id }) => Number(feedback.likes[id] || 0) + 2 * Number(feedback.commentCounts[id] || 0);
  const entries = specimen.filter(item => count(item) > 0).sort((a, b) => count(b) - count(a));
  ranking.parentElement.hidden = !entries.length;
  const previous = new Map(Array.from(ranking.children, row => [row.firstChild.dataset.open, row]));
  ranking.replaceChildren(...entries.map(({ id, name }) => {
    const row = previous.get(id) || document.createElement('li');
    const button = row.firstChild || document.createElement('button');
    button.type = 'button';
    button.dataset.open = id;
    button.setAttribute('aria-haspopup', 'dialog');
    const detail = document.createElement('small');
    const likes = Number(feedback.likes[id] || 0);
    const comments = Number(feedback.commentCounts[id] || 0);
    detail.textContent = likes + (likes === 1 ? ' like' : ' likes') + ' · ' +
      comments + (comments === 1 ? ' comment' : ' comments');
    button.replaceChildren(name, detail);
    row.append(button);
    return row;
  }));
}

function updateFeedback() {
  for (const button of researchRoot.querySelectorAll('[data-action]')) {
    const id = button.dataset.species;
    const { name } = byId.get(id);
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
  element.textContent = feedbackMessage(message);
  element.toggleAttribute('data-error', error);
}

function hideToast() {
  clearTimeout(toastTimer);
  toast.hidden = true;
  toastAction.onclick = null;
}

function showToast(message, action) {
  hideToast();
  const modal = researchRoot.querySelector('dialog[open]');
  (modal || researchRoot).append(toast);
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
    if (!opener?.isConnected) opener = concepts.querySelector('[data-open="' + activeSpecies + '"]');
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
  detailName.textContent = concept.name;
  detailNote.textContent = concept.note;
  detailImage.src = imgPath(id);
  detailImage.alt = speciesText('appearanceAlt', { name: concept.name });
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

commentText.addEventListener('input', () => {
  if (activeSpecies) commentDrafts.set(activeSpecies, commentText.value);
});

commentForm.addEventListener('submit', async event => {
  event.preventDefault();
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
  setStatus(commentStatus, feedbackApi ? 'sending' : 'savingLocally');
  try {
    await enqueue({ kind: 'comment', speciesId: id, text: message });
    if (commentDrafts.get(id)?.trim() === message) commentDrafts.delete(id);
    if (activeSpecies === id) {
      if (commentText.value.trim() === message) commentText.value = '';
      setStatus(commentStatus, feedbackApi ? 'commentPosted' : 'previewComment');
    }
  } catch (error) {
    if (activeSpecies === id) setStatus(commentStatus, error, true);
  } finally {
    pendingComments.delete(id);
    if (activeSpecies === id) submit.disabled = false;
  }
});

async function shareConcept(id) {
  const url = new URL(location.pathname, location.origin);
  if (draftId) url.searchParams.set('preview_theme_id', String(draftId));
  if (new URLSearchParams(location.search).get('view') === 'new-companions') {
    url.searchParams.set('view', 'new-companions');
  }
  url.searchParams.set('species', id);
  if (!draftId && navigator.share) {
    try {
      await navigator.share({ title: byId.get(id).name + ' · HENGBOT', url: url.href });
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

function labelAttachment(row, file) {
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
    labelAttachment(li, file);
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
  setStatus(suggestionStatus, feedbackApi ? 'sending' : 'savingLocally');
  try {
    const attachments = feedbackApi ? await Promise.all(uploadFiles.map(attachmentData)) : uploadFiles;
    await enqueue({ kind: 'suggestion', name, text, attachments });
    suggestForm.reset();
    uploadFiles = [];
    renderAttachments();
    if (feedbackApi) {
      setStatus(suggestionStatus, 'suggestionPosted');
    } else {
      setStatus(suggestionStatus, '');
      await closeModal(suggestDialog);
      community.querySelector('[data-idea-title]')?.focus();
    }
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

document.documentElement.lang = 'en';
updateFeedback();
if (feedbackApi) refresh();

const linkedSpecies = new URL(location.href).searchParams.get('species');
if (byId.has(linkedSpecies)) openDetail(linkedSpecies, null);

})();
