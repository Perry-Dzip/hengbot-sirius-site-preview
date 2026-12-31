// Align the product story with the PRE-ORDER comparison. The Liquid
// markup remains readable before the scene player or translations load.
import {boxContents, kits} from './hb-e947cba40-reserve-v7-config.js?v=6fff83f8ef61';

const root = document.documentElement;
const starter = kits.find(kit => kit.id === 'starter');
const essentials = kits.find(kit => kit.id === 'essentials');
const inKit = (kit, item) => !item.option || kit[item.option];
const included = boxContents.filter(item => inKit(starter, item) && inKit(essentials, item));
const extras = boxContents.filter(item => !inKit(starter, item) && inKit(essentials, item));

function writeList(selector, rows, lang) {
  const list = document.querySelector(selector);
  if (!list) return;
  rows.forEach(({label}, index) => {
    const li = list.children[index] || list.appendChild(document.createElement('li'));
    if (li.textContent !== label[lang]) li.textContent = label[lang];
  });
  while (list.children.length > rows.length) list.lastElementChild.remove();
}

const summary = document.querySelectorAll('[data-sirius-offer="starter"] li');
summary.forEach(li => { li.dataset.hbSiriusEn = li.textContent; });
function syncKitCopy() {
  const lang = root.lang.startsWith('zh') ? 'zh' : 'en';
  writeList('[data-sirius-included]', included, lang);
  writeList('[data-sirius-extras]', extras, lang);
  summary.forEach(li => { li.textContent = lang === 'zh' ? li.dataset.hbSiriusZh : li.dataset.hbSiriusEn; });
}

for (const kit of kits) {
  const value = document.querySelector('[data-sirius-offer="' + kit.id + '"] .hb-offer-heading strong');
  if (value) value.textContent = '$' + kit.price.toLocaleString('en-US');
}
syncKitCopy();
new MutationObserver(syncKitCopy).observe(root, {attributes:true, attributeFilter:['lang']});
