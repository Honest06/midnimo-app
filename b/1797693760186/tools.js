// Version 16 tools, modelled on what Islamic finance apps commonly offer:
//   #zakat           zakat estimate (2.5% above the nisab of 85 g gold or 595 g silver)
//   #goals[/<id>]    savings goals kept on this device, optionally for an E‑Fursad product
//   #murabaha-guide  how a Murabaha sale works, in four steps (general explanation only)
// Nothing here is sent anywhere. Zakat figures stay in the page; goals stay in localStorage.
import {language} from './i18n.js';
import {esc,currency} from './labels.js';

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
  return back + '<header class="page-intro"><h1>' + t('Zakat calculator') + '</h1><p>' + t('Nothing you type here is saved or sent.') + '</p></header>' +
    '<form id="zakat-form" class="panel tool-form" autocomplete="off">' +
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
    '<div class="goal-links">' + (goal.product ? '<a href="#product/' + esc(goal.product) + '">' + t('View product') + '</a>' : '<span></span>') +
    '<button type="button" class="text-btn" data-goal-delete="' + esc(goal.id) + '">' + t('Delete goal') + '</button></div></article>';
}
// Returns true when it handled the form; the caller re-renders.
export function handleToolSubmit(form) {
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
    '<a class="primary" href="#catalog">' + t('Browse E‑Fursad') + '</a>';
}
