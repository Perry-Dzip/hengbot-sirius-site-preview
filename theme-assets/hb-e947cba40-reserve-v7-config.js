const item = (en, zh, option) => ({label:{en, zh}, option});
export const commerceConfig = Object.freeze({
 currency: 'USD',
 policies: {warranty: "./?view=warranty"}
});

// Order each optional item alongside its related standard accessories.
export const boxContents = Object.freeze([
  item('Sirius robot × 1', 'Sirius 机器人 × 1'),
  item('Carry box with handle', '便携式包装盒'),
  item('Gamepad · black or white', '手柄 · 黑色或白色', 'controller'),
  item('Fast-charging adapter', '快充电源适配器'),
  item('USB-C charging cables × 2 (straight and right-angle)', 'USB-C 充电线 × 2（直头、L 形头各一根）'),
  item('Charging dock', '充电仓', 'chargingDock'),
  item('Paw covers', '脚套'),
  item('Zip ties for paw covers', '脚套固定扎带'),
  item('Spare battery ×\u00a01', '备用电池 × 1', 'extraBattery'),
  item('Basic repair kit', '简易维修工具包'),
  item('User manual', '用户手册'),
]);

// Keep the comparison footer aligned with the visible radio options.
const referencePrice = (key, fallback) => {
  const field = globalThis.document?.querySelector('[name="sirius-kit"][data-kit="'+key+'"]');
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
