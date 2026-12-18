import {api,esc} from './labels.js';
import {ui,tr} from './i18n.js';

const countries=[['252','Soomaaliya'],['254','Kenya'],['251','Itoobiya'],['253','Jabuuti'],['256','Uganda'],['255','Tansaaniya'],['971','Imaaraadka Carabta'],['','Dal kale']];
const countryRegions=[
  ['252',2.03,45.31,1.15],['252',9.56,44.06,0.6],['252',8.40,48.48,0.75],
  ['252',5.15,46.97,0.95],['252',-0.36,42.55,0.6],
  ['254',-1.29,36.82,1.4],['251',9.03,38.74,1.3],['253',11.58,43.14,0.45],
  ['256',0.32,32.58,1],['255',-6.8,39.28,1],['971',25.2,55.27,0.75],
];
const anonymous={get:()=>null};
const steps=['Waddanka iyo telefoonka','Xaqiiji lambarka','Magaca iyo magaalada'];
const button=label=>'<button class="primary">'+ui(label)+'</button>';

export function mountOnboarding(root,save){
  let state;
  function show(step,fields){
    state.step=step;
    root.innerHTML='<div class="setup-flow"><header class="setup-heading"><div class="setup-progress" aria-label="'+ui('Tallaabada')+' '+step+' / 3">'+
      steps.map((label,index)=>'<span class="'+(index<step?'complete':'')+'" aria-hidden="true"></span>').join('')+'</div>'+
      '<p>'+ui('Tallaabada')+' '+step+' / 3</p><h1>'+ui('Ku bilow Midnimo')+'</h1></header>'+
      '<form id="onboarding" class="setup-form"><h2>'+ui(steps[step-1])+'</h2>'+fields+'<p class="form-status" role="status"></p></form></div>';
  }
  function phoneStep(){
    show(1,'<p class="setup-note">'+ui('Waxaan goobta kaaga soo jeedinaynaa waddanka. Waad beddeli kartaa.')+'</p>'+
      '<div class="setup-phone" dir="ltr"><label>'+ui('Waddanka')+'<select name="country">'+countries.map(([prefix,name])=>
        '<option value="'+prefix+'" '+(state.country===prefix?'selected':'')+'>'+ui(name)+(prefix?' (+'+prefix+')':'')+'</option>').join('')+'</select></label>'+
      '<label>'+ui('Lambarka telefoonka')+'<input name="phone" type="tel" autocomplete="tel" inputmode="tel" maxlength="25" required value="'+esc(state.rawPhone)+'"></label></div>'+
      '<fieldset><legend>'+ui('Habka lagu helo koodka')+'</legend><label><input type="radio" name="channel" value="sms" checked> SMS</label>'+
      '<label><input type="radio" name="channel" value="whatsapp"> WhatsApp</label></fieldset>'+
      button('Hel koodka tijaabada')+'<a class="setup-alternate" href="#home">'+ui('Hadda ka gudub')+'</a>');
    if(!isSecureContext||!navigator.geolocation||state.locationRequested)return;
    state.locationRequested=true;
    const active=state;
    navigator.geolocation.getCurrentPosition(({coords})=>{
      if(state!==active||state.step!==1||!root.querySelector('#onboarding'))return;
      state.location={latitude:+coords.latitude.toFixed(2),longitude:+coords.longitude.toFixed(2)};
      const suggestion=countryRegions.find(([,lat,lon,radius])=>Math.hypot(coords.latitude-lat,coords.longitude-lon)<radius)?.[0];
      if(suggestion&&!state.countryChanged){
        state.country=suggestion;
        root.querySelector('[name=country]').value=suggestion;
      }
    },()=>{}, {timeout:8000,maximumAge:0,enableHighAccuracy:false});
  }
  root.addEventListener('input',event=>{
    const input=event.target;
    if(input.id!=='setup-code')return;
    input.value=input.value.replace(/[٠-٩۰-۹]/g,digit=>String(digit.charCodeAt(0)%16)).replace(/[^0-9]/g,'').slice(0,6);
    input.form.querySelectorAll('.setup-code-cells span').forEach((cell,index)=>{
      cell.textContent=input.value[index]||'';
      cell.classList.toggle('next',index===input.value.length);
    });
  });
  root.addEventListener('change',event=>{
    if(event.target.matches('#onboarding [name=country]')){state.countryChanged=true;state.country=event.target.value;}
  });
  root.addEventListener('click',event=>{
    if(event.target.closest('#onboarding [data-restart-phone]'))phoneStep();
  });
  root.addEventListener('submit',async event=>{
    if(event.target.id!=='onboarding')return;
    event.preventDefault();
    const active=state,form=event.target;
    const submit=form.querySelector('button.primary'),status=form.querySelector('[role=status]');
    if(submit.disabled)return;
    submit.disabled=true;
    const data=Object.fromEntries(new FormData(form));
    try{
      if(state.step===1){
        state.rawPhone=data.phone;
        state.country=data.country;
        const raw=data.phone.replace(/[\s()-]/g,'');
        const phone=raw.startsWith('+')?raw:'+'+data.country+raw.replace(/^0/,'');
        if(!raw.startsWith('+')&&!data.country)throw Error('Geli lambar telefoon oo sax ah.');
        const result=await api(anonymous,'demo-phone/start',{method:'POST',data:{phone,channel:data.channel}});
        if(state!==active||!form.isConnected)return;
        state.challenge=result.challenge;
        show(2,'<p class="setup-number" dir="ltr">'+esc(phone.slice(0,4)+' •••• '+phone.slice(-2))+'</p>'+
          '<p class="setup-demo-note">'+ui('Kood tijaabo ah. SMS ama WhatsApp dhab ah lama dirin.')+' <strong id="demo-code" dir="ltr">'+esc(result.code)+'</strong></p>'+
          '<label for="setup-code">'+ui('Koodka lixda lambar')+'</label><div class="setup-code" dir="ltr"><div class="setup-code-cells" aria-hidden="true">'+
          '<span></span>'.repeat(6)+'</div><input id="setup-code" name="code" type="text" inputmode="numeric" maxlength="6" pattern="[0-9]{6}" autocomplete="one-time-code" required></div>'+
          button('Xaqiiji lambarka')+'<button type="button" class="quiet setup-alternate" data-restart-phone>'+ui('Ku noqo lambarka')+'</button>');
      }else if(state.step===2){
        const result=await api(anonymous,'demo-phone/verify',{method:'POST',data:{challenge:state.challenge,code:data.code}});
        if(state!==active||!form.isConnected)return;
        state.phone=result.phone;
        show(3,'<label>'+ui('Magaca oo buuxa')+'<input name="name" autocomplete="name" required maxlength="100"></label>'+
          '<label>'+ui('Magaalada')+'<input name="town" autocomplete="address-level2" required maxlength="100"></label>'+button('Dhammee diiwaangelinta'));
      }else{
        if(!data.name.trim()||!data.town.trim())throw Error('Hubi xogta foomka.');
        save({name:data.name.trim(),town:data.town.trim(),phone:state.phone,country:state.country,location:state.location,verification:'simulated'});
        location.hash='home';
      }
    }catch(error){status.textContent=tr(error.message);}
    finally{submit.disabled=false;}
  });
  return {open(){state={country:'252'};phoneStep();}};
}
