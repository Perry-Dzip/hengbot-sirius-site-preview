// V7 presentation data. These are local reference figures, not an approved live offer.
// Source: current reserve-copy.js, checked against the 2026-11-03 snapshot/brief.
// No Shopify client, variant ID, payment URL or live order API is included here.
const bilingual = (en, zh) => ({ en, zh });

export const commerceConfig = Object.freeze({
  mode: 'deposit', // Future option: 'direct_purchase'. Both remain preview-only in this Demo.
  currency: 'USD',
  pricingStatus: 'reference',
  pricingAsOf: '2026-11-03',
  liveCheckoutEnabled: false,
  offer: Object.freeze({ today: 10, credit: 50 }),
  supportEmail: 'support@hengbot.com',
  policies: Object.freeze({
    returns: "./?view=returns",
    warranty: "./?view=warranty",
    shipping: "./?view=shipping",
    privacy: "./?view=privacy",
    terms: "./?view=terms",
    // The existing voucher document includes internal review notes. Do not expose it as signed terms.
    voucher: null,
  }),
});

export const commonBox = Object.freeze([
  bilingual('Sirius robot × 1', 'Sirius 机器人 × 1'),
  bilingual('User manual', '用户手册'),
  bilingual('Carry bag', '手提包'),
  bilingual('Fast-charging adapter', '快充电源适配器'),
  bilingual('USB-C charging cable', 'USB-C 充电线'),
]);

export const kits = Object.freeze([
  Object.freeze({
    id: 'starter', name: 'Starter', price: 899, sku: null,
    title: bilingual('Your first hello.', '从第一次招呼开始。'),
    description: bilingual('Sirius and the essentials to get started.', 'Sirius 主机与开始使用所需的标准配件。'),
    image: globalThis.HBSiriusDraft.asset("/assets/reserve-v7/kit-starter-photo.webp"),
    imageAlt: bilingual('Starter: Sirius, carry case and standard accessories', 'Starter 套装：Sirius、手提箱与标准配件'),
    extras: [], controller: false, extraBattery: false, chargingDock: false,
  }),
  Object.freeze({
    id: 'essentials', name: 'Essentials', price: 1059, sku: null,
    title: bilingual('A little more play.', '再多一点玩乐。'),
    description: bilingual('Add a controller, charging dock and an extra battery.', '在标准配件之外，增加手柄、充电仓和一块额外电池。'),
    image: globalThis.HBSiriusDraft.asset("/assets/reserve-v7/kit-essentials-photo.webp"),
    imageAlt: bilingual('Essentials: Sirius with controller, charging dock and extra battery', 'Essentials 套装：Sirius、手柄、充电仓和额外电池'),
    extras: [bilingual('Controller', '控制手柄'), bilingual('Charging dock', '充电仓'), bilingual('Extra battery × 1', '额外电池 × 1')],
    controller: true, extraBattery: true, chargingDock: true,
  }),
]);

export function kitTotals(kitId = 'starter', quantity = 1) {
  const kit = kits.find(item => item.id === kitId) || kits[0];
  const count = Math.max(1, Math.min(9, Math.round(Number(quantity) || 1)));
  const today = commerceConfig.offer.today;
  const credit = commerceConfig.offer.credit;
  return {
    kit, quantity: count, today, credit,
    later: kit.price - credit,
    combined: today + kit.price - credit,
    saving: credit - today,
    directTotal: kit.price * count,
  };
}

// Editorial gaps for the developer handoff, not consumer-facing promises.
export const pendingApprovals = Object.freeze([
  'Approve launch prices and sync the confirmed Starter/Essentials accessory lists with the live SKUs.',
  'Sign voucher eligibility, validity, redemption, refund and offer-combination terms before activating a checkout.',
  'Confirm shipping destinations, timing, taxes/shipping and current software/AI service terms.',
  'Confirm production material wording and numeric specifications before publishing; no material grade is asserted here.',
]);
