// Version 16 tools, modelled on what Islamic finance apps commonly offer:
//   #zakat           zakat estimate (2.5% above the nisab of 85 g gold or 595 g silver)
//   #goals[/<id>]    savings goals kept on this device, optionally for an E‑Fursad product
//   #murabaha-guide  how a Murabaha sale works, in four steps (general explanation only)
// Nothing here is sent anywhere. Zakat figures stay in the page; goals stay in localStorage.
import {language} from './i18n.js';
import {esc,currency} from './labels.js';
import {zakatFigures} from './business.js';
import {shopOpen} from './features.js';

// English is the source language here; [Somali, Arabic].
const words = {
  'Tools': ['Qalab', 'أدوات'],
  'Zakat calculator': ['Xisaabiyaha Sakada', 'حاسبة الزكاة'],
  'Estimate the zakat on your savings.': ['Qiyaas sakada kaydkaaga.', 'قدّر زكاة مدخراتك.'],
  'Savings goals': ['Hadafyada kaydka', 'أهداف الادخار'],
  'Save step by step for something you need.': ['Tallaabo tallaabo ugu kaydi wax aad u baahan tahay.', 'ادّخر خطوة بخطوة لشيء تحتاجه.'],
  'How Murabaha works': ['Sidee Murabaha u shaqeysaa', 'كيف تعمل المرابحة'],
  'Four steps, explained simply.': ['Afar tallaabo oo si fudud loo sharxay.', 'أربع خطوات بشرح بسيط.'],
  'Back': ['Dib u noqo', 'رجوع'],
  'Home': ['Bogga hore', 'الرئيسية'],
  'Cash at home and in accounts': ['Lacag gacanta iyo xisaabaadka ku jirta', 'النقد في المنزل والحسابات'],
  'Gold and silver you own': ['Dahab iyo lacag (silver) aad leedahay', 'الذهب والفضة التي تملكها'],
  'Goods held for sale': ['Alaab iib loogu talagalay', 'بضائع معدّة للبيع'],
  'Money others owe you': ['Lacag lagaa rabo', 'ديون لك عند الآخرين'],
  'Debts you must pay now': ['Deymo aad hadda bixinayso', 'ديون مستحقة عليك الآن'],
  'Nisab based on': ['Nisaabka waxaa lagu saleeyay', 'النصاب على أساس'],
  'Gold (85 g)': ['Dahab (85 g)', 'الذهب (85 غ)'],
  'Silver (595 g)': ['Silver (595 g)', 'الفضة (595 غ)'],
  'Price per gram today (USD)': ['Qiimaha garaamka maanta (USD)', 'سعر الغرام اليوم (دولار)'],
  'Enter today’s price from a trusted source.': ['Geli qiimaha maanta oo laga helay meel la isku halleyn karo.', 'أدخل سعر اليوم من مصدر موثوق.'],
  'Zakatable wealth': ['Hantida sakada leh', 'المال الخاضع للزكاة'],
  'Nisab': ['Nisaab', 'النصاب'],
  'Zakat due (2.5%)': ['Sakada waajibka ah (2.5%)', 'الزكاة المستحقة (2.5%)'],
  'Below the nisab: no zakat is due on this amount.': ['Wuu ka hooseeyaa nisaabka: sako kuma waajibto qadarkan.', 'أقل من النصاب: لا زكاة على هذا المبلغ.'],
  'Enter the price per gram to check the nisab.': ['Geli qiimaha garaamka si loo hubiyo nisaabka.', 'أدخل سعر الغرام للتحقق من النصاب.'],
  'An estimate only. Zakat is due once a lunar year has passed on wealth above the nisab. Ask a scholar about your own case.':
    ['Qiyaas keliya. Sakadu waxay waajibtaa marka sanad hijri ah uu ka gudbo hanti ka badan nisaabka. Culimada weydii xaaladdaada.',
     'تقدير فقط. تجب الزكاة إذا حال الحول القمري على مال بلغ النصاب. اسأل عالمًا عن حالتك.'],
  'Nothing you type here is saved or sent.': ['Waxa aad halkan ku qorto lama kaydiyo lamana diro.', 'لا يُحفظ ولا يُرسل شيء مما تكتبه هنا.'],
  'New goal': ['Hadaf cusub', 'هدف جديد'],
  'What are you saving for?': ['Maxaad u kaydinaysaa?', 'لماذا تدّخر؟'],
  'Target amount (USD)': ['Qadarka hadafka (USD)', 'المبلغ المستهدف (دولار)'],
  'Create goal': ['Samee hadaf', 'أنشئ الهدف'],
  'No goals yet.': ['Weli hadaf ma jiro.', 'لا توجد أهداف بعد.'],
  'Saved': ['La kaydiyay', 'تم ادخار'],
  'of': ['ka mid ah', 'من'],
  'to go': ['ayaa harsan', 'متبقٍ'],
  'Goal reached': ['Hadafka waa la gaaray', 'تم بلوغ الهدف'],
  'Add amount': ['Ku dar qadar', 'أضف مبلغًا'],
  'Add': ['Ku dar', 'أضف'],
  'Delete goal': ['Tirtir hadafka', 'احذف الهدف'],
  'Goals are kept on this phone only. Midnimo does not hold this money.': ['Hadafyadu waxay ku kaydsan yihiin telefoonkan oo keliya. Midnimo ma hayso lacagtan.', 'تُحفظ الأهداف على هذا الهاتف فقط. Midnimo لا تحتفظ بهذا المال.'],
  'Save towards this': ['U kaydi tan', 'ادّخر لهذا'],
  'View product': ['Eeg alaabta', 'عرض المنتج'],
  'Enter a name and an amount above zero.': ['Geli magac iyo qadar ka badan eber.', 'أدخل اسمًا ومبلغًا أكبر من صفر.'],
  'You choose': ['Adiga ayaa dooranaya', 'أنت تختار'],
  'Pick the item you need, for example from E‑Fursad, and send a request.': ['Dooro alaabta aad u baahan tahay, tusaale E‑Fursad, oo dir codsi.', 'اختر السلعة التي تحتاجها، مثلًا من إي فرصاد، وأرسل طلبًا.'],
  'Midnimo reviews': ['Midnimo ayaa eegaysa', 'Midnimo تراجع الطلب'],
  'Branch staff talk with you and review the request. Nothing is approved automatically.': ['Shaqaalaha laanta ayaa kula hadlaya oo eegaya codsiga. Waxba si toos ah looma oggolaado.', 'يتواصل معك موظفو الفرع ويراجعون الطلب. لا تتم الموافقة تلقائيًا.'],
  'Midnimo buys, then sells to you': ['Midnimo ayaa iibsata, kadibna kuu iibisa', 'Midnimo تشتري ثم تبيع لك'],
  'Midnimo owns the item first, then sells it to you at a total price you both agree before signing.': ['Midnimo ayaa marka hore yeelata alaabta, kadibna kuu iibisa qiime guud oo aad labadiinuba ku heshiisaan kahor saxiixa.', 'تمتلك Midnimo السلعة أولًا ثم تبيعها لك بسعر إجمالي يُتفق عليه قبل التوقيع.'],
  'You pay in parts': ['Qaybo ayaad ku bixisaa', 'تدفع على أقساط'],
  'You pay the agreed price in the instalments written in your contract.': ['Qiimaha la isku raacay waxaad ku bixisaa qaybaha ku qoran heshiiskaaga.', 'تدفع السعر المتفق عليه بالأقساط المكتوبة في عقدك.'],
  'A general explanation. Your branch confirms the real price, instalments and conditions in writing.': ['Sharaxaad guud. Laantaadu waxay qoraal ahaan u xaqiijisaa qiimaha dhabta ah, qaybaha iyo shuruudaha.', 'شرح عام. يؤكد فرعك السعر الفعلي والأقساط والشروط كتابيًا.'],
  'Browse E‑Fursad': ['Eeg E‑Fursad', 'تصفّح إي فرصاد'],
  'Apply for financing': ['Codso maalgelin', 'اطلب تمويلًا'],
  'Amounts you type are not saved or sent. Only your zakat date is kept, on this phone.': ['Lacagaha aad qorto lama kaydiyo lamana diro. Taariikhda sakadaada oo keliya ayaa lagu hayaa telefoonkan.', 'المبالغ التي تكتبها لا تُحفظ ولا تُرسل. يُحفظ تاريخ زكاتك فقط على هذا الهاتف.'],
  'Fill from Business Hub': ['Ka buuxi Xarunta Ganacsadaha', 'املأ من مركز التاجر'],
  'Goods are filled at your selling prices. Zakat on trade goods uses their market value on the zakat date.': ['Alaabta waxaa lagu buuxiyay qiimaha iibkaaga. Sakada alaabta ganacsiga waxaa lagu xisaabiyaa qiimaha suuqa maalinta sakada.', 'مُلئت البضائع بأسعار البيع. زكاة عروض التجارة تُحسب بقيمتها السوقية يوم الزكاة.'],
  'Your zakat year': ['Sanadkaaga sakada', 'حولك الزكوي'],
  'The day your wealth first reached the nisab, or the day you usually pay': ['Maalinta hantidaadu markii ugu horreysay gaartay nisaabka, ama maalinta aad caadi ahaan bixiso', 'اليوم الذي بلغ فيه مالك النصاب أول مرة، أو اليوم الذي تزكّي فيه عادة'],
  'Save date': ['Kaydi taariikhda', 'احفظ التاريخ'],
  'Next zakat date': ['Taariikhda sakada ee xigta', 'موعد الزكاة القادم'],
  'days left': ['maalmood ayaa harsan', 'يومًا متبقيًا'],
  'Due today': ['Maanta ayay waajibtay', 'مستحقة اليوم'],
  'Hijri dates use the Umm al-Qura calendar and can differ by a day or two from moon sighting where you live.': ['Taariikhaha hijriga waxay isticmaalaan kalandarka Umm al-Qura, waxayna maalin ama laba kaga duwanaan karaan muuqashada bisha ee meeshaada.', 'التواريخ الهجرية بتقويم أم القرى وقد تختلف يومًا أو يومين عن رؤية الهلال في بلدك.'],
  'Clear date': ['Tirtir taariikhda', 'امسح التاريخ'],
  'Check your instalments': ['Hubi qaybaha lacag-bixinta', 'تحقّق من أقساطك'],
  'Use the numbers written in your offer or contract.': ['Isticmaal tirooyinka ku qoran dalabkaaga ama heshiiskaaga.', 'استخدم الأرقام المكتوبة في العرض أو العقد.'],
  'Cash price of the item (USD)': ['Qiimaha caddaanka ee alaabta (USD)', 'السعر النقدي للسلعة (دولار)'],
  'Total sale price in the contract (USD)': ['Qiimaha guud ee heshiiska (USD)', 'إجمالي سعر البيع في العقد (دولار)'],
  'Down payment (USD)': ['Lacag-bixinta hore (USD)', 'الدفعة الأولى (دولار)'],
  'Number of monthly instalments': ['Tirada qaybaha bishii', 'عدد الأقساط الشهرية'],
  'Profit in the sale price': ['Faaiidada ku jirta qiimaha iibka', 'الربح ضمن سعر البيع'],
  'Left to pay after the down payment': ['Inta harsan kadib lacagta hore', 'المتبقي بعد الدفعة الأولى'],
  'Each monthly instalment': ['Qayb kasta oo bishii ah', 'كل قسط شهري'],
  'Enter the total price and the number of instalments.': ['Geli qiimaha guud iyo tirada qaybaha.', 'أدخل السعر الإجمالي وعدد الأقساط.'],
  'Arithmetic only. If your contract shows different figures, the contract applies; ask your branch.': ['Xisaab keliya. Haddii heshiiskaagu muujiyo tirooyin kale, heshiiska ayaa la raacayaa; weydii laantaada.', 'حساب فقط. إذا أظهر عقدك أرقامًا مختلفة فالعقد هو المعتمد؛ اسأل فرعك.'],
};
export const t = text => esc(language === 'en' || !words[text] ? text : words[text][language === 'ar' ? 1 : 0]);

const paths = {
  zakat: 'M12 3v18 M5 7h14 M5 7l-3 7a3.5 3.5 0 0 0 6 0z M19 7l-3 7a3.5 3.5 0 0 0 6 0z M8 21h8',
  goal: 'M12 21a9 9 0 1 1 0-18 9 9 0 0 1 0 18z M12 16a4 4 0 1 1 0-8 4 4 0 0 1 0 8z M12 12h.01',
  steps: 'M4 20h4v-5h4v-5h4V5h4',
};
const icon = name => '<svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="' + paths[name] + '"/></svg>';
const back = '<a class="back-link" href="#home">‹ ' + t('Home') + '</a>';

export function toolsSection() {
  return '<section class="home-tools"><div class="home-head"><h2>' + t('Tools') + '</h2></div><div class="tool-cards">' +
    [['#zakat', 'zakat', 'Zakat calculator', 'Estimate the zakat on your savings.'], ['#goals', 'goal', 'Savings goals', 'Save step by step for something you need.'],
     ['#murabaha-guide', 'steps', 'How Murabaha works', 'Four steps, explained simply.']]
      .map(([href, glyph, title, copy]) => '<a href="' + href + '"><span>' + icon(glyph) + '</span><strong>' + t(title) + '</strong><small>' + t(copy) + '</small></a>').join('') +
    '</div></section>';
}

/* Zakat */
const fields = [['cash', 'Cash at home and in accounts'], ['metal', 'Gold and silver you own'], ['goods', 'Goods held for sale'], ['owed', 'Money others owe you'], ['debts', 'Debts you must pay now']];
export function zakatPage() {
  const biz = zakatFigures();
  return back + '<header class="page-intro"><h1>' + t('Zakat calculator') + '</h1><p>' + t('Amounts you type are not saved or sent. Only your zakat date is kept, on this phone.') + '</p></header>' +
    hawlPanel() +
    '<form id="zakat-form" class="panel tool-form" autocomplete="off">' +
    (biz.has ? '<button type="button" class="secondary" data-zakat-fill>' + t('Fill from Business Hub') + '</button><p class="tool-note" data-zakat-fill-note hidden>' + t('Goods are filled at your selling prices. Zakat on trade goods uses their market value on the zakat date.') + '</p>' : '') +
    fields.map(([name, label]) => '<label>' + t(label) + '<input name="' + name + '" inputmode="decimal" type="number" min="0" step="any" placeholder="0"></label>').join('') +
    '<fieldset><legend>' + t('Nisab based on') + '</legend><label class="inline"><input type="radio" name="basis" value="85" checked> ' + t('Gold (85 g)') + '</label>' +
    '<label class="inline"><input type="radio" name="basis" value="595"> ' + t('Silver (595 g)') + '</label></fieldset>' +
    '<label>' + t('Price per gram today (USD)') + '<input name="gram" inputmode="decimal" type="number" min="0" step="any"><small>' + t('Enter today’s price from a trusted source.') + '</small></label>' +
    '</form><section class="panel zakat-result" id="zakat-result" aria-live="polite"></section>' +
    '<p class="tool-note">' + t('An estimate only. Zakat is due once a lunar year has passed on wealth above the nisab. Ask a scholar about your own case.') + '</p>';
}
const money = cents => '<bdi dir="ltr">' + currency(Math.round(cents)) + '</bdi>';
export function updateZakat(form) {
  const out = document.querySelector('#zakat-result');
  if (!form || !out) return;
  const n = name => Math.max(0, Number(form.elements[name].value) || 0);
  const wealth = Math.max(0, n('cash') + n('metal') + n('goods') + n('owed') - n('debts'));
  const gram = n('gram'), nisab = gram * Number(form.elements.basis.value);
  const row = (label, value, strong) => '<div class="zakat-row' + (strong ? ' strong' : '') + '"><span>' + t(label) + '</span><span>' + value + '</span></div>';
  out.innerHTML = row('Zakatable wealth', money(wealth * 100)) +
    (gram ? row('Nisab', money(nisab * 100)) + (wealth >= nisab ? row('Zakat due (2.5%)', money(wealth * 2.5), true) : '<p>' + t('Below the nisab: no zakat is due on this amount.') + '</p>')
      : '<p>' + t('Enter the price per gram to check the nisab.') + '</p>');
}

/* Zakat year (hawl). Hijri dates come from the browser's Umm al-Qura calendar. */
const zakatDateKey = 'mmic:zakat-date';
const hijriParts = date => Object.fromEntries(new Intl.DateTimeFormat('en-u-ca-islamic-umalqura-nu-latn', {day: 'numeric', month: 'numeric', year: 'numeric', timeZone: 'UTC'})
  .formatToParts(date).filter(p => p.type !== 'literal').map(p => [p.type === 'relatedYear' ? 'year' : p.type, parseInt(p.value, 10)]));
const hijriText = date => new Intl.DateTimeFormat((language === 'so' ? 'en' : language) + '-u-ca-islamic-umalqura', {day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC'}).format(date);
const gregText = date => new Intl.DateTimeFormat(language === 'so' ? 'en' : language, {dateStyle: 'long', timeZone: 'UTC'}).format(date);
const utcDay = iso => new Date(iso + 'T00:00:00Z');
// The next day, from today on, with the same Hijri day and month as the saved date (day 30 falls back to the month's last day).
export function nextHawl(savedIso, todayIso) {
  const start = hijriParts(utcDay(savedIso));
  let d = utcDay(todayIso);
  for (let i = 0; i < 400; i++, d = new Date(d.getTime() + 864e5)) {
    const h = hijriParts(d);
    if (h.month === start.month && (h.day === start.day || (start.day === 30 && h.day === 29 && hijriParts(new Date(d.getTime() + 864e5)).month !== h.month))) return {date: d, days: i};
  }
  return null;
}
function hawlPanel() {
  const saved = localStorage.getItem(zakatDateKey) || '', todayIso = new Intl.DateTimeFormat('en-CA', {timeZone: 'Africa/Mogadishu'}).format(new Date());
  const next = /^\d{4}-\d{2}-\d{2}$/.test(saved) ? nextHawl(saved, todayIso) : null;
  return '<form id="hawl-form" class="panel tool-form"><h2>' + t('Your zakat year') + '</h2>' +
    '<label>' + t('The day your wealth first reached the nisab, or the day you usually pay') + '<input type="date" name="date" required max="' + todayIso + '" value="' + esc(saved) + '">' +
    (saved ? '<small><bdi>' + esc(hijriText(utcDay(saved))) + '</bdi></small>' : '') + '</label>' +
    (next ? '<div class="hawl-next"><small>' + t('Next zakat date') + '</small><strong><bdi>' + esc(hijriText(next.date)) + '</bdi></strong><span><bdi>' + esc(gregText(next.date)) + '</bdi> · ' +
      (next.days ? '<bdi dir="ltr">' + next.days + '</bdi> ' + t('days left') : '<b>' + t('Due today') + '</b>') + '</span></div>' : '') +
    '<div class="hawl-actions"><button class="secondary">' + t('Save date') + '</button>' + (saved ? '<button type="button" class="text-btn" data-hawl-clear>' + t('Clear date') + '</button>' : '') + '</div>' +
    '<p class="tool-note">' + t('Hijri dates use the Umm al-Qura calendar and can differ by a day or two from moon sighting where you live.') + '</p></form>';
}

/* Savings goals */
const goalsKey = 'mmic:goals';
function readGoals() { try { const v = JSON.parse(localStorage.getItem(goalsKey) || '[]'); return Array.isArray(v) ? v : []; } catch { return []; } }
const writeGoals = goals => localStorage.setItem(goalsKey, JSON.stringify(goals.slice(0, 20)));
export function goalsPage(product) {
  const goals = readGoals();
  return back + '<header class="page-intro"><h1>' + t('Savings goals') + '</h1><p>' + t('Goals are kept on this phone only. Midnimo does not hold this money.') + '</p></header>' +
    '<form id="goal-form" class="panel tool-form"><h2>' + t('New goal') + '</h2>' +
    '<label>' + t('What are you saving for?') + '<input name="name" maxlength="60" required value="' + esc(product?.name || '') + '"></label>' +
    '<label>' + t('Target amount (USD)') + '<input name="target" type="number" inputmode="decimal" min="1" step="any" required value="' + (product ? product.cents / 100 : '') + '"></label>' +
    (product ? '<input type="hidden" name="product" value="' + esc(product.id) + '">' : '') +
    '<button class="primary">' + t('Create goal') + '</button><p class="form-status" role="status"></p></form>' +
    '<div class="goal-list">' + (goals.length ? goals.map(goalCard).join('') : '<p>' + t('No goals yet.') + '</p>') + '</div>';
}
function goalCard(goal) {
  const pct = Math.min(100, Math.round(goal.saved / goal.target * 100)), left = Math.max(0, goal.target - goal.saved);
  return '<article class="panel goal" data-goal="' + esc(goal.id) + '"><div class="goal-head"><h3>' + esc(goal.name) + '</h3><strong>' + pct + '%</strong></div>' +
    '<div class="goal-bar" role="progressbar" aria-valuemin="0" aria-valuemax="100" aria-valuenow="' + pct + '"><span style="width:' + pct + '%"></span></div>' +
    '<p>' + t('Saved') + ' ' + money(goal.saved) + ' ' + t('of') + ' ' + money(goal.target) + ' · ' + (left ? money(left) + ' ' + t('to go') : '<b>' + t('Goal reached') + '</b>') + '</p>' +
    '<form class="goal-add"><label><span class="visually-hidden">' + t('Add amount') + '</span><input name="amount" type="number" inputmode="decimal" min="0.01" step="any" placeholder="' + t('Add amount') + '" required></label>' +
    '<button class="secondary">' + t('Add') + '</button></form>' +
    '<div class="goal-links">' + (goal.product && shopOpen ? '<a href="#product/' + esc(goal.product) + '">' + t('View product') + '</a>' : '<span></span>') +
    '<button type="button" class="text-btn" data-goal-delete="' + esc(goal.id) + '">' + t('Delete goal') + '</button></div></article>';
}
// Returns true when it handled the form; the caller re-renders.
export function handleToolSubmit(form) {
  if (form.id === 'hawl-form') {
    const v = form.elements.date.value;
    if (/^\d{4}-\d{2}-\d{2}$/.test(v)) localStorage.setItem(zakatDateKey, v);
    return true;
  }
  if (form.id === 'goal-form') {
    const name = form.elements.name.value.trim(), target = Math.round(Number(form.elements.target.value) * 100);
    if (!name || !(target > 0)) { form.querySelector('.form-status').textContent = tr0('Enter a name and an amount above zero.'); return 'kept'; }
    const goals = readGoals();
    goals.unshift({id: Date.now().toString(36), name, target, saved: 0, product: form.elements.product?.value || '', created: new Date().toISOString()});
    writeGoals(goals);
    location.hash = '#goals';
    return true;
  }
  if (form.classList.contains('goal-add')) {
    const id = form.closest('[data-goal]').dataset.goal, amount = Math.round(Number(form.elements.amount.value) * 100);
    if (!(amount > 0)) return 'kept';
    writeGoals(readGoals().map(g => g.id === id ? {...g, saved: g.saved + amount} : g));
    return true;
  }
  return false;
}
const tr0 = text => language === 'en' || !words[text] ? text : words[text][language === 'ar' ? 1 : 0];
export function handleToolClick(target) {
  if (target.closest('[data-hawl-clear]')) { localStorage.removeItem(zakatDateKey); return true; }
  if (target.closest('[data-zakat-fill]')) {
    const form = document.querySelector('#zakat-form'), f = zakatFigures();
    if (!form) return false;
    form.elements.goods.value = f.goods ? (f.goods / 100).toFixed(2) : '';
    form.elements.owed.value = f.owed ? (f.owed / 100).toFixed(2) : '';
    form.querySelector('[data-zakat-fill-note]').hidden = false;
    updateZakat(form);
    return false; // nothing to re-render
  }
  const del = target.closest('[data-goal-delete]');
  if (!del) return false;
  writeGoals(readGoals().filter(g => g.id !== del.dataset.goalDelete));
  return true;
}
export const saveTowardsLink = product => '<a class="secondary save-towards" href="#goals/' + esc(product.id) + '">' + icon('goal') + t('Save towards this') + '</a>';

/* Murabaha guide */
export function murabahaGuide() {
  const steps = [['You choose', 'Pick the item you need, for example from E‑Fursad, and send a request.'], ['Midnimo reviews', 'Branch staff talk with you and review the request. Nothing is approved automatically.'],
    ['Midnimo buys, then sells to you', 'Midnimo owns the item first, then sells it to you at a total price you both agree before signing.'], ['You pay in parts', 'You pay the agreed price in the instalments written in your contract.']];
  return back + '<header class="page-intro"><h1>' + t('How Murabaha works') + '</h1></header><ol class="murabaha-steps">' +
    steps.map(([title, copy], i) => '<li><span>' + (i + 1) + '</span><div><h2>' + t(title) + '</h2><p>' + t(copy) + '</p></div></li>').join('') + '</ol>' +
    '<p class="tool-note">' + t('A general explanation. Your branch confirms the real price, instalments and conditions in writing.') + '</p>' +
    '<form id="murabaha-check" class="panel tool-form" autocomplete="off"><h2>' + t('Check your instalments') + '</h2><p>' + t('Use the numbers written in your offer or contract.') + '</p>' +
    [['cash', 'Cash price of the item (USD)'], ['total', 'Total sale price in the contract (USD)'], ['down', 'Down payment (USD)']]
      .map(([n, l]) => '<label>' + t(l) + '<input name="' + n + '" type="number" inputmode="decimal" min="0" step="any"></label>').join('') +
    '<label>' + t('Number of monthly instalments') + '<input name="months" type="number" inputmode="numeric" min="1" max="120" step="1"></label>' +
    '<div id="murabaha-check-result" aria-live="polite"></div><p class="tool-note">' + t('Arithmetic only. If your contract shows different figures, the contract applies; ask your branch.') + '</p></form>' +
    (shopOpen ? '<a class="primary" href="#catalog">' + t('Browse E‑Fursad') + '</a>' : '<a class="primary" href="#services">' + t('Apply for financing') + '</a>');
}
export function updateMurabahaCheck(form) {
  const out = form?.querySelector('#murabaha-check-result');
  if (!out) return;
  const n = name => Math.max(0, Number(form.elements[name].value) || 0);
  const cash = n('cash'), total = n('total'), down = Math.min(n('down'), total), months = Math.floor(n('months'));
  const row = (label, value, strong) => '<div class="zakat-row' + (strong ? ' strong' : '') + '"><span>' + t(label) + '</span><span>' + value + '</span></div>';
  out.innerHTML = total && months ? (cash && total >= cash ? row('Profit in the sale price', money((total - cash) * 100) + (cash ? ' <bdi dir="ltr">(' + ((total - cash) / cash * 100).toFixed(1) + '%)</bdi>' : '')) : '') +
    row('Left to pay after the down payment', money((total - down) * 100)) + row('Each monthly instalment', money((total - down) / months * 100), true)
    : '<p>' + t('Enter the total price and the number of instalments.') + '</p>';
}
