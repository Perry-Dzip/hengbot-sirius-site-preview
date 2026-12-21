const bilingual = (en, zh) => ({ en, zh });
export const commerceConfig = Object.freeze({
 currency: 'USD',
 policies: {warranty: "./?view=warranty"}
});

export const commonBox = Object.freeze([
  bilingual('Sirius robot × 1', 'Sirius 机器人 × 1'),
  bilingual('User manual', '用户手册'),
  bilingual('Carry bag', '手提包'),
  bilingual('Fast-charging adapter', '快充电源适配器'),
  bilingual('USB-C charging cable', 'USB-C 充电线'),
]);

// Keep the comparison footer aligned with the visible radio options.
const referencePrice = (key, fallback) => {
  const field = document.querySelector('[name="sirius-kit"][data-kit="'+key+'"]');
  return Number(field?.dataset.price) || fallback;
};
export const kits = Object.freeze([
  Object.freeze({
    id:'starter', name:'Starter', price:referencePrice('starter',899),
    controller:false, extraBattery:false, chargingDock:false
  }),
  Object.freeze({
    id:'essentials', name:'Essentials', price:referencePrice('essentials',1059),
    controller:true, extraBattery:true, chargingDock:true
  })
]);
