// Version 14 features: compare products, recently viewed, What's new, App updates panel.
import {language,tr,ui} from './i18n.js';
import {esc,currency} from './labels.js';
import {productCard,productPhoto} from './customer-views.js';
import {currentBuild,runningLive,updateSource,setUpdateSource,checkNow,validSource} from './live-update.js';

const words={
  'Compare':['Isbarbar dhig','قارن'],
  'Added to compare':['Waa lagu daray isbarbardhigga','أضيف إلى المقارنة'],
  'Remove from compare':['Ka saar isbarbardhigga','إزالة من المقارنة'],
  'Compare products':['Isbarbar dhig alaabta','مقارنة المنتجات'],
  'Compare up to three products.':['Isbarbar dhig ilaa saddex alaabood.','قارن حتى ثلاثة منتجات.'],
  'No products to compare yet. Open a product and tap Compare.':['Weli alaab lama dooran. Fur alaab oo taabo Isbarbar dhig.','لا توجد منتجات للمقارنة بعد. افتح منتجًا واضغط قارن.'],
  'Price':['Qiimaha','السعر'],
  'Details':['Faahfaahin','التفاصيل'],
  'Seller':['Iibiyaha','البائع'],
  'Pickup town':['Magaalada laga qaato','مدينة الاستلام'],
  'Availability':['Helitaanka','التوفر'],
  'In stock':['Waa la heli karaa','متوفر'],
  'Sold out':['Way dhammaatay','نفد'],
  'Lowest price':['Qiimaha ugu jaban','أقل سعر'],
  'View':['Eeg','عرض'],
  'Remove':['Ka saar','إزالة'],
  'Clear all':['Tirtir dhammaan','مسح الكل'],
  'Recently viewed':['Waxaad dhowaan eegtay','شوهدت مؤخرًا'],
  'Full is three. Remove one first.':['Saddex ayaa ugu badan. Mid ka saar marka hore.','الحد الأقصى ثلاثة. أزل منتجًا أولاً.'],
  "What's new":['Waxa cusub','ما الجديد'],
  'Version':['Nooca','الإصدار'],
  'App updates':['Cusboonaysiinta app-ka','تحديثات التطبيق'],
  'Running':['Hadda wuxuu ka shaqaynayaa','يعمل الآن من'],
  'Live update source':['Isha cusboonaysiinta tooska ah','مصدر التحديث المباشر'],
  'Built-in copy':['Nuqulka app-ka ku jira','النسخة المضمنة'],
  'Update address':['Cinwaanka cusboonaysiinta','عنوان التحديث'],
  'Save address':['Kaydi cinwaanka','حفظ العنوان'],
  'Check for updates':['Hubi cusboonaysiin','التحقق من التحديثات'],
  'Checking…':['Waa la hubinayaa…','جارٍ التحقق…'],
  'You have the latest version.':['Waxaad haysataa noocii ugu dambeeyay.','لديك أحدث إصدار.'],
  'A newer version is ready. Opening it…':['Nooc cusub ayaa diyaar ah. Waa la furayaa…','إصدار أحدث جاهز. جارٍ فتحه…'],
  'The update source cannot be reached. The built-in copy keeps working.':['Isha cusboonaysiinta lama gaari karo. Nuqulka app-ka wuu shaqaynayaa.','لا يمكن الوصول إلى مصدر التحديث. تستمر النسخة المضمنة في العمل.'],
  'Live updates are off.':['Cusboonaysiinta tooska ah waa damsan tahay.','التحديثات المباشرة متوقفة.'],
  'Use a private Wi‑Fi address such as http://192.168.1.20:8793 or an https:// address.':['Isticmaal cinwaan Wi‑Fi gaar ah sida http://192.168.1.20:8793 ama cinwaan https://.','استخدم عنوان Wi‑Fi خاصًا مثل http://192.168.1.20:8793 أو عنوان https://.'],
  'Saved.':['Waa la kaydiyay.','تم الحفظ.'],
  'Leave empty to turn live updates off.':['Faaruq u dhaaf si aad u damiso cusboonaysiinta tooska ah.','اتركه فارغًا لإيقاف التحديثات المباشرة.'],
  'Updated':['Waa la cusboonaysiiyay','تم التحديث'],
  'A new version is ready.':['Nooc cusub ayaa diyaar ah.','إصدار جديد جاهز.'],
  'Reload':['Cusboonaysii','إعادة التحميل'],
  'Updating to the new version…':['Waxaa la gelayaa nooca cusub…','جارٍ التحديث إلى الإصدار الجديد…'],
  'The app was updated.':['App-ka waa la cusboonaysiiyay.','تم تحديث التطبيق.'],
};
export const w=key=>language==='en'?key:words[key]?.[language==='so'?0:1]??key;
const e=key=>esc(w(key));
export const updateText={ready:w('A new version is ready.'),reload:w('Reload'),updating:w('Updating to the new version…'),updated:w('The app was updated.'),whatsNew:w("What's new")};

function list(key){try{const v=JSON.parse(localStorage.getItem(key)||'[]');return Array.isArray(v)?v.filter(x=>typeof x==='string'):[];}catch{return [];}}
const save=(key,v)=>localStorage.setItem(key,JSON.stringify(v));
const COMPARE='mmic:compare',RECENT='mmic:recently-viewed';
export const compareIds=()=>list(COMPARE).slice(0,3);

export function rememberViewed(id){
  save(RECENT,[id,...list(RECENT).filter(x=>x!==id)].slice(0,8));
}
export function toggleCompare(id){
  const ids=compareIds();
  if(ids.includes(id)){save(COMPARE,ids.filter(x=>x!==id));return false;}
  if(ids.length>=3)throw Error(w('Full is three. Remove one first.'));
  save(COMPARE,[...ids,id]);return true;
}
export function clearCompare(){save(COMPARE,[]);}

const compareLabel=on=>on?w('Remove from compare'):w('Compare');
function compareButton(id){
  const on=compareIds().includes(id);
  return '<button type="button" class="secondary compare-toggle" data-compare="'+esc(id)+'" aria-pressed="'+on+'">'+esc(compareLabel(on))+'</button>';
}
export function compareTray(){
  const n=compareIds().length;
  let tray=document.querySelector('#compare-tray');
  if(!n||/^#(compare|onboarding)/.test(location.hash)){tray?.remove();return;}
  if(!tray){tray=document.createElement('a');tray.id='compare-tray';tray.href='#compare';document.body.append(tray);}
  tray.textContent=w('Compare')+' ('+n+') ›';
}

export function decorateProduct(view,product){
  rememberViewed(product.id);
  view.querySelector('.review-actions')?.insertAdjacentHTML('afterend','<div class="compare-row">'+compareButton(product.id)+'</div>');
}
export function updateCompareButton(button,on){
  button.setAttribute('aria-pressed',String(on));
  button.textContent=compareLabel(on);
}

export function decorateCatalog(view,products,saved){
  const overview=view.querySelector('#shop-overview');
  if(!overview||view.querySelector('.shop-header .shop-back'))return;
  const byId=new Map(products.map(p=>[p.id,p]));
  const recent=list(RECENT).map(id=>byId.get(id)).filter(Boolean).slice(0,6);
  if(!recent.length)return;
  overview.insertAdjacentHTML('beforeend','<section class="recently-viewed"><div class="shop-row"><h2>'+e('Recently viewed')+'</h2></div>'+
    '<div class="recent-strip">'+recent.map(p=>productCard(p,saved.includes(p.id))).join('')+'</div></section>');
}

export function comparePage(products){
  const byId=new Map(products.map(p=>[p.id,p]));
  const items=compareIds().map(id=>byId.get(id)).filter(Boolean);
  const head='<a class="back-link" href="#catalog">‹ '+ui('Dukaanka E‑Fursad')+'</a><h1>'+e('Compare products')+'</h1><p>'+e('Compare up to three products.')+'</p>';
  if(!items.length)return head+'<section class="panel"><p>'+e('No products to compare yet. Open a product and tap Compare.')+'</p></section>';
  const low=Math.min(...items.map(p=>p.cents));
  const row=(label,cell)=>'<tr><th scope="row">'+e(label)+'</th>'+items.map(p=>'<td>'+cell(p)+'</td>').join('')+'</tr>';
  return head+'<div class="compare-wrap"><table class="compare-table" style="--cols:'+items.length+'"><thead><tr><td></td>'+
    items.map(p=>'<th scope="col"><a href="#product/'+esc(p.id)+'">'+productPhoto(p,tr(p.name))+'<span>'+ui(p.name)+'</span></a></th>').join('')+'</tr></thead><tbody>'+
    row('Price',p=>'<strong>'+currency(p.cents)+'</strong>'+(items.length>1&&p.cents===low?'<span class="compare-best">'+e('Lowest price')+'</span>':''))+
    row('Details',p=>ui(p.specs))+
    row('Seller',p=>esc(p.vendor))+
    row('Pickup town',p=>esc(p.town))+
    row('Availability',p=>'<span class="stock '+(p.stock?'available':'sold')+'">'+e(p.stock?'In stock':'Sold out')+'</span>')+
    '<tr><td></td>'+items.map(p=>'<td class="compare-actions"><a class="primary" href="#product/'+esc(p.id)+'">'+e('View')+'</a>'+
      '<button type="button" class="quiet" data-compare="'+esc(p.id)+'">'+e('Remove')+'</button></td>').join('')+'</tr>'+
    '</tbody></table></div><button type="button" class="secondary" data-compare-clear>'+e('Clear all')+'</button>';
}

let notes=null;
async function loadNotes(){
  if(notes)return notes;
  try{notes=await (await fetch('whats-new.json',{cache:'no-store'})).json();}catch{notes=[];}
  return notes;
}
const builtAt=()=>currentBuild.built?new Intl.DateTimeFormat(language,{dateStyle:'medium',timeStyle:'short',timeZone:'Africa/Mogadishu'}).format(new Date(currentBuild.built)):'—';
export async function whatsNewPage(){
  const entries=await loadNotes();
  return '<a class="back-link" href="#profile">‹ '+ui('Profile-kayga')+'</a><h1>'+e("What's new")+'</h1>'+
    '<p class="muted">'+e('Version')+' '+esc(currentBuild.version)+' · '+esc(builtAt())+'</p>'+
    entries.map(entry=>'<section class="panel whats-new"><h2>'+e('Version')+' '+esc(entry.version)+' <small>'+esc(entry.date)+'</small></h2><ul>'+
      entry.items.map(item=>'<li>'+esc(item[language]||item.en)+'</li>').join('')+'</ul></section>').join('');
}

export function updatesPanel(){
  const live=runningLive(),source=updateSource();
  return '<section class="panel app-updates" id="app-updates"><h2>'+e('App updates')+'</h2>'+
    '<dl class="profile-details"><div><dt>'+e('Version')+'</dt><dd>'+esc(currentBuild.version)+' · '+esc(builtAt())+'</dd></div>'+
    '<div><dt>'+e('Running')+'</dt><dd>'+e(live?'Live update source':'Built-in copy')+(live?' <bdi dir="ltr">'+esc(location.host)+'</bdi>':'')+'</dd></div></dl>'+
    (live?'':'<form id="update-source-form"><label>'+e('Update address')+'<input name="source" inputmode="url" autocomplete="off" dir="ltr" placeholder="http://192.168.1.20:8793" value="'+esc(source)+'"></label>'+
    '<small>'+e('Leave empty to turn live updates off.')+'</small><button class="secondary" type="submit">'+e('Save address')+'</button></form>')+
    '<button type="button" class="primary" data-check-update>'+e('Check for updates')+'</button>'+
    '<p class="form-status" id="update-status" role="status"></p><a href="#whats-new">'+e("What's new")+' ›</a></section>';
}

// Event handlers for the new controls. Returns true when it handled the click.
export async function handleClick(target,rerender,say){
  const compare=target.closest('[data-compare]');
  if(compare){
    try{
      const on=toggleCompare(compare.dataset.compare);
      if(location.hash==='#compare')await rerender();
      else{updateCompareButton(compare,on);say(w(on?'Added to compare':'Remove from compare'));}
    }catch(error){say(error.message);}
    compareTray();return true;
  }
  if(target.closest('[data-compare-clear]')){clearCompare();await rerender();compareTray();return true;}
  if(target.closest('[data-check-update]')){
    const status=document.querySelector('#update-status');
    status.textContent=w('Checking…');
    const result=await checkNow();
    status.textContent=w(result.status==='newer'?'A newer version is ready. Opening it…':result.status==='current'?'You have the latest version.':
      result.status==='off'?'Live updates are off.':'The update source cannot be reached. The built-in copy keeps working.');
    if(result.status==='newer')setTimeout(()=>runningLive()?location.reload():location.replace(result.origin+'/index.html'+location.search+'#profile'),800);
    return true;
  }
  return false;
}
export function handleSubmit(form){
  if(form.id!=='update-source-form')return false;
  const status=document.querySelector('#update-status'),value=form.elements.source.value;
  if(validSource(value.trim())===null){status.textContent=w('Use a private Wi‑Fi address such as http://192.168.1.20:8793 or an https:// address.');return true;}
  setUpdateSource(value);status.textContent=w('Saved.');
  return true;
}
