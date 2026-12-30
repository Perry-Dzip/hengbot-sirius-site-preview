(() => {
  "use strict";

  const community = document.querySelector("[data-community-preview]");
  if (!community || community.closest('[data-hb-research-api]')?.dataset.hbResearchApi) return;

  const feed = community.querySelector("[data-community-ideas]");
  const cardTemplate = community.querySelector("[data-community-card]");
  const status = community.querySelector("[data-community-status]");
  const sorts = [...community.querySelectorAll("[data-community-sort]")];
  const pagination = community.querySelector("[data-community-pages]");
  const previous = pagination?.querySelector("[data-community-previous]");
  const next = pagination?.querySelector("[data-community-next]");
  const pageStatus = pagination?.querySelector("[data-community-page-status]");
  const cardViews = new Map();
  const pageSize = 3;
  const storageKey = "hengbot.community-preview.v1";
  const draftsKey = "hengbot.community-reply-drafts.v1";
  const dates = new Intl.DateTimeFormat("en", { month: "short", day: "numeric", timeZone: "UTC" });

  // Archived concept examples, shown only on the browser-local discussion board.
  const samples = [
    {
      id: "sample-quiet-desk",
      title: "A quiet companion for focused work",
      details: "I’d keep one beside my keyboard while I work. A little head tilt would be enough to say hello.",
      author: "Alex", time: "2026-12-04T09:00:00Z", likes: 8,
      replies: [
        { id: "casey-tilt", author: "Casey", time: "2026-12-05T08:00:00Z", text: "A tiny head tilt would be lovely. I’d keep it next to my monitor.", likes: 2 },
        { id: "alex-keyboard", parentId: "casey-tilt", author: "Alex", time: "2026-12-05T13:00:00Z", text: "Exactly. A quiet mode would help during calls." }
      ]
    },
    {
      id: "sample-climbing-gecko",
      title: "What about a climbing gecko?",
      details: "I’d build a small course out of spare blocks and see which routes it could find.",
      author: "Nora", time: "2026-12-06T09:00:00Z", likes: 5,
      replies: [
        { id: "sam-course", author: "Sam", time: "2026-12-07T08:00:00Z", text: "I’d keep coming back to a course I can rearrange." }
      ]
    },
    {
      id: "sample-shared-dock",
      title: "One charging dock across companions",
      details: "If I added a second companion later, I’d like both to use the same dock.",
      author: "Jamie", time: "2026-12-07T09:00:00Z", likes: 3
    },
    {
      id: "sample-watering-snail",
      title: "A snail that helps me check my plants",
      details: "It could nudge a little marker when a pot is due for a moisture check.",
      author: "Morgan", time: "2026-12-08T03:00:00Z", likes: 4,
      replies: [
        { id: "lee-pot", author: "Lee", time: "2026-12-08T05:00:00Z", text: "I’d give each pot its own marker so I know which one to check." }
      ]
    },
    {
      id: "sample-changeable-outfits",
      title: "A companion with simple snap-on outfits",
      details: "I’d make paper patterns and swap the colors with my kids.",
      author: "Avery", time: "2026-12-03T09:00:00Z", likes: 6
    },
    {
      id: "sample-playful-otter",
      title: "An otter that rolls pebbles back to me",
      details: "A dry tabletop tray would make a small back-and-forth game.",
      author: "Riley", time: "2026-12-02T09:00:00Z", likes: 2
    }
  ];

  const emptyState = () => ({ posts: [], liked: [], replies: {}, commentLikes: {} });
  let sort = "hot";
  let page = 0;
  let canPersist = true;
  let state = readStorage() ?? emptyState();
  const drafts = readDrafts();

  function readStorage() {
    try {
      const saved = JSON.parse(localStorage.getItem(storageKey));
      if (Array.isArray(saved?.posts) && Array.isArray(saved.liked) && saved.replies) {
        return { ...saved, commentLikes: saved.commentLikes ?? {} };
      }
    } catch {}
    return null;
  }

  function readDrafts() {
    try { return new Map(JSON.parse(sessionStorage.getItem(draftsKey)) ?? []); }
    catch { return new Map(); }
  }

  function draftKey(ideaId, parentId) {
    return JSON.stringify([ideaId, parentId]);
  }

  function saveDraft(ideaId, parentId, text) {
    const key = draftKey(ideaId, parentId);
    if (text) drafts.set(key, text);
    else drafts.delete(key);
    try { sessionStorage.setItem(draftsKey, JSON.stringify([...drafts])); } catch {}
  }

  function applyChange(change, requireStorage = false) {
    if (requireStorage && !canPersist) return false;
    const updated = structuredClone((canPersist && readStorage()) || state);
    change(updated);
    if (canPersist) {
      try { localStorage.setItem(storageKey, JSON.stringify(updated)); }
      catch {
        canPersist = false;
        if (requireStorage) return false;
      }
    }
    state = updated;
    return true;
  }

  function announce(message) {
    status.textContent = message;
    if (!canPersist) status.textContent += " Changes will clear when you leave this page.";
  }

  function makeId() {
    return crypto.randomUUID?.() ?? "local-" + Date.now() + "-" + Math.random().toString(36).slice(2);
  }

  function node(tag, className, text) {
    const element = document.createElement(tag);
    if (className) element.className = className;
    if (text) element.textContent = text;
    return element;
  }

  function textButton(text, className) {
    const button = node("button", className, text);
    button.type = "button";
    return button;
  }

  function setDate(time, timestamp) {
    time.dateTime = timestamp;
    time.textContent = dates.format(new Date(timestamp));
  }

  function getLikes(idea) {
    return (idea.likes ?? 0) + Number(state.liked.includes(idea.id));
  }

  function getReplies(idea) {
    const local = (state.replies[idea.id] ?? []).map((reply, index) => ({
      ...reply, id: reply.id ?? "legacy-" + index
    }));
    return [...(idea.replies ?? []), ...local];
  }

  function setReplyPanel(view, open) {
    if (!open && view.thread.contains(document.activeElement)) view.toggle.focus({ preventScroll: true });
    view.toggle.setAttribute("aria-expanded", String(open));
    view.thread.dataset.open = String(open);
    view.threadContent.inert = !open;
    if (!open) setReplyComposer(view, false);
  }

  function setReplyComposer(view, open) {
    view.composer.dataset.open = String(open);
    view.composerContent.inert = !open;
    view.replyAction.setAttribute("aria-expanded", String(open && !view.replyTarget));
    for (const button of view.replyList.querySelectorAll("[data-comment-reply]")) {
      const id = button.closest("[data-comment-id]").dataset.commentId;
      button.setAttribute("aria-expanded", String(open && id === view.replyTarget?.id));
    }
  }

  function commentAction(view, id, selector) {
    const item = view.replyList.querySelector('[data-comment-id="' + CSS.escape(id) + '"]');
    return item?.querySelector(":scope > .hb-community__comment-actions " + selector);
  }

  function targetReply(view, target, focus = true) {
    view.replyTarget = target;
    view.replyInput.value = drafts.get(draftKey(view.id, target?.id ?? null)) ?? "";
    view.replyInput.setCustomValidity("");
    view.context.hidden = !target;
    view.contextText.textContent = target ? "Replying to " + target.author : "";
    if (focus) {
      setReplyPanel(view, true);
      setReplyComposer(view, true);
      view.replyInput.focus();
    }
  }

  function safePostLink(value) {
    if (typeof value !== "string" || !/^https?:\/\/[^/\s\\\x00-\x1f\x7f][^\s\\\x00-\x1f\x7f]*$/i.test(value)) return null;
    try {
      const url = new URL(value);
      return ["https:", "http:"].includes(url.protocol) && !url.username && !url.password ? url : null;
    } catch { return null; }
  }

  function linkCandidate(token) {
    const pairs = { ")": "(", "]": "[", "}": "{" };
    let address = token;
    while (address) {
      const tail = address.at(-1);
      if (/[.,!?;:，。！？；：、…]/u.test(tail)) {
        address = address.slice(0, -1);
        continue;
      }
      const opener = pairs[tail];
      if (!opener) break;
      const balance = [...address].reduce((count, char) => count + Number(char === opener) - Number(char === tail), 0);
      if (balance >= 0) break;
      address = address.slice(0, -1);
    }
    return address;
  }

  function externalLink(url, label, className) {
    const anchor = node("a", className, label);
    anchor.href = url.href;
    anchor.target = "_blank";
    anchor.rel = "noopener noreferrer";
    anchor.setAttribute("aria-label", label + " (opens in a new tab)");
    return anchor;
  }

  function renderDetails(details, value) {
    const text = typeof value === "string" ? value : "";
    const addresses = new Set();
    let cursor = 0;
    const tokens = /https?:\/\/(?:(?![,;，；]https?:\/\/)[^\s<>"'“”‘’\x60])+/giu;
    for (const match of text.matchAll(tokens)) {
      const prefix = text[match.index - 1];
      const joined = cursor > 0 && match.index === cursor + 1 && /[,;，；]/u.test(prefix);
      if (prefix && !joined && !/\s/u.test(prefix) && !'([{<"\'“‘'.includes(prefix)) continue;
      const label = linkCandidate(match[0]);
      const url = safePostLink(label);
      if (!url) continue;
      details.append(
        document.createTextNode(text.slice(cursor, match.index)),
        externalLink(url, label, "hb-community__inline-link")
      );
      addresses.add(url.href);
      cursor = match.index + label.length;
    }
    details.append(document.createTextNode(text.slice(cursor)));
    return addresses;
  }

  function openMediaDatabase() {
    return new Promise((resolve, reject) => {
      const request = indexedDB.open('hengbot-community-preview-media', 1);
      request.onupgradeneeded = () => request.result.createObjectStore('attachments', { keyPath: 'id' });
      request.onerror = () => reject(request.error);
      request.onsuccess = () => resolve(request.result);
    });
  }

  async function withAttachments(mode, operation) {
    const database = await openMediaDatabase();
    try {
      return await new Promise((resolve, reject) => {
        const transaction = database.transaction('attachments', mode);
        transaction.oncomplete = () => resolve(result());
        transaction.onabort = () => reject(transaction.error || new Error('Attachment storage is unavailable.'));
        const result = operation(transaction.objectStore('attachments'));
      });
    } finally {
      database.close();
    }
  }


  function loadMedia(ids) {
    return withAttachments('readonly', store => {
      const requests = ids.map(id => store.get(id));
      return () => requests.map(request => request.result).filter(Boolean);
    });
  }

  function releaseMedia(view) {
    if (!view.mediaStarted) return;
    view.mediaStarted = false;
    view.mediaVersion += 1;
    for (const video of view.media.querySelectorAll("video")) video.pause();
    for (const url of view.urls) URL.revokeObjectURL(url);
    view.urls = [];
    view.media.replaceChildren();
    view.media.hidden = true;
  }

  async function showMedia(view, idea) {
    const ids = Array.isArray(idea.attachmentIds) ? idea.attachmentIds : [];
    const legacyLink = safePostLink(idea.link);
    const link = legacyLink && !view.detailLinks.has(legacyLink.href) ? legacyLink : null;
    if (view.mediaStarted || (!ids.length && !link)) return;
    view.mediaStarted = true;
    view.mediaVersion += 1;
    const revision = view.mediaVersion;
    view.media.hidden = false;
    let attachments = [];
    if (ids.length) {
      try { attachments = await loadMedia(ids); } catch {}
    }
    if (revision !== view.mediaVersion) return;
    const gallery = node("div", "hb-community__media-items");
    for (const attachment of attachments) {
      if (!(attachment.blob instanceof Blob)) continue;
      const isVideo = attachment.type.startsWith("video/");
      if (!isVideo && !attachment.type.startsWith("image/")) continue;
      const content = node(isVideo ? "video" : "img");
      const url = URL.createObjectURL(attachment.blob);
      view.urls.push(url);
      content.src = url;
      if (isVideo) {
        content.controls = true;
        content.playsInline = true;
        content.preload = "metadata";
        content.setAttribute("aria-label", attachment.name);
      } else {
        content.alt = attachment.name;
        content.loading = "lazy";
        content.decoding = "async";
      }
      gallery.append(content);
    }
    if (gallery.childElementCount) {
      view.media.append(gallery);
    } else if (ids.length) {
      view.media.append(node("p", "hb-community__media-status", "Attachments are unavailable in this browser."));
    }
    if (link) {
      const anchor = externalLink(link, link.hostname + " ↗", "hb-community__post-link");
      anchor.setAttribute("aria-label", "Open link to " + link.hostname + " in a new tab");
      view.media.append(anchor);
    }
  }

  function createView(idea) {
    const card = cardTemplate.content.firstElementChild.cloneNode(true);
    const title = card.querySelector("[data-idea-title]");
    const details = card.querySelector("[data-idea-details]");
    const form = card.querySelector("[data-idea-reply-form]");
    const composer = card.querySelector("[data-idea-composer]");
    const view = {
      id: idea.id, card, title,
      like: card.querySelector("[data-idea-like]"),
      likeCount: card.querySelector("[data-idea-likes]"),
      toggle: card.querySelector("[data-idea-toggle]"),
      toggleLabel: card.querySelector("[data-idea-toggle-label]"),
      thread: card.querySelector("[data-idea-replies]"),
      threadContent: card.querySelector("[data-idea-thread-content]"),
      composer,
      composerContent: composer.querySelector("[data-idea-composer-content]"),
      replyList: card.querySelector("[data-idea-reply-list]"),
      replyInput: form.querySelector("textarea"),
      replyTarget: null,
      media: card.querySelector("[data-idea-media]"),
      mediaVersion: 0, mediaStarted: false, urls: []
    };
    card.dataset.ideaId = idea.id;
    title.id = "community-title-" + idea.id;
    title.textContent = idea.title;
    card.setAttribute("aria-labelledby", title.id);
    view.detailLinks = renderDetails(details, idea.details);
    details.hidden = !idea.details;
    card.querySelector("[data-idea-author]").textContent = idea.author;
    if (idea.id.startsWith("sample-")) card.querySelector(".hb-community__byline").append(node("span", "hb-community__sample", "Sample"));
    setDate(card.querySelector("[data-idea-time]"), idea.time);
    view.thread.id = "community-replies-" + idea.id;
    view.toggle.setAttribute("aria-controls", view.thread.id);

    const reply = card.querySelector("[data-idea-reply]");
    view.replyAction = reply;
    composer.id = "community-reply-composer-" + idea.id;
    reply.setAttribute("aria-controls", composer.id);
    reply.addEventListener("click", () => targetReply(view, null));

    view.context = node("div", "hb-community__reply-context");
    view.context.dataset.ideaReplyContext = "";
    view.contextText = node("span");
    view.context.append(view.contextText);
    form.prepend(view.context);
    const cancel = textButton("Cancel", "button outline hb-community__reply-cancel");
    cancel.addEventListener("click", () => {
      const opener = view.replyTarget
        ? commentAction(view, view.replyTarget.id, "[data-comment-reply]")
        : view.replyAction;
      (opener ?? view.toggle).focus({ preventScroll: true });
      setReplyComposer(view, false);
    });
    const replyFormActions = node("div", "hb-community__reply-form-actions");
    const submit = form.querySelector('[type="submit"]');
    submit.before(replyFormActions);
    replyFormActions.append(submit, cancel);
    targetReply(view, null, false);
    setReplyComposer(view, false);

    view.like.addEventListener("click", () => {
      applyChange(saved => {
        saved.liked = toggleItem(saved.liked, idea.id);
      });
      render(idea.id);
      if (!canPersist) announce("");
    });
    view.toggle.addEventListener("click", () => setReplyPanel(view, view.thread.dataset.open !== "true"));
    view.thread.addEventListener("keydown", event => {
      if (event.key !== "Escape") return;
      event.preventDefault();
      event.stopPropagation();
      setReplyPanel(view, false);
    });
    view.replyInput.addEventListener("input", () => {
      view.replyInput.setCustomValidity("");
      saveDraft(idea.id, view.replyTarget?.id ?? null, view.replyInput.value);
    });
    form.addEventListener("submit", event => {
      event.preventDefault();
      const text = view.replyInput.value.trim();
      if (!text) {
        view.replyInput.setCustomValidity("Enter a reply before sending.");
        view.replyInput.reportValidity();
        return;
      }
      const parentId = view.replyTarget?.id ?? null;
      const comment = { id: makeId(), author: "You", text, time: new Date().toISOString(), parentId };
      applyChange(saved => { (saved.replies[idea.id] ??= []).push(comment); });
      saveDraft(idea.id, parentId, "");
      view.replyInput.value = "";
      render(idea.id);
      view.replyInput.focus({ preventScroll: true });
      announce("Reply visible only in this browser.");
    });
    return view;
  }

  function toggleItem(list, id) {
    return list.includes(id) ? list.filter(item => item !== id) : [...list, id];
  }

  function commentView(view, comment, parent) {
    const item = node("li", parent ? "hb-community__comment hb-community__comment--nested" : "hb-community__comment");
    item.dataset.commentId = comment.id;
    const byline = node("p", "hb-community__byline");
    const time = node("time");
    setDate(time, comment.time);
    byline.append(node("strong", "", comment.author), time);
    if (parent) byline.append(node("span", "hb-community__comment-parent", "↳ " + parent.author));
    const text = node("p", "hb-community__comment-body", comment.text);
    text.dir = "auto";

    const actions = node("div", "hb-community__comment-actions");
    const liked = (state.commentLikes[view.id] ?? []).includes(comment.id);
    const count = (comment.likes ?? 0) + Number(liked);
    const like = view.like.cloneNode(true);
    like.removeAttribute("data-idea-like");
    like.dataset.commentLike = "";
    like.querySelector("[data-idea-likes]").textContent = count || "";
    like.setAttribute("aria-pressed", String(liked));
    like.setAttribute("aria-label", "Like " + comment.author + "’s comment" + (count ? " (" + count + ")" : ""));
    like.addEventListener("click", () => {
      applyChange(saved => {
        saved.commentLikes[view.id] = toggleItem(saved.commentLikes[view.id] ?? [], comment.id);
      });
      render(view.id);
      if (!canPersist) announce("");
    });
    const reply = textButton("Reply");
    reply.dataset.commentReply = "";
    reply.setAttribute("aria-label", "Reply to " + comment.author + "’s comment");
    reply.setAttribute("aria-controls", view.composer.id);
    reply.setAttribute("aria-expanded", String(view.composer.dataset.open === "true" && view.replyTarget?.id === comment.id));
    reply.addEventListener("click", () => targetReply(view, comment));
    actions.append(like, reply);
    item.append(byline, text, actions);
    return item;
  }

  function renderComments(view, comments) {
    const byId = new Map(comments.map(comment => [comment.id, comment]));
    const children = new Map();
    for (const comment of comments) {
      const parent = byId.has(comment.parentId) ? comment.parentId : null;
      if (!children.has(parent)) children.set(parent, []);
      children.get(parent).push(comment);
    }
    const roots = [];
    for (const root of children.get(null) ?? []) {
      const item = commentView(view, root);
      const descendants = [...(children.get(root.id) ?? [])].reverse();
      const nested = node("ul", "hb-community__comment-replies");
      while (descendants.length) {
        const comment = descendants.pop();
        nested.append(commentView(view, comment, byId.get(comment.parentId)));
        const branch = children.get(comment.id) ?? [];
        for (const child of [...branch].reverse()) descendants.push(child);
      }
      if (nested.childElementCount) item.append(nested);
      roots.push(item);
    }
    view.replyList.replaceChildren(...roots);
  }

  function updateView(view, idea) {
    const likes = getLikes(idea);
    view.likeCount.textContent = likes || "";
    view.like.setAttribute("aria-pressed", String(state.liked.includes(idea.id)));
    const replies = getReplies(idea);
    view.toggleLabel.textContent = replies.length ? replies.length + (replies.length === 1 ? " comment" : " comments") : "Comments";
    renderComments(view, replies);
    if (view.media) showMedia(view, idea);
  }

  function updatePagination(pageCount) {
    if (!pagination) return;
    const focused = document.activeElement;
    previous.disabled = page === 0;
    next.disabled = page === pageCount - 1;
    pageStatus.setAttribute("aria-label", "Page " + (page + 1) + " of " + pageCount);
    pageStatus.textContent = (page + 1) + " / " + pageCount;
    pagination.hidden = pageCount < 2;
    if (focused === previous && previous.disabled) next.focus();
    if (focused === next && next.disabled) previous.focus();
  }

  function render(followId) {
    const focused = document.activeElement;
    const activeCommentId = focused?.closest("[data-comment-id]")?.dataset.commentId;
    const focusedAction = focused?.matches("[data-comment-like]") ? "[data-comment-like]" : "[data-comment-reply]";
    const activeCard = focused?.closest("[data-idea-id]")?.dataset.ideaId;
    const ideas = [...state.posts, ...samples];
    const sample = idea => Number(idea.id.startsWith("sample-"));
    const score = idea => getLikes(idea) + 2 * getReplies(idea).length;
    ideas.sort((first, second) =>
      (sort === "hot" ? score(second) - score(first) : sample(first) - sample(second)) ||
      second.time.localeCompare(first.time)
    );
    const pageCount = Math.ceil(ideas.length / pageSize);
    const found = followId ? ideas.findIndex(idea => idea.id === followId) : -1;
    page = found >= 0 ? Math.floor(found / pageSize) : Math.min(page, pageCount - 1);
    for (const button of sorts) button.setAttribute("aria-pressed", String(button.dataset.communitySort === sort));
    const visible = ideas.slice(page * pageSize, (page + 1) * pageSize);
    const visibleIds = new Set(visible.map(idea => idea.id));
    const currentIds = new Set(ideas.map(idea => idea.id));
    for (const [id, view] of cardViews) {
      if (visibleIds.has(id)) continue;
      releaseMedia(view);
      view.card.remove();
      if (!currentIds.has(id)) cardViews.delete(id);
    }

    let nextCard = feed.firstElementChild;
    for (const [i, idea] of visible.entries()) {
      if (!cardViews.has(idea.id)) cardViews.set(idea.id, createView(idea));
      const view = cardViews.get(idea.id);
      updateView(view, idea);
      const rank = view.card.querySelector("[data-idea-rank]");
      rank.textContent = String(pageSize * page + i + 1).padStart(2, "0");
      rank.toggleAttribute("data-first", idea === ideas[0]);
      rank.hidden = sort !== "hot";
      if (view.card === nextCard) nextCard = nextCard.nextElementSibling;
      else feed.insertBefore(view.card, nextCard);
    }
    updatePagination(pageCount);
    if (focused instanceof HTMLElement && feed.contains(focused) && focused !== document.activeElement) {
      focused.focus({ preventScroll: true });
    } else if (activeCommentId && activeCard && visibleIds.has(activeCard)) {
      commentAction(cardViews.get(activeCard), activeCommentId, focusedAction)?.focus({ preventScroll: true });
    }
  }

  for (const button of sorts) {
    button.addEventListener("click", () => {
      sort = button.dataset.communitySort;
      page = 0;
      render();
    });
  }

  function changePage(step) {
    page += step;
    render();
    feed.scrollIntoView({ block: "start", behavior: "instant" });
  }

  previous?.addEventListener("click", () => changePage(-1));
  next?.addEventListener("click", () => changePage(1));

  // Retain the original local discussion and attachment stores across preview releases.
  community.saveIdea = async (title, details, files) => {
    const idea = {
      id: makeId(), title, details, author: "You", time: new Date().toISOString(),
      attachmentIds: files.map(() => makeId())
    };
    if (files.length) {
      await withAttachments("readwrite", store => {
        files.forEach((file, i) => {
          store.add({ id: idea.attachmentIds[i], name: file.name, type: file.type, blob: file });
        });
        return () => undefined;
      });
    }
    if (!applyChange(saved => { saved.posts.push(idea); }, true)) {
      if (files.length) {
        await withAttachments("readwrite", store => {
          idea.attachmentIds.forEach(id => store.delete(id));
          return () => undefined;
        });
      }
      throw new Error("Could not save idea.");
    }
    sort = "latest";
    page = 0;
    render(idea.id);
    announce("Idea saved in this browser only.");
  };

  window.addEventListener("storage", event => {
    if (!canPersist || (event.key !== storageKey && event.key !== null)) return;
    state = readStorage() ?? emptyState();
    render(document.activeElement?.closest("[data-idea-id]")?.dataset.ideaId);
  });
  render();
})();
