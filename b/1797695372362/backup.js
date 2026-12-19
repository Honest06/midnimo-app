// Version 18: #backup saves the records people keep on this phone (Business Hub, savings goals,
// zakat date) to a file and restores them from one. Nothing is uploaded; the file goes wherever
// the person chooses to save or share it.
import {language} from './i18n.js';
import {esc} from './labels.js';

const words = {
  'Your records on this phone': ['Diiwaannadaada telefoonkan', 'سجلاتك على هذا الهاتف'],
  'Business Hub records, savings goals and your zakat date are kept only on this phone. If the phone is lost or the app is removed, they are gone. Save a backup file and keep it somewhere safe.':
    ['Diiwaannada Xarunta Ganacsadaha, hadafyada kaydka iyo taariikhda sakadaada waxay ku jiraan telefoonkan oo keliya. Haddii telefoonku lumo ama app-ka la tirtiro, way baaba’aan. Kaydi fayl nuqul ah oo meel ammaan ah dhig.',
     'سجلات مركز التاجر وأهداف الادخار وتاريخ زكاتك محفوظة على هذا الهاتف فقط. إذا ضاع الهاتف أو حُذف التطبيق فستضيع. احفظ ملفًا احتياطيًا في مكان آمن.'],
  'Save backup file': ['Kaydi faylka nuqulka', 'احفظ الملف الاحتياطي'],
  'Restore from a file': ['Ka soo celi fayl', 'استعد من ملف'],
  'Choose backup file': ['Dooro faylka nuqulka', 'اختر الملف الاحتياطي'],
  'Restoring replaces the records now on this phone.': ['Soo celintu waxay beddeshaa diiwaannada hadda telefoonkan ku jira.', 'الاستعادة تستبدل السجلات الموجودة الآن على هذا الهاتف.'],
  'Replace the records on this phone with the ones in this file?': ['Ma ku beddeshaa diiwaannada telefoonkan kuwa faylkan ku jira?', 'هل تستبدل سجلات هذا الهاتف بما في هذا الملف؟'],
  'Records restored.': ['Diiwaannada waa la soo celiyay.', 'تمت استعادة السجلات.'],
  'This is not a Midnimo backup file.': ['Kani ma aha fayl nuqul ah oo Midnimo.', 'هذا ليس ملفًا احتياطيًا من Midnimo.'],
  'Backup saved.': ['Nuqulka waa la kaydiyay.', 'تم حفظ النسخة الاحتياطية.'],
  'Copy this text and keep it safe:': ['Koobiyee qoraalkan oo meel ammaan ah dhig:', 'انسخ هذا النص واحفظه في مكان آمن:'],
  'Records in this backup': ['Diiwaannada nuqulkan ku jira', 'السجلات في هذه النسخة'],
  'Business records': ['Diiwaannada ganacsiga', 'قيود النشاط'],
  'Stock items': ['Alaabta', 'أصناف البضاعة'],
  'Savings goals': ['Hadafyada kaydka', 'أهداف الادخار'],
  'The file is not encrypted. Anyone who opens it can read your records.': ['Faylku ma qarsoona. Qof kasta oo fura wuu akhrin karaa diiwaannadaada.', 'الملف غير مشفّر. يستطيع من يفتحه قراءة سجلاتك.'],
  'Profile': ['Profile', 'الملف الشخصي'],
};
const tr0 = text => language === 'en' || !words[text] ? text : words[text][language === 'ar' ? 1 : 0];
const t = text => esc(tr0(text));
export const t0 = t;

const KEYS = ['mmic:business', 'mmic:goals', 'mmic:zakat-date'];
const parse = (k, fallback) => { try { return JSON.parse(localStorage.getItem(k)) ?? fallback; } catch { return fallback; } };

// Saves text as a file: the share sheet where the phone has one, else a download, else a copy prompt.
export async function saveFile(name, text, type) {
  try {
    const file = new File([text], name, {type});
    if (navigator.canShare?.({files: [file]})) { await navigator.share({files: [file], title: name}); return true; }
  } catch (e) { if (e?.name === 'AbortError') return false; }
  try {
    const url = URL.createObjectURL(new Blob([text], {type}));
    const a = Object.assign(document.createElement('a'), {href: url, download: name});
    document.body.append(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 30000);
    return true;
  } catch { prompt(tr0('Copy this text and keep it safe:'), text); return true; }
}

export function backupPage() {
  const biz = parse('mmic:business', {}), goals = parse('mmic:goals', []);
  const row = (label, n) => '<div class="zakat-row"><span>' + t(label) + '</span><span><bdi dir="ltr">' + n + '</bdi></span></div>';
  return '<a class="back-link" href="#profile">‹ ' + t('Profile') + '</a><header class="page-intro"><h1>' + t('Your records on this phone') + '</h1>' +
    '<p>' + t('Business Hub records, savings goals and your zakat date are kept only on this phone. If the phone is lost or the app is removed, they are gone. Save a backup file and keep it somewhere safe.') + '</p></header>' +
    '<section class="panel"><h2>' + t('Records in this backup') + '</h2>' + row('Business records', (biz.entries || []).length) + row('Stock items', (biz.stock || []).length) + row('Savings goals', Array.isArray(goals) ? goals.length : 0) +
    '<button type="button" class="primary" data-backup-save>' + t('Save backup file') + '</button><p class="tool-note">' + t('The file is not encrypted. Anyone who opens it can read your records.') + '</p></section>' +
    '<section class="panel tool-form"><h2>' + t('Restore from a file') + '</h2><p>' + t('Restoring replaces the records now on this phone.') + '</p>' +
    '<label class="secondary backup-file">' + t('Choose backup file') + '<input type="file" accept="application/json,.json" data-backup-restore class="visually-hidden"></label>' +
    '<p class="form-status" id="backup-status" role="status"></p></section>';
}

export function handleClick(target) {
  if (!target.closest('[data-backup-save]')) return false;
  const data = Object.fromEntries(KEYS.filter(k => localStorage.getItem(k) !== null).map(k => [k, localStorage.getItem(k)]));
  const day = new Intl.DateTimeFormat('en-CA', {timeZone: 'Africa/Mogadishu'}).format(new Date());
  saveFile('midnimo-backup-' + day + '.json', JSON.stringify({app: 'midnimo-records', format: 1, created: new Date().toISOString(), data}, null, 1), 'application/json')
    .then(done => { const s = document.querySelector('#backup-status'); if (done && s) s.textContent = tr0('Backup saved.'); });
  return true;
}

// Restores from the chosen file. Only the known keys are written, and only as valid JSON text.
export async function handleChange(target) {
  if (!target.matches?.('[data-backup-restore]') || !target.files?.[0]) return false;
  const status = document.querySelector('#backup-status');
  try {
    const file = JSON.parse(await target.files[0].text());
    if (file?.app !== 'midnimo-records' || typeof file.data !== 'object') throw Error('format');
    const valid = (k, v) => typeof v === 'string' && (k === 'mmic:zakat-date' ? /^\d{4}-\d{2}-\d{2}$/.test(v) : (JSON.parse(v), true));
    const entries = Object.entries(file.data).filter(([k, v]) => KEYS.includes(k) && valid(k, v));
    if (!entries.length) throw Error('empty');
    if (!confirm(tr0('Replace the records on this phone with the ones in this file?'))) { target.value = ''; return true; }
    for (const k of KEYS) localStorage.removeItem(k);
    for (const [k, v] of entries) localStorage.setItem(k, v);
    location.hash = '#backup';
    dispatchEvent(new HashChangeEvent('hashchange'));
    setTimeout(() => { const s = document.querySelector('#backup-status'); if (s) s.textContent = tr0('Records restored.'); }, 50);
  } catch { if (status) status.textContent = tr0('This is not a Midnimo backup file.'); }
  target.value = '';
  return true;
}
