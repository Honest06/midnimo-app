import {ui,tr,language} from './i18n.js';
import {esc} from './labels.js';
import {shopOpen,leadsToShop} from './features.js';

const fallback={title:'Maalgelinta Midnimo',copy:'Maalgelin waafaqsan Shareecada.',cta:'Eeg adeegyada',destination:'#services'};
const promotionsTitle='Dalabyo & Ogeysiisyo';
const sponsor=item=>(item.sponsored?'<span class="campaign-sponsored">'+ui('Xayeysiis')+'</span>':'')+
  // Version 20: time-limited (scheduled) campaigns carry their end date, so they read differently from standing banners.
  (item.ends?'<span class="campaign-scheduled">'+(language==='so'?'Olole xilliyeed · ilaa ':language==='ar'?'حملة محدودة · حتى ':'Scheduled campaign · until ')+esc(new Intl.DateTimeFormat(language==='so'?'en-GB':language,{dateStyle:'medium',timeZone:'Africa/Mogadishu'}).format(new Date(item.ends)))+'</span>':'');
const pauseWords={so:['Jooji wareegga','Sii wad wareegga'],en:['Pause slides','Play slides'],ar:['إيقاف التمرير','تشغيل التمرير']};
const destination=item=>esc(item.destination);
const imageUrl=item=>item.poster|| (globalThis.MMIC_API_ORIGIN||'')+'/api/campaign-photo/'+encodeURIComponent(item.id);
export function createCampaignView(view,fetchCampaigns,route){
  let items=JSON.parse(view.dataset.initialCampaigns||'[]');
  let paused=localStorage.getItem('mmic:carousel-paused')==='1';
  const selections={};
  const placement=()=>route()==='catalog'?'shop':'slider';
  let request;
  let refreshTimer;
  let expiryTimer;
  let startX,startY;
  let video;
  const reducedMotion=matchMedia('(prefers-reduced-motion: reduce)');
  // Banners turn by themselves every 8 seconds (v20: slower, and a Pause button stops it), but never while someone is touching,
  // focusing or pointing at them, nor with reduced motion.
  let lastInteraction=0,autoTimer;
  const preloaded=new Set();
  function stopVideo(){
    if(!video)return;
    video.pause();
    video.removeAttribute('src');
    video.load();
    video.remove();
    video=null;
  }
  function playVideo(){
    if(video||document.hidden||reducedMotion.matches)return;
    const picture=view.querySelector('.campaign-picture[data-video]');
    if(!picture)return;
    const player=document.createElement('video');
    video=player;
    player.muted=true;
    player.defaultMuted=true;
    player.playsInline=true;
    player.setAttribute('aria-hidden','true');
    player.className='campaign-video';
    player.addEventListener('playing',()=>player.classList.add('is-playing'));
    for(const event of ['waiting','pause','ended','error'])player.addEventListener(event,()=>player.classList.remove('is-playing'));
    player.src=picture.dataset.video;
    picture.append(player);
    player.play().catch(()=>{if(video===player)stopVideo();});
  }
  const active=placement=>items.filter(item=>item.placement===placement&&(!item.starts||Date.parse(item.starts)<=Date.now())&&(shopOpen||!leadsToShop(item.destination))&&(!item.ends||Date.parse(item.ends)>Date.now()));
  function paint(){
    const hero=view.querySelector('#campaign-hero');
    const promotions=view.querySelector('#home-promotions, #all-promotions');
    if(!hero)stopVideo();
    if(hero){
      const type=hero.classList.contains('shop-banner')?'shop':'slider';
      const slides=active(type);
      const shop=type==='shop',heading=shop?'h2':'h1';
      if(shop&&!slides.length){hero.replaceChildren();return;}
      const index=Math.max(0,slides.findIndex(item=>item.id===selections[type]));
      const slide=slides[index]||fallback;
      selections[type]=slide.id;
      let article=hero.querySelector('.campaign-slide');
      const content=JSON.stringify([slide,slides.map(item=>[item.id,item.title])]);
      if(!article||article.dataset.content!==content){
        stopVideo();
        const focused=hero.contains(document.activeElement)?document.activeElement.dataset.slideStep:undefined;
        hero.innerHTML='<section class="campaign-shell" aria-label="'+ui('Ololayaasha Midnimo')+'" aria-roledescription="carousel">'+
          '<article class="campaign-slide" aria-live="polite"><div>'+sponsor(slide)+'<'+heading+'>'+ui(slide.title)+'</'+heading+'><p>'+ui(slide.copy)+'</p>'+
          '<a class="primary" href="'+destination(slide)+'">'+ui(slide.cta)+'</a></div>'+
          (slide.id?'<div class="campaign-picture" '+(slide.video?'data-video="'+esc(slide.video)+'"':'')+'><span>'+ui('Sawir lama helin')+'</span></div>':'')+'</article>'+
          (slides.length>1?'<div class="campaign-controls"><button type="button" data-slide-step="-1" aria-label="'+ui('Ololihii hore')+'">‹</button>'+
          '<div class="campaign-dots">'+slides.map((item,i)=>'<button type="button" data-slide-index="'+i+'" aria-label="'+ui('Ololaha')+' '+(i+1)+': '+ui(item.title)+'" '+(i===index?'aria-current="true"':'')+'></button>').join('')+
          '</div><button type="button" data-slide-step="1" aria-label="'+ui('Ololaha xiga')+'">›</button>'+
          '<button type="button" class="campaign-pause" data-slide-pause aria-pressed="'+paused+'">'+(pauseWords[language]||pauseWords.en)[paused?1:0]+'</button></div>':'')+'</section>';
        article=hero.querySelector('.campaign-slide');
        article.dataset.content=content;
        if(shop)article.dataset.campaign=slide.id;
        if(slide.hasPhoto){
          const picture=article.querySelector('.campaign-picture');
          const image=new Image();
          image.alt=tr(slide.alt);
          image.addEventListener('load',()=>picture.querySelector('span')?.replaceWith(image),{once:true});
          image.src=imageUrl(slide);
        }
        for(const item of slides)if(item.hasPhoto&&!preloaded.has(item.id)){preloaded.add(item.id);new Image().src=imageUrl(item);}
        playVideo();
        if(focused)hero.querySelector('[data-slide-step="'+focused+'"]')?.focus({preventScroll:true});
      }
    }
    if(promotions){
      const all=active('promotions'),full=promotions.id==='all-promotions';
      const rows=full?all:all.slice(0,2);
      const markup='<section class="campaign-notices"><'+(full?'h1':'h2')+'>'+ui(promotionsTitle)+'</'+(full?'h1':'h2')+'>'+
        (rows.length?rows.map(item=>'<article class="promotion-banner'+(item.hasPhoto?' with-image':'')+'">'+
    (item.hasPhoto?'<div class="promotion-art"><img src="'+esc(imageUrl(item))+'" alt="'+ui(item.alt)+'" loading="lazy" width="360" height="180"></div>':'')+
    '<div class="promotion-copy">'+sponsor(item)+(item.sample?'<span class="demo-label">'+ui('Olole tijaabo ah')+'</span>':'')+
    '<h3>'+ui(item.title)+'</h3><p>'+ui(item.copy)+'</p>'+
    '<a href="'+destination(item)+'">'+ui(item.cta)+' <span aria-hidden="true">›</span></a></div></article>').join(''):'<p>'+ui('Hadda ma jiraan ogeysiisyo cusub.')+'</p>')+
        (!full&&all.length>rows.length?'<a class="campaign-all" href="#promotions">'+ui('Dhammaan dalabyada')+' →</a>':'')+'</section>';
      if(promotions.dataset.content!==markup){
        promotions.dataset.content=markup;
        promotions.innerHTML=markup;

      }
    }
  }
  function advance(value,relative){
    const type=placement(),slides=active(type);
    if(slides.length<2)return;
    const index=Math.max(0,slides.findIndex(item=>item.id===selections[type]));
    selections[type]=slides[(relative?index+value+slides.length:value)%slides.length].id;
    paint();
    if(!relative)view.querySelector('[data-slide-index="'+value+'"]')?.focus({preventScroll:true});
  }
  async function update(){
    if(request||document.hidden||!['home','promotions','catalog'].includes(route()))return;
    request=fetchCampaigns();
    try{items=await request;}catch{/* Keep unexpired campaigns and the built-in fallback. */}
    finally{request=null;paint();scheduleExpiry();}
  }
  function scheduleExpiry(){
    clearTimeout(expiryTimer);
    const ends=items.map(item=>Date.parse(item.ends)).filter(time=>time>Date.now());
    if(ends.length)expiryTimer=setTimeout(()=>{paint();scheduleExpiry();},Math.min(Math.min(...ends)-Date.now()+10,2147483647));
  }
  for(const type of ['pointerdown','keydown','focusin'])view.addEventListener(type,event=>{if(event.target.closest?.('#campaign-hero'))lastInteraction=Date.now();},{passive:true});
  function autoAdvance(){
    const hero=view.querySelector('#campaign-hero');
    if(!hero||paused||document.hidden||reducedMotion.matches||Date.now()-lastInteraction<9000)return;
    if(hero.contains(document.activeElement)||hero.matches(':hover'))return;
    advance(1,true);
  }
  view.addEventListener('click',event=>{
    const control=event.target.closest('#campaign-hero button');
    if(!control)return;
    if('slidePause' in control.dataset){
      paused=!paused;localStorage.setItem('mmic:carousel-paused',paused?'1':'0');
      control.setAttribute('aria-pressed',String(paused));control.textContent=(pauseWords[language]||pauseWords.en)[paused?1:0];
      if(paused)stopVideo();
      return;
    }
    const {slideStep,slideIndex}=control.dataset;
    advance(Number(slideStep??slideIndex),slideStep!==undefined);
  });
  view.addEventListener('keydown',event=>{
    if(!event.target.closest('#campaign-hero')||!['ArrowLeft','ArrowRight'].includes(event.key))return;
    event.preventDefault();
    const step=(event.key==='ArrowLeft'?-1:1)*(language==='ar'?-1:1);
    advance(step,true);
    view.querySelector('[data-slide-step="'+step+'"]')?.focus({preventScroll:true});
  });
  view.addEventListener('touchstart',event=>{
    const touch=event.touches[0];
    startX=event.target.closest('.campaign-slide')&&event.touches.length===1?touch.clientX:null;
    startY=touch.clientY;
  },{passive:true});
  view.addEventListener('touchend',event=>{
    if(startX==null)return;
    const touch=event.changedTouches[0],x=touch.clientX-startX,y=touch.clientY-startY;
    startX=null;
    if(Math.abs(x)>40&&Math.abs(x)>Math.abs(y)*1.4)advance((x<0?1:-1)*(language==='ar'?-1:1),true);
  },{passive:true});
  document.addEventListener('visibilitychange',()=>{
    if(document.hidden)stopVideo();
    else{playVideo();update();}
  });
  reducedMotion.addEventListener('change',()=>{if(reducedMotion.matches)stopVideo();else playVideo();});
  window.addEventListener('online',update);
  return {leave:stopVideo,show(){paint();scheduleExpiry();update();refreshTimer??=setInterval(update,15000);autoTimer??=setInterval(autoAdvance,8000);}};
}
