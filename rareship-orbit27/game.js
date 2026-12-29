{
'use strict';
const NET=window.NET||{can:()=>false},$=i=>document.getElementById(i),ic=n=>`<svg class="i" viewBox="0 0 256 256" aria-hidden="true">${ICONS[n]||''}</svg>`,clamp=(v,a=0,b=1)=>Math.min(b,Math.max(a,v)),any=a=>a[Math.floor(Math.random()*a.length)];
const ROB=[['m01','M-01','#35b3b5','#06262a','Class is open!'],['m02','M-02','#93cf45','#14260a','Tools ready!'],['m03','M-03','#f0685a','#2b0a08','Splat time!'],['m04','M-04','#a97df0','#180a33','Sew… where to?'],['m05','M-05','#f5c832','#2b2005','Adventure!']];
const U=20,FULL=5,THEME={m01:'flightbulb-filament',m02:'fgear',m03:'fdrop',m04:'fneedle',m05:'fcompass'};
// Stops on the way out. at = stars needed.
const STOPS=[
 {id:'pad',at:0,n:'the launch pad',s:'Launch pad',f:'Every trip starts on the ground. One rare answer and you are off.'},
 {id:'clouds',at:30,n:'the clouds',s:'Clouds',f:'Almost all weather happens in the lowest layer of our air.'},
 {id:'station',at:70,n:'the space station',s:'Space station',f:'The real one flies about 400 km up and circles Earth about 16 times a day.'},
 {id:'moon',at:115,n:'the Moon',s:'Moon',img:'moon',w:220,x:-9,f:'On average the Moon is 384,400 km away. About 30 Earths would fit in between.'},
 {id:'mars',at:170,n:'Mars',img:'mars',w:200,x:58,f:'A day on Mars is about 40 minutes longer than a day here.'},
 {id:'jupiter',at:225,n:'Jupiter',img:'jupiter',w:300,x:-24,f:'Jupiter is so big that more than 1,300 Earths would fit inside.'},
 {id:'saturn',at:280,n:'Saturn',img:'saturn',w:340,x:36,f:"Saturn's rings are mostly pieces of water ice."},
 {id:'neptune',at:335,n:'Neptune',img:'neptune',w:210,x:-8,f:'Neptune has the fastest winds of all the planets.'},
 {id:'pluto',at:385,n:'Pluto',img:'pluto',w:140,x:60,f:'Pluto has a bright, icy plain that looks like a heart.'},
 {id:'probe',at:435,n:'the deep-space probe',s:'Deep-space probe',f:'Voyager 1 left Earth in 1977. Nothing people built has gone farther.'},
 {id:'star',at:480,n:'another star',s:'Another star',img:'star',w:360,x:4,f:'The closest star after the Sun is more than 4 light-years away.'}];
const THINGS=[['sock','a lost sock'],['toilet-paper','a roll of toilet paper'],['pizza','a cold slice of pizza'],['cactus','a brave little cactus'],['television-simple',"grandpa's old TV"],['umbrella','a wet umbrella'],['sneaker','one left shoe'],['alarm','a very late alarm clock'],['piggy-bank','a flying piggy bank'],['coffee',"somebody's coffee"],['cookie','a space cookie'],['game-controller','a game controller'],['guitar','a rock guitar'],['tooth','a baby tooth'],['popcorn','a box of popcorn'],['bone',"a dog's favorite bone"],['baseball-cap','a baseball cap'],['key','the lost house key'],['shrimp','a very small shrimp'],['eyeglasses','reading glasses']];
const LAB=['Safe pick','Good one','Clever','Rare','Super rare'];

/* ---------- words ---------- */
const flat=s=>s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/&/g,' and ').replace(/[^a-z0-9 ]+/g,' ').replace(/\s+/g,' ').trim().replace(/^(a|an|the|some|my|your) (?=.)/,'');
const key=s=>flat(s).replace(/ /g,'');
const sing=k=>{const o=[k];if(k.length>3){if(k.endsWith('ies'))o.push(k.slice(0,-3)+'y');if(k.endsWith('ves'))o.push(k.slice(0,-3)+'f',k.slice(0,-3)+'fe');if(k.endsWith('es'))o.push(k.slice(0,-2));if(k.endsWith('s')&&!k.endsWith('ss'))o.push(k.slice(0,-1))}return o};
const TAIL={cheese:'cheese',icecream:'icecream',dogs:'dog',flowers:'flower',birds:'bird',color:'color',dino:'dinosaur',spice:'powder',shape:'shape',weather:'weather'};
const Q={},idx={};QUESTIONS.forEach(q=>Q[q.i]=q);
/* New questions arrive while the page stays open: a tiny version file is checked, and the word lists are loaded again when it changes. */
const CODE=8;let qv=window.QVER||'',chk=0;
const inject=(src,ok)=>{const e=document.createElement('script');e.src=src;e.onload=()=>{ok&&ok();e.remove()};e.onerror=()=>e.remove();document.head.appendChild(e)};
function fresher(){const now=Date.now();if(now-chk<45e3||!/^https?:/.test(location.protocol))return;chk=now;
  try{fetch('ver.json?t='+now,{cache:'no-store'}).then(r=>r.ok?r.json():0).then(v=>{if(!v)return;
    if(v.c>CODE&&S.screen==='home'){let n=0;try{n=+sessionStorage.getItem('rs.c')||0;sessionStorage.setItem('rs.c',v.c)}catch(e){n=v.c}if(n<v.c){location.replace(location.pathname+'?v='+v.c);return}}
    if(v.q&&v.q!==qv){const was=QUESTIONS.length;inject('words.js?v='+v.q,()=>{if(window.QVER!==v.q)return;qv=v.q;QUESTIONS.forEach(q=>Q[q.i]=q);for(const k in idx)delete idx[k];inject('facts.js?v='+v.q);
      if(S.screen==='home'&&QUESTIONS.length>was)say('Beep! '+(QUESTIONS.length-was)+' new questions just landed.',2600)})}}).catch(()=>{})}catch(e){}}
setInterval(fresher,9e4);document.addEventListener('visibilitychange',()=>{if(!document.hidden)fresher()});
const BAND=[[12,24],[28,42],[44,62],[64,82],[86,100],[46,56],[62,72],[76,85],[88,100]];
function book(id){if(idx[id])return idx[id];const map=new Map(),list=[],g=Q[id].a.split('|'),all=[...g.slice(0,5),...g[5].split(';')];
  all.forEach((t,ti)=>{const a=t?t.split(','):[],[lo,hi]=BAND[ti];a.forEach((e,i)=>{const n=e.split('/').map(s=>s.trim()),p=Math.round(lo+(hi-lo)*(a.length>1?i/(a.length-1):.5));
    const o={w:n[0],p,t:p>85?4:p>63?3:p>43?2:p>26?1:0,x:ti>4,n};list.push(o);n.forEach(s=>sing(key(s)).forEach(k=>{if(k.length>1&&!map.has(k))map.set(k,o)}))})});
  return idx[id]={map,list}}
function find(id,s){const b=book(id),k=key(s);for(const c of sing(k))if(b.map.has(c))return b.map.get(c);
  const t=TAIL[id];if(t&&k.endsWith(t)&&k.length>t.length+2)for(const c of sing(k.slice(0,-t.length)))if(b.map.has(c))return b.map.get(c);return null}
function dist(a,b,m){if(Math.abs(a.length-b.length)>m)return 9;let p=[],q=[],r=[...Array(b.length+1).keys()];
  for(let i=1;i<=a.length;i++){q=p;p=r;r=[i];let lo=i;for(let j=1;j<=b.length;j++){r[j]=Math.min(p[j]+1,r[j-1]+1,p[j-1]+(a[i-1]!==b[j-1]));if(i>1&&j>1&&a[i-1]===b[j-2]&&a[i-2]===b[j-1])r[j]=Math.min(r[j],q[j-2]+1);lo=Math.min(lo,r[j])}if(lo>m)return 9}return r[b.length]}
function near(id,s){const b=book(id),k=key(s),m=k.length<4?0:k.length<7?1:k.length<11?2:3,out=[];
  if(m)for(const[c,o]of b.map){const d=dist(k,c,m);if(d<=m)out.push([d+(c[0]!==k[0])*.6+(o.x?.5:0),o])}
  const ws=flat(s).split(' ');if(ws.length>1)for(const w of[ws.slice(-2).join(''),ws[ws.length-1],ws[0]])for(const c of sing(w))if(w.length>2&&b.map.has(c))out.push([1.7,b.map.get(c)]);
  out.sort((x,y)=>x[0]-y[0]);const u=[];for(const[,o]of out)if(!u.includes(o))u.push(o);return u.slice(0,2)}
const CAPS=/\b(3d|rc|tv|led|gps|dna|nasa|ufo|bbq|vr|usb|cnc|uv|mri|iv|atm|dvd|cd|nyc|uk|us|usa|bmx|pc|edm|r&b|iss|npc|xp|hud|rng|pe|cn|co2|vfd|cv|aa|ct)\b/gi;
const nice=(w,id)=>(id==='country'||id==='state'||(Q[id]&&Q[id].t)?w.replace(/(^|[ -])([a-z])/g,(m,a,b)=>a+b.toUpperCase()).replace(/ (Of|The|And)(?= )/g,m=>m.toLowerCase()):w.charAt(0).toUpperCase()+w.slice(1)).replace(CAPS,m=>m.toUpperCase());
const fact=(w,id)=>{const f=window.FACTS&&FACTS[id]&&FACTS[id][w];return f?f.charAt(0).toUpperCase()+f.slice(1)+(/[.…]$/.test(f)?'':'.'):''};

/* ---------- state ---------- */
const fresh=()=>({v:2,screen:'home',mode:'free',crew:false,pilots:['m02'],n:FULL,p:0,q:0,qs:[],tot:[0],log:[[]],used:[],hint:0,str:[0],dbl:[0],last:null,got:{st:[],th:[]},own:0,net:0});
const mem=(k,v)=>{try{if(v===undefined)return JSON.parse(localStorage.getItem('rareship.'+k));if(v===null)localStorage.removeItem('rareship.'+k);else localStorage.setItem('rareship.'+k,JSON.stringify(v))}catch(e){return null}};
let S=fresh(),seen=mem('seen')||[],C=Object.assign({st:['pad'],th:[],tr:[],w:[],pk:0,fly:0,best:0,neu:0},mem('coll')||{});
if(ROB.some(r=>r[0]===mem('pilot')))S.pilots=[mem('pilot')];SND.mute=!!mem('mute');
const keep=()=>mem('coll',C),crew=()=>S.pilots.length>1&&!S.net,save=()=>S.net||S.screen==='lobby'||S.screen==='link'?0:mem('game',S.screen==='home'||S.screen==='end'?null:{S,at:Date.now()});
const rob=id=>ROB.find(r=>r[0]===id),order=()=>S.pilots.map((_,i)=>(i+S.q)%S.pilots.length),cur=()=>S.net?N.me:order()[S.p];
const day=()=>{const d=new Date();return d.getFullYear()+'-'+(d.getMonth()+1)+'-'+d.getDate()},dayN=()=>{const d=new Date();return Math.floor(Date.UTC(d.getFullYear(),d.getMonth(),d.getDate())/864e5)};
const rnd=s=>()=>{s|=0;s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
const shuf=(a,r=Math.random)=>{a=a.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(r()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
const grp=g=>QUESTIONS.filter(q=>q.g===g).map(q=>q.i);
/* Today's five: the same for everyone. Each question belongs to one of ten days (by its name), so none comes back within ten days, and adding new questions rarely changes today's. */
const hsh=t=>{let h=2166136261;for(const c of t){h^=c.charCodeAt(0);h=Math.imul(h,16777619)}return h>>>0};
const pickDay=()=>{const n=dayN();return shuf('ABCDE'.split('').map(g=>{const l=grp(g),b=l.filter(i=>hsh(i)%10===n%10);return(b.length?b:l).reduce((a,c)=>hsh(c+'/'+n)<hsh(a+'/'+n)?c:a)}),rnd(n))};
const saw=l=>{for(const i of l)if(!seen.includes(i))seen.push(i);mem('seen',seen)};
// Free flights: nothing that this phone has already asked, and nothing from today's five
function pickFree(n=5){const r=[],dq=pickDay();shuf([...'ABCDE']).slice(0,n).forEach(g=>{const l=grp(g);let f=l.filter(i=>!seen.includes(i)&&!dq.includes(i));if(!f.length){seen=seen.filter(i=>!l.includes(i));f=l.filter(i=>!dq.includes(i))}r.push(any(f.length?f:l))});saw(r);return r}
const reach=p=>STOPS.filter(s=>s.at<=p).pop();

/* ---------- sky and things in it ---------- */
const stage=$('stage'),objs=$('objs'),ship=$('ship'),tilt=$('tilt'),bot=$('bot'),img=bot.querySelector('img'),pad=$('pad'),cv=$('stars'),cx=cv.getContext('2d'),fc=$('fx'),fx=fc.getContext('2d');
const calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
let W=innerWidth,H=innerHeight,DPR=1,RH=200,alt=0,altT=0,sx=.5,sxT=.5,sy=.3,syT=.3,vel=0,lean=0,F=null,st=[];
const cloud=(o)=>`<svg viewBox="0 0 130 62" width="100%" opacity="${o}"><path fill="#fff" d="M22 60c-22 0-29-27-11-35 0-23 31-30 42-12 11-23 49-18 49 7 23-2 30 40 0 40z"/></svg>`;
const SCENE=[
 [-14,'cloud',`left:4%;width:124px`,cloud(.95),'fl'],[-5,'cloud',`right:3%;width:150px`,cloud(.85),'fl b'],[-22,'cloud',`right:26%;width:78px`,cloud(.6),'fl'],
 [30,'cloud',`left:-6%;width:210px`,cloud(.96),'fl'],[34,'cloud',`right:-8%;width:240px`,cloud(.92),'fl b'],[27,'cloud',`left:44%;width:120px`,cloud(.75),'fl b'],[39,'cloud',`left:26%;width:150px`,cloud(.8),'fl'],
 [16,'balloon','right:12%;width:84px','<svg viewBox="0 0 90 130" width="100%"><path d="M45 4C18 4 4 24 4 46c0 24 24 40 33 50h16c9-10 33-26 33-50C86 24 72 4 45 4z" fill="#ff7a6b"/><path d="M45 4c-12 0-18 20-18 42 0 24 8 40 12 50h12c4-10 12-26 12-50 0-22-6-42-18-42z" fill="#ffd35c"/><path d="M37 96l2 14M53 96l-2 14" stroke="#7a4b2a" stroke-width="2"/><rect x="34" y="109" width="22" height="17" rx="4" fill="#a8683a"/><path d="M34 115h22" stroke="#8a5229" stroke-width="2"/></svg>','fl'],
 [50,'plane','left:6%;width:190px','<svg viewBox="0 0 200 62" width="100%"><path d="M4 30h96l-8 11 8 11H4z" fill="#fff4cf"/><text x="48" y="47" text-anchor="middle" font-family="Lexend,sans-serif" font-weight="800" font-size="15" fill="#c2432f">BEEP BOOP</text><path d="M100 41h22" stroke="#e9ecff" stroke-width="2"/><path d="M122 40c0-9 12-13 30-13 26 0 42 6 42 14s-16 12-42 12c-18 0-30-4-30-13z" fill="#f4f6ff"/><path d="M122 38l-6-18h12l12 13zM146 42l-14 18h13l20-17z" fill="#ff8a5c"/><path d="M172 30c8 1 14 4 17 8h-15z" fill="#5fa3ff"/><path d="M196 24v34" stroke="#4a4f7a" stroke-width="3"/></svg>','fl b'],
 [146,'astro','right:9%;width:104px','<svg viewBox="0 0 110 130" width="100%"><path d="M28 76L8 60M82 74l20-22" stroke="#f2f3ff" stroke-width="16" stroke-linecap="round"/><path d="M42 104l-6 20M66 104l8 19" stroke="#f2f3ff" stroke-width="17" stroke-linecap="round"/><rect x="26" y="58" width="58" height="52" rx="18" fill="#fff"/><rect x="38" y="78" width="34" height="18" rx="5" fill="#c9cdf0"/><circle cx="46" cy="87" r="4" fill="#ff7a6b"/><circle cx="58" cy="87" r="4" fill="#7ad67a"/><circle cx="55" cy="36" r="31" fill="#fff"/><rect x="33" y="21" width="44" height="32" rx="15" fill="#241b63"/><path d="M42 40c3-6 8-6 10 0M58 40c3-6 8-6 10 0" stroke="#ffe277" stroke-width="3.4" fill="none" stroke-linecap="round"/><circle cx="102" cy="51" r="9" fill="#ff8a5c"/></svg>','fl'],
 [200,'ufo','left:9%;width:140px','<svg viewBox="0 0 150 100" width="100%"><path d="M46 48c0-24 12-38 29-38s29 14 29 38z" fill="#bfe9ff" opacity=".75"/><ellipse cx="75" cy="38" rx="16" ry="19" fill="#8fe06a"/><circle cx="68" cy="35" r="6" fill="#fff"/><circle cx="82" cy="35" r="6" fill="#fff"/><circle cx="69" cy="36" r="3" fill="#17132e"/><circle cx="83" cy="36" r="3" fill="#17132e"/><path d="M69 47c3 4 9 4 12 0" stroke="#2f6b1c" stroke-width="2.6" fill="none" stroke-linecap="round"/><path d="M75 19v-9" stroke="#8fe06a" stroke-width="3"/><circle cx="75" cy="8" r="4.5" fill="#ffd35c"/><ellipse cx="75" cy="58" rx="70" ry="20" fill="#8d7be8"/><ellipse cx="75" cy="52" rx="52" ry="12" fill="#c5bbff"/><g fill="#ffe277"><circle cx="24" cy="61" r="4.5"/><circle cx="50" cy="69" r="4.5"/><circle cx="75" cy="71" r="4.5"/><circle cx="100" cy="69" r="4.5"/><circle cx="126" cy="61" r="4.5"/></g></svg>','fl b'],
 [253,'comet','right:8%;width:170px','<svg viewBox="0 0 180 100" width="100%"><defs><linearGradient id="ct" x1="1" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#9fd8ff" stop-opacity="0"/><stop offset="1" stop-color="#c9edff" stop-opacity=".95"/></linearGradient></defs><path d="M20 62L176 2 48 92z" fill="url(#ct)"/><circle cx="34" cy="77" r="21" fill="#e9f8ff"/><circle cx="28" cy="72" r="5" fill="#b9dff2"/><circle cx="41" cy="83" r="4" fill="#b9dff2"/></svg>','fl'],
 [309,'duck','left:14%;width:112px','<svg viewBox="0 0 120 116" width="100%"><path d="M22 74c0-10 10-13 20-10 6 2 12 2 17-1l42-3c14 6 15 46-24 48H52C30 107 20 92 22 74z" fill="#ffd23f"/><path d="M62 80c10-7 26-5 32 4-8 12-24 13-32 4z" fill="#f3b61f"/><circle cx="46" cy="40" r="25" fill="#ffd23f"/><path d="M22 43c-13-2-17 3-15 7 4 6 13 6 20 2z" fill="#ff7f3f"/><circle cx="39" cy="35" r="5" fill="#17132e"/><circle cx="37.500" cy="33.500" r="1.800" fill="#fff"/><circle cx="44" cy="40" r="36" fill="#cfeaff" opacity=".28"/><circle cx="44" cy="40" r="36" fill="none" stroke="#e6f5ff" stroke-width="3"/><path d="M24 20c5-6 11-9 18-9" stroke="#fff" stroke-width="4" fill="none" stroke-linecap="round"/><ellipse cx="50" cy="74" rx="27" ry="6" fill="#b9bfe8"/></svg>','fl b'],
 [361,'whale','right:4%;width:180px','<svg viewBox="0 0 190 110" width="100%"><path d="M12 66c0-30 32-46 72-46 34 0 56 16 66 36 6-2 10-8 10-18 6 3 9 7 10 12 5-3 10-3 16 0-6 16-18 24-32 25-14 20-40 28-72 28-44 0-70-13-70-37z" fill="#4f7ff0"/><path d="M14 72c22 10 70 14 128 4-14 20-40 27-60 27-42 0-66-11-68-31z" fill="#cfe0ff"/><circle cx="44" cy="58" r="5" fill="#0d0b2e"/><circle cx="42.500" cy="56.500" r="1.700" fill="#fff"/><path d="M28 74c8 6 20 7 28 2" stroke="#2f55b8" stroke-width="3" fill="none" stroke-linecap="round"/><path d="M84 78c10 0 18 8 16 20-12 0-20-8-16-20z" fill="#3a66d6"/><path d="M78 18c-2-8-10-8-12-14M80 18c1-8 9-8 12-14" stroke="#a9d8ff" stroke-width="4" fill="none" stroke-linecap="round"/><g fill="#fff" opacity=".8"><circle cx="96" cy="40" r="2.200"/><circle cx="116" cy="50" r="1.800"/><circle cx="74" cy="34" r="1.600"/></g></svg>','fl'],
 [411,'teapot','left:12%;width:118px','<svg viewBox="0 0 130 100" width="100%"><path d="M30 50C14 46 8 34 4 26l12-3c6 10 12 14 20 15z" fill="#eef0ff"/><path d="M98 42c22-8 34 4 24 20-6 10-18 14-28 14" fill="none" stroke="#eef0ff" stroke-width="9"/><path d="M28 56c0-22 16-32 38-32s38 10 38 32-14 36-38 36-38-14-38-36z" fill="#fbfbff"/><path d="M42 27c6-8 42-8 48 0z" fill="#ff8a9a"/><circle cx="66" cy="16" r="6" fill="#ff8a9a"/><g fill="#7aa7ff"><circle cx="50" cy="58" r="5"/><circle cx="66" cy="68" r="5"/><circle cx="82" cy="58" r="5"/></g></svg>','fl b']];
SCENE.forEach(([at,f,css,html,cl])=>{const d=document.createElement('div');d.className='ob';d.dataset.f=f;d.style.cssText=css+`;bottom:${at*U+470}px`;d.innerHTML=`<div class="${cl}">${html}</div>`;d._at=at+12;objs.append(d)});
const STA='<svg viewBox="0 0 210 120" width="190"><g stroke="#cfd6f5" stroke-width="3" fill="none"><path d="M20 60h170"/></g><g fill="#26348c" stroke="#e9ecff" stroke-width="2.5"><path d="M8 14h30v38H8zM8 68h30v38H8zM46 14h22v38H46zM46 68h22v38H46zM142 14h22v38h-22zM142 68h22v38h-22zM172 14h30v38h-30zM172 68h30v38h-30z"/></g><path d="M8 27h30M8 40h30M8 81h30M8 94h30M46 27h22M46 40h22M46 81h22M46 94h22M142 27h22M142 40h22M142 81h22M142 94h22M172 27h30M172 40h30M172 81h30M172 94h30" stroke="#8fa2ea" stroke-width="1.4"/><g fill="#f1f1fb"><rect x="80" y="44" width="50" height="32" rx="12"/><rect x="95" y="20" width="20" height="82" rx="9"/></g><g fill="#ffd35c"><circle cx="94" cy="60" r="4.500"/><circle cx="116" cy="60" r="4.500"/></g></svg>';
const PRO='<svg viewBox="0 0 170 130" width="170"><g stroke="#d9dcf5" stroke-width="3" fill="none"><path d="M88 66L160 98M84 70L20 116M92 52L150 20"/></g><path d="M44 30c4 34 34 54 66 46C112 40 84 18 44 30z" fill="#f4f3ff"/><path d="M44 30c18 6 58 22 66 46" fill="none" stroke="#b9b7dc" stroke-width="3"/><path d="M76 56L52 82" stroke="#f4f3ff" stroke-width="4"/><circle cx="51" cy="83" r="6" fill="#ffd35c"/><path d="M90 66l22 12-8 18-24-12z" fill="#caa24a"/></svg>';
STOPS.forEach((s,i)=>{if(i<2)return;const d=document.createElement('div');d.className='ob';d.dataset.f=s.id;d._at=s.at;
  if(s.img){d.style.cssText=`width:${s.w}px;left:${s.x}%;bottom:${s.at*U+230-s.w/2}px`;d.innerHTML=`<div><img alt="" draggable="false" src="${s.img}.webp"></div><b>${s.s||s.n}</b>`}
  else{const a=s.id==='station';d.style.cssText=`width:${a?190:170}px;left:${a?3:4}%;bottom:${s.at*U+170}px`;d.innerHTML=`<div class="fl">${a?STA:PRO}</div><b>${s.s}</b>`}
  objs.append(d);s.el=d});
function size(){W=innerWidth;H=innerHeight;DPR=Math.min(2,devicePixelRatio||1);for(const c of[cv,fc]){c.width=W*DPR;c.height=H*DPR}cx.setTransform(DPR,0,0,DPR,0,0);fx.setTransform(DPR,0,0,DPR,0,0);const r=rnd(4);st=[...Array(Math.min(260,Math.round(W*H/3200)))].map(()=>[r()*W,r()*H,r()<.12?1.7:.5+r()*.8,.25+r()*.75,r()*6.3,r()]);fitBot();seat();shown=-9}
const face=new Face($('face'));
function fitBot(){RH=img.offsetHeight||200;face.fit(S.look||'m02',RH)}

/* ---------- sparks ---------- */
const P=[],pic={};
const icon=(n,c='#fff')=>{const k=n+c;if(!pic[k]){const i=pic[k]=new Image();i.src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="96" height="96" viewBox="0 0 256 256" fill="${c}">${ICONS[n]}</svg>`)}return pic[k]};
const shot=n=>{if(!pic[n]){pic[n]=new Image();pic[n].src=n}return pic[n]},ok=i=>i.complete&&i.naturalWidth>0;
const add=o=>{if(P.length>340)P.splice(0,60);P.push(Object.assign({x:0,y:0,vx:0,vy:0,g:0,r:0,vr:0,s:14,l:1,t:0,c:'#ffe277',d:0,k:'dot'},o))};
const HUE=['#ffd35c','#fff','#b48bff','#7aa7ff','#ff8fa3','#7ee0b0'];
function burst(k,n,x,y,o={}){if(calm)n=Math.min(n,3);for(let i=0;i<n;i++){const a=(o.up?-Math.PI/2+(Math.random()-.5)*1.5:Math.random()*6.283),v=(o.v||190)*(.45+Math.random()*.8);add({k,x:x+(Math.random()-.5)*(o.w||20),y,vx:Math.cos(a)*v,vy:Math.sin(a)*v,g:o.g??120,r:Math.random()*6,vr:(Math.random()-.5)*7,s:(o.s||13)*(.7+Math.random()*.6),l:(o.l||1)*(.7+Math.random()*.6),c:o.c||any(HUE),i:o.i,d:o.d?Math.random()*o.d:0,f:o.f})}}
const confetti=n=>{for(let i=0;i<(calm?6:n);i++)add({k:'paper',x:Math.random()*W,y:-20-Math.random()*H*.3,vx:(Math.random()-.5)*70,vy:120+Math.random()*150,g:40,r:Math.random()*6,vr:(Math.random()-.5)*9,s:7+Math.random()*6,l:2.6,c:any(HUE)})};
function spark(p){const a=fx,q=p.t/p.l,o=q<.1?q*10:q>.65?(1-q)/.35:1,s=p.s*(q<.12?.4+q*5:1);a.save();a.globalAlpha=clamp(o);a.translate(p.x,p.y);a.rotate(p.r);a.fillStyle=a.strokeStyle=p.c;
  switch(p.k){
   case'star':starPath(a,0,0,s);a.fill();break;case'heart':heartPath(a,0,0,s);a.fill();break;
   case'dot':a.beginPath();a.arc(0,0,s*(1-q*.7),0,7);a.fill();break;
   case'ball':a.globalAlpha=1;a.beginPath();a.arc(0,0,p.s,0,7);a.fill();break;
   case'smoke':a.globalAlpha=clamp(o)*.7;a.beginPath();a.arc(0,0,s*(.7+q*1.5),0,7);a.fill();break;
   case'ring':a.lineWidth=4*(1-q)+1;a.beginPath();a.arc(0,0,s*(.3+q*2.2),0,7);a.stroke();break;
   case'paper':a.scale(1,Math.cos(p.t*7+p.r));a.fillRect(-s/2,-s*.7,s,s*1.4);break;
   case'icon':{const i=icon(p.i,p.c);if(ok(i))a.drawImage(i,-s,-s,s*2,s*2);break}
   case'img':{const i=shot(p.i);if(ok(i))a.drawImage(i,-s,-s,s*2,s*2);break}
   case'text':a.font=`800 ${Math.round(s)}px Lexend,system-ui,sans-serif`;a.textAlign='center';a.textBaseline='middle';a.lineWidth=s*.22;a.lineJoin='round';a.strokeStyle='rgba(20,14,60,.85)';a.strokeText(p.x2,0,0);a.fillText(p.x2,0,0);break;
   case'splat':a.globalAlpha=clamp(q<.06?q*16:q>.6?(1-q)/.4:1)*.93;a.beginPath();for(const[u,v,r]of p.f){a.moveTo(u*s+r*s,v*s);a.arc(u*s,v*s,r*s*Math.min(1,q*18),0,7)}a.fill();a.globalAlpha*=.5;a.fillStyle='#fff';a.beginPath();a.ellipse(-s*.28,-s*.3,s*.16,s*.09,-.6,0,7);a.fill();break;
   case'photo':{a.shadowColor='rgba(0,0,0,.4)';a.shadowBlur=14;a.fillStyle='#fff';a.fillRect(-s*.5,-s*.58,s,s*1.22);a.shadowBlur=0;a.fillStyle='#8fc4ff';a.fillRect(-s*.42,-s*.5,s*.84,s*.84);const i=shot(p.i+'.webp');if(ok(i)){const g=GEO[p.i],w=i.naturalWidth,h=i.naturalHeight,z=h*.44;a.drawImage(i,clamp(g.x*w-z/2,0,Math.max(0,w-z)),clamp(g.y*h-z*.52,0,h),Math.min(z,w),z,-s*.42,-s*.5,s*.84,s*.84)}break}
   case'stitch':{a.setLineDash([s*.085,s*.055]);a.lineWidth=s*.045;a.lineCap='round';const N=60,m=Math.min(N,Math.ceil(q*2*N));a.beginPath();for(let j=0;j<=m;j++){const w=j/N*6.2832,X=16*Math.sin(w)**3/16,Y=-(13*Math.cos(w)-5*Math.cos(2*w)-2*Math.cos(3*w)-Math.cos(4*w))/16;a.lineTo(X*s,Y*s)}a.stroke();break}
   case'glow':{const g=a.createRadialGradient(0,0,0,0,0,s);g.addColorStop(0,p.c);g.addColorStop(1,'rgba(255,255,255,0)');a.fillStyle=g;a.beginPath();a.arc(0,0,s,0,7);a.fill();break}
   case'flash':a.setTransform(DPR,0,0,DPR,0,0);a.globalAlpha=.75*(1-q);a.fillStyle='#fff';a.fillRect(0,0,W,H)}
  a.restore()}

/* ---------- the robot on the stage ---------- */
const shipX=()=>sx*W,shipB=()=>H-sy*H,bodyB=()=>sy*H+58+RH*.5; // px: middle, bottom of saucer, body centre above the floor
let tk=0,an=null;
const R={id:'m02',f:face,s:n=>SND.play(n,{p:PITCH[R.id],solo:true}),a:(k,o)=>{if(an)an.cancel();if(!calm&&bot.animate)an=bot.animate(k,o)},w:(f,ms)=>{const t=tk;setTimeout(()=>{if(t===tk)f()},ms)},
 head:()=>{const g=GEO[R.id];return[shipX()+(g.x-.5)*g.r*RH,shipB()-46-RH*(1-g.y)]},
 b(k,n,at){const[hx,hy]=R.head(),x=at==='mouth'?hx:shipX(),y=at==='feet'?shipB()-52:at==='mouth'?hy+RH*.05:shipB()-52-RH*.5;
   if(k==='mine')return burst('icon',n,x,y,{i:THEME[R.id],s:15,g:260,v:260,c:rob(R.id)[2]});if(k==='note')return burst('icon',n,x,y-20,{i:'fmusic-note',s:14,g:-60,v:150,l:1.2});if(k==='bolt')return burst('icon',n,hx,hy,{i:'flightning',s:14,g:0,v:240,c:'#ffe277',l:.6});
   if(k==='ring')return[0,.18,.36].slice(0,n).forEach(d=>add({k:'ring',x:hx,y:hy-20,s:26,l:.8,d,c:'#fff'}));if(k==='smoke')return burst('smoke',n,x,y,{v:90,g:-30,s:11,l:.7,c:'#fff',up:at==='mouth'});burst(k,n,x,y-20,{s:k==='heart'?12:11,v:210,g:k==='heart'?-90:60,l:1.2,c:k==='heart'?'#ff8fa3':0})},
 t(s,z){const[x,y]=R.head();add({k:'text',x2:s,x:x+RH*.22,y:y-RH*.2,vx:16,vy:-44,s:z,l:1.1,c:'#fff',vr:.2})},
 x(){const x=shipX(),y=shipB()-52-RH*.5,[hx,hy]=R.head();
   if(R.id==='m01'){burst('icon',7,hx,hy-RH*.18,{i:THEME.m01,s:17,g:-40,v:200,c:'#ffe277',up:1,l:1.3});add({k:'glow',x:x+RH*.03,y:shipB()-52-RH*.57,s:RH*.28,l:.9,c:'rgba(90,245,255,.95)'});R.t('A+!',30)}
   else if(R.id==='m02')for(let i=0;i<11;i++)add({k:'icon',i:'fgear',x:x+(Math.random()-.5)*60,y:y-40,vx:(Math.random()-.5)*330,vy:-260-Math.random()*190,g:760,vr:(Math.random()-.5)*12,s:10+Math.random()*12,l:1.6,c:any(['#93cf45','#cfd4ea','#ffb454']),f:'bounce',d:i*.03});
   else if(R.id==='m03')for(let i=0;i<5;i++){const n=7+Math.random()*4,f=[[0,0,.62]];for(let j=0;j<n;j++){const a=j/n*6.28+Math.random()*.4,q=.62+Math.random()*.55;f.push([Math.cos(a)*q,Math.sin(a)*q,.12+Math.random()*.2])}add({k:'splat',x:W*(.12+Math.random()*.76),y:H*(.14+Math.random()*.5),s:34+Math.random()*38,l:2.4,d:i*.13,f,c:any(['#f0685a','#ffc93c','#5aa9ff','#7ed36b','#b079f0','#ff9d4d'])})}
   else if(R.id==='m04')add({k:'stitch',x,y:y-RH*.05,s:RH*.62,l:1.7,c:'#ffb3f0'});
   else{add({k:'flash',l:.45});add({k:'photo',i:any(ROB)[0],x:x+RH*.34,y:y-10,vx:34,vy:-150,g:150,r:-.15,vr:.25,s:RH*.62,l:2.1,d:.16})}}};
const go2=n=>{tk++;TRICKS[n](R)};
let pk={n:0,t:0,h:[]},act=performance.now(),nudge=0;
function poke(x,y){const now=performance.now(),r=bot.getBoundingClientRect(),v=(y-r.top)/r.height;pk.n=now-pk.t<1100?pk.n+1:1;pk.t=now;add({k:'ring',x,y,s:15,l:.4,c:'#fff'});hush();
  let n;if(pk.n===10)n='dizzy';else if(pk.n===17)n='grumpy';else if(pk.n===18)n='love';else if(pk.n===26){n='burp';confetti(40)}else n=any((v<.42?HEAD:v<.72?BELLY:FEET).filter(k=>!pk.h.includes(k)));
  pk.h=[n,...pk.h].slice(0,3);go2(n);if(pk.n>2)add({k:'text',x2:'×'+pk.n,x:x+30,y:y-34,vy:-60,s:Math.min(46,20+pk.n),l:.7,c:pk.n>9?'#ffe277':'#fff'});
  if(pk.n>C.pk){C.pk=pk.n;keep()}if(!C.tr.includes(n)){C.tr.push(n);C.neu++;keep();badge();if(C.tr.length>1)add({k:'text',x2:'New trick!',x:W/2,y:Math.max(60,r.top-4),vy:-14,s:24,l:1.3,c:'#ffe277'})}}
let bt=0;const bub=$('bub');
function say(t,ms=2400){bub.textContent=t;bub.style.marginLeft='0';const over=sxT*W+29+bub.offsetWidth-W+10;if(over>0)bub.style.marginLeft=-over+'px';bub.classList.add('on');clearTimeout(bt);bt=setTimeout(hush,ms)}function hush(){bub.classList.remove('on')}
const LINES=['Tap me!','Psst. Over here!','Beep boop?','My feet are ticklish.','Please do not press my nose.','That cloud looks soft. Tap it!','I can do tricks!','Belly rub?'];
// What happens when you tap something in the sky
const wob=(e,k,d=700)=>{if(!calm&&e.animate)e.animate(k.map(t=>({transform:t})),{duration:d,easing:'ease-out'})};
const SQ=['none','scale(1.14,.86)','scale(.92,1.09)','scale(1.04,.97)','none'];
const TAP={
 cloud:(e,x,y)=>{wob(e,SQ);SND.play('poof');burst('smoke',5,x,y,{c:'#fff',v:80,g:0,s:12,l:.6});for(let i=0;i<9;i++)add({k:'icon',i:'fdrop',c:'#5aa0ff',x:x+(Math.random()-.5)*90,y:y+16,vy:120,g:420,s:6,l:.9,d:Math.random()*.4})},
 balloon:e=>{wob(e,['none','translateY(-60px) rotate(6deg)','translateY(-46px) rotate(-5deg)','none'],1500);SND.play('flare')},
 plane:e=>{wob(e,['none','translate(30px,-50px) rotate(-40deg)','translate(0,-86px) rotate(-180deg)','translate(-30px,-40px) rotate(-300deg)','rotate(-360deg)'],1300);SND.play('prop')},
 station:(e,x,y)=>{wob(e,['none','rotate(8deg)','rotate(-6deg)','none']);SND.play('beeps');burst('star',5,x,y,{s:7})},
 moon:e=>{wob(e,['none','translateY(-34px) scale(.95,1.05)','translateY(0) scale(1.09,.92)','translateY(-10px)','none'],800);SND.play('boing',{x:.8})},
 mars:(e,x,y)=>{wob(e,['none','rotate(-9deg) scale(1.05)','rotate(6deg)','none']);SND.play('storm');burst('smoke',12,x,y,{c:'#d9764a',v:170,g:0,s:13,l:.9})},
 jupiter:e=>{wob(e,['none','rotate(14deg) scale(1.04)','rotate(-9deg)','none'],1100);SND.play('storm')},
 saturn:(e,x,y)=>{wob(e,['none','rotate(-26deg)','rotate(16deg)','rotate(-6deg)','none'],1200);SND.play('ting');burst('star',9,x,y,{c:'#ffe9bd',s:7})},
 neptune:(e,x,y)=>{wob(e,['none','translateX(16px)','translateX(-10px)','none'],900);SND.play('wind');for(let i=0;i<16;i++)add({k:'icon',i:'fsnowflake',c:'#d6ecff',x:x-60,y:y+(Math.random()-.5)*160,vx:260+Math.random()*160,vy:(Math.random()-.5)*50,s:8,vr:3,l:1,d:Math.random()*.4})},
 pluto:(e,x,y)=>{wob(e,['none','scale(1.14)','none','scale(1.14)','none'],800);SND.play('love');burst('heart',9,x,y,{c:'#ff9fb0',g:-80})},
 probe:(e,x,y)=>{wob(e,['none','rotate(10deg)','rotate(-8deg)','none']);SND.play('morse');[0,.2,.4].forEach(d=>add({k:'ring',x,y,s:30,l:.9,d,c:'#ffd35c'}))},
 star:(e,x,y)=>{wob(e,['none','scale(1.12)','scale(.97)','none']);SND.play('flare');burst('star',18,x,y,{c:'#ffc34a',v:320})},
 astro:e=>{wob(e,['none','rotate(24deg)','rotate(-20deg)','rotate(24deg)','none'],1000);SND.play('hi',{p:1.5});say('Hello, space friend!',1500)},
 ufo:e=>{wob(e,['none','translateX(20px) rotate(-10deg)','translate(150vw,-60px) rotate(16deg)','translate(-150vw,40px)','none'],1500);SND.play('alien')},
 comet:(e,x,y)=>{wob(e,['none','translate(-40px,24px)','none']);SND.play('ting');burst('star',12,x,y,{c:'#c9edff'})},
 duck:(e,x,y)=>{wob(e,SQ,420);SND.play('squeak');add({k:'text',x2:'squeak!',x,y:y-50,vy:-40,s:22,l:.9,c:'#ffe277'})},
 whale:(e,x,y)=>{wob(e,['none','translateY(-24px) rotate(-8deg)','translateY(10px) rotate(6deg)','none'],1300);SND.play('dizzy',{p:.42});for(let i=0;i<14;i++)add({k:'icon',i:'fdrop',c:'#a9d8ff',x:x-30,y:y-34,vx:(Math.random()-.5)*110,vy:-240-Math.random()*80,g:520,s:7,l:1.1,d:Math.random()*.3})},
 teapot:(e,x,y)=>{wob(e,['none','rotate(-28deg)','rotate(-24deg)','none'],1100);SND.play('nap',{p:1.7});burst('smoke',6,x-50,y-20,{c:'#fff',v:60,g:-60,s:8})},
 ground:(e,x,y)=>{SND.play('bird');for(let i=0;i<5;i++)add({k:'text',x2:'⌄',x,y,vx:(Math.random()-.5)*240,vy:-190-Math.random()*90,g:-20,s:26,l:1.5,c:'#17324a',d:i*.05,f:'plain'})},
 pad:()=>{SND.play('honk');wob(pad,['none','scaleY(.8)','none'],260);R.b('smoke',4,'feet');$('lamps').animate&&$('lamps').animate([{fill:'#ff5d5d'},{fill:'#7ee0b0'},{fill:'#fff6c9'}],{duration:500})}};

/* ---------- flight ---------- */
function launch(o){$('prop').classList.remove('on');const l=S.last,c=cur(),to=S.tot[c],from=l.from,d=to-from,r=S.mode==='day'?rnd(dayN()*31+S.q*7+1):Math.random,n=clamp(Math.round(4+d*.07),4,11),ph=r()*6.3,kk=6.28*(.55+d/75)/d,px=a=>.47+.28*Math.sin(ph+(a-from)*kk),L=[];
  for(let i=0;i<n;i++){const a=from+4.5+(d-1)*(i+.5)/n;L.push({k:'star',x:px(a),a})}
  if(d>=20){const a=from+d*(.38+r()*.4),left=C.th.length<THINGS.length?THINGS.filter(t=>!C.th.includes(t[0])):THINGS;L.push({k:'thing',i:r()<.75?any(left)[0]:any(THINGS)[0],x:px(a)>.47?.15:.79,a})}
  if(r()<(d<43?.6:.34)){const a=from+Math.min(d-1,6+d*(.2+r()*.5));L.push({k:'gift',x:px(a)>.47?.17:.77,a})}
  if(from+d>66)for(let i=0;i<clamp(Math.floor((d-18)/20),0,4);i++){const a=Math.max(62,from+9)+(d-12)*(i+.5)/4;if(a<to-2)L.push({k:'rock',i:1+Math.floor(r()*3),x:clamp(.94-px(a)+(r()-.5)*.16,.12,.8),a,q:r()*6,z:.8+r()*.5})}
  F={o,c,from,to,L,t:0,v:0,vm:clamp(5+d*.21,8,28),ph:'charge',mag:S.mag===c+1,thr:0,h:performance.now(),lr:reach(from)};S.mag=0;
  S.screen='fly';views.forEach(x=>$(x).hidden=true);stage.classList.add('fly');ship.classList.add('go');hush();sxT=.5;seat();SND.play('charge');tk++;face.set(o.t>2?'star':'round',620,'o');
  R.a([{transform:'none'},{transform:'scale(1.12,.82)'},{transform:'scale(1.14,.8) translateX(2px)'},{transform:'scale(1.14,.8) translateX(-2px)'},{transform:'scale(.93,1.12) translateY(-10px)'},{transform:'none'}],{duration:760});
  if(C.fly<3){C.fly++;keep();toast('Drag to steer!','Catch the stars');$('hand').className='';void $('hand').offsetWidth;$('hand').className='on'}else if(crew()&&C.fly<6){C.fly++;keep();toast('Snowball fight!','The others tap the sky')}else if(S.net&&N.tip<2){N.tip++;toast('Snowball fight!','Tap the other robots')}
  if(calm){S.tot[c]+=5;l.c=5;F.to+=5;alt=altT=F.to;land()}}
function hit(p){p.got=1;const x=p.x*W,y=H-(bodyB()+(p.a-alt)*U),l=S.last;
  if(p.k==='star'){l.c++;F.to++;S.tot[F.c]++;SND.play('grab',{x:l.c});burst('star',5,x,y,{s:8,v:150});add({k:'text',x2:'+1',x,y:y-20,vy:-70,s:20,l:.6});if(face.k==='oval')face.set('happy',380,'open')}
  else if(p.k==='rock'){SND.play('rock');F.v*=.3;tk++;face.set('spiral',900,'wavy');R.a(K(['none','rotate(20deg) translateX(10px)','rotate(-16deg)','rotate(9deg)','none'])[0],{duration:700});add({k:'img',i:`rock${p.i}.webp`,x,y,vx:(x>shipX()?1:-1)*300,vy:-160,g:300,vr:9,s:32*p.z,l:1});shake(5);add({k:'text',x2:'bonk!',x,y:y-40,vy:-50,s:26,l:.8})}
  else if(p.k==='snow')splash(x,y);
  else if(p.k==='thing'){const t=THINGS.find(q=>q[0]===p.i),neu=!C.th.includes(p.i);l.th=p.i;SND.play('thing');burst('star',9,x,y,{c:'#ffe277'});add({k:'ring',x,y,s:30,l:.5,c:'#fff'});toast('You found '+t[1]+'!',neu?'New in your passport':'');if(neu){C.th.push(p.i);C.neu++;S.got.th.push(p.i);keep();badge()}F.to+=3;S.tot[F.c]+=3;l.c+=3;face.set('heart',900,'open')}
  else if(p.k==='gift'){SND.play('gift');burst('star',14,x,y,{v:260});const g=any(['x2','mag','ten','x2']);face.set('star',900,'open');if(g==='x2'){S.dbl[F.c]=1;l.g='Next answer counts double';toast('Double fuel!','Your next answer counts double')}else if(g==='mag'){F.mag=1;S.mag=F.c+1;l.g='Star magnet';toast('Star magnet!','Stars come to you')}else{F.to+=10;S.tot[F.c]+=10;l.g='+10 rocket boost';l.b=(l.b||0)+10;toast('Rocket boost!','10 stars extra');F.v=Math.min(30,F.v+9)}}}
function splash(x,y){SND.play('snow');tk++;face.set('squint',800,'wavy');burst('smoke',12,x,y,{c:'#fff',v:170,s:12,g:160});for(let i=0;i<3;i++)add({k:'splat',x:shipX()+(Math.random()-.5)*60,y:H-bodyB()-RH*(.05+Math.random()*.3),s:20,l:1.1,c:'#f4faff',f:[[0,0,.8],[.6,.2,.4],[-.5,.4,.45],[.1,-.6,.4]],vy:20});add({k:'text',x2:any(['splat!','brrr!','gotcha!']),x,y:y-44,vy:-50,s:26,l:.9,c:'#cfe6ff'});R.a(K(['none','scale(1.1,.86)','none'])[0],{duration:260})}
const shake=n=>{if(!calm&&objs.animate)for(const e of[cv,fc])e.animate([[n,0],[-n,n],[n/2,-n],[0,0]].map(([a,b])=>({transform:`translate(${a}px,${b}px)`})),{duration:240})};
function flyStep(dt){F.t+=dt;const l=S.last;
  if(F.ph==='charge'){R.b('smoke',1,'feet');if(F.t>.66){F.ph='go';SND.play('whoosh',{x:1+(F.to-alt)/F.vm});burst('smoke',12,shipX(),shipB()-10,{c:'#fff',v:170,g:-20,s:15,l:.9});face.set(F.o.t>2?'star':'happy',900,'open')}return}
  const rem=F.to-alt,want=Math.min(F.vm,2.6+rem*2.7);F.v+=(want-F.v)*(1-Math.exp(-dt*(want>F.v?2.7:10)));alt=altT=Math.min(F.to,alt+F.v*dt);vel=F.v;if(S.net&&performance.now()-N.pp>80){N.pp=performance.now();tell({t:'p',a:Math.round(alt*10)/10,x:Math.round(sx*1000)/1000})}
  const cb=.05,rainbow=F.o.t>2;if(Math.random()<dt*46){const c=rainbow?`hsl(${(F.t*220)%360} 95% 70%)`:rob(R.id)[2];for(const o of[-16,16])add({x:shipX()+o,y:shipB()+6,vy:150+F.v*8,vx:(Math.random()-.5)*30,s:rainbow?9:6,l:.55,c})}
  for(const p of F.L){if(p.got)continue;if(p.k==='snow'){p.a+=p.va*dt;if(p.a<alt-14)p.got=1}
    if((F.mag)&&p.k!=='rock'&&p.k!=='snow'&&Math.abs(p.a-alt)<15){p.x+=(sx-p.x)*dt*5;p.a+=(alt-p.a)*dt*4}
    const dy=(p.a-alt)*U,dx=(p.x-sx)*W;if(Math.abs(dy)<RH*.42+8&&Math.abs(dx)<(p.k==='rock'?46:60))hit(p)}
  const rr=reach(alt);if(rr!==F.lr&&alt>F.from){F.lr=rr;arrive(rr)}
  if(F.to-alt<.04)land();else if(performance.now()-F.h>16000){alt=altT=F.to;land()}}
function arrive(s){const neu=!C.st.includes(s.id);if(neu){C.st.push(s.id);C.neu++;S.got.st.push(s.id);keep();badge();SND.play('stamp');burst('paper',16,W/2,H*.2,{v:240,g:240,s:8,l:1.3})}else SND.play('ting');toast((s.s||s.n)+'!',neu?'New stamp in your passport':'');if(s.el)wob(s.el.firstElementChild,['none','scale(1.07) rotate(4deg)','scale(.98) rotate(-3deg)','none'],900);if(s.id==='star')confetti(70)}
function land(){const o=F.o;F=null;vel=0;if(S.net)landed();stage.classList.remove('fly');ship.classList.remove('go');result();
  setTimeout(()=>{if(S.screen!=='res')return;SND.play('t'+o.t);if(o.t>2){go2(o.t>3?'starry':'hop');burst('star',o.t>3?34:16,shipX(),H-bodyB(),{v:340,s:12,l:1.4});if(o.t>3){confetti(46);shake(4)}}else face.set('happy',900,'smile')},120)}
const toast=(s,sub)=>{const e=$('toast');e.textContent=s;if(sub){const m=document.createElement('small');m.textContent=sub;e.append(m)}e.className='';void e.offsetWidth;e.className='on'};
function rail(){$('rail').innerHTML=STOPS.slice(1).map(s=>`<i class="${C.st.includes(s.id)?'on':''}" style="bottom:${s.at/5}%"></i>`).join('')+S.pilots.map((p,i)=>`<span data-i="${i}" style="bottom:${Math.min(100,S.tot[i]/5)}%;border-color:${rob(p)[2]};background-image:url(${p}.webp);z-index:${i===cur()?3:1}"></span>`).join('')}

/* ---------- one clock for everything that moves ---------- */
let lastT=0,shown=-9,dirty=false,railEl=null,shX=0,lit=0;
function frame(t){requestAnimationFrame(frame);const dt=Math.min(.1,(t-lastT)/1000||0);lastT=t;if(document.hidden)return;
  const e=r=>calm?1:1-Math.exp(-dt*r);
  if(F)flyStep(dt);else{const d=altT-alt;alt=Math.abs(d)<.05?altT:alt+d*e(4.5);vel=Math.abs(d)<.05?0:d*4.5}
  const ox=sx;sx+=(sxT-sx)*e(F&&F.ph==='go'?13:7);sy+=(syT-sy)*e(6);const tv=clamp((sx-ox)*W*1.6,-22,22);lean+=(tv-lean)*e(10);
  ship.style.transform=`translate3d(${((sx-.5)*W).toFixed(1)}px,${(-sy*H).toFixed(1)}px,0)`;tilt.style.transform=Math.abs(lean)>.1?`rotate(${lean.toFixed(1)}deg)`:'';
  const fl=F?F.ph==='go'?1.3+Math.random()*.7:.7+Math.random()*.5:.42+Math.random()*.16+lit;lit*=.9;pad.style.setProperty('--fl',fl.toFixed(2));
  if(Math.abs(alt-shown)>.005){shown=alt;objs.style.transform=`translate3d(0,${(alt*U).toFixed(1)}px,0)`;$('dusk').style.opacity=clamp((alt-32)/34);$('space').style.opacity=clamp((alt-62)/44);cv.style.opacity=clamp((alt-55)/38);
    for(const o of objs.children)if(o._at!==undefined){const y=(o._at-alt)*U;o.style.visibility=y>-760&&y<H+420?'visible':'hidden'}}
  if(alt>50&&(vel>.5||t-shX>70)){shX=t;cx.clearRect(0,0,W,H);const v=Math.abs(vel);for(const[a,b,r,z,p,c]of st){const y=(b+alt*U*z*.4)%H;cx.globalAlpha=.45+.5*Math.abs(Math.sin(t/900+p));cx.fillStyle=c<.12?'#ffd9a0':c<.24?'#a9c8ff':'#fff';if(v>9)cx.fillRect(a,y-v*z*1.9,r*1.3,r+v*z*1.9);else{cx.beginPath();cx.arc(a,y,r,0,6.3);cx.fill()}}cx.globalAlpha=1}
  if(F||P.length||dirty){fx.clearRect(0,0,W,H);dirty=false;if(F)picks(t);for(let i=P.length-1;i>=0;i--){const p=P[i];if(p.d>0){p.d-=dt;continue}p.t+=dt;if(p.t>=p.l){P.splice(i,1);continue}p.vy+=p.g*dt;p.x+=p.vx*dt;p.y+=p.vy*dt;p.r+=p.vr*dt;if(p.f==='bounce'&&p.y>H-26&&p.vy>0){p.y=H-26;p.vy*=-.55;p.vx*=.8}if(p.k==='dot'||p.k==='smoke')p.vx*=1-dt*1.5;spark(p)}if(P.length||F)dirty=true}
  face.tick(t);if(N.on)mates(dt,t);
  if(F){$('score').lastChild.nodeValue=Math.round(alt);if(!railEl||!railEl.isConnected)railEl=$('rail').querySelector(`span[data-i="${F.c}"]`);if(railEl)railEl.style.bottom=Math.min(100,alt/5)+'%'}else railEl=null;
  if(t-act>7000&&t-nudge>9000&&!calm&&!$('sheet').offsetParent){nudge=t;if(S.screen==='home')say(C.tr.length<4&&Math.random()<.6?LINES[0]:any(LINES));else if(S.screen==='play'&&!S.hint&&t-act>13000)say('Hmm. Need a hint?')}}
let starSp=null;
function picks(t){if(!starSp){starSp=document.createElement('canvas');starSp.width=starSp.height=108;const c=starSp.getContext('2d');c.translate(54,54);const g=c.createRadialGradient(0,0,4,0,0,54);g.addColorStop(0,'rgba(255,220,110,.75)');g.addColorStop(1,'rgba(255,220,110,0)');c.fillStyle=g;c.fillRect(-54,-54,108,108);c.lineJoin='round';c.lineWidth=7;c.strokeStyle='#ffb52e';c.fillStyle='#ffe277';starPath(c,0,0,29);c.stroke();c.fill();c.fillStyle='rgba(255,255,255,.75)';c.beginPath();c.ellipse(-8,-9,7,4,-.7,0,7);c.fill()}
  const b=bodyB();for(const p of F.L){if(p.got)continue;const x=p.x*W,y=H-(b+(p.a-alt)*U);if(y<-70||y>H+70)continue;fx.save();fx.translate(x,y);
    if(p.k==='star'){fx.rotate(Math.sin(t/400+p.a)*.25);const s=54+4*Math.sin(t/180+p.a);fx.drawImage(starSp,-s/2,-s/2,s,s)}
    else if(p.k==='rock'){fx.rotate(p.q+t/900);const i=shot(`rock${p.i}.webp`),s=74*p.z;if(ok(i))fx.drawImage(i,-s/2,-s/2,s,s)}
    else if(p.k==='snow'){fx.fillStyle='#eaf4ff';fx.beginPath();fx.arc(0,0,17,0,7);fx.fill();fx.fillStyle='#b9d4f2';fx.beginPath();fx.arc(5,6,9,0,7);fx.fill()}
    else if(p.k==='gift'){fx.rotate(Math.sin(t/260)*.14);fx.fillStyle='#ff5d8a';fx.shadowColor='rgba(255,120,170,.9)';fx.shadowBlur=18;fx.beginPath();fx.roundRect?fx.roundRect(-23,-23,46,46,11):fx.rect(-23,-23,46,46);fx.fill();fx.shadowBlur=0;const i=icon('_gift','#ffffff');if(ok(i))fx.drawImage(i,-17,-17,34,34)}
    else{const s=34+1.5*Math.sin(t/300),g=fx.createRadialGradient(-10,-12,3,0,0,s);g.addColorStop(0,'rgba(255,255,255,.5)');g.addColorStop(.6,'rgba(190,220,255,.2)');g.addColorStop(1,'rgba(220,240,255,.6)');fx.fillStyle=g;fx.beginPath();fx.arc(0,0,s,0,7);fx.fill();fx.lineWidth=2;fx.strokeStyle='rgba(255,255,255,.8)';fx.stroke();fx.rotate(Math.sin(t/500)*.3);const i=icon(p.i,'#ffe9a8');if(ok(i))fx.drawImage(i,-21,-21,42,42)}
    fx.restore()}}

/* ---------- fingers ---------- */
const low=()=>W>560&&H<480;let steer=null;
function gaze(x,y,ms){const[hx,hy]=R.head();face.look((x-hx)/(W*.32),(y-hy)/(H*.3),ms||1100)}
stage.addEventListener('pointerdown',e=>{act=performance.now();const x=e.clientX,y=e.clientY;
  const mt=N.on&&e.target.closest('.mate');if(mt){SND.ready();return tapMate(+mt.dataset.s)}
  if(F){if(crew()&&y<H*.46&&F.ph==='go'){if(F.thr<6){F.thr++;SND.play('thrown');F.L.push({k:'snow',x:x/W,a:alt+(H-y-bodyB())/U,va:-8});add({k:'ring',x,y,s:14,l:.3,c:'#cfe6ff'})}return}steer=e.pointerId;sxT=clamp(x/W,.1,.84);return}
  SND.ready();const t=e.target;gaze(x,y);
  if(t.closest('#bot'))return poke(x,y);if(t.closest('#pad'))return TAP.pad();
  const o=t.closest('[data-f]');if(o){const g=o.classList.contains('ob')?o.firstElementChild:o;TAP[o.dataset.f]&&TAP[o.dataset.f](g,x,y);return}
  add({k:'ring',x,y,s:12,l:.4,c:'#fff'});burst(alt>60?'star':'dot',5,x,y,{v:110,s:alt>60?8:5,g:120,l:.6});SND.play('tick')});
addEventListener('pointermove',e=>{if(F&&(e.pointerId===steer||(e.pointerType==='mouse'))){sxT=clamp(e.clientX/W,.1,.84)}else if(!F&&(e.pointerType==='mouse'||e.pressure>0))gaze(e.clientX,e.clientY,700)},{passive:true});
addEventListener('pointerdown',e=>{act=performance.now();if(!F&&!stage.contains(e.target))gaze(e.clientX,e.clientY,600)},{capture:true,passive:true});
addEventListener('pointerup',e=>{if(e.pointerId===steer)steer=null});addEventListener('pointercancel',e=>{if(e.pointerId===steer)steer=null});
addEventListener('keydown',e=>{act=performance.now();if(F&&(e.key==='ArrowLeft'||e.key==='ArrowRight')){sxT=clamp(sxT+(e.key==='ArrowLeft'?-.13:.13),.1,.84);e.preventDefault()}if(e.key==='Escape'&&!$('sheet').hidden)shut()});
document.addEventListener('dblclick',e=>e.preventDefault());document.addEventListener('gesturestart',e=>e.preventDefault());

/* ---------- screens ---------- */
const views=['vhome','vplay','vres','vend','vlob'];
function show(v){views.forEach(x=>$(x).hidden=x!==v);const c=$(v).querySelector('.card');c.classList.remove('in1');void c.offsetWidth;c.classList.add('in1');$('home').hidden=v==='vhome';$('hub').hidden=v!=='vhome';$('pass').hidden=v==='vplay'||v==='vres';$('dots').style.visibility=$('score').style.visibility=v==='vplay'||v==='vres'?'visible':'hidden';$('rail').style.opacity=v==='vplay'||v==='vres'?1:0;seat()}
let topY=0;
function seat(){const top=1-(RH+128)/H,over=id=>{const r=$(id).getBoundingClientRect();topY=r.top;return(H-r.top+20)/H};
  if(low()&&S.screen!=='fly'){sxT=.76;syT=S.screen==='end'&&S.pilots.length>1?1.3:.1;return}
  if(S.screen==='home'){sxT=.5;syT=Math.min(over('foot'),1-(RH+158)/H)}else if(S.screen==='lobby'){sxT=.5;syT=Math.min(over('vlob'),1-(RH+100)/H)}else if(S.screen==='play'){sxT=.46;syT=.07}else if(S.screen==='fly')syT=.13;else if(S.screen==='res'){sxT=.5;syT=Math.min(over('vres'),Math.max(top,.3))}else if(S.screen==='end'){sxT=.5;syT=S.pilots.length>1?1.35:Math.min(over('vend'),Math.max(top,.3))}}
function paint(id){const r=rob(id),s=document.documentElement.style;s.setProperty('--c',r[2]);s.setProperty('--on',r[3]);if(R.id!==id||!img.dataset.id){R.id=S.look=id;img.dataset.id=id;img.src=id+'b.webp';face.fit(id,RH);if(img.decode)img.decode().then(fitBot,()=>{})}}
const badge=()=>{const n=C.neu;$('pass').innerHTML=ic('_stamp')+(n?`<em>${n}</em>`:'')};
function hud(){$('dots').innerHTML=[...Array(S.n)].map((_,i)=>`<i class="${i<S.q?'d':i===S.q?'n':''}"></i>`).join('');$('score').innerHTML=ic('_star');$('score').append(String(S.tot[cur()]))}
$('logo').innerHTML=[...'Rareship'].map(c=>`<span>${c}</span>`).join('');$('logo').onpointerdown=e=>{const i=[...$('logo').children].indexOf(e.target);if(i<0)return;SND.play('key',{x:i});wob(e.target,['none','translateY(-22px) rotate(-10deg)','translateY(0) scale(1.14,.86)','none'],500);act=performance.now()};
function home(){S.screen='home';F=null;save();fresher();theme();altT=0;paint(S.pilots[S.pilots.length-1]);
  $('pick').innerHTML=ROB.map(r=>{const k=S.pilots.indexOf(r[0]);return`<button type="button" data-r="${r[0]}" aria-pressed="${k>=0}" aria-label="Robot ${r[1]}" style="--k:${r[2]};--o:${r[3]}"><span style="background-image:url(${r[0]}.webp)"></span>${r[1]}${S.crew&&!S.own&&k>=0?`<em>${k+1}</em>`:''}</button>`}).join('');
  const way=S.crew&&NET.can();if(!way)S.own=0;$('way').hidden=!way;$('way').querySelectorAll('button').forEach(b=>b.setAttribute('aria-pressed',+b.dataset.w===S.own));$('wayp').hidden=!S.own;$('wayp').textContent='2 to 4 phones on the same Wi-Fi. Open this game on each one.';
  $('vhome').classList.toggle('c',!!S.crew);$('how').hidden=S.crew;$('len').hidden=!S.crew||!!S.own;$('len').querySelectorAll('button').forEach(b=>b.setAttribute('aria-pressed',+b.dataset.n===S.n));
  const d=mem('day'),g=mem('game'),on=!S.crew&&g&&g.S&&g.S.v===2&&Date.now()-g.at<864e5;
  $('mday').innerHTML=S.own?ic('_device-mobile')+'<span>Connect the phones<small>Hold them face to face</small></span>':S.crew?ic('_rocket-launch')+`<span>${S.pilots.length>1?'Launch the crew':'Pick 2, 3 or 4 robots'}<small>${S.pilots.length>1?'One phone, take turns':'Tap the robots above'}</small></span>`:on?ic('_rocket-launch')+`<span>Keep flying<small>Question ${Math.min(g.S.q+1,g.S.n)} of ${g.S.n} is waiting</small></span>`:ic('_calendar-blank')+`<span>Today's flight<small>${d&&d.d===day()?'You reached '+reach(d.t).n+' with '+d.t+' stars':'Same 5 questions for everyone'}</small></span>`;
  $('mfree').innerHTML=ic(S.crew?'_x':'_shuffle')+(S.crew?'<span>Back<small>one player</small></span>':'<span>Free flight<small>new questions</small></span>');
  $('mcrew').innerHTML=ic('_users-three')+`<span>Together<small>${NET.can()?'one phone or more':'2 to 4, one phone'}</small></span>`;$('mcrew').hidden=S.crew;$('mfree').style.gridColumn=S.crew?'1/-1':'';badge();show('vhome')}
function start(mode){fresher();const p=S.pilots,cr=p.length>1,n=cr?S.n:FULL;S=Object.assign(fresh(),{mode,pilots:p,crew:false,n,look:S.look});S.qs=mode==='day'?pickDay().slice(0,n):pickFree(n);if(mode==='day')saw(S.qs);S.tot=p.map(()=>0);S.log=p.map(()=>[]);S.str=p.map(()=>0);S.dbl=p.map(()=>0);SND.ready();SND.play('tick');turn()}
let sent=0;
const TH={A:['#3fbf7a','#0f5a3c'],B:['#ff9a3d','#a2401c'],C:['#3aa7e8','#124a8a'],D:['#9a7bf2','#3a2590'],E:['#f26aa8','#8a1f5e']};let tn=0,pq='';
function theme(g){const a=$('tintA'),b=$('tintB'),on=tn?a:b,off=tn?b:a,pr=$('prop');if(!g){a.style.opacity=b.style.opacity=0;pr.classList.remove('on');pq='';return}
  if(g!==pq){pq=g;tn^=1;const n=tn?a:b,o=tn?b:a,[c1,c2]=TH[g];n.style.background=`radial-gradient(120% 90% at 78% 24%,${c1}66,${c2}55 55%,transparent 100%)`;n.style.zIndex=1;o.style.zIndex=0;n.style.transition='none';n.style.clipPath='circle(0% at 78% 30%)';n.style.opacity=1;void n.offsetWidth;n.style.transition='clip-path .9s cubic-bezier(.3,.7,.2,1),opacity .8s';n.style.clipPath='circle(150% at 78% 30%)';setTimeout(()=>{if(tn===(n===a?1:0))o.style.opacity=0},900)}else on.style.opacity=1}
function prop(q){const pr=$('prop'),[c1,c2]=TH[q.g]||TH.C;pr.style.setProperty('--k',c1);pr.style.setProperty('--o',c2);pr.innerHTML=ic(q.c);pr.dataset.n=0;
  pr.classList.remove('on');const id=S.q+'/'+S.p,put=()=>{if(S.screen!=='play'||F||id!==S.q+'/'+S.p)return;const r=bot.getBoundingClientRect(),cd=$('vplay').querySelector('.card').getBoundingClientRect(),side=cd.right<r.left+10,x=side||r.left>W-r.right+40?Math.max(cd.right*side+46,r.left-34):Math.min(W-60,r.right+34),y=clamp(r.top+r.height*.6,side?70:cd.bottom+48,H-70);pr.style.left=x+'px';pr.style.top=y+'px';pr.classList.add('on')};setTimeout(put,750);setTimeout(put,1700)}
const PROPA=[[[{transform:'rotate(0)'},{transform:'rotate(360deg) scale(1.15)',offset:.6},{transform:'rotate(360deg)'}],620,'spin'],[[{transform:'none'},{transform:'translateY(-46px) scale(.9,1.12)',offset:.4},{transform:'translateY(0) scale(1.18,.8)',offset:.75},{transform:'none'}],560,'boing'],[[{transform:'rotate(0)'},{transform:'rotate(-22deg)',offset:.2},{transform:'rotate(18deg)',offset:.45},{transform:'rotate(-10deg)',offset:.7},{transform:'none'}],520,'squeak'],[[{transform:'scale(1)'},{transform:'scale(1.45)',offset:.5},{transform:'scale(.9)',offset:.8},{transform:'none'}],480,'ting'],[[{transform:'none'},{transform:'rotateY(180deg) scale(1.1)',offset:.5},{transform:'rotateY(360deg)'}],600,'whoosh']];
$('prop').addEventListener('pointerdown',e=>{e.stopPropagation();const pr=$('prop'),n=(+pr.dataset.n||0)+1,[kf,ms,snd]=PROPA[(n+Math.floor(Math.random()*2))%PROPA.length],b=pr.getBoundingClientRect(),x=b.left+b.width/2,y=b.top+b.height/2,k=getComputedStyle(pr).getPropertyValue('--k').trim()||'#ffe277';pr.dataset.n=n;
  try{pr.getAnimations().forEach(a=>a.id==='tap'&&a.cancel());const an=pr.firstElementChild.animate(kf,{duration:ms,easing:'cubic-bezier(.3,1.4,.5,1)'});an.id='tap'}catch(_){ }
  SND.ready();SND.play(snd,{p:.9+Math.random()*.4});for(let i=0;i<7;i++){const a=i/7*6.28+Math.random();add({x,y,vx:Math.cos(a)*90,vy:Math.sin(a)*90-30,g:160,s:5+Math.random()*5,l:.6,c:i%2?k:'#fff'})}add({k:'ring',x,y,s:30,l:.45,c:k});gaze(x,y,900);
  if(n%5===0&&S.screen==='play'){const q=Q[S.qs[S.q]];say(any(['Ooh, '+q.q+'!','Good one to poke.','Boop!','That one tickles.','Think rare!']),1500)}});
function turn(){S.screen='play';S.hint=0;S.last=null;F=null;save();const c=cur(),q=Q[S.qs[S.q]],id=S.pilots[c],sw=R.id!==id,cr=crew();paint(id);hud();rail();$('form').hidden=$('skip').hidden=false;$('wait').hidden=$('fuse').hidden=true;
  $('qpic').innerHTML=ic(q.c);$('qwho').textContent=cr?rob(id)[1]+', your turn. Name…':S.net?'Everybody, name…':'Name…';$('qtext').textContent=q.q;$('word').value='';sent=0;$('ask2').hidden=true;$('go').classList.remove('hot');
  $('x2').hidden=!S.dbl[c];$('x2').innerHTML=ic('_sparkle')+'This answer counts double';$('used').hidden=!S.used.length;$('used').textContent='Already used: '+S.used.map(w=>nice(w,q.i)).join(', ');
  $('help').hidden=false;$('help').innerHTML=ic('_lightbulb')+(cr||S.net?'Hint, ½ stars':'Help me');$('go').disabled=false;altT=S.tot[c];show('vplay');theme(q.g);prop(q);setTimeout(()=>book(q.i),30);
  if(sw&&cr){SND.play('drop');R.a([{transform:'translateY(-70vh) rotate(-16deg)'},{transform:'translateY(0) scale(1.12,.84)',offset:.6},{transform:'translateY(-22px)',offset:.78},{transform:'none'}],{duration:640,easing:'ease-in'});setTimeout(()=>{if(S.screen==='play')say(rob(id)[4],1500)},640)}}
function submit(e){e&&e.preventDefault();const s=$('word').value.trim();if(!s||F||S.screen!=='play')return;const id=S.qs[S.q],o=find(id,s);
  if(o)return take(o,s);const n=near(id,s).filter(o=>!S.used.includes(o.w)),b=$('ask2'),cr=crew();SND.play('nope',{p:PITCH[R.id]});tk++;face.set('oval',1500,'flat',-1);R.a(K(['none','rotate(-8deg)','rotate(-8deg)','none'])[0],{duration:900});$('form').classList.remove('shake');void $('form').offsetWidth;$('form').classList.add('shake');
  b.innerHTML='<p></p><div class="row"></div>';const p=b.firstChild,r=b.lastChild,put=(t,f,q)=>{const x=document.createElement('button');x.type='button';x.className='btn'+(q?' q':'');x.textContent=t;x.onclick=()=>{act=performance.now();f()};r.append(x)};
  if(n.length){p.textContent='Did you mean…';n.forEach(o=>put(nice(o.w,id),()=>take(o,s)));put('No',()=>ask(s),1)}else ask(s);b.hidden=false;$('word').blur();
  function ask(s){p.textContent=`“${s}” is not on my star map yet.`+(cr?' Crew, does it count?':'');r.innerHTML='';put('It counts',()=>take(cr?{w:s,p:60,t:2,own:1}:{w:s,p:25,t:1,own:1},s));put('Try another',()=>{b.hidden=true;$('word').value='';sent=0;$('word').focus()},1)}}
function take(o,typed){if(F||S.screen!=='play'||(S.net&&N.held))return;const c=cur(),cr=S.pilots.length>1;if(S.used.some(w=>key(w)===key(o.w))){$('ask2').hidden=false;$('ask2').innerHTML='<p>That one is taken. Find another!</p>';SND.play('nope');$('word').select();return}
  $('word').blur();if(S.net)return claim(o,typed);fire(o,typed)}
function fire(o,typed){const c=cur(),cr=S.pilots.length>1;S.used.push(o.w);let p=o.p;const n=[];if(S.hint&&cr){p=Math.ceil(p/2);n.push(['_lightbulb','Hint: half stars'])}if(S.dbl[c]){p*=2;S.dbl[c]=0;n.push(['_sparkle','Double!'])}S.str[c]=o.t>2?S.str[c]+1:0;const b=S.str[c]>1?Math.min(15,(S.str[c]-1)*5):0;if(b)n.push(['_fire',`Rare streak +${b}`]);
  S.last={w:o.w,p,t:o.t,own:o.own||0,typed,n,b,c:0,from:S.tot[c]};S.log[c].push(S.last);S.tot[c]+=p+b;if(o.t>3&&!C.w.some(q=>q[0]===o.w)){C.w.unshift([o.w,S.qs[S.q]]);C.w=C.w.slice(0,60);keep()}save();launch(o)}
const same=(l,t)=>{const o=book(S.qs[S.q]).list.find(o=>o.w===l.w);return o&&o.n.some(n=>sing(key(t)).some(k=>sing(key(n)).includes(k)))};
let cnt=0;
function result(){S.screen='res';$('prop').classList.remove('on');save();const l=S.last,q=Q[S.qs[S.q]],b=book(q.i).list,c=cur(),cr=crew();hud();
  $('rlab').textContent=l.p?(l.own?(cr?'The crew says yes!':'New to me!'):LAB[l.t]):'No launch this time';const pts=$('rpts');clearInterval(cnt);pts.textContent=l.p?'+0':'0';
  if(l.p){const T=l.p;let v=0,i=0;cnt=setInterval(()=>{v=Math.min(T,v+Math.max(1,Math.ceil(T/16)));pts.textContent='+'+v;if(++i%3===1)SND.play('count',{x:v});if(v>=T)clearInterval(cnt)},calm?1:30)}
  const w=$('rword');w.textContent=l.p?(l.typed&&!l.own&&key(l.typed)!==key(l.w)&&!same(l,l.typed)?'Spelled: ':'')+nice(l.w,q.i):'';const fa=l.p&&fact(l.w,q.i);if(fa){const s=document.createElement('small');s.textContent=fa;w.append(s)}
  const ch=$('rchip');ch.textContent='';const chip=(i,t)=>{const s=document.createElement('span');s.innerHTML=ic(i);s.append(t);ch.append(s)};(l.n||[]).forEach(([i,t])=>chip(i,t));if(l.c)chip('_star',`${l.c} caught`);if(l.th)chip(l.th,THINGS.find(t=>t[0]===l.th)[1]);if(l.g)chip('_gift',l.g);ch.hidden=!ch.children.length;
  const bar=$('rbar');bar.style.transition='none';bar.style.width='0';void bar.offsetWidth;bar.style.transition='';bar.style.width=Math.min(100,Math.max(4,l.t>=0&&l.p?(b.find(o=>o.w===l.w)||l).p:0))+'%';document.documentElement.style.setProperty('--bw',Math.round(Math.min(W-60,480))+'px');
  const m=$('rmore');m.textContent='';const base=(b.find(o=>o.w===l.w)||l).p||0,pool=b.filter(o=>!o.x&&o.p>Math.max(base,63)&&!S.used.includes(o.w)),wf=pool.filter(o=>fact(o.w,q.i)),ex=shuf(wf.length>4?wf:pool).slice(0,3);
  if(ex.length){const p=document.createElement('p'),r=document.createElement('div'),f=document.createElement('p');r.className='chips';f.id='rfact';p.textContent=base>84?'Also super rare. Tap one:':'These fly farther. Tap one:';if(!wf.length)p.textContent=base>84?'Also super rare:':'These fly farther:';
    ex.forEach(o=>{const t=fact(o.w,q.i),e=document.createElement(t?'button':'span');e.textContent=nice(o.w,q.i);if(t){e.type='button';e.onclick=()=>{r.querySelectorAll('button').forEach(x=>x.setAttribute('aria-pressed',x===e));f.textContent=t;f.hidden=false;SND.play('key',{x:6});face.set('happy',600,'open');seat()}}r.append(e)});f.hidden=true;m.append(p,r,f)}
  const end=S.p===S.pilots.length-1&&S.q===S.n-1,nx=S.p<S.pilots.length-1?S.pilots[order()[S.p+1]]:cr&&!end?S.pilots[(S.q+1)%S.pilots.length]:null;$('next').innerHTML=(end?'See how far you got':nx?'Pass the phone to '+rob(nx)[1]:'Next question')+ic('_arrow-right');$('next').classList.remove('dim');rows();show('vres');nextBtn()}
function next(){if(F||S.screen!=='res')return;if(S.net){if(!N.rdy){N.rdy=1;SND.play('tick');tell({t:'rdy',k:S.q});nextBtn()}return}clearInterval(cnt);SND.play('tick');if(S.p<S.pilots.length-1)S.p++;else{S.p=0;S.used=[];S.q++;if(S.q>=S.n)return end()}turn()}
function end(){S.screen='end';S.q=S.n;save();const n=S.pilots.length,rank=S.pilots.map((p,i)=>[p,S.tot[i],i]).sort((a,b)=>b[1]-a[1]),w=rank[0],r=reach(w[1]),ties=rank.filter(x=>x[1]===w[1]);S.p=0;paint(w[0]);altT=w[1];
  $('etitle').textContent=n>1?(w[1]===0?'Nobody left the pad!':ties.length>1?`A tie! ${ties.map(x=>rob(x[0])[1]).join(' and ')} reached ${r.n}`:S.net&&w[2]===N.me?`You flew farthest: ${r.n}!`:`${rob(w[0])[1]} flew farthest: ${r.n}`):'You reached '+r.n;
  $('epod').hidden=n<2;$('epod').innerHTML=n<2?'':rank.map((x,i)=>`<button type="button" data-r="${x[0]}" style="animation-delay:${(n-i)*.16}s"><span style="background-image:url(${x[0]}.webp)"></span><p style="--k:${rob(x[0])[2]};--o:${rob(x[0])[3]};height:${Math.round(52+58*x[1]/Math.max(1,w[1]))}px">${x[1]}<small>${rob(x[0])[1]}</small></p></button>`).join('');
  $('efact').textContent=r.f;const nx=STOPS.find(s=>s.at>w[1]);$('enext').textContent=nx?`Only ${nx.at-w[1]} more stars to ${nx.n}!`:'You flew the whole way!';
  const f=$('efind');f.textContent='';S.got.th.slice(0,4).forEach(t=>{const s=document.createElement('span');s.innerHTML=ic(t);s.append('Found '+THINGS.find(q=>q[0]===t)[1]);f.append(s)});f.hidden=!f.children.length;
  const L=S.log[S.net?N.me:w[2]],ul=$('elist');ul.textContent='';L.forEach((l,i)=>{const li=document.createElement('li'),g=l.p+(l.b||0)+(l.c||0);li.innerHTML=ic(Q[S.qs[i]].c)+'<span></span><u><i></i></u><b></b>';li.children[1].textContent=l.p?nice(l.w,S.qs[i]):'Skipped';li.querySelector('u i').style.width=Math.min(100,g)+'%';li.lastChild.textContent=g;ul.append(li)});
  if(n===1){if(S.mode==='day'){const d=mem('day');if(!d||d.d!==day())mem('day',{d:day(),t:w[1]})}if(w[1]>C.best){if(C.best)$('etitle').textContent+='. New best!';C.best=w[1];keep()}}
  $('copy').innerHTML=S.net?ic('_users-three')+'Change robots':ic('_copy')+'Copy result';$('again').innerHTML=ic('_rocket-launch')+'Fly again';$('again').disabled=false;show('vend');SND.play(w[1]>69?'win':'t1');if(w[1]>69)confetti(n>1?80:46);if(n===1)setTimeout(()=>{if(S.screen==='end')go2(w[1]>169?'dance':'hop')},700)}
function text(){const n=S.pilots.length,sq=p=>p>=86?'🌟':p>=64?'🟣':p>=44?'🔵':p>=27?'🟢':p?'⚪':'⚫';return'Rareship '+(S.mode==='day'?new Date().toLocaleDateString('en-US',{month:'short',day:'numeric'}):n>1?'crew flight':'free flight')+'\n'+S.pilots.map((p,i)=>(n>1?rob(p)[1]+' ':'')+S.log[i].map(l=>sq(l.p)).join('')+' '+S.tot[i]+' stars, '+(reach(S.tot[i]).s||reach(S.tot[i]).n)).join('\n')}

/* ---------- passport ---------- */
function open(){C.neu=0;keep();badge();const s=$('sheet'),tr=Object.keys(TRICKS),st2=STOPS.slice(1),cell=(on,html,t,l)=>`<button type="button" class="${on?'':'no'}" data-t="${t.replace(/"/g,'&quot;')}" aria-label="${l.replace(/"/g,'&quot;')}">${html}</button>`;
  const PI={clouds:'<svg viewBox="0 0 130 62" width="82%"><path fill="currentColor" d="M22 60c-22 0-29-27-11-35 0-23 31-30 42-12 11-23 49-18 49 7 23-2 30 40 0 40z"/></svg>',station:ic('_planet'),probe:ic('_rocket-launch')},TI={giggle:'smiley',hop:'_rocket-launch',spin:'_arrow-counter-clockwise',love:'fheart',starry:'_star',sneeze:'_question',nap:'alarm',shock:'flightning',dance:'fmusic-note',hi:'_hand-waving',battery:'game-controller',dizzy:'_planet',grumpy:'_x',burp:'pizza',peek:'eyeglasses',zap:'flightning',mine:'_gift'};
  const TN={giggle:'Giggle fit',hop:'Big hop',spin:'Super spin',love:'Heart eyes',starry:'Star eyes',sneeze:'Achoo!',nap:'Power nap',shock:'Big surprise',dance:'Dance party',hi:'Hi!',battery:'Battery low',dizzy:'Dizzy',grumpy:'Grumpy',burp:'Rocket burp',peek:'Peekaboo',zap:'Short circuit',mine:'Special trick'};
  s.innerHTML=`<div><header><h2>My passport</h2><button type="button" id="shut" aria-label="Close">${ic('_x')}</button></header><h3>Places<span>${C.st.filter(x=>x!=='pad').length} of ${st2.length}</span></h3><div class="gr">${st2.map(p=>{const on=C.st.includes(p.id);return cell(on,p.img?`<img alt="" src="${p.img}.webp">`:PI[p.id],on?p.f:'Not visited yet. It takes '+p.at+' stars.',on?p.s||p.n:'Unknown place')}).join('')}</div><h3>Lost things<span>${C.th.length} of ${THINGS.length}</span></h3><div class="gr">${THINGS.map(([i,t])=>{const on=C.th.includes(i);return cell(on,ic(i),on?'You found '+t+'.':'Still lost in space. Catch the bubbles!',on?t:'Not found yet')}).join('')}</div><h3>Robot tricks<span>${C.tr.length} of ${tr.length}</span></h3><div class="gr">${tr.map(k=>{const on=C.tr.includes(k);return cell(on,ic(TI[k]),on?TN[k]:'Poke the robot. Head, belly and feet do different things!',on?TN[k]:'Unknown trick')}).join('')}</div><p>${C.pk>2?`Poke record: ${C.pk} in a row.`:'Poke a robot very fast to set a record.'}</p>${C.w.length?`<h3>Super rare words<span>${C.w.length}</span></h3><div class="chips" id="swords" style="justify-content:flex-start"></div>`:''}<p id="sfact" hidden></p></div>`;
  if(C.w.length)C.w.slice(0,24).forEach(([w,i])=>{const b=document.createElement('button'),t=fact(w,i);b.type='button';b.textContent=nice(w,i);b.dataset.t=t?nice(w,i)+': '+t:nice(w,i)+'. You found this one!';$('swords').append(b)});
  s.hidden=false;s.scrollTop=0;SND.play('thing');$('shut').onclick=shut}
function shut(){$('sheet').hidden=true;SND.play('tick');act=performance.now()}
$('sheet').onclick=e=>{const b=e.target.closest('button[data-t]');if(!b)return;const f=$('sfact');f.textContent=b.dataset.t;f.hidden=false;SND.play(b.classList.contains('no')?'nope':'key',{x:8});wob(b.firstElementChild||b,SQ,450)};

/* ---------- buttons ---------- */
$('home').innerHTML=ic('_house');$('go').innerHTML=ic('_rocket-launch');$('skip').innerHTML=ic('_skip-forward')+'Skip';$('say').innerHTML=ic('_ear');$('hand').innerHTML=ic('_hand-pointing');
const mu=()=>$('mute').innerHTML=ic(SND.mute?'_speaker-slash':'_speaker-high');mu();$('mute').onclick=()=>{SND.mute=!SND.mute;mem('mute',SND.mute);mu();if(!SND.mute){SND.ready();SND.play('hi',{p:PITCH[R.id]})}};
$('pass').onclick=open;$('qpic').onclick=()=>{wob($('qpic').firstChild,['none','rotate(-20deg) scale(1.2)','rotate(16deg) scale(1.2)','none'],500);SND.play('boop',{p:1.3});face.set('dots',900,'')};
if(!('speechSynthesis'in window))$('say').hidden=true;$('say').onclick=()=>{try{speechSynthesis.cancel();const u=new SpeechSynthesisUtterance('Name '+$('qtext').textContent);let began=false;u.rate=.92;u.onstart=()=>{began=true;face.set('oval',1500,'open')};speechSynthesis.speak(u);setTimeout(()=>{if(!began&&!speechSynthesis.speaking)$('say').hidden=true},1800)}catch(e){$('say').hidden=true}};
$('home').onclick=()=>{if(F)return;if(N.on)return askLeave();clearInterval(cnt);SND.play('tick');const g=S.screen==='play'||S.screen==='res',sv={S:JSON.parse(JSON.stringify(S)),at:Date.now()};S=Object.assign(fresh(),{pilots:[S.pilots[0]],look:S.look});home();if(g&&sv.S.pilots.length===1&&(sv.S.q||sv.S.log[0].length)){mem('game',sv);home2()}};
const home2=()=>{const g=mem('game');home();mem('game',g);const b=$('mday');b.innerHTML=ic('_rocket-launch')+`<span>Keep flying<small>Question ${Math.min(g.S.q+1,g.S.n)} of ${g.S.n} is waiting</small></span>`};
$('pick').onclick=e=>{const b=e.target.closest('button');if(!b)return;const r=b.dataset.r,g=mem('game');if(S.crew&&!S.own){const k=S.pilots.indexOf(r);if(k>=0){if(S.pilots.length>1)S.pilots.splice(k,1)}else if(S.pilots.length<4)S.pilots.push(r);if(!S.nset)S.n=S.pilots.length>2?3:5}else{S.pilots=[r];mem('pilot',r)}const sw=R.id!==S.pilots[S.pilots.length-1];if(g&&!S.crew)home2();else home();if(sw){R.a([{transform:'translateY(-60vh) rotate(-14deg)'},{transform:'scale(1.12,.84)',offset:.62},{transform:'translateY(-18px)',offset:.8},{transform:'none'}],{duration:520,easing:'ease-in'});SND.play('drop');setTimeout(()=>{if(S.screen==='home'&&R.id===S.look)say(rob(R.id)[4],1500)},520)}else{tk++;go2(any(['hi','hop','spin']))}};
$('len').onclick=e=>{const b=e.target.closest('button');if(!b)return;S.n=+b.dataset.n;S.nset=1;SND.play('tick');home()};
$('mday').onclick=()=>{const g=mem('game');if(S.own)openLink();else if(S.crew){if(S.pilots.length>1)start('crew');else{SND.play('nope');say('I need a friend!')}}else if(g&&g.S&&g.S.v===2&&Date.now()-g.at<864e5)resume(g.S);else start('day')};
$('mfree').onclick=()=>{if(S.crew){S.crew=false;S.own=0;S.pilots=[S.pilots[0]];S.n=FULL;SND.play('tick');home()}else start('free')};
$('mcrew').onclick=()=>{if(S.crew)return;S.crew=true;S.own=mem('own')&&NET.can()?1:0;S.pilots=S.own?[S.pilots[0]]:[S.pilots[0],ROB.find(r=>r[0]!==S.pilots[0])[0]];S.n=5;S.nset=0;SND.play('hop');home()};
$('way').onclick=e=>{const b=e.target.closest('button');if(!b||+b.dataset.w===S.own)return;S.own=+b.dataset.w;mem('own',S.own);S.pilots=S.own?[S.pilots[0]]:[S.pilots[0],ROB.find(r=>r[0]!==S.pilots[0])[0]];SND.play('tick');home()};
$('form').onsubmit=submit;
$('word').oninput=()=>{const w=$('word'),v=w.value;$('ask2').hidden=true;act=performance.now();$('go').classList.toggle('hot',v.trim().length>2);if(v.length>sent){const r=w.getBoundingClientRect();fx.font='600 21px Lexend,sans-serif';const x=Math.min(r.right-16,r.left+18+fx.measureText(v).width),y=r.bottom+6,ty=shipB()-20,d=.5,ch=v.slice(-1);if(ch.trim()){add({k:'text',x2:ch,x,y,vx:(shipX()-x)/d,vy:(ty-y)/d-120,g:480,s:26,l:d+.05,c:'#ffe277',vr:3});SND.play('key',{x:v.length});setTimeout(()=>{lit=.5},480)}gaze(x,r.top,900)}sent=v.length;if(S.net&&v&&performance.now()-N.ty>1100){N.ty=performance.now();tell({t:'ty'})}};
$('help').onclick=()=>{const l=book(S.qs[S.q]).list.filter(o=>o.t===2&&!o.x&&!S.used.includes(o.w)&&o.w.length<13);const o=any(l);if(!o)return;S.hint=1;SND.play('bulb');tk++;face.set('dots',500,'');R.w(()=>face.set('happy',1200,'open'),520);say(`Starts with “${o.w.slice(0,2).toUpperCase()}”, ${o.w.replace(/[^a-z0-9]/gi,'').length} letters!`,60000);$('help').hidden=true;add({k:'icon',i:THEME.m01,x:R.head()[0],y:R.head()[1]-RH*.24,vy:-26,s:22,l:1.2,c:'#ffe277'});$('word').focus()};
$('skip').onclick=()=>{if(F||S.screen!=='play')return;$('word').blur();hush();const c=cur();S.str[c]=0;S.last={w:'',p:0,t:0,own:0,typed:'',c:0,from:S.tot[c]};S.log[c].push(S.last);SND.play('nope',{p:PITCH[R.id]});face.set('oval',1400,'sad',-1);result()};
{const solo=$('skip').onclick;$('skip').onclick=()=>S.net?claim({w:'',p:0,t:0},''):solo()}
$('next').onclick=next;$('again').onclick=()=>{if(S.net){$('again').disabled=true;SND.play('tick');tell({t:'go'});return}SND.play('tick');S.n=S.n||FULL;start(S.pilots.length>1?'crew':'free')};
$('epod').onclick=e=>{const b=e.target.closest('button');if(!b)return;const r=b.dataset.r;wob(b.firstChild,any([['none','translateY(-40px)','scale(1.1,.88)','none'],['none','rotate(-14deg)','rotate(14deg)','none'],['none','scaleX(-1)','none']]),560);SND.play(any(['giggle','hop','hi','love','burp']),{p:PITCH[r],solo:true});const q=b.getBoundingClientRect();burst('star',6,q.left+q.width/2,q.top+40)};
$('copy').onclick=async()=>{if(S.net){SND.play('tick');return lobby()}const t=text();let k=false;try{await navigator.clipboard.writeText(t);k=true}catch(e){const a=document.createElement('textarea');a.value=t;document.body.append(a);a.select();try{k=document.execCommand('copy')}catch(_){}a.remove()}$('copy').innerHTML=ic(k?'_check':'_x')+(k?'Copied':'Copy did not work');setTimeout(()=>$('copy').innerHTML=ic('_copy')+'Copy result',1800)};

/* ---------- own phones, same Wi-Fi ----------
   One phone is the host and keeps the order; every phone shows its own robot and flies its own flight. The words travel straight from phone to phone. */
const NV=1,N={on:false,host:false,me:0,n:5,run:0,k:-1,pl:[],up:null,lk:null,eye:null,held:null,rdy:0,fuse:0,tip:0,pp:0,ty:0,tk:0,hm:0,tm:[]};
const nm=i=>rob(N.pl[i].r)[1],inn=()=>N.pl.filter(p=>!p.off).length,others=f=>N.pl.map((p,i)=>i).filter(i=>i!==N.me&&!N.pl[i].off&&(!f||f(N.pl[i])));
const seat0=(r,peer)=>({r,peer:peer||null,off:false,alt:0,ta:0,x:.5,tx:.5,v:0,st:'',sx:-90,sy:innerHeight*.6});
const cast=(m,not)=>N.pl.forEach((p,i)=>{if(p.peer&&!p.off&&i!==not)p.peer.send(m)}),all=m=>{cast(m);hear(m)};
const to=(i,m)=>{if(i===N.me)hear(m);else if(N.pl[i]&&N.pl[i].peer)N.pl[i].peer.send(m)};
const tell=m=>{if(!N.on)return;if(N.host)serve(N.me,m);else if(N.up)N.up.send(m)};
const later=(f,ms)=>{const t=setTimeout(()=>{if(N.on)f()},ms);N.tm.push(t);return t};

/* the host */
function lob(){const pl=N.pl.map(p=>({r:p.r,off:p.off?1:0}));N.pl.forEach((p,i)=>{if(!p.off)to(i,{t:'lob',pl,me:i,n:N.n,run:N.run})})}
function serve(i,m){const P=N.pl[i];if(!P||P.off)return;const free=r=>rob(r)&&!N.pl.some((p,k)=>k!==i&&!p.off&&p.r===r);
  switch(m.t){
   case'hi':if(m.v!==NV){P.peer.send({t:'old'});later(()=>gone(P),300);hear({t:'old'});return}if(free(m.r))P.r=m.r;lob();return;
   case'r':if(!N.run&&free(m.r)){P.r=m.r;lob()}return;
   case'n':if(!N.run){N.n=m.n===3?3:5;lob()}return;
   case'go':if(!N.run&&inn()>1)begin();return;
   case'an':return answer(i,m);
   case'rdy':if(!N.run||m.k!==N.k||N.rd[i])return;N.rd[i]=1;all({t:'rdy',s:i});step();return;
   case'pk':case'sn':m.s=i;to(m.to,m);return;
   case'bye':gone(P);return;
   default:m.s=i;cast(m,i);if(i!==N.me)hear(m)}}
function begin(){N.run=1;N.k=-1;N.qs=pickFree(N.n);all({t:'cd'});later(()=>{if(N.host&&N.run&&N.k<0)round()},2250)}
function round(){clearTimeout(N.cf);clearTimeout(N.rf);N.cf=N.rf=0;N.k++;if(N.k>=N.n){N.run=0;all({t:'end'});return}
  N.ans=N.pl.map(()=>null);N.rd=[];N.fl=0;let q=Q[N.qs[N.k]];if(!q){N.qs[N.k]=pickFree(1)[0];q=Q[N.qs[N.k]]}all({t:'rd',k:N.k,n:N.n,qs:N.qs,pl:N.pl.map(p=>p.r),q,ic:ICONS[q.c]})}
function answer(i,m){if(!N.run||m.k!==N.k||N.ans[i]||N.fl)return;const w=m.w?key(m.w):'',by=w?N.ans.findIndex(a=>a&&a.w&&key(a.w)===w):-1;if(by>=0)return to(i,{t:'no',s:by,k:m.k});
  N.ans[i]={w:m.w||'',p:m.p|0,o:m.o|0,own:m.own?1:0};all({t:'in',s:i,k:N.k});check();if(!N.cf&&!N.fl)N.cf=later(()=>{N.pl.forEach((p,k)=>{if(!p.off&&!N.ans[k])N.ans[k]={w:'',p:0,o:0,own:0}});check()},85000)}
const check=()=>{if(N.run&&!N.fl&&N.pl.every((p,i)=>p.off||N.ans[i])){N.fl=1;clearTimeout(N.cf);const k=N.k;later(()=>{if(N.host&&N.k===k)all({t:'fly',k,a:N.ans})},550)}};
const step=()=>{if(!N.run)return;if(N.pl.every((p,i)=>p.off||N.rd[i]))round();else if(!N.rf)N.rf=later(round,30000)};
function gone(P){if(!N.on||P.off)return;P.off=true;const i=N.pl.indexOf(P);if(P.peer)P.peer.drop();if(i<0)return;all({t:'left',s:i});if(N.run&&N.k>=0){if(!N.fl)check();else if(N.rd.some(Boolean))step()}else if(!N.run)lob()}
// The host phone went away: every other phone finishes its own flight alone
function orphan(){if(!N.on)return;const me=N.me,g=S.net&&['play','fly','res'].includes(S.screen);N.host=true;N.up=null;N.pl.forEach((p,i)=>{p.peer=null;if(i!==me)p.off=true});N.run=0;hear({t:'left',s:0});
  if(g){N.run=1;N.qs=S.qs.slice();N.n=S.n;N.k=S.q;N.rd=[];N.fl=S.screen==='play'?0:1;N.ans=N.pl.map((_,i)=>i===me&&N.held?N.held.a:null);if(!N.fl)check();else if(N.rdy){N.rd[me]=1;step()}}else if(S.screen!=='end')lobby()}

/* every phone */
function hear(m){if(!N.on)return;const i=m.s,P=N.pl[i];
  switch(m.t){
   case'lob':{const old=N.pl;N.me=m.me;N.n=m.n;if(!N.host)N.pl=m.pl.map((p,k)=>Object.assign(old[k]||seat0(p.r),{r:p.r,off:!!p.off}));sync();if(!m.run&&S.screen!=='end')lobby();else if(S.screen==='end')$('again').disabled=inn()<2;break}
   case'cd':S.screen='count';F=null;hush();theme();altT=0;views.forEach(v=>$(v).hidden=true);$('home').hidden=$('hub').hidden=true;N.pl.forEach(p=>{p.st='';p.ta=0});SND.ready();[3,2,1].forEach((c,k)=>later(()=>{if(S.screen==='count'){toast(String(c));$('toast').className='on big';SND.play('count',{x:40+k*40});R.a(K(['none','scale(1.08,.9)','none'])[0],{duration:300})}},k*700));break;
   case'rd':{N.k=m.k;Q[m.q.i]=m.q;delete idx[m.q.i];if(m.ic)ICONS[m.q.c]=m.ic;saw([m.q.i]);if(!m.k||!S.net){S=Object.assign(fresh(),{mode:'net',net:1,pilots:m.pl,n:m.n,look:S.look});S.tot=m.pl.map(()=>0);S.log=m.pl.map(()=>[]);S.str=m.pl.map(()=>0);S.dbl=m.pl.map(()=>0)}
     S.qs=m.qs;S.q=m.k;S.p=0;S.used=[];N.held=null;N.rdy=0;N.late=0;clearInterval(N.fuse);N.fuse=0;N.pl.forEach(p=>{p.st='';p.fly=0;p.ty=0});$('home').hidden=false;turn();break}
   case'no':{if(!N.held||m.k!==S.q)break;const w=N.held.o.w;N.held=null;S.used.push(w);$('form').hidden=$('skip').hidden=false;$('help').hidden=!!S.hint;$('wait').hidden=true;$('ask2').hidden=false;$('ask2').innerHTML='<p></p>';$('ask2').firstChild.textContent=nm(i)+' was faster with “'+nice(w,S.qs[S.q])+'”. Find another!';SND.play('nope');tk++;face.set('round',900,'o');$('word').select();if(N.late)auto();else fuse(i);break}
   case'in':if(P)P.st='in';if(i!==N.me){SND.play('ting');fuse(i)}waitText();break;
   case'fly':{if(m.k!==S.q)break;clearInterval(N.fuse);N.fuse=0;$('fuse').hidden=true;m.a.forEach((a,k)=>{if(a&&k!==N.me){const p=N.pl[k];S.log[k][S.q]={w:a.w,p:a.p,t:a.o,own:a.own,b:0,c:0};p.fly=a.p?1:0;p.ta=p.alt=S.tot[k];p.pt=0;p.st=''}});
     const h=N.held;if(h&&h.o.p)fire(h.o,h.typed);else{S.str[N.me]=0;S.last={w:'',p:0,t:0,own:0,typed:'',c:0,from:S.tot[N.me]};S.log[N.me].push(S.last);landed();result()}break}
   case'p':if(P){const t=performance.now(),d=(t-P.pt)/1000;P.v=P.pt&&d>.03&&d<.6?(m.a-P.ta)/d:P.v||0;P.ta=m.a;P.tx=m.x;P.pt=t}break;
   case'ld':if(P&&S.net&&m.k<=S.q){S.tot[i]=m.tot;S.log[i][m.k]=m.l;P.fly=0;P.ta=m.tot;P.v=0;P.pt=0;if(S.screen==='res')rows();mark(i)}break;
   case'rdy':if(P)P.st='rdy';nextBtn();break;
   case'end':N.run=0;S.q=S.n;N.pl.forEach(p=>p.st='');end();break;
   case'left':if(P){P.off=true;sync();toast(nm(i)+' left',S.net&&inn()<2?'You can fly on alone':'');SND.play('nope');waitText();if(S.screen==='res'){rows();nextBtn()}if(S.screen==='end')$('again').disabled=inn()<2}break;
   case'ty':if(P)P.ty=performance.now();break;
   case'aw':if(P)P.away=P.hid=m.h;break;
   case'pk':tickled(i);break;
   case'sn':snowed(i);break;
   case'bye':if(N.up)N.up.drop();break;
   case'old':toast('Refresh both phones','One has an older game');break}}

/* the answer: mine is held until every phone has one */
function claim(o,typed){if(F||S.screen!=='play'||N.held)return;const a={w:o.w,p:o.p,o:o.t,own:o.own?1:0};N.held={o,typed,a};$('word').blur();hush();clearInterval(N.fuse);N.fuse=0;
  ['form','help','skip','ask2','fuse','used'].forEach(x=>$(x).hidden=true);const e=$('wait');e.hidden=false;e.innerHTML='<b></b><span></span><small></small>';e.firstChild.textContent=o.w?nice(o.w,S.qs[S.q]):'Skipped';waitText();SND.play('t0');face.set('happy',900,'open');tell(Object.assign({t:'an',k:S.q},a))}
function waitText(){const e=$('wait');if(e.hidden||e.children.length<3)return;const l=others(p=>p.st!=='in');e.children[1].textContent=l.length?'Waiting for '+l.map(nm).join(' and '):'Ready to fly!';e.children[2].textContent=l.length?'Tap '+(l.length>1?'the robots':nm(l[0]))+' to throw snowballs':''}
// Somebody is ready: a slow fuse for the rest, so nobody waits forever. At the end the robot picks a word.
function fuse(i){if(N.fuse||N.held||S.screen!=='play')return;let t=60;const e=$('fuse'),go=()=>{if(S.screen!=='play'||N.held||!N.on){clearInterval(N.fuse);N.fuse=0;e.hidden=true;return}e.hidden=false;e.classList.toggle('hot',t<16);e.textContent=t<16?'My robot picks in '+t:nm(i)+' is ready!';if(t===15){SND.play('tick');if(!S.hint)say('Need help? I can pick!',2200)}if(t<=0){clearInterval(N.fuse);N.fuse=0;N.late=1;auto()}t--};N.fuse=setInterval(go,1000);go()}
function auto(){const id=S.qs[S.q],v=$('word').value.trim(),f=v&&find(id,v),l=book(id).list.filter(o=>!o.x&&o.t===1&&!S.used.includes(o.w));claim(f&&!S.used.includes(f.w)?f:any(l),'')}
function landed(){const l=S.last;tell({t:'ld',k:S.q,tot:S.tot[N.me],l:{w:l.w,p:l.p,t:l.t,own:l.own,b:l.b||0,c:l.c||0}})}
function rows(){const e=$('rmates');e.hidden=!S.net;$('rmore').hidden=!!S.net&&(H<720||N.pl.length>2);if(!S.net)return;e.textContent='';N.pl.forEach((p,i)=>{const l=S.log[i][S.q];if(i===N.me||(p.off&&!l))return;const r=rob(p.r),d=document.createElement('p');d.innerHTML=`<i style="border-color:${r[2]};background-image:url(${p.r}.webp)"></i><span></span><b style="color:${r[2]}"></b>`;d.children[1].textContent=p.fly&&!p.off?r[1]+' is flying…':l&&l.w?nice(l.w,S.qs[S.q]):'Skipped';{const v=l?(l.p||0)+(l.b||0)+(l.c||0):0;d.children[2].textContent=p.fly&&!p.off||!l?'':v?'+'+v:'0'}e.append(d)});seat()}
function nextBtn(){if(!S.net||S.screen!=='res')return;const b=$('next'),l=others(p=>p.st!=='rdy');b.classList.toggle('dim',!!N.rdy&&l.length>0);b.innerHTML=N.rdy&&l.length?'<span></span>':(S.q===S.n-1?'See who flew farthest':'Next question')+ic('_arrow-right');if(N.rdy&&l.length)b.firstChild.textContent='Waiting for '+l.map(nm).join(' and ')}
const mark=i=>{const e=$('rail').querySelector(`span[data-i="${i}"]`);if(e)e.style.bottom=Math.min(100,(N.pl[i].fly?N.pl[i].alt:S.tot[i])/5)+'%'};

/* the room where everybody meets */
function lobby(){const was=S.screen;S=Object.assign(fresh(),{look:S.look,pilots:[N.pl[N.me].r],n:N.n});S.screen='lobby';F=null;theme();altT=0;N.held=null;paint(S.pilots[0]);const n=inn();N.pl.forEach(p=>{p.ta=0;p.st='';p.fly=0});
  $('lobt').textContent=n>1?n+' phones connected!':'Only this phone is left';
  $('pick2').innerHTML=ROB.map(r=>{const w=N.pl.findIndex(p=>!p.off&&p.r===r[0]),me=w===N.me;return`<button type="button" data-r="${r[0]}" aria-pressed="${me}" aria-label="Robot ${r[1]}" ${w>=0&&!me?'disabled style="opacity:.32':'style="'};--k:${r[2]};--o:${r[3]}"><span style="background-image:url(${r[0]}.webp)"></span>${r[1]}</button>`}).join('');
  $('len2').querySelectorAll('button').forEach(b=>b.setAttribute('aria-pressed',+b.dataset.n===N.n));$('lobgo').innerHTML=ic('_rocket-launch')+'Start together';$('lobgo').disabled=n<2;$('lobadd').innerHTML=ic('_plus')+'Add a phone';$('lobadd').hidden=!N.host||n>3;$('lobout').innerHTML=ic('_x')+'Leave';
  if($('vlob').hidden){show('vlob');$('home').hidden=$('hub').hidden=true}else seat();if(was!=='lobby'&&n>1)go2('hi')}
$('pick2').onclick=e=>{const b=e.target.closest('button');if(!b||b.disabled)return;SND.play('hop');mem('pilot',b.dataset.r);if(b.dataset.r===N.pl[N.me].r)go2(any(['hi','hop','spin']));else tell({t:'r',r:b.dataset.r})};
$('len2').onclick=e=>{const b=e.target.closest('button');if(b){SND.play('tick');tell({t:'n',n:+b.dataset.n})}};
$('lobgo').onclick=()=>{SND.ready();$('lobgo').disabled=true;tell({t:'go'});setTimeout(()=>{if(S.screen==='lobby')$('lobgo').disabled=inn()<2},1500)};$('lobadd').onclick=()=>openLink();$('lobout').onclick=()=>leave();
function askLeave(){const b=$('home');if(performance.now()-N.hm<3000){b.classList.remove('sure');b.innerHTML=ic('_house');N.hm=0;return leave()}N.hm=performance.now();SND.play('nope');b.classList.add('sure');b.innerHTML='Leave?';setTimeout(()=>{b.classList.remove('sure');b.innerHTML=ic('_house')},3000)}
function leave(){if(!N.on)return;const ps=N.host?N.pl.map(p=>p.peer).filter(Boolean):[N.up].filter(Boolean),r=N.pl[N.me].r;ps.forEach(p=>{p.gone=null;p.send({t:'bye'})});setTimeout(()=>ps.forEach(p=>p.drop()),250);
  N.on=false;N.host=false;N.up=null;N.run=0;N.tm.splice(0).forEach(clearTimeout);clearInterval(N.fuse);N.fuse=0;clearInterval(N.hb);clearTimeout(N.cf);clearTimeout(N.rf);N.cf=N.rf=0;N.pl=[];N.held=null;$('mates').textContent='';clearInterval(cnt);SND.play('tick');$('home').classList.remove('sure');$('home').innerHTML=ic('_house');S=Object.assign(fresh(),{pilots:[r],look:S.look});home()}

/* the other robots on my sky */
const SAU='<svg class="sa" viewBox="0 0 90 24"><path d="M30 14h12l-2 8h-8zM48 14h12l-2 8h-8z" fill="#ff8a3c"/><ellipse cx="45" cy="11" rx="42" ry="8.500" fill="#8f8abf"/><ellipse cx="45" cy="8" rx="42" ry="8" fill="#e9e6fb"/><ellipse cx="45" cy="7.500" rx="29" ry="4.800" style="fill:var(--k)"/></svg>';
function sync(){const box=$('mates');N.pl.forEach((p,i)=>{if(i===N.me){if(p.el){p.el.remove();p.el=null}return}if(!p.el){p.el=document.createElement('div');p.el.className='mate';p.el.innerHTML='<div class="mi"><img alt="" draggable="false">'+SAU+'<b></b><i></i></div>';box.append(p.el);p.lab=p.bub=''}
    const e=p.el,r=rob(p.r);e.dataset.s=i;if(e.dataset.r!==p.r){e.dataset.r=p.r;e.querySelector('img').src=p.r+'.webp';e.style.setProperty('--k',r[2]);e.style.setProperty('--o',r[3])}e.classList.toggle('off',!!p.off)});[...box.children].forEach(e=>{if(!N.pl.some(p=>p.el===e))e.remove()})}
function mates(dt,t){const m=Math.round(clamp(RH*.42,56,104)),e1=1-Math.exp(-dt*6),e2=1-Math.exp(-dt*13),sc=S.screen;let k=0;
  N.pl.forEach((p,i)=>{const e=p.el;if(!e||i===N.me)return;const hide=sc==='end'||sc==='link'||sc==='home';if(e.hidden!==hide)e.hidden=hide;if(hide)return;
    if(p.fly&&p.pt){const g=p.ta+clamp(p.v,0,34)*Math.min((t-p.pt)/1000,.25);p.alt+=(g-p.alt)*e2;p.x+=(p.tx-p.x)*e2;mark(i)}else p.alt+=(p.ta-p.alt)*e1;
    let x,y,lab=rob(p.r)[1],edge=false;const q=k++;
    if(F){x=clamp(p.x+(q%2?1:-1)*(.21+(q>>1)*.1),.11,.84)*W;y=shipB()-(p.alt-alt)*U;const top=m+58,bot=H-30,d=Math.round(p.alt-alt);if(y<top){y=top;edge=true;lab='▲ '+d}else if(y>bot){y=bot;edge=true;lab='▼ '+-d}if(edge)x=clamp(x,44,W-78)}
    else if(low()){x=W-74;y=H-34-q*(m+38)}
    else if(sc==='play'){x=q===2?W-m*.62-46:m*.62+6;y=H-34-(q===1?m+46:0)}
    else{x=q===0?m*.62+10:q===1?W-m*.62-(sc==='res'?48:10):m*.62+10;y=Math.min(shipB()-8,topY>120?topY-32:H)-(q===2?m+44:0)}
    const no=!F&&sc!=='play'&&!low()&&y-m<58;if(p.no!==no){p.no=no;e.style.visibility=no?'hidden':''}
    const h=F?e2:e1;p.sx+=(x-p.sx)*h;p.sy+=(y-p.sy)*h;e.style.transform=`translate3d(${p.sx.toFixed(1)}px,${p.sy.toFixed(1)}px,0)`;if(p.m!==m){p.m=m;e.style.setProperty('--m',m+'px')}
    if(p.edge!==edge){p.edge=edge;e.classList.toggle('edge',edge)}if(p.lab!==lab){p.lab=lab;e.querySelector('b').textContent=lab}
    const b=p.off?'':p.away?'zzz':sc==='play'&&p.st==='in'?'ok':sc==='play'&&t-(p.ty||-9e9)<1700?'ty':sc==='res'&&p.st==='rdy'?'Ready!':'';if(p.bub!==b){p.bub=b;const n=e.querySelector('i');if(b){n.innerHTML=b==='ok'?ic('_check'):b==='ty'?'':b;n.classList.toggle('ty',b==='ty')}n.classList.toggle('on',!!b)}})}
// tap another robot: a tickle, or a snowball while I wait or fly
function tapMate(i){const p=N.pl[i],now=performance.now();if(!p||p.off||!p.el)return;const snow=!!F||!!N.held&&S.screen==='play';if(now-(p.tp||0)<(snow?430:280))return;p.tp=now;const g=p.el.querySelector('img').getBoundingClientRect(),x=g.left+g.width/2,y=g.top+g.height*.45,mi=p.el.firstElementChild;
  if(snow){if(F){if(F.thr>7)return;F.thr++}const d=.34,x0=shipX(),y0=H-bodyB()-20;SND.play('thrown');add({k:'ball',x:x0,y:y0,vx:(x-x0)/d,vy:(y-y0)/d-250*d,g:500,s:12,l:d,c:'#f4faff'});setTimeout(()=>{burst('smoke',7,x,y,{c:'#fff',v:130,s:9,g:120,l:.6});wob(mi,['none','rotate(16deg) scale(1.1,.88)','rotate(-9deg)','none'],420);SND.play('snow')},d*1000);tell({t:'sn',to:i})}
  else{SND.play(any(['giggle','boop','hop']),{p:PITCH[p.r]});wob(mi,any([SQ,['none','translateY(-26px) rotate(-6deg)','scale(1.1,.88)','none'],['none','rotate(-14deg)','rotate(14deg)','none']]),480);burst('heart',4,x,y,{c:'#ff8fa3',g:-80,v:120,s:8});tell({t:'pk',to:i})}}
const from=i=>{const p=N.pl[i];return p&&p.el&&!p.el.hidden?[p.sx,p.sy-(p.m||80)*.8]:[W/2,-20]};
function tickled(i){const now=performance.now();if(!N.pl[i]||now-N.tk<520)return;N.tk=now;const[x,y]=from(i),d=.3,X=shipX()-RH*.12,Y=H-bodyB()+RH*.05;add({k:'icon',i:'_hand-pointing',x,y,vx:(X-x)/d,vy:(Y-y)/d,s:19,l:d+.12,c:rob(N.pl[i].r)[2]});
  setTimeout(()=>{if(!N.on)return;if(F){face.set('happy',600,'open');SND.play('giggle',{p:PITCH[R.id],solo:true});return}go2(any(['giggle','hop','love','hi','sneeze','dance','burp','spin']));if(!(S.hint&&S.screen==='play'))say(nm(i)+any([' tickled me!',' says boop!',' found my belly!']),1300)},d*1000)}
function snowed(i){const now=performance.now();if(!N.pl[i]||now-(N.sk||0)<300)return;N.sk=now;SND.play('thrown');if(F){if(F.ph==='go')F.L.push({k:'snow',x:clamp(sx+(Math.random()-.5)*.08,.1,.84),a:alt+H*.8/U,va:-10});return}
  const[x,y]=from(i),d=.42,X=shipX(),Y=H-bodyB()-RH*.1;add({k:'ball',x,y,vx:(X-x)/d,vy:(Y-y)/d-300*d,g:600,s:14,l:d,c:'#f4faff'});setTimeout(()=>{if(N.on&&!F)splash(X,Y)},d*1000)}

/* the handshake on the screen */
const LT={wait:['One moment…','Making my code.'],ask:['Tap Allow','My robot needs the camera to see the other phone. Nothing is recorded or sent.'],look:['Hold the phones face to face','Both phones on this screen, a hand apart, on the same Wi-Fi.'],back:['Now take turns','Point this camera at the other code, then let the other phone look at yours.'],seen:['I see you!','Hold still…'],reply:['I see you!','Hold still, so your friend can see me too.'],join:['Almost there…','If a phone asks about the local network, tap Allow.'],blocked:['They see each other but can’t talk','Put both phones on the same Wi-Fi name and try again. Guest Wi-Fi often blocks this.'],nocam:['No camera here','Let the other phone tap Connect first. Then point your normal Camera at its code.'],show:['Show this to the other phone','Hold it in front of their screen until it beeps.'],url:['For a phone without the game','Point its normal Camera here and tap the link. Then hold its answer in front of me.'],two:['Two games are open','One phone taps Stop first.'],old:['Refresh both phones','One of them has an older game.']};
function lstate(s){if(!N.lk)return;if(s==='look')s=N.url?'url':N.eye&&!N.eye.front()?'back':'look';if(s===N.ls)return;N.ls=s;const[a,b]=LT[s];$('ltt').textContent=a;$('lts').textContent=b;$('lqr').classList.toggle('seen',['seen','reply','join'].includes(s));clearTimeout(N.lt);
  if(s==='seen'||s==='reply')SND.play('ting');if(s==='join')SND.play('beeps');if(s==='blocked'||s==='old'||s==='two')SND.play('nope');if(s==='seen')N.lt=setTimeout(()=>lstate('look'),4500);if(s==='look')N.lt=setTimeout(()=>{$('lts').textContent='Nothing yet? Move a little farther apart, with the two codes looking at each other.';N.lt=setTimeout(()=>{$('lts').textContent='Or take turns: tap Flip and point it at the other code.'},9000)},9000);
  $('lhow').hidden=!['ask','wait','look'].includes(s);
  if(s==='ask'||s==='nocam'){$('lcv').hidden=true;$('lpic').innerHTML=ic('_camera')}}
function lcode(){const c=N.code;if(!c)return;$('lcv').hidden=false;$('lpic').textContent='';const wide=innerWidth>560&&innerHeight<480;NET.draw($('lcv'),N.url&&c.url?c.url:c.raw,wide?innerHeight-24:Math.min(innerWidth-20,innerHeight*(innerHeight<640?.43:.52),420))}
async function openLink(j){if(!NET.can()||N.lk)return;SND.ready();$('link').hidden=false;if(!N.on)S.screen='link';N.url=0;N.code=null;N.ls='';let ready=false;$('leye').hidden=true;$('lalt').hidden=$('lflip').hidden=true;
  const L=N.lk=NET.link({fixed:N.on&&N.host&&inn()>1,base:location.origin+location.pathname.replace(/index\.html$/,''),onCode:c=>{if(N.lk!==L)return;N.code=c;if(c.kind==='answer')N.url=0;lcode()},onState:s=>{if(N.lk===L)lstate(s==='reply'&&j?'show':s)},onPeer:(p,h)=>joined(p,h)});
  $('lstop').innerHTML=ic('_x')+'Stop';$('lflip').innerHTML=ic('_arrow-counter-clockwise')+'Flip';$('lalt').innerHTML=ic('_qr-code')+'Game link';wake();
  if(j){lstate('show');try{if(!await L.read(j))throw 0}catch(e){lstate('old')}return}
  lstate('ask');const E=N.eye=NET.eyes($('lvid'),t=>ready&&N.lk===L?L.read(t):0);let cam=true;try{await E.start(true)}catch(e){cam=false}
  if(N.lk!==L){E.stop();return}if(!cam){N.eye=null;lstate('nocam');return}$('leye').hidden=false;$('lflip').hidden=false;lstate('wait');try{await L.offer();ready=true}catch(e){lstate('nocam')}setTimeout(()=>{if(N.lk===L)$('lalt').hidden=false},3500)}
function shutLink(){if(N.eye)N.eye.stop();N.eye=null;if(N.lk)N.lk.stop();N.lk=null;clearTimeout(N.lt);$('link').hidden=true}
$('lstop').onclick=()=>{shutLink();SND.play('tick');if(!N.on){S.screen='home';home()}};$('lflip').onclick=async()=>{if(!N.eye)return;SND.play('tick');N.ls='';try{await N.eye.flip()}catch(e){try{await N.eye.start(true)}catch(_){}}lstate('look')};
$('lalt').onclick=()=>{N.url=N.url?0:1;$('lalt').innerHTML=ic('_qr-code')+(N.url?'Back':'Game link');SND.play('tick');lcode();N.ls='';lstate('look')};
function joined(p,host){shutLink();SND.play('win');confetti(46);mem('own',1);
  if(host){if(!N.on){N.on=true;N.host=true;N.me=0;N.run=0;N.n=5;N.up=null;N.pl=[seat0(S.pilots[0])]}else if(!N.run)N.pl=N.pl.filter((q,i)=>i===N.me||!q.off),N.me=N.pl.findIndex(q=>!q.peer);
    const P=seat0(ROB.find(r=>!N.pl.some(q=>!q.off&&q.r===r[0]))[0],p);N.pl.push(P);p.gone=()=>gone(P);p.listen(m=>{const i=N.pl.indexOf(P);if(i>=0)serve(i,m)});lob()}
  else{N.on=true;N.host=false;N.up=p;N.pl=[];N.me=1;p.gone=orphan;p.listen(hear);p.send({t:'hi',v:NV,r:S.pilots[0]})}
  clearInterval(N.hb);N.hb=setInterval(beat,3000);wake()}
// Still there? 9 quiet seconds: asleep. 45: gone.
function beat(){if(!N.on)return;const now=performance.now();(N.host?N.pl.filter(p=>p.peer&&!p.off):N.up?[N.pl[0]].filter(Boolean):[]).forEach(p=>{const c=N.host?p.peer:N.up;c.send({t:'hb'});const q=now-c.last;p.away=q>9000?1:p.hid?1:0;if(q>45000)c.drop()});
  if(N.host&&N.run&&N.k>=0){const q=p=>p.off||p.peer&&now-p.peer.last>9000;if(!N.fl&&N.ans.some(Boolean)&&N.pl.every((p,i)=>N.ans[i]||q(p))){N.pl.forEach((p,i)=>{if(!p.off&&!N.ans[i])N.ans[i]={w:'',p:0,o:0,own:0}});check()}else if(N.fl&&N.rd.some(Boolean)&&N.pl.every((p,i)=>N.rd[i]||q(p)))round()}}
let wl=null;const wake=async()=>{try{if((N.on||N.lk)&&navigator.wakeLock&&!document.hidden)wl=await navigator.wakeLock.request('screen')}catch(e){}};
document.addEventListener('visibilitychange',()=>{if(!document.hidden)wake();if(N.on)tell({t:'aw',h:document.hidden?1:0})});addEventListener('pagehide',()=>{if(N.on)(N.host?N.pl.map(p=>p.peer):[N.up]).forEach(p=>p&&p.send({t:'bye'}))});
addEventListener('resize',()=>{if(N.lk)lcode()});
const hashJoin=()=>{const m=location.hash.match(/#j=[\w-]+/);if(!m)return;history.replaceState(null,'',location.pathname+location.search);if(!N.on&&!N.lk)setTimeout(()=>openLink(m[0]),350)};addEventListener('hashchange',hashJoin);

/* ---------- start ---------- */
function resume(s){S=Object.assign(fresh(),s,{crew:false});if(!S.pilots.every(rob)||!S.qs.every(i=>Q[i])){S=fresh();return home()}const c=cur();altT=S.tot[c]||0;paint(S.pilots[c]||S.pilots[0]);rail();if(S.screen==='end')return end();if((S.screen==='res'||S.screen==='fly')&&S.last)return result();turn()}
addEventListener('resize',()=>{size()});new ResizeObserver(()=>seat()).observe($('ui'));
size();paint(S.pilots[0]);badge();
const hot=window.claude&&window.claude.hot;if(hot&&hot.snapshot)hot.snapshot(()=>({S,draft:$('word').value}));
function boot(d){if(d&&d.S&&d.S.v===2&&d.S.qs.length&&['play','res','fly','end'].includes(d.S.screen)){resume(d.S);if(S.screen==='play')$('word').value=d.draft||''}else{const g=mem('game');home();if(g){mem('game',g);home2()}}seat();sx=sxT;sy=syT;alt=altT;requestAnimationFrame(frame);setTimeout(()=>{if(S.screen==='home'&&performance.now()-act>1500)say(C.tr.length<3?'Tap me!':any(LINES))},2200)}
if(hot&&hot.ready)hot.ready(boot);else boot(hot&&hot.data);
if(document.fonts)document.fonts.ready.then(seat);
if(NET.can())hashJoin();
window.__game={N,tell,openLink,lcode,tapMate,S:()=>S,F:()=>F,C:()=>C,P,find,near,book,pickDay,go2,poke,steer:x=>{sxT=x},info:()=>({alt,altT,sx,sy,syT,vel,W,H,RH,k:face.k,parts:P.length}),TAP};
}
