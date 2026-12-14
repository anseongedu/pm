'use strict';
const $=q=>document.querySelector(q), $$=q=>Array.from(document.querySelectorAll(q));
const app=$('#app'), panel=$('#panel');
const key='bloom.lia.v3.'+location.pathname.replace(/[^/]*$/,'');
let storage=true,toastClock;
function load(k,fallback){try{return JSON.parse(localStorage.getItem(key+k))??fallback}catch{storage=false;return fallback}}
function keep(k,v){
 try{localStorage.setItem(key+k,JSON.stringify(v))}
 catch{storage=false;toast('기기에 저장할 수 없어요. 설정에서 파일로 보관해 주세요.')}
}
function save(){keep('now',s)}
function valid(x){
 const num=(v,top=1e8)=>Number.isInteger(v)&&v>=0&&v<=top;
 const list=(a,max,len)=>Array.isArray(a)&&(len==null||a.length===len)&&a.every(t=>num(t,max));
 const ids=a=>Array.isArray(a)&&a.every(t=>typeof t==='string'&&Object.hasOwn(activities,t));
 const record=(r,i)=>r&&r.m===x.m-i-1&&num(r.dress,dresses.length-1)&&num(r.fit,1)
  &&typeof r.skip==='boolean'&&ids(r.ids)&&r.ids.length===(r.skip?0:3)&&list(r.stats,1e7,4)
  &&[r.energy,r.bond,r.gold].every(Number.isInteger)&&num(r.stars,3)
  &&(!r.event||(Array.isArray(r.event)&&r.event.length===3&&r.event.every(t=>typeof t==='string')))
  &&(!r.unlock||(Array.isArray(r.unlock)&&r.unlock.every(t=>scenery.includes(t))))
  &&(!r.fair||(num(r.fair.k,3)&&typeof r.fair.name==='string'&&num(r.fair.prize)&&num(r.fair.value)&&num(r.fair.goal)));
 return x?.v===3&&num(x.m,LIMIT)&&num(x.gold)&&num(x.room,5)&&num(x.energy,100)&&num(x.bond,100)&&num(x.fit,1)
 &&list(x.visited,milestones.length-1)&&list(x.skill,1e7,4)&&list(x.bag,1e6,8)&&list(x.owned,dresses.length-1)&&x.owned.includes(x.dress)&&num(x.inactive)&&num(x.wins,16)
 &&Array.isArray(x.log)&&x.log.length===x.m&&x.log.every(record)
 &&Array.isArray(x.plan)&&x.plan.length===3&&ids(x.plan.filter(v=>v!==null))&&ids(x.last)&&[0,3].includes(x.last.length)
 &&Array.isArray(x.trips)&&x.trips.every(t=>rooms.slice(2).includes(t))&&x.times&&ids(Object.keys(x.times))&&list(Object.values(x.times),144)
 &&typeof x.free==='boolean'&&(x.pending===null||(x.m>0&&x.pending===x.m-1&&!!sceneEvent(x.pending)))&&(x.m===48?num(x.end,endings.length-1):x.end===null)
}
const saved=load('now',null);
let s=valid(saved)?saved:fresh();
let config=Object.assign({music:true,volume:50,detail:1,breath:2,blink:true,fx:true,motion:!matchMedia('(prefers-reduced-motion: reduce)').matches,fast:false},load('config',{}));
let archive=load('ends',[]);
if(!Array.isArray(archive))archive=[];
let mode='',closer='',line='',picture=0,categoryIndex=0,index=0,rack=0,style=0,select=0,kind=0,tab=0;
let audio,returnFocus,anim=null,calCount=0,starCount=0,clicks=0;
function note(freq,time,vol=.038,life=.63){
 if(!audio||!freq||document.hidden)return;
 const g=audio.createGain(),o=audio.createOscillator(); o.type='sine';o.frequency.value=freq;
 o.connect(g);g.connect(audio.destination);const t=audio.currentTime+time;
 g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(vol,t+.019);g.gain.exponentialRampToValueAtTime(.00001,t+life);
 o.start(t);o.stop(t+life+.02);
}
function unlock(){try{if(!audio)audio=new (window.AudioContext||window.webkitAudioContext)();if(audio.state==='suspended'||audio.state==='interrupted')audio.resume().catch(()=>{})}catch{}}
function chord(arr=[659,880,1047],v=.034){if(config.fx)arr.forEach((n,i)=>note(n,.113*i,v))}
// 6/8박자 원곡 '봄을 모으는 방'. 음원은 사용자가 게임을 만진 뒤 한 번만 준비한다.
const themeSource='spring.mp3?v=31hd';
let track,trackGain,started=false,playing=false;
const musicLabel=()=>config.music&&started?'음악 끄기':'음악 켜기';
function updateSound(){
 const node=$('[data-do="sound"]');
 if(node){
  node.innerHTML=svg(config.music&&started?'sound':'mute');
  node.setAttribute('aria-label',musicLabel());node.title=musicLabel();
  node.classList.toggle('nowPlaying',playing);
 }
 const label=$('#songLabel');
 if(label)label.textContent=config.music?(playing?'재생 중':'재생 준비 중'):'꺼짐';
 const toggle=$('[data-do="pref:music"]');if(toggle)toggle.setAttribute('aria-pressed',String(config.music))
}
function changeVolume(){
 const v=.92*Math.pow(config.volume/100,1.38);
 if(trackGain)trackGain.gain.setTargetAtTime(v,audio.currentTime,.028);
 else if(track)track.volume=v
}
function music(){
 if(!config.music||document.hidden){
  if(track)track.pause();
  playing=false;updateSound();return
 }
 if(!track){
  track=new Audio();track.preload='none';track.loop=true;track.setAttribute('playsinline','');
  track.addEventListener('playing',()=>{playing=true;updateSound()});
  track.addEventListener('pause',()=>{playing=false;updateSound()});
  track.src=themeSource;
  if(audio&&!(location.protocol==='file:'&&themeSource.startsWith('spring.'))){
   try{
    const bus=audio.createGain(),source=audio.createMediaElementSource(track);
    source.connect(bus);bus.connect(audio.destination);trackGain=bus;
    bus.gain.value=0;
   }catch{}
  }
 }
 started=true;changeVolume();updateSound();
 track.play().catch(e=>{
  if(e.name==='AbortError'||!config.music||document.hidden)return;
  started=playing=false;updateSound();
  toast(e.name==='NotAllowedError'?'소리 버튼을 눌러 음악을 시작해 주세요.':'음악을 열지 못했어요. 음원 파일을 확인해 주세요.')
 })
}
document.addEventListener('input',e=>{
 if(e.target.id!=='volume')return;
 config.volume=Number(e.target.value);$('#volumeValue').textContent=config.volume+'%';
 const on=config.volume>0;
 if(config.music!==on||!started){config.music=on;if(on)unlock();music()}else changeVolume();
 keep('config',config)
});
function toast(t){const z=$('#notice');(panel.open?panel:document.body).append(z);clearTimeout(toastClock);z.textContent=t;z.classList.add('up');toastClock=setTimeout(()=>z.classList.remove('up'),2250)}
const draw={
 close:'<path d="m6 6 12 12M6 18 18 6"/>',
 next:'<path d="m9 6 6 6-6 6"/>', back:'<path d="m15 6-6 6 6 6"/>',
 yes:'<path d="m4 12 5 5L20 6"/>',
 sound:'<path d="M3 9h4l5-4v14l-5-4H3zM16 8q4 4 0 8m3-11q7 7 0 14"/>',
 mute:'<path d="M3 9h4l5-4v14l-5-4H3zM16 10l5 5m0-5-5 5"/>',
 gear:'<path d="m10 3 .6-1h2.8l.8 2.1 1.8.8 2.1-.9 2 2-1 2 .9 2 2 .7v2.7l-2.1.7-.9 1.9 1 2-2 2-2.2-.9-1.8.9-.7 2h-2.8l-.7-2-1.9-.9-2.1.9-2-2 .9-2-.8-1.9-2-.7v-2.8l2-.6.8-2-.9-2 2-2 2.1.9 1.9-.8z"/><circle cx="12" cy="12" r="3.6"/>',
 camera:'<path d="M4 7h3l2-3h6l2 3h3q2 0 2 2v9q0 2-2 2H4q-2 0-2-2V9q0-2 2-2z"/><circle cx="12" cy="13" r="4"/>',
 spark:'<path d="M10 3q1 8 8 9-7 1-8 9-1-8-8-9 7-1 8-9Zm8 0v6m-3-3h6"/>',
 crown:'<path d="M5 18 3 7l5 4 4-7 4 7 5-4-2 11Zm1 3h12"/><path d="M12 13v1"/>',
 lock:'<rect x="5" y="10" width="14" height="11" rx="2"/><path d="M8 10V7a4 4 0 1 1 8 0v3m-4 4v2"/>',
 heart:'<path fill="currentColor" stroke="none" d="M12 21C6 17 1 13 1 8a5.8 5.8 0 0 1 11-2 5.8 5.8 0 0 1 11 2c0 5-5 9-11 13"/>',
 bolt:'<path fill="currentColor" d="m13 2-9 12h7l-1 8 10-13h-8l1-7Z"/>',
 reset:'<path d="M3 5v6h6M3 11a9 9 0 1 1 1 6"/>',
 down:'<path d="M12 3v12m-5-5 5 5 5-5M4 16v4h16v-4"/>',
 play:'<path fill="currentColor" d="m7 4 12 8-12 8z"/>',
 book:'<path d="M3 5q5-2 9 1 4-3 9-1v14q-5-2-9 1-4-3-9-1Zm9 1v14"/>',
 plus:'<path d="M4 12h16m-8-8v16"/>',
 help:'<circle cx="12" cy="12" r="9"/><path d="M9 9a3 3 0 1 1 4 2.7c-1 .5-1 1.1-1 2m0 3h.01"/>',
 arrow:'<path d="M3 12h18m-7-7 7 7-7 7"/>'
};
const svg=n=>`<svg class="svg" aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round">${draw[n]}</svg>`;
const leaf='<svg class="leaf" aria-hidden="true" viewBox="0 0 59 23"><path d="M2 18Q22 22 52 10M19 18q7 0 13-10M42 14l8 4" fill="none" stroke="currentColor" stroke-width="1.5"/><path d="M34 10Q30 3 44 2Q39 10 34 10M21 17q-7-8-15-6 4 6 15 6M45 16q5 0 9 6-6-1-9-6M53 6l4 4-4 4-4-4z" fill="currentColor"/></svg>';
const ornate=t=>leaf+'<span>'+t+'</span>'+leaf;
const packedArt=typeof LiaArt!=='undefined';
const art=n=>packedArt?LiaArt.get(n):'art/'+n+'.webp';
const img=(n,c='',alt='',lazy=false)=>`<img class="${c}" src="${art(n)}" draggable="false" alt="${alt}" ${lazy?'loading="lazy"':''}>`;
const ic=n=>img('i'+n,'icon');
const btn=(cmd,label,c='',attrs='')=>`<button type="button" data-do="${cmd}" class="${c}" ${attrs}>${label}</button>`;
const press=(v)=>'aria-pressed="'+!!v+'"';
const aria=t=>'aria-label="'+t+'" title="'+t+'"';
const round=(cmd,g,t,c='')=>btn(cmd,svg(g),'circle '+c,aria(t));
const go=(cmd,text,ok=true,more='')=>btn(cmd,text,'go '+more,ok?'':'disabled');
const small=(cmd,text,ok=true)=>btn(cmd,text,'small',ok?'':'disabled');
const seg=(cmd,names,sel)=>`<div class="seg">${names.map((a,i)=>btn(cmd+':'+i,a,i===sel?'hot':'',press(i===sel))).join('')}</div>`;
// 모든 화면과 사진은 머리부터 발끝까지 같은 비율과 중심점을 쓴다.
const spriteWidth=.72;
function illustration(d,fit,m){
 const variant=age(m)>=18?altClothes.indexOf(d):-1;
 const k=variant<0?d:dresses.length+variant;
 const key=(variant<0?'dress':'grown')+d+'-'+fit;
 const [w,h,top,bottom,cx]=artBounds[k][fit];
 const height=bottom-top;
 const face=age(m)<20&&(d<10||age(m)<18&&altClothes.includes(d))?'smile'+(age(m)-16):'';
 return {key,w,h,top,bottom,cx,height,face,pose:2*k+fit};
}
const wardrobe=(d=s.dress,fit=s.fit,c='figure',lazy=false,m=s.m)=>{
 const z=illustration(d,fit,m),width=z.height*spriteWidth;
 const pct=v=>(v*100).toFixed(6)+'%';
 const box='--fc:'+pct(z.cx/z.w)+';left:'+pct(.5-z.cx/width)+';top:'+pct(-z.top/z.height)+';width:'+pct(z.w/width)+';height:'+pct(z.h/z.height);
 const id=packedArt&&lazy?'tile_'+z.key:z.key;
 const image=packedArt&&!LiaArt.has(id)
  ?'<img class="tailored" data-paint="'+id+'" alt="리아 · '+dresses[d][0]+'" draggable="false">'
  :img(id,'tailored','리아 · '+dresses[d][0],lazy);
 const expression=z.face?img(z.face,'yearFace','',lazy):'';
 return '<span class="'+c+'"><span class="layers" data-pose="'+z.pose+'" data-face="'+(z.face?Number(z.face.slice(-1)):-1)+'" style="'+box+'">'+image+expression+'</span></span>'
};
// 레이어를 휴대폰의 실제 화소 수에 맞춰 한 번에 합성한다.
// 기존 그림은 화면 준비가 끝날 때까지, 또 캔버스를 읽을 수 없을 때 그대로 표시된다.
function renderCutout(body,face,center,w,h,level){
 const surface=document.createElement('canvas');
 surface.width=w;surface.height=h;
 const g=surface.getContext('2d',{willReadFrequently:true});
 g.imageSmoothingEnabled=true;g.imageSmoothingQuality='high';
 g.drawImage(body,0,0,w,h);
 if(face){
  const r=Math.round(w*.375),tmp=document.createElement('canvas');tmp.width=tmp.height=r;
  const c=tmp.getContext('2d'),m=r/2,fade=c.createRadialGradient(m,m,m*.75,m,m,m);
  c.imageSmoothingQuality='high';c.drawImage(face,0,0,r,r);
  fade.addColorStop(0,'#000');fade.addColorStop(1,'#0000');
  c.globalCompositeOperation='destination-in';c.fillStyle=fade;c.fillRect(0,0,r,r);
  g.drawImage(tmp,Math.round(w*center-m),Math.round(h/24));
 }
 if(!level)return surface;
 // 색 번짐을 피하려고 명도 차에만 선명도를 적용한다. 투명한 경계와 종이 질감은 보존한다.
 const frame=g.getImageData(0,0,w,h),rgba=frame.data, l=new Uint8Array(w*h);
 for(let q=0,p=0;q<l.length;q++,p+=4)l[q]=(rgba[p]*54+rgba[p+1]*183+rgba[p+2]*19+128)>>8;
 const a=level===1 ? .60 : .92,b=level===1 ? .19 : .30;
 const stride=Math.min(3,Math.max(1,Math.round(.85*h/body.naturalHeight))),row=stride*w;
 const contrast=level===1?1.065:1.10,step=Math.max(2*stride,h>1650?3:2),off=w*step;
 for(let y=step;y<h-step;y++){
  for(let q=y*w+step,stop=(y+1)*w-step;q<stop;q++){
   const p=q*4;
   if(rgba[p+3]<150)continue;
   const light=l[q];
   let edge=0;
   if(rgba[p-4*step+3]>150&&rgba[p+4*step+3]>150&&rgba[p-4*off+3]>150&&rgba[p+4*off+3]>150){
    const fine=(l[q-stride]+l[q+stride]+l[q-row]+l[q+row])*.25;
    const soft=(l[q-step]+l[q+step]+l[q-off]+l[q+off])*.25;
    const x=a*(light-fine)+b*(light-soft);
    edge=Math.max(-24,Math.min(19,x))*Math.min(1,Math.abs(x)/3);
   }
   const boost=edge+(light-158)*(contrast-1);
   rgba[p]+=boost;rgba[p+1]+=boost;rgba[p+2]+=boost;
  }
 }
 g.putImageData(frame,0,0);
 return surface
}
// Only the frontmost, full-size appearance owns a real-time canvas.
function liveLayer(){
 return panel.open?panel.querySelector('.fitting .layers,.zoom .layers,.photo .layers,.endArt .layers,.sampleLook .layers'):app.querySelector('.stand .layers');
}
function syncLive(){
 if(typeof Lia!=='undefined')Lia.mount(liveLayer(),config);
}
// Keep the last complete image until the matching expression AND dress are ready.
// This also stops the buy button from acting on an outfit the player hasn't seen.
function prepareLook(previous,next){
 if(!next)return;
 const host=next.closest('.fitting,.zoom');
 const button=host&&panel.querySelector('[data-do="wear"],[data-do="wearZoom"]');
 if(button&&!button.disabled){button.disabled=true;button.dataset.waitForLook=''}
 if(host){
  host.querySelector('.waiting')?.remove();
  host.insertAdjacentHTML('beforeend','<span class="paper waiting">옷을 준비하고 있어요…</span>');
 }
 if(!previous)return;
 const prior=previous.parentElement?.querySelector('.bridge')||previous.querySelector('canvas.still');
 if(!prior)return;
 if(prior.classList.contains('still')){
  prior.style.cssText=previous.style.cssText;
  prior.className='bridge';
 }
 next.parentElement.prepend(prior);
}
function revealLook(layer){
 if(layer.hasAttribute('data-loaded'))return;
 layer.dataset.loaded='';
 layer.parentElement.querySelector('.bridge')?.remove();
 const host=layer.closest('.fitting,.zoom');
 if(host){
  host.querySelector('.waiting')?.remove();
  const button=panel.querySelector('button[data-wait-for-look]');
  if(button){button.disabled=false;delete button.dataset.waitForLook}
 }
}
async function requestPainting(body){
 if(!body?.dataset.paint||body.dataset.fetching)return;
 const id=body.dataset.paint;
 body.dataset.fetching='1';
 try{
  const src=await LiaArt.fetchPack(id);
  if(!body.isConnected)return;
  delete body.dataset.paint;
  body.src=src;
 }catch{
  if(!body.isConnected)return;
  delete body.dataset.fetching;
  if(id.startsWith('tile_')){
   body.dataset.paint=id.slice(5);return requestPainting(body)
  }
  body.dispatchEvent(new Event('error'));
 }
}
function paintLayer(layer){
 if(!layer?.isConnected)return;
 const tiny=layer.closest('.dressTile,.recordHead');
 const body=layer.querySelector('.tailored'),face=layer.querySelector('.yearFace');
 if(body?.dataset.paint){requestPainting(body);return}
 if(!body?.complete||!body.naturalWidth||(face&&!face.complete))return;
 if(face&&!face.naturalWidth){face.remove();layer.dataset.face='-1';return paintLayer(layer)}
 revealLook(layer);
 if(tiny&&!config.detail)return;
 const box=layer.getBoundingClientRect();
 if(box.width<1||box.height<1)return;
 // 너비만 반올림하면 양 끝이 서로 다른 화소에 걸려 브라우저가 한 번 더 확대할 수 있다.
 const dpi=window.devicePixelRatio||1;
 const density=Math.min(tiny?Math.min(2,dpi):Math.max(1.5,dpi),Math.sqrt(2450000/(box.width*box.height)),2770/box.height);
 const px=x=>Math.round(x*density);
 const w=px(box.right)-px(box.left),h=px(box.bottom)-px(box.top);
 const tag=[w,h,config.detail].join('-');
 if(tag===layer.dataset.ready)return;
 try{
  const center=parseFloat(layer.style.getPropertyValue('--fc'))/100;
  const canvas=renderCutout(body,face,center,w,h,config.detail);
  canvas.setAttribute('aria-hidden','true');
  canvas.className='still';
  const old=layer.querySelector('canvas.still');
  if(old)old.replaceWith(canvas);else layer.append(canvas);
  layer.dataset.ready=tag;
  if(!tiny&&layer===liveLayer())syncLive();
 }catch{
  // 로컬 파일을 직접 열어 픽셀 접근이 제한되는 경우에는 원본 레이어를 유지한다.
  layer.removeAttribute('data-ready');
 }
}
function focusArt(root){
 const layers=root.querySelectorAll('.layers');
 for(const img of root.querySelectorAll('img[data-paint]'))requestPainting(img);
 syncLive();
 if(!layers.length)return;
 requestAnimationFrame(()=>{
  for(const layer of layers)paintLayer(layer);
  syncLive();
 });
}
document.addEventListener('error',e=>{
 const el=e.target;
 if(!(el instanceof HTMLImageElement)||!el.isConnected||!el.parentElement?.matches('.layers'))return;
 const layer=el.parentElement;
 if(!el.dataset.retried){
  el.dataset.retried='1';
  setTimeout(()=>{if(el.isConnected){if(el.dataset.paint)requestPainting(el);else el.src=el.getAttribute('src')}},260);
  return
 }
 if(el.matches('.yearFace')){
  el.remove();layer.dataset.face='-1';paintLayer(layer);return
 }
 const host=layer.closest('.fitting,.zoom,.stand,.photo,.sampleLook,.endArt');
 if(host){
  host.querySelector('.waiting')?.remove();
  if(host.matches('.stand')){
   if(!app.querySelector('.retryMain'))app.querySelector('.theatre').insertAdjacentHTML('beforeend',btn('retryLook','리아 다시 불러오기','waiting paper retry retryMain'))
  }else host.insertAdjacentHTML('beforeend',btn('retryLook','그림 다시 불러오기','waiting paper retry'))
 }
},true);
document.addEventListener('load',e=>{
 const el=e.target;
 if(el instanceof HTMLImageElement&&el.parentElement?.classList.contains('layers'))paintLayer(el.parentElement);
},true);
let redraw;
function refocus(){
 clearTimeout(redraw);
 redraw=setTimeout(()=>focusArt(document),95);
}
window.addEventListener('resize',refocus,{passive:true});
panel.addEventListener('animationend',e=>{if(e.animationName==='openWin')focusArt(panel)});
app.addEventListener('transitionend',e=>{
 if(e.propertyName==='height'&&e.target.matches('.stand')){
  paintLayer(e.target.querySelector('.layers'));
  e.target.classList.remove('focusing')
 }
});

const portrait=(m=s.m)=>img('face'+(age(m)-16),'portrait','리아 '+age(m)+'세');
const amount=n=>n.toLocaleString('ko-KR')+' G';
const money=()=>s.free?'∞ G':amount(s.gold);
const coins=()=>`<span class="coins">${ic(5)}${money()}</span>`;
const finished=()=>s.m===LIMIT;
const meter=(val,total,c)=>`<span class="bar" style="--color:${c}"><b style="width:${limit(val/total*100)}%"></b></span>`;
const vitality=(x)=>`<div class="vital">${svg('bolt')}체력${meter(x.energy,100,'#62af9f')}<b>${x.energy}</b></div><div class="vital love">${svg('heart')}유대${meter(x.bond,100,'#e06887')}<b>${x.bond}</b></div>`;
const stats=(x=s)=>`<div class="stats">${traits.map((t,i)=>`<div>${ic(signs[i])}<span>${t}</span>${meter(x.skill[i],Math.max(100,Math.ceil(x.skill[i]/100)*100),shades[i])}<b>${x.skill[i]}</b></div>`).join('')}</div>`;
const fairy=(n)=>`<span class="miniature" style="--sheet:url('${art('motion'+Math.floor(n/4))}');--row:${n%4}" aria-hidden="true"></span>`;
function scene(room=s.room){
 return room===0?`<picture class="backdrop"><source media="(max-aspect-ratio: 4/5)" srcset="${art('loft')}">${img('room')}</picture>`:img(rooms[room],'backdrop');
}
function sparks(){
 return '<div class="petals" aria-hidden="true">'+Array.from({length:19},(_,i)=>`<i style="left:${(i*43)%99}%;--w:${4+i%7}px;--dur:${10+i%8}s;--start:-${i*6.7}s"></i>`).join('')+'</div>';
}
const bell=`<span class="chain"></span><svg class="pendant" viewBox="0 0 64 70" aria-hidden="true"><defs><linearGradient id="amber" x1="0" y1="0" x2=".7" y2="1"><stop stop-color="#fffac7"/><stop offset=".45" stop-color="#ffd067"/><stop offset="1" stop-color="#d88b32"/></linearGradient></defs><circle cx="32" cy="9" r="4" fill="#ffd466" stroke="#934718"/><path d="m32 10 8 17 19 2-14 13 4 18-17-9-17 9 4-18L5 29l19-2Z" fill="url(#amber)" stroke="#ae6334" stroke-width="2" stroke-linejoin="round"/><path d="m32 16 6.5 14 14 1-10.8 10 3.1 13L32 47l-13 7 3-13-11-10 15-1Z" fill="none" stroke="#fff9cc" stroke-width="2"/><path fill="#fff8e8" d="m32 26 2 8 8 2-8 2-2 8-2-8-8-2 8-2Z"/></svg>`;
function talkLine(){
 if(finished())return '아빠, 나 오늘 스무 살이야. 내 이야기, 들어 볼래?';
 if(!s.m)return '아빠, 새 학기가 시작됐어! 이번 달엔 뭘 해 볼까?';
 if(s.m%12===0)return '생일 축하해 줘서 고마워. 올해도 잘 부탁해, 아빠!';
 if(s.energy<20)return '오늘은 좀 졸려. 달콤한 케이크 한 조각이면 좋겠다.';
 if(s.m%3===2)return '이번 달엔 '+fair(s.m).name+' 행사가 있어. 응원해 줄 거지?';
 const last=s.log[0];
 if(last?.unlock?.length)return '아빠, '+last.unlock[0]+'에서 찍은 사진 봤어? 우리 방에 걸어 두자!';
 if(last?.fair?.win)return last.fair.name+'에서 받은 상이야. 아빠한테 제일 먼저 보여 주고 싶었어.';
 if(hasReward(s)&&s.m%3===1)return '아빠, 일기장에 스티커가 생겼어! 보상도 같이 열어 볼까?';
 if(s.m===1)return '꽃가게에서 일해 보면서 옷 살 돈을 모아 볼까?';
 return ['아빠, 벚꽃이 다 지기 전에 언덕에 놀러 가자.','창문을 열어 보니 바다 냄새가 나는 것 같아.','붉은 단풍잎 한 장을 아빠 책에 끼워 뒀어.','하늘이 맑아. 오늘 밤엔 별을 셀 수 있을까?'][Math.floor(s.m/3)%4];
}
const chatter=['새 옷을 입으면 새로운 곳에 갈 용기가 생겨.','저 구름은 꼭 생크림 케이크 같지 않아?','아빠가 어릴 때 제일 하고 싶던 일은 뭐였어?','오늘 하늘은 물감을 아무리 섞어도 안 나올 것 같은 색이야.','가끔은 우리 둘이 멀리 여행을 떠났으면 좋겠어.','창가에 앉은 작은 새 이름을 정해 주자.','아빠가 곁에 있다는 것만으로도 힘이 나.','오늘 하루도 내 일기장에 꼭 적어 둘게.'];
function lovely(){
 const f=fair(s.m),end=finished();
 return end?`${ic(14)}<span><small>스무 살의 나</small><strong>${endings[s.end][0]}</strong></span>${svg('next')}`:`${ic(14)}<span><small>${month(f.at)}월 축제 · ${f.at===s.m?'이번 달':(f.at-s.m)+'개월 후'}</small><strong>${f.name}</strong></span>${svg('next')}`;
}
// An occasional memory of last month's activities, with no new save fields.
const afterthought={
 paint:'아빠, 그림 그리는 동안은 창문 옆에 조금만 더 앉아 있어 줘.',
 study:'아빠, 내가 책 읽다 잠들면 몇 쪽까지 읽었는지 접어 줄래?',
 dance:'눈을 감으면 연습실 마룻바닥 소리까지 들려.',
 ride:'구름이가 오늘은 내가 부르기도 전에 먼저 왔어!',
 astro:'오늘 밤엔 북쪽 창문을 열자. 찾고 싶은 별이 있거든.',
 sew:'아빠 셔츠에 달아 준 단추, 아직 튼튼하지?',
 cakes:'딸기 케이크 끝 조각은 내가 찜했어. 반은 아빠 줄게.',
 flowers:'예쁜 꽃을 한 송이씩 말려서 일기장에 붙이고 있어.',
 books:'헌책 속 편지를 보니까 나도 누군가에게 편지를 쓰고 싶어졌어.',
 farm:'제일 빨간 사과 한 알은 아빠 주려고 남겨 뒀어.',
 tailor:'어제 그 드레스가 진열장 맨 앞에 걸렸어! 같이 보러 갈까?',
 scope:'다음에 천문대에 오면 내가 직접 별을 찾아 줄게.',
 stage:'커튼이 열리자마자 객석에서 아빠부터 찾았어.',
 ranch:'망아지가 내 손바닥만 보면 사과가 있는 줄 알아.',
 sea:'집에 와서도 모래가 나와. 신발 두 짝에 바다를 담아 왔나 봐.',
 spring:'벚꽃잎 한 장을 아빠 책갈피 사이에 숨겨 뒀어.',
 lake:'단풍 호수에서 주운 잎은 말려도 빨갛네.',
 snow:'다음엔 아빠랑 눈밭에 누워서 오로라를 보고 싶어.',
 walk:'다음 산책길은 내가 고를게. 조금 돌아가도 괜찮지?',
 rest:'푹 자고 났더니 오늘은 뭔가 새로 시작하고 싶어.'
};
let closeView=false,viewTimer;
const viewLabel=()=>closeView?'리아 전신 보기':'리아 상반신 보기';
function changeView(){
 closeView=!closeView;
 $('.stage').classList.toggle('near',closeView);
 const figure=$('.stand');
 figure.setAttribute('aria-pressed',String(closeView));
 figure.setAttribute('aria-label',viewLabel());
 figure.title=viewLabel();
 if(!config.motion)focusArt(figure);
 else{
  figure.classList.add('focusing');
  clearTimeout(viewTimer);
  viewTimer=setTimeout(()=>{
   if(figure.isConnected&&figure.classList.contains('focusing')){
    figure.classList.remove('focusing');focusArt(figure)
   }
  },510)
 }
}
function render(){
 const previous=app.querySelector('.stand .layers'),room=app.querySelector('.stage>.backdrop');
 const sameRoom=app.firstElementChild?.dataset.room===String(s.room);
 const m=s.m,end=finished(),a=age(m);if(!line)line=talkLine();
 app.innerHTML=`<div class="stage${closeView?' near':''}" data-season="${season(m)}" data-room="${s.room}">
 ${scene()}<div class="glaze"></div>${sparks()}
 <header class="hud">
 ${btn('calendar',ic(1)+`<span><strong>${month(m)}월 <em>${season(m)}</em></strong><small>${end?'엔딩':(Math.floor(m/12)+1)+'년 차'} · ${a}세</small></span>`,'date',aria('날짜 달력 '+date(m)))}
 <div class="brand"><b>피어나는 날들</b><small>${ornate('BLOOMING DAYS')}</small></div>
 <div class="tools">${coins()}${round('sound',config.music&&started?'sound':'mute',musicLabel(),playing?'nowPlaying':'')}${round('settings','gear','설정')}</div>
 </header>
 <div class="theatre">
 ${btn('star',bell,'star',aria('창가의 별 장식'))}
 <div class="actor" style="--growth:${.946+(a-16)*.0135}"><span class="floor"></span>
 ${btn('view',wardrobe(),'stand',aria(viewLabel())+' '+press(closeView))}</div>
 ${btn('view',svg('back')+' 전신 보기','paper viewBack')}
 ${btn('talk',svg('heart')+' 대화','paper wideTalk')}
 <div class="leftWing">
 ${btn('profile',`<span class="who">${portrait()}<span><b>리아</b><small>${a}세</small></span>${svg('next')}</span><span class="meters">${vitality(s)}</span>${stats()}<span class="miniBtn">성장 정보</span>`,'paper status',aria('리아 성장 정보'))}
 ${btn(end?'ending':'festival',lovely(),'paper alert',aria(end?'스무 살의 진로':'계절 축제'))}
 </div>
 <div class="rightWing">
 ${btn(end?'ending':'festival',ic(14)+'<span>'+(end?'엔딩':'축제')+'</span>'+(m%3===2||end?'<i></i>':''),'medal event')}
 ${btn('camera',svg('camera')+'<span>사진</span>','medal')}
 ${btn('help',svg('help')+'<span>안내</span>','medal help')}
 </div>
 </div>
 <div class="lower">
 ${btn('talk',`<span class="tag">${svg('heart')} 리아</span><span id="quote">${line}</span><i></i>`,'speech paper')}
 <nav class="dock" aria-label="주 메뉴">
 ${[['shop',2,'상점'],['closet',3,'옷장'],[end?'ending':'planner',1,end?'엔딩 보기':'일정 짜기'],['bag',9,'가방'],['diary',4,'일기장']].map(([cmd,i,t],k)=>btn(cmd,ic(i)+'<span>'+t+'</span>'+(k===2?svg('next'):k===4&&hasReward(s)?'<i class="mark"></i>':''),k===2?'mainbtn':'navbtn')).join('')}
 </nav>
 </div></div>`;
 if(room&&sameRoom)app.querySelector('.stage>.backdrop').replaceWith(room);
 const next=app.querySelector('.stand .layers');
 if(previous?.dataset.loaded!==undefined&&previous.dataset.pose===next.dataset.pose&&previous.dataset.face===next.dataset.face){
  next.replaceWith(previous);
 }else prepareLook(previous,next);
 focusArt(app);
}
function sparkle(){
 const z=document.createElement('span');z.className='glitter';
 z.innerHTML=Array.from({length:12},(_,i)=>`<i style="--n:${i};--x:${20+((13*i)%60)}%;--y:${24+(i*23)%52}%">✦</i>`).join('');
 (panel.open?panel:app).append(z);setTimeout(()=>z.remove(),1250)
}

function talk(){
 if(finished())return ending();
 clicks++;
 if(typeof Lia!=='undefined')Lia.greet();
 if(s.talked!==s.m&&s.bond<100){s.talked=s.m;s.bond++;save();toast('이야기 나누기 · 유대 +1');sparkle()}
 const recent=s.log[0]?.ids||[];
 const recall=recent.length&&clicks%3===1?recent[(s.m+Math.floor(clicks/3))%recent.length]:'';
 line=afterthought[recall]||chatter[(s.m+clicks-1)%chatter.length];
 $('#quote').textContent=line;$('.meters').innerHTML=vitality(s);if(hasReward(s)&&!$('.mark'))$('[data-do="diary"]').insertAdjacentHTML('beforeend','<i class="mark"></i>');
 chord([659,784])
}
function show(id,title,body,foot='',back='close',cls='',remember=false){
 const oldOffset=remember?$('.body')?.scrollTop:0;
 if(!panel.open)returnFocus=document.activeElement;
 const previous=panel.querySelector('.fitting .layers,.zoom .layers,.sampleLook .layers,.photo .layers');
 const priorRoom=id==='memory'||mode==='memory'?null:panel.querySelector('.fitting .backdrop,.zoom .backdrop');
 mode=id;closer=back;
 document.body.append($('#notice'));panel.className=cls;panel.innerHTML=`<div class="shell"><div class="cap">${back==='close'||back==='none'?'<span></span>':round(back,'back','돌아가기')}<h2 id="heading">${ornate(title)}</h2>${back==='none'?'<span></span>':round('close','close','닫기')}</div><div class="body">${body}</div>${foot?'<div class="foot">'+foot+'</div>':''}</div>`;
 const next=panel.querySelector('.fitting .layers,.zoom .layers,.sampleLook .layers,.photo .layers');
 if(priorRoom)panel.querySelector('.fitting .backdrop,.zoom .backdrop')?.replaceWith(priorRoom);
 prepareLook(previous,next);
 if(!panel.open)panel.showModal();panel.scrollTop=0;focusArt(panel);
 if(oldOffset)$('.body').scrollTop=oldOffset;
 if(!remember){const z=$('#heading');z.tabIndex=-1;z.focus({preventScroll:true})}
}
function closePanel(){
 if(anim||s.pending!==null)return;
 document.body.append($('#notice'));panel.close();panel.innerHTML='';mode='';syncLive();if(returnFocus?.isConnected)returnFocus.focus({preventScroll:true})
}
function backPanel(){
 if(!panel.open||anim||s.pending!==null||closer==='none')return;
 if(closer==='close')closePanel();else dispatch(closer)
}
function relation(){
 return `<div class="bio">${portrait()}<div><h3>리아 <small>${age(s.m)}세</small></h3><p>${date(s.m)} · ${season(s.m)} · ${[158,160,162,163,164][age(s.m)-16]} cm</p></div></div>${vitality(s)}${stats()}`
}
function profile(){
 const e=future(s);
 show('profile','성장 기록',`<div class="inset">${relation()}</div><div class="feature">${img(endings[e][1])}<div><small>${finished()?'결정된 진로':'지금 가장 가까운 진로'}</small><h3>${endings[e][0]}</h3><p>${endings[e][2]}</p></div></div>
 <div class="info"><b>나의 네 계절</b><p>체력을 쓴 수업이나 알바가 두 달 동안 없으면 옷의 실루엣이 바뀌어요. 다시 활동한 달에는 원래대로 돌아와요.</p>
 <p>지금은 ${s.fit?'여유로운':'기본'} 실루엣 · ${s.owned.length}벌 보유 · 축제 우승 ${s.wins}회</p></div>`,go('careers','진로 도감 열기 '+svg('book')))
}
function festival(){
 if(finished())return ending();
 const f=fair(s.m),k=f.k;
 show('festival','계절 축제',`<div class="banner">${img(fairBgs[k])}<div><small>${date(f.at)} 하순</small><h3>${f.name}</h3></div></div>
 <div class="inset"><div class="spread"><b>${traits[k]} 목표</b><strong>${s.skill[k]} / ${f.goal}</strong></div>${meter(s.skill[k],f.goal,shades[k])}
 <p>${s.skill[k]>=f.goal?'우승 조건을 달성했어요.':traits[k]+'을 '+(f.goal-s.skill[k])+' 더 키워 보세요.'} ${f.at===s.m?'이번 달':month(f.at)+'월'} 일정을 마치면 자동으로 참가해요.</p></div><div class="spread summary"><b>우승 상금</b><strong>${amount(f.prize+bonus(s,'fest'))}</strong></div><p class="sub">참가만 해도 60 G를 받아요.</p>`,go('planner','일정 짜기 '+svg('next')))
}

// 월간 일정은 앞선 칸의 결과를 바탕으로 다음 칸의 비용을 계산한다.
function effects(x,all=true){
 const tags=[];
 if(x.gold&&all)tags.push([signed(x.gold)+' G','gold']);
 if(x.gain)tags.push([traits[x.k]+' '+signed(x.gain),'rose']);
 if(x.power)tags.push(['체력 '+signed(x.power),x.power<0?'':'teal']);
 if(x.bond)tags.push(['유대 +'+x.bond,'rose']);
 return tags.map(([a,c])=>`<span class="${c}">${a}</span>`).join('')
}
function firstEmpty(){
 const f=preview(s),i=f.rows.findIndex(t=>!t||t.err);index=i<0?2:i;
}
function planner(enter=false){
 if(finished())return ending();
 if(enter){firstEmpty();categoryIndex=s.energy<15?3:0}
 const x=preview(s),pre=preview(s,s.plan.slice(0,index)).s;
 const fail=x.rows.find(r=>r?.err)?.err, full=x.rows.every(Boolean);
 const energy=t=>`<span class="teal">${svg('bolt')}${t.energy}</span>`;
 const status=`<div class="lineup"><span>${date(s.m)} · ${season(s.m)}</span><span>${energy(s)}${svg('arrow')}${energy(x.s)}</span><span class="gold">${ic(5)}${s.free?'∞':x.s.gold.toLocaleString()} G</span></div>
 <div class="slots">${parts.map((p,i)=>{const r=x.rows[i];return btn('slot:'+i,`<small>${p}</small>${r?img(activities[r.id].bg)+`<b>${activities[r.id].name}</b>`:svg('plus')}`,`slot ${r?.err?'error':''} ${i===index?'chosen':''}`,press(i===index))}).join('')}</div>
 <div class="assist">${small('suggest',svg('spark')+' 추천 일정')}${s.plan[index]?small('clear','칸 삭제'):''}${s.last.length?small('repeat','지난달 반복'):''}${small('empty',svg('reset')+' 비우기',s.plan.some(Boolean))}</div>`;
 const body=Object.values(activities).filter(a=>a.cat===categoryIndex).map(a=>{
  const prev=calc(pre,a.id),err=prev.err,lvl=Math.min(5,Math.floor((pre.times[a.id]||0)/3));
  return btn('set:'+a.id,`${img(a.bg)}<span class="actText"><b>${a.name}${a.cat===1&&lvl>0?'<i>Lv.'+(1+lvl)+'</i>':''}</b><small class="chips">${effects(prev,false)}</small></span><span class="cost ${prev.gold<0?'':'gold'}">${err?'<small>'+err+'</small>':prev.gold?signed(prev.gold)+' G':s.free&&a.cat!==3?'∞ G':'무료'}${err?svg('lock'):svg('next')}</span>`,'activity '+(err?'locked':''),err?'aria-disabled="true"':'')
 }).join('');
 const info=fail||(!full?parts[index]+'에 할 일을 골라 주세요':s.free?'골드 무제한 · 이번 달 계획 완성':('활동 수입·지출 '+signed(x.s.gold-s.gold)+' G'));
 show('planner','이달의 일정',status+seg('group',groups,categoryIndex)+`<div class="actScroll">${body}</div>`,
 `<div class="hint ${fail?'warn':''}">${info}</div>`+go('run',svg('play')+' 한 달 시작',x.ok),'close','planner');
}
function setAct(id){
 const x=calc(preview(s,s.plan.slice(0,index)).s,id);
 if(x.err){toast(x.err+(x.err.includes('체력')?' · 휴식을 넣어 보세요':''));return}
 s.plan[index]=id;save();firstEmpty();chord([784],.021);planner()
}
function run(){
 if(anim||!preview(s).ok||finished())return;
 anim={base:copy(s),rows:preview(s).rows,n:0,rewards:[],timer:0};
 nextActivity()
}
function nextActivity(){
 const q=anim;if(!q)return;
 if(q.n>=3)return settle();
 const r=q.rows[q.n],a=activities[r.id],travel=[1,5,6,10].includes(a.pose),speed=config.fast?1550:3250;
 show('run',a.name,`<div class="live" style="--time:${speed}ms">
 <div class="livebg">${img(a.bg)}</div><span class="period">${month(s.m)}월 ${parts[q.n]}　${q.n+1} / 3</span>
 <div class="path ${travel?'walking':a.pose===7?'dancing':''}">${fairy(a.pose)}</div>
 ${btn('boost',svg('spark')+' 응원','encourage',aria('활동 응원하기'))}
 <div class="clock"><b></b></div></div>
 <div class="center resultChips chips">${effects(r)}</div><p class="word">“${r.word}”</p>`,
 `<div class="spread">${small('fast',config.fast?'속도 ×2':'속도 ×1')}${small('skipActivity','결과 바로 보기 '+svg('next'))}</div>`,'none','compact playing');
 q.timer=setTimeout(()=>{if(q===anim){q.n++;nextActivity()}},speed)
}
function boost(){
 if(!anim||anim.rewards.includes(anim.n))return;
 anim.rewards.push(anim.n);const k=anim.rows[anim.n].k;
 $('.encourage').textContent=(k<0?'유대':traits[k])+' +2';$('.encourage').classList.add('got');
 sparkle();chord([784,988,1175])
}
function settle(){
 if(!anim)return;
 const q=anim;clearTimeout(q.timer);anim=null;
 const next=finishMonth(q.base,false,q.rewards);if(!next)return planner();
 s=next;afterMonth();
}
function afterMonth(){
 closeView=false;clicks=0;
 line=talkLine();if(finished()&&!archive.includes(s.end)){archive.push(s.end);keep('ends',archive)}
 save();render();
 if(finished())return ending();
 if(s.pending!==null)return decision();
 if(s.log[0].skip){toast(date(s.m)+'로 이동했어요');chord([740,988]);sparkle();return}
 summary()
}
function decision(){
 const event=sceneEvent(s.pending);
 const choices=event.slice(3).map(([name,desc,eff],i)=>{
  const benefit=Object.entries(eff).map(([k,n])=>k==='item'?items[n][0]:k==='g'?'+'+n+' G':effectLabels[k]+' +'+n).join(' · ');
  return btn('choice:'+i,`<span><b>${name}</b><small>${benefit}</small></span>${svg('next')}`,'answer')
 }).join('');
 show('choice','작은 이야기',`<div class="banner">${img(event[1])}<div><small>${date(s.pending)}</small><h3>${event[0]}</h3></div></div><p class="eventText">${event[2]}</p>${choices}`,'','none','compact');chord([523,659,880])
}
function changes(r){
 return `<div class="chips changes">${r.stats.map((v,i)=>v?`<span style="color:${shades[i]}">${traits[i]} +${v}</span>`:'').join('')}${r.energy?`<span class="teal">체력 ${signed(r.energy)}</span>`:''}${r.bond?`<span class="rose">유대 ${signed(r.bond)}</span>`:''}${r.gold&&!s.free?`<span class="gold">${signed(r.gold)} G</span>`:''}</div>`
}
function details(r){
 const f=r.fair;
 return `${r.skip?'<div class="info">창가의 별을 눌러 한 달을 건너뛰었어요.</div>':`<div class="ribbonRow">${r.ids.map((id,i)=>`<div>${img(activities[id].bg)}<span>${parts[i]}</span><b>${activities[id].name}</b></div>`).join('')}</div>${changes(r)}`}
 ${r.event?`<div class="info recollect"><b>${r.event[0]} · ${r.event[1]}</b><p>${r.event[2]}</p></div>`:''}
 ${f?`<div class="feature"><span class="award">${ic(f.win?14:1)}</span><div><h3>${f.name} ${f.win?'우승':'참가'}</h3><p>${traits[f.k]} ${f.value} / ${f.goal} · +${amount(f.prize)}</p></div></div>`:''}
 ${r.birthday?`<div class="info"><b>생일 축하해, 리아!</b><p>${r.birthday}세 기념 선물 · 300 G와 유대 +5</p></div>`:''}
 ${r.unlock?.length?`<p class="celebrate">사진첩 배경 추가 · ${r.unlock.join(', ')}</p>`:''}
 ${r.changed?'<p class="sub">생활 리듬에 따라 옷의 실루엣이 바뀌었어요.</p>':''}
 ${!r.skip?`<p class="sub">${r.m<47?'매달 지원금 60 G 포함':'마지막 달'}${r.stars?' · 응원 '+r.stars+'회':''}</p>`:''}`
}
function summary(){
 const r=s.log[0];
 show('summary',month(r.m)+'월의 기록',(r.birthday?`<div class="bio">${portrait()}<div><small>오늘은 생일</small><h3>리아의 ${r.birthday}번째 봄</h3></div></div>`:'')+details(r),
 go('close',date(s.m)+' 시작하기 '+svg('next')),'close','compact');
 if(r.fair?.win||r.birthday||r.unlock?.length){sparkle();chord([523,659,784,1047,1319])}else chord([523,659,784])
}
function cheat(which){
 if(finished())return ending();
 if(which==='calendar'){
  if(s.free)return toast('골드 무제한이 이미 켜져 있어요');
  if(++calCount>=10){s.free=true;calCount=0;save();render();sparkle();chord([659,784,1047,1319]);toast('무제한 골드가 열렸어요!  ∞ G')}
  else if(calCount>=6)toast('달력의 비밀  '+calCount+' / 10');
  else if(calCount===1)toast(date(s.m)+' · 스무 살까지 '+(48-s.m)+'개월')
 }else{
  if(++starCount>=10){starCount=0;s=finishMonth(s,true);afterMonth()}
  else{
   if(config.motion) $('.pendant').animate([{scale:1},{scale:1.32},{scale:1}],{duration:250});
   note(493+starCount*37,0,config.fx ? .02 : 0);
   if(starCount>=6)toast('별의 시간  '+starCount+' / 10');
  }
 }
}

// 옷을 미리 입어 보고 결정한다. 결제를 누른 경우에만 현재 장비가 바뀐다.
const order=[0,30,29,31,3,25,26,27,28,12,2,5,4,6,23,24,1,8,10,11,14,13,15,7,17,16,22,18,19,9,20,21];
function pickStore(isCloset){
 rack=isCloset?1:0;style=kind=0;select=rack?s.dress:(order.find(n=>!s.owned.includes(n))??s.dress);storeUI()
}
function storeUI(remember=false,preview=false){
 if(kind===1)return giftUI(remember);
 const list=garments();
 if(!list.includes(select))select=list[0]??s.dress;
 const w=dresses[select],owned=s.owned.includes(select),worn=select===s.dress,priceNow=price(s,w[1]);
 const controls=rack?`<div class="spread rackTop"><span>수집 ${s.owned.length} / ${dresses.length}</span>${small('shop','옷 사러 가기 '+svg('next'))}</div>`:`<div class="storeTabs">${seg('kind',['의상','선물'],0)}${coins()}</div>`;
 const tiles=preview?'':list.map(n=>btn('try:'+n,`${wardrobe(n,s.fit,'figure',true)}${s.owned.includes(n)?'<i>'+svg('yes')+'</i>':''}<b>${dresses[n][0]}</b>${!rack?'<small>'+(n===s.dress?'착용 중':s.owned.includes(n)?'보유':amount(dresses[n][1]))+'</small>':''}`,
 'dressTile '+(select===n?'chosen':''),press(select===n))).join('');
 const action=worn?'입고 있어요':owned?'갈아입기':finished()?'성장 완료':priceNow>s.gold?amount(priceNow-s.gold)+' 부족':s.free?'무제한 골드로 구매':amount(priceNow)+' · 구매하고 입기';
 const arrows=list.length<2?'':round('browse:-1','back','이전 의상','turnLeft')+round('browse:1','next','다음 의상','turnRight');
 const image='<div class="fitting">'+scene()+wardrobe(select)+btn('zoom',svg('plus'),'circle enlarge',aria('전신 크게 보기'))+arrows+'</div>';
 const gallery=list.length?'<div class="display">'+image+'<div class="collection">'+tiles+'</div></div>':'<div class="noDress empty">'+ic(3)+'<h3>이 종류의 옷이 아직 없어요.</h3><p>상점에서 먼저 입어 볼 수 있어요.</p></div>';
 const foot=list.length?'<div class="outInfo"><b>'+w[0]+'</b><span>'+effect(select)+'</span></div>'+go('wear',action,!worn&&(owned||(!finished()&&priceNow<=s.gold))):go('shopStyle','상점에서 둘러보기');
 if(preview&&panel.querySelector('.fitting')){
  const host=panel.querySelector('.fitting');
  const tile=panel.querySelector('.dressTile.chosen');
  if(tile){tile.classList.remove('chosen');tile.setAttribute('aria-pressed','false')}
  const chosen=panel.querySelector('[data-do="try:'+select+'"]');
  if(chosen){chosen.classList.add('chosen');chosen.setAttribute('aria-pressed','true')}
  updateMannequin(host,foot);
 }else{
  show(rack?'closet':'shop',rack?'나의 옷장':'마을 상점',controls+seg('style',['전체',...styles],style)+gallery,foot,'close','store',remember);
 }
 const c=$('.collection'),h=$('.dressTile.chosen');
 if(!c||!h)return;
 if(remember){c.scrollTop=collectionY;c.scrollLeft=collectionX}
 if(h.offsetTop<c.scrollTop||h.offsetTop+h.offsetHeight>c.scrollTop+c.clientHeight+1)c.scrollTop=h.offsetTop-(c.clientHeight-h.offsetHeight)/2;
 if(h.offsetLeft<c.scrollLeft||h.offsetLeft+h.offsetWidth>c.scrollLeft+c.clientWidth+1)c.scrollLeft=h.offsetLeft-(c.clientWidth-h.offsetWidth)/2;
}
let collectionY=0,collectionX=0,lookClose=false;
function lookLabel(){return lookClose?'전신 보기':'상반신 보기'}
function switchLook(){
 const area=panel.querySelector('.zoom');
 if(!area)return;
 lookClose=!lookClose;
 area.classList.toggle('portraitMode',lookClose);
 const control=area.querySelector('.lookSwitch');
 control.setAttribute('aria-pressed',String(lookClose));
 control.textContent=lookLabel();
 focusArt(area)
}
function keepRack(){const c=$('.collection');if(c){collectionY=c.scrollTop;collectionX=c.scrollLeft}}
function garments(){return order.filter(n=>(!rack||s.owned.includes(n))&&(!style||dresses[n][2]===style-1))}
function updateMannequin(host,foot){
 const before=host.querySelector('.figure'),prior=before.querySelector('.layers');
 before.outerHTML=wardrobe(select);
 panel.querySelector('.foot').innerHTML=foot;
 prepareLook(prior,host.querySelector('.layers'));
 focusArt(host);
}
function fullscreen(delta=0){
 const list=garments();
 if(delta&&list.length)select=list[(list.indexOf(select)+list.length+delta)%list.length];
 const w=dresses[select],owned=s.owned.includes(select),cost=price(s,w[1]);
 const controls=list.length<2?'':round('turn:-1','back','이전 옷','turnLeft')+round('turn:1','next','다음 옷','turnRight');
 const cta=owned?s.dress===select?'착용 중':'갈아입기':finished()?'성장 완료':cost>s.gold?amount(cost-s.gold)+' 부족':s.free?'무제한 골드로 구매':amount(cost)+' · 구매하고 입기';
 const foot='<span class="sub">'+effect(select)+'</span>'+go('wearZoom',cta,s.dress!==select&&(owned||(!finished()&&cost<=s.gold)));
 if(mode==='zoom'&&panel.querySelector('.zoom')){
  panel.querySelector('#heading').innerHTML=ornate(w[0]);
  updateMannequin(panel.querySelector('.zoom'),foot);
  return
 }
 show('zoom',w[0],'<div class="zoom'+(lookClose?' portraitMode':'')+'">'+scene()+wardrobe(select)+controls+btn('switchLook',lookLabel(),'paper lookSwitch',press(lookClose))+'</div>',
 foot,'toStore','photoDialog zoomPanel')
}
function wear(zoom=false){
 const display=panel.querySelector('.fitting .layers,.zoom .layers');
 if(!display?.hasAttribute('data-loaded')||Number(display.dataset.pose)!==illustration(select,s.fit,s.m).pose)return;
 const own=s.owned.includes(select);
 if(own)s.dress=select;
 else if(!buyDress(s,select))return;
 save();line=(own?'오늘은 이걸로 할래! ':'아빠, 고마워! ')+dresses[select][0]+', 나한테 잘 어울려?';
  render();if(zoom)fullscreen();else storeUI(true);chord([659,831,988,1319]);sparkle();toast(own?'갈아입었어요':dresses[select][0]+' · 옷장에 추가했어요')
}
function giftUI(remember=false){
 const list=items.map(([name,p,n,desc],i)=>{
  const active=i>=6&&s.bag[i]>0;
  const can=rack?s.bag[i]>0&&!active&&!(i===0&&s.energy===100)&&!(i===1&&s.bond===100):price(s,p)<=s.gold&&!active;
  const t=active?'사용 중':rack?(s.bag[i]?can?'선물하기':'가득 참':'없음'):amount(p);
  if(rack&&!s.bag[i])return '';
  return `<div class="gift">${ic(n)}<div><b>${name}</b><small>${desc}</small>${!active&&s.bag[i]?'<em>'+s.bag[i]+'개 보유</em>':''}</div>${small((rack?'give:':'buy:')+i,t,can&&!finished())}</div>`
 }).join('');
 const top=rack?`<div class="spread rackTop">${vitality(s)}</div>`:`<div class="storeTabs">${seg('kind',['의상','선물'],1)}${coins()}</div>`;
 show(rack?'bag':'shop',rack?'나의 가방':'마을 상점',top+list.replace(/^$/,`<div class="empty">${ic(9)}<h3>가방이 비었어요</h3><p>상점에서 리아에게 줄 선물을 골라 보세요.</p></div>`),
 rack?go('giftShop','선물 가게로'):go('bag','가방에서 선물하기'),'close','giftShop',remember)
}
function spendGift(n,consume){
 const ok=consume?give(s,n):buyGift(s,n);
 if(!ok)return;
 if(consume||n>=6)line=items[n][4];save();render();giftUI(true);chord([784,1047]);
 if(consume)sparkle();
 toast(consume?items[n][3]:items[n][0]+(n>=6?' · 효과 적용 중':' · 가방에 담았어요'));
}
function careers(){
 const e=future(s);
 const cards=endings.map(([name,bg,require],i)=>`<div class="pathCard ${i===e?'focus':''}">${img(bg,'','',true)}<div><b>${name}</b><p>${require}</p></div>${archive.includes(i)?svg('crown'):i===e?svg('spark'):''}</div>`).join('');
 show('careers','진로 도감',`<div class="info">발견한 결말 ${archive.length} / ${endings.length}<p>여러 특별 진로의 조건을 채우면 위쪽 진로가 먼저 열려요. 가장 높은 능력이 같을 때도 이 순서를 따라요.</p></div>`+cards,small('profile','성장 기록 보기'),'profile')
}
function badges(keepY=false){
 const entries=milestones.map(([t,icon,goal,read,v,prize],i)=>{
  const opened=unlocked(s,i),claimed=s.visited.includes(i);
  return '<div class="gift '+(opened?'':'dim')+'">'+ic(icon)+'<div><b>'+t+'</b><small>'+goal+'</small><em>'+Math.min(read(s),v)+' / '+v+'</em></div>'+small('claim:'+i,claimed?'받았어요':finished()?(opened?'달성':'미달성'):'+'+amount(prize),!finished()&&opened&&!claimed)+'</div>'
 }).join('');
 show('badges','추억 스티커','<div class="spread"><b class="rose">모은 스티커 '+milestones.filter((_,i)=>unlocked(s,i)).length+' / '+milestones.length+'</b>'+coins()+'</div>'+entries,go('diary','일기장으로'),'diary','giftShop',keepY)
}
let diaryPage=0,diaryOffset=0;
function diary(){
 const restore=mode==='record'||mode==='memory';
 if(!restore)diaryOffset=0;
 const entries=s.log.map((r,i)=>btn('record:'+i,`${img(r.skip?'room':activities[r.ids[0]].bg,'','',true)}<span><small>${date(r.m)}${r.fair?.win?' · 축제 우승':''}</small><b>${r.skip?'별의 시간':r.event?r.event[0]:r.birthday?r.birthday+'세를 앞두고':r.fair?.name||'다락방의 하루'}</b><em>${r.ids.map(id=>activities[id].name).join(' · ')}</em></span>${svg('next')}`,'entry')).join('');
 const timeline=`<div class="timeLine">${Array.from({length:5},(_,i)=>`<div class="${s.m<12*i?'dim':''}">${portrait(i*12)}<small>${i+16}세</small></div>`).join('')}</div>`;
 show('diary','리아의 일기장',timeline+`<div class="spread rackTop"><b>함께한 ${s.m}개월</b>${small('careers','진로 도감 '+svg('next'))}</div>${finished()?go('ending','스무 살의 편지'):''}`+
 (entries||`<div class="empty">${ic(4)}<h3>첫 장은 아직 비어 있어요</h3><p>한 달을 보내면 리아와의 추억이 남아요.</p></div>`),
 small('profile','성장 기록')+small('badges','스티커'+(hasReward(s)?' ◆':''))+small('album','사진첩'),'close','journal');
 if(restore)panel.querySelector('.body').scrollTop=diaryOffset;
}
function record(n){
 const r=s.log[n];if(!r)return;
 if(mode==='diary')diaryOffset=panel.querySelector('.body').scrollTop;
 diaryPage=n;
 show('record',date(r.m),`<div class="recordHead">${wardrobe(r.dress,r.fit,'figure',false,r.m)}<div><small>그날의 옷</small><h3>${dresses[r.dress][0]}</h3></div></div>`+details(r),
  small('diary','목록')+go('memory',svg('camera')+' 그날의 리아 보기'),'diary','compact')
}
// Replay an immutable diary entry. Travelling takes precedence over the room
// that was active that month. Older saved games can omit the backdrop.
function diaryPhoto(){
 const r=s.log[diaryPage];
 const trip=r.ids.find(id=>activities[id].cat===2);
 const room=trip?rooms.indexOf(activities[trip].bg):Number.isInteger(r.bg)&&rooms[r.bg]?r.bg:0;
 return {dress:r.dress,fit:r.fit,m:r.m,room};
}
function showMemory(delta=0){
 const n=diaryPage+delta;
 if(!s.log[n])return;
 if(mode!=='memory')lookClose=false;
 diaryPage=n;
 const {dress,fit,m,room}=diaryPhoto();
 const prev=n<s.log.length-1?round('revisit:1','back','이전 달','turnLeft'):'';
 const next=n>0?round('revisit:-1','next','다음 달','turnRight'):'';
 const area='<div class="zoom'+(lookClose?' portraitMode':'')+'">'+scene(room)+wardrobe(dress,fit,'figure',false,m)+prev+next+
  btn('switchLook',lookLabel(),'paper lookSwitch',press(lookClose))+'</div>';
 show('memory',date(m),area,
  '<div class="spread memoryNote"><b>'+dresses[dress][0]+'</b><span>'+scenery[room]+'</span></div><div class="spread">'+
  small('record:'+n,'이달의 일기')+go('photo',svg('down')+' 사진 저장')+'</div>','record:'+n,'photoDialog zoomPanel memory')
}
function camera(start=false){
 if(start)picture=s.room;
 const scenes=rooms.map((b,i)=>{
  const open=i<2||s.trips.includes(b);
  return btn('scenery:'+i,img(b)+(open?'':svg('lock'))+'<b>'+scenery[i]+'</b>','place '+(picture===i?'chosen':''),press(picture===i))
 }).join('');
 show('camera','추억 사진첩',`<div class="photo">${scene(picture)}${wardrobe()}<span>리아 · ${date(s.m)}</span></div><div class="scenes">${scenes}</div>`,
 btn('wall','배경으로 지정','small')+go('photo',svg('down')+' 사진 저장'),'close','photoDialog camera')
}
function exportFile(blob,name){
 const a=document.createElement('a');a.download=name;a.href=URL.createObjectURL(blob);document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),30000)
}
async function downloadPhoto(){
 const draw=new Image(),actor=new Image(),w=900,h=1440;
 const {dress,fit,m:now,room}=mode==='memory'?diaryPhoto():{dress:s.dress,fit:s.fit,m:s.m,room:picture};
 const z=illustration(dress,fit,now),sceneName=scenery[room];
 const bg=room===0?'loft':rooms[room];
 try{
  draw.src=packedArt&&location.protocol==='file:'?await LiaArt.fetchPack('photo_'+bg):art(bg);
  actor.src=packedArt?await LiaArt.fetchPack(z.key):art(z.key);
  await Promise.all([draw.decode(),actor.decode()]);
  const canvas=document.createElement('canvas');canvas.width=w;canvas.height=h;
  const g=canvas.getContext('2d'),cover=Math.max(w/draw.width,h/draw.height);
  g.imageSmoothingQuality='high';
  g.drawImage(draw,(w-draw.width*cover)/2,(h-draw.height*cover)/2,draw.width*cover,draw.height*cover);
  const scale=(1080+(age(now)-16)*18)/z.height;
  const x=w/2-z.cx*scale,y=1275-z.bottom*scale,pw=z.w*scale,ph=z.h*scale;
  g.fillStyle='#562d3833';g.beginPath();g.ellipse(450,1262,165,20,0,0,Math.PI*2);g.fill();
  let face;
  if(z.face){face=new Image();face.src=art(z.face);await face.decode()}
  const clear=renderCutout(actor,face,z.cx/z.w,Math.round(pw),Math.round(ph),config.detail);
  g.drawImage(clear,Math.round(x),Math.round(y));
  g.fillStyle='#fff9ecf7';g.fillRect(0,1310,900,130);g.strokeStyle='#cb955f';g.lineWidth=4;g.strokeRect(13,13,874,1414);
  g.font='bold 37px Title,serif';g.fillStyle='#824454';g.fillText('피어나는 날들',55,1388);g.textAlign='right';g.font='29px Bloom,sans-serif';g.fillText(sceneName+'  ·  '+date(now),845,1386);
  canvas.toBlob(blob=>{if(blob)exportFile(blob,'Lia-'+now+'-'+dress+'.png');else toast('사진을 만들 수 없어요.')})
 }catch{toast('배포된 게임 주소에서 다시 저장해 주세요.')}
}
function ending(){
 const e=endings[s.end];s.read=true;save();
 const letter=s.bond>=80?'다음 봄에도 아빠랑 이 길을 나란히 걷고 싶어요.':s.bond>=45?'그동안 쌓인 이야기를 천천히 들려드릴게요.':'내 힘으로 조금 더 걸어 볼게요. 가끔 편지할게요.';
 const degree=s.wins>=10?'마을을 대표하는 인재로 뽑혀 새로운 무대에 초대받았다.':s.trips.length>=3?'새로운 도시에서도 일을 이어 가기로 했다.':'정든 마을에서 차근차근 첫발을 내디뎠다.';
 show('ending','스무 살의 봄',`<div class="endArt">${img(e[1],'endbg')}${wardrobe()}<div><small>리아의 첫 번째 직업</small><h3>${e[0]}</h3></div></div>
 <div class="letter"><h3>아빠에게</h3><p>${e[3]} ${letter}</p><b>스무 번째 생일에, 리아가</b></div>
 <p class="center">${degree}</p><div class="inset">${stats()}<p>유대 ${s.bond} · 우승 ${s.wins}회 · 수집한 옷 ${s.owned.length}벌</p></div><p class="sub">진로 조건 · ${e[2]}</p>`,
 small('restart','새로 시작')+go('diary','기록 돌아보기'),'close','endPanel');chord([523,659,784,988,1047,1319]);sparkle()
}

function help(){
 const parts=[
  ['리아와 보내는 네 해','열여섯 살 봄부터 네 해 동안 매달 초순·중순·하순의 일정을 골라요. 스무 살이 되는 3월에 직업과 미래가 정해져요.'],
  ['첫 달 추천','알바에서 딸기 카페를 고르고, 그림 교실을 다녀온 뒤 아빠와 산책해 보세요. 활동 중 응원하면 한 칸마다 보너스 +2!'],
  ['골드를 모으려면','같은 알바를 세 번 하면 다음부터 급여가 올라요. 관련 능력이 75 이상이면 전문 일자리도 열립니다. 매달 지원금은 60 G예요.'],
  ['옷에도 능력이 있어요','상점에서 옷을 입어 보고 구매하면 바로 적용돼요. 옷장에서는 자유롭게 갈아입을 수 있어요. 선물은 가방에서 건네주세요.'],
  ['리아를 가까이 보기','리아를 누르면 상반신이 보이고, 다시 누르면 전신으로 돌아와요. 옷을 고를 때도 미리보기를 눌러 크게 볼 수 있어요.'],
  ['리아의 움직임','설정에서 호흡의 크기와 눈 깜빡임을 바꿀 수 있어요. 말풍선을 누르면 리아가 살짝 고개를 끄덕여요.'], 
  ['그림과 음악 설정','그림을 더 또렷하게 보려면 설정에서 선명도를 바꿔 보세요. 소리 버튼으로 배경 음악을 켜고 끌 수 있어요. 설정에서는 음량과 효과음을 따로 조절해요.'],
  ['함께하는 시간','말을 걸면 매달 한 번 유대가 올라가요. 바캉스를 다녀오면 사진첩에서 그 장소를 배경으로 쓸 수 있어요.'],
  ['그날의 리아','일기장에서 지난달 기록을 열고 그날의 리아 보기를 눌러 보세요. 당시의 모습과 옷을 다시 보고 사진으로 간직할 수 있어요.'],
  ['추억 스티커','일기장에 빨간 점이 생기면 스티커를 열어 보세요. 알바와 여행, 옷 수집으로 모은 스티커마다 골드 보상이 있어요.'],
  ['내일의 꿈','세 달마다 축제가 열려요. 성장 기록에서 진로와 달성 조건을 확인할 수 있어요. 기록은 이 기기와 브라우저에 자동으로 저장됩니다.']
 ];
 show('help','아빠의 안내서',`<div class="banner">${img('memory')}<div><small>우리 둘의 성장 일기</small><h3>피어나는 날들</h3></div></div>`+parts.map(([t,d])=>`<div class="info"><b>${t}</b><p>${d}</p></div>`).join(''),go(finished()?'diary':'planner',finished()?'기록 보기':'일정 짜기'))
}
function settings(){
 const prefs=[['fx','효과음'],['fast','활동 두 배속']];
 const toggle=(key,name)=>btn('pref:'+key,'<b>'+name+'</b><span class="switch"></span>','toggle',press(config[key]));
 const sample='<div class="motionBox"><div class="sampleLook">'+scene()+wardrobe()+'</div><div class="motionPrefs">'+toggle('motion','움직임 효과')+
  (config.motion?'<div class="breathChoice"><b>호흡</b>'+seg('breath',['끄기','잔잔하게','자연스럽게'],config.breath)+'</div>'+toggle('blink','눈 깜빡임'):'<p>움직임을 켜면 호흡과 눈 깜빡임을 조절할 수 있어요.</p>')+'</div></div>';
 const imageChoice='<div class="imageChoice"><b>일러스트 선명도</b>'+seg('detail',['원본','선명','더 선명'],config.detail)+'</div>';
 const soundBox='<div class="songBox">'+btn('pref:music',svg('sound')+'<span><b>배경 음악</b><small>봄을 모으는 방 · <span id="songLabel">'+(config.music?(playing?'재생 중':'재생 준비 중'):'꺼짐')+'</span></small></span><span class="switch"></span>','toggle',press(config.music))+
 '<label class="soundLevel"><span>음량</span><input aria-label="음악 음량" type="range" min="0" max="100" step="5" value="'+config.volume+'" id="volume"><output id="volumeValue" for="volume">'+config.volume+'%</output></label></div>';
 show('settings','설정',sample+imageChoice+soundBox+prefs.map(([key,name])=>toggle(key,name)).join('')+
 `<div class="info"><b>${storage?'자동 저장 중':'임시로 플레이 중'}</b><p>${date(s.m)} · 다른 기기로 옮기려면 저장 파일을 내려받으세요.</p></div>
 <div class="two">${small('backup',svg('down')+' 파일 저장') }${small('load','불러오기')}${small('help','게임 안내') }${small('careers','진로 도감')}</div>
 ${s.free?'<div class="info"><b>무제한 골드 사용 중</b><p>일반 보유액 '+amount(s.gold)+'</p>'+small('freeOff','무제한 해제')+'</div>':''}
 <div class="sub">피어나는 날들 3.2 · 리아의 성장 일기</div>`,small('restart',svg('reset')+' 처음부터 다시 시작'),'close','preferences',mode==='settings')
}
function pref(k){
 config[k]=!config[k];
 if(k==='music'&&config.music&&!config.volume)config.volume=50;
 keep('config',config);
 if(k==='music')music();
 document.documentElement.classList.toggle('quiet',!config.motion);
 if(mode==='settings'){
  if(k==='blink'||k==='fast'||k==='fx'){
   panel.querySelector('[data-do="pref:'+k+'"]').setAttribute('aria-pressed',String(config[k]));
   syncLive();
   if(k==='blink'&&config.blink&&typeof Lia!=='undefined')Lia.tryBlink();
  }else settings()
 }
 else if(mode==='run'){$('[data-do="fast"]').textContent=config.fast?'속도 ×2':'속도 ×1';toast('다음 활동부터 적용돼요')}
 else if(k==='music')toast(config.music?'♪ 봄을 모으는 방':'배경 음악을 껐어요')
}
function restart(){
 show('restart','다시 시작할까요?',`<div class="info"><h3>열여섯 살 봄으로</h3><p>현재 일정과 수집한 옷, 일기는 초기화됩니다. 이미 발견한 진로는 도감에 남아요.</p>${small('backup','지금 기록을 파일로 보관')}</div>`,small('close','취소')+go('new','새로 시작'),'settings','compact')
}
function backup(){
 const data=JSON.stringify({game:s,endings:archive});
 exportFile(new Blob([data],{type:'application/json'}),'Lia-'+age(s.m)+'-'+month(s.m)+'-save.json')
}
let incoming;
$('#import').addEventListener('change',async e=>{
 const file=e.target.files[0];e.target.value='';if(!file)return;
 try{
  if(file.size>1e6)throw 0;
  const data=JSON.parse(await file.text(),(key,v)=>{
   if(['__proto__','prototype','constructor'].includes(key)||typeof v==='string'&&/[<>]/.test(v))throw 0;
   return v
  });
  if(!valid(data.game)||!Array.isArray(data.endings)||!data.endings.every(e=>Number.isInteger(e)&&endings[e]))throw 0;
  incoming=data;
  show('load','기록 불러오기',`<div class="info"><h3>${date(data.game.m)} · 옷 ${data.game.owned.length}벌</h3><p>현재 진행을 이 기록으로 바꿀까요?</p></div>`,
  small('settings','취소')+go('confirmLoad','불러오기'),'settings','compact');
 }catch{toast('이 게임의 올바른 저장 파일을 선택해 주세요.')}
});
function begin(x){
 closePanel();s=x;calCount=starCount=clicks=0;closeView=false;line='';save();render();
 if(s.pending!==null)decision();else if(finished())ending();else sparkle()
}
function dispatch(cmd){
 const [action,value]=cmd.split(':'),n=Number(value);
 if(action!=='star')starCount=0;
 if(anim&&!['fast','boost','skipActivity'].includes(action))return;
 if(s.pending!==null&&action!=='choice')return;
 switch(action){
 case 'close':closePanel();return;
 case 'calendar':case 'star':return cheat(action);
 case 'sound':
  if(!started&&config.music){music();toast('♪ 봄을 모으는 방');return}
  return pref('music');
 case 'settings':return settings();
 case 'breath':{
  config.breath=n;keep('config',config);
  for(const b of $$('.breathChoice button')){
   const on=b.dataset.do===cmd;b.classList.toggle('hot',on);b.setAttribute('aria-pressed',String(on))
  }
  syncLive();return;
 }
 case 'detail':
  config.detail=n;keep('config',config);render();settings();return;
 case 'pref':return pref(value);
 case 'help':return help();
 case 'backup':return backup();
 case 'load':return $('#import').click();
 case 'confirmLoad':if(incoming){archive=[...new Set([...archive,...incoming.endings])];keep('ends',archive);begin(incoming.game);incoming=null}return;
 case 'restart':return restart();
 case 'new':return begin(fresh());
 case 'freeOff':s.free=false;save();render();settings();return;
 case 'view':return changeView();
 case 'talk':return talk();
 case 'profile':return profile();
 case 'festival':return festival();
 case 'planner':return planner(true);
 case 'group':categoryIndex=n;return planner();
 case 'slot':index=n;if(s.plan[n])categoryIndex=activities[s.plan[n]].cat;return planner();
 case 'set':return setAct(value);
 case 'clear':s.plan[index]=null;save();return planner();
 case 'empty':s.plan=[null,null,null];index=0;save();return planner();
 case 'suggest':s.plan=suggest(s);firstEmpty();save();return planner();
 case 'repeat':s.plan=s.last.slice();firstEmpty();save();return planner();
 case 'run':return run();
 case 'fast':return pref('fast');
 case 'skipActivity':return settle();
 case 'boost':return boost();
 case 'choice':if(s.pending!==null){chooseStory(s,n);save();render();summary()}return;
 case 'shop':return pickStore(false);
 case 'closet':return pickStore(true);
 case 'style':style=n;return storeUI();
 case 'kind':kind=n;return storeUI();
 case 'retryLook':{
  const layer=liveLayer(),body=layer?.querySelector('.tailored');
  layer?.closest('.fitting,.zoom,.photo,.sampleLook,.endArt')?.querySelector('.retry')?.remove();
  app.querySelector('.retryMain')?.remove();
  if(body){delete body.dataset.retried;if(body.dataset.paint)requestPainting(body);else body.src=body.getAttribute('src')}
  return;
 }
 case 'try':if(select===n)return;keepRack();select=n;return storeUI(true,true);
 case 'shopStyle':rack=kind=0;return storeUI();
 case 'browse':{
  const list=garments();if(!list.length)return;
  keepRack();select=list[(list.indexOf(select)+list.length+n)%list.length];return storeUI(true,true)
 }
 case 'zoom':lookClose=false;keepRack();return fullscreen();
 case 'switchLook':return switchLook();
 case 'turn':return fullscreen(n);
 case 'wearZoom':return wear(true);
 case 'toStore':return storeUI(true);
 case 'wear':keepRack();return wear();
 case 'bag':rack=1;kind=1;return giftUI();
 case 'giftShop':rack=0;kind=1;return giftUI();
 case 'give':case 'buy':return spendGift(n,action==='give');
 case 'camera':case 'album':return camera(true);
 case 'scenery':if(n>1&&!s.trips.includes(rooms[n]))return toast(scenery[n]+'에 다녀오면 열려요');picture=n;return camera();
 case 'wall':s.room=picture;save();render();closePanel();toast('배경을 바꿨어요');return;
 case 'photo':return downloadPhoto();
 case 'badges':return badges();
 case 'claim':if(claim(s,n)){save();render();badges(true);chord([523,784,1047,1319]);sparkle();toast(milestones[n][0]+' · +'+amount(milestones[n][5]))}return;
 case 'diary':return diary();
 case 'careers':return careers();
 case 'record':return record(n);
 case 'memory':return showMemory();
 case 'revisit':return showMemory(n);
 case 'ending':if(finished())return ending();return;
 }
}
let dragLook=null;
panel.addEventListener('pointerdown',e=>{
 dragLook=e.target.closest('.fitting,.zoom')&&!e.target.closest('button')?{id:e.pointerId,x:e.clientX,y:e.clientY}:null;
},{passive:true});
panel.addEventListener('pointercancel',()=>{dragLook=null});
panel.addEventListener('pointerup',e=>{
 if(!dragLook||dragLook.id!==e.pointerId)return;
 const dx=e.clientX-dragLook.x,dy=e.clientY-dragLook.y;dragLook=null;
 if(Math.hypot(dx,dy)<9){
  if(mode==='zoom'||mode==='memory')switchLook();
  else if(mode==='shop'||mode==='closet')dispatch('zoom');
  return;
 }
 if(Math.abs(dx)<34||Math.abs(dx)<Math.abs(dy)*1.35)return;
 if(mode==='memory')return showMemory(dx<0?-1:1);
 if(garments().length<2)return;
 if(mode==='zoom'||mode==='closet'||mode==='shop')dispatch((mode==='zoom'?'turn:':'browse:')+(dx<0?1:-1))
},{passive:true});
document.addEventListener('keydown',e=>{
 if(e.key==='Escape'&&!panel.open&&closeView)changeView();
 if(panel.open&&mode==='memory'&&(e.key==='ArrowLeft'||e.key==='ArrowRight')){
  e.preventDefault();return showMemory(e.key==='ArrowLeft'?1:-1)
 }
 if(panel.open&&mode==='zoom'&&(e.key==='ArrowLeft'||e.key==='ArrowRight')){
  e.preventDefault();dispatch(e.key==='ArrowLeft'?'turn:-1':'turn:1');
 }
});
document.addEventListener('pointerdown',e=>{if(!e.target.closest('[data-do="star"]'))starCount=0},{passive:true});
document.addEventListener('click',e=>{
 const b=e.target.closest('button[data-do]');
 if(b&&!b.disabled){
  if(config.fx||config.music||['sound','pref:music','pref:fx'].includes(b.dataset.do))unlock();
  if(config.music&&!started&&!['sound','pref:music'].includes(b.dataset.do))music();
  if(config.fx&&!['star','boost','talk'].includes(b.dataset.do))note(922,0,.013,.12);
  dispatch(b.dataset.do);return;
 }
 if(e.target===panel&&closer!=='none')closePanel()
});
panel.addEventListener('cancel',e=>{e.preventDefault();backPanel()});
document.addEventListener('visibilitychange',()=>{
 if(document.hidden){
  starCount=0;if(track)track.pause();
  if(audio)audio.suspend().catch(()=>{})
 }else{
  if(audio)unlock();
  if(config.music&&started)music()
 }
});
document.documentElement.classList.toggle('quiet',!config.motion);
render();
if(s.pending!==null)decision();
else if(finished()&&!s.read)ending();
if(!storage)toast('이 창에서만 플레이할 수 있어요. 파일 저장을 이용해 주세요.');
