export const so = {
  brand:'Midnimo Microfinance', home:'Bogga hore', catalog:'E‑Fursad', about:'Ku saabsan', orders:'Dalabyadayda',
  services:'Adeegyada', branches:'Laamaha', contact:'Nala soo xiriir', login:'Gal koontada', logout:'Ka bax',
  all:'Dhammaan', stock:'Kaydka', available:'Waa la heli karaa', soldOut:'Way dhammaatay', retail:'Qiimaha dukaanka',
  buy:'Hadda iibso', finance:'Codso E‑Murabaha', pickup:'Ka qaado dukaanka iibiyaha', reference:'Tixraaca dalabka',
  requirements:'Shuruudaha', documents:'Dukumentiyada', sample:'Qoraal tijaabo ah · Sugaya ansixinta Midnimo',
  branchChoose:'Dooro magaalada kuugu dhow', defaultBranch:'Dhammaan laamaha',
  pending:'Sugaya iibiyaha', approved:'La ansixiyey', rejected:'La diiday', confirmed:'Iibiyuhu xaqiijiyey',
  collected:'Dukaanka ayaa laga qaatay', draft:'Qabyo', submitted:'Dib-u-eegis',
  categories:{phones:'Telefoonnada',laptops:'Laptop-yada',tvs:'TV-yada',fridges:'Tallaagadaha',washers:'Mashiinnada dharka',appliances:'Qalab kale'},
  demo:'Nooc tijaabo ah', email:'Email', password:'Furaha sirta', signup:'Isdiiwaangeli',
  error:'Wax baa qaldamay. Mar kale isku day.', empty:'Wax natiijo ah lama helin.',
};
export const currency = cents => new Intl.NumberFormat('en-US',{style:'currency',currency:'USD'}).format(cents/100);
export const esc = value => String(value??'').replace(/[&<>"']/g, x=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[x]));
export function imageSrc(value) {
  return /^(?:\/assets\/[a-z0-9-]+\.(?:jpg|webp|png)|data:image\/(?:jpeg|png|webp);base64,[A-Za-z0-9+/=]+)$/.test(value||'') ? esc(value) : '';
}
export function getAuth(scope) {
  const key='mmic:'+scope;
  return {
    get:()=>JSON.parse(sessionStorage.getItem(key)||'null'),
    set:value=>value?sessionStorage.setItem(key,JSON.stringify(value)):sessionStorage.removeItem(key),
  };
}
export async function api(auth,path,{method='GET',data}={}) {
  const token=auth.get()?.token;
  const headers={};
  if(token)headers.Authorization='Bearer '+token;
  if(data!==undefined)headers['Content-Type']='application/json';
  const res=await fetch((globalThis.MMIC_API_ORIGIN||'')+'/api/'+path,{method,headers,body:data===undefined?undefined:JSON.stringify(data)});
  const json=await res.json();
  if(!res.ok)throw Object.assign(new Error(json.error||so.error),{status:res.status});
  return json;
}


export function photoMarkup(value, category, alt="") {
  const src=imageSrc(value);
  return src?'<span class="photo-frame"><img alt="'+esc(alt)+'" src="'+src+'" loading="lazy"></span>':'<span>Sawir lama soo gelin</span>';
}
