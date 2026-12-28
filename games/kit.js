// The small kit all the games share: screens, sound button, robots, sparks, best score.
window.KIT=(()=>{'use strict';
const q=(s,r=document)=>r.querySelector(s),el=h=>{const t=document.createElement('template');t.innerHTML=h.trim();return t.content.firstElementChild},ic=n=>`<svg class="i" viewBox="0 0 256 256" aria-hidden="true">${ICONS[n]||''}</svg>`;
const calm=matchMedia('(prefers-reduced-motion:reduce)').matches,rnd=(a,b)=>a+Math.random()*(b-a),any=a=>a[Math.random()*a.length|0],clamp=(v,a=0,b=1)=>Math.min(b,Math.max(a,v));
const mem={get(k,d){try{const v=localStorage.getItem('j3g.'+k);return v===null?d:JSON.parse(v)}catch(e){return d}},set(k,v){try{localStorage.setItem('j3g.'+k,JSON.stringify(v))}catch(e){}}};
/* sparks */
let fx,fc,W=innerWidth,H=innerHeight,D=1;const P=[],pics={};
const pic=(n,c)=>{const k=n+c;if(!pics[k]){const i=pics[k]=new Image();i.src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="96" height="96" viewBox="0 0 256 256" fill="${c}">${ICONS[n]}</svg>`)}return pics[k]};
const HUE=['#ffd35c','#fff','#b48bff','#7aa7ff','#ff8fa3','#7ee0b0'];
const add=o=>{if(P.length>300)P.splice(0,50);P.push(Object.assign({x:0,y:0,vx:0,vy:0,g:0,r:0,vr:0,s:12,l:1,t:0,c:'#ffe277',k:'dot'},o))};
function burst(k,n,x,y,o={}){if(calm)n=Math.min(n,3);for(let i=0;i<n;i++){const a=o.up?-Math.PI/2+rnd(-.7,.7):rnd(0,6.283),v=(o.v||190)*rnd(.45,1.2);add({k,x:x+rnd(-.5,.5)*(o.w||16),y:y+rnd(-.5,.5)*(o.h||4),vx:Math.cos(a)*v,vy:Math.sin(a)*v,g:o.g??140,r:rnd(0,6),vr:rnd(-4,4),s:(o.s||11)*rnd(.7,1.3),l:(o.l||.9)*rnd(.7,1.2),c:o.c||any(HUE),i:o.i})}}
const confetti=n=>{for(let i=0;i<(calm?6:n);i++)add({k:'paper',x:rnd(0,W),y:rnd(-H*.3,-10),vx:rnd(-40,40),vy:rnd(130,270),g:40,r:rnd(0,6),vr:rnd(-5,5),s:rnd(7,13),l:2.6,c:any(HUE)})};
const say=(s,x,y,o={})=>add(Object.assign({k:'text',x2:s,x,y,vy:-48,s:24,l:1,c:'#fff'},o));
function sparks(dt){if(!P.length&&!sparks.on)return;fc.setTransform(D,0,0,D,0,0);fc.clearRect(0,0,W,H);sparks.on=P.length>0;for(let i=P.length;i--;){const p=P[i];p.t+=dt;if(p.t>=p.l){P.splice(i,1);continue}p.vy+=p.g*dt;p.x+=p.vx*dt;p.y+=p.vy*dt;p.r+=p.vr*dt;
  const f=p.t/p.l,o=f>.65?(1-f)/.35:1,s=p.s,a=fc;a.save();a.globalAlpha=clamp(o);a.translate(p.x,p.y);if(p.k!=='text')a.rotate(p.r);a.fillStyle=a.strokeStyle=p.c;
  if(p.k==='star'){starPath(a,0,0,s);a.fill()}else if(p.k==='heart'){heartPath(a,0,0,s);a.fill()}else if(p.k==='smoke'){a.globalAlpha*=.6;a.beginPath();a.arc(0,0,s*(.7+f*1.5),0,7);a.fill()}else if(p.k==='ring'){a.lineWidth=4*(1-f)+1;a.beginPath();a.arc(0,0,s*(.3+f*2.2),0,7);a.stroke()}
  else if(p.k==='paper'){a.scale(1,Math.cos(p.t*7+p.r));a.fillRect(-s/2,-s*.7,s,s*1.4)}else if(p.k==='icon'){const i=pic(p.i,p.c);if(i.complete&&i.naturalWidth)a.drawImage(i,-s,-s,s*2,s*2)}
  else if(p.k==='text'){a.font=`800 ${s}px Lexend,system-ui,sans-serif`;a.textAlign='center';a.textBaseline='middle';const w=a.measureText(p.x2).width/2+6;a.translate(clamp(p.x,w,Math.max(w,W-w))-p.x,0);a.lineWidth=s*.22;a.lineJoin='round';a.strokeStyle='rgba(16,12,46,.85)';a.strokeText(p.x2,0,0);a.fillText(p.x2,0,0)}
  else{a.beginPath();a.arc(0,0,s*(1-f*.7),0,7);a.fill()}a.restore()}}
/* a robot anywhere on the page */
const bots=new Set(),ICO={m01:'f-lightning',m02:'f-gear',m03:'f-heart',m04:'f-star',m05:'f-sparkle'},COL={m01:'#4fe3d0',m02:'#93cf45',m03:'#f0685a',m04:'#b079f0',m05:'#ffc93c'};
class Bot{constructor(id,h,host){this.el=el('<div class="bot"><div class="tr"><img alt=""><canvas></canvas></div></div>');this.tr=this.el.firstChild;this.im=q('img',this.el);this.f=new Face(q('canvas',this.el));host.append(this.el);this.k=0;this.last=[];this.size(id,h);this.el.addEventListener('pointerdown',e=>{e.stopPropagation();this.poke(e.clientX,e.clientY)});bots.add(this)}
 size(id,h){this.id=id;this.h=h;this.im.src=KIT.root+'rareship-orbit27/'+id+'b.webp';this.el.style.height=h+'px';this.el.style.width=GEO[id].r*h+'px';this.f.fit(id,h)}
 s(n){SND.play(n,{p:PITCH[this.id],solo:true})}a(k,o){if(this.an)this.an.cancel();if(!calm&&this.tr.animate)this.an=this.tr.animate(k,o)}w(f,ms){const k=this.k;setTimeout(()=>{if(k===this.k)f()},ms)}
 at(p){const r=this.el.getBoundingClientRect();return[r.left+r.width*(p==='mouth'?GEO[this.id].x:.5),r.top+r.height*(p==='feet'?.95:p==='mouth'?.26:.5)]}
 b(k,n,p){const[x,y]=this.at(p);if(k==='mine')k='icon';if(k==='note')return burst('icon',n,x,y,{i:'f-music-note',g:-60,l:1.2});if(k==='bolt')return burst('icon',n,x,y,{i:'f-lightning',c:'#ffe277',g:0,l:.6});if(k==='icon')return burst('icon',n,x,y,{i:ICO[this.id],c:COL[this.id],v:240});burst(k,n,x,y,{s:k==='ring'?24:11,g:k==='heart'?-90:60,v:k==='ring'?10:190,c:k==='heart'?'#ff8fa3':k==='smoke'?'#fff':0})}
 t(s,z){const[x,y]=this.at('mouth');say(s,x+this.h*.2,y-this.h*.15,{s:z})}x(){this.b('icon',9)}
 go(n){this.k++;TRICKS[n](this)}
 poke(x,y){const r=this.el.getBoundingClientRect(),v=(y-r.top)/r.height,n=any((v<.42?HEAD:v<.72?BELLY:FEET).filter(k=>!this.last.includes(k)));this.last=[n,...this.last].slice(0,3);add({k:'ring',x,y,s:15,l:.4,c:'#fff'});this.go(n);if(this.onpoke)this.onpoke()}
 drop(){bots.delete(this);this.el.remove()}}
/* the frame */
let G,score,st='home',cb=null,run=false,homeBot,last=0,tk=0;
const toast=(t,s='')=>{const e=q('#ktoast');e.innerHTML='';e.append(t);if(s){const m=document.createElement('small');m.textContent=s;e.append(m)}e.classList.remove('on');void e.offsetWidth;e.classList.add('on')};
const setScore=(n,s='')=>{const t=String(n);if(score.firstChild.textContent!==t){score.firstChild.textContent=t;score.classList.remove('pop');void score.offsetWidth;score.classList.add('pop')}score.lastChild.textContent=s};
const muteIc=()=>q('#kmute').innerHTML=ic(SND.mute?'speaker-slash':'speaker-high');
function home(){st='home';run=false;q('#kend').hidden=true;q('#khome').hidden=false;score.hidden=true;q('#kback').innerHTML=ic('squares-four');q('#kback').setAttribute('aria-label','All games');const b=mem.get(G.id,0);q('#kb').textContent=G.homeText?G.homeText():b?`Best: ${G.fmt?G.fmt(b):b}`:'';G.onHome&&G.onHome()}
function start(){SND.ready();st='play';run=true;q('#kend').hidden=q('#khome').hidden=true;score.hidden=false;q('#kback').innerHTML=ic('house');q('#kback').setAttribute('aria-label','Back to the start');SND.play('t1');G.onStart()}
function end(o){if(st!=='play')return;st='end';run=false;const old=mem.get(G.id,0),best=o.score>old;if(best)mem.set(G.id,o.score);score.hidden=true;q('#kback').setAttribute('aria-label','All games');const e=q('#kend');q('h2',e).textContent=o.title;q('.big',e).textContent=o.big;q('#ks',e).textContent=o.sub||'';q('.kbest',e).textContent=o.quiet?'':best&&old?'New best!':old||best?`Best: ${G.fmt?G.fmt(Math.max(old,o.score)):Math.max(old,o.score)}`:'';q('#knext',e).textContent=o.next||'';q('#kagain',e).lastChild.textContent=o.again||'Play again';e.hidden=false;G.last=o;
  q('.kc',e).scrollTop=0;endBot.go(best?'starry':o.sad?'hi':any(['hop','dance','love']));SND.play(best?'win':'t2');if(best)confetti(o.quiet?40:70)}
let endBot;
async function share(){const t=G.share(G.last)+' https://john3d.com/games/'+G.path+'/';try{if(navigator.share)return await navigator.share({text:t})}catch(e){return}try{await navigator.clipboard.writeText(t);toast('Copied')}catch(e){toast('Copy did not work')}}
function size(){W=innerWidth;H=innerHeight;D=Math.min(2.5,devicePixelRatio||1);fx.width=W*D;fx.height=H*D;G&&G.onSize&&G.onSize(W,H,D)}
function game(o){G=o;document.title=o.name+' · john3D';
 document.body.append(el(`<div id="kbar"><button id="kback"></button><div id="kscore" role="status" hidden><span></span><small></small></div><button id="kmute" aria-label="Sound"></button></div>`),el('<div id="ktoast" role="status"></div>'),
  el(`<section class="kv" id="khome"><div class="kc"><div class="kstage"></div><h1>${o.name}</h1><p>${o.how}</p><p class="kbest" id="kb"></p><button class="btn" id="kgo">${ic('play')}Play</button></div></section>`),
  el(`<section class="kv" id="kend" hidden><div class="kc"><div class="kstage"></div><h2></h2><div class="big"></div><p id="ks"></p><p class="kbest"></p><p id="knext"></p><div class="row"><button class="btn q" id="kshare">${ic('share-network')}Share</button><button class="btn" id="kagain">${ic('arrow-counter-clockwise')}<span></span></button></div><a class="more" href="${KIT.root}games.html">More games</a></div></section>`),el('<canvas id="kfx"></canvas>'));
 fx=q('#kfx');fc=fx.getContext('2d');score=q('#kscore');SND.mute=mem.get('mute',false);muteIc();
 const sh=()=>H<520?82:H<600&&W<400?104:144;homeBot=new Bot(o.bot,sh(),q('#khome .kstage'));endBot=new Bot(o.bot,sh(),q('#kend .kstage'));
 q('#kmute').onclick=()=>{SND.mute=!SND.mute;mem.set('mute',SND.mute);muteIc();SND.play('ting')};q('#kback').onclick=()=>{if(st!=='play')location.href=KIT.root+'games.html';else{SND.play('lift');home()}};q('#kgo').onclick=q('#kagain').onclick=start;q('#kshare').onclick=share;
 addEventListener('resize',()=>{size();homeBot.size(o.bot,sh());endBot.size(o.bot,sh())});document.addEventListener('gesturestart',e=>e.preventDefault());document.addEventListener('visibilitychange',()=>last=0);
 size();home();requestAnimationFrame(function f(t){requestAnimationFrame(f);const dt=last?Math.min(.05,(t-last)/1000):.016;last=t;tk+=dt;G.frame&&G.frame(dt,tk,run);for(const b of bots)b.f.tick(t);sparks(dt)})}
/* a tap that also counts right after a fast swipe, when the browser forgets the click */
const press=(b,f)=>{b.onclick=f;b.addEventListener('touchend',e=>{const p=e.changedTouches[0],r=b.getBoundingClientRect();if(b.disabled||p.clientX<r.left||p.clientX>r.right||p.clientY<r.top||p.clientY>r.bottom)return;e.preventDefault();f()},{passive:false})};
return{press,root:'../../',game,start,end,home,toast,score:setScore,burst,confetti,say,add,Bot,mem,ic,el,q,rnd,any,clamp,calm,pic,get state(){return st},get running(){return run},stop(){run=false},get W(){return W},get H(){return H},get D(){return D}}})();
