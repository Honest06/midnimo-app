export const contact = {
  phone:'810199',
  email:'info@mmic.so',
  whatsapp:'https://wa.me/252613134159',
  officePhone:'+252 61 313 4159',
  address:'Orfane Tower, Luuq Canjeerada, Taleex, Hodan, Muqdisho',
  directions:'https://www.google.com/maps/dir/?api=1&destination=2.033378,45.3123579',
};

export const branches = [
  {town:'Muqdisho', region:'Banaadir', address:contact.address, phone:contact.officePhone, head:true},
  {town:'Jowhar', region:'Hirshabeelle'},
  {town:'Baydhabo', region:'Koonfur Galbeed'},
  {town:'Xudur', region:'Koonfur Galbeed'},
  {town:'Ceel Barde', region:'Bakool'},
  {town:'Kismaayo', region:'Jubbaland'},
];

export const services = [
  {id:'business-financing',title:'Ganacsiyada yaryar iyo kuwa dhexe',name:'SMEs Financing',group:'business',
    serves:'Ganacsatada yaryar iyo kuwa dhexe, iyo dadka bilaabaya ama ballaarinaya ganacsi.',
    finances:'Raasumaalka shaqada, badeecadaha iibka, qalabka iyo ballaarinta ganacsiga.'},
  {id:'marwo-kaabe',title:'Marwo Kaabe',group:'business',
    serves:'Haweenka ganacsatada ah iyo ganacsiyada ay haweenku leeyihiin.',
    finances:'Bilaabidda ganacsi, soo iibsiga badeecadaha, qalabka iyo ballaarinta ganacsi jira.'},
  {id:'agriculture-financing',title:'Maalgelinta beeraha',name:'Agriculture Financing',group:'livelihoods',
    serves:'Beeraleyda, iskaashatooyinka iyo ganacsiyada beeraha.',
    finances:'Abuurka, bacriminta, qalabka beeraha, waraabka iyo kaydinta wax-soo-saarka.'},
  {id:'livestock-financing',title:'Maalgelinta xoolaha',name:'Livestock Financing',group:'livelihoods',
    serves:'Xoolo-dhaqatada, ganacsatada xoolaha iyo iskaashatooyinka.',
    finances:'Iibsiga xoolaha, quudka, adeegyada caafimaadka xoolaha iyo raasumaalka ganacsiga xoolaha.'},
  {id:'fisheries-financing',title:'Maalgelinta kalluumaysiga',name:'Fisheries Financing',group:'livelihoods',
    serves:'Kalluumaysatada iyo ganacsiyada kalluumaysiga ee Soomaaliya.',
    finances:'Bogga Midnimo weli ma faahfaahin qalabka ama hawlaha gaarka ah ee la maalgelinayo.',
    note:'Faahfaahinta, u-qalmitaanka iyo shuruudaha weli waa la diyaarinayaa.',
    next:'La xiriir Midnimo si aad u muujiso xiisahaaga oo aad u hesho xogta hadda la hayo.'},
  {id:'fursad-maal',title:'Fursad Maal',group:'business',
    serves:'Dhallinyarada ganacsiga bilaabaya ama kobcinaya iyo dadka ka shaqeeya gaadiidka.',
    finances:'Gaadiidka shaqada, qalabka ganacsiga iyo ballaarinta adeegyada gaadiidka.'},
  {id:'e-fursad',title:'E‑Fursad',group:'technology',
    serves:'Shakhsiyaadka, ardayda, ganacsatada iyo ganacsiyada u baahan qalab dijitaal ah.',
    finances:'Telefoonnada, laptop-yada, tablet-yada, kombiyuutarrada iyo qalab kale oo la ansixiyey.',
    note:'Alaabta guriga ee ku jirta dukaanka demo-ga waxay u baahan tahay xaqiijin laan haddii aad rabto E‑Murabaha.',
    next:'Ka eeg dukaanka qiimaha iibka tooska ah. Haddii aad rabto E‑Murabaha, weydii laanta qalabka loo oggol yahay iyo shuruudaha.'},
  {id:'solar-financing',title:'Maalgelinta tamarta cadceedda',name:'Solar Financing',group:'technology',
    serves:'Qoysaska, beeraleyda iyo ganacsiyada yaryar, oo ay ku jiraan kuwa ka fog shabakadda korontada.',
    finances:'Solar panels, nidaamyada korontada guryaha, baytariyada, qalabka beddela danabka iyo matoorada biyaha ee cadceedda.'},
];

export const groups = [
  ['business','Ganacsi iyo gaadiid'],
  ['livelihoods','Beeraha, xoolaha iyo kalluumaysiga'],
  ['technology','Qalab iyo tamar'],
];

// Public descriptions and Islamic contract types as published on https://www.mmic.so/services.php?lang=en
// (read 2026-12-19). Shown as published; terms, prices and eligibility are not on that page.
export const published = {
  'business-financing':['Sharia-compliant financing designed to support the growth, expansion, and sustainability of small and medium enterprises across Somalia.',['Murabaha','Musharakah','Mudarabah','Salam','Istisna']],
  'marwo-kaabe':['Marwo Kaabe provides Sharia-compliant financing for women-owned businesses.',['Murabaha','Musharakah','Mudarabah','Qard Hasan']],
  'agriculture-financing':['Sharia-compliant financing designed to support agricultural production, agribusiness growth, and food security across Somalia.',['Murabaha','Salam','Musharakah','Istisna']],
  'livestock-financing':['Sharia-compliant financing designed to support livestock production, trade, and pastoral livelihoods across Somalia.',['Murabaha','Salam','Musharakah','Mudarabah']],
  'fisheries-financing':['Sharia-compliant financing for fisheries actors and fisheries businesses in Somalia.',[]],
  'fursad-maal':['Fursad Maal finances vehicles and business equipment for young entrepreneurs and transport service providers.',['Murabaha','Musharakah','Mudarabah','Qard Hasan']],
  'e-fursad':['E-Fursad is a Sharia-compliant electronic financing solution that enables individuals and businesses across Somalia to access smartphones, laptops, tablets, and other essential digital devices through affordable and flexible payment plans.',['Murabaha']],
  'solar-financing':['Sharia-compliant financing for solar energy systems that help households and businesses access clean, reliable, and affordable power.',['Murabaha','Ijarah','Musharakah']],
};
