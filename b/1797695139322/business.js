// Version 17: "Business Hub" (Xarunta Ganacsadaha), a section for traders and small business owners,
// modelled on bookkeeping apps for small shops (cash book, credit ledger, profit report):
//   #business           first visit: a short explanation, then the business profile; later: this month at a glance
//   #business/setup     business profile (name, type, how long, what it sells)
//   #business/book      daily book: sales, credit sales, payments received, stock bought, expenses; who owes you
//   #business/checkup   books check-up: the month's numbers, six-month trend and a good-practice checklist
//   #business/tips      general business tips
// Everything is kept in localStorage on this phone and never sent. It is a self-check, not an official
// audit, and it is not a financing decision.
import {language} from './i18n.js';
import {esc,currency} from './labels.js';
import {saveFile} from './backup.js';

// English is the source language here; [Somali, Arabic].
const words = {
  'Business Hub': ['Xarunta Ganacsadaha', 'مركز التاجر'],
  'For business owners': ['Ganacsatada', 'لأصحاب الأعمال'],
  'Record sales and costs, check your books and get business tips.': ['Diiwaangeli iibka iyo kharashka, hubi buugaagtaada oo hel talooyin ganacsi.', 'سجّل المبيعات والتكاليف، وراجع دفاترك واحصل على نصائح تجارية.'],
  'Home': ['Bogga hore', 'الرئيسية'],
  'Business Hub is for traders and small business owners.': ['Xarunta Ganacsadaha waxaa loogu talagalay ganacsatada iyo milkiilayaasha ganacsiyada yaryar.', 'مركز التاجر مخصص للتجار وأصحاب المشاريع الصغيرة.'],
  'Write down what you sell and spend each day. The app adds it up, shows your profit, checks your books like a simple audit and gives tips that fit your numbers.':
    ['Qor waxa aad iibiso iyo waxa aad kharash garayso maalin kasta. App-ku wuu isku daraa, wuxuu ku tusaa faaiidadaada, wuxuu u hubiyaa buugaagtaada sida xisaab-xir fudud, wuxuuna ku siiyaa talooyin ku habboon tiradaada.',
     'اكتب ما تبيعه وما تنفقه كل يوم. يجمع التطبيق الأرقام ويعرض ربحك ويراجع دفاترك كتدقيق بسيط ويقدّم نصائح تناسب أرقامك.'],
  'Tell us about your business': ['Noo sheeg ganacsigaaga', 'أخبرنا عن عملك'],
  'Record sales and costs': ['Diiwaangeli iibka iyo kharashka', 'سجّل المبيعات والتكاليف'],
  'Get your check-up and tips': ['Hel hubinta iyo talooyinka', 'احصل على المراجعة والنصائح'],
  'Your records stay on this phone. Midnimo does not see them.': ['Diiwaankaagu wuxuu ku jiraa telefoonkan. Midnimo ma arkto.', 'تبقى سجلاتك على هذا الهاتف. لا تراها Midnimo.'],
  'This is a self-check, not an official audit or a financing decision.': ['Tani waa is-hubin, ma aha xisaab-xir rasmi ah ama go’aan maalgelin.', 'هذه مراجعة ذاتية وليست تدقيقًا رسميًا ولا قرار تمويل.'],
  'Get started': ['Bilow', 'ابدأ'],
  'Your business': ['Ganacsigaaga', 'عملك'],
  'Business name': ['Magaca ganacsiga', 'اسم النشاط'],
  'Type of business': ['Nooca ganacsiga', 'نوع النشاط'],
  'Shop or retail': ['Dukaan / tafaariiq', 'متجر / تجزئة'],
  'Wholesale': ['Jumlo', 'جملة'],
  'Livestock': ['Xoolo', 'ماشية'],
  'Farming': ['Beero', 'زراعة'],
  'Fishing': ['Kalluumeysi', 'صيد الأسماك'],
  'Transport': ['Gaadiid', 'نقل'],
  'Food or restaurant': ['Cunto / maqaayad', 'مطعم / أغذية'],
  'Services': ['Adeegyo', 'خدمات'],
  'Other': ['Kale', 'أخرى'],
  'How long has it been running?': ['Muddo intee le’eg ayuu shaqeynayay?', 'منذ متى يعمل؟'],
  'Not started yet': ['Weli ma bilaabin', 'لم يبدأ بعد'],
  'Under 1 year': ['Ka yar 1 sano', 'أقل من سنة'],
  '1 to 3 years': ['1 ilaa 3 sano', 'من سنة إلى 3 سنوات'],
  'Over 3 years': ['Ka badan 3 sano', 'أكثر من 3 سنوات'],
  'What do you sell? (optional)': ['Maxaad iibisaa? (ikhtiyaari)', 'ماذا تبيع؟ (اختياري)'],
  'Save': ['Kaydi', 'حفظ'],
  'Enter the business name.': ['Geli magaca ganacsiga.', 'أدخل اسم النشاط.'],
  'Edit business': ['Wax ka beddel ganacsiga', 'تعديل بيانات النشاط'],
  'This month': ['Bishan', 'هذا الشهر'],
  'Sales': ['Iibka', 'المبيعات'],
  'Costs': ['Kharashka', 'التكاليف'],
  'Profit': ['Faaiido', 'الربح'],
  'Loss': ['Khasaare', 'خسارة'],
  'Customers owe you': ['Macaamiishu waxay kaa rabaan', 'ديون العملاء لك'],
  'Daily book': ['Buugga maalinlaha', 'الدفتر اليومي'],
  'Add sales, costs and credit.': ['Ku dar iibka, kharashka iyo deynta.', 'أضف المبيعات والتكاليف والديون.'],
  'Books check-up': ['Hubinta buugaagta', 'مراجعة الدفاتر'],
  'A simple audit of your month.': ['Xisaab-xir fudud oo bishaada ah.', 'تدقيق بسيط لشهرك.'],
  'Business tips': ['Talooyin ganacsi', 'نصائح تجارية'],
  'Ideas to run the business well.': ['Fikrado lagu maamulo ganacsiga si wanaagsan.', 'أفكار لإدارة النشاط جيدًا.'],
  'Business financing': ['Maalgelinta ganacsiga', 'تمويل الأعمال'],
  'Talk to a branch about financing.': ['La hadal laan ku saabsan maalgelinta.', 'تحدّث مع فرع عن التمويل.'],
  'Add a record': ['Ku dar diiwaan', 'أضف قيدًا'],
  'Sale (cash)': ['Iib (lacag caddaan)', 'بيع (نقدًا)'],
  'Sale on credit': ['Iib deyn ah', 'بيع بالآجل'],
  'Payment received': ['Lacag la soo celiyay', 'دفعة مستلمة'],
  'Stock bought': ['Alaab la soo iibsaday', 'شراء بضاعة'],
  'Expense': ['Kharash', 'مصروف'],
  'Amount (USD)': ['Qadarka (USD)', 'المبلغ (دولار)'],
  'Date': ['Taariikhda', 'التاريخ'],
  'Customer name': ['Magaca macmiilka', 'اسم العميل'],
  'Needed for credit and payments.': ['Waxaa loo baahan yahay deynta iyo lacag-celinta.', 'مطلوب للبيع بالآجل والدفعات.'],
  'Kind of expense': ['Nooca kharashka', 'نوع المصروف'],
  'Rent': ['Kiro', 'إيجار'],
  'Wages': ['Mushahar', 'أجور'],
  'Electricity and water': ['Koronto iyo biyo', 'كهرباء وماء'],
  'Phone and internet': ['Telefoon iyo internet', 'هاتف وإنترنت'],
  'Fees and licences': ['Khidmado iyo ruqsado', 'رسوم وتراخيص'],
  'Note (optional)': ['Qoraal (ikhtiyaari)', 'ملاحظة (اختياري)'],
  'Add record': ['Ku dar', 'أضف القيد'],
  'Enter an amount above zero.': ['Geli qadar ka badan eber.', 'أدخل مبلغًا أكبر من صفر.'],
  'Enter the customer’s name.': ['Geli magaca macmiilka.', 'أدخل اسم العميل.'],
  'Saved.': ['Waa la kaydiyay.', 'تم الحفظ.'],
  'Records': ['Diiwaannada', 'القيود'],
  'Month': ['Bisha', 'الشهر'],
  'No records for this month yet.': ['Weli diiwaan looma hayo bishan.', 'لا توجد قيود لهذا الشهر بعد.'],
  'Delete': ['Tirtir', 'حذف'],
  'Who owes you': ['Yaa deyn kugu leh', 'من عليه دين لك'],
  'Nobody owes you money.': ['Cidna lacag kaagama maqna.', 'لا أحد مدين لك.'],
  'Record payment': ['Diiwaangeli lacag-bixin', 'سجّل دفعة'],
  'Write debts down with the customer’s name and date. The Qur’an asks believers to write down debts (Al-Baqarah 2:282).':
    ['Deynta ku qor magaca macmiilka iyo taariikhda. Qur’aanku wuxuu mu’miniinta faray inay qoraan deynta (Al-Baqara 2:282).',
     'اكتب الديون مع اسم العميل والتاريخ. يأمر القرآن المؤمنين بكتابة الدَّين (البقرة 2:282).'],
  'Profit here is sales minus stock bought and expenses in the month. It is an estimate from what you entered.':
    ['Faaiidada halkan waa iibka laga jaray alaabta la iibsaday iyo kharashka bisha. Waa qiyaas ka timid waxa aad gelisay.',
     'الربح هنا هو المبيعات ناقص شراء البضاعة والمصروفات في الشهر. إنه تقدير مما أدخلته.'],
  'Your numbers': ['Tiradaada', 'أرقامك'],
  'Cash in': ['Lacagta soo gashay', 'النقد الداخل'],
  'Cash out': ['Lacagta baxday', 'النقد الخارج'],
  'Profit margin': ['Heerka faaiidada', 'هامش الربح'],
  'Days with records': ['Maalmaha la diiwaangeliyay', 'أيام فيها قيود'],
  'Biggest cost': ['Kharashka ugu weyn', 'أكبر تكلفة'],
  'Compared with last month': ['Marka la barbardhigo bishii hore', 'مقارنةً بالشهر الماضي'],
  'Sales went up': ['Iibku wuu kordhay', 'ارتفعت المبيعات'],
  'Sales went down': ['Iibku wuu yaraaday', 'انخفضت المبيعات'],
  'No records last month to compare.': ['Bishii hore diiwaan lagama hayo si loo barbardhigo.', 'لا توجد قيود في الشهر الماضي للمقارنة.'],
  'Last 6 months': ['6-dii bilood ee la soo dhaafay', 'آخر 6 أشهر'],
  'What we found': ['Waxa aan ogaanay', 'ما وجدناه'],
  'Good practices': ['Dhaqamada wanaagsan', 'الممارسات الجيدة'],
  'Answer honestly. Only you see this.': ['Si daacad ah uga jawaab. Adiga keliya ayaa arka.', 'أجب بصدق. أنت وحدك ترى هذا.'],
  'Update check-up': ['Cusboonaysii hubinta', 'حدّث المراجعة'],
  'of 6 practices in place': ['ka mid ah 6 dhaqan ayaa jira', 'من 6 ممارسات مطبّقة'],
  'I keep business money apart from household money.': ['Lacagta ganacsiga waan ka saaraa lacagta guriga.', 'أفصل مال العمل عن مال البيت.'],
  'I count my stock at least once a month.': ['Alaabtayda ugu yaraan bishii mar ayaan tiriyaa.', 'أجرد بضاعتي مرة في الشهر على الأقل.'],
  'I write down every credit sale with a name and date.': ['Iib kasta oo deyn ah waxaan ku qoraa magac iyo taariikh.', 'أكتب كل بيع بالآجل مع الاسم والتاريخ.'],
  'I keep receipts for what I buy.': ['Rasiidhada waxa aan iibsado waan hayaa.', 'أحتفظ بإيصالات مشترياتي.'],
  'I put money aside every month.': ['Bil kasta lacag ayaan dhinac dhigaa.', 'أدّخر مالًا كل شهر.'],
  'I know which goods sell best.': ['Waan ogahay alaabta ugu iibka badan.', 'أعرف أكثر البضائع مبيعًا.'],
  'Add records for this month to see your numbers.': ['Ku dar diiwaanno bishan si aad u aragto tiradaada.', 'أضف قيودًا لهذا الشهر لترى أرقامك.'],
  'Records on few days': ['Diiwaan maalmo yar', 'قيود في أيام قليلة'],
  'Records were added on only a few days. Daily records give a truer picture; a minute at closing time is enough.':
    ['Diiwaan waxaa la geliyay maalmo yar oo keliya. Diiwaanka maalinlaha ah ayaa sawir saxsan bixiya; daqiiqad marka la xirayo ayaa ku filan.',
     'أُضيفت القيود في أيام قليلة فقط. القيود اليومية تعطي صورة أدق؛ دقيقة عند الإغلاق تكفي.'],
  'Costs were higher than sales': ['Kharashku wuu ka badnaa iibka', 'التكاليف أعلى من المبيعات'],
  'Check if stock bought this month will be sold next month. If not, look at prices and the biggest costs first.':
    ['Hubi in alaabta bishan la iibsaday la iibin doono bisha dambe. Haddii kale, marka hore eeg qiimaha iyo kharashyada ugu waaweyn.',
     'تحقّق مما إذا كانت البضاعة المشتراة هذا الشهر ستُباع الشهر القادم. وإلا فابدأ بمراجعة الأسعار وأكبر التكاليف.'],
  'Sales fell from last month': ['Iibku wuu ka yaraaday bishii hore', 'انخفضت المبيعات عن الشهر الماضي'],
  'Ask regular customers what changed, and check whether the goods they want are in stock.':
    ['Weydii macaamiishaada joogtada ah waxa isbeddelay, oo hubi in alaabta ay rabaan ay kuu yaallo.',
     'اسأل عملاءك الدائمين عمّا تغيّر، وتأكد من توفر البضائع التي يريدونها.'],
  'Money is waiting with customers': ['Lacag ayaa macaamiisha la jirta', 'هناك مال لدى العملاء'],
  'Agree a payment date with each customer and record payments as they come in.':
    ['Macmiil kasta kula heshiis taariikh lacag-bixin, oo diiwaangeli lacagta marka ay timaado.',
     'اتفق مع كل عميل على موعد للسداد وسجّل الدفعات عند وصولها.'],
  'Your books look steady': ['Buugaagtaadu way deggan yihiin', 'دفاترك تبدو مستقرة'],
  'Keep recording every day and run this check-up at the end of each month.':
    ['Sii wad diiwaangelinta maalin kasta oo samee hubintan dhammaadka bil kasta.',
     'واصل التسجيل يوميًا وأجرِ هذه المراجعة في نهاية كل شهر.'],
  'Tips for you': ['Talooyin adiga kuu gaar ah', 'نصائح لك'],
  'Share summary': ['La wadaag soo koobidda', 'شارك الملخص'],
  'Summary copied.': ['Soo koobidda waa la koobiyeeyay.', 'تم نسخ الملخص.'],
  'Delete all business records': ['Tirtir dhammaan diiwaannada ganacsiga', 'احذف كل سجلات النشاط'],
  'Delete all business records on this phone?': ['Ma tirtirtaa dhammaan diiwaannada ganacsiga ee telefoonkan?', 'هل تحذف كل سجلات النشاط على هذا الهاتف؟'],
  'General tips, not personal advice.': ['Talooyin guud, ma aha talo shakhsi ah.', 'نصائح عامة وليست استشارة شخصية.'],
  'Write every sale and cost the same day': ['Iib kasta iyo kharash kasta isla maalinta qor', 'سجّل كل بيع وتكلفة في اليوم نفسه'],
  'Small amounts add up. A record made later is often forgotten or wrong.': ['Lacagaha yaryar way isku darmaan. Diiwaanka dambe la sameeyo badanaa waa la illoobaa ama wuu khaldamaa.', 'المبالغ الصغيرة تتراكم. القيد المؤجل يُنسى أو يخطئ غالبًا.'],
  'Pay yourself a fixed amount': ['Naftaada sii qadar go’an', 'خصّص لنفسك مبلغًا ثابتًا'],
  'Taking money from the till when needed hides the real profit. Take a set amount and record it.': ['Lacag ka qaadashada sanduuqa markii loo baahdo waxay qarisaa faaiidada dhabta ah. Qaado qadar go’an oo diiwaangeli.', 'أخذ المال من الصندوق عند الحاجة يخفي الربح الحقيقي. خذ مبلغًا محددًا وسجّله.'],
  'Stock and cash': ['Alaabta iyo lacagta', 'البضاعة والنقد'],
  'Buy more of what sells fast': ['Iibso wax badan oo waxa si dhakhso ah u iibma', 'اشترِ أكثر مما يُباع بسرعة'],
  'Goods that sit for months hold your cash. Count stock monthly and note what moves.': ['Alaabta bilo fadhida waxay xirtaa lacagtaada. Bil kasta tiri alaabta oo qor waxa dhaqaaqa.', 'البضاعة الراكدة تحبس نقدك. اجرد شهريًا ولاحظ ما يتحرّك.'],
  'Keep a cash reserve': ['Hay lacag kayd ah', 'احتفظ باحتياطي نقدي'],
  'A small reserve helps you restock or cover a slow week without stress.': ['Kayd yar ayaa kaa caawiya inaad alaab soo iibsato ama dabooshid toddobaad gaabis ah.', 'الاحتياطي الصغير يساعدك على إعادة التخزين أو تجاوز أسبوع بطيء.'],
  'Customers and credit': ['Macaamiisha iyo deynta', 'العملاء والآجل'],
  'Set a limit for credit': ['Xadd u yeel deynta', 'حدّد سقفًا للبيع بالآجل'],
  'Decide in advance how much credit each customer can have, and agree when they will pay.': ['Horay u go’aami inta deyn ee macmiil kasta yeelan karo, oo ku heshiiya goorta uu bixinayo.', 'قرّر مسبقًا حدّ الآجل لكل عميل واتفقا على موعد السداد.'],
  'Honest trade': ['Ganacsi daacad ah', 'التجارة الأمينة'],
  'Give full weight and measure': ['Buuxi miisaanka iyo qiyaasta', 'أوفِ الكيل والميزان'],
  'The Qur’an warns those who give short measure (Al-Mutaffifin 83:1–3). Fair dealing also keeps customers coming back.': ['Qur’aanku wuxuu digaa kuwa miisaanka nusqaamiya (Al-Mudaffifiin 83:1–3). Ganacsiga caddaaladda ah wuxuu sidoo kale macaamiisha ku soo celiyaa.', 'يحذّر القرآن المطففين (المطففين 83:1–3). والتعامل العادل يُبقي العملاء أيضًا.'],
  'Show faults in goods': ['Muuji ceebaha alaabta', 'بيّن عيوب البضاعة'],
  'Tell buyers about any defect before the sale, so both sides agree with full knowledge.': ['U sheeg iibsadaha cillad kasta kahor iibka, si labada dhinacba u ogolaadaan iyagoo wax walba og.', 'أخبر المشتري بأي عيب قبل البيع حتى يتفق الطرفان عن علم.'],
  'Growing': ['Kobcinta', 'النمو'],
  'Grow from your records': ['Ka kobci diiwaankaaga', 'انمُ انطلاقًا من سجلاتك'],
  'Clear records of sales and costs help you, and a financing provider, understand the business when you plan to grow.': ['Diiwaan cad oo iib iyo kharash ah ayaa kaa caawiya adiga iyo bixiyaha maalgelinta inaad fahantaan ganacsiga markaad qorsheyso kobcin.', 'السجلات الواضحة للمبيعات والتكاليف تساعدك وتساعد جهة التمويل على فهم النشاط عند التخطيط للنمو.'],
  'Records you keep here are not sent to Midnimo. If you apply, branch staff will ask what they need.': ['Diiwaannada halkan aad ku hayso looma diro Midnimo. Haddii aad codsato, shaqaalaha laanta ayaa ku weydiin doona waxa ay u baahan yihiin.', 'السجلات هنا لا تُرسل إلى Midnimo. إذا تقدّمت بطلب، سيطلب موظفو الفرع ما يحتاجونه.'],
  'Back': ['Dib u noqo', 'رجوع'],
  'Stock count': ['Tirinta alaabta', 'جرد البضاعة'],
  'What you have, its value and what is running low.': ['Waxa aad haysato, qiimahooda iyo waxa sii dhammaanaya.', 'ما لديك وقيمته وما يوشك على النفاد.'],
  'Add an item': ['Ku dar shay', 'أضف صنفًا'],
  'Item name': ['Magaca shayga', 'اسم الصنف'],
  'Quantity': ['Tirada', 'الكمية'],
  'Cost per unit (USD)': ['Qiimaha soo iibsiga halkii (USD)', 'تكلفة الوحدة (دولار)'],
  'Selling price per unit (USD)': ['Qiimaha iibka halkii (USD)', 'سعر بيع الوحدة (دولار)'],
  'Warn me when it falls to': ['I ogeysii marka ay gaarto', 'نبّهني عندما تصل إلى'],
  'Add item': ['Ku dar shayga', 'أضف الصنف'],
  'Enter a name, a quantity and prices.': ['Geli magac, tiro iyo qiimayaal.', 'أدخل اسمًا وكمية وأسعارًا.'],
  'No items yet. Count what is on your shelves and add it here.': ['Weli shay ma jiro. Tiri waxa khaanadahaaga yaal oo halkan ku dar.', 'لا أصناف بعد. اجرد ما على رفوفك وأضفه هنا.'],
  'Stock value at cost': ['Qiimaha alaabta (soo iibsi)', 'قيمة البضاعة بالتكلفة'],
  'Stock value at selling price': ['Qiimaha alaabta (iib)', 'قيمة البضاعة بسعر البيع'],
  'Running low': ['Sii dhammaanaya', 'يوشك على النفاد'],
  'items running low': ['shay ayaa sii dhammaanaya', 'أصناف توشك على النفاد'],
  'Margin': ['Faaiido', 'الهامش'],
  'New count': ['Tirinta cusub', 'العدد الجديد'],
  'Update': ['Cusboonaysii', 'حدّث'],
  'Remove item': ['Ka saar shayga', 'احذف الصنف'],
  'Margin = (selling price − cost) ÷ selling price. Count your shelves at least once a month and update the numbers.':
    ['Faaiidada = (qiimaha iibka − qiimaha soo iibsiga) ÷ qiimaha iibka. Ugu yaraan bishii mar tiri khaanadaha oo cusboonaysii tirada.',
     'الهامش = (سعر البيع − التكلفة) ÷ سعر البيع. اجرد رفوفك مرة شهريًا على الأقل وحدّث الأرقام.'],
  'Export records (CSV)': ['Soo saar diiwaannada (CSV)', 'تصدير القيود (CSV)'],
  'Opens in Excel or Google Sheets.': ['Waxaa lagu furi karaa Excel ama Google Sheets.', 'يُفتح في Excel أو Google Sheets.'],
  'Back up your records': ['Kaydi nuqul diiwaannadaada', 'انسخ سجلاتك احتياطيًا'],
  'Records live only on this phone. Save a backup file now and then.': ['Diiwaannadu waxay ku jiraan telefoonkan oo keliya. Mar mar kaydi fayl nuqul ah.', 'السجلات موجودة على هذا الهاتف فقط. احفظ نسخة احتياطية من وقت لآخر.'],
};
const tr0 = text => language === 'en' || !words[text] ? text : words[text][language === 'ar' ? 1 : 0];
const t = text => esc(tr0(text));

const key = 'mmic:business';
function read() {
  try { const v = JSON.parse(localStorage.getItem(key) || '{}'); return v && typeof v === 'object' ? {entries: [], practices: {}, ...v, entries: Array.isArray(v.entries) ? v.entries : []} : {entries: [], practices: {}}; }
  catch { return {entries: [], practices: {}}; }
}
const write = data => localStorage.setItem(key, JSON.stringify({...data, entries: data.entries.slice(0, 3000)}));

const today = () => new Intl.DateTimeFormat('en-CA', {timeZone: 'Africa/Mogadishu'}).format(new Date());
let month = today().slice(0, 7);
const shiftMonth = (m, by) => { const [y, mo] = m.split('-').map(Number), d = new Date(Date.UTC(y, mo - 1 + by, 1)); return d.toISOString().slice(0, 7); };
const monthName = m => new Intl.DateTimeFormat(language, {month: 'long', year: 'numeric', timeZone: 'UTC'}).format(new Date(m + '-01T00:00:00Z'));
const money = cents => '<bdi dir="ltr">' + currency(Math.round(cents)) + '</bdi>';

const kinds = [['sale', 'Sale (cash)'], ['credit', 'Sale on credit'], ['repaid', 'Payment received'], ['stock', 'Stock bought'], ['expense', 'Expense']];
const types = ['Shop or retail', 'Wholesale', 'Livestock', 'Farming', 'Fishing', 'Transport', 'Food or restaurant', 'Services', 'Other'];
const ages = ['Not started yet', 'Under 1 year', '1 to 3 years', 'Over 3 years'];
const expenseKinds = ['Rent', 'Transport', 'Wages', 'Electricity and water', 'Phone and internet', 'Fees and licences', 'Other'];
const practices = [['separate', 'I keep business money apart from household money.'], ['count', 'I count my stock at least once a month.'],
  ['credit', 'I write down every credit sale with a name and date.'], ['receipts', 'I keep receipts for what I buy.'],
  ['save', 'I put money aside every month.'], ['best', 'I know which goods sell best.']];

export function summarize(entries, m) {
  const list = entries.filter(e => e.date.startsWith(m));
  const sum = kind => list.filter(e => e.kind === kind).reduce((a, e) => a + e.amount, 0);
  const sales = sum('sale') + sum('credit'), stock = sum('stock'), expenses = sum('expense');
  const byCost = {};
  for (const e of list) if (e.kind === 'expense') byCost[e.category || 'Other'] = (byCost[e.category || 'Other'] || 0) + e.amount;
  if (stock) byCost['Stock bought'] = stock;
  const biggest = Object.entries(byCost).sort((a, b) => b[1] - a[1])[0];
  return {count: list.length, days: new Set(list.map(e => e.date)).size, sales, costs: stock + expenses, profit: sales - stock - expenses,
    cashIn: sum('sale') + sum('repaid'), cashOut: stock + expenses, biggest};
}
export function owed(entries) {
  const map = new Map();
  for (const e of entries) {
    if (e.kind !== 'credit' && e.kind !== 'repaid') continue;
    const name = (e.customer || '').trim(), k = name.toLowerCase();
    const row = map.get(k) || {name, amount: 0};
    row.amount += e.kind === 'credit' ? e.amount : -e.amount;
    map.set(k, row);
  }
  return [...map.values()].filter(r => r.amount > 0).sort((a, b) => b.amount - a.amount);
}

const paths = {
  store: 'M3 9l1.5-5h15L21 9 M3 9h18v2a3 3 0 0 1-6 0 3 3 0 0 1-6 0 3 3 0 0 1-6 0z M5 12v8h14v-8 M10 20v-5h4v5',
  book: 'M5 4h11a3 3 0 0 1 3 3v13H8a3 3 0 0 1-3-3z M5 17a3 3 0 0 1 3-3h11 M9 8h6',
  check: 'M9 11l3 3 8-8 M20 12v7a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h9',
  bulb: 'M9 18h6 M10 21h4 M12 3a6 6 0 0 0-4 10.5c.7.7 1 1.5 1 2.5h6c0-1 .3-1.8 1-2.5A6 6 0 0 0 12 3z',
  coins: 'M12 7c4.4 0 8-1.3 8-3s-3.6-3-8-3-8 1.3-8 3 3.6 3 8 3z M4 4v6c0 1.7 3.6 3 8 3s8-1.3 8-3V4 M4 10v6c0 1.7 3.6 3 8 3s8-1.3 8-3v-6',
  arrow: 'M9 6l6 6-6 6',
  box: 'M3 7l9-4 9 4-9 4z M3 7v10l9 4 9-4V7 M12 11v10',
  save: 'M12 3v12 M7 10l5 5 5-5 M5 21h14',
};
const icon = name => '<svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="' + paths[name] + '"/></svg>';
const backTo = (href, label) => '<a class="back-link" href="' + href + '">‹ ' + t(label) + '</a>';

// Home page entry card.
export const homeCard = () => '<a class="biz-home-card" href="#business"><span class="biz-home-icon">' + icon('store') + '</span><span><small>' + t('For business owners') + '</small>' +
  '<strong>' + t('Business Hub') + '</strong><small>' + t('Record sales and costs, check your books and get business tips.') + '</small></span>' + icon('arrow') + '</a>';

export function page(sub) {
  const data = read();
  if (!data.intro) return intro();
  if (sub === 'setup' || !data.profile) return setup(data);
  if (sub === 'book') return book(data);
  if (sub === 'checkup') return checkup(data);
  if (sub === 'tips') return tipsPage();
  if (sub === 'stock') return stockPage(data);
  month = today().slice(0, 7); // the hub always opens on this month
  return hub(data);
}

function intro() {
  return backTo('#home', 'Home') + '<section class="biz-intro"><span class="biz-intro-icon">' + icon('store') + '</span><h1>' + t('Business Hub') + '</h1>' +
    '<p class="biz-lead">' + t('Business Hub is for traders and small business owners.') + '</p><p>' +
    t('Write down what you sell and spend each day. The app adds it up, shows your profit, checks your books like a simple audit and gives tips that fit your numbers.') + '</p>' +
    '<ol class="biz-steps">' + ['Tell us about your business', 'Record sales and costs', 'Get your check-up and tips'].map((s, i) => '<li><span>' + (i + 1) + '</span>' + t(s) + '</li>').join('') + '</ol>' +
    '<ul class="biz-promises"><li>' + t('Your records stay on this phone. Midnimo does not see them.') + '</li><li>' + t('This is a self-check, not an official audit or a financing decision.') + '</li></ul>' +
    '<button class="primary" type="button" data-biz-start>' + t('Get started') + '</button></section>';
}

function setup(data) {
  const p = data.profile || {}, opt = (list, value) => list.map(v => '<option value="' + esc(v) + '"' + (v === value ? ' selected' : '') + '>' + t(v) + '</option>').join('');
  return backTo(data.profile ? '#business' : '#home', data.profile ? 'Business Hub' : 'Home') +
    '<header class="page-intro"><h1>' + t('Your business') + '</h1><p>' + t('Your records stay on this phone. Midnimo does not see them.') + '</p></header>' +
    '<form id="biz-setup" class="panel tool-form" autocomplete="off">' +
    '<label>' + t('Business name') + '<input name="name" maxlength="60" required value="' + esc(p.name || '') + '"></label>' +
    '<label>' + t('Type of business') + '<select name="type">' + opt(types, p.type) + '</select></label>' +
    '<label>' + t('How long has it been running?') + '<select name="age">' + opt(ages, p.age || 'Under 1 year') + '</select></label>' +
    '<label>' + t('What do you sell? (optional)') + '<input name="goods" maxlength="80" value="' + esc(p.goods || '') + '"></label>' +
    '<button class="primary">' + t('Save') + '</button><p class="form-status" role="status"></p></form>';
}

function stat(label, cents, cls = '') { return '<div class="biz-stat ' + cls + '"><small>' + t(label) + '</small><strong>' + money(cents) + '</strong></div>'; }

function hub(data) {
  const s = summarize(data.entries, today().slice(0, 7)), debt = owed(data.entries).reduce((a, r) => a + r.amount, 0);
  const low = (data.stock || []).filter(i => i.qty <= i.min).length;
  const tile = (href, glyph, title, copy) => '<a href="' + href + '"><span>' + icon(glyph) + '</span><strong>' + t(title) + '</strong><small>' + t(copy) + '</small></a>';
  return backTo('#home', 'Home') +
    '<section class="biz-head"><div><small>' + t('Business Hub') + ' · ' + t(data.profile.type) + '</small><h1>' + esc(data.profile.name) + '</h1></div>' +
    '<a href="#business/setup" class="text-btn">' + t('Edit business') + '</a></section>' +
    '<section class="panel biz-month"><h2>' + t('This month') + ' · ' + esc(monthName(today().slice(0, 7))) + '</h2><div class="biz-stats">' +
      stat('Sales', s.sales) + stat('Costs', s.costs) + stat(s.profit < 0 ? 'Loss' : 'Profit', Math.abs(s.profit), s.profit < 0 ? 'neg' : 'pos') + stat('Customers owe you', debt) +
    '</div></section>' +
    '<div class="biz-tiles">' + tile('#business/book', 'book', 'Daily book', 'Add sales, costs and credit.') + tile('#business/checkup', 'check', 'Books check-up', 'A simple audit of your month.') +
      tile('#business/stock', 'box', 'Stock count', 'What you have, its value and what is running low.') + tile('#business/tips', 'bulb', 'Business tips', 'Ideas to run the business well.') + '</div>' +
    (low ? '<a class="biz-alert" href="#business/stock"><strong>' + low + '</strong> ' + t('items running low') + '</a>' : '') +
    '<a class="biz-wide-link" href="#service/business-financing">' + icon('coins') + '<span><strong>' + t('Business financing') + '</strong><small>' + t('Talk to a branch about financing.') + '</small></span></a>' +
    '<a class="biz-wide-link" href="#backup">' + icon('save') + '<span><strong>' + t('Back up your records') + '</strong><small>' + t('Records live only on this phone. Save a backup file now and then.') + '</small></span></a>' +
    '<p class="tool-note">' + t('This is a self-check, not an official audit or a financing decision.') + '</p>';
}

function monthPicker() {
  return '<label class="biz-month-pick">' + t('Month') + '<input type="month" name="biz-month" value="' + month + '" max="' + today().slice(0, 7) + '"></label>';
}

function book(data) {
  const list = data.entries.filter(e => e.date.startsWith(month)).sort((a, b) => b.date.localeCompare(a.date) || b.id.localeCompare(a.id));
  const debts = owed(data.entries), label = Object.fromEntries(kinds);
  return backTo('#business', 'Business Hub') + '<header class="page-intro"><h1>' + t('Daily book') + '</h1></header>' +
    '<form id="biz-entry" class="panel tool-form" autocomplete="off"><h2>' + t('Add a record') + '</h2>' +
    '<fieldset class="biz-kinds"><legend class="visually-hidden">' + t('Add a record') + '</legend>' +
      kinds.map(([v, l], i) => '<label><input type="radio" name="kind" value="' + v + '"' + (i ? '' : ' checked') + '><span>' + t(l) + '</span></label>').join('') + '</fieldset>' +
    '<div class="biz-row"><label>' + t('Amount (USD)') + '<input name="amount" type="number" inputmode="decimal" min="0.01" step="any" required></label>' +
    '<label>' + t('Date') + '<input name="date" type="date" required value="' + today() + '" max="' + today() + '"></label></div>' +
    '<label data-biz-for="credit repaid" hidden>' + t('Customer name') + '<input name="customer" maxlength="50" list="biz-customers"><small>' + t('Needed for credit and payments.') + '</small></label>' +
    '<datalist id="biz-customers">' + debts.map(r => '<option value="' + esc(r.name) + '">').join('') + '</datalist>' +
    '<label data-biz-for="expense" hidden>' + t('Kind of expense') + '<select name="category">' + expenseKinds.map(v => '<option value="' + esc(v) + '">' + t(v) + '</option>').join('') + '</select></label>' +
    '<label>' + t('Note (optional)') + '<input name="note" maxlength="80"></label>' +
    '<button class="primary">' + t('Add record') + '</button><p class="form-status" role="status"></p></form>' +
    '<section class="panel biz-owed"><h2>' + t('Who owes you') + '</h2>' +
      (debts.length ? '<ul>' + debts.map(r => '<li><span><bdi>' + esc(r.name) + '</bdi></span><strong>' + money(r.amount) + '</strong>' +
        '<button type="button" class="text-btn" data-biz-repay="' + esc(r.name) + '">' + t('Record payment') + '</button></li>').join('') + '</ul>' : '<p>' + t('Nobody owes you money.') + '</p>') +
      '<p class="tool-note">' + t('Write debts down with the customer’s name and date. The Qur’an asks believers to write down debts (Al-Baqarah 2:282).') + '</p></section>' +
    '<section class="biz-records"><div class="home-head"><h2>' + t('Records') + '</h2>' + monthPicker() + '</div>' +
      '<p class="biz-export"><button type="button" class="secondary" data-biz-csv>' + t('Export records (CSV)') + '</button><small>' + t('Opens in Excel or Google Sheets.') + '</small></p>' +
      (list.length ? '<ul>' + list.map(e => '<li class="biz-' + e.kind + '"><div><strong>' + t(label[e.kind]) + (e.kind === 'expense' ? ' · ' + t(e.category || 'Other') : '') + '</strong>' +
        '<small><bdi dir="ltr">' + esc(e.date) + '</bdi>' + (e.customer ? ' · <bdi>' + esc(e.customer) + '</bdi>' : '') + (e.note ? ' · ' + esc(e.note) : '') + '</small></div>' +
        '<span class="biz-amt">' + (e.kind === 'sale' || e.kind === 'credit' || e.kind === 'repaid' ? '+' : '−') + money(e.amount) + '</span>' +
        '<button type="button" class="text-btn" data-biz-delete="' + esc(e.id) + '" aria-label="' + t('Delete') + '">×</button></li>').join('') + '</ul>'
        : '<p>' + t('No records for this month yet.') + '</p>') + '</section>';
}

function findings(s, prev, debt) {
  const out = [];
  if (!s.count) return out;
  if (s.days < 8) out.push(['warn', 'Records on few days', 'Records were added on only a few days. Daily records give a truer picture; a minute at closing time is enough.']);
  if (s.profit < 0) out.push(['bad', 'Costs were higher than sales', 'Check if stock bought this month will be sold next month. If not, look at prices and the biggest costs first.']);
  if (prev.sales && s.sales < prev.sales) out.push(['warn', 'Sales fell from last month', 'Ask regular customers what changed, and check whether the goods they want are in stock.']);
  if (debt > 0) out.push(['warn', 'Money is waiting with customers', 'Agree a payment date with each customer and record payments as they come in.']);
  if (!out.length) out.push(['good', 'Your books look steady', 'Keep recording every day and run this check-up at the end of each month.']);
  return out;
}
const practiceTips = {separate: 'Pay yourself a fixed amount', count: 'Buy more of what sells fast', credit: 'Set a limit for credit', receipts: 'Write every sale and cost the same day', save: 'Keep a cash reserve', best: 'Buy more of what sells fast'};

function checkup(data) {
  const s = summarize(data.entries, month), prev = summarize(data.entries, shiftMonth(month, -1)), debt = owed(data.entries).reduce((a, r) => a + r.amount, 0);
  const row = (label, value) => '<div class="zakat-row"><span>' + t(label) + '</span><span>' + value + '</span></div>';
  const months = Array.from({length: 6}, (_, i) => shiftMonth(month, i - 5)).map(m => [m, summarize(data.entries, m)]);
  const top = Math.max(1, ...months.flatMap(([, v]) => [v.sales, v.costs]));
  const done = practices.filter(([id]) => data.practices[id]).length;
  const tipsFor = [...new Set(practices.filter(([id]) => !data.practices[id]).map(([id]) => practiceTips[id]))];
  return backTo('#business', 'Business Hub') + '<header class="page-intro"><h1>' + t('Books check-up') + '</h1><p>' + t('This is a self-check, not an official audit or a financing decision.') + '</p></header>' +
    '<div class="biz-toolbar">' + monthPicker() + '<button type="button" class="secondary" data-biz-share>' + t('Share summary') + '</button></div>' +
    '<section class="panel"><h2>' + t('Your numbers') + ' · ' + esc(monthName(month)) + '</h2>' +
    (s.count ? row('Sales', money(s.sales)) + row('Costs', money(s.costs)) + '<div class="zakat-row strong"><span>' + t(s.profit < 0 ? 'Loss' : 'Profit') + '</span><span>' + money(Math.abs(s.profit)) + '</span></div>' +
      row('Profit margin', s.sales ? '<bdi dir="ltr">' + Math.round(s.profit / s.sales * 100) + '%</bdi>' : '—') + row('Cash in', money(s.cashIn)) + row('Cash out', money(s.cashOut)) +
      row('Days with records', '<bdi dir="ltr">' + s.days + '</bdi>') + (s.biggest ? row('Biggest cost', t(s.biggest[0]) + ' · ' + money(s.biggest[1])) : '') + row('Customers owe you', money(debt)) +
      '<p class="biz-compare">' + t('Compared with last month') + ': ' + (prev.count ? t(s.sales >= prev.sales ? 'Sales went up' : 'Sales went down') + ' <bdi dir="ltr">' + (prev.sales ? Math.round((s.sales - prev.sales) / prev.sales * 100) + '%' : '') + '</bdi>' : t('No records last month to compare.')) + '</p>'
      : '<p>' + t('Add records for this month to see your numbers.') + '</p>') +
    '<p class="tool-note">' + t('Profit here is sales minus stock bought and expenses in the month. It is an estimate from what you entered.') + '</p></section>' +
    '<section class="panel"><h2>' + t('Last 6 months') + '</h2><div class="biz-chart" role="img" aria-label="' + t('Last 6 months') + '">' +
      months.map(([m, v]) => '<div><span class="bars"><i class="in" style="height:' + Math.round(v.sales / top * 100) + '%"></i><i class="out" style="height:' + Math.round(v.costs / top * 100) + '%"></i></span><small>' +
        esc(new Intl.DateTimeFormat(language, {month: 'short', timeZone: 'UTC'}).format(new Date(m + '-01T00:00:00Z'))) + '</small></div>').join('') +
    '</div><p class="biz-legend"><span class="in"></span>' + t('Sales') + ' <span class="out"></span>' + t('Costs') + '</p></section>' +
    (s.count ? '<section class="biz-findings"><h2>' + t('What we found') + '</h2>' + findings(s, prev, debt).map(([lvl, title, copy]) => '<article class="' + lvl + '"><h3>' + t(title) + '</h3><p>' + t(copy) + '</p></article>').join('') + '</section>' : '') +
    '<form id="biz-practices" class="panel tool-form"><h2>' + t('Good practices') + '</h2><p class="biz-score"><strong>' + done + '</strong> ' + t('of 6 practices in place') + '</p><p>' + t('Answer honestly. Only you see this.') + '</p>' +
      practices.map(([id, text]) => '<label class="inline biz-check"><input type="checkbox" name="' + id + '"' + (data.practices[id] ? ' checked' : '') + '> ' + t(text) + '</label>').join('') +
      '<button class="secondary">' + t('Update check-up') + '</button></form>' +
    (tipsFor.length ? '<section class="biz-findings"><h2>' + t('Tips for you') + '</h2>' + tipsFor.map(title => { const tip = tips.flatMap(g => g[1]).find(x => x[0] === title); return '<article><h3>' + t(tip[0]) + '</h3><p>' + t(tip[1]) + '</p></article>'; }).join('') + '</section>' : '') +
    '<button type="button" class="text-btn biz-reset" data-biz-reset>' + t('Delete all business records') + '</button>';
}

function stockPage(data) {
  const items = data.stock || [];
  const atCost = items.reduce((a, i) => a + i.qty * i.cost, 0), atPrice = items.reduce((a, i) => a + i.qty * i.price, 0);
  return backTo('#business', 'Business Hub') + '<header class="page-intro"><h1>' + t('Stock count') + '</h1><p>' + t('What you have, its value and what is running low.') + '</p></header>' +
    (items.length ? '<section class="panel biz-stats">' + stat('Stock value at cost', atCost) + stat('Stock value at selling price', atPrice) + '</section>' : '') +
    '<section class="biz-stock">' + (items.length ? items.map(i => {
      const margin = i.price ? Math.round((i.price - i.cost) / i.price * 100) : 0, low = i.qty <= i.min;
      return '<article class="panel' + (low ? ' low' : '') + '"><div class="biz-stock-head"><h3>' + esc(i.name) + '</h3>' + (low ? '<span class="biz-badge">' + t('Running low') + '</span>' : '') + '</div>' +
        '<p><bdi dir="ltr">' + i.qty + ' × ' + currency(i.cost) + ' → ' + currency(i.price) + '</bdi> · ' + t('Margin') + ' <bdi dir="ltr">' + margin + '%</bdi></p>' +
        '<form class="biz-stock-qty" data-item="' + esc(i.id) + '"><label>' + t('New count') + '<input name="qty" type="number" inputmode="numeric" min="0" step="1" value="' + i.qty + '" required></label>' +
        '<button class="secondary">' + t('Update') + '</button><button type="button" class="text-btn" data-biz-stock-delete="' + esc(i.id) + '">' + t('Remove item') + '</button></form></article>';
    }).join('') : '<p>' + t('No items yet. Count what is on your shelves and add it here.') + '</p>') + '</section>' +
    '<form id="biz-stock-add" class="panel tool-form" autocomplete="off"><h2>' + t('Add an item') + '</h2>' +
    '<label>' + t('Item name') + '<input name="name" maxlength="50" required></label>' +
    '<div class="biz-row"><label>' + t('Quantity') + '<input name="qty" type="number" inputmode="numeric" min="0" step="1" required></label>' +
    '<label>' + t('Warn me when it falls to') + '<input name="min" type="number" inputmode="numeric" min="0" step="1" value="0"></label></div>' +
    '<div class="biz-row"><label>' + t('Cost per unit (USD)') + '<input name="cost" type="number" inputmode="decimal" min="0" step="any" required></label>' +
    '<label>' + t('Selling price per unit (USD)') + '<input name="price" type="number" inputmode="decimal" min="0" step="any" required></label></div>' +
    '<button class="primary">' + t('Add item') + '</button><p class="form-status" role="status"></p></form>' +
    '<p class="tool-note">' + t('Margin = (selling price − cost) ÷ selling price. Count your shelves at least once a month and update the numbers.') + '</p>';
}

// Figures the zakat calculator can take from the Business Hub: stock at selling price and money owed.
export function zakatFigures() {
  const data = read();
  return {goods: (data.stock || []).reduce((a, i) => a + i.qty * i.price, 0), owed: owed(data.entries).reduce((a, r) => a + r.amount, 0), has: !!(data.profile)};
}

function csv() {
  const rows = [['date', 'kind', 'amount_usd', 'customer', 'expense_kind', 'note']].concat(
    read().entries.slice().sort((a, b) => a.date.localeCompare(b.date)).map(e => [e.date, e.kind, (e.amount / 100).toFixed(2), e.customer, e.category, e.note]));
  return rows.map(r => r.map(v => { const x = String(v ?? ''); return /[",\n]|^[=+\-@]/.test(x) ? '"' + x.replace(/^([=+\-@])/, "'$1").replace(/"/g, '""') + '"' : x; }).join(',')).join('\r\n');
}

const tips = [
  ['Records', [['Write every sale and cost the same day', 'Small amounts add up. A record made later is often forgotten or wrong.'], ['Pay yourself a fixed amount', 'Taking money from the till when needed hides the real profit. Take a set amount and record it.']]],
  ['Stock and cash', [['Buy more of what sells fast', 'Goods that sit for months hold your cash. Count stock monthly and note what moves.'], ['Keep a cash reserve', 'A small reserve helps you restock or cover a slow week without stress.']]],
  ['Customers and credit', [['Set a limit for credit', 'Decide in advance how much credit each customer can have, and agree when they will pay.']]],
  ['Honest trade', [['Give full weight and measure', 'The Qur’an warns those who give short measure (Al-Mutaffifin 83:1–3). Fair dealing also keeps customers coming back.'], ['Show faults in goods', 'Tell buyers about any defect before the sale, so both sides agree with full knowledge.']]],
  ['Growing', [['Grow from your records', 'Clear records of sales and costs help you, and a financing provider, understand the business when you plan to grow.']]],
];
function tipsPage() {
  return backTo('#business', 'Business Hub') + '<header class="page-intro"><h1>' + t('Business tips') + '</h1><p>' + t('General tips, not personal advice.') + '</p></header>' +
    tips.map(([group, list]) => '<section class="biz-findings"><h2>' + t(group) + '</h2>' + list.map(([title, copy]) => '<article><h3>' + t(title) + '</h3><p>' + t(copy) + '</p></article>').join('') + '</section>').join('') +
    '<p class="tool-note">' + t('Records you keep here are not sent to Midnimo. If you apply, branch staff will ask what they need.') + '</p>' +
    '<a class="primary" href="#service/business-financing">' + t('Business financing') + '</a>';
}

// Shows the customer field for credit and payments, and the expense kind for expenses.
export function syncEntryForm(form) {
  if (!form) return;
  const kind = form.elements.kind.value;
  for (const el of form.querySelectorAll('[data-biz-for]')) el.hidden = !el.dataset.bizFor.split(' ').includes(kind);
  form.elements.customer.required = kind === 'credit' || kind === 'repaid';
}

// Returns true (re-render), 'kept' (handled, no re-render) or false (not ours).
export function handleSubmit(form) {
  const status = msg => { const el = form.querySelector('.form-status'); if (el) el.textContent = tr0(msg); };
  if (form.id === 'biz-setup') {
    const f = Object.fromEntries(new FormData(form)), name = String(f.name || '').trim();
    if (!name) { status('Enter the business name.'); return 'kept'; }
    const data = read();
    data.profile = {name, type: types.includes(f.type) ? f.type : 'Other', age: ages.includes(f.age) ? f.age : ages[1], goods: String(f.goods || '').trim().slice(0, 80)};
    write(data); location.hash = '#business'; return 'kept';
  }
  if (form.id === 'biz-entry') {
    const f = Object.fromEntries(new FormData(form)), amount = Math.round(Number(f.amount) * 100), kind = kinds.some(([k]) => k === f.kind) ? f.kind : 'sale';
    const customer = String(f.customer || '').trim().slice(0, 50);
    if (!(amount > 0)) { status('Enter an amount above zero.'); return 'kept'; }
    if ((kind === 'credit' || kind === 'repaid') && !customer) { status('Enter the customer’s name.'); return 'kept'; }
    const date = /^\d{4}-\d{2}-\d{2}$/.test(f.date) && f.date <= today() ? f.date : today();
    const data = read();
    data.entries.unshift({id: Date.now().toString(36) + Math.random().toString(36).slice(2, 5), date, kind, amount,
      customer: kind === 'credit' || kind === 'repaid' ? customer : '', category: kind === 'expense' && expenseKinds.includes(f.category) ? f.category : '', note: String(f.note || '').trim().slice(0, 80)});
    write(data); month = date.slice(0, 7);
    return true;
  }
  if (form.id === 'biz-stock-add') {
    const f = Object.fromEntries(new FormData(form)), name = String(f.name || '').trim().slice(0, 50);
    const qty = Math.floor(Number(f.qty)), min = Math.max(0, Math.floor(Number(f.min) || 0)), cost = Math.round(Number(f.cost) * 100), price = Math.round(Number(f.price) * 100);
    if (!name || !(qty >= 0) || !(cost >= 0) || !(price >= 0) || f.qty === '' || f.cost === '' || f.price === '') { status('Enter a name, a quantity and prices.'); return 'kept'; }
    const data = read();
    data.stock = [{id: Date.now().toString(36), name, qty, min, cost, price}, ...(data.stock || [])].slice(0, 300);
    write(data); return true;
  }
  if (form.classList.contains('biz-stock-qty')) {
    const qty = Math.floor(Number(form.elements.qty.value));
    if (!(qty >= 0)) return 'kept';
    const data = read();
    data.stock = (data.stock || []).map(i => i.id === form.dataset.item ? {...i, qty} : i);
    write(data); return true;
  }
  if (form.id === 'biz-practices') {
    const data = read();
    data.practices = Object.fromEntries(practices.map(([id]) => [id, !!form.elements[id].checked]));
    write(data); return true;
  }
  return false;
}

export function handleClick(target) {
  if (target.closest('[data-biz-start]')) { const data = read(); data.intro = true; write(data); location.hash = '#business/setup'; return 'kept'; }
  const del = target.closest('[data-biz-delete]');
  if (del) { const data = read(); data.entries = data.entries.filter(e => e.id !== del.dataset.bizDelete); write(data); return true; }
  const repay = target.closest('[data-biz-repay]');
  if (repay) {
    const form = document.querySelector('#biz-entry');
    if (!form) return 'kept';
    form.elements.kind.value = 'repaid'; syncEntryForm(form);
    form.elements.customer.value = repay.dataset.bizRepay;
    const due = owed(read().entries).find(r => r.name === repay.dataset.bizRepay);
    if (due) form.elements.amount.value = due.amount / 100;
    form.scrollIntoView({behavior: 'smooth', block: 'start'}); form.elements.amount.focus({preventScroll: true});
    return 'kept';
  }
  if (target.closest('[data-biz-share]')) { share(); return 'kept'; }
  const drop = target.closest('[data-biz-stock-delete]');
  if (drop) { const data = read(); data.stock = (data.stock || []).filter(i => i.id !== drop.dataset.bizStockDelete); write(data); return true; }
  if (target.closest('[data-biz-csv]')) { saveFile('midnimo-business-' + today() + '.csv', '\ufeff' + csv(), 'text/csv'); return 'kept'; }
  if (target.closest('[data-biz-reset]')) {
    if (confirm(tr0('Delete all business records on this phone?'))) { localStorage.removeItem(key); location.hash = '#business'; }
    return 'kept';
  }
  return false;
}

export function handleChange(target) {
  if (target.name === 'biz-month' && /^\d{4}-\d{2}$/.test(target.value)) { month = target.value; return true; }
  if (target.name === 'kind' && target.form?.id === 'biz-entry') { syncEntryForm(target.form); return 'kept'; }
  return false;
}

async function share() {
  const data = read(), s = summarize(data.entries, month), debt = owed(data.entries).reduce((a, r) => a + r.amount, 0);
  const text = [data.profile?.name + ' · ' + monthName(month), tr0('Sales') + ': ' + currency(s.sales), tr0('Costs') + ': ' + currency(s.costs),
    tr0(s.profit < 0 ? 'Loss' : 'Profit') + ': ' + currency(Math.abs(s.profit)), tr0('Customers owe you') + ': ' + currency(debt),
    '— ' + tr0('This is a self-check, not an official audit or a financing decision.')].join('\n');
  try { if (navigator.share) { await navigator.share({title: tr0('Books check-up'), text}); return; } } catch (e) { if (e?.name === 'AbortError') return; }
  try { await navigator.clipboard.writeText(text); alert(tr0('Summary copied.')); } catch { prompt(tr0('Share summary'), text); }
}
