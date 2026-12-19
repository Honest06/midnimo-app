// Offline demo API for the Android/iOS test build.
// It answers the customer endpoints of server.mjs inside the app, so a phone can
// try the demo anywhere without reaching the Mac. Data is synthetic and is kept
// only on the device (localStorage). Staff dashboards are not available offline.
// This is a demo stand-in, not security: anyone with the device can read the data.
import {demoListings, shopSlides} from './shop-data.js';
import {services} from './company.js';
import {createFinancing, seedDemo} from './financing-core.js';

export const OFFLINE_ORIGIN = 'https://offline.mmic.invalid';
const STORE_KEY = 'mmic-offline-demo-v1';
const DEMO_PASSWORD = 'Demo-Midnimo-2026!';

const sampleRequirements = {
  requirements:['Inaad shaqayso oo aad leedahay dakhli.'],
  documents:['Kaarka aqoonsiga NIRA.','Sawir teesaro ah.','Damiin maaliyadeed. Damiinku ha keeno dukumentiyada Midnimo ka codsato.'],
};
const vendors = {
  'vendor-a':{name:'Hilaac Demo',town:'Muqdisho'},
  'vendor-b':{name:'Hodan Demo',town:'Boosaaso'},
};
const baseRows = [
  ['phones','Telefoon demo A','128 GB · 6.5 inji',18500,8],
  ['laptops','Laptop demo L','16 GB RAM · 512 GB SSD',42000,4],
  ['tvs','TV demo 43','43 inji · 4K',24000,3],
  ['fridges','Tallaagad demo 210','210 L · Laba albaab',31000,2],
  ['washers','Mashiinka dharka demo 7','7 kg · Automatic',28500,0],
  ['kitchen','Qase demo 500','500 W · 1.5 L',4500,6],
];
const serviceBanners = [
  ['demo-banner-business','Maalgelinta ganacsiyada','Ka eeg waxa Midnimo u maalgeliso ganacsiyada yaryar.','Eeg adeegga','#service/business-financing','/assets/service-business-financing.jpg',1],
  ['demo-banner-agriculture','Maalgelinta beeraha','Baro maalgelinta abuurka, qalabka beeraha iyo waraabka.','Eeg adeegga','#service/agriculture-financing','/assets/service-agriculture-financing.jpg',2],
  ['demo-banner-fursad','Fursad Maal','Eeg maalgelinta loogu talagalay gaadiidka shaqada iyo qalabka ganacsiga.','Eeg adeegga','#service/fursad-maal','/assets/service-fursad-maal.jpg',3],
];

// Same campaign list the server seeds (see server.mjs seed* functions).
function campaigns() {
  const list = [
    {id:'demo-campaign-efursad',title:'E‑Fursad',copy:'Eeg qalabka, kaydka iyo qiimaha dukaanka.',alt:'Sawirka adeegga E‑Fursad ee Midnimo',cta:'Eeg telefoonka',destination:'#product/demo-phones',placement:'slider',position:10,poster:'/assets/campaign-efursad.jpg',video:'/assets/campaign-efursad.mp4'},
    {id:'demo-campaign-marwo',title:'Marwo Kaabe',copy:'Baro adeegga maalgelinta ee haweenka ganacsatada ah.',alt:'Sawirka adeegga Marwo Kaabe ee Midnimo',cta:'Eeg Marwo Kaabe',destination:'#service/marwo-kaabe',placement:'slider',position:20,poster:'/assets/campaign-marwo.jpg'},
    {id:'demo-campaign-solar',title:'Tamarta cadceedda',copy:'Wax ka ogow maalgelinta qalabka tamarta cadceedda.',alt:'Sawirka adeegga tamarta cadceedda ee Midnimo',cta:'Eeg adeegga Solar',destination:'#service/solar-financing',placement:'slider',position:30,poster:'/assets/campaign-solar.jpg'},
    {id:'demo-notice-branches',title:'Midnimo Microfinance',copy:'Waxaan ka shaqaynaa Soomaaliya oo dhan.',alt:'',cta:'Nala soo xiriir',destination:'#help',placement:'promotions',position:10},
    ...serviceBanners.map(([id,title,copy,cta,destination,photo,position])=>({id,title,copy,alt:'',cta,destination,placement:'promotions',position,poster:photo,sample:true})),
    ...shopSlides.map(([id,title,copy,cta,destination,photo,alt],i)=>({id,title,copy,alt,cta,destination,placement:'shop',position:10*(i+1),poster:photo,sample:true})),
  ];
  return list
    .sort((a,b)=>a.position-b.position||(a.id<b.id?-1:a.id>b.id?1:0))
    .map(({poster,video,sample,...c})=>({...c,starts:null,ends:null,hasPhoto:!!poster,sponsored:false,sample:!!sample,
      // Relative to the page: a hosted build lives in a folder (…/midnimo-app/b/<build>/), not at the site root.
      poster:poster?.replace(/^\//,''),video:video?.replace(/^\//,'')}));
}

function seedProducts() {
  const items = baseRows.map(([category,name,specs,cents,stock],i)=>({id:'demo-'+(category==='kitchen'?'appliances':category),vendorId:i%2?'vendor-b':'vendor-a',name,category,specs,cents,stock}));
  demoListings.forEach(([id,category,name,specs,cents,stock],i)=>items.push({id:'shop-'+id,vendorId:i%2?'vendor-b':'vendor-a',name,category,specs,cents,stock}));
  return items;
}

const hex = bytes => [...bytes].map(b=>b.toString(16).padStart(2,'0')).join('');
const randomHex = n => hex(crypto.getRandomValues(new Uint8Array(n)));
// Pure-JS SHA-256: crypto.subtle exists only on secure origins, and the live-update
// copy is served over plain http on the Wi‑Fi network.
function sha256(bytes) {
  const K = [], H = [];
  const frac = x => (x - Math.floor(x)) * 2 ** 32 | 0;
  for (let n = 2, found = 0; found < 64; n++) {
    let prime = true;
    for (let d = 2; d * d <= n; d++) if (n % d === 0) { prime = false; break; }
    if (!prime) continue;
    if (found < 8) H[found] = frac(n ** 0.5);
    K[found++] = frac(n ** (1 / 3));
  }
  const len = bytes.length, words = new Uint32Array(((len + 9 + 63) >> 6) << 4);
  for (let i = 0; i < len; i++) words[i >> 2] |= bytes[i] << (24 - (i % 4) * 8);
  words[len >> 2] |= 0x80 << (24 - (len % 4) * 8);
  words[words.length - 1] = len * 8;
  const W = new Uint32Array(64), rot = (x, n) => (x >>> n) | (x << (32 - n));
  for (let i = 0; i < words.length; i += 16) {
    let [a, b, c, d, e, f, g, h] = H;
    for (let t = 0; t < 64; t++) {
      if (t < 16) W[t] = words[i + t];
      else W[t] = (rot(W[t-15], 7) ^ rot(W[t-15], 18) ^ (W[t-15] >>> 3)) + W[t-16] + (rot(W[t-2], 17) ^ rot(W[t-2], 19) ^ (W[t-2] >>> 10)) + W[t-7];
      const t1 = h + (rot(e, 6) ^ rot(e, 11) ^ rot(e, 25)) + ((e & f) ^ (~e & g)) + K[t] + W[t] | 0;
      const t2 = (rot(a, 2) ^ rot(a, 13) ^ rot(a, 22)) + ((a & b) ^ (a & c) ^ (b & c)) | 0;
      h = g; g = f; f = e; e = d + t1 | 0; d = c; c = b; b = a; a = t1 + t2 | 0;
    }
    [a, b, c, d, e, f, g, h].forEach((v, j) => { H[j] = H[j] + v | 0; });
  }
  return new Uint8Array(H.flatMap(v => [v >>> 24, v >>> 16 & 255, v >>> 8 & 255, v & 255]));
}
// Demo-grade password check (salted, iterated). Records from version 13 used PBKDF2.
async function digest(password, salt, alg = 'sha256x') {
  const enc = new TextEncoder();
  if (alg === 'pbkdf2') {
    if (!crypto.subtle) return '';
    const key = await crypto.subtle.importKey('raw', enc.encode(password), 'PBKDF2', false, ['deriveBits']);
    const bits = await crypto.subtle.deriveBits({name:'PBKDF2', hash:'SHA-256', salt:enc.encode(salt), iterations:100000}, key, 256);
    return hex(new Uint8Array(bits));
  }
  let out = sha256(enc.encode(salt + ':' + password));
  for (let i = 0; i < 2000; i++) out = sha256(out);
  return hex(out);
}

function fail(status, error) { throw Object.assign(new Error(error), {status}); }
function check(ok, status, error) { if (!ok) fail(status, error); }
function text(value, max, min=1) {
  const result = typeof value==='string' ? value.trim() : '';
  check(result.length>=min && result.length<=max, 400, 'Hubi xogta foomka.');
  return result;
}

export function createOfflineApi(storage = globalThis.localStorage) {
  let memory = null;
  const store = {
    get() { try { return storage ? storage.getItem(STORE_KEY) : memory; } catch { return memory; } },
    set(v) { try { storage ? storage.setItem(STORE_KEY, v) : memory = v; } catch { memory = v; } },
  };
  let state;
  const phoneChallenges = new Map();

  async function load() {
    if (state) return state;
    const saved = store.get();
    if (saved) { try { state = JSON.parse(saved); if (state.version===1) return state; } catch {} }
    const salt = randomHex(16);
    state = {version:1, products:seedProducts(), orders:[], financeRequests:[], sessions:{},
      users:[{id:'customer-demo', email:'customer@demo.invalid', role:'customer', salt, alg:'sha256x', hash:await digest(DEMO_PASSWORD, salt)}]};
    save();
    return state;
  }
  // Version 20: a second demo customer (to show records stay private) and the financing records.
  // File uploads keep only the name, type and size on the device; the content is checked, then dropped.
  let financing;
  async function prepareFinancing() {
    if (financing) return financing;
    if (!state.users.some(u => u.id === 'customer2-demo')) {
      const salt = randomHex(16);
      state.users.push({id:'customer2-demo', email:'customer2@demo.invalid', role:'customer', salt, alg:'sha256x', hash:await digest(DEMO_PASSWORD, salt)});
    }
    state.financing ??= {};
    financing = createFinancing({state:state.financing, save});
    if (seedDemo(state.financing)) save(); else save();
    return financing;
  }
  const save = () => store.set(JSON.stringify(state));
  const catalog = () => state.products.filter(p=>vendors[p.vendorId]).map(p=>({id:p.id,name:p.name,category:p.category,specs:p.specs,cents:p.cents,stock:p.stock,vendor:vendors[p.vendorId].name,town:vendors[p.vendorId].town}));

  function actor(headers, role) {
    const token = headers.get('Authorization')?.match(/^Bearer ([a-f0-9]{64})$/)?.[1];
    const session = token && state.sessions[token];
    const user = session && session.expires > Date.now() && state.users.find(u=>u.id===session.uid);
    check(user, 401, 'Fadlan gal koontadaada.');
    check(!role || user.role===role, 403, 'Ma lihid oggolaanshaha hawshan.');
    return {token, user};
  }

  async function handle(method, path, search, headers, data) {
    await load();
    const fin = await prepareFinancing();
    if (fin.owns(path)) {
      const token = headers.get('Authorization')?.match(/^Bearer ([a-f0-9]{64})$/)?.[1];
      const session = token && state.sessions[token];
      const user = session && session.expires > Date.now() && state.users.find(u=>u.id===session.uid);
      check(!token || user, 401, 'Fadlan gal koontadaada.');
      return fin.handle(method, path, user ? {id:user.id, role:user.role, email:user.email} : null, data);
    }
    if (path==='/api/campaigns' && method==='GET') return campaigns();
    if (path==='/api/products' && method==='GET') {
      const items = catalog().sort((a,b)=>a.name<b.name?-1:a.name>b.name?1:0);
      return search.get('summary')==='1' ? items.map(i=>({...i,hasPhoto:false})) : items.map(i=>({...i,photo:''}));
    }
    if (path==='/api/murabaha' && method==='GET') return {sample:true, ...sampleRequirements};
    if (method==='POST' && path==='/api/demo-phone/start') {
      const phone = text(data.phone, 16);
      check(/^\+[1-9]\d{6,14}$/.test(phone) && ['sms','whatsapp'].includes(data.channel), 400, 'Geli lambar telefoon oo sax ah.');
      const challenge = randomHex(12), code = String(100000 + crypto.getRandomValues(new Uint32Array(1))[0] % 900000);
      phoneChallenges.set(challenge, {phone, code, expires:Date.now()+5*60000, attempts:0});
      return {challenge, code, delivery:'simulated'};
    }
    if (method==='POST' && path==='/api/demo-phone/verify') {
      const entry = phoneChallenges.get(text(data.challenge, 40));
      check(entry && entry.attempts<5 && entry.expires>Date.now(), 400, 'Koodku wuu dhacay. Codso kood cusub.');
      entry.attempts++;
      check(entry.code===text(data.code, 6), 400, 'Koodku waa khaldan yahay.');
      phoneChallenges.delete(data.challenge);
      return {phone:entry.phone, verification:'simulated'};
    }
    if (path==='/api/finance-requests' && method==='POST') {
      const key=text(data.key,80,12), service=text(data.service,40), name=text(data.name,100), town=text(data.town,100);
      const phone=text(data.phone,25).replace(/[\s()-]/g,'');
      check(/^\+?\d{7,15}$/.test(phone), 400, 'Geli lambar telefoon oo sax ah.');
      check(services.some(s=>s.id===service), 400, 'Dooro adeeg sax ah.');
      const product = data.product ? text(data.product,80) : null;
      const previous = state.financeRequests.find(r=>r.key===key);
      if (previous) {
        check(previous.service===service && previous.product===product && previous.name===name && previous.phone===phone && previous.town===town, 409, 'Tixraacan hore ayaa loo isticmaalay.');
        return [201, {id:previous.id, delivery:'simulated', channels:['email','whatsapp']}];
      }
      check(!product || (service==='e-fursad' && catalog().some(p=>p.id===product)), 400, 'Dooro alaab E‑Fursad oo la heli karo.');
      const id = 'FM-'+randomHex(12).toUpperCase();
      state.financeRequests.push({id,key,service,product,name,phone,town,created:new Date().toISOString()});
      save();
      return [201, {id, delivery:'simulated', channels:['email','whatsapp']}];
    }
    if (path==='/api/login' && method==='POST') {
      const user = state.users.find(u=>u.email===text(data.email,160).toLowerCase());
      const valid = user && (await digest(text(data.password,128), user.salt, user.alg || 'pbkdf2'))===user.hash;
      check(valid, 401, 'Email-ka ama furaha waa khaldan yahay.');
      const token = randomHex(32);
      state.sessions[token] = {uid:user.id, expires:Date.now()+8*3600000};
      save();
      return {token, account:{id:user.id, role:user.role, email:user.email}};
    }
    if (path==='/api/logout' && method==='POST') { const {token}=actor(headers); delete state.sessions[token]; save(); return {ok:true}; }
    if (path==='/api/register' && method==='POST') {
      check(data.role==='customer', 400, 'Koontada iibiyaha waxaa laga sameeyaa dashboard-ka, ma aha nooca offline-ka.');
      const email = text(data.email,160).toLowerCase();
      check(/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email), 400, 'Email sax ah geli.');
      const pass = text(data.password,128,10);
      check(!state.users.some(u=>u.email===email), 409, 'Email-kan hore ayaa loo isticmaalay.');
      const salt = randomHex(16);
      state.users.push({id:randomHex(12), email, role:'customer', salt, alg:'sha256x', hash:await digest(pass, salt)});
      save();
      return [201, {ok:true}];
    }
    if (path==='/api/account' && method==='GET') { const {user}=actor(headers); return {id:user.id, role:user.role, email:user.email}; }
    if (path==='/api/orders' && method==='GET') {
      const {user} = actor(headers, 'customer');
      return state.orders.filter(o=>o.buyer===user.id).sort((a,b)=>a.created<b.created?1:-1)
        .map(o=>({id:o.id, product_name:o.product_name, cents:o.cents, created:o.created, status:o.status, vendor:vendors[o.vendor].name, town:vendors[o.vendor].town}));
    }
    if (path==='/api/orders' && method==='POST') {
      const {user} = actor(headers, 'customer');
      const productId = text(data.product,80), key = text(data.key,80,12);
      const repeat = state.orders.find(o=>o.buyer===user.id && o.key===key);
      if (repeat) {   // same tap repeated: return the first order
        check(repeat.product===productId, 409, 'Tixraaca codsigan hore ayaa loo isticmaalay.');
        return {id:repeat.id, product:repeat.product, product_name:repeat.product_name, cents:repeat.cents, status:repeat.status, fulfillment:'store_pickup'};
      }
      const product = state.products.find(p=>p.id===productId);
      check(product, 404, 'Alaabtan hadda lama heli karo.');
      check(product.stock>0, 409, 'Alaabtu way dhammaatay.');
      check(Number.isSafeInteger(data.expectedCents) && data.expectedCents===product.cents, 409, 'Qiimuhu wuu isbeddelay. Cusboonaysii liiska.');
      const order = {id:'EF-'+randomHex(12).toUpperCase(), buyer:user.id, vendor:product.vendorId, product:product.id, product_name:product.name, cents:product.cents, key, created:new Date().toISOString(), status:'pending'};
      product.stock--;
      state.orders.push(order);
      save();
      return {id:order.id, product:order.product, product_name:order.product_name, cents:order.cents, status:'pending', fulfillment:'store_pickup'};
    }
    if (path.startsWith('/api/vendor') || path.startsWith('/api/admin'))
      fail(404, 'Dashboard-yada shaqaalaha laguma heli karo nooca offline-ka.');
    fail(404, 'Boggan lama helin.');
  }

  return async function offlineFetch(url, init={}) {
    const u = new URL(url);
    const method = (init.method || 'GET').toUpperCase();
    const headers = new Headers(init.headers || {});
    let data = {};
    try {
      if (init.body) { try { data = JSON.parse(init.body); } catch { fail(400,'JSON khaldan.'); } }
      let result = await handle(method, u.pathname, u.searchParams, headers, data);
      let status = 200;
      if (Array.isArray(result) && typeof result[0]==='number') [status, result] = result;
      return new Response(JSON.stringify(result), {status, headers:{'Content-Type':'application/json'}});
    } catch (e) {
      if (!e.status) console.error(e);
      return new Response(JSON.stringify({error:e.status ? e.message : 'Khalad ayaa dhacay.'}), {status:e.status||500, headers:{'Content-Type':'application/json'}});
    }
  };
}

// In the offline build config.js sets MMIC_API_ORIGIN to OFFLINE_ORIGIN; route those requests here.
if (globalThis.MMIC_API_ORIGIN === OFFLINE_ORIGIN && typeof globalThis.fetch === 'function') {
  const offlineFetch = createOfflineApi();
  const realFetch = globalThis.fetch.bind(globalThis);
  globalThis.fetch = (input, init) => {
    const url = typeof input==='string' ? input : input.url;
    return url.startsWith(OFFLINE_ORIGIN + '/') ? offlineFetch(url, init) : realFetch(input, init);
  };
}
