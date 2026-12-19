import {labels as t,ui,tr,language} from './i18n.js';
import {esc} from './labels.js';
import {departments,sections,routes,leaves,demoListings} from './shop-data.js';
import {productCard,icon} from './customer-views.js';
import {brandMark} from './assets/shop-marks.js';

// New store labels are authored in English. Product names and trade marks remain unchanged.
const labels={
  'Photo credits':['Ilaha sawirrada','مصادر الصور'],
  'Brand credits':['Ilaha summadaha','مصادر الشعارات'],
  'Shop by category':['Qaybaha dukaanka','التسوق حسب الفئة'],
  'All categories':['Dhammaan qaybaha','كل الفئات'],
  'See all':['Dhammaan','عرض الكل'],
  'Saved':['Kaydka','المحفوظات'],
  'Apple products':['Alaabta Apple','منتجات Apple'],
  'Android phones':['Telefoonnada Android','هواتف أندرويد'],
  'Accessories':['Agabka dheeraadka ah','الإكسسوارات'],
  'Home appliances':['Qalabka guriga','الأجهزة المنزلية'],
  'Appliances':['Qalabka guriga','الأجهزة المنزلية'],
  'Washing machines':['Mashiinnada dharka','الغسالات'],
  'Refrigerators':['Tallaagadaha','الثلاجات'],
  'TVs':['TV-yada','أجهزة التلفزيون'],
  'Kitchen appliances':['Qalabka jikada','أجهزة المطبخ'],
  'Air conditioners':['Qaboojiyeyaasha','مكيفات الهواء'],
  'Other appliances':['Qalab kale','أجهزة أخرى'],
  'Furniture':['Alaabta guriga','الأثاث'],
  'Bedroom':['Qolka jiifka','غرفة النوم'],
  'Living room':['Qolka fadhiga','غرفة المعيشة'],
  'Beds':['Sariiraha','الأسرّة'],
  'Mattresses':['Furaashyada','المراتب'],
  'Wardrobes':['Armaajooyinka','خزائن الملابس'],
  'Bedside tables':['Miisaska sariirta','طاولات جانبية'],
  'Sofas':['Kuraasta fadhiga','الأرائك'],
  'Armchairs':['Kuraasta hal qof','الكراسي بذراعين'],
  'Coffee tables':['Miisaska fadhiga','طاولات القهوة'],
  'TV stands':['Miisaska TV-ga','طاولات التلفزيون'],
  'More electronics':['Qalabka kale ee elektaroonigga ah','إلكترونيات أخرى'],
  'Laptops':['Laptop-yada','الحواسيب المحمولة'],
  'Other phones':['Telefoonnada kale','هواتف أخرى'],
  'Phone accessories':['Agabka telefoonka','ملحقات الهواتف'],
  'Shop by brand':['Dooro summadda','التسوق حسب العلامة التجارية'],
  'Shop by room':['Dooro qolka','التسوق حسب الغرفة'],
  'Products':['Alaabta','المنتجات'],
  'All products':['Dhammaan alaabta','كل المنتجات'],
  'Filters':['Shaandhee','تصفية'],
  'Featured':['Kuwa la xushay','منتجات مختارة'],
  'No products listed yet':['Weli alaab laguma darin','لا توجد منتجات مدرجة بعد'],
  'Browse other brands':['Eeg summadaha kale','تصفّح علامات أخرى'],
  'Browse other categories':['Eeg qaybaha kale','تصفّح الفئات الأخرى'],
  'Search this category':['Ka dhex raadi qaybtan','ابحث في هذه الفئة'],
};
const label=key=>language==='en'?key:labels[key]?.[language==='so'?0:1]??key;
const l=key=>esc(label(key));
export const sectionTitle=node=>node?label(node.name):t.catalog;
const glyphs={
  search:'M20.5 20.5 16 16 M18 10.5a7.5 7.5 0 1 1-15 0 7.5 7.5 0 1 1 15 0',
  filter:'M3 7h3m4 0h11M3 17h11m4 0h3M10 7a2 2 0 1 1-4 0 2 2 0 0 1 4 0M18 17a2 2 0 1 1-4 0 2 2 0 0 1 4 0',
  back:'M15 5 8 12l7 7',
  cooling:'M4 4h16a2 2 0 0 1 2 2v5H2V6a2 2 0 0 1 2-2z M5 8h14M8 14v2q0 3-3 3M12 14v7M16 14v2q0 3 3 3',
  appliances:'M5 2h14v20H5zM5 9h14M8 5v1M8 12v3',
  'phone-accessories':'M3 13v-2a9 9 0 0 1 18 0v2M3 13h4v7H5a2 2 0 0 1-2-2zM21 13h-4v7h2a2 2 0 0 0 2-2z',
  mattresses:'M3 6h18v11H3zM3 12h18M7 9h1m4 0h1m3 0h1M5 17v2m14-2v2',
  wardrobes:'M4 2h16v18H4zM12 2v18M9 10v3m6-3v3M6 20v2m12-2v2',
  nightstands:'M4 5h16v14H4zM4 12h16M10 8h4m-4 7h4M6 19v2m12-2v2',
  armchairs:'M6 11V6q0-3 3-3h6q3 0 3 3v5M7 14h10v-2a2 2 0 0 1 4 0v6H3v-6a2 2 0 0 1 4 0zM6 18v3m12-3v3',
  'coffee-tables':'M2 8h20v4H2zM6 12 4 19m14-7 2 7M5 16h14',
  'tv-units':'M5 3h14v10H5zM12 13v3M2 16h20v5H2zM9 16v5m6-5v5',
  'home-appliances':'M6 2.5h12a2 2 0 0 1 2 2v15a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2v-15a2 2 0 0 1 2-2z M4 8h16M7 5.25h2m7 0h.5M16.5 14.6a4.5 4.5 0 1 1-9 0 4.5 4.5 0 1 1 9 0 M8 15q2-1.8 4 0t4 0',
  furniture:'M4 11V8c0-2 1.5-3.5 3.5-3.5h9c2 0 3.5 1.5 3.5 3.5v3M6 14h12v-2a2 2 0 0 1 4 0v4.5A2.5 2.5 0 0 1 19.5 19h-15A2.5 2.5 0 0 1 2 16.5V12a2 2 0 0 1 4 0zM12 5v9M5 19v2m14-2v2',
  electronics:'M5 4h14q1 0 1 1v11H4V5q0-1 1-1zM2 17h20l-1 3H3z',
  bedroom:'M3 19v-6h18v6M5 13V6h14v7M3 17h18M8 13v-3h8v3',
  apple:'M7 2h10v20H7zM11 19h2', android:'M5 9h14v10H5zM5 9a7 7 0 0 1 14 0M8 4 6 2m10 2 2-2M8 12h.1m7.9 0h.1'
};
const glyph=id=>'<svg class="shop-icon" aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round"><path d="'+glyphs[id]+'"/></svg>';
export const currentSection=()=>routes.get(location.hash);
const featured=demoListings.map(([key])=>'shop-'+key);
const photoIds={iphones:'shop-iphone',ipads:'shop-ipad','apple-accessories':'shop-airpods',
  bedroom:'shop-bed','living-room':'shop-sofa',washers:'demo-washers',fridges:'demo-fridges',tvs:'demo-tvs',kitchen:'demo-appliances',
  laptops:'demo-laptops',phones:'demo-phones',beds:'shop-bed',sofas:'shop-sofa'};
function menuMark(node){
  if(node.parentId==='android'){
    const mark=brandMark(node.id);
    return mark?'<span class="shop-symbol">'+mark+'</span>':'';
  }
  const photo=photoIds[node.id];
  if(photo)return '<span class="shop-thumb"><img src="assets/'+photo+'.jpg" alt=""></span>';
  const mark=brandMark(node.id)||glyph(glyphs[node.id]?node.id:'electronics');
  return '<span class="shop-symbol">'+mark+'</span>';
}
function topCategories(){
  return '<section class="shop-main-groups"><div class="shop-row"><h2>'+l('Shop by category')+'</h2>'+
    '<a class="shop-link" href="#catalog/all">'+l('See all')+glyph('back')+'</a></div>'+
    '<nav class="shop-shortcuts" aria-label="'+l('Shop by category')+'">'+departments.slice(0,4).map(node=>
      '<a href="'+node.href+'" data-section="'+node.id+'" aria-label="'+l(node.name)+'">'+menuMark(node)+
      '<span>'+l(node.short)+'</span></a>').join('')+'</nav></section>';
}
function childNav(node){
  if(!node?.children.length)return '';
  const brands=node.id==='android';
  const heading=brands?'Shop by brand':node.id==='furniture'?'Shop by room':'Shop by category';
  const layout=brands?'brands':node.id==='furniture'?'rooms':node.children.length===3?'triple':'pairs';
  return '<section class="shop-chooser"><h2>'+l(heading)+'</h2><nav class="shop-tiles '+layout+'" aria-label="'+l(heading)+'">'+
    node.children.map(child=>'<a href="'+child.href+'" data-section="'+child.id+'">'+menuMark(child)+
      '<span dir="auto">'+l(child.name)+'</span></a>').join('')+'</nav></section>';
}
function allCategories(){
  return '<div class="shop-directory">'+departments.map(node=>'<section><h2><a href="'+node.href+'">'+menuMark(node)+l(node.name)+icon('arrow')+'</a></h2>'+
    '<div>'+node.children.map(child=>'<a href="'+child.href+'">'+l(child.name)+'</a>').join('')+'</div></section>').join('')+'</div>';
}
function shopHeader(node,all){
  const parent=sections.get(node?.parentId);
  return '<header class="shop-header">'+(node||all?'<a class="shop-back" href="'+(parent?.href||'#catalog')+'" aria-label="'+esc(sectionTitle(parent))+'">'+glyph('back')+'</a>':'')+
    '<h1 dir="auto">'+(all?l('All categories'):esc(sectionTitle(node)))+'</h1>'+
    '<a class="shop-saved" href="#saved">'+icon('heart')+l('Saved')+'</a></header>';
}
function searchBar(node,{query,sort,inStock,category}){
  const sorts=[['featured',l('Featured')],['name',ui('Magaca alaabta')],['price-up',ui('Qiime: hoose ilaa sare')],['price-down',ui('Qiime: sare ilaa hoose')]];
  const hint=node?l('Search this category'):ui('Raadi alaab ama iibiye');
  const targets=node?[]:[...departments,leaves.get('laptops'),leaves.get('phones')];
  return '<div class="shop-search"><label>'+glyph('search')+'<input type="search" enterkeyhint="search" id="market-query" autocomplete="off" aria-label="'+hint+'" placeholder="'+hint+'" value="'+esc(query)+'"></label>'+
    '<details class="market-filter-drawer '+(filtered({category,query,inStock,sort})?'applied':'')+'"><summary aria-label="'+ui('Shaandhayn iyo kala horrayn')+'" title="'+l('Filters')+'">'+glyph('filter')+'</summary>'+
    '<div class="shop-options">'+(!targets.length?'':'<div class="filters market-categories">'+
      [{id:'all',name:t.all},...targets].map(({id,name})=>'<button type="button" data-category="'+id+'" class="pill" aria-pressed="'+(category===id)+'">'+l(name)+'</button>').join('')+'</div>')+
    '<div class="market-tools"><label class="market-stock-filter"><input type="checkbox" id="market-stock" '+(inStock?'checked':'')+'>'+ui('Alaabta kaydka ku jirta')+'</label>'+
    '<label class="market-sort">'+ui('Kala hormari')+'<select id="market-sort">'+sorts.map(([value,text])=>
      '<option value="'+value+'" '+(value===sort?'selected':'')+'>'+text+'</option>').join('')+'</select></label></div></div></details></div>';
}
export function filtered(filters){
  return !!(filters.query.trim()||filters.inStock||filters.category!=='all'||filters.sort!=='featured');
}
function searchTerms(p){
  const words=[p.name,tr(p.name),p.specs,p.vendor,p.town,t.categories[p.category]];
  for(let node=leaves.get(p.category);node;node=sections.get(node.parentId))words.push(node.name,label(node.name));
  return words.join(' ').toLocaleLowerCase();
}
export function catalogResults(products,filters,saved=[]){
  const {category,query,sort,inStock}=filters;
  const node=currentSection();
  const scope=node||sections.get(category);
  const scoped=products.filter(p=>!scope||scope.categories.includes(p.category));
  const terms=query.trim().toLocaleLowerCase().split(/\s+/).filter(Boolean);
  const list=scoped.filter(p=>{
    if(inStock&&!p.stock)return false;
    if(!terms.length)return true;
    const words=searchTerms(p);
    return terms.every(word=>words.includes(word));
  });
  const rank=p=>{const i=featured.indexOf(p.id);return i<0?featured.length:i;};
  list.sort((a,b)=>sort==='featured'?rank(a)-rank(b):sort==='name'?tr(a.name).localeCompare(tr(b.name),language):sort==='price-up'?a.cents-b.cents:b.cents-a.cents);
  const parent=sections.get(node?.parentId);
  if(!scoped.length&&node)return '<div class="market-empty" role="status"><p>'+l('No products listed yet')+'</p><a href="'+
    (parent?.href||'#catalog')+'">'+l(parent?.id==='android'?'Browse other brands':'Browse other categories')+'</a></div>';
  const filteredView=filtered(filters);
  const heading=filteredView?ui('Natiijooyinka')+' ('+list.length+')':l(node?'Products':'All products');
  const savedSet=new Set(saved);
  return '<div class="shop-row shop-results-heading"><h2 role="status">'+heading+'</h2>'+
    (filteredView?'<button type="button" data-clear-catalog>'+ui('Ka saar shaandhaynta')+'</button>':'<small>'+ui('Alaab iyo qiimayaal tijaabo ah')+'</small>')+'</div>'+
    (list.length?'<div class="product-grid">'+list.map(p=>productCard(p,savedSet.has(p.id))).join('')+'</div>':
      '<div class="market-empty"><p>'+t.empty+'</p></div>');
}
export function catalogPage(products,filters,saved){
  const node=currentSection(),all=location.hash==='#catalog/all';
  if(all)return shopHeader(null,true)+allCategories();
  return shopHeader(node,false)+searchBar(node,filters)+'<div id="shop-overview" '+(filtered(filters)?'hidden':'')+'>'+
    (node?childNav(node):'<div id="campaign-hero" class="shop-banner"></div>'+topCategories())+'</div>'+
    '<div id="market-results">'+catalogResults(products,filters,saved)+'</div>'+
    (node?'':'<footer class="shop-credits"><a href="assets/shop-credits.txt">'+l('Photo credits')+'</a><a href="assets/demo-photo-credits.txt">'+l('Appliances')+'</a><a href="assets/shop-marks-credits.txt">'+l('Brand credits')+'</a></footer>');
}

