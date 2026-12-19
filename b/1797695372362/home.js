// Version 15 home page: greeting, quick actions, ad banner carousel (#campaign-hero, filled by
// campaigns.js from the campaign list staff manage), latest request, E‑Fursad picks,
// promotions (#home-promotions, second ad slot), services, money tips and branches.
import {language,ui,localizedService} from './i18n.js';
import {esc} from './labels.js';
import {services,branches} from './company.js';
import {productCard} from './customer-views.js';
import {toolsSection} from './tools.js';
import {homeCard as businessCard} from './business.js';
import {shopOpen,ft} from './features.js';

const words = {
  'Subax wanaagsan': ['Good morning', 'صباح الخير'],
  'Galab wanaagsan': ['Good afternoon', 'مساء الخير'],
  'Habeen wanaagsan': ['Good evening', 'مساء الخير'],
  'Ku soo dhawoow Midnimo': ['Welcome to Midnimo', 'مرحبًا بك في Midnimo'],
  'Maalgelin waafaqsan Shareecada.': ['Sharia-compliant financing.', 'تمويل متوافق مع الشريعة.'],
  'Raadi alaab ama adeeg': ['Search products or services', 'ابحث عن منتج أو خدمة'],
  'Codso maalgelin': ['Apply for financing', 'اطلب تمويلًا'],
  'E‑Fursad': ['E‑Fursad', 'إي فرصاد'],
  'Codsiyadayda': ['My requests', 'طلباتي'],
  'Laamaha': ['Branches', 'الفروع'],
  'Waxa cusub': ["What's new", 'ما الجديد'],
  'Codsigaagii ugu dambeeyay': ['Your latest request', 'آخر طلب لك'],
  'Codsi tijaabo ah': ['Demo request', 'طلب تجريبي'],
  'Tixraac': ['Reference', 'المرجع'],
  'Eeg codsiyadayda': ['See my requests', 'عرض طلباتي'],
  'Ka iibso E‑Fursad': ['Shop E‑Fursad', 'تسوّق من إي فرصاد'],
  'Eeg dhammaan': ['See all', 'عرض الكل'],
  'Adeegyada maalgelinta': ['Financing services', 'خدمات التمويل'],
  'Talooyin maaliyadeed': ['Money tips', 'نصائح مالية'],
  'Talooyin guud, ma aha talo shakhsi ah.': ['General tips, not personal advice.', 'نصائح عامة وليست استشارة شخصية.'],
  'Qorshee kharashka bisha': ['Plan the month', 'خطط لمصاريف الشهر'],
  'Qor dakhligaaga iyo kharashyada joogtada ah bilowga bisha.': ['Write down your income and regular costs at the start of each month.', 'دوّن دخلك ومصاريفك الثابتة في بداية كل شهر.'],
  'Kaydi wax yar si joogto ah': ['Save a little, regularly', 'ادّخر قليلًا بانتظام'],
  'Qadar yar oo joogto ah ayaa ka fudud mid weyn oo mar dhif ah.': ['A small regular amount is easier than a large one now and then.', 'المبلغ الصغير المنتظم أسهل من مبلغ كبير متقطع.'],
  'Akhri heshiiska': ['Read the agreement', 'اقرأ العقد'],
  'Weydii wax kasta oo aanad fahmin kahor intaadan saxiixin.': ['Ask about anything you do not understand before you sign.', 'اسأل عن أي شيء لا تفهمه قبل التوقيع.'],
  'Ilaali macluumaadkaaga': ['Protect your details', 'احمِ بياناتك'],
  'Midnimo kuma weydiiso PIN ama erayga sirta ah fariin ama wac.': ['Never share a PIN or password by message or call.', 'لا تشارك رمز PIN أو كلمة المرور عبر رسالة أو مكالمة.'],
  'Booqo laan': ['Visit a branch', 'زر فرعًا'],
  'laamood': ['branches', 'فروع'],
  'Eeg laamaha iyo xiriirka': ['See branches and contacts', 'عرض الفروع وجهات الاتصال'],
};
const h = text => esc(language === 'so' || !words[text] ? text : words[text][language === 'ar' ? 1 : 0]);

const paths = {
  apply: 'M12 5v14 M5 12h14',
  shop: 'M4 8h16l-1 13H5z M8 8V6a4 4 0 0 1 8 0v2',
  list: 'M8 6h12 M8 12h12 M8 18h12 M4 6h.01 M4 12h.01 M4 18h.01',
  pin: 'M20 10c0 5-8 11-8 11S4 15 4 10a8 8 0 1 1 16 0z M12 10h.01',
  search: 'M11 18a7 7 0 1 1 0-14 7 7 0 0 1 0 14z M21 21l-5-5',
  bell: 'M6 16V11a6 6 0 0 1 12 0v5l2 2H4z M10 21h4',
  arrow: 'M5 12h14l-5-5m5 5-5 5',
  calendar: 'M4 6h16v14H4z M4 10h16 M8 3v4 M16 3v4',
  coins: 'M12 7c4.4 0 8-1.3 8-3s-3.6-3-8-3-8 1.3-8 3 3.6 3 8 3z M4 4v6c0 1.7 3.6 3 8 3s8-1.3 8-3V4 M4 10v6c0 1.7 3.6 3 8 3s8-1.3 8-3v-6',
  doc: 'M6 3h9l4 4v14H6z M14 3v5h5 M9 13h7 M9 17h7',
  shield: 'M12 3 4 6v6c0 5 3.5 8 8 9 4.5-1 8-4 8-9V6z M9 12l2 2 4-4',
};
const icon = name => '<svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="' + paths[name] + '"/></svg>';

function greeting() {
  const hour = Number(new Intl.DateTimeFormat('en', {hour: 'numeric', hourCycle: 'h23', timeZone: 'Africa/Mogadishu'}).format(new Date()));
  return hour < 12 ? 'Subax wanaagsan' : hour < 17 ? 'Galab wanaagsan' : 'Habeen wanaagsan';
}
function firstName() {
  try { return String(JSON.parse(localStorage.getItem('mmic:customer-profile') || '{}').name || '').trim().split(/\s+/)[0].slice(0, 24); } catch { return ''; }
}
function latestRequest() {
  try { const list = JSON.parse(localStorage.getItem('mmic:finance-receipts') || '[]'); return Array.isArray(list) ? list.at(-1) : null; } catch { return null; }
}

const serviceTiles = [['business-financing', 'assets/service-business-financing.jpg'], ['marwo-kaabe', 'assets/campaign-marwo.jpg'],
  ['agriculture-financing', 'assets/service-agriculture-financing.jpg'], ['livestock-financing', 'assets/service-livestock-financing.jpg']];
const tips = [['calendar', 'Qorshee kharashka bisha', 'Qor dakhligaaga iyo kharashyada joogtada ah bilowga bisha.'],
  ['coins', 'Kaydi wax yar si joogto ah', 'Qadar yar oo joogto ah ayaa ka fudud mid weyn oo mar dhif ah.'],
  ['doc', 'Akhri heshiiska', 'Weydii wax kasta oo aanad fahmin kahor intaadan saxiixin.'],
  ['shield', 'Ilaali macluumaadkaaga', 'Midnimo kuma weydiiso PIN ama erayga sirta ah fariin ama wac.']];

export function homePage() {
  const name = firstName(), request = latestRequest();
  const service = request && services.find(s => s.id === request.service);
  const when = request && new Intl.DateTimeFormat(language, {dateStyle: 'medium', timeZone: 'Africa/Mogadishu'}).format(new Date(request.created));
  return '<div class="home-v15">' +
    '<section class="home-hero" aria-labelledby="home-greeting">' +
      '<div class="home-hero-top"><div><p class="home-hello">' + h(greeting()) + (name ? ', <bdi>' + esc(name) + '</bdi>' : '') + '</p>' +
      '<h1 id="home-greeting">' + h(name ? 'Maalgelin waafaqsan Shareecada.' : 'Ku soo dhawoow Midnimo') + '</h1></div>' +
      '<a class="home-bell" href="#whats-new" aria-label="' + h('Waxa cusub') + '">' + icon('bell') + '</a></div>' +
      (shopOpen ? '<a class="home-search" href="#catalog">' + icon('search') + '<span>' + h('Raadi alaab ama adeeg') + '</span></a>' : '') +
      '<nav class="home-actions" aria-label="' + h('Adeegyada maalgelinta') + '">' +
      [['#services', 'apply', 'Codso maalgelin'], shopOpen ? ['#catalog', 'shop', 'E‑Fursad'] : ['#business', 'shop', 'Business Hub'], ['#my-requests', 'list', 'Codsiyadayda'], ['#help', 'pin', 'Laamaha']]
        .map(([href, glyph, label]) => '<a href="' + href + '"><span>' + icon(glyph) + '</span>' + (label === 'Business Hub' ? ft(label) : h(label)) + '</a>').join('') +
      '</nav></section>' +
    businessCard() +
    '<div id="campaign-hero" class="home-banner"></div>' +
    (request ? '<a class="home-request" href="#my-requests"><span class="home-request-icon">' + icon('doc') + '</span><span><small>' + h('Codsigaagii ugu dambeeyay') + ' · ' + h('Codsi tijaabo ah') + '</small>' +
      '<strong>' + (service ? esc(localizedService(service).title) : h('Codsiyadayda')) + '</strong>' +
      '<small>' + h('Tixraac') + ' <bdi>' + esc(request.id) + '</bdi> · ' + esc(when) + '</small></span>' + icon('arrow') + '</a>' : '') +
    (shopOpen ? '<section class="home-shop" hidden><div class="home-head"><h2>' + h('Ka iibso E‑Fursad') + '</h2><a href="#catalog">' + h('Eeg dhammaan') + '</a></div><div class="home-strip"></div></section>' : '') +
    toolsSection() +
    '<div id="home-promotions" class="home-promos"></div>' +
    '<section><div class="home-head"><h2>' + h('Adeegyada maalgelinta') + '</h2><a href="#services">' + h('Eeg dhammaan') + '</a></div><div class="home-services">' +
      serviceTiles.map(([id, img]) => { const s = services.find(x => x.id === id); if (!s) return ''; const l = localizedService(s);
        return '<a href="#service/' + id + '"><img src="' + img + '" alt="" loading="lazy" width="320" height="220"><span>' + esc(l.title) + '</span></a>'; }).join('') +
    '</div></section>' +
    '<section><div class="home-head"><h2>' + h('Talooyin maaliyadeed') + '</h2></div><div class="home-tips">' +
      tips.map(([glyph, title, copy], i) => '<article class="tip-' + i + '"><span>' + icon(glyph) + '</span><h3>' + h(title) + '</h3><p>' + h(copy) + '</p></article>').join('') +
    '</div><p class="home-note">' + h('Talooyin guud, ma aha talo shakhsi ah.') + '</p></section>' +
    '<a class="home-branch" href="#help"><span class="home-request-icon">' + icon('pin') + '</span><span><strong>' + h('Booqo laan') + '</strong><small>' +
      branches.length + ' ' + h('laamood') + ' · ' + h('Eeg laamaha iyo xiriirka') + '</small></span>' + icon('arrow') + '</a>' +
  '</div>';
}

// Fills the E‑Fursad strip once products load; the rest of the page does not wait for it.
export async function decorateHome(view, loadProducts, saved) {
  const section = view.querySelector('.home-shop');
  if (!section || !shopOpen) return;
  try {
    const products = (await loadProducts()).filter(p => p.stock > 0 || p.stock === undefined).slice(0, 8);
    if (!products.length || !section.isConnected) return;
    const keep = new Set(saved);
    section.querySelector('.home-strip').innerHTML = products.map(p => productCard(p, keep.has(p.id))).join('');
    section.hidden = false;
  } catch { /* The strip stays hidden; the page works without it. */ }
}
