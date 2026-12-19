// Version 20: routes and events for the financing screens (see financing.js for the markup).
//   #apply                       choose a service
//   #apply/<service>[/<product>] eligibility and checklist, then "Start" (sign-in first)
//   #application/<id>[/<step>]   draft wizard, or the tracker once submitted
//   #my-requests  #my-financing  #financing/<id>  #receipt/<payment>  #complaints  #branches
import {services} from './company.js';
import {localizedService} from './i18n.js';
import {esc} from './labels.js';
import * as F from './financing.js';

export const financingRoutes = ['apply', 'application', 'my-requests', 'my-financing', 'financing', 'receipt', 'complaints', 'branches'];

export function mountFinancing({view, auth, api, render, loginForm, branchList, readList}) {
  const call = F.makeCall(api, auth);
  let terms = null;
  const loadTerms = async () => terms || (terms = await call('terms'));
  // Last good copy of personal lists, shown with a notice when the network is down.
  const cached = async (path) => {
    const k = 'mmic:cache:' + (auth.get()?.account?.id || '') + ':' + path;
    try { const v = await call(path); sessionStorage.setItem(k, JSON.stringify(v)); return v; }
    catch (e) { const v = sessionStorage.getItem(k); if (e.network && v) { stale = true; return JSON.parse(v); } throw e; }
  };
  let stale = false;
  const staleNote = () => stale ? '<p class="fin-offline" role="status">' + esc(F.L('Ma lihid shabakad. Waxaad arkaysaa xogtii ugu dambeysay ee la keenay.')) + '</p>' : '';
  const signedIn = () => !!auth.get();
  const parts = () => location.hash.slice(1).split('/');

  async function page(active) {
    stale = false;
    const [, a, b] = parts();
    if (active === 'branches') return '<a class="back-link" href="#help">‹ ' + esc(F.L('Caawimo')) + '</a><header class="page-intro"><h1>' + esc(F.L('Laanta')) + '</h1></header>' + branchList('', false);
    if (active === 'apply') {
      const list = await loadTerms();
      if (!a) return '<header class="page-intro"><h1>' + esc(F.L('Codso maalgelin')) + '</h1></header><div class="fin-list">' + services.map(s => {
        const t = list.find(x => x.service === s.id);
        return '<a class="panel fin-card" href="#apply/' + s.id + '"><div class="fin-card-head"><strong>' + esc(localizedService(s).title) + '</strong>' + (t?.online ? '' : '<span class="fin-chip sample">' + esc(F.L('La xiriir laanta ama wac si aad u codsato.')) + '</span>') + '</div><small>' + esc(localizedService(s).serves) + '</small></a>';
      }).join('') + '</div>';
      let product = null;
      if (b) { const items = await call('products?summary=1'); product = items.find(p => p.id === b) || null; }
      return F.applyIntro(a, product, list) || '<p>' + esc(F.L('Eeg adeegyada')) + '</p>';
    }
    if (!signedIn()) return F.signInPrompt(active === 'my-financing' || active === 'financing' || active === 'receipt' ? 'Maalgelintayda' : active === 'complaints' ? 'Cabashooyinkayga' : 'Codsiyadayda');
    if (active === 'my-requests') return F.requestsPage(await cached('applications'), readList('mmic:finance-receipts')) + staleNote();
    if (active === 'application') {
      const app = await call('applications/' + a);
      if (app.status === 'draft') { const profile = (() => { try { return JSON.parse(localStorage.getItem('mmic:customer-profile') || '{}'); } catch { return {}; } })(); return F.wizard(app, Number(b) || 1, profile); }
      return F.trackerPage(app);
    }
    if (active === 'my-financing') return F.financingPage(await cached('financing')) + staleNote();
    if (active === 'financing') return F.agreementPage(await cached('financing/' + a)) + staleNote();
    if (active === 'receipt') return F.receiptPage(await cached('receipts/' + a)) + staleNote();
    if (active === 'complaints') {
      const [list, apps, ags] = await Promise.all([cached('complaints'), cached('applications'), cached('financing')]);
      return F.complaintsPage(list, apps, ags) + staleNote();
    }
    return null;
  }

  async function start(service, product) {
    // One key per service and product, kept until the draft exists, so repeated taps open the same draft.
    const k = 'mmic:apply-key:' + service + ':' + (product || '');
    const key = sessionStorage.getItem(k) || F.newKey(); sessionStorage.setItem(k, key);
    let fields = {};
    if (product) { try { const p = (await call('products?summary=1')).find(x => x.id === product); if (p) fields = {asset: p.name, supplier: p.vendor + ', ' + p.town, estimate: p.cents}; } catch {} }
    const app = await call('applications', {method: 'POST', data: {key, service, product: product || undefined, fields}});
    sessionStorage.removeItem(k);
    location.hash = '#application/' + app.id + '/1';
  }

  async function onClick(target) {
    const startBtn = target.closest('[data-fin-start]');
    if (startBtn) {
      const status = startBtn.parentElement.querySelector('.form-status');
      if (!signedIn()) { sessionStorage.setItem('mmic:pending-start', JSON.stringify([startBtn.dataset.finStart, startBtn.dataset.product])); loginForm(); return true; }
      if (startBtn.disabled) return true;
      startBtn.disabled = true; status.textContent = F.L('Waa la sugayaa…');
      try { await start(startBtn.dataset.finStart, startBtn.dataset.product); } catch (e) { status.textContent = e.message; } finally { startBtn.disabled = false; }
      return true;
    }
    const stepBtn = target.closest('[data-fin-step]');
    if (stepBtn) { const form = stepBtn.form; await save(form, Number(stepBtn.dataset.finStep)); return true; }
    const del = target.closest('[data-fin-delete]');
    if (del) {
      if (!confirm(F.L('Ma tirtirtaa qabyadan?'))) return true;
      try { await call('applications/' + del.dataset.finDelete, {method: 'DELETE'}); F.clearLocalDraft(del.dataset.finDelete); location.hash = '#my-requests'; }
      catch (e) { del.form.querySelector('.form-status').textContent = e.message; }
      return true;
    }
    if (target.closest('[data-fin-print]')) { print(); return true; }
    const retry = target.closest('[data-fin-retry-upload]');
    if (retry) { const input = view.querySelector('[data-fin-upload]'); if (input?.pendingFile) upload(input, input.pendingFile, input.pendingKey); return true; }
    return false;
  }

  let currentApp = null;
  async function save(form, goTo, submit = false) {
    const status = form.querySelector('.form-status'), id = form.dataset.id, step = Number(form.dataset.step);
    const buttons = [...form.querySelectorAll('button')];
    if (buttons.some(b => b.disabled)) return;
    buttons.forEach(b => b.disabled = true); status.textContent = F.L('Waa la sugayaa…');
    try {
      currentApp = currentApp?.id === id ? currentApp : await call('applications/' + id);
      const fields = F.readDraftForm(form, currentApp);
      if (goTo > step || submit) { const problem = F.stepProblem(step, fields); if (problem) { status.textContent = problem; return; } }
      currentApp = await call('applications/' + id, {method: 'PATCH', data: {fields}});
      if (submit) {
        const done = await call('applications/' + id + '/submit', {method: 'POST', data: {}});
        F.clearLocalDraft(id); currentApp = done;
        location.hash = '#application/' + id;
        return;
      }
      F.clearLocalDraft(id);
      location.hash = '#application/' + id + '/' + goTo;
    } catch (e) {
      status.textContent = e.network ? F.L('Lama kaydin: shabakadda ayaa go’an. Xogtu waxay ku jirtaa qalabkan; mar kale isku day.') : e.message;
    } finally { buttons.forEach(b => b.disabled = false); }
  }

  async function upload(input, file, key) {
    const status = view.querySelector('.fin-upload-status');
    input.pendingFile = file; input.pendingKey = key;
    status.textContent = F.L('Waa la soo gelinayaa…');
    try {
      if (!['image/jpeg', 'image/png', 'application/pdf'].includes(file.type) || file.size > 1_000_000) throw new Error(F.L('Kaliya JPEG, PNG ama PDF, ka yar 1 MB.'));
      const data = await F.readFileBase64(file);
      await call('applications/' + input.dataset.finUpload + '/documents', {method: 'POST', data: {key, name: file.name.slice(0, 120), type: file.type, data}, timeout: 60000});
      input.pendingFile = null; currentApp = null;
      status.textContent = F.L('Waa la soo geliyey.');
      await render();
      const s = view.querySelector('.fin-upload-status'); if (s) s.textContent = F.L('Waa la soo geliyey.');
    } catch (e) {
      status.innerHTML = esc(F.L('Soo gelintu way fashilantay.') + ' ' + e.message) + (e.network ? ' <button type="button" class="secondary" data-fin-retry-upload>' + esc(F.L('Isku day mar kale')) + '</button>' : '');
    }
  }
  function onChange(target) {
    if (!target.matches?.('[data-fin-upload]') || !target.files?.[0]) return false;
    upload(target, target.files[0], F.newKey());
    target.value = '';
    return true;
  }

  async function onSubmit(form, submitter) {
    if (form.id === 'fin-draft') {
      if (submitter?.hasAttribute('data-fin-submit')) await save(form, 0, true);
      else await save(form, Number(form.dataset.step) + 1);
      return true;
    }
    const busy = async (work) => {
      const status = form.querySelector('.form-status'), buttons = [...form.querySelectorAll('button')];
      if (buttons.some(b => b.disabled)) return;
      buttons.forEach(b => b.disabled = true); status.textContent = F.L('Waa la sugayaa…');
      try { await work(status); } catch (e) { status.textContent = e.message; } finally { buttons.forEach(b => b.disabled = false); }
    };
    if (form.id === 'fin-respond') { await busy(async () => { await call('applications/' + form.dataset.id + '/respond', {method: 'POST', data: {text: form.elements.text.value}}); await render(); }); return true; }
    if (form.id === 'fin-offer') {
      await busy(async status => {
        if (!form.elements.confirm.checked) { status.textContent = F.L('Calaamadee in aad akhriday dalabka.'); return; }
        await call('applications/' + form.dataset.id + '/offer', {method: 'POST', data: {decision: submitter?.value === 'decline' ? 'decline' : 'accept', confirm: true}});
        await render();
      });
      return true;
    }
    if (form.id === 'fin-complaint') {
      await busy(async status => {
        const d = Object.fromEntries(new FormData(form));
        const c = await call('complaints', {method: 'POST', data: {key: form.dataset.key, topic: d.topic, about: d.about || undefined, text: d.text}});
        await render();
        const s = view.querySelector('#fin-complaint .form-status'); if (s) s.textContent = F.L('Cabashada waa la diiwaangeliyey. Tixraac:') + ' ' + c.id;
      });
      return true;
    }
    return false;
  }

  // After sign-in: continue the application the person started as a guest.
  async function afterLogin() {
    const pending = sessionStorage.getItem('mmic:pending-start');
    if (!pending) return false;
    sessionStorage.removeItem('mmic:pending-start');
    const [service, product] = JSON.parse(pending);
    await start(service, product);
    return true;
  }
  async function decorateService(serviceId) {
    try {
      const list = await loadTerms(), s = services.find(x => x.id === serviceId);
      const holder = view.querySelector('.detail-sections'); if (!holder || !s) return;
      holder.insertAdjacentHTML('beforebegin', F.serviceExtras(s, list));
      if (!list.find(x => x.service === serviceId)?.online) view.querySelector('.service-apply')?.remove();
    } catch { /* the page still works without the extra sections */ }
  }
  return {page, onClick, onChange, onSubmit, afterLogin, decorateService};
}

// Offline / online notice for weak networks.
export function watchConnection(say) {
  addEventListener('offline', () => say(F.L('Ma lihid shabakad. Waxaad arkaysaa xogtii ugu dambeysay ee la keenay.')));
  addEventListener('online', () => say(F.L('Shabakaddii way soo laabatay.')));
  if (navigator.onLine === false) say(F.L('Ma lihid shabakad. Waxaad arkaysaa xogtii ugu dambeysay ee la keenay.'));
}
