// Phones talk straight to each other over the same Wi-Fi (a WebRTC data channel). There is no server in between:
// two codes on the two screens are the whole handshake, and nothing leaves the house.
window.NET=(()=>{
'use strict';
const VER=1,A='0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZ$*+-./:',B='ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/';
const can=()=>typeof RTCPeerConnection==='function'&&!!window.QRK&&window.isSecureContext!==false&&!window.claude;

/* bytes <-> letters. 43 signs fit the small QR alphabet: two bytes become three signs. */
const to43=b=>{let s='';for(let i=0;i<b.length;i+=2){const two=i+1<b.length;let v=two?b[i]*256+b[i+1]:b[i];for(let j=two?3:2;j--;){s+=A[v%43];v=Math.floor(v/43)}}return s};
const from43=s=>{const o=[];for(let i=0;i<s.length;i+=3){const p=s.slice(i,i+3);let v=0;for(let j=p.length-1;j>=0;j--){const k=A.indexOf(p[j]);if(k<0)return null;v=v*43+k}if(p.length===3){if(v>65535)return null;o.push(v>>8,v&255)}else if(p.length===2){if(v>255)return null;o.push(v)}else return null}return new Uint8Array(o)};
const to64=b=>btoa(String.fromCharCode(...b)).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'');
const from64=s=>{try{return Uint8Array.from(atob(s.replace(/-/g,'+').replace(/_/g,'/')),c=>c.charCodeAt(0))}catch(e){return null}};

/* one side of a connection, packed small: fingerprint, two short secrets, and where to find this phone on the Wi-Fi */
const six=s=>{const idx=[...s].map(c=>B.indexOf(c));if(idx.includes(-1))return[128|s.length,...[...s].map(c=>c.charCodeAt(0))];const o=[s.length];let a=0,n=0;for(const v of idx){a=a<<6|v;n+=6;while(n>=8){n-=8;o.push(a>>n&255)}a&=(1<<n)-1}if(n)o.push(a<<(8-n)&255);return o};
const unsix=(b,p)=>{const L=b[p.i++],n=L&127;if(L&128){let s='';for(let k=0;k<n;k++)s+=String.fromCharCode(b[p.i++]);return s}let s='',a=0,m=0;while(s.length<n){if(p.i>=b.length)throw 0;a=a<<8|b[p.i++];m+=8;while(m>=6&&s.length<n){m-=6;s+=B[a>>m&63]}a&=(1<<m)-1}return s};
function pack(d){const o=[VER<<5|(d.a?1:0)|(d.h?2:0)|d.ip.length<<2|(d.md?16:0)];if(d.a)o.push(...d.tag);o.push(...d.fp,...six(d.uf),...six(d.pw));
  for(const[ip,port]of d.ip)o.push(...ip.split('.').map(Number),port>>8,port&255);if(d.md){const h=d.md[0].replace(/-/g,'');for(let i=0;i<32;i+=2)o.push(parseInt(h.slice(i,i+2),16));o.push(d.md[1]>>8,d.md[1]&255)}
  o.push(o.reduce((s,v)=>(s*31+v)&255,7));return new Uint8Array(o)}
function unpack(b){try{if(!b||b.length<60)return null;if(b[0]>>5!==VER)return{old:1};if([...b.subarray(0,-1)].reduce((s,v)=>(s*31+v)&255,7)!==b[b.length-1])return null;
  const p={i:1},d={a:b[0]&1,h:b[0]>>1&1,ip:[],md:null};if(d.a){d.tag=[b[1],b[2]];p.i=3}d.fp=b.slice(p.i,p.i+=32);d.uf=unsix(b,p);d.pw=unsix(b,p);
  for(let k=b[0]>>2&3;k--;){d.ip.push([[...b.subarray(p.i,p.i+4)].join('.'),b[p.i+4]<<8|b[p.i+5]]);p.i+=6}
  if(b[0]&16){const h=[...b.subarray(p.i,p.i+16)].map(v=>v.toString(16).padStart(2,'0')).join('');d.md=[`${h.slice(0,8)}-${h.slice(8,12)}-${h.slice(12,16)}-${h.slice(16,20)}-${h.slice(20)}`,b[p.i+16]<<8|b[p.i+17]];p.i+=18}
  return p.i===b.length-1?d:null}catch(e){return null}}
// text of a code -> its content. Codes start with R; links carry the same thing after #j=
function parse(t){t=String(t||'').trim();const m=t.match(/#j=([\w-]+)/);return m?unpack(from64(m[1])):t[0]==='R'&&t.length>90?unpack(from43(t.slice(1))):null}

/* what the browser needs to hear, built again from the few bytes above */
const sdp=d=>['v=0','o=- 1 2 IN IP4 127.0.0.1','s=-','t=0 0','a=group:BUNDLE 0','m=application 9 UDP/DTLS/SCTP webrtc-datachannel','c=IN IP4 0.0.0.0',`a=ice-ufrag:${d.uf}`,`a=ice-pwd:${d.pw}`,'a=ice-options:trickle',
  'a=fingerprint:sha-256 '+[...d.fp].map(v=>v.toString(16).padStart(2,'0').toUpperCase()).join(':'),'a=setup:'+(d.a?'active':'actpass'),'a=mid:0','a=sctp-port:5000','a=max-message-size:262144',
  ...d.ip.map(([ip,p],i)=>`a=candidate:${i+1} 1 udp ${2122260223-i*256} ${ip} ${p} typ host`),...(d.md?[`a=candidate:9 1 udp 2113937151 ${d.md[0]}.local ${d.md[1]} typ host`]:[]),''].join('\r\n');
const near=ip=>/^192\.168\./.test(ip)?0:/^10\./.test(ip)?1:/^172\.(1[6-9]|2\d|3[01])\./.test(ip)?2:/^169\.254\./.test(ip)?3:/^127\./.test(ip)?9:5;
function grab(pc){const s=pc.localDescription.sdp,g=r=>(s.match(r)||[])[1]||'',ip=[];let md=null;
  for(const m of s.matchAll(/a=candidate:\S+ 1 (\S+) \d+ (\S+) (\d+) typ host/gi)){if(m[1].toLowerCase()!=='udp')continue;if(/^\d+\.\d+\.\d+\.\d+$/.test(m[2]))ip.push([m[2],+m[3]]);else if(/^[0-9a-f-]{36}\.local$/i.test(m[2])&&!md)md=[m[2].slice(0,36).toLowerCase(),+m[3]]}
  ip.sort((x,y)=>near(x[0])-near(y[0]));const home=ip.filter(x=>near(x[0])<4),use=(home.length?home:ip).slice(0,2);
  return{fp:new Uint8Array(g(/a=fingerprint:sha-256 ([0-9a-f:]+)/i).split(':').map(h=>parseInt(h,16))),uf:g(/a=ice-ufrag:(\S+)/),pw:g(/a=ice-pwd:(\S+)/),ip:use,md:use.length?null:md}}
// ready when the browser says so, or a moment after the first address on this Wi-Fi
const gathered=pc=>new Promise(r=>{let t=0;const ok=()=>{clearTimeout(t);clearTimeout(z);pc.removeEventListener('icecandidate',c);pc.removeEventListener('icegatheringstatechange',g);r()},g=()=>{if(pc.iceGatheringState==='complete')ok()},c=e=>{if(e.candidate&&/ typ host/.test(e.candidate.candidate)&&/ udp /i.test(e.candidate.candidate)&&!t)t=setTimeout(ok,450)},z=setTimeout(ok,2500);if(pc.iceGatheringState==='complete')return ok();pc.addEventListener('icegatheringstatechange',g);pc.addEventListener('icecandidate',c)});
const same=(a,b)=>a.length===b.length&&a.every((v,i)=>v===b[i]),less=(a,b)=>{for(let i=0;i<32;i++)if(a[i]!==b[i])return a[i]<b[i];return false};

/* a phone on the other end */
function peer(pc,ch){const p={pc,ch,q:[],on:null,gone:null,dead:false,last:performance.now(),send(m){if(ch.readyState==='open')try{ch.send(JSON.stringify(m))}catch(e){}},
    listen(f){p.on=f;p.q.splice(0).forEach(f)},drop(){if(p.dead)return;p.dead=true;try{ch.close();pc.close()}catch(e){}p.gone&&p.gone()}};
  ch.onmessage=e=>{p.last=performance.now();let m;try{m=JSON.parse(e.data)}catch(x){return}if(m.t==='hb')return;p.on?p.on(m):p.q.push(m)};ch.onclose=()=>p.drop();
  pc.onconnectionstatechange=()=>{if(pc.connectionState==='failed'||pc.connectionState==='closed')p.drop()};return p}

/* The handshake. Nobody has to choose who hosts: both phones show a code, each reads the other, and the smaller fingerprint stays the host.
   fixed = this phone already has guests, so it stays the host. */
function link({fixed=false,base='',onCode,onState,onPeer}){let mine=null,ans=[],dead=false,done=false,joinT=0,again=0;
  const make=()=>{const pc=new RTCPeerConnection({iceServers:[]});return{pc,t:Date.now()}};
  const wire=(o,ch,host)=>{const up=()=>{if(done||dead)return;done=true;clearTimeout(joinT);clearInterval(again);const p=peer(o.pc,ch);[mine,...ans].forEach(x=>{if(x&&x!==o)try{x.pc.close()}catch(e){}});onPeer(p,host)};if(ch.readyState==='open')up();else ch.onopen=up};
  async function offer(quiet){const o=make(),ch=o.pc.createDataChannel('game',{ordered:true});wire(o,ch,true);await o.pc.setLocalDescription(await o.pc.createOffer());await gathered(o.pc);if(dead)return o.pc.close();
    o.d=Object.assign(grab(o.pc),{a:0,h:fixed?1:0});if(mine&&!mine.used)try{mine.pc.close()}catch(e){}mine=o;const b=pack(o.d);onCode({raw:'R'+to43(b),url:base+'#j='+to64(b),kind:'offer'});if(!quiet)onState('look')}
  async function answer(d){const o=make();o.of=d.fp;ans.push(o);while(ans.length>3)try{ans.shift().pc.close()}catch(e){}o.pc.ondatachannel=e=>wire(o,e.channel,false);
    await o.pc.setRemoteDescription({type:'offer',sdp:sdp(d)});await o.pc.setLocalDescription(await o.pc.createAnswer());await gathered(o.pc);if(dead||done)return;
    const m=Object.assign(grab(o.pc),{a:1,h:0,tag:[d.fp[0],d.fp[1]]});onCode({raw:'R'+to43(pack(m)),kind:'answer'});onState('reply');
    clearInterval(again);again=setInterval(()=>{if(!done&&!dead)answer(d).catch(()=>{})},20000)}
  // 0 = nothing new, 1 = seen, 2 = used
  async function read(t){if(dead||done)return 0;const d=parse(t);if(!d)return 0;if(d.old){onState('old');return 0}
    if(d.a){if(!mine||mine.used||mine.d.fp[0]!==d.tag[0]||mine.d.fp[1]!==d.tag[1])return 0;const o=mine;o.used=1;onState('join');
      try{await o.pc.setRemoteDescription({type:'answer',sdp:sdp(d)})}catch(e){onState('look');await offer();return 0}
      clearTimeout(joinT);joinT=setTimeout(()=>{if(!done&&!dead){onState('blocked');try{o.pc.close()}catch(e){}offer(true).catch(()=>{})}},12000);return 2}
    if(mine&&same(mine.d.fp,d.fp))return 0;if(fixed&&d.h){onState('two');return 0}
    if(fixed||(!d.h&&mine&&less(mine.d.fp,d.fp))){if(!(mine&&mine.used))onState('seen');return 1}
    const l=ans[ans.length-1];if(l&&same(l.of,d.fp)&&Date.now()-l.t<19000)return 1;await answer(d);return 2}
  return{offer,read,busy:()=>!!(mine&&mine.used),stop(){dead=true;clearTimeout(joinT);clearInterval(again);if(!done)[mine,...ans].forEach(x=>{if(x)try{x.pc.close()}catch(e){}})}}}

/* the camera looks for codes */
function eyes(video,onText){let st=null,off=false,front=true,k=0,tm=0,nat=null;const cv=document.createElement('canvas'),cx=cv.getContext('2d',{willReadFrequently:true});
  try{if('BarcodeDetector'in window)BarcodeDetector.getSupportedFormats().then(f=>{if(f.includes('qr_code'))nat=new BarcodeDetector({formats:['qr_code']})}).catch(()=>{})}catch(e){}
  const quit=()=>{if(st)st.getTracks().forEach(t=>t.stop());st=null;video.srcObject=null};
  async function start(f=front){front=f;quit();clearTimeout(tm);if(!navigator.mediaDevices||!navigator.mediaDevices.getUserMedia)throw new Error('none');
    const s=await navigator.mediaDevices.getUserMedia({audio:false,video:{facingMode:{ideal:front?'user':'environment'},width:{ideal:1920},height:{ideal:1080}}});if(off){s.getTracks().forEach(t=>t.stop());return}
    st=s;video.srcObject=s;video.muted=true;video.setAttribute('playsinline','');video.style.transform=front?'scaleX(-1)':'';try{await video.play()}catch(e){}tick()}
  async function tick(){if(off||!st)return;const w=video.videoWidth,h=video.videoHeight;let t='';if(video.readyState>1&&w&&h){k++;
      if(nat)try{const r=await nat.detect(video);t=r[0]?r[0].rawValue:''}catch(e){nat=null}
      if(!t){let sx=0,sy=0,sw=w,sh=h,z;if(k%2){z=Math.min(1,900/Math.max(w,h))}else{sw=sh=Math.min(w,h);sx=(w-sw)/2;sy=(h-sh)/2;z=Math.min(1,1000/sw)}
        cv.width=Math.round(sw*z);cv.height=Math.round(sh*z);try{cx.drawImage(video,sx,sy,sw,sh,0,0,cv.width,cv.height);const im=cx.getImageData(0,0,cv.width,cv.height);t=QRK.dec(im.data,im.width,im.height)}catch(e){}}
      if(t&&!off)try{await onText(t)}catch(e){}}
    if(!off)tm=setTimeout(tick,55)}
  return{start,flip:()=>start(!front),front:()=>front,stop(){off=true;clearTimeout(tm);quit()}}}
// draws a code sharp: whole pixels only
function draw(cv,text,size,ink='#120f33'){const m=QRK.enc(text),n=m.length,q=3,d=Math.min(3,window.devicePixelRatio||1),u=Math.max(1,Math.floor(size*d/(n+q*2))),L=u*(n+q*2),c=cv.getContext('2d');cv.width=cv.height=L;cv.style.width=cv.style.height=L/d+'px';c.fillStyle='#ecebf6';c.fillRect(0,0,L,L);c.fillStyle=ink;for(let y=0;y<n;y++)for(let x=0;x<n;x++)if(m[y][x])c.fillRect((x+q)*u,(y+q)*u,u,u);return n}
return{VER,can,link,eyes,draw,parse,pack,unpack,sdp,to43,from43}})();
