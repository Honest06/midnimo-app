// Version 20: customer screens for applying, tracking, "Maalgelintayda" (My financing), receipts and complaints.
// Somali is the source language; English is the second language (Arabic falls back to English here).
// Every rule (who may see what, statuses, receipts) is enforced by the API in financing-core.js; these
// screens only show what the API returns.
import {language, localizedService} from './i18n.js';
import {esc, currency} from './labels.js';
import {services, branches, contact, published} from './company.js';

const W = {
  'Aaggayga': 'My area', 'Codsiyadayda': 'My applications', 'Maalgelintayda': 'My financing',
  'Raac codsiyadaada iyo xaaladdooda.': 'Follow your applications and their status.', 'Qaybaha, rasiidhada iyo jadwalka.': 'Instalments, receipts and schedule.',
  'Gal koontada si aad u aragto.': 'Sign in to see this.', 'Gal koontada': 'Sign in',
  'Qabyo': 'Draft', 'La gudbiyey': 'Submitted', 'Dib-u-eegis': 'Under review', 'Xog dheeraad ah ayaa loo baahan yahay': 'More information needed',
  'Booqasho laan ayaa loo baahan yahay': 'Branch visit required', 'Go’aan ayaa diyaar ah': 'Decision available',
  'Dhammaystir oo gudbi codsiga.': 'Finish and submit your application.',
  'Laantu way eegi doontaa codsigaaga. Hadda wax lagaa rabo ma jiraan.': 'The branch will review your application. Nothing is needed from you now.',
  'Shaqaalaha laanta ayaa eegaya. Hadda wax lagaa rabo ma jiraan.': 'Branch staff are reviewing it. Nothing is needed from you now.',
  'Akhri waxa la weydiiyey oo ka jawaab.': 'Read the request and reply.', 'Booqo laantaada. Eeg fariinta.': 'Visit your branch. See the message.',
  'Eeg dalabka oo go’aanso.': 'Review the offer and decide.',
  'Laanta u tag si aad u saxiixdo heshiiska. Aqbalaadda app-ku ma aha heshiis.': 'Go to the branch to sign the agreement. Accepting in the app is not a contract.',
  'Waad diiday dalabka. La xiriir laanta haddii aad su’aal qabto.': 'You declined the offer. Contact the branch if you have questions.',
  'Akhri fariinta laanta. La xiriir laanta wixii su’aal ah.': 'Read the branch’s message. Contact the branch with any questions.',
  'Heshiiska waa la saxiixay. Eeg Maalgelintayda.': 'The agreement is signed. See My financing.',
  'Tallaabada xigta': 'Next step', 'Cusboonaysiintii ugu dambeysay': 'Last update', 'Tixraac': 'Reference', 'Laanta': 'Branch',
  'Xog tijaabo ah': 'Demo data', 'Weli codsi ma samayn.': 'You have no applications yet.', 'Eeg adeegyada': 'Explore services',
  'Codso maalgelin': 'Apply for financing', 'Kahor intaadan bilaabin': 'Before you start', 'U-qalmitaanka': 'Eligibility', 'Dukumentiyada': 'Documents',
  'Qoraal tijaabo ah · sugaya ansixinta Midnimo': 'Sample text · awaiting Midnimo approval', 'Waa la ansixiyey': 'Approved',
  'Waxa aan ku weydiinayno': 'What we will ask', 'Laanta iyo adeegga': 'Branch and service', 'Magacaaga, telefoonkaaga iyo magaaladaada': 'Your name, phone and town',
  'Ganacsigaaga (haddii uu jiro)': 'Your business (if any)', 'Waxa la maalgelinayo iyo iibiyaha': 'What to finance and the supplier',
  'Ma weydiinno liiska xiriirkaaga, fariimahaaga ama goobtaada saxda ah.': 'We do not ask for your contacts, messages or precise location.',
  'Codsigu ma aha oggolaansho. Shaqaalaha laanta ayaa eegaya, go’aankana waxaa lagu sameeyaa siyaasadaha la ansixiyey.': 'An application is not an approval. Branch staff review it and decide under approved policies.',
  'Bilow codsiga': 'Start application', 'Adeeggan hadda online lagama codsan karo.': 'This service is not taking online applications right now.',
  'La xiriir laanta ama wac si aad u codsato.': 'Contact a branch or call to apply.', 'Wac': 'Call', 'Eeg laamaha': 'See branches',
  'Tallaabo': 'Step', 'ka mid ah': 'of', 'Xiga': 'Next', 'Dib': 'Back', 'Kaydi qabyada': 'Save draft', 'Qabyada waa la kaydiyey.': 'Draft saved.',
  'Lama kaydin: shabakadda ayaa go’an. Xogtu waxay ku jirtaa qalabkan; mar kale isku day.': 'Not saved: no connection. Your data is kept on this device; try again.',
  'Dooro laanta': 'Choose a branch', 'Magaca oo buuxa': 'Full name', 'Lambarka telefoonka': 'Phone number', 'Magaalada': 'Town',
  'Magaca ganacsiga (ikhtiyaari)': 'Business name (optional)', 'Nooca ganacsiga (ikhtiyaari)': 'Type of business (optional)',
  'Maxaad rabtaa in la maalgeliyo? (ikhtiyaari)': 'What do you want financed? (optional)', 'Iibiyaha (ikhtiyaari)': 'Supplier (optional)',
  'Qiimaha la filayo, USD (ikhtiyaari)': 'Expected price, USD (optional)',
  'Dukumentiyo (ikhtiyaari)': 'Documents (optional)', 'Kaliya JPEG, PNG ama PDF, ka yar 1 MB.': 'Only JPEG, PNG or PDF, under 1 MB.',
  'Nooca tijaabada: ha soo gelin dukumenti dhab ah ama aqoonsi dhab ah.': 'Demo version: do not upload real documents or real identity cards.',
  'Online preview-ga: magaca iyo cabbirka faylka oo keliya ayaa la hayaa.': 'Online preview: only the file’s name and size are kept.',
  'Dooro fayl': 'Choose a file', 'Waa la soo gelinayaa…': 'Uploading…', 'Waa la soo geliyey.': 'Uploaded.', 'Soo gelintu way fashilantay.': 'Upload failed.',
  'Isku day mar kale': 'Try again', 'Weli fayl lama soo gelin.': 'No files yet.',
  'Dib u eeg oo gudbi': 'Review and submit', 'Hubi xogta kahor intaadan gudbin.': 'Check the details before you submit.', 'Gudbi codsiga': 'Submit application',
  'Wax ka beddel': 'Edit', 'Tirtir qabyada': 'Delete draft', 'Ma tirtirtaa qabyadan?': 'Delete this draft?',
  'Codsiga waa la gudbiyey': 'Application submitted', 'Ma aha oggolaansho. Waxaad heli doontaa cusboonaysiin halkan.': 'This is not an approval. You will see updates here.',
  'Waa la sugayaa…': 'Please wait…', 'Shabakaddu way gaabis tahay ama way go’an tahay. Mar kale isku day; wax laba jeer lama gudbin doono.': 'The network is slow or offline. Try again; nothing will be sent twice.',
  'Dib u isku day': 'Try again', 'Taariikhda codsiga': 'Application history', 'Fariinta laanta': 'Message from the branch',
  'Jawaabtaada': 'Your reply', 'Dir jawaabta': 'Send reply', 'Faylasha': 'Files',
  'Dalabka maalgelinta': 'Financing offer', 'Akhri dalabka oo dhan kahor intaadan go’aansan.': 'Read the whole offer before you decide.',
  'Alaabta / hantida': 'Asset', 'Iibiyaha': 'Supplier', 'Qiimaha soo iibsiga (kharashka)': 'Cost price', 'Faa’iidada la caddeeyey': 'Disclosed profit',
  'Wadarta qiimaha iibka ee la isku raacay': 'Total agreed sale price', 'Lacagta hore': 'Down payment', 'Nooca heshiiska': 'Contract type',
  'Jadwalka lacag-bixinta': 'Payment schedule', 'Qaybta': 'Instalment', 'Taariikhda': 'Due date', 'Qadarka': 'Amount',
  'Waan akhriyey dalabka oo dhan, waana fahmay in saxiixu ka dhacayo laanta.': 'I have read the whole offer and understand signing happens at the branch.',
  'Aqbal dalabka': 'Accept offer', 'Diid dalabka': 'Decline offer', 'Calaamadee in aad akhriday dalabka.': 'Tick the box to confirm you read the offer.',
  'Dalabka waa la aqbalay': 'Offer accepted', 'Dalabka waa la diiday': 'Offer declined',
  'Nooca tijaabada: tirooyinkani waa macmal, ma aha qiimaha ama shuruudaha Midnimo.': 'Demo version: these figures are invented, not Midnimo prices or terms.',
  'Waajibaad, ma aha haraaga koonto.': 'An obligation, not an account balance.', 'Qaybta xigta': 'Next instalment', 'Waa la bixiyey (la xaqiijiyey)': 'Paid (verified)',
  'Sugaya xaqiijin': 'Pending verification', 'Inta harsan ee lagu leeyahay': 'Remaining amount due', 'Waa dhammaatay': 'Completed', 'Dib u dhacday': 'Overdue', 'Socota': 'Active',
  'Weli heshiis maalgelin ma lihid.': 'You have no financing agreements yet.', 'Faahfaahin': 'Details', 'Jadwalka oo dhan': 'Full schedule',
  'Waa la bixiyey': 'Paid', 'Qayb ayaa la bixiyey': 'Part paid', 'Soo socota': 'Upcoming', 'Lacag-bixinnada': 'Payments', 'Rasiid': 'Receipt',
  'Weli lacag-bixin lama diiwaangelin.': 'No payments recorded yet.', 'Sida loo bixiyo': 'How to pay',
  'App-ku lacag ma qaado mana hayo. Qaybaha waxaa lagu bixiyaa laanta ama habka heshiiskaaga ku qoran.': 'The app does not take or hold money. Pay instalments at the branch or by the method in your agreement.',
  'Lacagtu waxay muuqan doontaa “Sugaya xaqiijin” ilaa qaybta maaliyaddu xaqiijiso. Rasiidku wuxuu soo baxaa kadib xaqiijinta.': 'A payment shows as “Pending verification” until Finance reconciles it. The receipt appears after verification.',
  'Tilmaamo tijaabo ah. Habka bixinta waxaa ansixinaya Maaliyadda, Compliance iyo Guddiga Shareecada.': 'Demo instructions. The payment method must be approved by Finance, Compliance and the Sharia board.',
  'Rasiidka lacag-bixinta': 'Payment receipt', 'Lambarka rasiidka': 'Receipt number', 'Heshiiska': 'Agreement', 'Lacagta la helay': 'Amount received',
  'Taariikhda lacagta': 'Date received', 'La xaqiijiyey': 'Verified on', 'Habka': 'Channel', 'Daabac': 'Print',
  'Rasiidkan wuxuu ka yimid lacag-bixin la diiwaangeliyey oo la xaqiijiyey.': 'This receipt comes from a posted and reconciled payment.',
  'Cabasho': 'Complaint', 'Cabashooyinkayga': 'My complaints', 'Gudbi cabasho': 'Submit a complaint', 'Mawduuca': 'Topic', 'Ku saabsan (ikhtiyaari)': 'About (optional)',
  'Sharax': 'Describe', 'Codsi': 'Application', 'Maalgelin': 'Financing', 'Lacag-bixin': 'Payment', 'E‑Fursad': 'E‑Fursad', 'Adeeg': 'Service', 'Kale': 'Other',
  'La helay': 'Received', 'Waa la shaqeynayaa': 'In progress', 'Waa la xalliyey': 'Resolved', 'Weli cabasho ma gudbin.': 'No complaints yet.',
  'Cabashada waa la diiwaangeliyey. Tixraac:': 'Complaint recorded. Reference:',
  'Nooca tijaabada: habka cabashooyinku waa demo, laguma xiriirin nidaamka dhabta ah ee Midnimo.': 'Demo version: the complaints workflow is a demo and is not connected to Midnimo’s real system.',
  'Su’aalaha badanaa la isweydiiyo': 'Frequent questions',
  'Midnimo ma bangi baa?': 'Is Midnimo a bank?', 'Maya. Midnimo waa machad maalgelin yar oo Islaami ah oo aan dhigaal qaadan. App-ku lacag ma hayo.': 'No. Midnimo is an Islamic microfinance institution that does not take deposits. The app holds no money.',
  'Codsigu ma yahay oggolaansho?': 'Is an application an approval?', 'Maya. Shaqaalaha laanta ayaa eegaya, go’aankana waxaa lagu sameeyaa siyaasadaha la ansixiyey.': 'No. Branch staff review it and decide under approved policies.',
  'Goorma ayaan arkaa rasiidka?': 'When do I see a receipt?', 'Marka lacagtaada la diiwaangeliyo oo qaybta maaliyaddu xaqiijiso.': 'When your payment is recorded and Finance has verified it.',
  'Muxuu app-ku iga weydiinayaa?': 'What does the app ask me for?', 'Xogta codsiga oo keliya. Ma weydiino liiska xiriirkaaga, fariimahaaga ama goobtaada saxda ah.': 'Only what the application needs. It does not ask for your contacts, messages or precise location.',
  'Ma lihid shabakad. Waxaad arkaysaa xogtii ugu dambeysay ee la keenay.': 'You are offline. You are seeing the last data that loaded.',
  'Shabakaddii way soo laabatay.': 'You are back online.', 'Dalabka ma aha heshiis. Saxiixa iyo shuruudaha kama dambaysta ah waxay ka dhacaan laanta.': 'An offer is not a contract. Signing and final terms happen at the branch.',
  'Ka soo xigasho mmic.so': 'From mmic.so', 'Noocyada heshiisyada': 'Contract types', 'Codsiga E‑Murabaha': 'E‑Murabaha application',
  'Codsigani ma aha oggolaansho ama heshiis iib. Laantu ayaa kula xiriiri doonta.': 'This is not an approval or a sales contract. The branch will contact you.',
  'Haa': 'Yes', 'Maya': 'No', 'Ma jiro': 'None', 'Codso E‑Murabaha': 'Apply for E‑Murabaha',
  'Gal ama is-diiwaangeli si aad u bilowdo. Qabyadu way kaydsanaysaa.': 'Sign in or register to start. Your draft is saved.',
  'Eeg': 'View', 'Damiin maaliyadeed. Damiinku ha keeno dukumentiyada Midnimo ka codsato.': 'A financial guarantor, who brings the documents Midnimo asks for.',
  'Inaad shaqayso oo aad leedahay dakhli.': 'You work and have an income.', 'Kaarka aqoonsiga NIRA.': 'NIRA identity card.', 'Sawir teesaro ah.': 'Passport-size photo.',
  'Laantu ayaa kuu sheegaysa dukumentiyada loo baahan yahay.': 'The branch will tell you which documents are needed.', 'Laantu ayaa kuu xaqiijinaysa u-qalmitaanka adeeggan.': 'The branch will confirm your eligibility for this service.', 'Geli magacaaga oo buuxa.': 'Enter your full name.', 'Geli lambar telefoon oo sax ah, tusaale +252 61 000 0000.': 'Enter a valid phone number, for example +252 61 000 0000.', 'Dooro laanta aad rabto inay codsigaaga eegto.': 'Choose the branch that should review your application.', 'Profile-kayga': 'My profile', 'Xogtaada iyo kaydka qalabkan.': 'Your details and this phone’s records.', 'Tixraac iyo xaalad.': 'Reference and status.', 'Caawimo': 'Help', 'Xaaladda': 'Status', 'La gudbiyey:': 'Submitted:', 'Ugu dambeysay:': 'Updated:',
};
export const L = s => language === 'so' ? s : (W[s] ?? s);
const h = s => esc(L(s));
const day = iso => iso ? new Intl.DateTimeFormat(language === 'so' ? 'en-GB' : language, {dateStyle: 'medium', timeZone: 'UTC'}).format(new Date(iso.length === 10 ? iso + 'T00:00:00Z' : iso)) : '';
const when = iso => iso ? new Intl.DateTimeFormat(language === 'so' ? 'en-GB' : language, {dateStyle: 'medium', timeStyle: 'short', timeZone: 'Africa/Mogadishu'}).format(new Date(iso)) : '';
const money = c => '<bdi dir="ltr">' + currency(c) + '</bdi>';
const svc = id => { const s = services.find(x => x.id === id); return s ? localizedService(s).title : id; };
const demo = sample => sample ? '<span class="demo-label">' + h('Xog tijaabo ah') + '</span>' : '';

export const statusLabel = s => L({draft: 'Qabyo', submitted: 'La gudbiyey', under_review: 'Dib-u-eegis', more_info: 'Xog dheeraad ah ayaa loo baahan yahay', branch_visit: 'Booqasho laan ayaa loo baahan yahay', decision: 'Go’aan ayaa diyaar ah'}[s] || s);
const nextText = (app) => app.agreement ? L('Heshiiska waa la saxiixay. Eeg Maalgelintayda.') : L({draft: 'Dhammaystir oo gudbi codsiga.', submitted: 'Laantu way eegi doontaa codsigaaga. Hadda wax lagaa rabo ma jiraan.',
  under_review: 'Shaqaalaha laanta ayaa eegaya. Hadda wax lagaa rabo ma jiraan.', more_info: 'Akhri waxa la weydiiyey oo ka jawaab.', branch_visit: 'Booqo laantaada. Eeg fariinta.',
  offer_pending: 'Eeg dalabka oo go’aanso.', offer_accepted: 'Laanta u tag si aad u saxiixdo heshiiska. Aqbalaadda app-ku ma aha heshiis.',
  offer_declined: 'Waad diiday dalabka. La xiriir laanta haddii aad su’aal qabto.', decision_no_offer: 'Akhri fariinta laanta. La xiriir laanta wixii su’aal ah.'}[app.next] || '');
const chip = (cls, text) => '<span class="fin-chip ' + cls + '">' + esc(text) + '</span>';
const statusChip = s => chip('st-' + s, statusLabel(s));
const rowState = s => chip('row-' + s, L({paid: 'Waa la bixiyey', pending: 'Sugaya xaqiijin', overdue: 'Dib u dhacday', partial: 'Qayb ayaa la bixiyey', upcoming: 'Soo socota'}[s]));
const agState = s => chip('ag-' + s, L({completed: 'Waa dhammaatay', overdue: 'Dib u dhacday', active: 'Socota'}[s]));
const branchPhone = town => (branches.find(b => b.town === town)?.phone) || contact.phone;
const tel = p => 'tel:' + p.replace(/[^+\d]/g, '');
const back = (href, label) => '<a class="back-link" href="' + href + '">‹ ' + h(label) + '</a>';

/* Network helper: a timeout, a clear message and safe retries (every write carries an idempotency key). */
export function makeCall(api, auth) {
  return async (path, opts = {}) => {
    const timer = new Promise((_, reject) => setTimeout(() => reject(Object.assign(new Error('timeout'), {network: true})), opts.timeout || 20000));
    try { return await Promise.race([api(auth, path, opts), timer]); }
    catch (e) { if (e.network || e instanceof TypeError) throw Object.assign(new Error(L('Shabakaddu way gaabis tahay ama way go’an tahay. Mar kale isku day; wax laba jeer lama gudbin doono.')), {network: true}); throw e; }
  };
}
export const newKey = () => crypto.randomUUID?.() || [...crypto.getRandomValues(new Uint8Array(16))].map(b => b.toString(16).padStart(2, '0')).join('');

/* Home: personal area, open to guests (they are asked to sign in when they open it). */
export const personalArea = signedIn => '<section class="fin-personal" aria-labelledby="fin-personal-h"><div class="home-head"><h2 id="fin-personal-h">' + h('Aaggayga') + '</h2></div><div class="fin-personal-links">' +
  '<a href="#my-requests"><strong>' + h('Codsiyadayda') + '</strong><small>' + h('Raac codsiyadaada iyo xaaladdooda.') + '</small></a>' +
  '<a href="#my-financing"><strong>' + h('Maalgelintayda') + '</strong><small>' + h('Qaybaha, rasiidhada iyo jadwalka.') + '</small></a>' +
  '<a href="#profile"><strong>' + h('Profile-kayga') + '</strong><small>' + h('Xogtaada iyo kaydka qalabkan.') + '</small></a>' +
  '<a href="#complaints"><strong>' + h('Cabashooyinkayga') + '</strong><small>' + h('Tixraac iyo xaalad.') + '</small></a></div>' +
  (signedIn ? '' : '<p class="fin-hint">' + h('Gal koontada si aad u aragto.') + '</p>') + '</section>';

export const signInPrompt = title => '<header class="page-intro"><h1>' + h(title) + '</h1></header><section class="panel"><p>' + h('Gal koontada si aad u aragto.') + '</p>' +
  '<button class="primary" type="button" data-login>' + h('Gal koontada') + '</button></section>';

/* Service page: published description, contract types, terms (marked sample until approved), apply or branch path. */
export function serviceExtras(service, terms) {
  const t = terms?.find(x => x.service === service.id), pub = published[service.id];
  const list = items => '<ul>' + items.map(x => '<li>' + esc(L(x)) + '</li>').join('') + '</ul>';
  return (pub ? '<section class="fin-published">' + (pub[1].length ? '<h2>' + h('Noocyada heshiisyada') + '</h2><p class="fin-contracts">' + pub[1].map(x => '<span>' + esc(x) + '</span>').join('') + '</p>' : '') +
      (language === 'en' ? '<blockquote>' + esc(pub[0]) + '<small>' + h('Ka soo xigasho mmic.so') + '</small></blockquote>' : '') + '</section>' : '') +
    (t ? '<section class="fin-terms"><h2>' + h('Kahor intaadan bilaabin') + '</h2>' + (t.status === 'approved' ? chip('ok', L('Waa la ansixiyey')) : chip('sample', L('Qoraal tijaabo ah · sugaya ansixinta Midnimo'))) +
      '<h3>' + h('U-qalmitaanka') + '</h3>' + list(t.eligibility) + '<h3>' + h('Dukumentiyada') + '</h3>' + list(t.documents) + '</section>' : '') +
    (t && !t.online ? '<section class="panel fin-branch-only"><h2>' + h('Adeeggan hadda online lagama codsan karo.') + '</h2><p>' + h('La xiriir laanta ama wac si aad u codsato.') + '</p>' +
      '<div class="actions"><a class="primary" href="' + tel(contact.phone) + '">' + h('Wac') + ' ' + esc(contact.phone) + '</a><a class="secondary" href="#help">' + h('Eeg laamaha') + '</a></div></section>' : '');
}

/* Step 0: eligibility and checklist before any data is asked. */
export function applyIntro(serviceId, product, terms) {
  const s = services.find(x => x.id === serviceId); if (!s) return null;
  const t = terms.find(x => x.service === serviceId);
  const list = items => '<ul>' + items.map(x => '<li>' + esc(L(x)) + '</li>').join('') + '</ul>';
  return back('#service/' + serviceId, svc(serviceId)) + '<header class="page-intro"><h1>' + h(serviceId === 'e-fursad' && product ? 'Codsiga E‑Murabaha' : 'Codso maalgelin') + '</h1><p>' + esc(svc(serviceId)) +
    (product ? ' · <bdi>' + esc(product.name) + '</bdi>' : '') + '</p></header>' +
    (!t?.online ? serviceExtras(s, terms) :
    '<section class="panel fin-checklist"><h2>' + h('Kahor intaadan bilaabin') + '</h2>' + (t.status === 'approved' ? chip('ok', L('Waa la ansixiyey')) : chip('sample', L('Qoraal tijaabo ah · sugaya ansixinta Midnimo'))) +
      '<h3>' + h('U-qalmitaanka') + '</h3>' + list(t.eligibility) + '<h3>' + h('Dukumentiyada') + '</h3>' + list(t.documents) +
      '<h3>' + h('Waxa aan ku weydiinayno') + '</h3><ol class="fin-steps-preview"><li>' + h('Laanta iyo adeegga') + '</li><li>' + h('Magacaaga, telefoonkaaga iyo magaaladaada') + '</li><li>' + h('Ganacsigaaga (haddii uu jiro)') +
      '</li><li>' + h('Waxa la maalgelinayo iyo iibiyaha') + '</li><li>' + h('Dukumentiyo (ikhtiyaari)') + '</li></ol>' +
      '<p class="fin-note">' + h('Ma weydiinno liiska xiriirkaaga, fariimahaaga ama goobtaada saxda ah.') + '</p>' +
      '<p class="fin-note strong">' + h('Codsigu ma aha oggolaansho. Shaqaalaha laanta ayaa eegaya, go’aankana waxaa lagu sameeyaa siyaasadaha la ansixiyey.') + '</p>' +
      (product ? '<p class="fin-note">' + h('Codsigani ma aha oggolaansho ama heshiis iib. Laantu ayaa kula xiriiri doonta.') + '</p>' : '') +
      '<button class="primary" type="button" data-fin-start="' + esc(serviceId) + '" data-product="' + esc(product?.id || '') + '">' + h('Bilow codsiga') + '</button>' +
      '<p class="form-status" role="status"></p><p class="fin-hint">' + h('Gal ama is-diiwaangeli si aad u bilowdo. Qabyadu way kaydsanaysaa.') + '</p></section>');
}

/* Draft wizard */
const STEPS = ['Laanta iyo adeegga', 'Magacaaga, telefoonkaaga iyo magaaladaada', 'Waxa la maalgelinayo iyo iibiyaha', 'Dukumentiyo (ikhtiyaari)', 'Dib u eeg oo gudbi'];
const localDraftKey = id => 'mmic:draft:' + id;
export function wizard(app, step, profile = {}) {
  step = Math.min(Math.max(1, step || 1), STEPS.length);
  const local = (() => { try { return JSON.parse(localStorage.getItem(localDraftKey(app.id)) || 'null'); } catch { return null; } })();
  const f = {...app.fields, ...(local || {})};
  for (const k of ['name', 'phone', 'town']) if (!f[k] && profile[k]) f[k] = profile[k];
  const input = (name, label, attrs = '') => '<label>' + h(label) + '<input name="' + name + '" value="' + esc(f[name] ?? '') + '" ' + attrs + '></label>';
  let body = '';
  if (step === 1) body = '<p><strong>' + esc(svc(app.service)) + '</strong>' + (app.product ? ' · <bdi>' + esc(f.asset || app.product) + '</bdi>' : '') + '</p>' +
    '<label>' + h('Dooro laanta') + '<select name="branch" required><option value="">—</option>' + branches.map(b => '<option' + (f.branch === b.town ? ' selected' : '') + '>' + esc(b.town) + '</option>').join('') + '</select></label>';
  if (step === 2) body = input('name', 'Magaca oo buuxa', 'autocomplete="name" maxlength="100" required') + input('phone', 'Lambarka telefoonka', 'type="tel" inputmode="tel" autocomplete="tel" maxlength="25" required') +
    input('town', 'Magaalada', 'maxlength="100"') + input('businessName', 'Magaca ganacsiga (ikhtiyaari)', 'maxlength="100"') + input('businessType', 'Nooca ganacsiga (ikhtiyaari)', 'maxlength="80"');
  if (step === 3) body = input('asset', 'Maxaad rabtaa in la maalgeliyo? (ikhtiyaari)', 'maxlength="200"') + input('supplier', 'Iibiyaha (ikhtiyaari)', 'maxlength="120"') +
    '<label>' + h('Qiimaha la filayo, USD (ikhtiyaari)') + '<input name="estimate" type="number" inputmode="decimal" min="0" step="any" value="' + (f.estimate ? f.estimate / 100 : '') + '"></label>';
  if (step === 4) body = documentsBlock(app);
  if (step === 5) body = '<p>' + h('Hubi xogta kahor intaadan gudbin.') + '</p><dl class="fin-review">' +
    [['Laanta', f.branch], ['Magaca oo buuxa', f.name], ['Lambarka telefoonka', f.phone], ['Magaalada', f.town], ['Magaca ganacsiga (ikhtiyaari)', f.businessName], ['Nooca ganacsiga (ikhtiyaari)', f.businessType],
     ['Maxaad rabtaa in la maalgeliyo? (ikhtiyaari)', f.asset], ['Iibiyaha (ikhtiyaari)', f.supplier], ['Qiimaha la filayo, USD (ikhtiyaari)', f.estimate ? currency(f.estimate) : ''], ['Faylasha', String(app.documents.length)]]
      .map(([k, v]) => '<div><dt>' + h(k.replace(' (ikhtiyaari)', '')) + '</dt><dd><bdi>' + esc(v || L('Ma jiro')) + '</bdi></dd></div>').join('') + '</dl>' +
    '<p class="fin-note strong">' + h('Codsigu ma aha oggolaansho. Shaqaalaha laanta ayaa eegaya, go’aankana waxaa lagu sameeyaa siyaasadaha la ansixiyey.') + '</p>';
  return back('#my-requests', 'Codsiyadayda') + '<header class="page-intro"><h1>' + esc(svc(app.service)) + '</h1><p>' + h('Tixraac') + ' <bdi class="reference">' + esc(app.id) + '</bdi> · ' + statusChip('draft') + '</p></header>' +
    '<ol class="fin-progress" aria-label="' + h('Tallaabo') + '">' + STEPS.map((s, i) => '<li' + (i + 1 === step ? ' aria-current="step"' : i + 1 < step ? ' class="done"' : '') + '><span>' + (i + 1) + '</span><small>' + h(s) + '</small></li>').join('') + '</ol>' +
    '<form id="fin-draft" class="panel tool-form" data-id="' + esc(app.id) + '" data-step="' + step + '" novalidate><h2>' + h('Tallaabo') + ' ' + step + ' ' + h('ka mid ah') + ' ' + STEPS.length + ': ' + h(STEPS[step - 1]) + '</h2>' + body +
    '<p class="form-status" role="status" aria-live="polite"></p><div class="fin-nav">' + (step > 1 ? '<button type="button" class="secondary" data-fin-step="' + (step - 1) + '">' + h('Dib') + '</button>' : '<span></span>') +
    (step < STEPS.length ? '<button class="primary" data-fin-next>' + h('Xiga') + '</button>' : '<button class="primary" data-fin-submit>' + h('Gudbi codsiga') + '</button>') + '</div>' +
    '<button type="button" class="text-btn fin-delete" data-fin-delete="' + esc(app.id) + '">' + h('Tirtir qabyada') + '</button></form>';
}
function documentsBlock(app) {
  const offline = globalThis.MMIC_API_ORIGIN === 'https://offline.mmic.invalid';
  return '<p class="fin-warning">' + h('Nooca tijaabada: ha soo gelin dukumenti dhab ah ama aqoonsi dhab ah.') + '</p>' + (offline ? '<p class="fin-note">' + h('Online preview-ga: magaca iyo cabbirka faylka oo keliya ayaa la hayaa.') + '</p>' : '') +
    '<label class="secondary fin-file">' + h('Dooro fayl') + '<input type="file" accept="image/jpeg,image/png,application/pdf" data-fin-upload="' + esc(app.id) + '" class="visually-hidden"></label><small>' + h('Kaliya JPEG, PNG ama PDF, ka yar 1 MB.') + '</small>' +
    '<p class="form-status fin-upload-status" role="status" aria-live="polite"></p><ul class="fin-files">' + (app.documents.length ? app.documents.map(d => '<li><bdi>' + esc(d.name) + '</bdi> <small>' + Math.ceil(d.size / 1024) + ' KB</small></li>').join('') : '<li>' + h('Weli fayl lama soo gelin.') + '</li>') + '</ul>';
}
// Collects the fields of the current step, keeps a local copy (so nothing is lost offline) and returns the patch.
export function readDraftForm(form, app) {
  const data = Object.fromEntries(new FormData(form));
  delete data[''];
  if ('estimate' in data) data.estimate = data.estimate === '' ? '' : Math.round(Number(data.estimate) * 100);
  const merged = {...app.fields, ...data};
  localStorage.setItem(localDraftKey(app.id), JSON.stringify(merged));
  return merged;
}
export const clearLocalDraft = id => localStorage.removeItem(localDraftKey(id));
export function stepProblem(step, f) {
  if (step === 1 && !f.branch) return L('Dooro laanta aad rabto inay codsigaaga eegto.');
  if (step === 2 && (!f.name || f.name.trim().length < 2)) return L('Geli magacaaga oo buuxa.');
  if (step === 2 && !/^\+?\d{7,15}$/.test((f.phone || '').replace(/[\s()-]/g, ''))) return L('Geli lambar telefoon oo sax ah, tusaale +252 61 000 0000.');
  return '';
}

/* Lists and tracker */
export function requestsPage(apps, legacy = []) {
  return '<header class="page-intro"><h1>' + h('Codsiyadayda') + '</h1></header>' +
    (apps.length ? '<div class="fin-list">' + apps.map(a => '<a class="panel fin-card" href="#application/' + esc(a.id) + '">' + demo(a.sample) +
      '<div class="fin-card-head"><strong>' + esc(svc(a.service)) + '</strong>' + statusChip(a.status) + '</div>' +
      '<small>' + h('Tixraac') + ' <bdi>' + esc(a.id) + '</bdi> · ' + h('Ugu dambeysay:') + ' ' + esc(when(a.updated)) + '</small>' +
      '<p class="fin-next"><b>' + h('Tallaabada xigta') + ':</b> ' + esc(nextText(a)) + '</p></a>').join('') + '</div>'
      : '<section class="panel"><p>' + h('Weli codsi ma samayn.') + '</p><a class="primary" href="#services">' + h('Eeg adeegyada') + '</a></section>') +
    (legacy.length ? '<details class="fin-legacy"><summary>Demo (v19)</summary>' + legacy.map(r => '<p><bdi>' + esc(r.id) + '</bdi> · ' + esc(svc(r.service)) + '</p>').join('') + '</details>' : '');
}
const TRACK = ['submitted', 'under_review', 'decision'];
export function trackerPage(app) {
  const reached = s => app.history.some(x => x.status === s) || (s === 'under_review' && ['more_info', 'branch_visit', 'decision'].includes(app.status));
  const branch = app.branch || app.fields?.branch, phone = branchPhone(branch);
  return back('#my-requests', 'Codsiyadayda') + '<header class="page-intro">' + demo(app.sample) + '<h1>' + esc(svc(app.service)) + '</h1><p>' + h('Tixraac') + ' <bdi class="reference">' + esc(app.id) + '</bdi></p></header>' +
    '<section class="panel fin-status"><div class="fin-card-head"><span>' + h('Xaaladda') + '</span>' + statusChip(app.status) + '</div>' +
      '<ol class="fin-track">' + TRACK.map(s => '<li class="' + (reached(s) ? 'done' : '') + (app.status === s ? ' now' : '') + '">' + esc(statusLabel(s)) + '</li>').join('') + '</ol>' +
      '<p><b>' + h('Tallaabada xigta') + ':</b> ' + esc(nextText(app)) + '</p>' +
      '<p class="fin-meta">' + h('Cusboonaysiintii ugu dambeysay') + ': ' + esc(when(app.updated)) + (app.submitted ? ' · ' + h('La gudbiyey:') + ' ' + esc(when(app.submitted)) : '') + '</p>' +
      (app.message ? '<div class="fin-message"><h2>' + h('Fariinta laanta') + '</h2><p>' + esc(app.message) + '</p></div>' : '') +
      (app.agreement ? '<a class="primary" href="#financing/' + esc(app.agreement) + '">' + h('Maalgelintayda') + '</a>' : '') + '</section>' +
    (app.status === 'more_info' ? '<form id="fin-respond" class="panel tool-form" data-id="' + esc(app.id) + '"><h2>' + h('Jawaabtaada') + '</h2>' + documentsBlock(app) +
      '<label>' + h('Jawaabtaada') + '<textarea name="text" maxlength="600" required></textarea></label><button class="primary">' + h('Dir jawaabta') + '</button><p class="form-status" role="status"></p></form>' : '') +
    (app.offer ? offerBlock(app) : '') +
    '<section class="panel"><h2>' + h('Laanta') + ': ' + esc(branch || '—') + '</h2><div class="actions"><a class="secondary" href="' + tel(phone) + '">' + h('Wac') + ' <bdi dir="ltr">' + esc(phone) + '</bdi></a><a class="secondary" href="#complaints">' + h('Cabasho') + '</a></div></section>' +
    '<details class="panel"><summary>' + h('Taariikhda codsiga') + '</summary><ol class="fin-history">' + app.history.slice().reverse().map(x => '<li><b>' + esc(statusLabel(x.status)) + '</b> · ' + esc(when(x.at)) + (x.note ? '<br><small>' + esc(x.note) + '</small>' : '') + '</li>').join('') + '</ol>' +
      (app.documents.length ? '<h3>' + h('Faylasha') + '</h3><ul class="fin-files">' + app.documents.map(d => '<li><bdi>' + esc(d.name) + '</bdi> <small>' + Math.ceil(d.size / 1024) + ' KB · ' + esc(when(d.at)) + '</small></li>').join('') + '</ul>' : '') + '</details>';
}
function scheduleTable(rows, withState) {
  return '<table class="fin-table"><thead><tr><th><abbr title="' + h('Qaybta') + '">#</abbr></th><th>' + h('Taariikhda') + '</th><th>' + h('Qadarka') + '</th>' + (withState ? '<th>' + h('Xaaladda') + '</th>' : '') + '</tr></thead><tbody>' +
    rows.map(r => '<tr class="' + (withState ? 'row-' + r.state : '') + '"><td>' + (r.kind === 'down' ? h('Lacagta hore') : r.n) + '</td><td>' + esc(day(r.due)) + '</td><td>' + money(r.cents) + '</td>' + (withState ? '<td>' + rowState(r.state) + '</td>' : '') + '</tr>').join('') + '</tbody></table>';
}
function offerBlock(app) {
  const o = app.offer;
  const facts = [['Alaabta / hantida', esc(o.asset)], ['Iibiyaha', esc(o.supplier)], ['Nooca heshiiska', esc(o.contract)], ['Qiimaha soo iibsiga (kharashka)', money(o.costCents)],
    ['Faa’iidada la caddeeyey', money(o.profitCents)], ['Wadarta qiimaha iibka ee la isku raacay', money(o.totalCents)], ['Lacagta hore', money(o.downCents)]];
  return '<section class="panel fin-offer" id="offer"><h2>' + h('Dalabka maalgelinta') + '</h2>' + (app.sample ? '<p class="fin-warning">' + h('Nooca tijaabada: tirooyinkani waa macmal, ma aha qiimaha ama shuruudaha Midnimo.') + '</p>' : '') +
    '<p>' + h('Akhri dalabka oo dhan kahor intaadan go’aansan.') + '</p><dl class="fin-review">' + facts.map(([k, v]) => '<div><dt>' + h(k) + '</dt><dd>' + v + '</dd></div>').join('') + '</dl>' +
    '<h3>' + h('Jadwalka lacag-bixinta') + '</h3>' + scheduleTable(o.schedule, false) + (o.note ? '<p>' + esc(o.note) + '</p>' : '') +
    '<p class="fin-note strong">' + h('Dalabka ma aha heshiis. Saxiixa iyo shuruudaha kama dambaysta ah waxay ka dhacaan laanta.') + '</p>' +
    (o.status === 'pending' ? '<form id="fin-offer" data-id="' + esc(app.id) + '"><label class="inline fin-confirm"><input type="checkbox" name="confirm"> ' + h('Waan akhriyey dalabka oo dhan, waana fahmay in saxiixu ka dhacayo laanta.') + '</label>' +
      '<div class="actions"><button class="primary" value="accept">' + h('Aqbal dalabka') + '</button><button class="secondary" value="decline">' + h('Diid dalabka') + '</button></div><p class="form-status" role="status"></p></form>'
      : '<p>' + chip(o.status === 'accepted' ? 'ok' : 'sample', L(o.status === 'accepted' ? 'Dalabka waa la aqbalay' : 'Dalabka waa la diiday')) + '</p>') + '</section>';
}

/* My financing */
export function financingPage(list) {
  return '<header class="page-intro"><h1>' + h('Maalgelintayda') + '</h1><p>' + h('Waajibaad, ma aha haraaga koonto.') + '</p></header>' +
    (list.length ? list.map(a => '<article class="panel fin-agreement ' + a.state + '">' + demo(a.sample) + '<div class="fin-card-head"><strong>' + esc(a.asset) + '</strong>' + agState(a.state) + '</div>' +
      '<small>' + esc(svc(a.service)) + ' · ' + h('Tixraac') + ' <bdi>' + esc(a.id) + '</bdi></small>' +
      (a.next ? '<div class="fin-next-due"><span>' + h('Qaybta xigta') + '</span><strong>' + money(a.next.cents) + '</strong><span>' + esc(day(a.next.due)) + ' ' + rowState(a.next.state) + '</span></div>' : '') +
      '<dl class="fin-figures"><div><dt>' + h('Wadarta qiimaha iibka ee la isku raacay') + '</dt><dd>' + money(a.totalCents) + '</dd></div><div><dt>' + h('Waa la bixiyey (la xaqiijiyey)') + '</dt><dd>' + money(a.paidCents) + '</dd></div>' +
      (a.pendingCents ? '<div><dt>' + h('Sugaya xaqiijin') + '</dt><dd>' + money(a.pendingCents) + '</dd></div>' : '') + '<div><dt>' + h('Inta harsan ee lagu leeyahay') + '</dt><dd><strong>' + money(a.remainingCents) + '</strong></dd></div></dl>' +
      '<a class="secondary" href="#financing/' + esc(a.id) + '">' + h('Faahfaahin') + '</a></article>').join('')
      : '<section class="panel"><p>' + h('Weli heshiis maalgelin ma lihid.') + '</p><a class="primary" href="#services">' + h('Eeg adeegyada') + '</a></section>');
}
export function agreementPage(a) {
  return back('#my-financing', 'Maalgelintayda') + '<header class="page-intro">' + demo(a.sample) + '<h1>' + esc(a.asset) + '</h1><p>' + esc(svc(a.service)) + ' · <bdi class="reference">' + esc(a.id) + '</bdi> ' + agState(a.state) + '</p></header>' +
    '<section class="panel"><p class="fin-note">' + h('Waajibaad, ma aha haraaga koonto.') + '</p>' +
    (a.next ? '<div class="fin-next-due big"><span>' + h('Qaybta xigta') + '</span><strong>' + money(a.next.cents) + '</strong><span>' + esc(day(a.next.due)) + ' ' + rowState(a.next.state) + '</span></div>' : '') +
    '<dl class="fin-figures"><div><dt>' + h('Iibiyaha') + '</dt><dd>' + esc(a.supplier) + '</dd></div><div><dt>' + h('Qiimaha soo iibsiga (kharashka)') + '</dt><dd>' + money(a.costCents) + '</dd></div>' +
    '<div><dt>' + h('Faa’iidada la caddeeyey') + '</dt><dd>' + money(a.profitCents) + '</dd></div><div><dt>' + h('Wadarta qiimaha iibka ee la isku raacay') + '</dt><dd>' + money(a.totalCents) + '</dd></div>' +
    '<div><dt>' + h('Waa la bixiyey (la xaqiijiyey)') + '</dt><dd>' + money(a.paidCents) + '</dd></div><div><dt>' + h('Sugaya xaqiijin') + '</dt><dd>' + money(a.pendingCents) + '</dd></div>' +
    '<div><dt>' + h('Inta harsan ee lagu leeyahay') + '</dt><dd><strong>' + money(a.remainingCents) + '</strong></dd></div></dl></section>' +
    '<section class="panel"><h2>' + h('Jadwalka oo dhan') + '</h2>' + scheduleTable(a.schedule, true) + '</section>' +
    '<section class="panel"><h2>' + h('Lacag-bixinnada') + '</h2>' + (a.payments.length ? '<ul class="fin-payments">' + a.payments.map(p => '<li class="pay-' + p.status + '"><span>' + money(p.cents) + ' · ' + esc(day(p.receivedOn)) + '</span>' +
      (p.status === 'verified' ? '<a href="#receipt/' + esc(p.id) + '">' + h('Rasiid') + ' <bdi>' + esc(p.receipt) + '</bdi></a>' : chip('row-pending', L('Sugaya xaqiijin'))) + '</li>').join('') + '</ul>' : '<p>' + h('Weli lacag-bixin lama diiwaangelin.') + '</p>') + '</section>' +
    '<section class="panel fin-howto"><h2>' + h('Sida loo bixiyo') + '</h2><p>' + h('App-ku lacag ma qaado mana hayo. Qaybaha waxaa lagu bixiyaa laanta ama habka heshiiskaaga ku qoran.') + '</p>' +
    '<p>' + h('Lacagtu waxay muuqan doontaa “Sugaya xaqiijin” ilaa qaybta maaliyaddu xaqiijiso. Rasiidku wuxuu soo baxaa kadib xaqiijinta.') + '</p><p class="fin-warning">' + h('Tilmaamo tijaabo ah. Habka bixinta waxaa ansixinaya Maaliyadda, Compliance iyo Guddiga Shareecada.') + '</p>' +
    '<div class="actions"><a class="secondary" href="' + tel(branchPhone(a.branch)) + '">' + h('Wac') + ' ' + esc(a.branch || '') + '</a><a class="secondary" href="#complaints">' + h('Cabasho') + '</a></div></section>';
}
export function receiptPage(r) {
  return back('#financing/' + r.agreement, 'Heshiiska') + '<article class="panel fin-receipt">' + demo(r.sample) + '<h1>' + h('Rasiidka lacag-bixinta') + '</h1>' +
    '<dl class="fin-review"><div><dt>' + h('Lambarka rasiidka') + '</dt><dd><bdi class="reference">' + esc(r.receipt) + '</bdi></dd></div><div><dt>' + h('Heshiiska') + '</dt><dd><bdi>' + esc(r.agreement) + '</bdi> · ' + esc(r.asset) + '</dd></div>' +
    '<div><dt>' + h('Lacagta la helay') + '</dt><dd>' + money(r.cents) + '</dd></div><div><dt>' + h('Taariikhda lacagta') + '</dt><dd>' + esc(day(r.receivedOn)) + '</dd></div>' +
    '<div><dt>' + h('La xaqiijiyey') + '</dt><dd>' + esc(when(r.verifiedAt)) + '</dd></div><div><dt>' + h('Habka') + '</dt><dd>' + esc(r.channel) + ' · ' + esc(r.branch || '') + '</dd></div></dl>' +
    '<p class="fin-note">' + h('Rasiidkan wuxuu ka yimid lacag-bixin la diiwaangeliyey oo la xaqiijiyey.') + '</p><button type="button" class="secondary" data-fin-print>' + h('Daabac') + '</button></article>';
}

/* Help additions: FAQ and complaints */
export const faq = () => '<section class="app-section fin-faq"><h2>' + h('Su’aalaha badanaa la isweydiiyo') + '</h2>' +
  [['Midnimo ma bangi baa?', 'Maya. Midnimo waa machad maalgelin yar oo Islaami ah oo aan dhigaal qaadan. App-ku lacag ma hayo.'], ['Codsigu ma yahay oggolaansho?', 'Maya. Shaqaalaha laanta ayaa eegaya, go’aankana waxaa lagu sameeyaa siyaasadaha la ansixiyey.'],
   ['Goorma ayaan arkaa rasiidka?', 'Marka lacagtaada la diiwaangeliyo oo qaybta maaliyaddu xaqiijiso.'], ['Muxuu app-ku iga weydiinayaa?', 'Xogta codsiga oo keliya. Ma weydiino liiska xiriirkaaga, fariimahaaga ama goobtaada saxda ah.']]
    .map(([q, a]) => '<details class="panel"><summary>' + h(q) + '</summary><p>' + h(a) + '</p></details>').join('') +
  '<a class="secondary" href="#complaints">' + h('Cabashooyinkayga') + '</a></section>';
const TOPICS = [['application', 'Codsi'], ['financing', 'Maalgelin'], ['payment', 'Lacag-bixin'], ['efursad', 'E‑Fursad'], ['service', 'Adeeg'], ['other', 'Kale']];
export function complaintsPage(list, apps, agreements) {
  const cStatus = s => chip('cm-' + s, L({received: 'La helay', in_progress: 'Waa la shaqeynayaa', resolved: 'Waa la xalliyey'}[s]));
  return back('#help', 'Caawimo') + '<header class="page-intro"><h1>' + h('Cabashooyinkayga') + '</h1><p class="fin-warning">' + h('Nooca tijaabada: habka cabashooyinku waa demo, laguma xiriirin nidaamka dhabta ah ee Midnimo.') + '</p></header>' +
    (list.length ? list.map(c => '<article class="panel">' + '<div class="fin-card-head"><strong><bdi>' + esc(c.id) + '</bdi></strong>' + cStatus(c.status) + '</div><small>' + esc(L(TOPICS.find(x => x[0] === c.topic)?.[1] || c.topic)) + (c.about ? ' · <bdi>' + esc(c.about) + '</bdi>' : '') + ' · ' + esc(when(c.updated)) + '</small><p>' + esc(c.text) + '</p>' +
      (c.history.length > 1 ? '<ol class="fin-history">' + c.history.slice(1).map(x => '<li>' + cStatus(x.status) + ' ' + esc(x.note) + '</li>').join('') + '</ol>' : '') + '</article>').join('') : '<p>' + h('Weli cabasho ma gudbin.') + '</p>') +
    '<form id="fin-complaint" class="panel tool-form" data-key="' + esc(newKey()) + '"><h2>' + h('Gudbi cabasho') + '</h2><label>' + h('Mawduuca') + '<select name="topic">' + TOPICS.map(([v, l]) => '<option value="' + v + '">' + h(l) + '</option>').join('') + '</select></label>' +
    '<label>' + h('Ku saabsan (ikhtiyaari)') + '<select name="about"><option value="">—</option>' + [...apps.map(a => [a.id, svc(a.service)]), ...agreements.map(a => [a.id, a.asset])].map(([id, l]) => '<option value="' + esc(id) + '">' + esc(id) + ' · ' + esc(l) + '</option>').join('') + '</select></label>' +
    '<label>' + h('Sharax') + '<textarea name="text" minlength="5" maxlength="1000" required></textarea></label><button class="primary">' + h('Gudbi cabasho') + '</button><p class="form-status" role="status"></p></form>';
}

/* File reading for uploads */
export function readFileBase64(file) {
  return new Promise((resolve, reject) => {
    const r = new FileReader();
    r.onload = () => resolve(String(r.result).split(',')[1] || '');
    r.onerror = () => reject(new Error(L('Soo gelintu way fashilantay.')));
    r.readAsDataURL(file);
  });
}
