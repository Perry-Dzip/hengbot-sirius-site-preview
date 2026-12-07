import { commerceConfig, kits, kitTotals } from "./hb-e947cba40-reserve-v7-config.js";

const icons = {
  search: '<circle cx="10.5" cy="10.5" r="6"/><path d="m15 15 4.4 4.4"/>',
  account: '<circle cx="12" cy="7.5" r="3.2"/><path d="M5.5 20v-1a6.5 6.5 0 0 1 13 0v1"/>',
  cart: '<path d="M5 7.5h14l1.3 12a1 1 0 0 1-1 1H4.7a1 1 0 0 1-1-1L5 7.5Z"/><path d="M9 10V6a3 3 0 0 1 6 0v4"/>',
};
const labels = {
  search: ['Search', '搜索'],
  account: ['Account', '账户'],
  cart: ['Cart', '购物车'],
};
const searchGroups = [
  {
    title: ['Product and ordering', '产品与预订'],
    links: [
      ['Sirius product details', 'Sirius 产品详情', './?view=sirius'],
      ['Deposit voucher', '定金抵扣券', '#overview'],
      ['Starter and Essentials kits', 'Starter 与 Essentials 套装', '#v7-kits'],
    ],
  },
  {
    title: ['Help and support', '帮助与支持'],
    links: [
      ['Voucher FAQ', '定金券常见问题', '#reserve-faq'],
      ['Tracking Order', '订单查询', './?view=tracking'],
      ['Support Center', '支持中心', './?view=support'],
    ],
  },
];
const cartKey = 'sirius-v7-preview-cart';
const money = new Intl.NumberFormat('en-US', { style: 'currency', currency: commerceConfig.currency, maximumFractionDigits: 0 }).format;
const t = (en, zh) => document.documentElement.lang.startsWith('zh') ? zh : en;

export function mountReserveShopTools(...hosts) {
  const toolbar = document.createElement('div');
  toolbar.className = 'reserve-shop-tools';
  toolbar.setAttribute('role', 'group');
  toolbar.innerHTML = Object.entries(icons).map(([key, icon]) =>
    `<button type="button" data-reserve-tool="${key}" aria-haspopup="dialog"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.45" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${icon}</svg>${key === 'cart' ? '<i hidden></i>' : ''}</button>`
  ).join('');
  hosts.filter(Boolean).forEach(host => host.prepend(toolbar.cloneNode(true)));

  const dialog = document.createElement('dialog');
  dialog.className = 'v7-preview-dialog reserve-tool-dialog';
  dialog.setAttribute('aria-labelledby', 'reserve-tool-title');
  document.body.append(dialog);

  let active;
  let opener;
  let cart;
  try {
    const stored = JSON.parse(sessionStorage.getItem(cartKey) || 'null');
    if (stored?.mode === 'deposit' || (stored?.mode === 'direct_purchase' && kits.some(kit => kit.id === stored.kit))) cart = stored;
  } catch {}

  function syncTools() {
    document.querySelectorAll('.reserve-shop-tools').forEach(group => {
      group.setAttribute('aria-label', t('Shop tools', '商店工具'));
      group.querySelectorAll('[data-reserve-tool]').forEach(button => {
        const label = t(...labels[button.dataset.reserveTool]);
        button.setAttribute('aria-label', label);
        button.title = label;
        const dot = button.querySelector('i');
        if (dot) dot.hidden = !cart;
      });
    });
  }

  function storeCart(value) {
    cart = value;
    try {
      if (value) sessionStorage.setItem(cartKey, JSON.stringify(value));
      else sessionStorage.removeItem(cartKey);
    } catch {}
    syncTools();
  }

  function renderSearch(query = '') {
    const terms = query.trim().toLocaleLowerCase().split(/\s+/).filter(Boolean);
    const groups = searchGroups.map(group => ({
      title: group.title,
      links: group.links.filter(([en, zh]) => terms.every(term => `${en} ${zh}`.toLocaleLowerCase().includes(term))),
    })).filter(group => group.links.length);
    const language = document.documentElement.lang.startsWith('zh') ? 'zh' : 'en';
    dialog.querySelector('.reserve-tool-results').innerHTML = groups.length
      ? groups.map(({title, links}) => `<section><h3>${t(...title)}</h3><ul>${links.map(([en, zh, url]) => {
          const target = url.startsWith('#') ? url : `${url}&amp;lang=${language}`;
          return `<li><a href="${target}">${t(en, zh)}</a></li>`;
        }).join('')}</ul></section>`).join('')
      : `<p class="reserve-tool-empty" role="status">${t('No matching pages.', '没有找到相关页面。')}</p>`;
  }

  function renderCart() {
    const isDirect = cart?.mode === 'direct_purchase';
    const totals = cart && kitTotals(cart.kit, cart.quantity);
    const canPreview = window.ReserveV7Commerce?.getSelection().mode === cart?.mode;
    if (!cart) return `<p>${t('Your preview cart is empty.', '预览购物车为空。')}</p>`;
    return `<p class="reserve-tool-cart-line"><strong>${isDirect ? `Sirius ${totals.kit.name} × ${totals.quantity}` : t('Sirius deposit voucher × 1', 'Sirius 定金抵扣券 × 1')}</strong><strong>${money(isDirect ? totals.directTotal : totals.today)}</strong></p>
      <p>${t('Local preview only. No payment or order is created.', '仅供本地预览，不会扣款或创建订单。')}</p>
      <div class="reserve-tool-cart-actions"><button type="button" data-preview-cart-remove>${t('Remove', '移除')}</button>${canPreview ? `<button type="button" class="v7-button" data-preview-cart-order>${t('Preview order', '预览订单')}</button>` : ''}</div>`;
  }

  function render() {
    dialog.dataset.reserveTool = active;
    const title = t(...labels[active]);
    let content = renderCart();
    if (active === 'search') content = `<input type="search" placeholder="${t('Search Sirius, kits or support', '搜索 Sirius、套装或支持')}" aria-label="${title}"><div class="reserve-tool-results"></div>`;
    if (active === 'account') content = `<p>${t('Customer accounts are not connected in this preview.', '本地预览尚未连接客户账户。')}</p><p><a href="./?view=tracking">${t('Track an order', '查询订单')}</a> · <a href="./?view=support">${t('Contact support', '联系支持')}</a></p>`;
    dialog.innerHTML = `<button class="v7-dialog-close" type="button" data-tool-close aria-label="${t('Close', '关闭')}">×</button><h2 id="reserve-tool-title">${title}</h2>${content}`;
    if (active === 'search') renderSearch();
  }

  function open(name, button) {
    active = name;
    opener = button;
    render();
    dialog.showModal();
    dialog.querySelector(active === 'search' ? 'input' : '[data-tool-close]').focus();
  }

  document.addEventListener('click', event => {
    const button = event.target.closest('[data-reserve-tool], [data-shop-add]');
    if (!button) return;
    if (button.matches('[data-shop-add]')) {
      const selection = window.ReserveV7Commerce?.getSelection();
      if (!selection) return;
      storeCart({mode: selection.mode, kit: selection.kit.id, quantity: selection.quantity});
      open('cart', button);
    } else {
      open(button.dataset.reserveTool, button);
    }
  });
  dialog.addEventListener('keydown', event => {
    if (event.key !== 'Escape') return;
    event.preventDefault();
    dialog.close();
  });
  dialog.addEventListener('input', event => {
    if (event.target.matches('input[type="search"]')) renderSearch(event.target.value);
  });
  dialog.addEventListener('click', event => {
    if (event.target.closest('[data-tool-close], a')) dialog.close();
    if (event.target.closest('[data-preview-cart-remove]')) {
      storeCart(null);
      render();
      dialog.querySelector('[data-tool-close]').focus();
    }
    if (event.target.closest('[data-preview-cart-order]')) {
      const commerce = window.ReserveV7Commerce;
      if (cart.mode === 'direct_purchase') {
        commerce.selectKit(cart.kit);
        commerce.setQuantity(cart.quantity);
      }
      dialog.close();
      commerce.openPreview(opener);
    }
  });
  dialog.addEventListener('close', () => {
    if (opener?.getClientRects().length && !opener.closest('[hidden], [inert]')) opener.focus({ preventScroll: true });
  });
  window.addEventListener('v7:language', () => {
    syncTools();
    if (dialog.open) render();
  });
  syncTools();
}
