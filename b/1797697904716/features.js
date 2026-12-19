// Version 19: switches for parts of the app that need real Midnimo data before they can be shown.
// shopOpen: the E‑Fursad shop (catalogue, product pages, saved items, compare, orders). Its products,
// prices and shops are synthetic demo data, so it stays hidden until Midnimo supplies the real catalogue.
// Version 20: shown again as an E‑Fursad tab, with every product, price and shop labelled as demo data.
import {language} from './i18n.js';
import {esc} from './labels.js';

export const shopOpen = true;
export const shopRoutes = ['catalog', 'product', 'saved', 'compare', 'orders'];
// Campaigns and links that lead into the shop are left out while it is closed.
export const leadsToShop = href => /^#(catalog|product|saved|compare|orders)(\/|$)/.test(String(href || ''));

const words = {
  'E‑Fursad shop': ['Dukaanka E‑Fursad', 'متجر إي فرصاد'],
  'The E‑Fursad shop is being prepared. Products, prices and partner shops will appear here once Midnimo publishes them.':
    ['Dukaanka E‑Fursad waa la diyaarinayaa. Alaabta, qiimayaasha iyo dukaamada la shaqeeya halkan ayay ka muuqan doonaan marka Midnimo ay daabacdo.',
     'يجري تجهيز متجر إي فرصاد. ستظهر هنا المنتجات والأسعار والمتاجر الشريكة عندما تنشرها Midnimo.'],
  'You can still ask about E‑Fursad financing at a branch or by phone.': ['Weli waxaad ka weydiin kartaa maalgelinta E‑Fursad laan ama telefoon.', 'لا يزال بإمكانك السؤال عن تمويل إي فرصاد في الفرع أو بالهاتف.'],
  'About E‑Fursad': ['Ku saabsan E‑Fursad', 'عن إي فرصاد'],
  'Contact Midnimo': ['La xiriir Midnimo', 'تواصل مع Midnimo'],
  'Home': ['Bogga hore', 'الرئيسية'],
  'Business Hub': ['Ganacsatada', 'مركز التاجر'],
};
export const ft = text => esc(language === 'en' || !words[text] ? text : words[text][language === 'ar' ? 1 : 0]);

export const shopClosedPage = () => '<a class="back-link" href="#home">‹ ' + ft('Home') + '</a>' +
  '<section class="biz-intro shop-closed"><h1>' + ft('E‑Fursad shop') + '</h1>' +
  '<p>' + ft('The E‑Fursad shop is being prepared. Products, prices and partner shops will appear here once Midnimo publishes them.') + '</p>' +
  '<p>' + ft('You can still ask about E‑Fursad financing at a branch or by phone.') + '</p>' +
  '<div class="hawl-actions"><a class="primary" href="#service/e-fursad">' + ft('About E‑Fursad') + '</a><a class="secondary" href="#help">' + ft('Contact Midnimo') + '</a></div></section>';
