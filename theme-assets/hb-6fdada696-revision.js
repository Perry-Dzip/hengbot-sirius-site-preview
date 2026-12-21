import {initFAQDrawers} from "./hb-2655453d4-faq-drawers.js";
import {initScenarioDrawer} from "./hb-b5afe9e04-scenario-drawer.js";
if (document.body.dataset.page !== 'home') initFAQDrawers();
const navigationLanguage=new URL(location.href).searchParams.get('lang')==='zh'?'zh':'en';
for(const link of document.querySelectorAll('[data-scenario-link],[data-detail-link]')){const url=new URL(link.href);url.searchParams.set('lang',navigationLanguage);link.href=url.href;}
const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];
const menu=$('#scenario-menu');
initScenarioDrawer();
