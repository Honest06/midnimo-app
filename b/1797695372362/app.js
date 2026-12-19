import {labels as t,ui,tr,language,localizedService} from './i18n.js';
import { currency, esc, api, getAuth} from './labels.js';
import {branches,services} from './company.js';
import {branchList,helpPage,homePage,icon,productCard,productPage,servicesPage,servicePage} from './customer-views.js';

import {catalogPage,catalogResults,filtered,currentSection,sectionTitle} from './shop.js';
import {mountOnboarding} from './onboarding.js';
import { createCampaignView } from './campaigns.js';
import * as extras from './extras.js';
import {homePage as homeV15,decorateHome} from './home.js';
import * as tools from './tools.js';
import * as biz from './business.js';
import * as backup from './backup.js';
import {shopOpen,shopRoutes,shopClosedPage} from './features.js';
import {startLiveUpdates} from './live-update.js';

const view=document.querySelector('#view');
const notice=document.querySelector('#notice');
const dialog=document.querySelector('#dialog');
const session=document.querySelector('#session');
const auth=getAuth('customer');
const status=value=>esc(t[value]||value);
let products=[], pendingProduct=null;
const initialFilters=()=>({category:'all',query:'',sort:'featured',inStock:false});
let catalogFilters=initialFilters();
let catalogRoute='#catalog', productReturn;
function updateProducts(){
  view.querySelector('#shop-overview').hidden=filtered(catalogFilters);
  view.querySelector('.market-filter-drawer').classList.toggle('applied',filtered(catalogFilters));
  view.querySelector('#market-results').innerHTML=catalogResults(products,catalogFilters,readList(savedItemsKey));
}
function captureReturn(target){
  if(!target.closest('a[href^="#product/"]'))return;
  if(view.dataset.page==='saved')productReturn={href:'#saved',title:tr('Alaabta la kaydiyey')};
  else if(view.dataset.page==='catalog')productReturn={href:catalogRoute,title:sectionTitle(currentSection())};
  else productReturn=null;
}
view.addEventListener('click',event=>captureReturn(event.target));
// Retail prices, links and save controls stay available if the photo is missing.
view.addEventListener('error',event=>{
  const photo=event.target;
  if(!(photo instanceof HTMLImageElement))return;
  const frame=photo.closest('.product-media,.shop-thumb');
  if(!frame)return;
  frame.classList.remove('demo-photo');
  frame.classList.add('placeholder');
  frame.innerHTML=icon('catalog')+'<span>'+ui('Sawir lama helin')+'</span>';
},true);
let renderId=0;
const route=()=>location.hash.slice(1)||'home';
const onboarding=mountOnboarding(view,profile=>localStorage.setItem('mmic:customer-profile',JSON.stringify(profile)));
const campaigns=createCampaignView(view,()=>api({get:()=>null},'campaigns'),route);
const localNav=[['home',tr('Home')],['services',t.services],['catalog',t.catalog],['help',tr('Caawimo')],['profile',tr('Profile')]].filter(([id])=>shopOpen||id!=='catalog');
document.querySelector('.bottom-nav').innerHTML=localNav.map(([id,label])=>'<a href="#'+id+'" data-nav="'+id+'">'+icon(id)+label+'</a>').join('');

const languagePicker=document.querySelector('#language');
languagePicker.value=language;
languagePicker.setAttribute('aria-label',tr('Luqadda'));
document.querySelector('.bottom-nav').setAttribute('aria-label',tr('Qaybaha app-ka'));
languagePicker.addEventListener('change',()=>{
  localStorage.setItem('mmic:language',languagePicker.value);
  const url=new URL(location.href);
  url.searchParams.set('lang',languagePicker.value);
  location.assign(url.href);
});
document.querySelector('.site-header .demo').textContent=t.demo;

function say(message) { notice.textContent=message; }
function showDialog(title,body) {
  dialog.innerHTML='<div class="dialog-head"><h2 id="dialog-title">'+esc(title)+'</h2><button aria-label="'+ui('Xir')+'" class="quiet" data-close>×</button></div>'+body;
  if(!dialog.open)dialog.showModal();
}
function updateSession() { session.textContent=auth.get()?t.logout:t.login; }
function loginForm(register=false) {
  showDialog(register?t.signup:t.login,
    '<form id="login-form" data-register="'+register+'"><label>'+t.email+'<input name="email" type="email" autocomplete="email" required></label>'+
    '<label>'+t.password+'<input name="password" type="password" autocomplete="'+(register?'new-password':'current-password')+'" required maxlength="128"></label>'+
    '<button class="primary">'+(register?t.signup:t.login)+'</button><button type="button" class="quiet" data-register="'+!register+'">'+(register?t.login:t.signup)+'</button><p class="form-status" role="status"></p></form>');
}
const requestKey=()=>crypto.randomUUID?.()||[...crypto.getRandomValues(new Uint8Array(16))].map(byte=>byte.toString(16).padStart(2,'0')).join('');
function confirmOrder(p) {
  const details='<dl class="order-summary"><div><dt>'+ui('Alaabta')+'</dt><dd>'+ui(p.name)+'</dd></div>'+
    '<div><dt>'+ui('Qiimaha dukaanka')+'</dt><dd>'+currency(p.cents)+'</dd></div>'+
    '<div><dt>'+ui('Iibiyaha iyo goobta')+'</dt><dd>'+esc(p.vendor)+', '+esc(p.town)+'</dd></div></dl>'+
    '<p>'+t.pickup+'. '+ui('Iibiyaha ayaa xaqiijinaya dalabka. Lacag lagama qaadayo tijaabadan.')+'</p>';
  if(!auth.get()){
    pendingProduct=p;
    showDialog(tr('Faahfaahinta dalabka'),details+'<button type="button" class="primary" data-order-login>'+ui('Gal si aad u sii waddo')+'</button>');
    return;
  }
  const reuseKey=sessionStorage.getItem('mmic:order:'+p.id)||requestKey();
  sessionStorage.setItem('mmic:order:'+p.id,reuseKey);
  showDialog(t.buy,'<form id="order-form" data-id="'+esc(p.id)+'" data-cents="'+p.cents+'" data-key="'+esc(reuseKey)+'">'+
    details+'<button class="primary">'+ui('Xaqiiji dalabka')+'</button><p class="form-status" role="status"></p></form>');
}
const savedItemsKey='mmic:saved-products';
const receiptsKey='mmic:finance-receipts';
function readList(key){
  try{const value=JSON.parse(localStorage.getItem(key)||'[]');return Array.isArray(value)?value:[];}catch{return [];}
}
const profileKey='mmic:customer-profile';
function savedProfile(){
  try{return JSON.parse(localStorage.getItem(profileKey)||'{}');}catch{return {};}
}
function profileFields(profile){
  return '<label>'+ui('Magaca oo buuxa')+'<input name="name" autocomplete="name" maxlength="100" required value="'+esc(profile.name)+'"></label>'+
    '<label>'+ui('Lambarka telefoonka')+'<input name="phone" type="tel" autocomplete="tel" maxlength="25" inputmode="tel" required value="'+esc(profile.phone)+'"></label>'+
    '<label>'+ui('Magaalada')+'<input name="town" autocomplete="address-level2" maxlength="100" required value="'+esc(profile.town)+'"></label>';
}
function profileSummary(){
  const profile=savedProfile();
  const heading='<header class="page-intro"><h1>'+ui('Profile-kayga')+'</h1><p>'+ui('Ku kaydsan qalabkan')+'</p></header>';
  if(!profile.name)return heading+'<section class="panel"><p>'+ui('Weli xog profile ma kaydin.')+'</p>'+
    '<a class="primary" href="#onboarding">'+ui('Ku bilow Midnimo')+'</a></section>';
  return heading+'<section class="panel profile-summary"><h2>'+ui('Xogta profile-ka')+'</h2>'+
    '<dl class="profile-details"><div><dt>'+ui('Magaca oo buuxa')+'</dt><dd><bdi>'+esc(profile.name)+'</bdi></dd></div>'+
    '<div><dt>'+ui('Lambarka telefoonka')+'</dt><dd><bdi dir="ltr">'+esc(profile.phone)+'</bdi>'+
    (profile.verification==='simulated'?'<small>'+ui('Lambar lagu xaqiijiyey demo')+'</small>':'')+'</dd></div>'+
    '<div><dt>'+ui('Magaalada')+'</dt><dd><bdi>'+esc(profile.town)+'</bdi></dd></div></dl>'+
    '<a class="primary" href="#profile/edit">'+ui('Wax ka beddel xogta')+'</a></section>'+
    '<nav class="profile-links"><a class="secondary" href="#my-requests">'+ui('Codsiyadayda')+'</a>'+
    (shopOpen?'<a class="secondary" href="#saved">'+ui('Alaabta la kaydiyey')+'</a>':'')+'</nav>';
}
function profilePage(){
  return '<header class="page-intro"><h1>'+ui('Deji xogtaada')+'</h1><p>'+ui('Waxaad magaca, lambarka iyo magaalada kaydin kartaa hal mar. Goobta qalabka waa ikhtiyaari.')+'</p></header>'+
    '<form id="customer-profile" class="panel">'+profileFields(savedProfile())+
    '<p class="form-status" data-location-status role="status">'+(savedProfile().location?ui('Goobta waa la kaydiyey.'):'')+'</p>'+
    '<div class="actions"><button type="button" class="secondary" data-location>'+ui('Isticmaal goobtayda')+'</button>'+
    '<button class="primary">'+ui('Kaydi isbeddelka')+'</button><a href="#profile" class="quiet">'+ui('Ka noqo')+'</a></div>'+
    '<p>'+ui('Xogta tijaabada oo keliya geli.')+'</p></form>';
}
function financeRequest(serviceId,product){
  const service=services.find(item=>item.id===serviceId);
  if(!service)return;
  const title=localizedService(service).title;
  showDialog(tr('Codsiga maalgelinta')+' — '+title,
    (product?'<p><strong>'+ui(product.name)+'</strong></p>':'')+
    '<p>'+ui('Xogta tijaabada oo keliya geli.')+'</p>'+
    '<form id="finance-request" data-key="'+esc(requestKey())+'" data-service="'+esc(serviceId)+'" data-product="'+esc(product?.id)+'">'+
    profileFields(savedProfile())+'<button class="primary">'+ui('Xaqiiji codsiga')+'</button><p class="form-status" role="status"></p></form>');
}
async function finance() {
  const data=await api(auth,'murabaha');
  const list=items=>'<ul>'+items.map(x=>'<li>'+ui(x)+'</li>').join('')+'</ul>';
  showDialog(t.finance,'<div class="murabaha-summary"><strong>'+ui('Hormaris lagama rabo')+'</strong>'+
    '<p>'+ui('Haddii aad buuxiso shuruudaha oo Midnimo ay xaqiijiso, qalabka waxaad heli kartaa wax ka yar 12 saacadood.')+'</p></div>'+
    '<h3>'+ui('Shuruudaha E‑Murabaha')+'</h3>'+list([...data.requirements,...data.documents])+
    '<h3>'+ui('Muddada lacag-bixinta')+'</h3><ul class="murabaha-periods">'+['6 bilood','9 bilood','12 bilood'].map(term=>'<li>'+ui(term)+'</li>').join('')+'</ul>'+
    '<h3>'+ui('Qiimaha qayb-qaybta ah')+'</h3><p>'+ui('Markaad doorato E‑Murabaha, faa’iidada Murabaha ayaa lagu daraa qiimaha caadiga ah ee qalabka. Midnimo ayaa kuu sheegaysa wadarta iyo lacagta bil kasta ka hor heshiiska.')+'</p>'+
    '<p>'+ui('Dukumentiyada u gee Midnimo.')+'</p>'+
    '<button type="button" class="primary" data-apply="e-fursad">'+ui('Codso maalgelin')+'</button>'+
    '<label>'+t.branchChoose+'<select id="branch-select"><option value="">'+t.defaultBranch+'</option>'+branches.map(x=>'<option>'+esc(x.town)+'</option>').join('')+'</select></label>'+
    '<div id="branch-results">'+branchList('',true)+'</div>');

}
async function render(useCatalog=false) {
  const stamp=++renderId;
  const [active,sub]=route().split('/');
  if(active!=='home')campaigns.leave();
  view.dataset.page=active;
  const selected=({service:'services',product:'catalog',orders:'help',onboarding:'profile',saved:'catalog',compare:'catalog','whats-new':'profile',zakat:'home',goals:'home','murabaha-guide':'home',business:'home',backup:'profile','my-requests':'help',about:'help',promotions:'home'})[active]||active;
  for(const link of document.querySelectorAll('[data-nav]')) {
    if(link.dataset.nav===selected)link.setAttribute('aria-current','page');
    else link.removeAttribute('aria-current');
  }
  updateSession();
  try {
    if(!shopOpen&&shopRoutes.includes(active)){view.innerHTML=shopClosedPage();return;}
    if((active==='catalog'&&!useCatalog)||active==='saved'||active==='compare'||(active==='goals'&&sub&&!products.length)||(active==='product'&&!products.length)) {
      const list=await api(auth,'products?summary=1');
      if(stamp!==renderId)return;
      products=list;
    }
    if(active==='home'){view.innerHTML=homeV15();campaigns.show();
      decorateHome(view,async()=>products.length?products:(products=await api(auth,'products?summary=1')),readList(savedItemsKey));}
    else if(active==='onboarding'){if(dialog.open)dialog.close();onboarding.open();}
    else if(active==='profile')view.innerHTML=sub==='edit'?profilePage():profileSummary()+'<a class="biz-wide-link" href="#backup"><span><strong>'+backup.t0('Your records on this phone')+'</strong><small>'+backup.t0('Save backup file')+' · '+backup.t0('Restore from a file')+'</small></span></a>'+extras.updatesPanel();
    else if(active==='compare')view.innerHTML=extras.comparePage(products);
    else if(active==='zakat'){view.innerHTML=tools.zakatPage();tools.updateZakat(view.querySelector('#zakat-form'));}
    else if(active==='goals')view.innerHTML=tools.goalsPage(sub?products.find(p=>p.id===sub):null);
    else if(active==='murabaha-guide')view.innerHTML=tools.murabahaGuide();
    else if(active==='backup')view.innerHTML=backup.backupPage();
    else if(active==='business'){view.innerHTML=biz.page(sub);biz.syncEntryForm(view.querySelector('#biz-entry'));}
    else if(active==='whats-new'){const html=await extras.whatsNewPage();if(stamp!==renderId)return;view.innerHTML=html;}
    else if(active==='promotions'){view.innerHTML='<a class="back-link" href="#home">‹ '+ui('Home')+'</a><div id="all-promotions"></div>';campaigns.show();}
    else if(active==='services') view.innerHTML=servicesPage();
    else if(active==='service') {
      const service=services.find(s=>s.id===sub);
      view.innerHTML=service?servicePage(service):servicesPage();
    } else if(active==='catalog'){
      if(catalogRoute!==location.hash)catalogFilters=initialFilters();
      catalogRoute=location.hash;
      view.innerHTML=catalogPage(products,catalogFilters,readList(savedItemsKey));
      extras.decorateCatalog(view,products,readList(savedItemsKey));
      if(view.querySelector('#campaign-hero'))campaigns.show();
    }
    else if(active==='saved'){
      const saved=new Set(readList(savedItemsKey));
      const matches=products.filter(p=>saved.has(p.id));
      view.innerHTML='<a class="back-link" href="#catalog">'+ui('Dukaanka E‑Fursad')+'</a><h1>'+ui('Alaabta la kaydiyey')+'</h1>'+
        (matches.length?'<div class="product-grid">'+matches.map(p=>productCard(p,true)).join('')+'</div>':'<p>'+ui('Weli alaab ma kaydin.')+'</p>');
    }else if(active==='my-requests'){
      const records=readList(receiptsKey);
      view.innerHTML='<a class="back-link" href="#help">'+ui('Caawimo')+'</a><h1>'+ui('Codsiyadayda')+'</h1><p>'+ui('Ku kaydsan qalabkan')+'</p>'+
        (records.length?records.map(receipt=>{
          const service=services.find(item=>item.id===receipt.service);
          return '<article class="panel request-receipt"><span class="demo-label">'+ui('Codsi tijaabo ah')+'</span>'+
            (service?'<h2>'+esc(localizedService(service).title)+'</h2>':'')+
            '<p>'+ui('Tixraaca codsiga')+' <bdi class="reference">'+esc(receipt.id)+'</bdi></p>'+
            '<time datetime="'+esc(receipt.created)+'">'+esc(new Intl.DateTimeFormat(language,{dateStyle:'medium',timeZone:'Africa/Mogadishu'}).format(new Date(receipt.created)))+'</time></article>';
        }).join(''):'<p>'+ui('Weli codsi maalgelin ma samayn.')+'</p>');
    }
    else if(active==='product') {
      const product=products.find(p=>p.id===sub);
      view.innerHTML=product?productPage(product,readList(savedItemsKey).includes(product.id),productReturn?.href,productReturn?.title):'<h1>'+ui('Alaabta lama helin')+'</h1><a href="#catalog">'+ui('Ku noqo dukaanka')+'</a>';
      if(product){extras.decorateProduct(view,product);view.querySelector('.compare-row')?.insertAdjacentHTML('beforeend',tools.saveTowardsLink(product));}
    } else if(active==='orders') {
      const orders=auth.get()?await api(auth,'orders'):null;
      if(stamp!==renderId)return;
      view.innerHTML='<h1>'+t.orders+'</h1>'+(!orders?'<button class="primary" data-login>'+t.login+'</button>':orders.length?orders.map(o=>'<article class="panel"><h2>'+ui(o.product_name)+'</h2><p>'+t.reference+' <strong>'+esc(o.id)+'</strong></p><p>'+currency(o.cents)+' · '+status(o.status)+'</p><p>'+t.pickup+' · '+esc(o.vendor)+', '+esc(o.town)+'</p></article>').join(''):'<p>'+ui('Weli dalab ma samayn.')+'</p>');
    } else {
      view.innerHTML=helpPage();
    }
  } catch(error) {
    if(stamp!==renderId)return;
    if(error.status===401)auth.set(null);
    updateSession();
    view.innerHTML='<p role="alert">'+ui(error.message)+'</p><button class="secondary" data-retry>'+ui('Dib u isku day')+'</button>';
  }
}
session.addEventListener('click',async ()=>{
  if(!auth.get()){loginForm();return;}
  try { await api(auth,'logout',{method:'POST'}); auth.set(null); pendingProduct=null; render(); }catch(e){say(tr(e.message));}
});
document.addEventListener('click',async e=>{
  if(tools.handleToolClick(e.target)){render();return;}
  if(backup.handleClick(e.target))return;
  const bizClick=biz.handleClick(e.target);if(bizClick){if(bizClick===true)render();return;}
  if(await extras.handleClick(e.target,()=>render(),say))return;
  const b=e.target.closest('button');if(!b)return;
  const {category:filter,buy,register}=b.dataset;
  try {
    if('close' in b.dataset) dialog.close();
    if(filter){
      catalogFilters.category=filter;
      for(const chip of view.querySelectorAll('[data-category]'))chip.setAttribute('aria-pressed',String(chip.dataset.category===filter));
      updateProducts();
      b.closest('details').open=false;
    }
    if('clearCatalog' in b.dataset){
      catalogFilters=initialFilters();
      await render(true);
      view.querySelector('#market-query')?.focus({preventScroll:true});
    }
    if(b.dataset.saveItem){
      const saved=new Set(readList(savedItemsKey)),product=b.dataset.saveItem;
      if(saved.has(product))saved.delete(product);else saved.add(product);
      localStorage.setItem(savedItemsKey,JSON.stringify([...saved]));
      b.setAttribute('aria-pressed',String(saved.has(product)));
      const label=tr(saved.has(product)?'Ka saar kaydka':'Kaydi alaabta');
      if(b.classList.contains('shop-save')){
        b.setAttribute('aria-label',label+' · '+b.closest('article').querySelector('h1,h2').textContent);
        if(view.dataset.page==='saved')await render();
      }else b.textContent=label;
    }
    if(buy){const product=products.find(p=>p.id===buy);if(product)confirmOrder(product);}
    if('finance' in b.dataset)await finance();
    if(b.dataset.apply){
      const [page,productId]=route().split('/');
      financeRequest(b.dataset.apply,page==='product'?products.find(item=>item.id===productId):undefined);
    }
    if('login' in b.dataset||'orderLogin' in b.dataset)loginForm();
    if(b.type==='button'&&register!==undefined)loginForm(register==='true');
    if('retry' in b.dataset)render();
  }catch(error){say(tr(error.message));}
});
dialog.addEventListener('click',event=>{if(event.target.closest('[data-request-history]'))dialog.close();});
dialog.addEventListener('close',()=>{if(!dialog.open)pendingProduct=null;});
dialog.addEventListener('change',e=>{if(e.target.id==='branch-select')dialog.querySelector('#branch-results').innerHTML=branchList(e.target.value,true);});
dialog.addEventListener('submit',async e=>{
  e.preventDefault();const f=e.target,button=f.querySelector('button.primary'),message=f.querySelector('.form-status');
  if(button.disabled)return;button.disabled=true;message.textContent=tr('Waa la sugayaa…');
  try {
    if(f.id==='login-form'){
      const data=Object.fromEntries(new FormData(f));
      if(f.dataset.register==='true')await api(auth,'register',{method:'POST',data:{...data,role:'customer'}});
      const result=await api(auth,'login',{method:'POST',data});
      if(result.account.role!=='customer'){
        await api({get:()=>result},'logout',{method:'POST'});
        throw Error(tr('Isticmaal koontada macaamilka.'));
      }
      const product=pendingProduct;
      pendingProduct=null;
      auth.set(result);
      if(product)confirmOrder(product);
      else dialog.close();
      await render();
    } else if(f.id==='finance-request'){
      const {key,service,product}=f.dataset;
      const result=await api({get:()=>null},'finance-requests',{method:'POST',data:{...Object.fromEntries(new FormData(f)),key,service,product}});
      const records=readList(receiptsKey).filter(receipt=>receipt.id!==result.id);
      localStorage.setItem(receiptsKey,JSON.stringify([{id:result.id,service,created:new Date().toISOString()},...records].slice(0,100)));
      showDialog(tr('Codsiga tijaabada waa la diiwaangeliyey.'),'<p class="reference">'+esc(result.id)+'</p><p>'+ui('Email iyo WhatsApp waa lagu tijaabiyey gudaha app-ka. Fariin dhab ah lama dirin.')+'</p><p><a href="#my-requests" data-request-history>'+ui('Eeg codsiyadayda')+'</a></p><button type="button" class="primary" data-close>'+ui('Hagaag')+'</button>');
    } else {
      const {id:product,key,cents}=f.dataset;
      const order=await api(auth,'orders',{method:'POST',data:{product,key,expectedCents:Number(cents)}});
      sessionStorage.removeItem('mmic:order:'+product);
      products=[];
      showDialog(tr('Dalabka waa la diiwaangeliyey'),'<p>'+t.reference+'</p><p class="reference">'+esc(order.id)+'</p><p>'+currency(order.cents)+' · '+t.pickup+'</p><button class="primary" data-close>'+ui('Hagaag')+'</button>');
      await render();
    }
  }catch(error){message.textContent=tr(error.message);}
  finally{button.disabled=false;}
});
let pendingLocation;
for(const type of ['input','change'])view.addEventListener(type,event=>{const form=event.target.closest?.('#zakat-form');if(form)tools.updateZakat(form);});
view.addEventListener('change',event=>{if(biz.handleChange(event.target)===true)render();backup.handleChange(event.target);});
view.addEventListener('input',event=>{const form=event.target.closest?.('#murabaha-check');if(form)tools.updateMurabahaCheck(form);});
view.addEventListener('submit',event=>{
  if(extras.handleSubmit(event.target)){event.preventDefault();return;}
  const bizForm=biz.handleSubmit(event.target);
  if(bizForm){event.preventDefault();if(bizForm===true)render();return;}
  const tool=tools.handleToolSubmit(event.target);
  if(tool){event.preventDefault();if(tool===true)render();return;}
  if(event.target.id!=='customer-profile')return;
  event.preventDefault();
  const original=savedProfile();
  const profile={...original,...Object.fromEntries(new FormData(event.target))};
  if(!/^\+?\d{7,15}$/.test(profile.phone.replace(/[\s()-]/g,''))){
    event.target.querySelector('[data-location-status]').textContent=tr('Geli lambar telefoon oo sax ah.');
    return;
  }
  if(original.phone!==profile.phone)delete profile.verification;
  if(pendingLocation)profile.location=pendingLocation;
  localStorage.setItem(profileKey,JSON.stringify(profile));
  pendingLocation=null;
  location.hash='profile';
});
view.addEventListener('click',event=>{
  if(event.target.closest('[data-skip-profile]')){
    pendingLocation=null;
    localStorage.setItem('mmic:profile-dismissed','1');
  }
  const button=event.target.closest('[data-location]');
  if(!button)return;
  const status=button.form.querySelector('[data-location-status]');
  const unavailable=()=>{button.disabled=false;status.textContent=tr('Goobta lama heli karo halkan. Fadlan magaalada gacanta ku qor.');};
  if(!window.isSecureContext||!navigator.geolocation){unavailable();return;}
  button.disabled=true;
  navigator.geolocation.getCurrentPosition(({coords})=>{
    button.disabled=false;
    if(!button.isConnected)return;
    pendingLocation={latitude:Number(coords.latitude.toFixed(2)),longitude:Number(coords.longitude.toFixed(2))};
    status.textContent=tr('Goobta waa la helay. Geli magaca magaaladaada.');
  },unavailable,{timeout:10000,maximumAge:0,enableHighAccuracy:false});
});
view.addEventListener('input',event=>{
  if(event.target.id==='market-query'){
    catalogFilters.query=event.target.value;
    updateProducts();
    return;
  }
  if(event.target.id!=='service-search')return;
  const query=event.target.value.trim().toLocaleLowerCase();
  let total=0;
  for(const group of view.querySelectorAll('.service-group')){
    let matches=0;
    for(const link of group.querySelectorAll('.service-link')){
      link.hidden=!link.textContent.toLocaleLowerCase().includes(query);
      if(!link.hidden)matches++;
    }
    group.hidden=matches===0;
    total+=matches;
  }
  view.querySelector('#service-no-match').hidden=total>0;
});
view.addEventListener('change',event=>{
  if(event.target.id==='market-sort')catalogFilters.sort=event.target.value;
  else if(event.target.id==='market-stock')catalogFilters.inStock=event.target.checked;
  else return;
  updateProducts();
});
window.addEventListener('hashchange',event=>{
  const previous=new URL(event.oldURL).hash;
  if(!previous.startsWith('#product/')&&!location.hash.startsWith('#product/'))productReturn=null;
  if(location.hash==='#catalog'&&!previous.startsWith('#product/')&&previous!=='#saved')catalogFilters=initialFilters();
  pendingLocation=null;say('');window.scrollTo(0,0);render();if(shopOpen)extras.compareTray();});
if(globalThis.Capacitor?.isNativePlatform?.()&&!location.hash&&!savedProfile().name)history.replaceState(null,'','#onboarding');
render();
if(shopOpen)extras.compareTray();
startLiveUpdates(extras.updateText);
