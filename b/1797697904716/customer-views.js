import {labels as t,ui,tr,localizedService} from './i18n.js';
import {currency,esc} from './labels.js';
import {demoListings} from './shop-data.js';
import {shopOpen} from './features.js';
import {branches,contact,groups,services} from './company.js';

const iconPaths={
  heart:'M20.8 5.9a5.45 5.45 0 0 0-7.7 0L12 7l-1.1-1.1a5.45 5.45 0 0 0-7.7 7.7L12 22l8.8-8.4a5.45 5.45 0 0 0 0-7.7z',
  home:'M3 10 12 3l9 7v10H3z M9 20v-7h6v7',
  services:'M4 4h6v6H4z M14 4h6v6h-6z M4 14h6v6H4z M14 14h6v6h-6z',
  catalog:'M4 8h16l-1 13H5z M8 8V6a4 4 0 0 1 8 0v2',
  help:'M4 12a8 8 0 0 1 16 0v5l-3 2h-4 M4 12H3v5h3v-5z M20 12h1v5h-3v-5z',
  pin:'M20 10c0 5-8 11-8 11S4 15 4 10a8 8 0 1 1 16 0z M12 10h.01',
  arrow:'M5 12h14l-5-5m5 5-5 5',
  profile:'M16 7a4 4 0 1 1-8 0 4 4 0 0 1 8 0z M4 21v-2a6 6 0 0 1 6-6h4a6 6 0 0 1 6 6v2z',
  phone:'M8 3H4l-1 2c1 8 8 15 16 16l2-1v-4l-5-2-2 2a13 13 0 0 1-6-6l2-2z',
  mail:'M3 5h18v14H3z M3 6l9 7 9-7',
  business:'M3 8h18v12H3z M8 8V4h8v4 M3 13h18',
  livelihoods:'M4 19c0-8 5-13 16-14 0 9-4 14-13 14 M4 21 15 10',
  technology:'M13 2 5 14h6l-1 8 9-13h-7z',
};
export function icon(name) {
  return '<svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="'+iconPaths[name]+'"/></svg>';
}
const jump=(href,label,name)=>'<a class="jump" href="'+href+'"><span class="icon-tile">'+icon(name)+'</span><strong>'+label+'</strong>'+icon('arrow')+'</a>';
function reviewRow(href,title,description,name){
  return '<a class="review-row" href="'+href+'">'+(name?icon(name):'')+
    '<span><strong>'+title+'</strong>'+(description?'<small>'+description+'</small>':'')+'</span>'+icon('arrow')+'</a>';
}
export function homePage(){
  return '<div class="review-home">'+
    '<section class="home-intro" aria-labelledby="home-intro-title"><h2 id="home-intro-title">'+ui('Maalgelinta Midnimo')+'</h2>'+
    '<p>'+ui('Maalgelin waafaqsan Shareecada.')+'</p>'+
    '<nav class="home-quick" aria-label="'+ui('Marinnada degdegga ah')+'">'+
    [['#services','Adeegyada','services'],['#catalog','E‑Fursad','catalog'],['#help','Caawimo','help']].map(([href,label,glyph])=>
      '<a href="'+href+'"><span class="quick-icon">'+icon(glyph)+'</span>'+ui(label)+'</a>').join('')+'</nav></section>'+
    '<div id="campaign-hero"></div><div id="home-promotions"></div>'+
    '<section class="editorial-services"><div class="home-section-head"><h2>'+ui('Adeegyada muhiimka ah')+'</h2>'+
    '<a href="#services">'+ui('Eeg dhammaan')+'</a></div>'+
    reviewRow('#service/business-financing',ui('Maalgelinta ganacsiyada'),null,'business')+
    reviewRow('#service/marwo-kaabe',ui('Marwo Kaabe'),null,'services')+
    reviewRow('#service/agriculture-financing',ui('Maalgelinta beeraha'),null,'livelihoods')+
    '</section></div>';

}
const sharedServiceImages={'marwo-kaabe':'campaign-marwo','e-fursad':'campaign-efursad','solar-financing':'campaign-solar'};
const serviceImage=(id)=>'assets/'+(sharedServiceImages[id]||'service-'+id)+'.jpg';
export function servicesPage(){
  return '<header class="page-intro"><h1>'+ui('Adeegyada')+'</h1><p>'+ui('Dooro adeeg, eeg waxa la maalgelin karo, kadibna la xiriir Midnimo.')+'</p></header>'+
    '<label class="service-search">'+ui('Raadi adeeg')+'<input type="search" id="service-search" autocomplete="off"></label><p id="service-no-match" hidden role="status">'+ui('Wax natiijo ah lama helin.')+'</p>'+
    '<div class="service-groups">'+groups.map(([group,title])=>
      '<section class="service-group"><h2><span class="icon-tile">'+icon(group)+'</span>'+ui(title)+'</h2><div>'+
      services.filter(s=>s.group===group).map(localizedService).map(s=>'<a class="service-link" href="#service/'+s.id+'"><span class="service-thumb"><img src="'+serviceImage(s.id)+'" alt="" loading="lazy" width="120" height="88"></span><span class="service-row-text">'+esc(s.title)+'<small>'+esc(s.serves)+'</small>'+'</span>'+icon('arrow')+'</a>').join('')+
      '</div></section>').join('')+'</div>';
}
export function servicePage(service){
  const s=localizedService(service);
  return '<a class="back-link" href="#services">‹ '+ui('Dhammaan adeegyada')+'</a><header class="page-intro"><h1>'+esc(s.title)+'</h1>'+
    (s.name?'<p>'+esc(s.name)+'</p>':'')+'</header>'+
    '<div class="service-banner"><img src="'+serviceImage(s.id)+'" alt="'+esc(s.title)+'" width="720" height="380"></div>'+
    '<button class="primary service-apply" type="button" data-apply="'+esc(s.id)+'">'+ui('Codso maalgelin')+'</button>'+
    '<div class="detail-sections"><section><h2>'+ui('Yaa loogu talagalay?')+'</h2><p>'+esc(s.serves)+'</p></section>'+
    '<section><h2>'+ui('Maxaa la maalgelin karaa?')+'</h2><p>'+esc(s.finances)+'</p></section>'+
    (s.note?'<p class="content-note">'+esc(s.note)+'</p>':'')+
    '<section><h2>'+ui('Tallaabada xigta')+'</h2><p>'+(s.next?esc(s.next):ui('Wac Midnimo ama booqo laanta kuugu dhow si ay kuugu sharaxdo shuruudaha iyo sida loo codsado.'))+'</p>'+
    '<div class="actions"><a class="primary" href="#help">'+ui('Nala soo xiriir')+'</a>'+
    (s.id==='e-fursad'&&shopOpen?'<a class="secondary" href="#catalog">'+ui('Eeg dukaanka')+'</a>':'<a class="secondary" href="tel:'+contact.phone+'">'+ui('Wac')+' '+contact.phone+'</a>')+'</div></section></div>';
}
function telephone(phone=contact.phone) {return phone.replace(/[^+\d]/g,'');}
export function branchList(town='', compact=false){
  const entries=branches.filter(x=>!town||x.town===town);
  return '<ul class="branch-directory'+(compact?' compact':'')+'">'+entries.map(branch=>{
    const phone=branch.phone||contact.phone;
    return '<li><div><strong>'+esc(branch.town)+(branch.head?' <span class="branch-tag">'+ui('Xarunta dhexe')+'</span>':'')+'</strong>'+
      '<p>'+esc(!compact&&branch.address?branch.address:branch.region)+'</p></div>'+
      '<a href="tel:'+telephone(phone)+'" aria-label="'+ui('Wac')+' '+esc(branch.town)+' '+esc(phone)+'">'+(branch.head?ui('Wac'):'810199')+'</a></li>';
  }).join('')+'</ul>';
}
export function helpPage(){
  return '<header class="page-intro"><h1>'+ui('Caawimo')+'</h1><p>'+ui('Nala soo xiriir haddii aad u baahan tahay caawimo.')+'</p></header>'+
    '<div class="contact-list">'+jump('tel:'+contact.phone,ui('Wac')+' '+contact.phone,'phone')+
    jump(contact.whatsapp,'WhatsApp · +252 61 313 4159','help')+jump('mailto:'+contact.email,contact.email,'mail')+'</div>'+
    '<p class="coverage-note">'+ui('Waxaan ka shaqaynaa Soomaaliya oo dhan.')+'</p>'+
    '<section class="app-section"><h2>'+ui('Dalabyada')+'</h2>'+(shopOpen?jump('#orders',t.orders,'catalog'):'')+jump('#my-requests',ui('Codsiyadayda'),'services')+jump('#profile',ui('Profile-kayga'),'profile')+'</section>';
}
const demoPhotos=new Set([...demoListings.map(([id])=>'shop-'+id),'demo-phones','demo-laptops','demo-tvs','demo-fridges','demo-washers','demo-appliances']);
export function productPhoto(p,alt=''){
  if(p.hasPhoto&&/^[a-z0-9-]+$/.test(p.id)){
    const origin=globalThis.MMIC_API_ORIGIN||'';
    return '<div class="product-media"><img src="'+esc(origin)+'/api/product-photo/'+esc(p.id)+'" alt="'+esc(alt)+'" loading="lazy" width="480" height="320"></div>';
  }
  if(demoPhotos.has(p.id))return '<div class="product-media demo-photo" data-photo="'+p.id+'"><img src="assets/'+p.id+'.jpg" alt="'+esc(alt||tr(p.name))+'" loading="lazy" width="600" height="420"><span>'+ui('Sawir tusaale ah')+'</span></div>';
  return '<div class="product-media placeholder">'+icon('catalog')+'<span>'+ui('Sawir lama soo gelin')+'</span></div>';
}
function saveControl(p,saved){
  return '<button type="button" data-save-item="'+esc(p.id)+'" class="shop-save" aria-pressed="'+saved+'" aria-label="'+
    ui(saved?'Ka saar kaydka':'Kaydi alaabta')+' · '+ui(p.name)+'">'+icon('heart')+'</button>';
}
export function productCard(p,saved=false){
  const id=esc(p.id),name=ui(p.name);
  return '<article class="market-card"><a class="market-photo" href="#product/'+id+'" aria-label="'+name+'">'+productPhoto(p,tr(p.name))+'</a>'+
    saveControl(p,saved)+
    '<div class="market-details"><h2><a href="#product/'+id+'">'+name+'</a></h2>'+
    '<strong class="market-price" dir="ltr">'+currency(p.cents)+'</strong>'+
    '<p class="market-specs">'+ui(p.specs)+'</p><p class="market-seller">'+esc(p.vendor)+' · '+esc(p.town)+'</p>'+
    '<span class="stock '+(p.stock?'available':'sold')+'">'+(p.stock?t.available:t.soldOut)+'</span></div></article>';
}
export function productPage(p,saved=false,back='#catalog',backLabel=tr('Dukaanka E‑Fursad')){
  return '<div class="review-product">'+
    '<a class="review-back" href="'+esc(back)+'">‹ '+esc(backLabel)+'</a>'+
    '<article>'+productPhoto(p,tr(p.name))+saveControl(p,saved)+
    '<div class="review-product-facts"><p class="review-demo">'+ui('Alaab tijaabo ah')+'</p><h1>'+ui(p.name)+'</h1>'+
    '<dl class="market-product-meta"><div><dt>'+ui('Iibiyaha')+'</dt><dd>'+esc(p.vendor)+'</dd></div><div><dt>'+ui('Goobta laga qaato')+'</dt><dd>'+esc(p.town)+'</dd></div></dl>'+
    '<div class="review-retail"><span>'+ui('Qiimaha dukaanka')+' <strong>'+currency(p.cents)+'</strong></span>'+
    '<span class="stock '+(p.stock?'available':'sold')+'">'+(p.stock?t.available:t.soldOut)+'</span></div></div></article>'+
    '<div class="review-actions" role="group" aria-label="'+ui('Habka iibka')+'">'+
    '<section class="market-buy"><button class="primary" data-buy="'+esc(p.id)+'" '+(p.stock?'':'disabled')+'>'+t.buy+icon('arrow')+'</button>'+
    '<p>'+ui('Iibiyaha ayaa helaya dalabka qiimahan, iyada oo aan wax lagu darin.')+'</p></section>'+
    '<section class="market-finance"><button class="secondary" data-finance>'+t.finance+' '+icon('arrow')+'</button>'+
    '<p>'+ui('Eeg shuruudaha. Midnimo ayaa kuu caddeynaysa u-qalmitaanka, qiimaha iyo jadwalka lacag-bixinta.')+'</p></section></div>'+
    '<section class="review-specs"><h2>'+ui('Faahfaahinta alaabta')+'</h2><p>'+ui(p.specs)+'</p></section></div>';
}
