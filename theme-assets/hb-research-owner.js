(() => {
"use strict";
const researchRoot = document.querySelector('[data-hb-research="owner"]');
if (!researchRoot) return;
"use strict";

const researchLocaleKey = "hengbot.research.locale.v1";
const surveyEnglish = {
  "一起改进 Sirius · HENGBOT": "Help us improve Sirius · HENGBOT",
  "调研导航": "Research navigation",
  "页面语言": "Page language",
  "Sirius 共创": "Sirius Owner Feedback",
  "新物种探索": "Explore New Companions",
  "SIRIUS 买家共创": "SIRIUS OWNER FEEDBACK",
  "一起改进Sirius": "Help us improve Sirius",
  "问卷进度": "Survey progress",
  "已完成 {done} 个章节，共 {total} 个章节": "{done} of {total} sections completed",
  "必填": "Required",
  "选填": "Optional",
  "可多选": "Select all that apply",
  "上一步": "Back",
  "下一步": "Continue",
  "完成预览": "Finish preview",
  "保存并返回总览": "Save and return to review",
  "使用背景": "How you use Sirius",
  "最近一次使用": "Your most recent experience",
  "保留与改善": "What to keep or improve",
  "关于下一代的建议": "Suggestions for the next generation",
  "2.0 外观概念": "2.0 design concepts",
  "补充与提交": "Additional feedback and submission",
  "先认识一下你的 Sirius": "Tell us about your Sirius",
  "你收到并用过实体 Sirius 吗？": "Have you received and used your Sirius?",
  "已收货，并且实际用过": "Yes, I’ve received and used it",
  "已收货，但还没用过": "I’ve received it but haven’t used it yet",
  "还没收到，或没有购买": "I haven’t received one or haven’t bought one",
  "使用多久了？": "How long have you been using it?",
  "不到 1 个星期": "Less than a week",
  "1 星期至 1 个月": "1 week to 1 month",
  "1 至 3 个月": "1–3 months",
  "超过 3 个月": "More than 3 months",
  "最近 30 天用了几次？": "How many times did you use Sirius in the past 30 days?",
  "0 次": "0 times",
  "1–2 次": "1–2 times",
  "3–7 次": "3–7 times",
  "8 次或更多": "8 or more times",
  "通常在哪里或拿它做什么？": "Where or how do you usually use Sirius?",
  "桌面玩耍": "Playing at my desk",
  "放在客厅或房间": "Keeping it in my living room or another room",
  "和朋友或家人一起玩": "Playing with friends or family",
  "编排动作": "Choreographing routines",
  "做配件或开发项目": "Making accessories or working on development projects",
  "其他": "Other",
  "使用过 Sirius 的手机 App 吗？": "Have you used the Sirius mobile app?",
  "用过": "Yes",
  "没用过": "No",
  "记不清": "I don’t remember",
  "用过哪些手机系统？": "Which mobile operating systems have you used it on?",
  "不确定": "I’m not sure",
  "回想一次真实经历": "Think back to a time you used Sirius",
  "最近一次，你想让 Sirius 做什么？后来发生了什么？": "Think about the last time you used Sirius. What were you trying to do, and what happened?",
  "最近一个月没用 Sirius，主要是因为什么？": "What was the main reason you didn’t use Sirius in the past 30 days?",
  "哪些体验该保留，哪些该改？": "What should we keep or improve?",
  "哪些体验你希望下一代保留？": "What would you like us to keep in the next generation?",
  "上手与手机 App": "Getting started and the mobile app",
  "动作与控制": "Movement and controls",
  "续航与充电": "Battery life and charging",
  "表情、声音与反馈": "Expressions, sound, and feedback",
  "配件与维护": "Accessories and maintenance",
  "外观与手感": "Look and feel",
  "哪些地方遇到过问题？": "In which areas did you experience problems?",
  "首次设置、配对与手机 App": "Initial setup, pairing, and the mobile app",
  "动作、操控与稳定性": "Movement, controls, and stability",
  "续航、充电与电池": "Battery life, charging, and the battery",
  "配件、维护或维修": "Accessories, maintenance, or repairs",
  "目前没遇到问题": "I haven’t encountered any problems",
  "不记得": "I don’t remember",
  "请说明「其他」": "Please specify",
  "{question} 请说明「其他」": "{question} Please specify your other answer.",
  "其他说明": "Other details",
  "补充：{topic}": "Details: {topic}",
  "请选择": "Please select",
  "发生过几次？": "How many times has this happened?",
  "只遇到一次": "Once",
  "遇到过几次": "A few times",
  "经常发生": "Often",
  "当时还能继续吗？": "Were you able to continue at the time?",
  "还能继续": "I could still continue.",
  "处理后才能继续": "I had to address the issue before I could continue.",
  "中断了，没能继续": "I had to stop and couldn’t continue.",
  "当时发生了什么？": "What happened?",
  "你希望它能做什么，或和你一起玩什么？": "What would you like Sirius to do, or how would you like to play with it?",
  "＋ 再加一条想法": "＋ Add another idea",
  "玩法想法 {number}": "Idea {number}",
  "移除": "Remove",
  "移除玩法想法 {number}": "Remove idea {number}",
  "你愿意拿它做哪些项目？": "Which projects would you like to try with Sirius?",
  "编排动作或做小游戏": "Choreograph routines or create small games",
  "3D 打印外观件": "3D-print cosmetic parts",
  "CNC 加工装饰件或底座": "CNC-machine trim pieces or a stand",
  "制作桌面场景和道具": "Build tabletop scenes and props",
  "写交互脚本": "Write interaction scripts",
  "日常陪伴或互动": "Use it for everyday companionship or interaction",
  "开始这些项目，你还缺什么？": "What would you need to get started?",
  "尺寸图或 3D 文件": "Dimensioned drawings or 3D files",
  "可验证的配件安装说明": "Verified instructions for fitting accessories",
  "更容易用的动作编辑工具": "Easier tools for editing routines",
  "接口文档或入门例程": "Interface documentation or starter examples",
  "现成玩法和场景模板": "Ready-to-use activities or scene templates",
  "还不确定": "I’m not sure yet",
  "有具体项目的话，可以写一句": "If you have a project in mind, tell us a little about it.",
  "看看哮天 2.0 的外观方向": "Explore the Sirius 2.0 design concepts",
  "这组三张图只比较肩部和髋部外罩造型。概念图仅供外观研究。": "These three concepts compare only the styling of the shoulder and hip covers.",
  "哪一款更适合你的使用场景？": "Which design best fits how you’d use Sirius?",
  "A · 原案棱面": "A · Original faceted design",
  "B · 圆滑外罩": "B · Smooth covers",
  "C · 分片线条": "C · Segmented contours",
  "没有偏好": "No preference",
  "都不合适": "None of these",
  "哪个细节影响了你的选择？": "Which detail influenced your choice?",
  "还有什么想告诉我们？": "Is there anything else you’d like to share?",
  "演练请使用示例信息。": "Use sample information for this practice run.",
  "还有什么我们没问到？": "Is there anything we didn’t ask about?",
  "添加照片或视频": "Add photos or videos",
  "此处只预览你选择的文件名，不读取或上传文件内容。": "Only the selected filenames are shown here. The files are not read or uploaded.",
  "选择照片或视频": "Choose photos or videos",
  "移除附件 {name}": "Remove attachment {name}",
  "我愿意参加后续访谈或原型试用": "I’m interested in a follow-up interview or prototype test",
  "联系邮箱": "Contact email",
  "用示例邮箱演练": "Use a sample email address",
  "提交前总览": "Review before submitting",
  "查看所有问题与回答，也可以返回修改。": "See every question and answer, and make changes if needed.",
  "查看你的回答": "Review your answers",
  "查看这次的回答": "View your answers",
  "返回问卷": "Back to the survey",
  "未回答": "Not answered",
  "不适用": "Not applicable",
  "愿意": "Opted in",
  "未报名": "Not opted in",
  "修改": "Edit",
  "修改：{question}": "Edit: {question}",
  "请在实际用过 Sirius 后填写": "Please complete this survey after using Sirius",
  "这份共创问卷收集已收货并使用过实体 Sirius 的买家体验。": "This survey is for owners who have received and used their Sirius.",
  "返回修改选择": "Go back and change my answer",
  "演练提交成功": "Practice response submitted",
  "这次回答仅显示在当前页面。没有发送给 HENGBOT，也不会随刷新保留。": "Your answers are shown only on this page. They are not sent to HENGBOT and will be cleared if you reload.",
  "返回修改": "Back to edit",
  "重新演练": "Start over",
  "请选择收货和使用情况。": "Select whether you’ve received and used Sirius.",
  "请选择最近 30 天的使用次数。": "Select how many times you used Sirius in the past 30 days.",
  "请说明你选择的「其他」内容。": "Please specify what you meant by “Other.”",
  "请完成「{topic}」的两个必填选择。": "Answer both required questions for “{topic}.”",
  "请说明「其他」问题当时发生了什么。": "Describe what happened for the issue you marked as “Other.”",
  "请填写格式正确的示例邮箱，或取消后续联系。": "Enter a valid sample email address or turn off follow-up contact.",
};

let surveyLocale = "en";
const surveyCopies = new Map();

function surveyLanguage(value) {
  return value === "en" || value === "zh" ? value : null;
}

function surveyReadLocale() {
  const query = surveyLanguage(new URL(location.href).searchParams.get("lang"));
  if (query) {
    surveyWriteLocale(query);
    return query;
  }
  try {
    return surveyLanguage(localStorage.getItem(researchLocaleKey)) || "en";
  } catch {
    return "en";
  }
}

function surveyWriteLocale(locale) {
  try {
    localStorage.setItem(researchLocaleKey, locale);
  } catch {
    // The switch also works when browser storage is disabled.
  }
}

function t(source, substitutions = {}) {
  const text = surveyLocale === "en" ? surveyEnglish[source] || source : source;
  return text.replace(/\{(\w+)\}/g, (token, key) => substitutions[key] ?? token);
}

function surveyCopyText(source) {
  const get = typeof source === "function" ? source : () => t(source);
  const node = document.createTextNode(get());
  surveyCopies.set(node, get);
  return node;
}

function surveyCaptureStaticCopies() {
  const walker = document.createTreeWalker(researchRoot, NodeFilter.SHOW_TEXT);
  while (walker.nextNode()) {
    const node = walker.currentNode;
    const original = node.data;
    const source = original.trim();
    if (Object.hasOwn(surveyEnglish, source)) {
      surveyCopies.set(node, () => original.replace(source, () => t(source)));
    }
  }
}

function surveyRefreshCopies() {
  for (const [node, get] of surveyCopies) {
    if (node.isConnected) node.data = get();
    else surveyCopies.delete(node);
  }
}

Object.assign(surveyEnglish, {
  "问卷预览。回答不会提交。": "Survey preview. Your answers won’t be sent.",
  "预览已完成": "Preview complete",
  "这次回答只显示在当前页，没有发送给 HENGBOT，刷新后不会保留。": "Your answers stay on this page and aren’t sent to HENGBOT. Refreshing clears them.",
  "重新查看": "Start over",
});

const findId = id => researchRoot.querySelector("#" + CSS.escape(id));
"use strict";

const options = {
  owner: [
    ["used", "已收货，并且实际用过"],
    ["untried", "已收货，但还没用过"],
    ["no-device", "还没收到，或没有购买"],
  ],
  tenure: ["不到 1 个星期", "1 星期至 1 个月", "1 至 3 个月", "超过 3 个月"],
  frequency: [["none", "0 次"], ["rare", "1–2 次"], ["some", "3–7 次"], ["often", "8 次或更多"]],
  scenes: ["桌面玩耍", "放在客厅或房间", "和朋友或家人一起玩", "编排动作", "做配件或开发项目", "其他"],
  app: [["yes", "用过"], ["no", "没用过"], ["unsure", "记不清"]],
  os: ["iOS", "Android", "不确定"],
  keep: ["上手与手机 App", "动作与控制", "续航与充电", "表情、声音与反馈", "配件与维护", "外观与手感", "其他"],
  issues: [
    ["setup", "首次设置、配对与手机 App"],
    ["motion", "动作、操控与稳定性"],
    ["power", "续航、充电与电池"],
    ["response", "表情、声音与反馈"],
    ["parts", "配件、维护或维修"],
    ["other", "其他"],
    ["none", "目前没遇到问题"],
    ["unknown", "不记得"],
  ],
  projects: ["编排动作或做小游戏", "3D 打印外观件", "CNC 加工装饰件或底座", "制作桌面场景和道具", "写交互脚本", "日常陪伴或互动", "其他"],
  needs: ["尺寸图或 3D 文件", "可验证的配件安装说明", "更容易用的动作编辑工具", "接口文档或入门例程", "现成玩法和场景模板", "还不确定", "其他"],
};

const form = findId("survey");
const steps = [...form.querySelectorAll("[data-step]")];
const chapterNames = ["使用背景", "最近一次使用", "保留与改善", "关于下一代的建议", "2.0 外观概念", "补充与提交"];
const review = findId("review-dialog");
const reviewContent = findId("review-content");
const reviewButton = findId("open-review");
const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
const otherDrawers = new Map();
const choicePopup = findId("choice-popup");
const pickerButtons = new Map();
let activePicker = null;
let pickerMotion = null;
const back = findId("back");
const next = findId("next");
const error = findId("error");
const receipt = findId("receipt");
const ineligible = findId("ineligible");
const email = findId("email");
const followup = findId("followup");
const ideaList = findId("ideas");
const fileInput = findId("attachments");
const fileList = findId("attachment-list");
const issueDetails = new Map();
const attachments = new Map();
let step = 0;
let ideaCount = 0;
let transitioning = false;
let reviewingEdit = false;
let closingReview = false;
let reviewScroll = 0;

function element(tag, text, className) {
  const node = document.createElement(tag);
  if (text) node.textContent = text;
  if (className) node.className = className;
  return node;
}

function localizedElement(tag, source, className) {
  const node = element(tag, "", className);
  node.append(surveyCopyText(source));
  return node;
}

function makeOptions() {
  for (const group of form.querySelectorAll("[data-field]")) {
    const name = group.dataset.field;
    const choices = element("div", "", "choices");
    for (const option of options[name]) {
      const [value, title] = Array.isArray(option) ? option : [option, option];
      const label = element("label", "", "choice");
      const input = element("input");
      input.type = group.dataset.type || "checkbox";
      input.name = name;
      input.value = value;
      label.append(input, surveyCopyText(title));
      choices.append(label);
    }
    group.id = `field-${name}`;
    group.append(choices);
    if (options[name].includes("其他")) {
      const drawer = element("div", "", "drawer");
      drawer.inert = true;
      const fields = element("div", "", "other-fields drawer-clip");
      const textarea = element("textarea");
      textarea.id = `other-${name}`;
      textarea.rows = 2;
      textarea.maxLength = 1000;
      const title = group.querySelector("legend").firstChild.textContent.trim();
      const label = localizedElement("label", "请说明「其他」", "text-label");
      label.htmlFor = textarea.id;
      label.append(localizedElement("small", "必填", "required"));
      textarea.setAttribute("aria-label", t("{question} 请说明「其他」", {question: t(title)}));
      fields.append(label, textarea);
      drawer.append(fields);
      group.append(drawer);
      otherDrawers.set(name, {drawer, textarea, title});
    }
  }
}

function checked(name) {
  return [...form.querySelectorAll(`input[name="${name}"]:checked`)];
}

function value(name) {
  return checked(name)[0]?.value || "";
}

function setDrawer(drawer, open) {
  drawer.dataset.open = String(open);
  drawer.inert = !open;
}

function syncBranches() {
  const owner = value("owner") === "used";
  setDrawer(findId("owner-questions"), owner);
  setDrawer(findId("os-question"), owner && value("app") === "yes");

  const idle = value("frequency") === "none";
  findId("recent-question").hidden = idle;
  findId("idle-question").hidden = !idle;
  setDrawer(findId("email-question"), followup.checked);
  email.disabled = !followup.checked;
  email.required = followup.checked;

  for (const [name, {drawer, textarea}] of otherDrawers) {
    const active = hasChoice(name, "其他");
    setDrawer(drawer, active);
    textarea.required = active;
    textarea.disabled = !active;
  }
  for (const [key, detail] of issueDetails) {
    const active = hasChoice("issues", key);
    setDrawer(detail.drawer, active);
    detail.count.required = active;
    detail.outcome.required = active;
    detail.description.required = active && key === "other";
    for (const input of [detail.count, detail.outcome, detail.description]) input.disabled = !active;
    syncPicker(detail.count);
    syncPicker(detail.outcome);
  }
}

function hasChoice(name, candidate) {
  return checked(name).some(input => input.value === candidate);
}

function appendDetailField(parent, labelText, control, required = false) {
  const label = localizedElement("label", labelText, "text-label");
  label.htmlFor = control.id;
  label.append(localizedElement("small", required ? "必填" : "选填", required ? "required" : ""));
  parent.append(label, control);
  if (control.tagName === "SELECT" && typeof choicePopup.showPopover === "function") {
    makePicker(control, label);
  }
}

function makePicker(select, label) {
  const trigger = element("button", "", "select-trigger");
  const selected = element("span", select.options[select.selectedIndex].textContent);
  const chevron = element("span");
  trigger.type = "button";
  trigger.id = `${select.id}-picker`;
  selected.id = `${select.id}-value`;
  label.id = `${select.id}-label`;
  label.htmlFor = trigger.id;
  trigger.setAttribute("aria-controls", "choice-popup");
  trigger.setAttribute("aria-haspopup", "listbox");
  trigger.setAttribute("aria-label", label.textContent);
  trigger.setAttribute("aria-labelledby", `${label.id} ${selected.id}`);
  trigger.setAttribute("aria-expanded", "false");
  chevron.setAttribute("aria-hidden", "true");
  trigger.append(selected, chevron);
  select.hidden = true;
  select.insertAdjacentElement("afterend", trigger);
  pickerButtons.set(select, {trigger, selected, label});

  trigger.addEventListener("click", () => {
    if (activePicker?.select === select) closePicker(true);
    else openPicker(select);
  });
  trigger.addEventListener("keydown", event => {
    if (!["ArrowDown", "ArrowUp"].includes(event.key)) return;
    event.preventDefault();
    openPicker(select, event.key === "ArrowUp");
  });
}

function syncPicker(select) {
  const picker = pickerButtons.get(select);
  if (!picker) return;
  picker.trigger.disabled = select.disabled;
  picker.trigger.setAttribute("aria-label", picker.label.textContent);
  picker.selected.textContent = select.options[select.selectedIndex].textContent;
  if (select.disabled && activePicker?.select === select) closePicker();
}

function positionPicker() {
  if (!activePicker) return;
  const rect = activePicker.trigger.getBoundingClientRect();
  if (rect.bottom < 0 || rect.top > window.innerHeight) {
    closePicker();
    return;
  }
  const availableBelow = window.innerHeight - rect.bottom - 14;
  const availableAbove = rect.top - 14;
  const openAbove = availableBelow < Math.min(220, choicePopup.scrollHeight) && availableAbove > availableBelow;
  choicePopup.style.width = `${rect.width}px`;
  choicePopup.style.left = `${Math.max(8, Math.min(window.innerWidth - rect.width - 8, rect.left))}px`;
  choicePopup.style.maxHeight = `${Math.max(48, openAbove ? availableAbove : availableBelow)}px`;
  choicePopup.style.top = openAbove ? "auto" : `${rect.bottom + 6}px`;
  choicePopup.style.bottom = openAbove ? `${window.innerHeight - rect.top + 6}px` : "auto";
  choicePopup.dataset.above = String(openAbove);
}

function openPicker(select, last = false) {
  if (select.disabled) return;
  const picker = pickerButtons.get(select);
  if (activePicker?.select === select) return;
  if (activePicker) activePicker.trigger.setAttribute("aria-expanded", "false");
  pickerMotion?.cancel();
  activePicker = {select, ...picker};
  picker.trigger.setAttribute("aria-expanded", "true");
  choicePopup.setAttribute("aria-labelledby", picker.label.id);
  choicePopup.style.pointerEvents = "";
  choicePopup.replaceChildren();
  for (const option of [...select.options].filter(option => option.value)) {
    const item = element("button", option.textContent);
    item.type = "button";
    item.dataset.choice = option.value;
    item.tabIndex = -1;
    item.setAttribute("role", "option");
    item.setAttribute("aria-selected", String(option.selected));
    item.addEventListener("click", () => {
      select.value = option.value;
      syncPicker(select);
      select.dispatchEvent(new Event("change", {bubbles:true}));
      closePicker(true);
    });
    choicePopup.append(item);
  }
  if (!choicePopup.matches(":popover-open")) choicePopup.showPopover();
  positionPicker();
  if (!activePicker) return;
  const items = [...choicePopup.children];
  const selected = items.find(item => item.getAttribute("aria-selected") === "true");
  (selected || (last ? items.at(-1) : items[0])).focus({preventScroll:true});
  if (!reducedMotion.matches) {
    const distance = choicePopup.dataset.above === "true" ? "9px" : "-9px";
    pickerMotion = choicePopup.animate(
      [{opacity:0, transform:`translateY(${distance})`}, {opacity:1, transform:"translateY(0)"}],
      {duration:390, easing:"cubic-bezier(.21,.76,.25,1)"},
    );
  }
}

function closePicker(restore = false, immediate = false) {
  if (!activePicker) return;
  const {trigger} = activePicker;
  activePicker = null;
  trigger.setAttribute("aria-expanded", "false");
  if (restore) trigger.focus({preventScroll:true});
  pickerMotion?.cancel();
  choicePopup.style.pointerEvents = "none";
  if (reducedMotion.matches || immediate) {
    choicePopup.hidePopover();
    return;
  }
  const distance = choicePopup.dataset.above === "true" ? "7px" : "-7px";
  pickerMotion = choicePopup.animate(
    [{opacity:1, transform:"translateY(0)"}, {opacity:0, transform:`translateY(${distance})`}],
    {duration:215, easing:"ease", fill:"forwards"},
  );
  pickerMotion.finished.then(() => {
    if (!activePicker && choicePopup.matches(":popover-open")) choicePopup.hidePopover();
  }).catch(() => {});
}

choicePopup.addEventListener("keydown", event => {
  if (event.key === "Escape" || event.key === "Tab") {
    if (event.key === "Escape") event.preventDefault();
    closePicker(true, event.key === "Tab");
    return;
  }
  if (!["ArrowDown", "ArrowUp", "Home", "End"].includes(event.key)) return;
  event.preventDefault();
  const items = [...choicePopup.children];
  const current = items.indexOf(document.activeElement);
  const nextIndex = event.key === "Home" ? 0 : event.key === "End" ? items.length - 1
    : (current + (event.key === "ArrowDown" ? 1 : -1) + items.length) % items.length;
  items[nextIndex].focus();
});
document.addEventListener("pointerdown", event => {
  if (activePicker && !choicePopup.contains(event.target) && !activePicker.trigger.contains(event.target)
    && !event.target.closest(".locale-switch")) closePicker();
});
window.addEventListener("scroll", positionPicker, {passive:true});
window.addEventListener("resize", positionPicker);

function makeSelect(id, labels) {
  const select = element("select");
  select.id = id;
  for (const label of ["", ...labels]) {
    const option = localizedElement("option", label || "请选择");
    option.value = label;
    select.add(option);
  }
  return select;
}

function makeIssueDetails() {
  const detailsRoot = findId("issue-details");
  for (const [key, title] of options.issues.filter(([key]) => !["none", "unknown"].includes(key))) {
    const drawer = element("div", "", "drawer");
    const clip = element("div", "", "drawer-clip");
    const detail = element("section", "", "detail");
    const grid = element("div", "", "detail-grid");
    const count = makeSelect(`count-${key}`, ["只遇到一次", "遇到过几次", "经常发生", "不记得"]);
    const outcome = makeSelect(`outcome-${key}`, ["还能继续", "处理后才能继续", "中断了，没能继续", "不记得"]);
    const description = element("textarea");
    description.id = `description-${key}`;
    description.rows = 3;
    description.maxLength = 1500;

    const countRow = element("div");
    const outcomeRow = element("div");
    appendDetailField(countRow, "发生过几次？", count, true);
    appendDetailField(outcomeRow, "当时还能继续吗？", outcome, true);
    grid.append(countRow, outcomeRow);
    detail.append(localizedElement("h3", () => t("补充：{topic}", {topic: t(title)})), grid);
    appendDetailField(detail, "当时发生了什么？", description, key === "other");
    clip.append(detail);
    drawer.append(clip);
    detailsRoot.append(drawer);
    issueDetails.set(key, {drawer, count, outcome, description, title});
  }
}

function addIdea(focus = false) {
  const row = element("div", "", "idea");
  const area = element("textarea");
  area.name = "idea";
  area.rows = 2;
  area.maxLength = 1000;
  const number = ++ideaCount;
  area.dataset.ideaNumber = String(number);
  area.setAttribute("aria-label", t("玩法想法 {number}", {number}));
  row.append(area);
  if (ideaList.children.length) {
    const remove = localizedElement("button", "移除", "text-button");
    remove.type = "button";
    remove.dataset.ideaNumber = String(number);
    remove.setAttribute("aria-label", t("移除玩法想法 {number}", {number}));
    remove.addEventListener("click", async () => {
      if (row.dataset.removing) return;
      row.dataset.removing = "true";
      row.inert = true;
      await animateRow(row, false);
      row.remove();
      findId("add-idea").focus();
    });
    row.append(remove);
  }
  ideaList.append(row);
  if (focus) {
    void animateRow(row, true);
    area.focus();
  }
}

function showAttachments(newKeys = new Set()) {
  fileList.replaceChildren();
  for (const [key, name] of attachments) {
    const item = element("li");
    const remove = localizedElement("button", "移除", "text-button");
    remove.type = "button";
    remove.dataset.attachmentName = name;
    remove.setAttribute("aria-label", t("移除附件 {name}", {name}));
    remove.addEventListener("click", async () => {
      remove.disabled = true;
      attachments.delete(key);
      await animateRow(item, false);
      item.remove();
      fileInput.focus({preventScroll: true});
    });
    item.append(element("span", name), remove);
    fileList.append(item);
    if (newKeys.has(key)) void animateRow(item, true);
  }
}

function clearError() {
  error.hidden = true;
  error.textContent = "";
}

function showError(message, target) {
  error.textContent = message;
  error.hidden = false;
  const focusTarget = pickerButtons.get(target)?.trigger || target;
  focusTarget?.focus({preventScroll: true});
  (focusTarget || error).scrollIntoView({block: "center"});
}

function focusQuestion(target, fallback, respectLocation = false) {
  const node = target && findId(target);
  if (!node && !respectLocation) researchRoot.querySelector(".survey-shell").scrollIntoView({block: "start"});
  const input = node?.matches("input, textarea, select") ? node : node?.querySelector("input:not(:disabled), textarea:not(:disabled), select:not(:disabled)");
  const destination = pickerButtons.get(input)?.trigger || node;
  if (destination) destination.scrollIntoView({block: "center", behavior: reducedMotion.matches ? "auto" : "smooth"});
  (pickerButtons.get(input)?.trigger || input || fallback).focus({preventScroll: true});
}

async function animate(node, frames, duration) {
  if (!node || reducedMotion.matches || typeof node.animate !== "function") return;
  const motion = node.animate(frames, {duration, easing: "cubic-bezier(.25,.7,.2,1)"});
  await motion.finished.catch(() => {});
}

async function animateRow(row, expand) {
  const height = row.getBoundingClientRect().height;
  const frames = [{height:"0px", opacity:0, overflow:"clip"}, {height:`${height}px`, opacity:1, overflow:"clip"}];
  await animate(row, expand ? frames : frames.reverse(), 420);
}

async function switchPanel(outgoing, show, incoming, direction = 1) {
  if (transitioning) return false;
  closePicker(false, true);
  transitioning = true;
  next.disabled = true;
  back.disabled = true;
  await animate(outgoing, [{opacity:1, transform:"translateY(0)"}, {opacity:0, transform:`translateY(${-8 * direction}px)`}], 240);
  show();
  await animate(incoming, [{opacity:0, transform:`translateY(${12 * direction}px)`}, {opacity:1, transform:"translateY(0)"}], 380);
  transitioning = false;
  back.disabled = false;
  updateAction();
  return true;
}

function setProgress(completed) {
  const meter = findId("progress");
  meter.style.setProperty("--survey-progress", `${100 * completed / steps.length}%`);
  meter.setAttribute("aria-valuenow", String(completed));
  meter.setAttribute("aria-valuetext", t("已完成 {done} 个章节，共 {total} 个章节", {done: completed, total: steps.length}));
}

function renderActionLabel() {
  next.textContent = t(reviewingEdit ? "保存并返回总览" : step === steps.length - 1 ? "完成预览" : "下一步");
}

function renderStep(index) {
  step = index;
  clearError();
  form.hidden = false;
  receipt.hidden = true;
  ineligible.hidden = true;
  steps.forEach((panel, n) => { panel.hidden = n !== index; });
  back.hidden = index === 0 || reviewingEdit;
  renderActionLabel();
  setProgress(index);
  syncBranches();
}

async function showStep(index, target = null, keepScroll = false) {
  const previous = form.hidden ? (receipt.hidden ? ineligible : receipt) : steps[step];
  const moved = await switchPanel(previous, () => {
    renderStep(index);
    focusQuestion(target, steps[index].querySelector("h2"), keepScroll);
  }, steps[index], index < step ? -1 : 1);
  if (moved) updateAction();
}

function validateChapter(index) {
  if (index === 0 && !value("owner")) {
    return [t("请选择收货和使用情况。"), form.querySelector('[name="owner"]')];
  }
  if (index === 0 && value("owner") === "used" && !value("frequency")) {
    return [t("请选择最近 30 天的使用次数。"), form.querySelector('[name="frequency"]')];
  }

  for (const [name, {textarea}] of otherDrawers) {
    if (steps[index].contains(textarea) && hasChoice(name, "其他") && !textarea.value.trim()) {
      return [t("请说明你选择的「其他」内容。"), textarea];
    }
  }
  if (index === 2) {
    for (const [key, detail] of issueDetails) {
      if (!hasChoice("issues", key)) continue;
      if (!detail.count.value || !detail.outcome.value) {
        return [t("请完成「{topic}」的两个必填选择。", {topic: t(detail.title)}), !detail.count.value ? detail.count : detail.outcome];
      }
      if (key === "other" && !detail.description.value.trim()) {
        return [t("请说明「其他」问题当时发生了什么。"), detail.description];
      }
    }
  }
  if (index === 5 && followup.checked && !email.validity.valid) {
    return [t("请填写格式正确的示例邮箱，或取消后续联系。"), email];
  }
  return null;
}

function updateAction() {
  const invalid = validateChapter(step);
  next.disabled = transitioning || Boolean(invalid);
  return invalid;
}

function choiceLabels(name) {
  return checked(name).map(input => input.parentElement.textContent.trim()).join(surveyLocale === "en" ? ", " : "、");
}

function answerText(id) {
  return findId(id).value.trim();
}

function choiceQuestion(name, applicable = true) {
  const title = findId(`field-${name}`).querySelector("legend").firstChild.textContent.trim();
  const answer = choiceLabels(name);
  const rows = [[title, answer, `field-${name}`, applicable]];
  if (applicable && otherDrawers.has(name) && hasChoice(name, "其他")) {
    rows.push([`${title} · ${t("其他说明")}`, answerText(`other-${name}`), `other-${name}`]);
  }
  return rows;
}

function allAnswers() {
  const idle = value("frequency") === "none";
  const issueRows = [];
  for (const [key, detail] of issueDetails) {
    if (!hasChoice("issues", key)) continue;
    const title = t(detail.title);
    issueRows.push(
      [`${title} · ${t("发生过几次？")}`, t(detail.count.value), detail.count.id],
      [`${title} · ${t("当时还能继续吗？")}`, t(detail.outcome.value), detail.outcome.id],
      [`${title} · ${t("当时发生了什么？")}`, detail.description.value.trim(), detail.description.id],
    );
  }
  const ideas = [...ideaList.querySelectorAll("textarea")].map(area => area.value.trim()).filter(Boolean);
  return [
    [...choiceQuestion("owner"), ...choiceQuestion("tenure"), ...choiceQuestion("frequency"), ...choiceQuestion("scenes"), ...choiceQuestion("app"), ...choiceQuestion("os", value("app") === "yes")],
    [
      [t("最近一次，你想让 Sirius 做什么？后来发生了什么？"), answerText("recent"), "recent", !idle],
      [t("最近一个月没用 Sirius，主要是因为什么？"), answerText("idle"), "idle", idle],
    ],
    [...choiceQuestion("keep"), ...choiceQuestion("issues"), ...issueRows],
    [
      [t("你希望它能做什么，或和你一起玩什么？"), ideas.join("\n"), "ideas"],
      ...choiceQuestion("projects"),
      ...choiceQuestion("needs"),
      [t("有具体项目的话，可以写一句"), answerText("project-detail"), "project-detail"],
    ],
    [
      [t("哪一款更适合你的使用场景？"), choiceLabels("appearance"), "appearance-choices"],
      [t("哪个细节影响了你的选择？"), answerText("appearance-note"), "appearance-note"],
    ],
    [
      [t("还有什么我们没问到？"), answerText("other"), "other"],
      [t("添加照片或视频"), [...attachments.values()].join(surveyLocale === "en" ? ", " : "、"), "attachments"],
      [t("我愿意参加后续访谈或原型试用"), t(followup.checked ? "愿意" : "未报名"), "followup"],
      [t("联系邮箱"), email.value.trim(), "email", followup.checked],
    ],
  ];
}

function renderReview() {
  reviewContent.replaceChildren();
  allAnswers().forEach((answers, index) => {
    const section = element("section", "", "review-section");
    section.append(element("h3", t(chapterNames[index])));
    for (const [title, answer, target, applicable = true] of answers) {
      const row = element("div", "", "review-row");
      const text = element("div");
      text.append(
        element("p", title, "review-question"),
        element("p", applicable ? answer || t("未回答") : t("不适用"), "review-value"),
      );
      row.append(text);
      if (applicable) {
        const edit = element("button", t("修改"), "text-button");
        edit.type = "button";
        edit.dataset.answerEdit = target;
        edit.setAttribute("aria-label", t("修改：{question}", {question: title}));
        edit.addEventListener("click", async () => {
          if (closingReview || transitioning) return;
          reviewScroll = review.scrollTop;
          await closeReview(false);
          reviewingEdit = true;
          await showStep(index, target, true);
        });
        row.append(edit);
      }
      section.append(row);
    }
    reviewContent.append(section);
  });
}

async function openReview(restorePosition = false) {
  if (review.open || closingReview) return;
  renderReview();
  review.showModal();
  review.scrollTop = restorePosition ? reviewScroll : 0;
  await animate(review, [{opacity:0, transform:"translateY(14px)"}, {opacity:1, transform:"translateY(0)"}], 380);
}

async function closeReview(restoreFocus = true) {
  if (!review.open || closingReview) return;
  closingReview = true;
  await animate(review, [{opacity:1, transform:"translateY(0)"}, {opacity:0, transform:"translateY(10px)"}], 240);
  review.close();
  closingReview = false;
  if (restoreFocus) reviewButton.focus({preventScroll: true});
}

function renderReceiptSummary() {
  const summary = findId("answer-summary");
  summary.replaceChildren();
  for (const chapter of allAnswers()) {
    for (const [label, response, target, applicable = true] of chapter) {
      if (applicable && response) summary.append(element("dt", label), element("dd", response));
    }
  }
}

async function showReceipt() {
  renderReceiptSummary();
  await switchPanel(steps[step], () => {
    form.hidden = true;
    receipt.hidden = false;
    setProgress(steps.length);
    findId("answer-review").open = false;
    focusQuestion(null, findId("done-title"));
  }, receipt);
}

form.addEventListener("submit", async event => {
  event.preventDefault();
  if (form.hidden || transitioning) return;
  const invalid = validateChapter(step);
  if (invalid) {
    showError(...invalid);
    return;
  }
  clearError();
  if (step === 0 && value("owner") !== "used") {
    reviewingEdit = false;
    await switchPanel(steps[step], () => {
      form.hidden = true;
      ineligible.hidden = false;
      focusQuestion(null, findId("not-yet-title"));
    }, ineligible);
    return;
  }
  if (reviewingEdit) {
    reviewingEdit = false;
    await showStep(5, null, true);
    await openReview(true);
    return;
  }
  if (step === steps.length - 1) {
    await showReceipt();
    return;
  }
  await showStep(step + 1);
});

form.addEventListener("input", () => {
  clearError();
  updateAction();
});
form.addEventListener("change", event => {
  const target = event.target;
  if (target.name === "issues" && target.checked) {
    const isExclusive = ["none", "unknown"].includes(target.value);
    for (const input of checked("issues")) {
      if (input !== target && (isExclusive || ["none", "unknown"].includes(input.value))) input.checked = false;
    }
  }
  syncBranches();
  updateAction();
});

fileInput.addEventListener("change", () => {
  const newKeys = new Set();
  for (const file of fileInput.files) {
    const key = `${file.name}:${file.size}:${file.lastModified}`;
    if (!attachments.has(key)) newKeys.add(key);
    attachments.set(key, file.name);
  }
  fileInput.value = "";
  showAttachments(newKeys);
});
back.addEventListener("click", () => showStep(step - 1));
findId("add-idea").addEventListener("click", () => addIdea(true));
findId("change-owner").addEventListener("click", () => showStep(0));
findId("edit-answers").addEventListener("click", () => showStep(5));
findId("restart").addEventListener("click", () => {
  form.reset();
  ideaList.replaceChildren();
  ideaCount = 0;
  attachments.clear();
  showAttachments();
  addIdea();
  showStep(0);
});
reviewButton.addEventListener("click", () => openReview());
findId("close-review").addEventListener("click", () => closeReview());
review.addEventListener("cancel", event => {
  event.preventDefault();
  void closeReview();
});

const hbFeedbackEnglishTitle = document.title;
function renderSurveyLanguage() {
  const dialogScroll = review.open ? review.scrollTop : 0;
  const activeAnswer = document.activeElement?.dataset.answerEdit;
  document.documentElement.lang = surveyLocale === "en" ? "en" : "zh-CN";
  document.title = surveyLocale === "en" ? hbFeedbackEnglishTitle : t("一起改进 Sirius · HENGBOT");
  surveyRefreshCopies();
  researchRoot.dispatchEvent(new CustomEvent('hengbot:researchlanguagechange', { bubbles: true, detail: { language: surveyLocale } }));
  const meter = findId("progress");
  meter.setAttribute("aria-label", t("问卷进度"));
  setProgress(Number(meter.getAttribute("aria-valuenow")));
  for (const group of document.querySelectorAll(".hb-research-locale, .hb-research .locale-switch")) {
    group.setAttribute("aria-label", t("页面语言"));
    for (const button of group.querySelectorAll("[data-locale]")) {
      button.setAttribute("aria-pressed", String(button.dataset.locale === surveyLocale));
    }
  }
  fileInput.setAttribute("aria-label", t("选择照片或视频"));
  for (const {textarea, title} of otherDrawers.values()) {
    textarea.setAttribute("aria-label", t("{question} 请说明「其他」", {question: t(title)}));
  }
  for (const idea of ideaList.querySelectorAll("[data-idea-number]")) {
    const key = idea.matches("button") ? "移除玩法想法 {number}" : "玩法想法 {number}";
    idea.setAttribute("aria-label", t(key, {number: idea.dataset.ideaNumber}));
  }
  for (const remove of fileList.querySelectorAll("[data-attachment-name]")) {
    remove.setAttribute("aria-label", t("移除附件 {name}", {name: remove.dataset.attachmentName}));
  }
  for (const {count, outcome} of issueDetails.values()) {
    syncPicker(count);
    syncPicker(outcome);
  }
  if (activePicker) {
    for (const choice of choicePopup.querySelectorAll("[data-choice]")) {
      choice.textContent = t(choice.dataset.choice);
    }
    positionPicker();
  }
  renderActionLabel();
  const invalid = updateAction();
  if (!error.hidden && invalid) error.textContent = invalid[0];
  if (review.open) {
    renderReview();
    review.scrollTop = dialogScroll;
    if (activeAnswer) {
      reviewContent.querySelector(`[data-answer-edit="${CSS.escape(activeAnswer)}"]`)?.focus({preventScroll: true});
    }
  }
  if (!receipt.hidden) renderReceiptSummary();
}

function setSurveyLocale(locale, persist = true) {
  if (!surveyLanguage(locale)) return;
  const x = window.scrollX;
  const y = window.scrollY;
  surveyLocale = locale;
  if (persist) surveyWriteLocale(locale);
  const url = new URL(location.href);
  url.searchParams.set("lang", locale);
  history.replaceState(history.state, "", url);
  renderSurveyLanguage();
  window.scrollTo({left: x, top: y, behavior: "instant"});
}

surveyLocale = surveyReadLocale();
surveyCaptureStaticCopies();
makeOptions();
makeIssueDetails();
addIdea();
renderStep(0);
renderSurveyLanguage();
for (const button of document.querySelectorAll(".hb-research-locale [data-locale], .hb-research .locale-switch [data-locale]")) {
  button.addEventListener("click", () => setSurveyLocale(button.dataset.locale));
}
window.addEventListener("storage", event => {
  if (event.key === researchLocaleKey && event.newValue !== surveyLocale) {
    setSurveyLocale(event.newValue, false);
  }
});

})();
