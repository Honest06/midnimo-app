// Version 20: applications, financing agreements, payments, complaints and product terms.
// Shared by server.mjs (state kept in SQLite) and offline-api.js (state kept on the device), so the
// same rules apply in both. All data is synthetic. Every permission check is made here, on the
// server side of the API, never in the page.
//
// Roles: customer (own records only), officer (applications, offers, complaints), finance (posts and
// reconciles payments), admin (everything, plus product terms). A person who posts a payment cannot
// also verify it. Receipts exist only for verified (reconciled) payments.
import {services, branches} from './company.js';

export const APPLICATION_STATUSES = ['draft', 'submitted', 'under_review', 'more_info', 'branch_visit', 'decision'];
const STAFF = ['officer', 'finance', 'admin'];
const DOC_TYPES = {'image/jpeg': b => b[0] === 0xff && b[1] === 0xd8 && b[2] === 0xff, 'image/png': b => b[0] === 0x89 && b[1] === 0x50 && b[2] === 0x4e && b[3] === 0x47,
  'application/pdf': b => b[0] === 0x25 && b[1] === 0x50 && b[2] === 0x44 && b[3] === 0x46};
export const MAX_DOC_BYTES = 1_000_000;

const fail = (status, message) => { throw Object.assign(new Error(message), {status}); };
const check = (ok, status, message) => { if (!ok) fail(status, message); };
const str = (v, max, min = 1) => { const s = typeof v === 'string' ? v.trim() : ''; check(s.length >= min && s.length <= max, 400, 'Hubi xogta foomka.'); return s; };
const opt = (v, max) => (v === undefined || v === null || v === '') ? '' : str(v, max, 0);
const cents = (v, min = 0) => { check(Number.isSafeInteger(v) && v >= min && v <= 1e9, 400, 'Hubi qadarka.'); return v; };
const isoDay = v => { check(typeof v === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(v) && !isNaN(Date.parse(v + 'T00:00:00Z')), 400, 'Geli taariikh sax ah.'); return v; };
const ALPHA = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
const randomRef = prefix => prefix + '-' + [...crypto.getRandomValues(new Uint8Array(8))].map(b => ALPHA[b % ALPHA.length]).join('');
export const mogadishuDay = (date = new Date()) => new Intl.DateTimeFormat('en-CA', {timeZone: 'Africa/Mogadishu'}).format(date);
export function addMonths(day, n) {
  const [y, m, d] = day.split('-').map(Number), first = new Date(Date.UTC(y, m - 1 + n, 1));
  const last = new Date(Date.UTC(first.getUTCFullYear(), first.getUTCMonth() + 1, 0)).getUTCDate();
  return new Date(Date.UTC(first.getUTCFullYear(), first.getUTCMonth(), Math.min(d, last))).toISOString().slice(0, 10);
}
// Splits what is left after the down payment into equal monthly parts; the last part takes the remainder.
export function buildSchedule(totalCents, downCents, count, firstDue, signedOn) {
  const rest = totalCents - downCents, part = Math.floor(rest / count);
  const rows = downCents ? [{n: 0, due: signedOn || firstDue, cents: downCents, kind: 'down'}] : [];
  for (let i = 0; i < count; i++) rows.push({n: i + 1, due: addMonths(firstDue, i), cents: i === count - 1 ? rest - part * (count - 1) : part, kind: 'instalment'});
  return rows;
}

/* Agreement figures. Only verified payments reduce the amount due; pending ones are shown apart. */
export function agreementView(agreement, payments, today) {
  const mine = payments.filter(p => p.agreement === agreement.id);
  const verified = mine.filter(p => p.status === 'verified').reduce((a, p) => a + p.cents, 0);
  const pending = mine.filter(p => p.status === 'pending').reduce((a, p) => a + p.cents, 0);
  let paidLeft = verified, pendingLeft = pending;
  const schedule = agreement.schedule.map(row => {
    const paid = Math.min(row.cents, paidLeft); paidLeft -= paid;
    const waiting = Math.min(row.cents - paid, pendingLeft); pendingLeft -= waiting;
    const open = row.cents - paid;
    const state = !open ? 'paid' : waiting >= open ? 'pending' : row.due < today ? 'overdue' : paid ? 'partial' : 'upcoming';
    return {...row, paidCents: paid, pendingCents: waiting, openCents: open, state};
  });
  const remaining = Math.max(0, agreement.totalCents - verified);
  // The next instalment is the first one still to pay; a row already waiting for verification is not asked for again.
  const next = schedule.find(r => r.openCents - r.pendingCents > 0) || null;
  return {
    id: agreement.id, application: agreement.application, service: agreement.service, asset: agreement.asset, supplier: agreement.supplier,
    costCents: agreement.costCents, profitCents: agreement.profitCents, totalCents: agreement.totalCents, signedOn: agreement.signedOn, branch: agreement.branch,
    paidCents: verified, pendingCents: pending, remainingCents: remaining, state: remaining === 0 ? 'completed' : schedule.some(r => r.state === 'overdue') ? 'overdue' : 'active',
    overdueCents: schedule.filter(r => r.state === 'overdue').reduce((a, r) => a + r.openCents - r.pendingCents, 0),
    next: next && {n: next.n, due: next.due, cents: next.openCents - next.pendingCents, state: next.state}, schedule,
    payments: mine.slice().sort((a, b) => b.receivedOn.localeCompare(a.receivedOn) || b.posted.localeCompare(a.posted))
      .map(p => ({id: p.id, cents: p.cents, receivedOn: p.receivedOn, status: p.status, receipt: p.status === 'verified' ? p.receipt : null, verifiedAt: p.verifiedAt || null})),
    sample: !!agreement.sample,
  };
}

function nextAction(app) {
  if (app.status === 'decision') return app.offer ? 'offer_' + app.offer.status : 'decision_no_offer';
  return app.status;
}
function customerApplication(app, full) {
  const base = {id: app.id, service: app.service, product: app.product || null, branch: app.fields.branch || '', status: app.status, next: nextAction(app),
    created: app.created, updated: app.updated, submitted: app.submitted || null, message: app.message || '', sample: !!app.sample,
    offerStatus: app.offer?.status || null, agreement: app.agreement || null};
  if (!full) return base;
  return {...base, fields: app.fields, history: app.history, requests: app.requests,
    documents: app.documents.map(({id, name, type, size, at}) => ({id, name, type, size, at})), offer: app.offer || null};
}

export function defaultTerms() {
  // Sample content, clearly marked: Midnimo must approve the real eligibility and document lists.
  const generic = {eligibility: ['Laantu ayaa kuu xaqiijinaysa u-qalmitaanka adeeggan.'], documents: ['Laantu ayaa kuu sheegaysa dukumentiyada loo baahan yahay.']};
  return Object.fromEntries(services.map(s => [s.id, {
    online: s.id !== 'fisheries-financing', status: 'sample', updated: null,
    ...(s.id === 'e-fursad' ? {eligibility: ['Inaad shaqayso oo aad leedahay dakhli.'], documents: ['Kaarka aqoonsiga NIRA.', 'Sawir teesaro ah.', 'Damiin maaliyadeed. Damiinku ha keeno dukumentiyada Midnimo ka codsato.']} : generic),
  }]));
}

export function createFinancing({state, save = () => {}, clock = () => new Date(), storeDoc = () => {}, readDoc = () => null}) {
  for (const k of ['applications', 'agreements', 'payments', 'complaints', 'audit']) state[k] ??= [];
  state.terms ??= defaultTerms();
  const now = () => clock().toISOString();
  const today = () => mogadishuDay(clock());
  const audit = (actor, event, target, detail = '') => { state.audit.unshift({actor: actor.email || actor.id, role: actor.role, event, target, detail, at: now()}); state.audit.length = Math.min(state.audit.length, 2000); };
  const uniqueRef = (prefix, list) => { let r; do r = randomRef(prefix); while (list.some(x => x.id === r)); return r; };
  const need = (actor, roles) => { check(actor, 401, 'Fadlan gal koontadaada.'); check(roles.includes(actor.role), 403, 'Ma lihid oggolaanshaha hawshan.'); return actor; };
  // A customer only ever sees their own records; anything else answers "not found", so references cannot be probed.
  const ownApp = (actor, id) => { const a = state.applications.find(x => x.id === id && x.owner === actor.id); check(a, 404, 'Codsiga lama helin.'); return a; };
  const anyApp = id => { const a = state.applications.find(x => x.id === id); check(a, 404, 'Codsiga lama helin.'); return a; };
  const touch = (app, status, by, note = '') => { app.status = status; app.updated = now(); app.history.push({status, at: app.updated, by, note}); };

  function setFields(app, data) {
    const f = data.fields || {};
    const branch = opt(f.branch, 40);
    check(!branch || branches.some(b => b.town === branch), 400, 'Dooro laan sax ah.');
    app.fields = {...app.fields, name: opt(f.name, 100), phone: opt(f.phone, 25).replace(/[\s()-]/g, ''), town: opt(f.town, 100), branch,
      businessName: opt(f.businessName, 100), businessType: opt(f.businessType, 80), asset: opt(f.asset, 200), supplier: opt(f.supplier, 120),
      estimate: f.estimate === '' || f.estimate == null ? null : cents(f.estimate)};
    app.updated = now();
  }
  function validForSubmit(app) {
    const f = app.fields;
    check(f.name && f.name.length >= 2, 400, 'Geli magacaaga oo buuxa.');
    check(/^\+?\d{7,15}$/.test(f.phone || ''), 400, 'Geli lambar telefoon oo sax ah.');
    check(f.branch, 400, 'Dooro laanta.');
  }

  const handlers = [
    ['GET', /^\/api\/terms$/, () => Object.entries(state.terms).map(([service, t]) => ({service, ...t}))],

    /* Customer: applications */
    ['GET', /^\/api\/applications$/, a => { need(a, ['customer']); return state.applications.filter(x => x.owner === a.id).sort((x, y) => y.updated.localeCompare(x.updated)).map(x => customerApplication(x)); }],
    ['POST', /^\/api\/applications$/, (a, d) => {
      need(a, ['customer']);
      const key = str(d.key, 80, 12), service = str(d.service, 40);
      const again = state.applications.find(x => x.owner === a.id && x.key === key);
      if (again) return [200, customerApplication(again, true)];   // the same tap, repeated
      check(services.some(s => s.id === service), 400, 'Dooro adeeg sax ah.');
      check(state.terms[service]?.online, 409, 'Adeeggan hadda online lagama codsan karo. La xiriir laanta.');
      const product = d.product ? str(d.product, 80) : null;
      check(!product || service === 'e-fursad', 400, 'Alaabtu waxay la socotaa E‑Fursad oo keliya.');
      check(state.applications.filter(x => x.owner === a.id && x.status === 'draft').length < 10, 409, 'Qabyooyin badan ayaa furan. Dhammaystir ama tirtir qaar.');
      const app = {id: uniqueRef('MA', state.applications), key, owner: a.id, service, product, fields: {}, status: 'draft', created: now(), updated: now(),
        history: [{status: 'draft', at: now(), by: 'customer'}], requests: [], documents: [], message: ''};
      setFields(app, d);
      state.applications.push(app); save();
      return [201, customerApplication(app, true)];
    }],
    ['GET', /^\/api\/applications\/([A-Z0-9-]+)$/, (a, d, [id]) => { need(a, ['customer']); return customerApplication(ownApp(a, id), true); }],
    ['PATCH', /^\/api\/applications\/([A-Z0-9-]+)$/, (a, d, [id]) => {
      need(a, ['customer']); const app = ownApp(a, id);
      check(app.status === 'draft', 409, 'Codsiga la gudbiyey wax lagama beddeli karo.');
      setFields(app, d); save(); return customerApplication(app, true);
    }],
    ['DELETE', /^\/api\/applications\/([A-Z0-9-]+)$/, (a, d, [id]) => {
      need(a, ['customer']); const app = ownApp(a, id);
      check(app.status === 'draft', 409, 'Qabyada oo keliya ayaa la tirtiri karaa.');
      state.applications.splice(state.applications.indexOf(app), 1); save(); return {ok: true};
    }],
    ['POST', /^\/api\/applications\/([A-Z0-9-]+)\/submit$/, (a, d, [id]) => {
      need(a, ['customer']); const app = ownApp(a, id);
      if (app.status !== 'draft') return customerApplication(app, true);   // already submitted: same answer, no second submission
      check(state.terms[app.service]?.online, 409, 'Adeeggan hadda online lagama codsan karo. La xiriir laanta.');
      validForSubmit(app);
      app.submitted = now(); touch(app, 'submitted', 'customer');
      audit(a, 'application_submitted', app.id, app.service); save();
      return customerApplication(app, true);
    }],
    ['POST', /^\/api\/applications\/([A-Z0-9-]+)\/documents$/, (a, d, [id]) => {
      need(a, ['customer']); const app = ownApp(a, id);
      check(app.status === 'draft' || app.status === 'more_info', 409, 'Hadda dukumenti lama soo gelin karo.');
      const key = str(d.key, 80, 12);
      const again = app.documents.find(x => x.key === key);
      if (again) return [200, {id: again.id, name: again.name, type: again.type, size: again.size, at: again.at}];
      const name = str(d.name, 120), type = str(d.type, 40);
      check(DOC_TYPES[type], 415, 'Kaliya JPEG, PNG ama PDF ayaa la oggol yahay.');
      check(typeof d.data === 'string' && /^[A-Za-z0-9+/]+={0,2}$/.test(d.data), 400, 'Faylka lama akhrin karo. Mar kale isku day.');
      const bytes = Uint8Array.from(atob(d.data), c => c.charCodeAt(0));
      check(bytes.length > 0 && bytes.length <= MAX_DOC_BYTES, 413, 'Faylku waa inuu ka yar yahay 1 MB.');
      check(DOC_TYPES[type](bytes), 415, 'Faylka nuucisu kuma eka magaciisa. Dooro fayl kale.');
      check(app.documents.length < 10, 409, 'Ugu badnaan 10 fayl.');
      const doc = {id: uniqueRef('DC', app.documents), key, name, type, size: bytes.length, at: now()};
      storeDoc(doc.id, app.id, bytes);
      app.documents.push(doc); app.updated = now();
      audit(a, 'document_uploaded', app.id, doc.id); save();
      return [201, {id: doc.id, name, type, size: doc.size, at: doc.at}];
    }],
    ['POST', /^\/api\/applications\/([A-Z0-9-]+)\/respond$/, (a, d, [id]) => {
      need(a, ['customer']); const app = ownApp(a, id);
      if (app.status !== 'more_info') return customerApplication(app, true);
      const text = str(d.text, 600);
      for (const r of app.requests) if (!r.answered) { r.answered = now(); r.answer = text; }
      touch(app, 'under_review', 'customer', 'Macmiilku wuu ka jawaabay');
      app.message = '';
      audit(a, 'more_info_answered', app.id); save();
      return customerApplication(app, true);
    }],
    ['POST', /^\/api\/applications\/([A-Z0-9-]+)\/offer$/, (a, d, [id]) => {
      need(a, ['customer']); const app = ownApp(a, id);
      check(app.status === 'decision' && app.offer, 409, 'Dalab lama hayo.');
      check(['accept', 'decline'].includes(d.decision), 400, 'Dooro go’aan.');
      const wanted = d.decision === 'accept' ? 'accepted' : 'declined';
      if (app.offer.status === wanted) return customerApplication(app, true);
      check(app.offer.status === 'pending', 409, 'Dalabkan hore ayaa looga jawaabay.');
      check(d.confirm === true, 400, 'Xaqiiji inaad akhriday dalabka.');
      app.offer.status = wanted; app.offer.answered = now(); app.updated = now();
      app.history.push({status: 'decision', at: now(), by: 'customer', note: wanted === 'accepted' ? 'Dalabka waa la aqbalay' : 'Dalabka waa la diiday'});
      audit(a, 'offer_' + wanted, app.id); save();
      return customerApplication(app, true);
    }],

    /* Customer: financing agreements and receipts */
    ['GET', /^\/api\/financing$/, a => { need(a, ['customer']); return state.agreements.filter(x => x.owner === a.id).map(x => agreementView(x, state.payments, today())); }],
    ['GET', /^\/api\/financing\/([A-Z0-9-]+)$/, (a, d, [id]) => {
      need(a, ['customer']);
      const ag = state.agreements.find(x => x.id === id && x.owner === a.id); check(ag, 404, 'Heshiiska lama helin.');
      return agreementView(ag, state.payments, today());
    }],
    ['GET', /^\/api\/receipts\/([A-Z0-9-]+)$/, (a, d, [id]) => {
      need(a, ['customer']);
      const p = state.payments.find(x => x.id === id && x.owner === a.id && x.status === 'verified'); check(p, 404, 'Rasiidka lama helin.');
      const ag = state.agreements.find(x => x.id === p.agreement);
      return {receipt: p.receipt, payment: p.id, agreement: ag.id, asset: ag.asset, cents: p.cents, receivedOn: p.receivedOn, verifiedAt: p.verifiedAt, channel: p.channel, branch: ag.branch, sample: !!p.sample};
    }],

    /* Customer: complaints */
    ['GET', /^\/api\/complaints$/, a => { need(a, ['customer']); return state.complaints.filter(c => c.owner === a.id).map(({owner, key, ...c}) => c); }],
    ['POST', /^\/api\/complaints$/, (a, d) => {
      need(a, ['customer']);
      const key = str(d.key, 80, 12), again = state.complaints.find(c => c.owner === a.id && c.key === key);
      if (again) { const {owner, key: k, ...c} = again; return [200, c]; }
      const topic = str(d.topic, 40), text = str(d.text, 1000, 5);
      check(['application', 'financing', 'payment', 'efursad', 'service', 'other'].includes(topic), 400, 'Dooro mawduuc.');
      const about = opt(d.about, 30);
      check(!about || state.applications.some(x => x.id === about && x.owner === a.id) || state.agreements.some(x => x.id === about && x.owner === a.id), 404, 'Tixraaca lama helin.');
      const c = {id: uniqueRef('CM', state.complaints), key, owner: a.id, topic, about, text, status: 'received', created: now(), updated: now(), history: [{status: 'received', at: now(), note: ''}]};
      state.complaints.push(c); audit(a, 'complaint_received', c.id, topic); save();
      const {owner, key: k, ...out} = c; return [201, out];
    }],

    /* Staff */
    ['GET', /^\/api\/staff\/applications$/, a => {
      need(a, ['officer', 'admin']);
      return state.applications.filter(x => x.status !== 'draft').sort((x, y) => y.updated.localeCompare(x.updated))
        .map(x => ({...customerApplication(x), name: x.fields.name, phone: x.fields.phone, owner: x.owner}));
    }],
    ['GET', /^\/api\/staff\/applications\/([A-Z0-9-]+)$/, (a, d, [id]) => {
      need(a, ['officer', 'admin']); const app = anyApp(id); check(app.status !== 'draft', 404, 'Codsiga lama helin.');
      return {...customerApplication(app, true), owner: app.owner};
    }],
    ['GET', /^\/api\/staff\/documents\/([A-Z0-9-]+)$/, (a, d, [id]) => {
      need(a, ['officer', 'admin']);
      const app = state.applications.find(x => x.documents.some(doc => doc.id === id)); check(app, 404, 'Faylka lama helin.');
      audit(a, 'document_viewed', app.id, id); save();
      const doc = app.documents.find(x => x.id === id);
      return {...doc, key: undefined, data: readDoc(id)};
    }],
    ['POST', /^\/api\/staff\/applications\/([A-Z0-9-]+)\/status$/, (a, d, [id]) => {
      need(a, ['officer', 'admin']); const app = anyApp(id);
      const to = str(d.status, 20);
      const allowed = {submitted: ['under_review', 'more_info', 'branch_visit'], under_review: ['more_info', 'branch_visit'], more_info: ['under_review', 'branch_visit'], branch_visit: ['under_review', 'more_info']};
      check((allowed[app.status] || []).includes(to), 409, 'Xaaladdan looma beddeli karo.');
      const note = to === 'under_review' ? opt(d.note, 400) : str(d.note, 400);
      if (to === 'more_info') app.requests.push({id: uniqueRef('RQ', app.requests), text: note, at: now(), answered: null});
      app.message = to === 'under_review' ? '' : note;
      touch(app, to, 'staff', note); audit(a, 'application_' + to, app.id, note); save();
      return customerApplication(app, true);
    }],
    ['POST', /^\/api\/staff\/applications\/([A-Z0-9-]+)\/decision$/, (a, d, [id]) => {
      need(a, ['officer', 'admin']); const app = anyApp(id);
      check(['under_review', 'branch_visit'].includes(app.status), 409, 'Marka hore dib u eeg codsiga.');
      if (d.offer) {
        const o = d.offer, cost = cents(o.costCents, 1), profit = cents(o.profitCents), down = cents(o.downCents || 0);
        const count = o.instalments; check(Number.isSafeInteger(count) && count >= 1 && count <= 60, 400, 'Tirada qaybaha hubi.');
        const total = cost + profit; check(down < total, 400, 'Lacagta hore waa inay ka yar tahay wadarta.');
        const firstDue = isoDay(o.firstDue); check(firstDue > today(), 400, 'Qaybta koowaad waa inay mustaqbalka tahay.');
        app.offer = {asset: str(o.asset, 200), supplier: str(o.supplier, 120), costCents: cost, profitCents: profit, totalCents: total, downCents: down,
          instalments: count, firstDue, schedule: buildSchedule(total, down, count, firstDue), contract: str(o.contract, 40), note: opt(o.note, 400),
          status: 'pending', by: a.email, at: now()};
        app.message = '';
      } else {
        app.offer = null; app.message = str(d.note, 400);
      }
      touch(app, 'decision', 'staff', d.offer ? 'Dalab ayaa diyaar ah' : app.message);
      audit(a, d.offer ? 'offer_issued' : 'decision_no_offer', app.id, d.offer ? String(app.offer.totalCents) : app.message); save();
      return customerApplication(app, true);
    }],
    ['POST', /^\/api\/staff\/applications\/([A-Z0-9-]+)\/activate$/, (a, d, [id]) => {
      need(a, ['officer', 'admin']); const app = anyApp(id);
      if (app.agreement) return {agreement: app.agreement};
      check(app.offer?.status === 'accepted', 409, 'Macmiilku weli ma aqbalin dalabka.');
      const signedOn = isoDay(d.signedOn); check(signedOn <= today(), 400, 'Taariikhda saxiixa hubi.');
      const o = app.offer;
      const ag = {id: uniqueRef('AG', state.agreements), owner: app.owner, application: app.id, service: app.service, asset: o.asset, supplier: o.supplier,
        costCents: o.costCents, profitCents: o.profitCents, totalCents: o.totalCents, schedule: buildSchedule(o.totalCents, o.downCents, o.instalments, o.firstDue, signedOn),
        signedOn, branch: app.fields.branch, created: now()};
      state.agreements.push(ag); app.agreement = ag.id; app.updated = now();
      app.history.push({status: 'decision', at: now(), by: 'staff', note: 'Heshiiska waa la saxiixay laanta'});
      audit(a, 'agreement_activated', ag.id, app.id); save();
      return {agreement: ag.id};
    }],
    ['GET', /^\/api\/staff\/agreements$/, a => {
      need(a, STAFF);
      return state.agreements.map(ag => ({...agreementView(ag, state.payments, today()), owner: ag.owner,
        payments: state.payments.filter(p => p.agreement === ag.id).map(({key, ...p}) => p)}));
    }],
    ['POST', /^\/api\/staff\/payments$/, (a, d) => {
      need(a, ['finance', 'admin']);
      const key = str(d.key, 80, 12), again = state.payments.find(p => p.key === key && p.postedBy === a.email);
      if (again) return [200, again];
      const ag = state.agreements.find(x => x.id === str(d.agreement, 30)); check(ag, 404, 'Heshiiska lama helin.');
      const amount = cents(d.cents, 1), view = agreementView(ag, state.payments, today());
      check(amount <= view.remainingCents - view.pendingCents, 409, 'Qadarku wuu ka badan yahay inta harsan.');
      const receivedOn = isoDay(d.receivedOn); check(receivedOn <= today(), 400, 'Taariikhda lacagta hubi.');
      const p = {id: uniqueRef('PY', state.payments), key, agreement: ag.id, owner: ag.owner, cents: amount, receivedOn, channel: str(d.channel, 40), channelRef: str(d.channelRef, 60),
        status: 'pending', postedBy: a.email, posted: now()};
      state.payments.push(p); audit(a, 'payment_posted', p.id, ag.id + ' ' + amount); save();
      return [201, p];
    }],
    ['POST', /^\/api\/staff\/payments\/([A-Z0-9-]+)\/reconcile$/, (a, d, [id]) => {
      need(a, ['finance', 'admin']);
      const p = state.payments.find(x => x.id === id); check(p, 404, 'Lacag-bixinta lama helin.');
      const result = str(d.result, 20); check(['verified', 'rejected'].includes(result), 400, 'Dooro natiijo.');
      if (p.status === result) return p;
      check(p.status === 'pending', 409, 'Lacag-bixintan hore ayaa la go’aamiyay.');
      check(p.postedBy !== a.email, 403, 'Qofka diiwaangeliyey lacagta ma xaqiijin karo.');
      p.status = result; p.reconciledBy = a.email; p.verifiedAt = now(); p.note = opt(d.note, 300);
      if (result === 'verified') p.receipt = uniqueRef('RC', state.payments.filter(x => x.receipt).map(x => ({id: x.receipt})));
      audit(a, 'payment_' + result, p.id, p.note); save();
      return p;
    }],
    ['GET', /^\/api\/staff\/complaints$/, a => { need(a, ['officer', 'admin']); return state.complaints.map(({key, ...c}) => c); }],
    ['POST', /^\/api\/staff\/complaints\/([A-Z0-9-]+)$/, (a, d, [id]) => {
      need(a, ['officer', 'admin']);
      const c = state.complaints.find(x => x.id === id); check(c, 404, 'Cabashada lama helin.');
      const to = str(d.status, 20); check(['in_progress', 'resolved'].includes(to), 400, 'Dooro xaalad.');
      const note = str(d.note, 600);
      c.status = to; c.updated = now(); c.history.push({status: to, at: now(), note});
      audit(a, 'complaint_' + to, c.id, note); save();
      return c;
    }],
    ['GET', /^\/api\/staff\/audit$/, a => { need(a, ['officer', 'finance', 'admin']); return state.audit.slice(0, 300); }],
    ['PUT', /^\/api\/staff\/terms\/([a-z-]+)$/, (a, d, [service]) => {
      need(a, ['admin']); check(state.terms[service], 404, 'Adeegga lama helin.');
      const list = v => { check(Array.isArray(v) && v.length <= 15, 400, 'Liiska hubi.'); return v.map(x => str(x, 300)); };
      check(['sample', 'approved'].includes(d.status), 400, 'Dooro xaalad.');
      state.terms[service] = {online: d.online === true, status: d.status, eligibility: list(d.eligibility), documents: list(d.documents), updated: now(), by: a.email};
      audit(a, 'terms_' + d.status, service, d.online ? 'online' : 'branch only'); save();
      return state.terms[service];
    }],
  ];

  return {
    owns: path => /^\/api\/(terms|applications|financing|receipts|complaints|staff)(\/|$)/.test(path),
    handle(method, path, actor, data = {}) {
      for (const [m, pattern, fn] of handlers) {
        const match = path.match(pattern);
        if (match && m === method) return fn(actor, data || {}, match.slice(1));
      }
      fail(404, 'Boggan lama helin.');
    },
    state,
  };
}

/* Synthetic demo records, dated relative to the day they are created. Every figure here is invented
   for the demo and is labelled as such in the app; none is a Midnimo price, rate or term. */
export function seedDemo(state, {clock = () => new Date(), customerA = 'customer-demo', customerB = 'customer2-demo'} = {}) {
  if (state.seeded) return false;
  const t = mogadishuDay(clock()), at = clock().toISOString(), back = n => addMonths(t, -n);
  const app = (id, owner, service, status, fields, extra = {}) => ({id, key: 'seed-' + id, owner, service, product: null, status, created: at, updated: at, submitted: status === 'draft' ? null : at,
    fields: {name: 'Macmiil Tijaabo', phone: '+252610000000', town: 'Muqdisho', branch: 'Muqdisho', ...fields}, history: [{status: 'draft', at, by: 'customer'}, ...(status === 'draft' ? [] : [{status: 'submitted', at, by: 'customer'}]),
      ...(status !== 'draft' && status !== 'submitted' ? [{status, at, by: 'staff', note: extra.message || ''}] : [])],
    requests: [], documents: [], message: '', sample: true, ...extra});
  const offerSchedule = buildSchedule(48300, 0, 6, addMonths(t, 1));
  state.applications.push(
    app('MA-DEMO0001', customerA, 'e-fursad', 'decision', {asset: 'Laptop demo L', supplier: 'Hilaac Demo, Muqdisho', estimate: 42000}, {product: 'demo-laptops',
      offer: {asset: 'Laptop demo L', supplier: 'Hilaac Demo, Muqdisho', costCents: 42000, profitCents: 6300, totalCents: 48300, downCents: 0, instalments: 6, firstDue: addMonths(t, 1),
        schedule: offerSchedule, contract: 'Murabaha', note: '', status: 'pending', by: 'officer@demo.invalid', at}}),
    app('MA-DEMO0002', customerA, 'business-financing', 'more_info', {businessName: 'Dukaanka Tijaabo', businessType: 'Tafaariiq', asset: 'Badeecad dukaan'},
      {message: 'Fadlan soo geli sawir ka mid ah diiwaanka iibka bishii hore (xog tijaabo ah).', requests: [{id: 'RQ-DEMO0001', text: 'Fadlan soo geli sawir ka mid ah diiwaanka iibka bishii hore (xog tijaabo ah).', at, answered: null}]}),
    app('MA-DEMO0003', customerA, 'solar-financing', 'branch_visit', {asset: 'Nidaam solar guri'}, {message: 'Fadlan booqo laanta Muqdisho si aad ula hadasho sarkaalka maalgelinta.'}),
    app('MA-DEMO0004', customerA, 'agriculture-financing', 'draft', {asset: 'Matoor biyo'}),
    app('MA-DEMO0005', customerB, 'marwo-kaabe', 'submitted', {name: 'Macmiil Tijaabo B', phone: '+252610000001', asset: 'Qalab tolid'}),
  );
  const ag = (id, owner, service, asset, supplier, cost, profit, count, firstBack) => ({id, owner, application: null, service, asset, supplier, costCents: cost, profitCents: profit, totalCents: cost + profit,
    schedule: buildSchedule(cost + profit, 0, count, back(firstBack)), signedOn: back(firstBack + 1), branch: 'Muqdisho', created: at, sample: true});
  state.agreements.push(
    ag('AG-DEMO0001', customerA, 'e-fursad', 'Telefoon demo A', 'Hilaac Demo, Muqdisho', 18500, 3700, 6, 4),
    ag('AG-DEMO0002', customerA, 'business-financing', 'Qalab dukaan (tijaabo)', 'Iibiye tijaabo', 50000, 7500, 3, 5),
    ag('AG-DEMO0003', customerB, 'marwo-kaabe', 'Mashiin tolid (tijaabo)', 'Iibiye tijaabo B', 30000, 4500, 6, 2),
  );
  const pay = (id, agreement, owner, cents, onBack, status, receipt) => ({id, key: 'seed-' + id, agreement, owner, cents, receivedOn: back(onBack), channel: 'Laanta', channelRef: 'TIJAABO-' + id.slice(-4),
    status, postedBy: 'finance@demo.invalid', posted: back(onBack) + 'T08:30:00.000Z', ...(status === 'verified' ? {reconciledBy: 'admin@demo.invalid', verifiedAt: back(onBack) + 'T11:00:00.000Z', receipt} : {}), sample: true});
  state.payments.push(
    pay('PY-DEMO0001', 'AG-DEMO0001', customerA, 3700, 4, 'verified', 'RC-DEMO0001'),
    pay('PY-DEMO0002', 'AG-DEMO0001', customerA, 3700, 3, 'verified', 'RC-DEMO0002'),
    pay('PY-DEMO0003', 'AG-DEMO0001', customerA, 3700, 1, 'pending'),
    pay('PY-DEMO0004', 'AG-DEMO0002', customerA, 19166, 5, 'verified', 'RC-DEMO0003'),
    pay('PY-DEMO0005', 'AG-DEMO0002', customerA, 19166, 4, 'verified', 'RC-DEMO0004'),
    pay('PY-DEMO0006', 'AG-DEMO0002', customerA, 19168, 3, 'verified', 'RC-DEMO0005'),
    pay('PY-DEMO0007', 'AG-DEMO0003', customerB, 5750, 2, 'verified', 'RC-DEMO0006'),
  );
  state.complaints.push({id: 'CM-DEMO0001', key: 'seed-cm1', owner: customerA, topic: 'payment', about: 'AG-DEMO0001', text: 'Lacag-bixintii bishii hore weli ma muuqato (xog tijaabo ah).',
    status: 'in_progress', created: at, updated: at, history: [{status: 'received', at, note: ''}, {status: 'in_progress', at, note: 'Qaybta maaliyadda ayaa hubinaysa.'}]});
  state.seeded = true;
  return true;
}
